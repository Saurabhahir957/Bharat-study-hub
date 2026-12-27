import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 320, height: 860 }, reducedMotion: 'reduce' })
const p = await ctx.newPage()
const root = 'http://localhost:3000/class/'
const path = '10?board=MSBSHSE&book=mh-1003000608'
const data = JSON.parse(fs.readFileSync('data/generated/mhUnit-mh-1003000608-1.json'))
const out = process.env.ARTIFACTS || '.cache/sections'
fs.mkdirSync(out, { recursive: true })
const errors = []
p.setDefaultTimeout(18000)
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const click = (s, scope = p) => scope.getByRole('button', { name: s, exact: true }).click()
const fit = async () =>
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.url())
const quiz = p.locator('.chapterTest')
const nav = p.locator('.studySections')
try {
  await p.goto(root + path)
  await nav.waitFor()
  assert.equal(await nav.locator('button').count(), 8)
  for (const name of await nav.locator('button').allTextContents()) {
    await click(name, nav)
    assert.equal(await p.locator('.mhrow').count(), 6)
    await fit()
  }
  for (const width of [375, 1440]) {
    await p.setViewportSize({ width, height: width === 375 ? 2300 : 1700 })
    await p.evaluate(() => window.scrollTo(0, 0))
    await p.screenshot({ path: out + '/sections-' + width + '.png', fullPage: true })
  }
  await p.setViewportSize({ width: 320, height: 800 })
  await click('Interactive Quiz', nav)
  await p.locator('.mhrow').first().click()
  await quiz.waitFor()
  await fit()
  const axe = await new AxeBuilder({ page: p }).include('.mhroom').analyze()
  assert.deepEqual(
    axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  )
  await quiz.getByLabel('Difficulty').selectOption('Easy')
  assert.equal(await quiz.getByLabel('Number of questions').locator('option[value="20"]').count(), 0)
  await quiz.getByLabel('Difficulty').selectOption('Mixed')
  await quiz.getByLabel('Number of questions').selectOption('10')
  await click('Start quiz', quiz)
  let seen = new Set()
  for (let i = 0; i < 10; i++) {
    const text = await quiz.locator('legend').innerText()
    const q = data.questions.find((q) => q.question === text)
    assert(q && !seen.has(text), text)
    seen.add(text)
    if (i === 1) {
      await click('Skip', quiz)
      continue
    }
    await quiz
      .locator('fieldset button')
      .nth(i === 0 ? (q.correct + 1) % 4 : q.correct)
      .click()
    if (i === 2) {
      await p.reload()
      await quiz.getByText('Question 3 of 10').waitFor()
      await click('Previous', quiz)
      await click('Next', quiz)
      assert.equal(await quiz.locator('legend').innerText(), text)
    }
    if (i < 9) await click('Next', quiz)
  }
  await click('Submit quiz', quiz)
  await quiz.getByText('Score 8/10 · 80%').waitFor()
  await quiz.getByText('8 correct · 1 incorrect · 1 skipped').waitFor()
  await click('Practice incorrect answers', quiz)
  await quiz.getByText('Question 1 of 1').waitFor()
  await click('Submit quiz', quiz)
  await click('Retry quiz', quiz)
  await click('Submit quiz', quiz)
  await click('New quiz', quiz)
  await quiz.getByLabel('Timer').selectOption('30')
  await click('Start quiz', quiz)
  await quiz.getByRole('timer').waitFor()
  await p.evaluate(() => {
    const key = 'bsh-chapter-test-v1-mh-1003000608:1'
    const run = JSON.parse(localStorage.getItem(key))
    run.deadline = Date.now() - 1
    localStorage.setItem(key, JSON.stringify(run))
  })
  await p.reload()
  await quiz.getByText('Answer review').waitFor()
  await p.goto(root + path + '&chapter=2&mode=Solutions')
  await click('Expand all')
  for (const [i, count] of [17, 12, 6, 10, 18, 10].entries()) {
    await p.getByLabel('Exercise set').selectOption('Practice Set 2.' + (i + 1))
    assert.equal(await p.locator('details.mhsolution[open]').count(), count)
    await fit()
  }
  await p.goto(root + path + '&mode=Test')
  await click('Full Subject Quiz')
  await quiz.waitFor()
  assert.match(
    await quiz.getByLabel('Number of questions').innerText(),
    /All available questions \(78\)/,
  )
  await p.goto(root + path + '&chapter=1&mode=Revision')
  await p.locator('.mhread details summary').first().click()
  await p.locator('.mhread details .good').first().waitFor()
  await click('Important', p.locator('.mhtabs'))
  await p.locator('.mhread details summary').first().waitFor()
  await click('Next', p.locator('.mhroom'))
  assert(p.url().includes('chapter=2&mode=Important'))
  await p.goto(root + '8?board=MSBSHSE&book=mh8-history&chapter=1&mode=Test')
  await click('Start quiz', quiz)
  assert.equal(await quiz.locator('fieldset button').count(), 4)
  await fit()
  assert.deepEqual(errors, [])
  console.log(
    'PASS eight sections, scoped random quiz, skip, persistence, scoring, review, timer display, full subject, history, layout and axe',
  )
} finally {
  await browser.close()
}
