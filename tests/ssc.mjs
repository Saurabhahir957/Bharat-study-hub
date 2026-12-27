import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { notes, solutions, papers } from '../scripts/study.mjs'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const context = await browser.newContext({ reducedMotion: 'reduce' })
const p = await context.newPage()
const out = process.env.ARTIFACTS || '.cache/ssc'
fs.mkdirSync(out, { recursive: true })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
p.setDefaultTimeout(12000)
const see = (s) => p.getByText(s, { exact: true }).first().waitFor()
const click = (s) => p.getByRole('button', { name: s, exact: true }).first().click()
const fit = async () =>
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.url())
const root = 'http://localhost:3000/class/10?board=MSBSHSE&book='
let diagrams = 0,
  answers = 0,
  checked = 0
try {
  for (const n of notes) {
    await p.setViewportSize({ width: 320, height: 800 })
    await p.goto(root + n.book)
    await p
      .locator('.mhlist .mhrow')
      .nth(n.chapter - 1)
      .click()
    await see(n.objective)
    await fit()
    await p.locator('.mhsolution summary').click()
    const slider = p.locator('.mh-interact input')
    if (await slider.count()) {
      diagrams++
      const caption = p.locator('.mh-interact figcaption')
      const before = await caption.innerText()
      await slider.press('ArrowRight')
      assert.notEqual(await caption.innerText(), before)
      if (diagrams === 1) {
        for (const width of [375, 768, 1440]) {
          await p.setViewportSize({ width, height: 900 })
          await fit()
          await p.locator('.mhroom').screenshot({ path: out + '/math-' + width + '.png' })
        }
        const issues = (await new AxeBuilder({ page: p }).include('.mhroom').analyze()).violations
        assert.deepEqual(
          issues.map((i) => [i.id, i.nodes.map((n) => n.target)]),
          [],
        )
        await p.setViewportSize({ width: 320, height: 800 })
      }
    }
    await click('Solutions')
    await click('Expand all')
    for (const s of solutions.filter((s) => s.book === n.book && s.chapter === n.chapter)) {
      await see(s.answer)
      assert(await p.locator('a[href="' + s.source + '"]').count())
      answers++
    }
    await fit()
    await click('Quiz')
    for (const [i, q] of n.quiz.entries()) {
      await p.locator('fieldset').nth(i).locator('button').nth(q.correct).click()
      await p.getByText(q.why, { exact: false }).first().waitFor()
      checked++
    }
    await see('All correct. Well done!')
    await fit()
    await p.reload()
    await see('All correct. Well done!')
    await click('Retry quiz')
    await click('Papers')
    await click('Show marking key')
    await see('Answers and marking')
    await fit()
    const paper = papers.find((r) => r.book === n.book && r.chapters.includes(n.chapter))
    await p.getByRole('heading', { name: paper.title, exact: true }).waitFor()
    await click('Hide marking key')
  }
  assert.deepEqual(errors, [])
  console.log('PASS SSC study room', { notes: notes.length, diagrams, answers, checked })
} finally {
  await browser.close()
}
