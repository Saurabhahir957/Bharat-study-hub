import * as extended from './extended.mjs'
import fs from 'node:fs'
const load = (key) => JSON.parse(fs.readFileSync('data/' + key + '.json'))
import * as batch from './study.mjs'
import {
  notes as prior,
  solutions as previous,
  extras,
  papers as earlier,
  summary,
  regionalCoverage,
} from './mh-records.mjs'
const notes = [...prior, ...batch.notes, ...extended.notes],
  solutions = [...previous, ...batch.solutions, ...extended.solutions],
  papers = [...earlier, ...batch.papers, ...extended.papers]
const checks = load('checks'),
  chapters = load('chapters'),
  lessons = load('lessons')
const books = load('resources').filter(
  (r) =>
    r.board === 'MSBSHSE' && r.kind === 'textbooks' && r.grades.length === 1 && r.published !== false,
)
const rows = [
  '# Maharashtra coverage by class and edition',
  '',
  summary +
    ' in the original Class 8 collection. See the table for combined totals. Class 10 counts in PROGRESS.json.',
  '',
  'Each row records a published edition or one contents heading. A dash means no recorded material. Source status refers to the PDF response at the recorded date. Neither a publication date nor an HTTP check establishes a prescribed academic session. Session, translation, official assessment pattern and educator review remain pending throughout.',
  '',
  'Testing distinguishes structured study room records from the earlier reader and from titles alone. Run node tests/mh-content.mjs and see TEST_REPORT.md for the test sample. A checked data structure is not educator approval. Written questions recur across paper arrangements.',
  '',
  '| Class | Books | Contents | Study guides | Earlier lessons | Exercise answers |',
  '|---|---:|---:|---:|---:|---:|',
]
for (let grade = 1; grade <= 12; grade++) {
  const list = books.filter((r) => r.grades[0] === grade)
  const include = (id) => list.some((b) => b.id === id)
  rows.push(
    '| ' +
      [
        grade,
        list.length,
        list.flatMap((b) => chapters[b.id] || []).length,
        notes.filter((n) => include(n.book)).length,
        lessons.filter((l) => include(l.source)).length,
        solutions.filter((n) => include(n.book)).length,
      ].join(' | ') +
      ' |',
  )
}
for (const b of books.sort((a, b) => a.grades[0] - b.grades[0])) {
  const units = chapters[b.id] || []
  const check = checks[b.url]
  rows.push(
    '',
    '## Class ' + b.grades[0] + ' · ' + b.title + ' · ' + b.languages.join(', '),
    '',
    '[Balbharati textbook](' +
      b.url +
      ') · ' +
      b.id +
      ' · ' +
      (b.stream || 'Stream unspecified') +
      ' · ' +
      (check?.status || 'Unchecked') +
      ' ' +
      (check?.time || '').slice(0, 10),
    '',
  )
  if (!units.length) {
    rows.push('Contents pending. No chapter coverage confirmed.')
    continue
  }
  rows.push(
    '| Entry | Title | Solutions | Notes | Concepts | Written prompts | MCQs | Other quiz tasks | Papers | Test scope |',
    '|---|---|---|---|---|---|---|---|---|---|',
  )
  units.forEach((u, i) => {
    const match = (n) => n.book === b.id && n.chapter === i + 1
    const note = notes.find(match),
      prev = lessons.find((l) => l.source === b.id && l.title === u.title)
    const count = papers.filter((p) => p.book === b.id && p.chapters.includes(i + 1))
    rows.push(
      '| ' +
        [
          u.no,
          u.title,
          solutions.filter(match).length,
          note || prev ? 'Draft' : '—',
          note || prev ? 'Draft' : '—',
          count.filter((x) => x.chapters.length === 1).flatMap((p) => p.questions).length +
            (prev ? 1 : 0),
          note?.quiz.length || prev?.questions.length,
          extras.some(match) ? 3 : 0,
          count.length,
          note ? 'Data checks' : prev ? 'Reader inventory' : 'Index only',
        ]
          .map((x) => String(x || '—').replaceAll('|', '&#124;'))
          .join(' | ') +
        ' |',
    )
  })
}
fs.writeFileSync('MH_TRACKER.md', rows.join('\n') + '\n')

fs.writeFileSync('data/mhRegionalCoverage.json', JSON.stringify(regionalCoverage, null, 2) + '\n')
