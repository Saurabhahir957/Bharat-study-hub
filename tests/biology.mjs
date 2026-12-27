import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const book = 'mh-1203030421'
const read = (n) => JSON.parse(fs.readFileSync('data/biology' + n + '.json'))
const quiz = read('Quiz'),
  papers = read('Papers'),
  answers = read('Answers')
assert.equal(quiz.length, 10)
assert.equal(answers.length, 28)
for (const paper of papers)
  assert.equal(
    paper.questions.reduce((n, q) => n + q.marks, 0),
    20,
  )
const out = process.env.ARTIFACTS || '.cache/qa2'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const p = await browser.newPage({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(15000)
const click = (name) => p.getByRole('button', { name, exact: true }).click()
const fit = async () => assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
try {
  await p.goto('http://localhost:3000/class/12?board=MSBSHSE&book=' + book + '&chapter=1')
  await p.locator('.mhCompare').waitFor()
  await fit()
  await click('Show changes after fertilisation')
  await p.locator('figcaption').filter({ hasText: 'diploid zygote' }).waitFor()
  for (const width of [375, 1440]) {
    await p.setViewportSize({ width, height: 900 })
    await fit()
    await p.locator('figure.mh-interact').screenshot({ path: out + '/biology-' + width + '.png' })
  }
  await p.setViewportSize({ width: 320, height: 860 })
  await click('Solutions')
  await click('Expand all')
  assert.equal(await p.locator('.mhsolution[open]').count(), answers.length)
  await fit()
  await click('Interactive Quiz')
  await click('Start quiz')
  for (let i = 0; i < 10; i++) {
    const current = await p.locator('.chapterTest legend').innerText()
    const q = quiz.find((q) => q.question === current)
    assert(q, current)
    await p.locator('.chapterTest fieldset button').nth(q.correct).click()
    if (i !== 9)
      await p.locator('.chapterTest').getByRole('button', { name: 'Next', exact: true }).click()
  }
  await click('Submit quiz')
  await p.getByText('Score 10/10 · 100%').waitFor()
  await fit()
  await click('Papers')
  for (const paper of papers) {
    await p.locator('.mhread select').selectOption(paper.id)
    await click('Show marking key')
    await p.getByText(paper.questions[0].rubric, { exact: true }).waitFor()
    await fit()
    await click('Hide marking key')
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS Biology comparison, interactive diagram, 28 answers, 10/10 quiz, both paper keys, 320/375/1440 widths',
  )
} finally {
  await browser.close()
}
