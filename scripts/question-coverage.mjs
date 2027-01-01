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
const geometry = {
  'Practice Set 1.1': [0, 0, 0, 0, ['i', 'ii', 'iii', 'iv']],
  'Practice Set 1.2': [3, ...Array(10).fill(0)],
  'Practice Set 1.3': Array(9).fill(0),
  'Practice Set 1.4': Array(7).fill(0),
  'Problem Set 1': [5, 3, ...Array(11).fill(0)],
  'Practice Set 2.1': [0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
  'Practice Set 2.2': [0, 0, ['1', 'ii'], 0, 0],
  'Problem Set 2': [8, 6, ...Array(16).fill(0)],
  'Practice Set 3.1': [4, 3, 0, 0],
  'Practice Set 3.2': [0, 0, ['i', 'ii'], 3, 0],
  'Practice Set 3.3': [0, 2, 0],
  'Practice Set 3.4': [4, 4, 0, 0, 0, 2, 0, 0],
  'Practice Set 3.5': [0, 2, 3, 0, 0],
  'Problem Set 3': [10, 3, 2, 0, 0, 3, ...Array(6).fill(0), 5, 3, 3, 3, 0, 3, ...Array(7).fill(0)],
  'Practice Set 4.1': Array(4).fill(0),
  'Practice Set 4.2': Array(7).fill(0),
  'Problem Set 4': [3, ...Array(7).fill(0)],
  'Practice Set 5.1': [6, 4, 0, 0, 0, 0, 0, 0],
  'Practice Set 5.2': [0, 3, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0],
  'Practice Set 5.3': [3, 6, 6, 0, 0, 0, 0, 0],
  'Problem Set 5': [4, 3, 0, 0, 0, ['i', 'ii', 'iii'], 0, 3, ...Array(14).fill(0)],
  'Practice Set 6.1': [0, 0, 0, 0, 0, 12],
  'Practice Set 6.2': Array(6).fill(0),
  'Problem Set 6': [4, 0, 0, 0, 10, ...Array(5).fill(0)],
  'Practice Set 7.1': Array(12).fill(0),
  'Practice Set 7.2': [0, ['i', 'ii', 'iii'], 0],
  'Practice Set 7.3': [0, 0, 0, 0, 0, 3, 0, 0, 2, 3, 0, 0, 4],
  'Practice Set 7.4': Array(5).fill(0),
  'Problem Set 7': [8, ...Array(11).fill(0)],
}
const inventories = { 'mh-1003000608': parts, 'mh-1003000609': geometry }
// The science volume repeats the heading "Exercise" in each chapter.
const letters = (n) => Array.from('abcdefghijklmnopqrstuvwxyz').slice(0, n)
const science = [
  {
    chapter: 1,
    page: 24,
    shape: [
      0,
      ['a', ['b', 'i'], ['b', 'ii'], ['b', 'iii'], ['b', 'iv'], 'c', 'd', 'e'],
      0,
      0,
      letters(7),
    ],
  },
  {
    chapter: 2,
    page: 38,
    shape: [
      ['i', 'ii', 'iii', 'iv', 'v', 'vi'],
      letters(4),
      letters(4),
      letters(8),
      letters(5),
      letters(3),
      letters(5),
      letters(8),
    ],
  },
  {
    chapter: 3,
    page: 55,
    shape: [letters(4), letters(5), letters(4), letters(4), 0, letters(4), letters(4), letters(4), 0],
  },
  {
    chapter: 4,
    page: 70,
    shape: [letters(3), letters(2), 0, 0, 0, 0, letters(4), 0, 0, letters(2), letters(3), letters(4)],
  },
  {
    chapter: 5,
    page: 81,
    shape: [letters(3), 0, 0, 0, 0, letters(3), letters(4), ['i', 'ii', 'iii', 'iv'], letters(4)],
  },
  { chapter: 6, page: 89, shape: [letters(2), letters(2), ['A', 'B', 'C'], letters(2)] },
  { chapter: 7, page: 102, shape: [0, 0, 0, letters(3), 0, letters(2), 0, ['i', 'ii', 'iii', 'iv']] },
  {
    chapter: 8,
    page: 118,
    shape: [
      letters(6),
      letters(4),
      letters(3),
      letters(4),
      letters(5),
      0,
      0,
      letters(4),
      letters(5),
      letters(4),
      0,
    ],
  },
  {
    chapter: 9,
    page: 143,
    shape: [
      letters(4),
      letters(4),
      letters(3),
      letters(10),
      letters(6),
      letters(7),
      letters(8),
      letters(7),
    ],
  },
  { chapter: 10, page: 154, shape: [letters(2), ['a', 'b', 'd', 'e'], letters(5), 0, letters(3)] },
]
// English Science II, Balbharati 1003000270. Keep repeated print labels distinct.
const scienceII = [
  { chapter: 1, page: 20, shape: [0, letters(4), letters(5), letters(5), 0, 0, letters(6)] },
  {
    chapter: 2,
    page: 31,
    shape: [letters(6), letters(6), letters(3), letters(5), [...letters(5), 'diagram']],
  },
  { chapter: 3, page: 44, shape: [5, letters(7), 0, letters(4), 0, letters(4), letters(5), 0, 0, 0, 0] },
  { chapter: 4, page: 56, shape: [0, 0, letters(5), 0, 0, [...letters(6), 'f continued'], 0] },
  {
    chapter: 5,
    page: 69,
    shape: [
      0,
      0,
      0,
      0,
      letters(5),
      letters(2),
      0,
      letters(2),
      letters(2),
      letters(4),
      letters(4),
      0,
      0,
      letters(2),
      0,
    ],
  },
  { chapter: 6, page: 85, shape: [letters(4), 0, 0, 0, letters(4), letters(5), letters(4), 0, 0, 0, 0] },
  { chapter: 7, page: 96, shape: [letters(4), letters(4), letters(8), 0, letters(3), 0, 0, letters(5)] },
  {
    chapter: 8,
    page: 109,
    shape: [letters(4), letters(4), letters(2), letters(2), letters(5), 0, 0, letters(4), 0],
  },
  { chapter: 9, page: 118, shape: [letters(3), letters(4), 6, 0, letters(4), letters(6), 0] },
  {
    chapter: 10,
    page: 129,
    shape: [0, letters(4), letters(5), 0, 0, 0, letters(6), 0, ['A', 'B'], 0, letters(4)],
  },
]
const sciences = new Map([
  ['mh-1003000265', science],
  ['mh-1003000270', scienceII],
])
const groups = new Map()
function group({ book, chapter, exercise, source }) {
  const key = JSON.stringify([book, chapter, exercise])
  if (!groups.has(key)) groups.set(key, { book, chapter, exercise, source, mapped: [], missing: null })
  return groups.get(key)
}
for (const s of read('sscSets')) group(s)
for (const [scienceId, units] of sciences)
  for (const s of units)
    group({
      book: scienceId,
      chapter: s.chapter,
      exercise: 'Exercise',
      source: read('resources').find((b) => b.id === scienceId).url + '#page=' + s.page,
    })
const crossGrade = read('mhExerciseIndex')
const refs = new Map()
for (const row of crossGrade) {
  const url = read('resources').find((r) => r.id === row.book).url
  const pages = Object.entries(row.pages).flatMap(([p, count]) => Array(count).fill(url + '#page=' + p))
  assert.equal(pages.length, row.questions.length)
  const g = group({ ...row, source: pages[0] })
  assert(!refs.has(g))
  const targets = new Map(row.questions.map((id, i) => [id, pages[i]]))
  assert.equal(targets.size, row.questions.length)
  refs.set(g, targets)
}
for (const a of [...old.solutions, ...extra.solutions, ...ssc.solutions]) {
  const g = group(a)
  assert(!g.mapped.includes(a.question), JSON.stringify(a))
  if (refs.has(g))
    assert.equal(a.source, refs.get(g).get(a.question), JSON.stringify([a.book, a.chapter, a.question]))
  g.mapped.push(a.question)
}
const exercises = [...groups.values()]
for (const g of exercises) {
  const shape =
    sciences.has(g.book) && g.exercise === 'Exercise'
      ? sciences.get(g.book).find((s) => s.chapter === g.chapter)?.shape
      : inventories[g.book]?.[g.exercise]
  if (!shape && !refs.has(g)) continue
  const expected = refs.has(g)
    ? [...refs.get(g).keys()]
    : shape.flatMap((n, i) =>
        n === 0
          ? [String(i + 1)]
          : (Array.isArray(n) ? n : Array.from({ length: n }, (_, j) => j + 1)).map(
              (k) => i + 1 + ' (' + (Array.isArray(k) ? k.join(') (') : k) + ')',
            ),
      )
  for (const q of g.mapped) assert(expected.includes(q), g.exercise + ' ' + q)
  g.missing = expected.filter((q) => !g.mapped.includes(q))
  g.mapped = expected.filter((q) => g.mapped.includes(q))
}
assert.equal(
  exercises.filter((g) => g.missing !== null).length,
  Object.keys(parts).length +
    Object.keys(geometry).length +
    science.length +
    scienceII.length +
    refs.size,
)
fs.writeFileSync(
  'QUESTION_COVERAGE.json',
  JSON.stringify(
    {
      scope:
        'Indexed Maharashtra sets and exercises with answers. null means full question inventory unknown. An empty missing list covers numbered items only. In-text activities, session applicability and educator review pending.',
      exercises,
    },
    null,
    2,
  ) + '\n',
)
