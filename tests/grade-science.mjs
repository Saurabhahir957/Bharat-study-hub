import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
const read = (f) => JSON.parse(fs.readFileSync(f + '.json', 'utf8'))
const index = read('data/mhExerciseIndex')
const catalogue = read('SUBJECT_MATRIX').matrix
const coverage = read('QUESTION_COVERAGE').exercises
for (const entry of index) {
  const g = coverage.find(
    (x) => x.book === entry.book && x.chapter === entry.chapter && x.exercise === entry.exercise,
  )
  assert.deepEqual(g.missing, [])
  assert.deepEqual(g.mapped, entry.questions)
}
const answers = read('data/maharashtraExpansion').solutions
const check = (book, id, num) =>
  assert(
    answers.find((a) => a.book === book && a.chapter === 1 && a.question === id).answer.includes(num),
  )
check('mh-903020456', '7 (c)', ((0.01 * 1.5) / 0.91).toFixed(4))
check('mh-903020456', '7 (d)', String(225 / 100) + ' m/s')
check('mh-1203020415', '17', (0.5 * 0.1 * 62.5 * 0.12 ** 2).toFixed(3) + ' J')
const units = [
  { book: 'mh-103030004', chapter: 43 },
  { book: 'mh-203030004', chapter: 33 },
  ...index,
  { book: 'mh-1003000270', chapter: 1 },
].sort((a, b) => catalogue[a.book].grade - catalogue[b.book].grade)
assert.equal(new Set(units.map((x) => catalogue[x.book].grade)).size, 12)
const out = process.env.ARTIFACTS || '.cache/grade-qa'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const files = []
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 850 }, reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(45000)
  for (const { book, chapter } of units) {
    const { grade, chapters } = catalogue[book],
      row = chapters[book + ':' + chapter]
    const path =
      '/class/' + grade + '?board=MSBSHSE&book=' + book + '&chapter=' + chapter + '&mode=Solutions'
    await p.goto('http://localhost:3000' + path)
    await p.getByRole('button', { name: 'Expand all', exact: true }).first().click()
    const rows = p.locator('[data-answer]')
    assert.equal(await rows.count(), row.solutions, path)
    assert(row.mcqs >= 10 && row.papers > 0 && row.notes)
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path)
    if ([1, 2, 3, 4, 5, 6, 7, 8].includes(grade) || book === 'mh-1203030414') {
      const fig = p.locator('.science-figure').first()
      await fig.scrollIntoViewIfNeeded()
      const positions = await fig.locator('svg text').evaluateAll((nodes) =>
        nodes.map((node) => {
          const r = node.getBoundingClientRect()
          return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]
        }),
      )
      assert.equal(
        new Set(positions.map((p) => p.join(','))).size,
        positions.length,
        'Stacked labels ' + book,
      )
      if (grade === 6 || grade === 7 || grade === 2)
        assert.equal(new Set(positions.map((p) => p[1])).size, positions.length)
      if (grade === 12) assert.equal(new Set(positions.map((p) => p[0])).size, 3)
      await fig.screenshot({ path: out + '/figure-' + grade + '.png' })
    }
    if (grade === 5) {
      for (const width of [375, 1366]) {
        await p.setViewportSize({ width, height: 940 })
        await p
          .locator('.science-figure')
          .first()
          .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await p.screenshot({ path: out + '/grade5-' + width + '.png' })
      }
      await p.setViewportSize({ width: 375, height: 850 })
    }
    const pdf = out + '/' + book + '-' + chapter + '.pdf'
    await p.pdf({
      path: pdf,
      format: 'A4',
      printBackground: true,
      margin: { top: '12mm', bottom: '12mm', left: '10mm', right: '10mm' },
    })
    const text = execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8' })
    assert(text.trim().length > 200)
    files.push(pdf)
    console.log('PASS', grade, book, chapter, row.solutions)
  }
  assert.deepEqual(errors, [])
  execFileSync('pdfunite', [...files, out + '/grade-solutions.pdf'])
} finally {
  await browser.close()
}
