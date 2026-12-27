import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const args = process.argv.slice(2)
const apply = args[0] === '--apply'
if (apply) args.shift()
assert(args.length, 'Supply one or more batch files')
fs.mkdirSync('.cache', { recursive: true })
const stage = fs.mkdtempSync('.cache/import-')
for (const folder of ['data', 'scripts', 'tests'])
  fs.cpSync(folder, stage + '/' + folder, { recursive: true, filter: (p) => p !== 'data/generated' })
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))
const file = 'data/maharashtraExpansion.json'
const data = read(file)
const ssc = []
for (const input of args) {
  const batch = read(input)
  if (Object.hasOwn(batch, 'Solutions')) {
    assert.deepEqual(Object.keys(batch), ['Solutions'])
    ssc.push(path.resolve(input))
    continue
  }
  assert.deepEqual(Object.keys(batch).sort(), ['notes', 'papers', 'solutions'])
  for (const [k, rows] of Object.entries(batch)) {
    assert(Array.isArray(rows))
    const key = (r) => JSON.stringify([r.book, r.chapter, r.exercise, r.question, r.id])
    for (const row of rows) {
      const same = data[k].find((x) => key(x) === key(row))
      if (same) assert.deepEqual(row, same, 'Conflict ' + key(row))
      else data[k].push(row)
    }
  }
}
fs.writeFileSync(stage + '/' + file, JSON.stringify(data, null, 2) + '\n')
for (const cmd of [['scripts/study.mjs', ...ssc], ['scripts/coverage.mjs'], ['tests/curriculum.mjs']])
  execFileSync(process.execPath, cmd, { cwd: stage, stdio: 'inherit' })
if (apply) {
  const files = [file, 'data/sscSolutions.json']
  for (const f of files) fs.copyFileSync(f, stage + '/before-' + path.basename(f))
  try {
    for (const f of files) {
      fs.copyFileSync(stage + '/' + f, f + '.tmp')
      fs.renameSync(f + '.tmp', f)
    }
    execFileSync(process.execPath, ['scripts/coverage.mjs'], { stdio: 'inherit' })
  } catch (e) {
    for (const f of files) fs.copyFileSync(stage + '/before-' + path.basename(f), f)
    execFileSync(process.execPath, ['scripts/coverage.mjs'], { stdio: 'inherit' })
    throw e
  }
}
console.log(apply ? 'Applied with backup' : 'Dry run only', stage)
