import assert from 'node:assert/strict'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
const read = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json'))
const { solutions, notes, papers } = read('maharashtraExpansion')
const resources = read('resources')
const out = process.env.ARTIFACTS || '.cache/qa'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const p = await browser.newPage({ viewport: { width: 320, height: 840 } })
  p.setDefaultTimeout(30000)
  p.setDefaultNavigationTimeout(45000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const go = async ({ book, chapter }, mode) => {
    const grade = resources.find((b) => b.id === book).grades[0]
    await p.goto(
      'http://localhost:3000/class/' + grade + '?book=' + book + '&chapter=' + chapter + '&mode=' + mode,
    )
    await p.locator('.mhroom').waitFor()
  }
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  const see = (s) => p.getByText(s, { exact: true }).first().waitFor()
  const fit = async () =>
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.url())
  let checked = 0
  for (const n of notes) {
    await go(n, 'Notes')
    await see(n.objective)
    await fit()
    await click('Quiz')
    for (const [i, q] of n.quiz.entries()) {
      await p.locator('fieldset').nth(i).locator('button').nth(q.correct).click()
      await p.getByText(q.why, { exact: false }).first().waitFor()
      checked++
    }
    await see('All correct. Well done!')
    await fit()
    await click('Papers')
    const paper = papers.find((r) => r.book === n.book && r.chapters.includes(n.chapter))
    await p.getByRole('heading', { name: paper.title, exact: true }).waitFor()
    await click('Show marking key')
    await see('Answers and marking')
    await fit()
  }
  for (const n of [...new Map(solutions.map((a) => [a.book + ':' + a.chapter, a])).values()]) {
    await go(n, 'Solutions')
    await click('Expand all')
    if (n.book === 'mh-1003000270') {
      const diagrams = p.locator('.science-figure svg[aria-label]')
      assert.equal(await diagrams.count(), [1, 1, 2, 1, 6, 1, 1, 1, 1, 1][n.chapter - 1])
      await diagrams.last().screenshot({ path: out + '/part-two-' + n.chapter + '.png' })
    }
    if (n.book === 'mh-1003000265') {
      const count = { 4: 4, 5: 2, 6: 1, 7: 2, 8: 4, 9: 4, 10: 1 }[n.chapter]
      if (count) {
        const figures = p.locator('.science-figure svg[aria-label]')
        assert.equal(await figures.count(), count)
        await figures.last().screenshot({ path: out + '/science-' + n.chapter + '.png' })
      }
    }
    for (const a of solutions.filter((a) => a.book === n.book && a.chapter === n.chapter)) {
      const row = p.locator('[data-answer]').filter({ hasText: a.prompt })
      await row.getByText(a.answer, { exact: true }).waitFor()
      assert.equal(await row.locator('a[href="' + a.source + '"]').count(), 1)
    }
    await fit()
  }
  console.log('New materials visible', notes.length, checked, papers.length, solutions.length)
  await p.goto('http://localhost:3000/learn/mh-sets')
  await p.locator('html[data-ready=true]').waitFor()
  await p.getByRole('link', { name: 'Textbook solutions and availability →' }).click()
  await p.locator('.mhroom').waitFor()
  assert.match(p.url(), /book=mh-903000608&chapter=1&mode=Solutions/)
  const target = { book: 'mh-1003000608', chapter: 3 }
  await go(target, 'Solutions')
  const search = p.getByRole('searchbox', { name: 'Search questions' })
  await search.fill('practice set 3.2 Q7')
  const rows = p.locator('[data-answer]')
  assert.equal(await rows.count(), 1)
  await fit()
  await p.screenshot({ path: out + '/mobile.png' })
  await p.setViewportSize({ width: 1366, height: 900 })
  await p.pdf({ path: out + '/filtered.pdf' })
  const text = execFileSync('pdftotext', [out + '/filtered.pdf', '-'], { encoding: 'utf8' })
  assert.match(text, /Term 41 is 55/)
  assert(!text.includes('Position 55.'))
  assert.equal(await p.locator('[data-answer][open]').count(), 0)
  await rows.locator('summary').click()
  await see('Term 41 is 55.')
  for (const [name, width] of [
    ['desktop', 1366],
    ['mobile', 375],
  ]) {
    await p.setViewportSize({ width, height: 920 })
    await rows.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await p.screenshot({ path: out + '/' + name + '.png' })
  }
  await search.fill('missingzz')
  await click('Clear filters')
  assert.equal(await rows.count(), 69)
  await p.getByLabel('Exercise set').selectOption('Problem Set 3')
  assert.equal(await rows.count(), 23)
  await search.fill('common value')
  assert.equal(await rows.count(), 1)
  await fit()
  const ssc = read('sscSolutions')
  for (const unit of new Map(ssc.map((r) => [r.book + ':' + r.chapter, r])).values()) {
    await go(unit, 'Solutions')
    await click('Expand all')
    if (unit.book === 'mh-1003000608' && unit.chapter === 6) {
      const charts = p.locator('.answer-chart')
      assert.equal(await charts.count(), 7)
      for (const chart of await charts.all()) {
        const labels = await chart.locator('li').allTextContents()
        const degrees = labels.map((s) => parseFloat(s.split('→')[1]))
        assert(Math.abs(degrees.reduce((a, b) => a + b, 0) - 360) < 0.001)
        assert.equal(await chart.locator('svg path').count(), labels.length)
      }
      await charts.first().screenshot({ path: out + '/pie.png' })
    }
    if (unit.book === 'mh-1003000609' && [4, 6].includes(unit.chapter)) {
      const figures = p.locator('.answer-geometry')
      assert.equal(await figures.count(), unit.chapter === 4 ? 4 : 2)
      await figures.last().screenshot({ path: out + '/geometry-' + unit.chapter + '.png' })
    }
    const actual = await rows.evaluateAll((els) => els.map((el) => el.innerText))
    const actualLinks = await rows.evaluateAll((els) =>
      els.map((el) => [
        el.querySelector('summary span')?.textContent,
        el.querySelector('a')?.href,
        el.open,
      ]),
    )
    const expected = ssc.filter((a) => a.book === unit.book && a.chapter === unit.chapter)
    assert.equal(actual.length, expected.length)
    for (const a of expected)
      assert(
        actualLinks.some(([prompt, url, opened]) => prompt === a.prompt && url === a.source && opened),
        a.source,
      )
    for (const a of expected)
      assert(
        actual.some((text) => text.includes(a.prompt) && text.includes(a.answer)),
        a.prompt,
      )
    await fit()
  }
  console.log('PASS visible SSC question and answer pairs', ssc.length)
  assert.deepEqual(errors, [])
  console.log(
    'PASS no-board deep links, question search, exercise filters, print content and restored state',
  )
} finally {
  await browser.close()
}
