import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as old from './mh-records.mjs'
import * as extra from './extended.mjs'
import * as ssc from './study.mjs'
const read = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json'))
// Balbharati 1003000608. One entry per printed question, 0 means unsplit.
const parts = {
  'Practice Set 1.1': [0, 8],
  'Practice Set 1.2': [0, 6],
  'Practice Set 1.3': [0, 3, 6],
  'Practice Set 1.4': [4],
  'Practice Set 1.5': Array(6).fill(0),
  'Problem Set 1': [5, 0, 5, 3, 5, 5, 6],
  'Practice Set 2.1': [0, 6, 6, 2, 0, 0],
  'Practice Set 2.2': [12],
  'Practice Set 2.3': [6],
  'Practice Set 2.4': [3, 6, 0],
  'Practice Set 2.5': [3, 3, 3, 4, 0, 2, 2],
  'Practice Set 2.6': Array(10).fill(0),
  'Problem Set 2': [8, 3, 3, 0, 3, 3, 6, ...Array(8).fill(0)],
  'Practice Set 3.1': [8, 6, 4],
  'Practice Set 3.2': [['i', 'ii', 'iii', 'iv'], ...Array(9).fill(0)],
  'Practice Set 3.3': Array(9).fill(0),
  'Practice Set 3.4': Array(6).fill(0),
  'Problem Set 3': [10, ...Array(13).fill(0)],
  'Practice Set 4.1': [0, 0, 0, 0, 0, 6, 0],
  'Practice Set 4.2': Array(7).fill(0),
  'Practice Set 4.3': [3, 0, 0, 0, 0, 0],
  'Practice Set 4.4': Array(5).fill(0),
  'Problem Set 4A': [6, ...Array(7).fill(0), 3, 3],
  'Problem Set 4B': [5, ...Array(8).fill(0), 4, 0],
  'Practice Set 5.1': [4],
  'Practice Set 5.2': [2, 0, 0, ['a', 'b', 'c']],
  'Practice Set 5.3': [6],
  'Practice Set 5.4': [2, 3, 2, 2, 2],
  'Problem Set 5': [5, 0, 2, 0, 3, 0, 2, 2, 0, 4, 4, 3, 0, 0, 3, 0, ['I', 'II']],
  'Practice Set 6.1': Array(6).fill(0),
  'Practice Set 6.2': Array(4).fill(0),
  'Practice Set 6.3': Array(4).fill(0),
  'Practice Set 6.4': Array(4).fill(0),
  'Practice Set 6.5': [5, 0, 0],
  'Practice Set 6.6': [0, 0, 0, 0, 3, 4],
  'Miscellaneous Problems - 6': [6, ...Array(12).fill(0), 2, 0, 3, 0, 0],
}
const groups = new Map()
function group({ book, chapter, exercise, source }) {
  const key = JSON.stringify([book, chapter, exercise])
  if (!groups.has(key)) groups.set(key, { book, chapter, exercise, source, mapped: [], missing: null })
  return groups.get(key)
}
for (const s of read('sscSets')) group(s)
for (const a of [...old.solutions, ...extra.solutions, ...ssc.solutions]) {
  const g = group(a)
  assert(!g.mapped.includes(a.question), JSON.stringify(a))
  g.mapped.push(a.question)
}
const exercises = [...groups.values()]
for (const g of exercises) {
  const shape = g.book === 'mh-1003000608' && parts[g.exercise]
  if (!shape) continue
  const expected = shape.flatMap((n, i) =>
    n === 0
      ? [String(i + 1)]
      : (Array.isArray(n) ? n : Array.from({ length: n }, (_, j) => j + 1)).map(
          (k) => i + 1 + ' (' + k + ')',
        ),
  )
  for (const q of g.mapped) assert(expected.includes(q), g.exercise + ' ' + q)
  g.missing = expected.filter((q) => !g.mapped.includes(q))
  g.mapped = expected.filter((q) => g.mapped.includes(q))
}
assert.equal(exercises.filter((g) => g.missing !== null).length, Object.keys(parts).length)
fs.writeFileSync(
  'QUESTION_COVERAGE.json',
  JSON.stringify(
    {
      scope:
        'Indexed SSC sets and exercises with answers. null means full question inventory unknown. An empty missing list covers numbered items only. In-text activities, session applicability and educator review pending.',
      exercises,
    },
    null,
    2,
  ) + '\n',
)
