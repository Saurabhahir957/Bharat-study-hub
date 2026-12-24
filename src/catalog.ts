import { hasDemo } from './Experiments'
import { tr } from './i18n'
import boardRows from '../data/boards.json'
import lessonRows from '../data/lessons.json'
import sourceRows from '../data/resources.json'
import examRows from '../data/exams.json'
import rawChapters from '../data/chapters.json'
import rawChecks from '../data/checks.json'
export type Units = Record<string, { no: string; title: string }[]>
export type ClientData = {
  lookup?: string
  lessons: typeof lessonRows
  resources: typeof sourceRows
  checks: Record<string, { status: string }>
  chapters: Units
}
declare global {
  var studyData: ClientData | undefined
}
const local = globalThis.studyData
const checks = local?.checks ?? rawChecks
export const chapters: Units = local?.chapters ?? rawChapters
export const status = (url: string) =>
  (checks as Record<string, { status: string }>)[url]?.status || 'Pending'
export const boards = boardRows.filter(active),
  lessons = (local?.lessons ?? lessonRows).filter(active),
  exams = examRows.filter(active)
export const sources = (local?.resources ?? sourceRows)
  .filter(active)
  .filter((r) => status(r.url) !== 'Broken')
function active(r: object) {
  return !('published' in r) || r.published !== false
}
export const grades = Array.from({ length: 12 }, (_, i) => i + 1)
export const languages = [
  'English',
  'Hindi',
  'Marathi',
  'Gujarati',
  'Bengali',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Punjabi',
  'Odia',
  'Assamese',
  'Urdu',
  'Sindhi',
]
export const native = [
  'English',
  'हिन्दी',
  'मराठी',
  'ગુજરાતી',
  'বাংলা',
  'தமிழ்',
  'తెలుగు',
  'ಕನ್ನಡ',
  'മലയാളം',
  'ਪੰਜਾਬੀ',
  'ଓଡ଼ିଆ',
  'অসমীয়া',
  'اردو',
  'سنڌي',
]
export const stages = [
  { title: 'Primary', id: 'primary', from: 1, to: 5 },
  { title: 'Middle School', id: 'middle', from: 6, to: 8 },
  { title: 'Secondary', id: 'secondary', from: 9, to: 10 },
  { title: 'Senior Secondary', id: 'senior', from: 11, to: 12 },
]
export const libraries: Record<string, string> = {
  notes: 'Study notes',
  textbooks: 'Textbooks',
  papers: 'Question papers',
  samples: 'Sample papers',
  syllabus: 'Syllabus',
  formulas: 'Formula sheets',
  videos: 'Video lessons',
  guides: 'Exam guides',
  revision: 'Quick revision',
  worksheets: 'Worksheets',
  practicepapers: 'Practice papers',
  important: 'Important questions',
  practicals: 'Lab theory',
  diagrams: 'Interactive diagrams',
}
export const tools: Record<string, string> = {
  practice: 'MCQ practice',
  mock: 'Mock tests',
  flashcards: 'Flashcards',
  planner: 'Study planner',
  calculators: 'Calculators & periodic table',
  bookmarks: 'Bookmarks',
  recent: 'Recent studies',
  offline: 'Offline library',
  progress: 'My study',
}
export const info: Record<string, string> = {
  about: 'About us',
  contact: 'Contact & feedback',
  report: 'Report incorrect content',
  privacy: 'Privacy policy',
  terms: 'Terms of use',
  copyright: 'Copyright policy',
  disclaimer: 'Disclaimer',
  accessibility: 'Accessibility',
  sitemap: 'Sitemap',
}
export const pages: Record<string, string> = {
  boards: 'All boards',
  classes: 'Browse by class',
  'ncert-class-10-maths': 'NCERT Class 10 Mathematics',
  library: 'Study materials',
  exams: 'Competitive exams',
  tools: 'Study tools',
  search: 'Search',
  languages: 'Language & medium',
  ...libraries,
  ...tools,
  ...info,
}
export type Lesson = (typeof lessons)[number]
export type Source = (typeof sources)[number]
export type Question = Lesson['questions'][number] & { topic: string }
export const chapterQuestions = (l: Lesson) => l.questions.map((q) => ({ ...q, topic: l.title }))
export const questionBank = lessons.flatMap(chapterQuestions)
export const excerpt = (l: Lesson) =>
  l.body.replaceAll('**', '').split('\n')[0].split('।')[0].split('. ')[0].replace(/\.$/, '') +
  (l.language === 'Hindi' ? '।' : '.')
export const boardPath = (id: string) => '/boards/' + id.toLowerCase()
export const routeTitles: Record<string, string> = Object.fromEntries([
  ['/', 'Bharat Study Hub'],
  ...Object.entries(pages).map(([key, t]) => ['/' + key, t]),
  ...boards.map((b) => [boardPath(b.id), b.id + ' · ' + b.name]),
  ...grades.map((g) => ['/class/' + g, 'Class ' + g]),
  ...lessons.map((l) => [
    '/learn/' + l.id,
    l.title +
      ' · Class ' +
      l.grade +
      (l.source === 'ref-38' ? ' · NCERT study notes' : l.board ? ' · ' + l.board : ''),
  ]),
  ...exams.map((e) => ['/exams/' + e.id, e.title + ' preparation']),
])
export const libraryRoutes = Object.keys(libraries)
export const titleFor = (path: string) => routeTitles[path] ?? 'Page not found'
export const query = (path: string, params: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams()
  for (const [key, val] of Object.entries(params)) if (val) q.set(key, String(val))
  return path + (q.size ? '?' + q : '')
}
export const isLab = (l: Lesson) =>
  hasDemo(l.id) ||
  ['light', 'electricity', 'fractions', 'bhinn', 'polynomials', 'perimeter'].includes(l.id)
export type Result = {
  title: string
  href: string
  kind: string
  board: string
  grades: number[]
  languages: string[]
  subject: string
  year: string
  stream: string
  exam: string
  extra: string
  lesson?: Lesson
  resource?: Source
}
const blank = {
  board: '',
  grades: [] as number[],
  languages: [] as string[],
  subject: '',
  year: '',
  stream: '',
  exam: '',
  extra: '',
}
export const schoolResults: Result[] = [
  ...lessons.map((l) => ({
    ...l,
    href: '/learn/' + l.id,
    kind: 'notes',
    grades: [l.grade],
    languages: [l.language],
    exam: '',
    extra: [
      l.objective,
      l.body,
      l.subject === 'Mathematics' ? 'Maths गणित' : '',
      l.subject === 'Science' ? 'विज्ञान' : '',
    ].join(' '),
    lesson: l,
  })),
  ...sources.map((r) => ({
    ...r,
    href: r.url,
    extra: [r.publisher, r.chapter, ...(chapters[r.id] || []).map((x) => x.title)].join(' '),
    resource: r,
  })),
]
export const results: Result[] = [
  ...schoolResults,
  ...exams.map((e) => ({
    ...blank,
    href: '/exams/' + e.id,
    title: e.title,
    exam: e.id,
    kind: 'exams',
    extra: e.track,
  })),
  ...boards.map((b) => ({
    ...blank,
    board: b.id,
    grades: b.grades,
    href: boardPath(b.id),
    title: b.id + ' · ' + b.name,
    kind: 'boards',
    extra: b.region,
  })),
  ...Object.entries(libraries).map(([k, title]) => ({
    ...blank,
    title,
    href: '/' + k,
    kind: 'library',
  })),
  ...Object.entries(tools).map(([k, title]) => ({ ...blank, title, href: '/' + k, kind: 'tools' })),
  ...grades.map((g) => ({
    ...blank,
    grades: [g],
    href: '/class/' + g,
    title: 'Class ' + g,
    kind: 'classes',
  })),
]
export const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))].sort()
export function searchText(r: Result) {
  return [
    r.title,
    r.board,
    r.subject,
    r.extra,
    pages[r.kind],
    r.year,
    ...r.languages,
    ...r.grades.map((g) => 'class ' + g),
    r.exam,
    r.stream,
    ...r.languages.map((l) => native[languages.indexOf(l)]),
  ]
    .join(' ')
    .toLocaleLowerCase()
    .normalize('NFC')
}
const words = new WeakMap(results.map((r) => [r, searchText(r)]))
type LookupRow = [string, string, string, number[], string[], string, string, string, string, string]
export async function suggest() {
  const file = local?.lookup
  if (!file) return results
  const response = await fetch(file)
  if (!response.ok) throw Error('Title index unavailable')
  const entries: LookupRow[] = await response.json()
  const byHref = new Map<string, Result>()
  for (const [title, kind, board, grades, languages, subject, year, stream, exam, extra] of entries) {
    const href = query('/search', {
      q: title,
      kind,
      board,
      grade: grades.length === 1 ? grades[0] : undefined,
      year,
      subject,
      language: languages.length === 1 ? languages[0] : undefined,
    })
    const row = { title, kind, board, grades, languages, subject, year, stream, exam, extra, href }
    words.set(row, searchText(row))
    byHref.set(href, row)
  }
  return [...results, ...byHref.values()]
}
function close(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  if (a.length > b.length) return close(b, a)
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return (
    a.slice(i + (a.length === b.length ? 1 : 0)) === b.slice(i + 1) ||
    a
      .slice(i, i + 2)
      .split('')
      .reverse()
      .join('') +
      a.slice(i + 2) ===
      b.slice(i)
  )
}
export function search(q: string, list = results) {
  const terms = q.trim().toLocaleLowerCase().normalize('NFC').split(/\s+/).slice(0, 10)
  if (!terms[0]) return list
  return list
    .map((r) => {
      const hay = words.get(r) || searchText(r),
        title = r.title.toLowerCase()
      const score = terms.map((t) => {
        if (/^\d{1,2}$/.test(t)) return r.grades.includes(+t) ? 3 : 0
        if (title.includes(t)) return title === t ? 12 : 6
        if (hay.includes(t)) return 3
        return t.length >= 4 && hay.split(/[^\p{L}\p{M}0-9]+/u).some((w) => close(w, t)) ? 1 : 0
      })
      return { r, score: score.includes(0) ? 0 : score.reduce<number>((a, b) => a + b, 0) }
    })
    .filter((a) => a.score)
    .sort((a, b) => b.score - a.score)
    .map((a) => a.r)
}

export const marking: Record<string, [number, number, string]> = {
  'jee-main': [4, 1, '2026 · Paper 1 single-answer practice'],
  neet: [4, 1, '2026 · The official paper has 180 questions in 180 minutes.'],
  cuet: [5, 1, '2026 · Single-answer practice across language and general aptitude'],
  nda: [1, 1 / 3, '2026 · Normalised scoring with a one-third deduction'],
  'mht-cet': [1, 0, 'Independent equal-weight drill. The official test uses subject weights.'],
  'jee-advanced': [1, 0, 'Independent scoring. Follow the instructions for each official section.'],
  nmms: [1, 0, 'Independent scoring. Check your state selection notice for timing and rules.'],
}
export function markingText(id: string) {
  const [plus, minus] = marking[id] || [1, 0]
  return (
    '+' +
    plus +
    ' ' +
    tr('correct') +
    ' · ' +
    (minus === 1 / 3 ? '−⅓' : minus ? '−' + minus : '0') +
    ' ' +
    tr('incorrect') +
    ' · 0 ' +
    tr('skipped')
  )
}
