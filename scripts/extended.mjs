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
