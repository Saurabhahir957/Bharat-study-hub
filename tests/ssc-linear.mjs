import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { solutions } from '../scripts/study.mjs'
const book = 'mh-1003000608'
const items = solutions.filter((r) => r.book === book && r.chapter === 1)
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await browser.newPage({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://localhost:3000/class/10?board=MSBSHSE&book=' + book + '&chapter=1&mode=Solutions')
  await p.getByRole('button', { name: 'Expand all' }).click()
  const selector = p.getByRole('combobox', { name: 'Exercise set' })
  for (const [exercise, count] of Object.entries({
    'Practice Set 1.1': 9,
    'Practice Set 1.2': 7,
    'Practice Set 1.3': 10,
    'Practice Set 1.4': 4,
    'Practice Set 1.5': 6,
    'Problem Set 1': 30,
  })) {
    await selector.selectOption(exercise)
    const titles = await p.locator('details[open].mhsolution summary').allTextContents()
    assert.equal(titles.length, count)
    assert(titles.every((title) => title.startsWith(exercise)))
  }
  await selector.selectOption('')
  const live = await p
    .locator('details[open].mhsolution')
    .evaluateAll((nodes) =>
      nodes.map((n) => [
        n.querySelector('summary span').textContent,
        n.querySelector('.good').textContent,
        n.querySelector('a').href,
      ]),
    )
  assert.equal(live.length, items.length)
  for (const r of items)
    assert(
      live.some(([q, a, url]) => q === r.prompt && a.endsWith(r.answer) && url === r.source),
      r.question,
    )
  for (const width of [320, 768, 1440]) {
    await p.setViewportSize({ width, height: 880 })
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await p.getByRole('button', { name: 'Collapse all' }).click()
  assert.equal(await p.locator('details[open].mhsolution').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'PASS linear equations',
    items.length,
    'solution panels and source links at three viewport widths',
  )
} finally {
  await browser.close()
}
