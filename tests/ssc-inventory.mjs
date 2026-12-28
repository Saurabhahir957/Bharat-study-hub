import assert from 'node:assert/strict'
import fs from 'node:fs'
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const books = read('data/resources.json')
const sets = read('data/sscSets.json')
const inventory = read('QUESTION_COVERAGE.json').exercises
const rows = read('data/sscSolutions.json')
// Checked publisher pages, including the final page of each chapter with a numbered exercise.
const limits = {
  'mh-1003000608': [39, 64, 90, 122, 138, 178],
  'mh-1003000609': [39, 56, 100, 109, 133, 149, 173],
}
let count = 0
for (const [id, lastPages] of Object.entries(limits)) {
  const book = books.find((b) => b.id === id)
  const list = sets.filter((s) => s.book === id)
  assert.equal(list.length, id.endsWith('608') ? 36 : 29)
  for (const [i, set] of list.entries()) {
    const match = (r) => r.book === id && r.chapter === set.chapter && r.exercise === set.exercise
    const group = inventory.find(match)
    assert.deepEqual(group.missing, [], set.exercise)
    assert(group.mapped.length)
    const answers = rows.filter(match)
    assert.deepEqual(answers.map((a) => a.question).sort(), [...group.mapped].sort())
    const last = Math.min(lastPages[set.chapter - 1], list[i + 1]?.page ?? Infinity)
    for (const a of answers) {
      const page = Number(a.source.split('#page=')[1])
      assert.equal(a.source, book.url + '#page=' + page)
      assert(Number.isInteger(page) && page >= set.page && page <= last, a.source)
      assert(a.steps.length >= 2 && a.answer.trim() && a.prompt.trim(), a.prompt)
      count++
    }
  }
  console.log(
    'PASS',
    book.title,
    list.length,
    'sets',
    rows.filter((a) => a.book === id).length,
    'mapped answer records',
  )
}
assert.equal(count, rows.filter((a) => Object.hasOwn(limits, a.book)).length)
