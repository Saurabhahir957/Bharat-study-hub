import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))
const book = 'mh-1003000265'
const data = read('data/maharashtraExpansion.json')
for (const [chapter, count, page] of [
  [1, 18, 24],
  [2, 43, 38],
  [3, 31, 55],
  [4, 24, 70],
  [5, 22, 81],
  [6, 9, 89],
  [7, 14, 102],
  [8, 38, 118],
  [9, 49, 143],
  [10, 15, 154],
]) {
  const items = data.solutions.filter((a) => a.book === book && a.chapter === chapter)
  assert.equal(items.length, count)
  const group = read('QUESTION_COVERAGE.json').exercises.find(
    (x) => x.book === book && x.chapter === chapter && x.exercise === 'Exercise',
  )
  assert.deepEqual(group.missing, [])
  assert.deepEqual(
    group.mapped,
    items.map((a) => a.question),
  )
  for (const a of items)
    assert(
      ([6, 7, 10].includes(chapter) ? [page] : [page, page + 1]).some(
        (p) => a.source === 'https://books.ebalbharati.in/pdfs/1003000265.pdf#page=' + p,
      ),
    )
  const note = data.notes.find((n) => n.book === book && n.chapter === chapter)
  assert(note.quiz.length >= 10)
  const paper = data.papers.find((p) => p.book === book && p.chapters.includes(chapter))
  assert.equal(
    paper.questions.reduce((sum, q) => sum + q.marks, 0),
    10,
  )
}
const answer = (ch, id) =>
  data.solutions.find((a) => a.book === book && a.chapter === ch && a.question === id).answer
const G = 6.7e-11
const earth = 6e24
const moon = 7.4e22
const force = (G * earth * moon) / 3.84e8 ** 2
const solar = (3.5e22 * 1.5e11 ** 2) / (G * earth)
assert(answer(1, '5 (f)').includes((force / 1e20).toFixed(0) + ' × 10²⁰ N'))
assert(answer(1, '5 (g)').includes((solar / 1e30).toFixed(2) + ' × 10³⁰ kg'))
assert(answer(1, '5 (c)').includes((49 / 6).toFixed(2) + ' N'))
assert(answer(1, '4').includes(Math.sqrt(8).toFixed(2)))
assert(answer(2, '3 (a)').includes(String(2 + 8 + 2)))
assert(answer(4, '12 (b)').includes((8 / 11).toFixed(2) + ' A'))
assert(answer(4, '12 (c)').includes((0.5 * 0.5 - 0.6 / 3).toFixed(2) + ' kWh'))
assert(answer(5, '9 (b)').includes((200000 / 341).toFixed(1) + ' g'))
assert(answer(6, '4 (b)').includes(String(9 / 8)))
assert(answer(7, '8 (i)').includes((1 / 1.5).toFixed(2) + ' m'))
assert(answer(7, '8 (iii)').includes(String(2 + 2.5 + 1.7) + ' D'))
assert(answer(10, '5 (a)').includes(String(11.2 * Math.sqrt(8 / 2)) + ' km/s'))
console.log(
  'PASS science IDs and publisher page ranges, quiz and paper counts, orbital scaling, lunar weight, Earth–Moon force, solar mass and atomic number',
)

const second = 'mh-1003000270'
const contents = read('data/chapters.json')[second]
const groups = read('QUESTION_COVERAGE.json').exercises.filter((g) => g.book === second)
assert.equal(contents.length, 10)
assert.equal(groups.length, contents.length)
const stems = new Set()
for (const [chapter, count, first, splitAfter] of [
  [1, 23, 20, 2],
  [2, 26, 31, 5],
  [3, 31, 44, 1],
  [4, 17, 56, 7],
  [5, 29, 69, 4],
  [6, 24, 85, 7],
  [7, 27, 96, 7],
  [8, 24, 109, 1],
  [9, 25, 118, 7],
  [10, 27, 129, 5],
]) {
  const items = data.solutions.filter((a) => a.book === second && a.chapter === chapter)
  const g = groups.find((g) => g.chapter === chapter)
  assert.equal(items.length, count, 'Science II chapter ' + chapter)
  assert.deepEqual(g.missing, [])
  assert.deepEqual(
    g.mapped,
    items.map((a) => a.question),
  )
  for (const item of items) {
    const page = first + Number(parseInt(item.question, 10) > splitAfter)
    assert.equal(item.source, 'https://books.ebalbharati.in/pdfs/1003000270.pdf#page=' + page)
    assert(item.steps.length > 0 && item.answer.trim())
  }
  const notes = data.notes.filter((n) => n.book === second && n.chapter === chapter)
  assert.equal(notes.length, 1)
  assert(notes[0].quiz.length >= 10)
  for (const q of notes[0].quiz) {
    const key = q.question.toLowerCase().trim()
    assert(!stems.has(key))
    stems.add(key)
    assert(q.options.length === 4 && q.options[q.correct] && q.why.trim())
  }
  const paper = data.papers.find(
    (p) => p.book === second && p.chapters.length === 1 && p.chapters[0] === chapter,
  )
  assert.equal(
    paper.questions.reduce((n, q) => n + q.marks, 0),
    10,
  )
}
const array = data.solutions.find((a) => a.book === second && a.chapter === 5 && a.question === '14 (b)')
assert(array.answer.includes((72 / 18) * (9 / 3) + ' panels'))
assert(array.answer.includes(72 * 9 + ' W'))
console.log(
  'PASS Science II exercise IDs, exact source pages, unique quiz prompts, chapter papers and solar array',
)
