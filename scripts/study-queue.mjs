import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
const dir = path.resolve(process.argv[2] || '.cache/study-inbox')
fs.mkdirSync(dir, { recursive: true })
const checkpoint = path.join(dir, '.checkpoint.json')
const state = fs.existsSync(checkpoint) ? JSON.parse(fs.readFileSync(checkpoint, 'utf8')) : {}
const input = fs
  .readdirSync(dir, { withFileTypes: true })
  .filter((f) => f.isFile() && !f.name.startsWith('.') && /\.(md|json)$/.test(f.name))
  .map((f) => f.name)
  .sort()
let queue = input.filter((name) => {
  const digest = createHash('sha256')
    .update(fs.readFileSync(path.join(dir, name)))
    .digest('hex')
  if (state[name]?.digest === digest && state[name].status === 'accepted') return false
  state[name] = { digest, attempts: 0, status: 'queued' }
  return true
})
for (let round = 0; round < 2 && queue.length; round++) {
  const retry = []
  for (const name of queue) {
    const task = state[name]
    task.attempts++
    const result = spawnSync(process.execPath, ['scripts/study.mjs', path.join(dir, name)], {
      encoding: 'utf8',
    })
    task.status = result.status === 0 ? 'accepted' : 'blocked'
    task.detail = result.stderr?.slice(0, 600) || result.error?.message || ''
    if (result.status !== 0) retry.push(name)
    fs.writeFileSync(checkpoint + '.tmp', JSON.stringify(state, null, 2))
    fs.renameSync(checkpoint + '.tmp', checkpoint)
    console.log(name, task.status)
  }
  queue = retry
}
if (queue.length) process.exitCode = 1
