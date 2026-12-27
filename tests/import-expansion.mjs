import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
fs.mkdirSync('.cache', { recursive: true })
const temp = fs.mkdtempSync('.cache/reject-') + '/batch.json'
const path = 'data/maharashtraExpansion.json'
const original = fs.readFileSync(path, 'utf8')
const ssc = fs.readFileSync('data/sscSolutions.json', 'utf8')
const a = JSON.parse(original).solutions[0]
for (const [delta, valid] of [
  [{}, true],
  [{ answer: 'conflicting answer' }, false],
  [{ question: '999', prompt: 'unsafe source', source: 'javascript:bad' }, false],
  [{ question: '999' }, false],
  [{ chapter: 999 }, false],
]) {
  fs.writeFileSync(temp, JSON.stringify({ notes: [], solutions: [{ ...a, ...delta }], papers: [] }))
  const run = spawnSync(process.execPath, ['scripts/import-expansion.mjs', temp], { encoding: 'utf8' })
  assert.equal(run.status, valid ? 0 : 1, run.stderr)
  if (valid) assert.match(run.stdout, /Dry run only/)
  else assert.match(run.stderr, /AssertionError/)
  assert.equal(fs.readFileSync(path, 'utf8'), original)
  assert.equal(fs.readFileSync('data/sscSolutions.json', 'utf8'), ssc)
}
console.log(
  'PASS isolated dry run, duplicate retry, conflicting answer, unsafe source, duplicate prompt and out-of-range chapter',
)
