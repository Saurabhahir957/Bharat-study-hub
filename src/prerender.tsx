import { renderToString } from 'react-dom/server'
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { App } from './App'
import { createHash } from 'node:crypto'
import { chapters, routeTitles, lessons, boards, sources, boardPath, status } from './catalog'
const read = (file: string) => readFileSync(file, 'utf8')
const template = read('dist/index.html')
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : ''
if (site && !site.startsWith('https://')) throw Error('Use an HTTPS site origin')
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const urls: string[] = []
const routes = Object.keys(routeTitles)
// Versioned, shared indexes. Reader and offline pages are self-contained.
mkdirSync('dist/catalog', { recursive: true })
// Autocomplete stays outside the initial homepage transfer. One title per edition or indexed unit.
const suggestions = sources.flatMap((r) =>
  [r.title, ...(chapters[r.id] || []).map((u) => u.title)].map((title) => [
    title,
    r.kind,
    r.board,
    r.grades,
    r.languages,
    r.subject,
    r.year,
    r.stream,
    r.exam,
    r.publisher,
  ]),
)
const suggestionJson = JSON.stringify(suggestions)
const lookup =
  '/catalog/lookup-' +
  createHash('sha256').update(suggestionJson).digest('hex').slice(0, 12) +
  '.json.txt'
writeFileSync('dist' + lookup, suggestionJson)
const groups = new Map<string, number[]>()
sources.forEach((r, i) => {
  const k =
    r.board === 'CBSE' ? [r.board, r.kind, r.year, r.grades.join('-')].join('-') : r.board || 'national'
  if (!groups.has(k)) groups.set(k, [])
  groups.get(k)!.push(i)
})
const indexes = [...groups].map(([key, indices]) => {
  const json = JSON.stringify(indices.map((i) => [i, sources[i], status(sources[i].url)]))
  const file =
    '/catalog/' +
    key.replace(/[^a-z0-9-]/gi, '-') +
    '-' +
    createHash('sha256').update(json).digest('hex').slice(0, 12) +
    '.json.txt'
  writeFileSync('dist' + file, json)
  return { file, indices }
})
function bootData(path: string) {
  const [, kind, id] = path.split('/')
  const lesson = lessons.find((l) => kind === 'learn' && l.id === id)
  const keep = (r: (typeof sources)[number]) =>
    ['library', 'search', 'languages'].includes(kind) ||
    (kind === 'ncert-class-10-maths' && r.id === 'ref-38') ||
    kind === r.kind ||
    (kind === 'class' && r.grades.includes(+id) && !r.exam) ||
    (kind === 'boards' && r.board.toLowerCase() === id) ||
    (kind === 'exams' && r.exam === id)
  const files: string[] = []
  const resources = sources.filter((r) => r.id === lesson?.source)
  const contents: typeof chapters = {}
  if (lesson?.board === 'MSBSHSE' && chapters[lesson.source]) {
    contents[lesson.source] = chapters[lesson.source]
  }
  for (const { file, indices } of indexes) {
    const matching = indices.filter((i) => keep(sources[i]))
    if (!matching.length) continue
    if (matching.length === indices.length && matching.length > 12) files.push(file)
    else resources.push(...matching.map((i) => sources[i]))
    for (const i of matching) {
      const key = sources[i].id
      if (chapters[key]) contents[key] = chapters[key]
    }
  }
  // For mixed indexes, preserve the same source order as server markup.
  const checks = Object.fromEntries(
    [...boards, ...resources].map((r) => [r.url, { status: status(r.url) }]),
  )
  const rows = lessons.map((l) =>
    l === lesson || ['revision', 'worksheets', 'important', 'practicepapers'].includes(kind)
      ? l
      : {
          ...l,
          body: ['search', 'class', 'library', 'notes', 'formulas'].includes(kind) ? l.body : '',
          task: '',
          example: '',
          solution: '',
          questions: ['practice', 'mock', 'flashcards'].includes(kind) ? l.questions : [],
        },
  )
  return (
    '<script type="application/json" id="study-data">' +
    JSON.stringify({
      files,
      lookup: path === '/' ? lookup : undefined,
      lessons: rows,
      checks,
      chapters: contents,
      inline: resources.map((r) => [sources.indexOf(r), r, status(r.url)]),
    }).replaceAll('<', '\\u003c') +
    '</script>'
  )
}
for (const path of [...routes, '/404']) {
  const title =
    path === '/'
      ? 'Bharat Study Hub | One Nation. All Boards. Free Education.'
      : (routeTitles[path] || 'Page not found') + ' | Bharat Study Hub'
  const l = lessons.find((x) => path === '/learn/' + x.id)
  const b = boards.find((x) => path === boardPath(x.id))
  const indexable =
    ![
      '/404',
      '/ncert-class-10-maths',
      '/search',
      '/offline',
      '/recent',
      '/bookmarks',
      '/progress',
      '/planner',
      '/report',
      '/contact',
    ].includes(path) &&
    (!l || l.review === 'Educator approved') &&
    (!b || sources.some((s) => s.board === b.id && status(s.url) === 'Reachable')) &&
    ![
      '/mock',
      '/practice',
      '/flashcards',
      '/practicepapers',
      '/worksheets',
      '/revision',
      '/important',
      '/notes',
      '/practicals',
      '/formulas',
      '/diagrams',
    ].includes(path)
  const desc = l
    ? l.objective + ' · ' + l.subject + ' practice and worked examples.'
    : path === '/'
      ? 'Free study notes, textbook links, worksheets and exam practice for Indian students in Classes 1–12.'
      : (routeTitles[path] || 'This page is unavailable') +
        ' · Free learning resources for school students across India.'
  const meta =
    '<title>' +
    escape(title) +
    '</title><meta name="description" content="' +
    escape(desc) +
    '"><meta name="robots" content="' +
    (site && indexable ? 'index,follow' : 'noindex,follow') +
    '"><meta property="og:title" content="' +
    escape(title) +
    '"><meta property="og:type" content="website"><meta property="og:description" content="' +
    escape(desc) +
    '">' +
    (site
      ? '<link rel="canonical" href="' +
        site +
        path +
        '"><meta property="og:url" content="' +
        site +
        path +
        '"><meta property="og:image" content="' +
        site +
        '/students.webp">'
      : '')
  const ld = {
    '@context': 'https://schema.org',
    '@type': l ? 'LearningResource' : path === '/' ? 'WebSite' : 'WebPage',
    name: title,
    description: desc,
    inLanguage: l?.language === 'Hindi' ? 'hi' : l?.language === 'Marathi' ? 'mr' : 'en',
    isAccessibleForFree: true,
    ...(site && path !== '/' && path !== '/404'
      ? {
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' },
              { '@type': 'ListItem', position: 2, name: routeTitles[path], item: site + path },
            ],
          },
        }
      : {}),
    educationalLevel: l ? 'Class ' + l.grade : undefined,
    url: site ? site + path : undefined,
  }
  const alternates =
    site &&
    l &&
    ['fractions', 'bhinn'].includes(l.id) &&
    lessons.some((x) => x.id === 'bhinn') &&
    lessons.some((x) => x.id === 'fractions')
      ? '<link rel="alternate" hreflang="hi-IN" href="' +
        site +
        '/learn/bhinn"><link rel="alternate" hreflang="en-IN" href="' +
        site +
        '/learn/fractions">'
      : ''
  const markup = renderToString(<App path={path} />)
  const html = template
    .replace(
      '<title>Bharat Study Hub</title>',
      () =>
        meta +
        alternates +
        '<script type="application/ld+json">' +
        JSON.stringify(ld).replaceAll('<', '\\u003c') +
        '</script>',
    )
    .replace(
      '<div id="root"></div>',
      () => bootData(path) + '<div id="root" data-path="' + path + '">' + markup + '</div>',
    )
  if (path !== '/404') mkdirSync('dist' + path, { recursive: true })
  writeFileSync(path === '/404' ? 'dist/404.html' : 'dist' + path + '/index.html', html)
  if (indexable) urls.push(path)
}
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (site ? urls.map((p) => '<url><loc>' + site + p + '</loc></url>').join('') : '') +
    '</urlset>',
)
writeFileSync(
  'dist/robots.txt',
  'User-agent: *\n' + (site ? 'Allow: /\nSitemap: ' + site + '/sitemap.xml' : 'Disallow: /') + '\n',
)
const assets = readdirSync('dist/assets')
  .filter((f) => /\.(js|css|woff2)$/.test(f))
  .map((f) => '/assets/' + f)
const precache = [
  '/offline',
  '/offline.html',
  '/theme.js',
  '/logo.svg',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  ...assets.filter(
    (f) =>
      !f.includes('KaTeX') &&
      !f.includes('math-') &&
      !/^\/assets\/(mh|ssc)/i.test(f) &&
      !f.includes('/Maharashtra-'),
  ),
]
writeFileSync(
  'dist/sw.js',
  'const VERSION=' +
    Date.now() +
    ',PRECACHE=' +
    JSON.stringify(precache) +
    ',EXTRAS=' +
    JSON.stringify(assets.filter((f) => f.includes('KaTeX') || f.includes('math-'))) +
    ',ROUTES=' +
    JSON.stringify(routes) +
    ';\n' +
    read('scripts/worker.js'),
)
const { headers } = await import(process.cwd() + '/scripts/headers.mjs')
writeFileSync(
  'dist/_headers',
  '/*\n' +
    Object.entries(headers)
      .map(([k, v]) => '  ' + k + ': ' + v)
      .join('\n') +
    '\n',
)
writeFileSync('.build/routes.json', JSON.stringify(routes))
console.log(
  'Rendered',
  routes.length,
  'routes plus 404.',
  site ? urls.length + ' indexable' : 'Preview indexing disabled.',
)
