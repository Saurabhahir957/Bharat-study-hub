import * as extended from './extended.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { notes as legacy, solutions as oldAnswers, papers as oldPapers } from './mh-records.mjs'
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const json = (x) => JSON.stringify(x, null, 2) + '\n'
const index = read('data/chapters.json')
const books = read('data/resources.json').filter(
  (b) => b.kind === 'textbooks' && b.published !== false && index[b.id],
)
const byId = new Map(books.map((b) => [b.id, b]))
const kinds = ['Notes', 'Quiz', 'Solutions', 'Papers']
const path = (k) => 'data/ssc' + k + '.json'
const data = Object.fromEntries(kinds.map((k) => [k, read(path(k))]))
const key = (r) => r.book + ':' + r.chapter
function id(k, r) {
  return k === 'Papers'
    ? r.id
    : k === 'Solutions'
      ? JSON.stringify([key(r), r.exercise, r.question])
      : key(r)
}
const pending = []
for (const file of process.argv.slice(2)) {
  const raw = fs.readFileSync(file, 'utf8')
  const blocks = file.endsWith('.md')
    ? [...raw.matchAll(/^```json\s*\n([\s\S]*?)^```/gm)].map((m) => m[1])
    : [raw]
  assert(blocks.length, 'Expected fenced JSON in Markdown')
  for (const block of blocks)
    for (const [k, rows] of Object.entries(JSON.parse(block))) {
      assert(kinds.includes(k) && Array.isArray(rows))
      for (const row of rows) {
        const existing = data[k].find((r) => id(k, r) === id(k, row))
        if (existing) assert.deepEqual(row, existing, 'Conflicting record ' + id(k, row))
        else {
          data[k].push(row)
          pending.push(k)
        }
      }
    }
}
function text(...xs) {
  for (const s of xs) assert(typeof s === 'string' && s.trim(), JSON.stringify(xs))
}
const prompts = new Set()
function prompt(s) {
  text(s)
  const p = s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
  assert(!prompts.has(p), 'Repeated prompt ' + s)
  prompts.add(p)
}
const manifest = {}
for (const k of kinds) {
  const seen = new Set()
  for (const r of data[k]) {
    const b = byId.get(r.book)
    assert(
      b?.board === 'MSBSHSE' &&
        b.languages.includes('English') &&
        !legacy.some((l) => l.book === r.book),
      r.book,
    )
    const uid = id(k, r)
    assert(!seen.has(uid), uid)
    seen.add(uid)
    const info = (manifest[r.book] ??= { notes: [], solutions: [], papers: [] })
    const chapters = k === 'Papers' ? r.chapters : [r.chapter]
    assert(Array.isArray(chapters) && chapters.length && new Set(chapters).size === chapters.length)
    for (const n of chapters) {
      assert(Number.isInteger(n) && index[r.book][n - 1], uid)
      if (k !== 'Quiz') {
        const list = info[k.toLowerCase()]
        if (!list.includes(n)) list.push(n)
      }
    }
    if (k === 'Notes')
      text(r.objective, r.concept, r.definition, r.rule, r.example, r.tip, r.mistake, r.recap)
    else if (k === 'Quiz') {
      assert(Array.isArray(r.quiz) && r.quiz.length)
      for (const q of r.quiz) {
        prompt(q.question)
        text(q.why, ...q.options)
        assert(
          Array.isArray(q.options) &&
            q.options.length === 4 &&
            new Set(q.options).size === 4 &&
            Number.isInteger(q.correct) &&
            q.correct >= 0 &&
            q.correct < 4,
        )
      }
    } else if (k === 'Solutions') {
      text(r.exercise, r.question, r.answer, ...r.steps)
      prompt(r.prompt)
      assert(
        Array.isArray(r.steps) &&
          r.steps.length &&
          r.source.startsWith(b.url + '#page=') &&
          /^[1-9]\d*$/.test(r.source.slice(b.url.length + 6)),
        r.source,
      )
    } else {
      text(r.id, r.title, r.level)
      assert(
        Number.isInteger(r.minutes) && r.minutes > 0 && Array.isArray(r.questions) && r.questions.length,
      )
      for (const q of r.questions) {
        prompt(q.prompt)
        text(q.answer, q.rubric)
        assert(Number.isInteger(q.marks) && q.marks > 0)
      }
    }
  }
}
assert.deepEqual(data.Notes.map(key).sort(), data.Quiz.map(key).sort())
for (const info of Object.values(manifest))
  for (const n of [...info.solutions, ...info.papers]) assert(info.notes.includes(n))
const notes = data.Notes.map((n) => ({ ...n, quiz: data.Quiz.find((q) => key(q) === key(n)).quiz }))
const sets = read('data/sscSets.json')
const setKey = (r) => key(r) + ':' + r.exercise
const ids = new Set()
for (const r of sets) {
  text(r.exercise, r.editionEvidence)
  assert(
    index[r.book]?.[r.chapter - 1] &&
      Number.isInteger(r.page) &&
      r.page > 0 &&
      r.source === byId.get(r.book).url + '#page=' + r.page &&
      !ids.has(setKey(r)),
    r.source,
  )
  ids.add(setKey(r))
}
for (const r of data.Solutions) assert(ids.has(setKey(r)), setKey(r))
const uncovered = sets.filter((s) => !data.Solutions.some((r) => setKey(s) === setKey(r))).map(setKey)
const progress = {
  version: 4,
  questionCoverage: 'QUESTION_COVERAGE.json',
  additionalGuides: {
    notes: extended.notes.length,
    mcqs: extended.notes.flatMap((n) => n.quiz).length,
    solutions: extended.solutions.length,
    papers: extended.papers.length,
  },
  curriculumMatrix: 'SUBJECT_MATRIX.json',
  review: 'Independent drafts, session and educator review pending',
  completed: { classes: 0, subjects: 0, chapters: 0 },
  batch: {
    notes: notes.length,
    mcqs: notes.flatMap((n) => n.quiz).length,
    solutions: data.Solutions.length,
    papers: data.Papers.length,
    written: data.Papers.flatMap((p) => p.questions).length,
    verifiedPYQs: 0,
    exerciseSets: sets.length,
    withoutSolutions: uncovered.length,
  },
  books: manifest,
  next: 'Review SSC diagram assumptions and in-text activities. Check Science I diagrams and activities, then inventory Class 10 Science and Technology Part II, chapter 1.',
}
const readPyqs = new Set(
  read('data/verifiedPyqs.json')
    .filter((q) => q.verification === 'verified')
    .map((q) => q.chapterId),
)
const missing = read('data/resources.json')
  .filter(
    (b) =>
      b.board === 'MSBSHSE' && b.kind === 'textbooks' && b.grades.length === 1 && b.published !== false,
  )
  .map((b) => {
    const chapters = (index[b.id] || []).map((u, i) => {
      const match = (r) => r.book === b.id && r.chapter === i + 1
      const gaps = []
      if (![...legacy, ...notes, ...extended.notes].some(match)) gaps.push('study room notes and quiz')
      if (![...oldAnswers, ...data.Solutions, ...extended.solutions].some(match)) gaps.push('solutions')
      if (
        ![...oldPapers, ...data.Papers, ...extended.papers].some(
          (p) => p.book === b.id && p.chapters.includes(i + 1),
        )
      )
        gaps.push('papers')
      if (!readPyqs.has(b.id + ':' + (i + 1))) gaps.push('verified PYQs')
      return [i + 1, ...gaps]
    })
    return {
      book: b.id,
      grade: b.grades[0],
      subject: b.subject,
      medium: b.languages,
      indexPending: !chapters.length,
      chapters,
    }
  })
function save(file, value) {
  const body = json(value)
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === body) return
  fs.writeFileSync(file + '.tmp', body)
  fs.renameSync(file + '.tmp', file)
}
for (const k of new Set(pending)) save(path(k), data[k])
save('data/sscIndex.json', manifest)
save('PROGRESS.json', progress)
save('MISSING_CONTENT.json', {
  uncovered,
  scope:
    'Catalogued Maharashtra study room only. First value is chapter position followed by absent categories. All entries require full exercise, PYQ, session and educator verification. Earlier reader lessons tracked separately.',
  missing,
})
console.log(progress.batch)
export { notes, manifest }
export const solutions = data.Solutions,
  papers = data.Papers
