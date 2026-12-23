import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.ARTIFACTS || '../scratch'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
try {
  await page.goto('http://localhost:3000/learn/electricity')
  await page.locator('.katex').first().waitFor()
  assert.equal(await page.locator('[data-placement]').count(), 0)
  const ready = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Notes', exact: true }).click()
  const download = await ready
  assert.equal(download.suggestedFilename(), 'electricity.md')
  assert.match(fs.readFileSync(await download.path(), 'utf8'), /Potential difference/)
  await page.emulateMedia({ media: 'print' })
  assert.equal(await page.locator('.reader-tools').isVisible(), false)
  await page.pdf({
    path: out + '/electricity.pdf',
    format: 'A4',
    margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
  })
  await page.goto('http://localhost:3000/practicepapers?grade=10&subject=Science')
  await page.waitForFunction(() => document.querySelectorAll('.sheets section').length === 6)
  await page.pdf({
    path: out + '/practice.pdf',
    format: 'A4',
    margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
  })
  const r = await page.goto('http://localhost:3000/this-does-not-exist')
  assert.equal(r.status(), 404)
  await page.getByRole('heading', { name: 'Page not found' }).waitFor()
  console.log('PASS note download, two print layouts, disabled sponsorship and custom 404')
} finally {
  await browser.close()
}
