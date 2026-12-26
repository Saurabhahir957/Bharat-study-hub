import { chromium } from 'playwright'
import fs from 'node:fs'
const out = process.env.ARTIFACTS || '../scratch'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.log('Console error', m.text().slice(0, 300))
})
for (const [key, w, h, link] of [
  ['desktop', 1440, 960, '/'],
  ['mobile', 375, 812, '/'],
  ['tablet', 768, 1024, '/'],
  ['laptop', 1280, 860, '/'],
  ['reader', 1280, 940, '/learn/electricity'],
  ['classes', 390, 850, '/class/10?board=CBSE'],
  ['maharashtra', 1440, 1000, '/boards/msbshse'],
  ['maharashtra-mobile', 390, 880, '/boards/msbshse'],
  ['ncert-class10', 1280, 960, '/ncert-class-10-maths'],
  ['ncert-mobile', 390, 865, '/ncert-class-10-maths'],
  ['ssc', 390, 880, '/learn/mh-progression'],
  ['exam', 1280, 880, '/mock?exam=jee-main'],
  ['calculators', 1280, 920, '/calculators'],
  ['dark', 1024, 900, '/'],
]) {
  await page.setViewportSize({ width: w, height: h })
  await page.goto('http://localhost:3000' + link)
  await page.locator('html[data-ready=true]').waitFor()
  if (key === 'exam') {
    await page.getByText('12 original questions', { exact: false }).first().waitFor()
    await page.getByRole('button', { name: 'Start mock test' }).click()
  }
  if (key === 'dark') await page.getByRole('button', { name: 'Use dark mode' }).click()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(700)
  const file = out + '/' + key + '.png'
  await page.screenshot({ path: file })
  let line = [
    new Date().toISOString(),
    file,
    link,
    w,
    h,
    await page.evaluate(() => document.body.scrollWidth),
  ].join(' ')
  fs.appendFileSync(out + '/capture.log', line + '\n')
  console.log(line)
}
await browser.close()
