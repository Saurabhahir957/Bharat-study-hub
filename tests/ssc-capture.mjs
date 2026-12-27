import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.ARTIFACTS || '.cache/ssc'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const base = 'http://localhost:3000/class/10?board=MSBSHSE&book='
  for (const id of ['mh-1001000608', 'mh-1001000609', 'mh-1003000608', 'mh-1003000609']) {
    await page.goto(base + id)
    const href = await page.getByText(/MSCERT 2023/).getAttribute('href')
    assert(href.startsWith('https://www.maa.ac.in/') && href.endsWith('.pdf'))
  }
  await page.goto(base + 'mh-1003000608&chapter=3')
  await page.locator('.mh-interact').waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: out + '/class10-' + width + '.png', fullPage: true })
  }
  console.log('PASS question bank links and captures')
} finally {
  await browser.close()
}
