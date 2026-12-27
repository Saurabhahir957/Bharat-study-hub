import './question-coverage.mjs'
import * as extended from './extended.mjs'
import { notes as batch } from './study.mjs'
import { notes as prior, summary as mhSummary } from './mh-records.mjs'
import './mh-tracker.mjs'
import './curriculum.mjs'
import fs from 'node:fs'
const mhNotes = [...prior, ...batch, ...extended.notes]
const read = (t) => JSON.parse(fs.readFileSync('data/' + t + '.json', 'utf8'))
const [boards, lessons, catalog, exams] = ['boards', 'lessons', 'resources', 'exams'].map((t) =>
  read(t).filter((x) => x.published !== false),
)
const audit = read('checks')
const status = (r) => audit[r.url]?.status ?? 'Not checked'
const sources = catalog.filter((r) => status(r) !== 'Broken')
const checked = (r) => status(r) === 'Reachable'
const tally = (rows) =>
  [...new Set(rows.map(status))]
    .map((s) => rows.filter((r) => status(r) === s).length + ' ' + s)
    .join(', ')
const list = (items) => [...new Set(items.filter(Boolean))].join(', ') || '—'
const languages = [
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
const total = (items) => items.reduce((n, i) => n + i.questions.length, 0)
const table = (header, rows) =>
  [header, header.map(() => '---'), ...rows]
    .map((row) => '| ' + row.map((v) => String(v).replaceAll('|', '&#124;')).join(' | ') + ' |')
    .join('\n')
function uniqSubjects() {
  return new Set(sources.map((r) => r.subject).filter(Boolean)).size
}
const date = new Date().toISOString().slice(0, 10)
const cbseIndex = sources.filter((r) => r.review.startsWith('Official index'))
const ncertMaths = lessons.filter((l) => l.source === 'ref-38' && !l.board)
const { total: inventory } = JSON.parse(fs.readFileSync('SUBJECT_MATRIX.json'))
const coverage = [
  '# Content coverage · ' + date,
  'The catalogue counts links. It does not count every document a destination may contain. Reachable means the live check returned a nonempty HTTP 200 response. The other statuses need manual confirmation. No record implies comprehensive syllabus coverage, recognition today, or independent teacher approval.',
  '## Inventory',
  '- ' + boards.length + ' board directory entries. Portal checks include ' + tally(boards) + '.',
  '- ' +
    sources.length +
    ' publisher resource listings across ' +
    new Set(sources.map((s) => s.board).filter(Boolean)).size +
    ' specific boards plus general and competitive resources. Checks include ' +
    tally(sources) +
    '.',
  '- ' +
    lessons.length +
    ' standard reader lessons with one worked example, a written exercise and a formula or equation each. ' +
    total(lessons) +
    ' original chapter MCQs also power the flashcards. ' +
    exams.length +
    ' exam guides include ' +
    total(exams) +
    ' additional MCQs. Timed practice reuses these banks.',
  '- ' +
    lessons.filter((l) => l.board).length +
    ' lessons reference board-specific resources. Another ' +
    ncertMaths.length +
    ' follow the chapter order of NCERT Class X Mathematics and ' +
    (lessons.filter((l) => !l.board).length - ncertMaths.length) +
    ' cover general revision. Educator sign-off remains pending for all.',
  '- ' +
    cbseIndex.length +
    ' references transcribed from official CBSE indexes include ' +
    cbseIndex.filter((r) => r.kind === 'syllabus').length +
    ' curriculum references, ' +
    cbseIndex.filter((r) => r.title.endsWith('sample paper')).length +
    ' sample papers and ' +
    cbseIndex.filter((r) => r.title.endsWith('marking scheme')).length +
    ' marking schemes. Individual availability is tracked separately.',
  '- ' +
    Object.values(read('chapters')).flat().length +
    ' indexed contents entries across ' +
    Object.keys(read('chapters')).length +
    ' books including ' +
    Object.keys(read('chapters')).filter((id) => id.startsWith('mh')).length +
    ' Balbharati editions, 4 NCERT indexes and a Tamil Nadu textbook. Entries include literary units and parallel media. Session applicability is unconfirmed.',
  '- ' +
    (catalog.length - sources.length) +
    ' additional broken references suppressed. ' +
    uniqSubjects() +
    ' distinct tagged subject labels including spelling and course variants. ' +
    lessons.length +
    ' printable mini papers reuse the chapter exercises.',
  '## Maharashtra study room',
  inventory.books +
    ' textbook editions · ' +
    inventory.chapters +
    ' indexed headings · ' +
    inventory.notes +
    ' headings with a guide or reader lesson · ' +
    inventory.quizChapters +
    ' with quizzes · ' +
    inventory.mcqs +
    ' four-option questions · ' +
    inventory.solutions +
    ' worked answers · ' +
    inventory.paperChapters +
    ' with practice papers · ' +
    inventory.verifiedPYQs +
    ' authenticated previous year questions. See [per-edition matrix](SUBJECT_MATRIX.json). Totals include reader materials and overlap the breakdown below.',
  'Class 10 English mathematics · ' +
    batch.length +
    ' guides, ' +
    batch.flatMap((n) => n.quiz).length +
    ' MCQs. See PROGRESS.json for selected answers and papers. Educator review pending.',
  '' +
    mhSummary +
    ' in the original Class 8 collection. See MH_TRACKER.md for combined totals. These are separate from the standard reader and exam counts below.',
  '## Board coverage',
  'Grade shortcuts are provisional. The grade, stream and language of an individual listing take priority. A dash means no tagged content.',
  table(
    [
      'Board',
      'Area',
      'Class shortcuts',
      'Resource links',
      'HTTP 200',
      'Original lessons',
      'Listed media',
    ],
    boards.map((b) => {
      const matches = sources.filter((r) => r.board === b.id)
      return [
        b.id,
        b.region,
        list(b.grades),
        matches.length,
        matches.filter(checked).length,
        lessons.filter((l) => l.board === b.id).length,
        list(matches.flatMap((x) => x.languages)),
      ]
    }),
  ),
  '## Book contents and lesson links',
  table(
    ['Publisher book', 'Grade', 'Medium', 'Contents entries', 'Linked independent notes'],
    Object.entries(read('chapters')).map(([id, items]) => {
      const book = catalog.find((r) => r.id === id)
      return [
        id + ' · ' + book.title,
        list(book.grades),
        list(book.languages),
        items.length,
        lessons.filter((l) => l.source === id).length + mhNotes.filter((n) => n.book === id).length,
      ]
    }),
  ),
  '## Class and subject coverage',
  table(
    ['Class', 'Subject', 'Language', 'Alignment', 'Lessons', 'MCQs'],
    lessons
      .slice()
      .sort((a, b) => a.grade - b.grade)
      .map((l) => [l.grade, l.subject, l.language, l.board || 'General', l.title, l.questions.length]),
  ),
  '## Medium coverage',
  'Publisher filters indicate possible media in a collection, not availability of each combination. Interface and content languages are tracked separately.',
  table(
    ['Medium', 'Publisher listings', 'Original lessons'],
    languages.map((l) => [
      l,
      sources.filter((r) => r.languages.includes(l)).length,
      lessons.filter((x) => x.language === l).length,
    ]),
  ),
  '## Exam practice',
  table(
    ['Track', 'Original questions', 'Minutes', 'Official references'],
    exams.map((e) => [
      e.title,
      e.questions.length,
      e.minutes,
      list(sources.filter((r) => r.exam === e.id).map((r) => r.id)),
    ]),
  ),
  '## Resource-level mapping',
  'An absent cell means unknown or collection-wide. References are link-only. The source register gives the official addresses and audit dates.',
  table(
    ['ID', 'Board / exam', 'Class', 'Year', 'Subject', 'Medium', 'Stream', 'Category', 'Link check'],
    sources.map((r) => [
      r.id,
      r.board || r.exam || 'General',
      list(r.grades),
      r.year || '—',
      r.subject || '—',
      list(r.languages),
      r.stream || '—',
      r.kind,
      status(r),
    ]),
  ),
]
fs.writeFileSync('CONTENT_COVERAGE.md', coverage.join('\n\n') + '\n')
const ref = (r) => '[' + (r.title || r.name) + '](' + r.url + ')'
fs.writeFileSync(
  'SOURCES.md',
  [
    '# Source register',
    'Official sites were reviewed via search or direct visits for metadata. No external textbooks, question papers or government logos are redistributed. Each resource is linked under its publisher’s own terms. Original examples, lesson wording, diagrams and questions were created for this project. The student and school-object illustrations were generated for this site.',
    '## Board directory evidence',
    'The [Ministry list](https://www.education.gov.in/sites/upload_files/mhrd/files/List_School_Boards.pdf) is a historical starting point. Updates include the [Assam merger](https://asseb.in/) and the [Telangana directory](https://www.telangana.gov.in/state-web-directory/). Jurisdictions are search labels. Names, eligibility and class range must be reconfirmed against the latest notifications before certifying a listing. Websites returning an inconclusive check are not linked as direct portal buttons on board pages.',
    table(
      ['Entry', 'Portal', 'Directory reviewed', 'Availability'],
      boards.map((r) => [r.id, ref(r), r.reviewed, status(r)]),
    ),
    '## Official resources',
    'The date of source identification is separate from the automated HTTP check. A redirect, server error or inconclusive robots policy is not counted as a successful response.',
    table(
      ['ID', 'Official source', 'Publisher', 'Identified', 'Evidence', 'HTTP check', 'Checked on'],
      catalog.map((r) => [
        r.id,
        ref(r),
        r.publisher,
        r.verified,
        r.review,
        status(r),
        audit[r.url]?.time.slice(0, 10) || '—',
      ]),
    ),
    '## Original lesson references',
    'The general NCERT catalogue is suggested further reading for independent modules. It does not establish a board mapping.',
    table(
      ['Lesson', 'Reference', 'Status'],
      lessons.map((l) => [l.title, l.source, l.review]),
    ),
    'Exam questions are independent short exercises. See the exam table in CONTENT_COVERAGE.md for related publisher destinations.',
  ].join('\n\n') + '\n',
)
console.log(coverage.slice(3, 7).join('\n'))
