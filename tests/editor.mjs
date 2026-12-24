import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright'
fs.mkdirSync('.cache', { recursive: true })
const cwd = fs.mkdtempSync('.cache/editor-')
fs.cpSync('data', cwd + '/data', { recursive: true })
const child = spawn(process.execPath, [process.cwd() + '/scripts/editor.mjs'], {
  cwd,
  env: { ...process.env, EDITOR_PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
})
let browser
try {
  const [data] = await once(child.stdout, 'data')
  const [base, secret] = data.toString().trim().split('  Session key ')
  const call = (body, origin = base, auth = secret) =>
    fetch(base + '/api', {
      method: 'POST',
      headers: { origin, authorization: 'Bearer ' + auth, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  assert.equal((await call({ action: 'stats' }, base, 'invalid')).status, 401)
  assert.equal((await call({ action: 'stats' }, 'https://example.org')).status, 403)
  assert.equal((await fetch(base + '/data/boards.json')).status, 403)
  assert.equal((await call({ action: 'read', table: 'invalid' })).status, 400)
  assert.equal((await call({ action: 'upload', license: 'private QA only', body: 'AA==' })).status, 400)
  const book = JSON.parse(fs.readFileSync('data/chapters.json'))['mh-903000608']
  assert.equal(
    (await call({ action: 'contents', table: 'chapters', id: 'mh-903000608', body: [...book, book[0]] }))
      .status,
    400,
  )
  assert.equal(
    (await call({ action: 'contents', table: 'chapters', id: 'mh-903000608', body: book })).status,
    200,
  )
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)
  await page.goto(base)
  await page.locator('#token').fill(secret)
  await page.locator('#connect').click()
  await page.locator('#desk').waitFor()
  assert.match(await page.locator('#stats').innerText(), /lessons/)
  await page.locator('#table').selectOption('boards')
  await page.locator('#record option[value="CBSE"]').waitFor({ state: 'attached' })
  const csv =
    'id,name,region,url,grades,evidence,reviewed,review\nQA,Local test,Test,https://ncert.nic.in/test-private,"[1,2]",https://ncert.nic.in,2026-12-24,Test only'
  await page
    .locator('#bulk')
    .setInputFiles({ name: 'private.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) })
  await page.getByText('Loaded locally.', { exact: false }).waitFor()
  await page.getByRole('button', { name: 'Import drafts' }).click()
  await page.getByText('Finished import').waitFor()
  const boards = await (await call({ action: 'read', table: 'boards' })).json()
  assert.equal(boards.find((r) => r.id === 'QA')?.published, false)
  console.log(
    'PASS local editor authentication, origin, collection, PDF rejection, chapter integrity, browser CSV draft import and private backup',
  )
} finally {
  if (browser) await browser.close()
  child.kill()
}
