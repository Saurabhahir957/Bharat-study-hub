import * as extended from './extended.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as old from './mh-records.mjs'
import * as batch from './study.mjs'
const read = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json', 'utf8'))
const write = (file, value) => {
  const body = JSON.stringify(value, null, 2) + '\n'
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== body) fs.writeFileSync(file, body)
}
const books = read('resources').filter(
  (r) =>
    r.board === 'MSBSHSE' && r.kind === 'textbooks' && r.grades.length === 1 && r.published !== false,
)
const index = read('chapters')
const fourth = read('fourthChoices')
const insights = { ...read('subjectInsights'), ...extended.insights }
const pyqs = read('verifiedPyqs')
const lessons = read('lessons').filter((l) => l.published !== false)
// Editorial difficulty, in each reader lesson's original question order.
const readerLevels = {
  'mh-sets': ['Easy', 'Easy'],
  'mh-motion': ['Medium', 'Medium'],
  'mh-linear': ['Easy', 'Medium'],
  'mh-quadratic': ['Easy', 'Easy'],
  'mh-progression': ['Medium', 'Easy'],
  'mh-gravity': ['Medium', 'Easy'],
  'mh-shredhi': ['Easy', 'Easy'],
  'mh-units': ['Medium', 'Easy'],
  'mh-journal': ['Easy', 'Medium'],
  'mh-database': ['Easy', 'Medium'],
  'mh-mole': ['Medium', 'Easy'],
  'mh-logic': ['Easy', 'Medium'],
  'mh-demand': ['Medium', 'Medium'],
  'mh-density': ['Easy', 'Medium'],
  'mh-torque': ['Medium', 'Medium'],
}
const lock = fs.existsSync('data/editionOrder.json') ? read('editionOrder') : {}
const matrix = {},
  units = new Map(),
  coverage = {}
const out = 'data/generated/'
fs.mkdirSync(out, { recursive: true })
for (const b of books) {
  const rows = index[b.id] || []
  const digest = createHash('sha256').update(JSON.stringify(rows)).digest('hex')
  if (lock[b.id]) assert.equal(lock[b.id], digest, 'Review chapter ID migration for ' + b.id)
  if (rows.length) lock[b.id] = digest
  const book = (matrix[b.id] = {
    grade: b.grades[0],
    subject: b.subject,
    medium: b.languages,
    stream: b.stream,
    source: b.url,
    indexed: rows.length,
    chapters: {},
  })
  for (const [i, row] of rows.entries()) {
    const id = b.id + ':' + (i + 1)
    assert(row.title.trim() && !units.has(id))
    const companion = lessons.find((l) => l.source === b.id && l.title === row.title)
    const data = {
      id,
      insight: insights[id],
      items: [],
      papers: [],
      questions: [],
      companion: companion?.id,
    }
    if (companion)
      data.questions = companion.questions.map((q, i) => ({
        difficulty: readerLevels[companion.id]?.[i],
        question: q.text,
        options: q.choices,
        correct: q.answer,
        why: q.explanation,
      }))
    units.set(id, data)
    book.chapters[id] = { title: row.title, no: row.no }
  }
}
function unit(r, n = r.chapter) {
  const id = r.book + ':' + n
  assert(units.has(id), 'Unmapped chapter ' + id)
  return units.get(id)
}
for (const note of [...old.notes, ...batch.notes, ...extended.notes]) {
  const u = unit(note)
  assert(!u.note, u.id)
  for (const q of note.quiz)
    if (q.options.length === 3) {
      const choice = fourth[q.question]
      assert(choice, q.question)
      q.options.push(choice.option)
      q.difficulty = choice.difficulty
    }
  u.note = note
  u.questions = [...note.quiz, ...u.questions]
}
for (const extra of old.extras) unit(extra).extra = extra
for (const answer of [...old.solutions, ...batch.solutions, ...extended.solutions])
  unit(answer).items.push(answer)
for (const paper of [...old.papers, ...batch.papers, ...extended.papers])
  for (const n of paper.chapters) unit(paper, n).papers.push(paper)
const total = {
  books: books.length,
  chapters: units.size,
  notes: 0,
  quizChapters: 0,
  mcqs: 0,
  solutions: 0,
  paperChapters: 0,
  verifiedPYQs: 0,
}
for (const [id, u] of units) {
  const [book, n] = id.split(':')
  const seen = new Set()
  for (const q of u.questions) {
    const text = q.question.trim().normalize('NFKC').toLowerCase()
    assert(
      text &&
        !seen.has(text) &&
        q.why.trim() &&
        q.options.length === 4 &&
        q.options.every((s) => s.trim()) &&
        new Set(q.options).size === q.options.length &&
        Number.isInteger(q.correct) &&
        q.options[q.correct],
      id + ' ' + text,
    )
    seen.add(text)
  }
  const row = matrix[book].chapters[id]
  const count = u.questions.length
  const flags = {
    notes: !!u.note,
    reader: !!u.companion,
    solutions: u.items.length,
    mcqs: count,
    papers: u.papers.length,
    pyqs: pyqs.filter((q) => q.chapterId === id && q.verification === 'verified').length,
  }
  Object.assign(row, flags, {
    textbook: true,
    importantQuestions: u.papers.some((p) => p.chapters.length === 1) || !!u.companion,
    revision: !!u.note || !!u.companion,
    insight: !!u.insight,
    review: 'pending',
  })
  total.verifiedPYQs += flags.pyqs
  total.notes += Number(flags.notes || flags.reader)
  total.quizChapters += Number(count > 0)
  total.mcqs += count
  total.solutions += flags.solutions
  total.paperChapters += Number(flags.papers > 0)
  if (count || u.note || flags.solutions || flags.papers || flags.reader) {
    coverage[id] = flags
    write(out + 'mhUnit-' + book + '-' + n + '.json', u)
  }
}
// Combine only identical grade, stream, language, subject, year and board.
const groups = new Map()
for (const b of books) {
  const scope = JSON.stringify([b.board, b.grades, b.subject, b.stream, b.languages, b.year])
  if (!groups.has(scope)) groups.set(scope, [])
  groups.get(scope).push(b.id)
}
const subjectBank = {}
for (const ids of groups.values()) {
  ids.sort()
  const rows = ids
    .flatMap((book) => Object.keys(matrix[book].chapters).map((id) => units.get(id)))
    .filter((u) => u.questions.length)
  if (!rows.length) continue
  const bank = rows.flatMap((u) => u.questions.map((q) => ({ ...q, chapterId: u.id })))
  for (const book of ids)
    subjectBank[book] = {
      key: ids[0],
      chapters: rows.length,
      volumes: new Set(rows.map((r) => r.id.split(':')[0])).size,
    }
  write(out + 'mhBank-' + ids[0] + '.json', bank)
}
write('data/subjectBank.json', subjectBank)
write('data/editionOrder.json', lock)
write('data/mhSections.json', coverage)
write('SUBJECT_MATRIX.json', {
  scope:
    'Indexed editions only. Counts indicate presence, never complete exercise or session verification.',
  total,
  matrix,
})
for (const id of Object.keys(insights)) assert(units.get(id)?.note, id)
console.log(total)
