import { renderToString } from 'react-dom/server'
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { App } from './App'
import { routeTitles, lessons, boards, sources, boardPath, status } from './catalog'
const read = (file: string) => readFileSync(file, 'utf8')
const template = read('dist/index.html')
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : ''
if (site && !site.startsWith('https://')) throw Error('Use an HTTPS site origin')
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const urls: string[] = []
const routes = Object.keys(routeTitles)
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
      '/search',
      '/offline',
      '/recent',
      '/bookmarks',
      '/progress',
      '/planner',
      '/report',
      '/contact',
    ].includes(path) &&
    (!b || sources.some((s) => s.board === b.id && status(s.url) === 'Reachable'))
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
    inLanguage: l?.language === 'Hindi' ? 'hi' : 'en',
    isAccessibleForFree: true,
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
      () => '<div id="root" data-path="' + path + '">' + markup + '</div>',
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
  ...assets.filter((f) => !f.includes('KaTeX') && !f.includes('math-')),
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
