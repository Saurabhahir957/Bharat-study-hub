import { solutions as added } from '../scripts/extended.mjs'
import { chromium } from 'playwright'
import { notes, solutions, subjects } from '../scripts/mh-records.mjs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await browser.newPage({ viewport: { width: 360, height: 780 }, reducedMotion: 'reduce' })
const issues = []
p.setDefaultTimeout(60000)
p.on('pageerror', (e) => issues.push(e.message))
p.on('console', (msg) => {
  if (msg.type() === 'error') issues.push(msg.text())
})
p.on('response', (r) => {
  if (r.status() >= 400) issues.push(r.url())
})
try {
  let count = 0,
    diagrams = 0
  for (const book of subjects) {
    await p.goto('http://localhost:3000/class/8?board=MSBSHSE&book=' + book + '&chapter=1')
    const units = notes.filter((n) => n.book === book)
    for (const n of units) {
      const { chapter, objective } = n
      await p.getByText(objective, { exact: true }).first().waitFor()
      const result = await p.evaluate(() => [
        document.body.scrollWidth > innerWidth,
        document.querySelectorAll('.mh-interact').length,
      ])
      assert.equal(result[0], false, book + ' ' + chapter)
      diagrams += result[1]
      const expected = [...solutions, ...added].filter((x) => x.book === book && x.chapter === chapter)
      if (expected.length) {
        await p.getByRole('button', { name: 'Solutions', exact: true }).dispatchEvent('click')
        await p.locator('.mhsolution').first().waitFor()
        assert.equal(await p.locator('.mhsolution').count(), expected.length)
        await p.getByRole('button', { name: 'Notes', exact: true }).dispatchEvent('click')
        await p.getByText(objective, { exact: true }).first().waitFor()
      }
      count++
      if (chapter < units.length)
        await p.getByRole('button', { name: 'Next', exact: true }).dispatchEvent('click')
    }
    console.log('PASS', book, units.length, 'ordered guides and selected exercise counts')
  }
  assert.deepEqual(issues, [])
  console.log('PASS', count, 'chapters,', diagrams, 'diagram placements, no console or HTTP errors')
} finally {
  await browser.close()
}
