import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
fs.mkdirSync('.cache', { recursive: true })
const dir = fs.mkdtempSync('.cache/study-test-')
const data = JSON.parse(fs.readFileSync('data/sscSolutions.json'))
const before = fs.readFileSync('data/sscSolutions.json', 'utf8')
const write = (r) =>
  fs.writeFileSync(dir + '/test.md', '```json\n' + JSON.stringify({ Solutions: [r] }) + '\n```')
const invoke = () => spawnSync(process.execPath, ['scripts/study-queue.mjs', dir], { encoding: 'utf8' })
for (const change of [
  { answer: 'conflict' },
  { question: '999', source: 'javascript:bad', prompt: 'invalid link' },
  { question: '999' },
  { chapter: 88 },
]) {
  write({ ...data[0], ...change })
  assert.equal(invoke().status, 1)
  assert.equal(JSON.parse(fs.readFileSync(dir + '/.checkpoint.json'))['test.md'].attempts, 2)
}
write(data[0])
assert.match(invoke().stdout, /accepted/)
assert.equal(invoke().stdout, '')
assert.equal(fs.readFileSync('data/sscSolutions.json', 'utf8'), before)
console.log(
  'PASS Markdown import, conflicts, unsafe URL, duplicate prompt, chapter bounds, retries, resume',
)
