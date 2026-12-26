import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
const url = 'http://localhost:3000',
  routes = JSON.parse(fs.readFileSync('.build/routes.json'))
const out = process.env.ARTIFACTS || '../scratch'
fs.mkdirSync(out, { recursive: true })
let links = 0
const titles = new Set()
for (const path of routes) {
  const response = await fetch(url + path)
  assert.equal(response.status, 200, path)
  const body = await response.text()
  assert.ok(
    body.includes('<h1') && body.includes('application/ld+json') && body.includes('name="description"'),
    path,
  )
  const title = body.match(/<title>([^<]+)/)[1]
  assert.ok(!titles.has(title), title)
  titles.add(title)
  for (const [, href] of body.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
    assert.ok(routes.includes(href.split(/[?#]/)[0]), path + ' -> ' + href)
    links++
  }
  assert.ok(response.headers.get('content-security-policy')?.includes("script-src 'self'"))
}
for (const path of [
  '/unknown-path',
  '/admin',
  '/data/boards.json',
  '/learn/missing',
  '/.env',
  '/scripts/admin.mjs',
])
  assert.equal((await fetch(url + path)).status, 404, path)
assert.equal((await fetch(url + '/', { method: 'POST' })).status, 405)
console.log('PASS HTML, titles, headers, links and error statuses', routes.length, links)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 }, reducedMotion: 'reduce' })
const p = await ctx.newPage(),
  errors = []
p.setDefaultTimeout(20000)
p.setDefaultNavigationTimeout(60000)
p.on('pageerror', (e) => errors.push(String(e)))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 280))
})
const go = async (path) => {
  await p.goto(url + path, { waitUntil: 'domcontentloaded' })
  await p.locator('html[data-ready=true]').waitFor()
  await p.waitForTimeout(120)
}
const click = async (name) => p.getByRole('button', { name, exact: true }).first().click()
const see = async (text) => p.getByText(text, { exact: false }).first().waitFor({ state: 'visible' })
const link = async (name) => p.getByRole('link', { name }).first().click()
try {
  await go('/')
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Skip to content')
  await click('Boards')
  await link('All boards')
  await p.getByPlaceholder('Name, abbreviation or state').fill('cbse')
  await link('CBSE · National')
  await link('Class 10')
  await click('Mathematics')
  await link('Real numbers and prime factors')
  await p.locator('.katex').first().waitFor()
  await click('Bookmark')
  await click('A+ Larger text')
  assert.equal(await p.locator('article').evaluate((e) => getComputedStyle(e).fontSize), '20px')
  await click('Focus')
  assert.equal(await p.locator('header').isVisible(), false)
  await p.keyboard.press('Escape')
  await click('Mark complete')
  await p.reload()
  await see('Bookmarked')
  await see('Completed')
  await go('/bookmarks')
  await see('Real numbers and prime factors')
  console.log('PASS board → class → subject → reader, math, focus mode, local progress')
  await go('/')
  const search = p.getByRole('searchbox')
  await search.fill('polynomils')
  await p.locator('.suggest a').first().waitFor()
  await search.press('Enter')
  await p.waitForURL('**/search?**')
  await see('Zeroes of polynomials')
  await p.getByLabel('Medium', { exact: true }).selectOption('Hindi')
  await see('No verified matches')
  await click('Clear filters')
  await search.fill('भिन्न')
  await search.press('Enter')
  await see('समतुल्य भिन्न')
  await go('/class/11')
  await p.getByLabel('Stream', { exact: true }).selectOption('Commerce')
  await see('The accounting equation')
  await go('/textbooks?q=NCERT')
  assert.ok(await p.getByRole('link', { name: /NCERT textbooks/ }).count())
  console.log(
    'PASS autocomplete, fuzzy search, Unicode, year-independent class and stream filtering, publisher links',
  )
  await go('/learn/electricity')
  await p.getByRole('slider').press('ArrowRight')
  await see('Current at 12 V = 3 A')
  await click('Save offline')
  await see('Saved on this device')
  await ctx.setOffline(true)
  await go('/offline')
  await link('Electricity and Ohm')
  await p.locator('.katex').first().waitFor()
  await see('Predict how resistance changes current')
  await ctx.setOffline(false)
  console.log('PASS diagram, IndexedDB save, service worker offline navigation and equations')
  await go('/practice?lesson=counting')
  await click('Start practice')
  await p.locator('button.choice').filter({ hasText: '6' }).click()
  await click('Next')
  await p.locator('button.choice').filter({ hasText: '2' }).click()
  await click('Submit answers')
  await see('Score · 1 / 2')
  await see('Two and one make three')
  await click('Retry mistakes')
  await see('Question 1 of 1')
  await go('/exams/jee-main')
  await link('Timed mock')
  await see('12 original questions')
  await p.clock.install()
  await click('Start mock test')
  await see('18:00')
  await p.clock.fastForward(1081000)
  await see('Score · 0 / 12')
  await p.clock.resume().catch(() => {})
  await go('/flashcards')
  await p.locator('.flash').click()
  await see('Count on from four')
  await click('Next')
  await see(
    '2 / ' +
      JSON.parse(fs.readFileSync('data/lessons.json'))
        .filter((l) => l.published !== false)
        .flatMap((l) => l.questions).length,
  )
  await go('/planner')
  await p.getByLabel('Study task').fill('Check polynomial roots')
  await p.getByLabel('Date and time').fill('2027-02-01T13:00')
  await click('Add task')
  await p.reload()
  await see('Check polynomial roots')
  await p.getByRole('checkbox').check()
  await click('Delete Check polynomial roots')
  assert.equal(await p.getByRole('checkbox').count(), 0)
  await click('Use dark mode')
  await p.reload()
  assert.ok(await p.locator('html').evaluate((e) => e.classList.contains('dark')))
  console.log('PASS quiz scoring, retry, timed submission, flashcards, planner, theme persistence')
  await go('/report?lesson=light')
  await p.locator('textarea').fill('Check this lesson')
  const dl = p.waitForEvent('download')
  await click('Download report')
  assert.equal((await dl).suggestedFilename(), 'study-feedback.json')
  const issues = []
  for (const [path, w] of [
    ['/', 1024],
    ['/', 375],
    ['/class/10', 768],
    ['/learn/electricity', 1280],
    ['/practice', 390],
    ['/search', 1440],
    ['/boards', 375],
    ['/boards/msbshse', 390],
    ['/calculators', 1280],
    ['/learn/mh-sets', 375],
    ['/mock?exam=jee-main', 390],
  ]) {
    await p.setViewportSize({ width: w, height: 900 })
    await go(path)
    if (w === 375 && path === '/') await click('Use light mode')
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth), path)
    const axe = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    for (const v of axe.violations)
      issues.push([path, w, v.id, v.nodes.length, v.nodes[0].target, v.nodes[0].failureSummary])
  }
  fs.writeFileSync(out + '/accessibility.json', JSON.stringify(issues, null, 2))
  console.log('axe findings', JSON.stringify(issues).slice(0, 1700))
  console.log('browser errors', errors.length, errors.slice(0, 3))
  assert.equal(errors.length, 0)
  assert.equal(issues.length, 0)
  console.log('PASS feedback download, responsive checks, axe subset and clean console')
} finally {
  await browser.close()
}
