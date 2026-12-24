import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ reducedMotion: 'reduce' })
const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push([page.url(), m.text().slice(0, 200)])
})
page.on('pageerror', (e) => errors.push([page.url(), e.message]))
const routes = JSON.parse(fs.readFileSync('.build/routes.json'))
try {
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([page.url(), r.url(), r.status()])
  })
  for (const [i, path] of routes.entries()) {
    const width = 320
    await page.setViewportSize({ width, height: 850 })
    await page.goto('http://localhost:3000' + path)
    await page.locator('html[data-ready=true]').waitFor({ timeout: 20000 })
    if (path.startsWith('/learn/')) await page.locator('.katex').first().waitFor({ timeout: 20000 })
    await page.evaluate(() => document.fonts.ready)
    const invalid = await page.evaluate(() =>
      [...document.querySelectorAll('main img,main a,main button,main input,main select,main textarea')]
        .filter((el) => {
          if (el.matches('img')) return !el.hasAttribute('alt')
          if (el.hasAttribute('aria-label') || el.textContent.trim() || el.getAttribute('title'))
            return false
          return !el.closest('label')
        })
        .map((e) => e.outerHTML.slice(0, 100)),
    )
    if (invalid.length) errors.push([path, invalid.slice(0, 2)])
    const checks = await page.evaluate(() => [
      document.body.scrollWidth,
      document.querySelectorAll('h1').length,
      document.title,
    ])
    if (checks[0] > width || checks[1] !== 1) errors.push([path, width, checks])
    for (const w of [768, 1440, 1920]) {
      await page.setViewportSize({ width: w, height: 900 })
      if (await page.evaluate(() => document.body.scrollWidth > innerWidth))
        errors.push([path, w, 'overflow'])
    }
  }
  console.log('Chromium route sweep', routes.length, 'pages')
  await page.goto('http://localhost:3000/')
  for (const width of [
    320, 360, 375, 390, 430, 600, 740, 741, 768, 880, 881, 970, 1024, 1041, 1100, 1190, 1191, 1280, 1440,
    1600, 1920,
  ]) {
    await page.setViewportSize({ width, height: 860 })
    const issues = await page.evaluate(() => {
      const el = (s) => document.querySelector(s).getBoundingClientRect()
      const overlap = (a, b) =>
        a.right > b.left && a.left < b.right && a.top < b.bottom && a.bottom > b.top
      return [
        document.body.scrollWidth > innerWidth ? 'overflow' : '',
        overlap(el('.brand'), el('.actions')) ? 'header' : '',
        overlap(el('.searchbox'), el('.art')) ? 'hero' : '',
      ].filter(Boolean)
    })
    if (issues.length) errors.push([width, issues])
  }
  console.log('Homepage breakpoints, errors', errors.slice(0, 8))
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
