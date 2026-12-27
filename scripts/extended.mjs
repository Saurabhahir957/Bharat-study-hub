import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json', 'utf8'))
const { insight, ...guide } = read('biologyGuide')
const source = read('resources').find((b) => b.id === guide.book)
assert.equal(source.grades[0], 12)
assert.equal(
  read('chapters')[guide.book][guide.chapter - 1].title,
  'Reproduction in Lower and Higher Plants',
)
export const notes = [{ ...guide, quiz: read('biologyQuiz') }]
export const insights = { [guide.book + ':' + guide.chapter]: insight }
export const solutions = read('biologyAnswers')
export const papers = read('biologyPapers')
for (const r of [...solutions, ...papers]) {
  assert.equal(r.book, guide.book)
  if (r.chapters) {
    assert.deepEqual(r.chapters, [guide.chapter])
    assert(
      r.questions.length > 0 &&
        r.questions.every((q) => q.marks > 0 && q.answer.trim() && q.prompt.trim() && q.rubric.trim()),
    )
  } else {
    assert.equal(r.chapter, guide.chapter)
    assert(r.source.startsWith(source.url + '#page='))
  }
}
assert.equal(new Set(solutions.map((r) => r.exercise + '|' + r.question)).size, solutions.length)

import * as old from './mh-records.mjs'
const extra = read('maharashtraExpansion')
const chapters = read('chapters')
const books = new Map(
  read('resources')
    .filter((b) => b.board === 'MSBSHSE' && b.kind === 'textbooks' && b.published !== false)
    .map((b) => [b.id, b]),
)
function text(...fields) {
  for (const v of fields) assert(typeof v === 'string' && v.trim(), 'Missing text field')
}
function positive(i) {
  assert(Number.isSafeInteger(i) && i > 0)
}
const normalize = (s) => s.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' ')
const prompts = new Set()
function prompt(book, s) {
  text(s)
  const k = book + ':' + normalize(s)
  assert(!prompts.has(k), 'Repeated prompt ' + k)
  prompts.add(k)
}
assert.deepEqual(Object.keys(extra).sort(), ['notes', 'papers', 'solutions'])
for (const [kind, rows, base] of [
  ['notes', notes, read('sscNotes')],
  ['solutions', solutions, read('sscSolutions')],
  ['papers', papers, read('sscPapers')],
]) {
  const key = (r) =>
    JSON.stringify(
      kind === 'papers'
        ? [r.id]
        : kind === 'notes'
          ? [r.book, r.chapter]
          : [r.book, r.chapter, normalize(r.exercise), normalize(r.question)],
    )
  const previous = [...old[kind], ...rows, ...base]
  const used = new Set(previous.map(key))
  for (const r of previous) {
    for (const s of [
      r.prompt,
      ...(r.quiz || []).map((q) => q.question),
      ...(r.questions || []).map((q) => q.prompt),
    ])
      if (s) prompts.add(r.book + ':' + normalize(s))
  }
  assert(Array.isArray(extra[kind]))
  for (const r of extra[kind]) {
    const b = books.get(r.book)
    assert(b && !used.has(key(r)), 'Unknown edition or repeated record ' + key(r))
    used.add(key(r))
    const positions = kind === 'papers' ? r.chapters : [r.chapter]
    assert(Array.isArray(positions) && positions.length && positions.length === new Set(positions).size)
    for (const i of positions) {
      positive(i)
      assert(chapters[b.id]?.[i - 1])
    }
    if (kind === 'notes') {
      text(r.objective, r.concept, r.definition, r.rule, r.example, r.tip, r.mistake, r.recap)
      assert(Array.isArray(r.quiz) && r.quiz.length)
      for (const q of r.quiz) {
        prompt(b.id, q.question)
        text(q.why, ...q.options)
        assert(
          Array.isArray(q.options) &&
            q.options.length === 4 &&
            new Set(q.options.map(normalize)).size === 4,
        )
        assert(
          Number.isInteger(q.correct) &&
            q.correct >= 0 &&
            q.correct < 4 &&
            ['Easy', 'Medium', 'Hard'].includes(q.difficulty),
        )
      }
    } else if (kind === 'solutions') {
      prompt(b.id, r.prompt)
      text(r.exercise, r.question, r.answer, ...r.steps)
      assert(
        Array.isArray(r.steps) &&
          r.steps.length &&
          r.source.startsWith(b.url + '#page=') &&
          /^[1-9]\d*$/.test(r.source.slice(b.url.length + 6)),
        r.source,
      )
    } else {
      text(r.id, r.title, r.level)
      positive(r.minutes)
      assert(Array.isArray(r.questions) && r.questions.length)
      for (const q of r.questions) {
        prompt(b.id, q.prompt)
        positive(q.marks)
        text(q.answer, q.rubric)
      }
    }
    rows.push(r)
  }
}
