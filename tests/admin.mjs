import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
fs.mkdirSync('.cache', { recursive: true })
const dir = fs.mkdtempSync('.cache/admin-')
fs.cpSync('data', dir + '/data', { recursive: true })
function run(args, pass = true) {
  const r = spawnSync(process.execPath, [process.cwd() + '/scripts/admin.mjs', ...args.split(' ')], {
    encoding: 'utf8',
    cwd: dir,
  })
  if (r.error) throw r.error
  assert.equal(r.status === 0, pass, args + ' ' + r.stderr.slice(0, 300))
  return r.stdout
}
const put = (row) => fs.writeFileSync(dir + '/row.json', JSON.stringify(row))
const l = JSON.parse(run('show lessons counting'))
put(l)
run('import lessons row.json', false)
l.id = 'addition-check'
l.title = 'Addition check'
put(l)
run('import lessons row.json')
assert.equal(JSON.parse(run('show lessons addition-check')).published, false)
run('publish lessons addition-check')
l.body = 'Updated'
put(l)
run('update lessons row.json')
assert.equal(JSON.parse(run('show lessons addition-check')).body, 'Updated')
run('unpublish lessons addition-check')
l.questions[0].answer = 8
put(l)
run('update lessons row.json', false)
const resource = JSON.parse(run('show resources r1'))
resource.url = 'javascript:invalid'
put(resource)
run('update resources row.json', false)
run('unpublish resources r41', false)
put({ type: 'correction', lesson: 'light', note: 'Review the diagram' })
run('receive row.json')
assert.match(run('reports'), /diagram/)
assert.match(run('history'), /publish lessons/)
run('backup')
console.log(
  'PASS local-only bulk import, duplicate and validation checks, updates, review history, private report intake, backup',
)
