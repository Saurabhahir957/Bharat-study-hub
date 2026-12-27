import * as extended from '../scripts/extended.mjs'
// Read-only integrity test. Run the curriculum generator first. --strict gates completion.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as legacy from '../scripts/mh-records.mjs'
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
const data = (name) => read('data/' + name + '.json')
const { matrix, total } = read('SUBJECT_MATRIX.json')
const source = data('chapters'),
  lock = data('editionOrder'),
  sections = data('mhSections')
const books = data('resources').filter(
  (b) =>
    b.board === 'MSBSHSE' && b.kind === 'textbooks' && b.grades.length === 1 && b.published !== false,
)
const lessons = data('lessons').filter((l) => l.published !== false)
const notes = [...legacy.notes, ...data('sscNotes'), ...extended.notes]
const quizzes = [...legacy.notes, ...data('sscQuiz'), ...extended.notes]
const answers = [...legacy.solutions, ...data('sscSolutions'), ...extended.solutions]
const papers = [...legacy.papers, ...data('sscPapers'), ...extended.papers]
const sets = data('sscSets')
const pyqs = data('verifiedPyqs')
const key = (r) => r.book + ':' + r.chapter
const setKey = (r) => key(r) + ':' + r.exercise
const seen = new Set(),
  files = new Set()
const counts = {
  books: books.length,
  chapters: 0,
  notes: 0,
  quizChapters: 0,
  mcqs: 0,
  solutions: 0,
  paperChapters: 0,
  verifiedPYQs: 0,
}
const gaps = {
  indexes: 0,
  notes: 0,
  quiz: 0,
  solutions: 0,
  papers: 0,
  exerciseInventories: 0,
  review: 0,
  threeOptionQuestions: 0,
}
assert.equal(Object.keys(matrix).length, books.length)
for (const b of books) {
  const entry = matrix[b.id],
    rows = source[b.id] || []
  assert.match(b.url, /^https:\/\/e?books\.ebalbharati\.in\/pdfs\/\d+\.pdf$/)
  assert.deepEqual(
    [entry.grade, entry.subject, entry.medium, entry.stream, entry.source, entry.indexed],
    [b.grades[0], b.subject, b.languages, b.stream, b.url, rows.length],
    b.id,
  )
  if (!rows.length) gaps.indexes++
  else assert.equal(lock[b.id], createHash('sha256').update(JSON.stringify(rows)).digest('hex'), b.id)
  assert.deepEqual(
    Object.keys(entry.chapters),
    rows.map((_, i) => b.id + ':' + (i + 1)),
  )
  for (const [i, row] of rows.entries()) {
    const id = b.id + ':' + (i + 1),
      r = entry.chapters[id]
    assert(row.title.trim() && !seen.has(id))
    seen.add(id)
    counts.chapters++
    assert.deepEqual([r.no, r.title], [row.no, row.title], id)
    const match = (x) => key(x) === id
    const note = notes.find(match)
    const companion = lessons.find((l) => l.source === b.id && l.title === row.title)
    const solutions = answers.filter(match)
    const tests = papers.filter((p) => p.book === b.id && p.chapters.includes(i + 1))
    const questions = [
      ...(quizzes.find(match)?.quiz || []).map((q) => [q.question, q.options[q.correct], q.why]),
      ...(companion?.questions || []).map((q) => [q.text, q.choices[q.answer], q.explanation]),
    ]
    const past = pyqs.filter((q) => q.chapterId === id)
    const expected = {
      notes: !!note,
      reader: !!companion,
      solutions: solutions.length,
      mcqs: questions.length,
      papers: tests.length,
      pyqs: past.length,
    }
    for (const [k, v] of Object.entries(expected)) assert.equal(r[k], v, id + ' ' + k)
    gaps.notes += Number(!note && !companion)
    gaps.quiz += Number(!questions.length)
    gaps.papers += Number(!tests.length)
    gaps.solutions += Number(!solutions.length)
    gaps.exerciseInventories += Number(!sets.some(match))
    gaps.review += Number(r.review !== 'verified')
    counts.notes += Number(!!note || !!companion)
    counts.quizChapters += Number(!!questions.length)
    counts.mcqs += questions.length
    counts.solutions += solutions.length
    counts.paperChapters += Number(!!tests.length)
    counts.verifiedPYQs += past.length
    if (!Object.values(expected).some(Boolean)) {
      assert(!sections[id], id)
      continue
    }
    for (const [k, v] of Object.entries(expected)) assert.equal(sections[id][k], v, id + ' section ' + k)
    const name = 'mhUnit-' + b.id + '-' + (i + 1) + '.json'
    files.add(name)
    const unit = read('data/generated/' + name)
    assert.equal(unit.id, id)
    assert.equal(unit.companion, companion?.id)
    assert.equal(!!unit.note, !!note)
    if (note) {
      assert.equal(key(unit.note), id)
      for (const field of [
        'objective',
        'concept',
        'definition',
        'rule',
        'example',
        'recap',
        'tip',
        'mistake',
      ])
        assert(unit.note[field].trim() && unit.note[field] === note[field], id + ' ' + field)
    }
    assert.deepEqual(unit.items, solutions, id)
    assert.deepEqual(unit.papers, tests, id)
    for (const answer of unit.items) {
      const url = new URL(answer.source)
      assert.match(url.hash, /^#page=[1-9]\d*$/)
      url.hash = ''
      assert.equal(url.href, b.url)
      assert(
        answer.answer.trim() &&
          answer.prompt.trim() &&
          answer.steps.length &&
          answer.steps.every((s) => s.trim()),
      )
    }
    const prompts = new Set()
    assert.deepEqual(
      unit.questions.map((q) => {
        const normalized = q.question.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()
        assert(normalized && !prompts.has(normalized) && q.why.trim(), id)
        prompts.add(normalized)
        assert(
          [3, 4].includes(q.options.length) &&
            q.options.every((s) => s.trim()) &&
            new Set(q.options).size === q.options.length &&
            Number.isInteger(q.correct) &&
            q.options[q.correct],
          id,
        )
        if (q.options.length === 3) gaps.threeOptionQuestions++
        return [q.question, q.options[q.correct], q.why]
      }),
      questions,
      id + ' quiz mapping',
    )
  }
}
for (const item of [...notes, ...quizzes, ...answers, ...sets]) assert(seen.has(key(item)), key(item))
for (const q of pyqs) {
  assert(seen.has(q.chapterId) && q.verification === 'verified' && q.answer.trim() && q.steps.length)
  assert.match(q.source, /^https:\/\/(www\.)?(mahahsscboard\.in|maa\.ac\.in)\//)
}
assert.deepEqual(
  new Set(fs.readdirSync('data/generated').filter((n) => /^mhUnit-.*\.json$/.test(n))),
  files,
)
assert.equal(files.size, Object.keys(sections).length)
for (const [k, v] of Object.entries(counts)) assert.equal(total[k], v, k)
const mapped = new Set(answers.map(setKey))
const uncovered = sets.map(setKey).filter((k) => !mapped.has(k))
assert.deepEqual(uncovered, read('MISSING_CONTENT.json').uncovered)
console.log('PASS curriculum and edition integrity', counts)
console.log('Coverage gaps (presence is not full exercise coverage)', {
  ...gaps,
  setsWithoutAnswers: uncovered.length,
})
const banks = data('subjectBank')
const scope = (b) => [b.board, b.grades, b.stream, b.subject, b.languages, b.year]
for (const [book, info] of Object.entries(banks)) {
  const rows = data('generated/mhBank-' + info.key)
  const prompts = new Set()
  const volumes = new Set(),
    ids = new Set()
  for (const q of rows) {
    const [volume] = q.chapterId.split(':')
    assert(seen.has(q.chapterId))
    assert.deepEqual(scope(books.find((b) => b.id === volume)), scope(books.find((b) => b.id === book)))
    assert(['Easy', 'Medium', 'Hard'].includes(q.difficulty))
    const text = q.question.normalize('NFKC').toLowerCase().trim()
    assert(!prompts.has(text), text)
    prompts.add(text)
    volumes.add(volume)
    ids.add(q.chapterId)
  }
  assert.equal(volumes.size, info.volumes)
  assert.equal(ids.size, info.chapters)
  for (const id of ids) {
    const chapter = data('generated/mhUnit-' + id.replace(':', '-'))
    assert.deepEqual(
      rows.filter((q) => q.chapterId === id),
      chapter.questions.map((q) => ({ ...q, chapterId: id })),
    )
  }
}
console.log(
  'PASS full subject scope and difficulty',
  new Set(Object.values(banks).map((b) => b.key)).size,
)
if (process.argv.includes('--strict')) {
  assert(!Object.values(gaps).some(Boolean) && !uncovered.length, 'Incomplete or unverified curriculum')
}
