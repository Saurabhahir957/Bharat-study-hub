/** Offline regression tests for the Maharashtra data. Run after scripts/mh-import.mjs and the publisher URL audit. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
const data = (name) => JSON.parse(fs.readFileSync(new URL('../data/' + name + '.json', import.meta.url)))
const books = [...data('mh8books').map((b) => ({ ...b, grade: 8 })), ...data('mhOtherBooks')]
const catalog = data('resources'),
  units = data('chapters'),
  checks = data('checks')
const byId = Object.fromEntries(books.map((b) => [b.id, b]))
const distinct = (values) =>
  assert.equal(
    new Set(values).size,
    values.length,
    'Duplicate in ' + JSON.stringify(values).slice(0, 100),
  )
const text = (...values) =>
  values.forEach((s) => assert.ok(typeof s === 'string' && s.trim().length > 0, s))
const numbers = (n) => Array.from({ length: n }, (_, i) => i + 1)
const mh8 = books.filter((b) => b.grade === 8)
assert(mh8.length >= 20)
distinct(books.map((b) => b.id))
distinct(books.map((b) => b.url))
for (const b of books) {
  text(b.id, b.title, b.subject, b.medium, b.evidence)
  assert.match(b.url, /^https:\/\/e?books\.ebalbharati\.in\/pdfs\/\d+\.pdf$/)
  const match = catalog.filter(
    (r) =>
      r.id === b.id &&
      r.url === b.url &&
      r.board === 'MSBSHSE' &&
      r.kind === 'textbooks' &&
      r.license === 'Link only' &&
      r.published !== false,
  )
  assert.equal(match.length, 1, b.id)
  assert.deepEqual(match[0].languages, [b.medium])
  assert.deepEqual(match[0].grades, [b.grade])
  assert.equal(match[0].subject, b.subject)
  assert.equal(checks[b.url]?.status, 'Reachable', b.url)
  assert.equal(checks[b.url].http, 200)
  const expected = b.units.map((title, i) => ({ no: String(i + 1), title }))
  assert.deepEqual(units[b.id] ?? [], expected, b.id)
  text(...b.units)
  distinct(b.units.map((s) => s.trim().normalize()))
}
for (const [id, n] of Object.entries({
  'mh8-math': 17,
  'mh8-science': 19,
  'mh8-geo': 10,
  'mh8-history': 20,
  'mh8-english': 18,
  'mh-801020004': 17,
  'mh-802020004': 17,
  'mh-801020012': 19,
  'mh-802020012': 19,
  'mh-801020001': 21,
}))
  assert.equal(byId[id].units.length, n, id)
console.log(
  'PASS publisher records, cached HTTP results and ordered contents',
  books.length,
  'editions,',
  mh8.flatMap((b) => b.units).length,
  'Class 8 entries',
)
import {
  notes,
  extras as extra,
  papers,
  subjects,
  solutions,
  regionalCoverage,
} from '../scripts/mh-records.mjs'
const key = (x) => x.book + '/' + x.chapter
assert.deepEqual(
  data('mhRegionalCoverage'),
  regionalCoverage,
  'Regenerate coverage after each content change',
)
const expectedKeys = subjects.flatMap((id) => numbers(byId[id].units.length).map((n) => id + '/' + n))
distinct(solutions.map((x) => key(x) + '/' + x.exercise + '/' + x.question))
for (const x of solutions) {
  text(x.question, x.prompt, x.answer, x.exercise, ...x.steps)
  assert(x.steps.length >= 2 && byId[x.book]?.units[x.chapter - 1])
  const url = new URL(x.source)
  assert.match(url.hash, /^#page=[1-9]\d*$/)
  url.hash = ''
  assert.equal(url.href, byId[x.book].url)
}
for (const k of expectedKeys)
  assert(
    solutions.some((x) => key(x) === k),
    k,
  )
console.log('PASS selected solution mapping', solutions.length)
const exercise = data('mh8solutions')
distinct(exercise.map((x) => key(x) + '/' + x.exercise + '/' + x.question))
for (const x of exercise) {
  text(x.question, x.prompt, x.answer, x.exercise, ...x.steps)
  assert(x.steps.length >= 2)
  assert.equal(x.book, 'mh8-math')
  assert(x.exercise.startsWith('Practice Set ' + x.chapter + '.'))
  assert(expectedKeys.includes(key(x)))
  const u = new URL(x.source)
  assert.match(u.hash, /^#page=[1-9]\d*$/)
  u.hash = ''
  assert.equal(u.href, byId[x.book].url)
}
assert.deepEqual(
  [...new Set(exercise.map((x) => x.chapter))].sort((a, b) => a - b),
  numbers(17),
)
// Evaluate selected numerical solutions independently of the explanatory text.
const answer = (set, q = '1') =>
  exercise.find((x) => x.exercise === 'Practice Set ' + set && x.question === q).answer
function numeric(set, expected, q) {
  const value = answer(set, q).split(' using')[0].replaceAll(',', '').replaceAll('−', '-')
  const actual = value.match(/-?\d+(?:\.\d+)?/g).map(Number)
  assert.deepEqual(
    actual,
    expected.map((v) => Number(v.toFixed(6))),
    set + ' ' + q,
  )
}
numeric('1.3', [-103 / 5], '1 (4)')
numeric('3.3', [Math.cbrt(-512)], '1 (4)')
numeric('3.3', [Math.cbrt(-2744)], '1 (5)')
numeric('3.3', [Math.cbrt(0.000729)], '3')
numeric('5.2', [101 ** 3], '1 (5)')
numeric('7.1', [56 / 8, 12 * 8, 160 / 8], '2')
numeric('7.3', [(15 * 48) / 30], '2')
numeric('9.1', [1700 - 1540])
numeric('9.2', [4500 * 0.15])
numeric('9.2', [15000 * 0.04, 15000 * 0.96], '2')
numeric('11.1', [(4 + 12 + 36 + 32) / (4 + 6 + 12 + 8)])
numeric('12.1', [(-4 - 12) / (3 - 2)], '2 (3)')
numeric('12.1', [(15 + 6) / (5 - 3)], '2 (4)')
numeric('12.2', [(25 / (9 - 4)) * 4 - 8])
for (const [p, r, n, id] of [
  [2000, 0.05, 2, 1],
  [5000, 0.08, 3, 2],
]) {
  const final = p * (1 + r) ** n
  numeric('14.1', [final, final - p], '1 (' + id + ')')
}
numeric('14.2', [320 * 1.25 ** 2])
numeric('15.1', [29.6 / 8], '2')
numeric('15.2', [48 * Math.sqrt(25 ** 2 - 24 ** 2)], '3')
numeric('15.3', [((8.5 + 11.5) * 4.2) / 2], '2')
numeric('15.4', [Math.sqrt(63 * 18 * 24 * 21)])
const pi = 22 / 7
numeric('15.6', [pi * (24.5 ** 2 - 21 ** 2)], '3')
numeric('16.2', [2 * pi * 7 * 10, 2 * pi * 7 * 17], '1 (1)')
numeric('16.3', [pi * 0.7 ** 2 * 90], '2')
numeric('16.3', [pi * 0.8 ** 2 * 0.7 * 1000], '3')
numeric('17.1', [Math.sqrt(25 ** 2 - 24 ** 2)], '2')
numeric('17.1', [Math.hypot(12, 9)], '3')
console.log('PASS', exercise.length, 'exercise references and independent numerical checks')

for (const group of [notes, extra]) {
  distinct(group.map(key))
  for (const k of expectedKeys)
    assert(
      group.some((x) => key(x) === k),
      k,
    )
}
for (const n of notes) {
  assert(Number.isInteger(n.chapter) && byId[n.book]?.units[n.chapter - 1], key(n))
  text(n.objective, n.concept, n.definition, n.rule, n.example, n.tip, n.mistake, n.recap)
  assert(n.quiz.length >= 2)
  for (const q of n.quiz) {
    text(q.question, q.why, ...q.options)
    distinct(q.options)
    assert(
      q.options.length >= 3 &&
        Number.isInteger(q.correct) &&
        q.correct >= 0 &&
        q.correct < q.options.length,
    )
  }
}
const mcq = notes.flatMap((n) => n.quiz)
distinct(mcq.map((q) => q.question))
for (const x of extra) {
  assert(
    notes.some((n) => key(n) === key(x)),
    key(x),
  )
  assert.equal(typeof x.truth, 'boolean')
  text(x.statement, x.explain, x.blank, x.answer, x.reason, ...x.pairs.flat())
  assert(x.blank.includes('___'))
  assert(x.pairs.length === 2 && x.pairs.every((p) => p.length === 2))
  for (const j of [0, 1]) distinct(x.pairs.map((p) => p[j]))
}
// Edition-specific regression keys for the reviewed questions. Update deliberately if the questions change.
const expectedMixed = {
  'mh8-math': {
    truth: 'TFTFFTFTFTFTFTTFT',
    blanks: [
      0.75 * 4,
      180 - 65,
      7,
      3,
      2 * 4,
      6,
      21 / 3,
      360 - 70 - 90 - 110,
      600 * 0.05,
      4,
      (4 + 5 + 9) / 3,
      (14 + 4) / 3,
      'side',
      Math.round(100 * 1.1 ** 2),
      8 * 5,
      6 * 3 ** 2,
      9 * 2,
    ],
  },
  'mh8-science': {
    truth: 'FFTTFTFFTFFTFTFTFTF',
    blanks: [
      'fungi',
      'scurvy',
      30 / 5,
      'ampere',
      8,
      'element',
      'ductility',
      'noise',
      'evacuation',
      'chlorophyll',
      'heart',
      7,
      'atom',
      'joule',
      'hertz',
      37,
      'nylon',
      'herbivore',
      'fusion',
    ],
  },
}
for (const [id, expected] of Object.entries(expectedMixed)) {
  const rows = extra.filter((r) => r.book === id).sort((a, b) => a.chapter - b.chapter)
  assert.equal(rows.map((q) => (q.truth ? 'T' : 'F')).join(''), expected.truth, id)
  assert.deepEqual(
    rows.map((q) => q.answer.toLowerCase()),
    expected.blanks.map(String),
    id,
  )
}
const mathKeys = [
  '√7',
  '3/40',
  '72°',
  '59°',
  '−5',
  '128',
  '6 cm',
  'Altitude',
  'x² + 8x + 16',
  '2499',
  '(x − 5)(x + 5)',
  '2y + 3',
  '₹96',
  '4',
  '80°',
  'BD',
  '₹90',
  '₹60',
  'x + 2',
  '3',
  '4',
  '3',
  '5',
  '5',
  'SSS',
  'QR',
  '₹605',
  '₹82',
  '32 cm²',
  'm²',
  '64 cm³',
  '54 cm²',
  'Diameter',
  '7 cm',
]
assert.deepEqual(
  data('mhMath').flatMap((n) => n.quiz.slice(0, 2).map((q) => q.options[q.correct])),
  mathKeys,
)
const science = (ch, i = 0) => {
  const q = data('mhScience').find((n) => n.chapter === ch).quiz[i]
  return q.options[q.correct]
}
for (const [ch, s] of [
  [3, 90 / 0.03],
  [4, 18 / 3],
  [5, 25 - 12],
  [14, (20 * 9) / 5 + 32],
  [15, 600 / 3],
  [16, 30 * 2],
])
  assert.equal(parseFloat(science(ch).replaceAll(',', '')), s)
console.log('PASS', notes.length, 'notes,', mcq.length, 'MCQs,', extra.length * 3, 'mixed quiz items')

distinct(papers.map((p) => p.id))
const singles = papers.filter((p) => p.chapters.length === 1)
const bank = singles.flatMap((p) => p.questions)
distinct(bank.map((q) => q.prompt))
for (const k of expectedKeys)
  assert(
    singles.some((p) => p.book + '/' + p.chapters[0] === k),
    k,
  )
for (const p of papers) {
  text(p.title, p.level, p.book, p.id)
  assert(Number.isInteger(p.minutes) && p.minutes > 0)
  distinct(p.chapters)
  assert(p.chapters.every((c) => Number.isInteger(c) && c >= 1 && c <= byId[p.book].units.length))
  const single = p.chapters.length === 1
  assert.equal(p.questions.length, single ? 2 : p.chapters.length, p.id)
  for (const [i, q] of p.questions.entries()) {
    text(q.prompt, q.answer, q.rubric)
    assert.equal(q.marks, 2)
    assert.equal(
      q.rubric.match(p.book === 'mh-801020004' ? /[1१] गुण · /g : /1 mark · /g)?.length,
      2,
      q.prompt,
    )
    if (!single) {
      const original = singles.find((s) => s.book === p.book && s.chapters[0] === p.chapters[i])
      assert.deepEqual(q, original.questions[p.id.endsWith('-model') ? 1 : 0], p.id)
    }
  }
}
for (const id of subjects) {
  const group = papers.filter((p) => p.book === id)
  for (const pattern of [/-unit\d+$/, /-(first|second)$/, /-model$/]) {
    const sequence = group.filter((p) => pattern.test(p.id)).flatMap((p) => p.chapters)
    assert.deepEqual(sequence, numbers(byId[id].units.length))
  }
}
console.log(
  'PASS',
  papers.length,
  'paper arrangements using',
  bank.length,
  'distinct questions with marking allocations',
)
