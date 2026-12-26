import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const out = process.env.ARTIFACTS || '.cache/maharashtra'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' })
const p = await ctx.newPage()
p.setDefaultTimeout(60000)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text())
})
const visit = async (path) => {
  await p.goto('http://localhost:3000' + path)
  await p.locator('.mhroom').waitFor()
}
const see = async (s) => p.getByText(s, { exact: false }).first().waitFor()
const click = async (s) => p.getByRole('button', { name: s, exact: true }).first().click()
const sizes = async (name) => {
  await p.evaluate(() => document.fonts.ready)
  for (const width of [1440, 768, 375, 320]) {
    await p.setViewportSize({ width, height: 920 })
    if (name) await p.screenshot({ path: out + '/' + name + '-' + width + '.png' })
    if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
      errors.push([name, width, 'overflow'])
  }
}
const audit = async (name) => {
  if (process.env.FAST) return
  const issues = (
    await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  ).violations
  for (const issue of issues)
    errors.push([name, issue.id, issue.nodes[0].target, issue.nodes[0].failureSummary])
  console.log(name, issues.length, 'axe issues')
}
try {
  await visit('/class/8')
  assert.equal(await p.locator('.mhcard').count(), 6)
  await sizes('class8')
  await audit('Start')
  await p.locator('.mhcontrols select').first().selectOption('Marathi')
  await p.getByLabel('Search chapters').fill('परिमेय')
  await see('परिमेय')
  await p.getByLabel('Search chapters').fill('')
  await p.locator('.mhcontrols select').first().selectOption('English')
  await p.locator('.mhcard').first().click()
  assert.equal(await p.locator('.mhrow').count(), 17)
  await p.locator('.mhrow').first().click()
  await see('Quick revision')
  await click('Save')
  await click('Mark complete')
  await click('Reading mode')
  await sizes('notes')
  await click('Exit reading')
  await audit('Notes')
  await click('Solutions')
  await click('Expand all')
  await see('0.243243')
  await sizes('solutions')
  await audit('Answers')
  await click('Quiz')
  await p.locator('fieldset button').nth(1).click()
  await see('Incorrect ·')
  await p.reload()
  await see('Retry missed')
  await click('Retry missed (1)')
  await click('√7')
  await see('Review complete')
  await click('Show all questions')
  await click('True')
  await p.locator('.mhq input').fill('3')
  await click('Check answer')
  await p.locator('.mhq select').first().selectOption('irrational')
  await p.locator('.mhq select').last().selectOption('rational')
  await click('Check pairs')
  await see('Score 4/5')
  await sizes('quiz')
  await audit('Quiz')
  await click('Papers')
  await click('Show marking key')
  await see('Answers and marking')
  await sizes('papers')
  await audit('Paper')
  await p.pdf({ path: out + '/sample.pdf', format: 'A4' })
  await visit('/class/8')
  await click('Saved')
  await see('Rational and Irrational')
  await visit('/class/8?board=MSBSHSE&book=mh8-science&chapter=3')
  await see('Quick revision')
  await sizes('science')
  await click('Solutions')
  await p.locator('.mhsolution').first().waitFor()
  for (const id of ['geo', 'history', 'english']) {
    await visit('/class/8?board=MSBSHSE&book=mh8-' + id + '&chapter=1')
    await see('Quick revision')
    if (id === 'geo') {
      const slider = p.locator('.mh-interact input')
      await slider.press('ArrowRight')
      await see('75° E')
    }
    await click('Quiz')
    await p.locator('.mhq fieldset').nth(4).waitFor()
    await click('Papers')
    await click('Show marking key')
    await see('Answers and marking')
    console.log('PASS', id, 'note, quiz, papers')
  }
  await visit('/class/8')
  await p.locator('.mhlibrary').click()
  await p.locator('a.mhrow').first().waitFor()
  assert.equal(await p.locator('a.mhrow').count(), 5)
  await click('Use dark mode')
  await sizes('dark-books')
  await click('Use light mode')
  console.log('Passed search, medium, saving, reading, solutions, quiz, resume, marking and print')
  for (let i = 1; i <= 12; i++) {
    await visit('/class/' + i + '?board=MSBSHSE')
    await sizes('')
  }
  console.log('Tested 12 Maharashtra classes at four widths')
  console.log('Findings', JSON.stringify(errors))
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
