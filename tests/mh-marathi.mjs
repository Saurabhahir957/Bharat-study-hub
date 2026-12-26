import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const data = (name) =>
  JSON.parse(fs.readFileSync(new URL('../data/mh' + name + '.json', import.meta.url)))
const book = 'mh-801020004'
const edition = (id) => data('OtherBooks').find((b) => b.id === id)
const notes = data('MarathiMath'),
  extra = data('MarathiMathExtra'),
  answers = data('MarathiMathSolutions'),
  papers = data('MarathiMathPapers')
const chapters = [1, 2, 3, 4, 5, 6, 7, 8]
for (const rows of [notes, extra, answers, papers]) {
  assert.deepEqual(
    rows.map((r) => r.chapter ?? r.chapters[0]),
    chapters,
  )
  assert(rows.every((r) => r.book === book))
}
for (const section of ['notes', 'papers', 'solutions'])
  assert.deepEqual(data('RegionalCoverage')[book][section], chapters)
for (const n of notes) {
  for (const k of ['objective', 'concept', 'definition', 'rule', 'example', 'tip', 'mistake', 'recap'])
    assert(n[k].trim())
  assert.equal(n.quiz.length, 2)
  for (const q of n.quiz) {
    assert(q.question && q.why && q.options[q.correct])
    assert.equal(new Set(q.options).size, q.options.length)
  }
}
assert.deepEqual(
  notes.flatMap((n) => n.quiz.map((q) => q.options[q.correct])),
  [
    '√11',
    '7/20',
    '74°',
    '59°',
    '5⁵',
    '−5',
    '9 सेमी',
    '10 सेमी',
    'x² + 10x + 25',
    '2499',
    '6(x + 3)',
    '(y − 7)(y + 7)',
    '105 रुपये',
    'मूळ किमतीच्या एक तृतीयांश',
    '85°',
    'AC',
  ],
)
assert.deepEqual(
  extra.map((e) => Number(e.answer)),
  [0.625 * 8, 58, Math.cbrt(512), 18 / 2, 2 * 7, 25 / 5, (60 * 7) / 4, 360 - 75 - 95 - 110],
)
assert.deepEqual(
  extra.map((e) => e.truth),
  [true, false, true, true, false, true, false, false],
)
for (const x of extra) {
  assert(x.statement && x.explain && x.blank.includes('___') && x.reason)
  assert.equal(x.pairs.length, 2)
  for (const i of [0, 1]) assert.equal(new Set(x.pairs.map((p) => p[i])).size, 2)
}
const numeric = (s) => parseFloat(s.replace('−', '-'))
for (const [i, x] of [
  [1, -103 / 5],
  [3, Math.cbrt(0.000729)],
  [7, 1800 / (120 / 3)],
  [8, Math.sqrt(26 ** 2 - 24 ** 2)],
])
  assert.equal(numeric(answers[i - 1].answer), x)
for (const x of answers) {
  assert(x.prompt && x.answer && x.steps.length >= 2 && x.exercise && x.question)
  assert.equal(x.source.split('#')[0], edition(book).url)
  assert.match(x.source, /#page=[1-9]\d*$/)
}
for (const paper of papers) {
  assert(paper.minutes > 0 && paper.level && paper.title)
  assert.equal(paper.questions.length, 2)
  for (const q of paper.questions) {
    assert(q.answer && q.prompt)
    assert.equal(q.marks, 2)
    assert.equal(q.rubric.match(/[1१] गुण/g)?.length, 2)
  }
}
console.log(
  'PASS Marathi maths data for chapters 1–8, quiz answer keys, solution references and paper marks',
)
if (process.argv.includes('--data-only')) process.exit(0)
const base = process.env.BSH_TEST_URL || 'http://localhost:3000'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await browser.newPage({ reducedMotion: 'reduce' })
p.setDefaultTimeout(30000)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const goto = async (id, number = 0) => {
  const url = new URL('/class/8', base)
  url.searchParams.set('board', 'MSBSHSE')
  url.searchParams.set('book', id)
  if (number) url.searchParams.set('chapter', String(number))
  assert.equal((await p.goto(url.href)).status(), 200)
  await p.locator('.mhroom').waitFor()
}
const checkWidths = async (label) => {
  await p.evaluate(() => document.fonts.ready)
  for (const width of [1440, 375, 320]) {
    await p.setViewportSize({ width, height: 920 })
    await p.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    const overflow = await p.evaluate(
      () => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    )
    assert(overflow <= 0, label + ' at ' + width + 'px overflows by ' + overflow + 'px')
  }
}
const marathi = async (locator) => {
  await locator.waitFor()
  assert.equal(
    await locator.evaluate((el) => el.closest('[lang]')?.lang),
    'mr',
    await locator.innerText(),
  )
}
const tab = async (mode) => {
  await p.locator('.mhtabs button').nth(['Notes', 'Solutions', 'Quiz', 'Papers'].indexOf(mode)).click()
  assert.equal(new URL(p.url()).searchParams.get('mode'), mode)
}
try {
  await goto(book, 1)
  await marathi(p.locator('.mhroom h2').filter({ hasText: edition(book).units[0] }))
  await marathi(p.getByText(notes[0].objective, { exact: true }))
  await checkWidths('notes')
  await tab('Solutions')
  const item = p.locator('.mhsolution').first()
  await item.locator('summary').click()
  await marathi(item.getByText(answers[0].answer, { exact: true }))
  assert.equal(await item.locator('a').first().getAttribute('href'), answers[0].source)
  await checkWidths('solutions')
  await tab('Papers')
  await marathi(p.locator('.mhquestion').first())
  await p.locator('.mhread button[aria-expanded=false]').first().click()
  await marathi(p.getByText(papers[0].questions[0].rubric, { exact: true }))
  await checkWidths('papers')
  await tab('Quiz')
  await marathi(p.locator('.mhq'))
  const quiz = p.locator('.mhq')
  const click = async (name) => quiz.getByRole('button', { name, exact: true }).click()
  await click('√11')
  await click('7/20')
  await click('बरोबर')
  await quiz.locator('input').fill('५')
  await quiz.locator('input').press('Enter')
  await quiz.getByText(/गुण\s*4\/5/).waitFor()
  for (const [i, pair] of extra[0].pairs.entries())
    await quiz.locator('select').nth(i).selectOption(pair[1])
  await quiz.locator('button[type=submit]').click()
  await quiz.getByText(/गुण\s*5\/5/).waitFor()
  await p.reload()
  await quiz.getByText(/गुण\s*5\/5/).waitFor()
  await checkWidths('quiz')
  console.log(
    'PASS Marathi language attributes, solutions, keys, Devanagari digit answer and 5/5 score after refresh',
  )
  await goto(book, 9)
  await marathi(p.locator('.mhroom h2').filter({ hasText: edition(book).units[8] }))
  assert.equal(await p.locator('.mhtabs,.mhread,.mhq').count(), 0)
  assert.equal(
    await p.locator('.mhroom a[href$=".pdf"]').first().getAttribute('href'),
    edition(book).url,
  )
  await checkWidths('textbook only')
  for (const [id, count] of [
    ['mh-801020011', 10],
    ['mh-801000584', 20],
  ]) {
    await goto(id)
    const rows = p.locator('.mhrow')
    await rows.first().waitFor()
    assert.equal(await rows.count(), count)
    const titles = await rows.allTextContents()
    edition(id).units.forEach((title, i) => assert(titles[i].includes(title), title))
    await checkWidths(id)
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS Chapter 9 textbook only, Marathi geography and history/civics sequences, 320/375/1440 widths and clean console',
  )
} finally {
  await browser.close()
}
