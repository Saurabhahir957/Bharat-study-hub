import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const book = 'mh-903020456'
const out = process.env.ARTIFACTS || '.cache/currentqa'
fs.mkdirSync(out, { recursive: true })
const data = JSON.parse(fs.readFileSync('data/maharashtraExpansion.json'))
const match = (x) => x.book === book && x.chapter === 3
const answers = data.solutions.filter(match)
const note = data.notes.find(match)
assert.equal(answers.length, 29)
const last = answers.slice(-3).map((x) => x.answer)
assert.equal(last[0], (6 * 0.7).toFixed(1) + ' Ω.')
assert.equal(last[1], '40 Ω and 40 Ω.')
assert.equal(last[2], 420 / (5 * 60) + ' A.')
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await browser.newPage({ viewport: { width: 320, height: 850 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://localhost:3000/class/9?board=MSBSHSE&book=' + book + '&chapter=3&mode=Solutions')
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  await click('Expand all')
  for (const a of answers) {
    const r = p.locator('[data-answer]').filter({ hasText: a.prompt })
    await r.getByText(a.answer, { exact: true }).waitFor()
    assert.equal(await r.locator('a[href="' + a.source + '"]').count(), 1)
  }
  const diagrams = p.locator('[data-circuit]')
  assert.equal(await diagrams.count(), 3)
  const first = diagrams.first()
  async function check(n, r, i, a) {
    const value = await diagrams.nth(n).locator('output').innerText()
    assert(
      value.includes('Total resistance ' + r + ' Ω') &&
        value.includes('Supply current ' + i + ' A') &&
        value.includes('Meter ' + a + ' A'),
      value,
    )
  }
  await check(0, 4, 3, 1)
  await check(1, 12, 1, 1)
  await check(2, 8, 1.5, 0.5)
  const toggle = async (n) => first.getByRole('button').nth(n).click()
  await toggle(1)
  await check(0, 8, 1.5, 0.5)
  await toggle(0)
  await check(0, 12, 1, 1)
  await toggle(1)
  await check(0, 8, 1.5, 1.5)
  await toggle(2)
  await check(0, 4, 3, 1)
  for (const width of [320, 768, 1366]) {
    await p.setViewportSize({ width, height: 920 })
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await first.screenshot({ path: out + '/circuit-' + width + '.png' })
  }
  await click('Quiz')
  for (const [i, q] of note.quiz.entries()) {
    await p.locator('fieldset').nth(i).locator('button').nth(q.correct).click()
    await p.getByText(q.why, { exact: false }).first().waitFor()
  }
  await p.getByText('All correct. Well done!', { exact: true }).waitFor()
  await click('Papers')
  await click('Show marking key')
  await p.getByText('Answers and marking', { exact: true }).first().waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'PASS 29 answers and links, all four switch states, reset, 320/768/1366, ten quiz items, marking key and clean console',
  )
} finally {
  await browser.close()
}
