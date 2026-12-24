// Local OS user and per-process secret. This server is never mounted on the student site.
import { createServer } from 'node:http'
import { spawnSync } from 'node:child_process'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import fs from 'node:fs'
import { userInfo } from 'node:os'
import { headers } from './headers.mjs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
process.umask(0o077)
const secret = randomBytes(32).toString('base64url')
const token = Buffer.from('Bearer ' + secret)
const tables = ['boards', 'resources', 'lessons', 'exams', 'chapters']
const load = (t) => JSON.parse(fs.readFileSync('data/' + t + '.json', 'utf8'))
const directory = 'reports-private'
fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
const stat = fs.lstatSync(directory)
assert(stat.isDirectory() && stat.uid === userInfo().uid && !(stat.mode & 0o077))
const temporary = (ext) => directory + '/' + randomBytes(16).toString('hex') + '.' + ext
function cli(...args) {
  const result = spawnSync(
    process.execPath,
    [fileURLToPath(new URL('admin.mjs', import.meta.url)), ...args],
    { encoding: 'utf8', timeout: 30000, maxBuffer: 4000000 },
  )
  if (result.status !== 0)
    throw Error(
      result.stderr?.split('\n').find((s) => s.includes('AssertionError')) ||
        'Validation failed. Check the field types, dependencies and uniqueness.',
    )
  return result.stdout
}
function run({ action, table, id, body, license }) {
  if (action === 'stats') {
    const checks = load('checks'),
      resources = load('resources')
    return {
      counts: tables.map((t) => [t, Object.keys(load(t)).length]),
      reachable: resources.filter((r) => checks[r.url]?.status === 'Reachable').length,
      issues: resources
        .filter((r) => checks[r.url] && checks[r.url].status !== 'Reachable')
        .map((r) => [r.id, checks[r.url].status, r.url]),
      pending: resources.filter((r) => !checks[r.url]).length,
    }
  }
  if (['reports', 'history', 'backup', 'validate'].includes(action)) return cli(action)
  if (action === 'upload') {
    assert(
      typeof license === 'string' && license.trim().length >= 12 && license.length < 500,
      'Enter redistribution evidence',
    )
    const data = Buffer.from(body, 'base64')
    assert(
      data.length < 3000000 &&
        data.subarray(0, 5).toString() === '%PDF-' &&
        data.subarray(-1024).includes('%%EOF'),
      'PDF under 3 MB required',
    )
    // Quarantine. No rendering, executable permissions, retrieval API or publication.
    const file = temporary('quarantine')
    fs.writeFileSync(file, data, { flag: 'wx', mode: 0o600 })
    fs.appendFileSync(
      directory + '/audit.ndjson',
      JSON.stringify({
        action: 'quarantine',
        actor: userInfo().username,
        date: new Date().toISOString(),
        file,
        license,
      }) + '\n',
    )
    return 'Private quarantine only. Scan and review rights before further use. ' + file
  }
  if (action !== 'receive') assert(tables.includes(table), 'Unknown collection')
  if (action === 'read') return load(table)
  if (['publish', 'unpublish'].includes(action)) {
    assert(table !== 'chapters' && /^[a-z0-9-]+$/i.test(id))
    return cli(action, table, id)
  }
  assert(['update', 'import', 'receive', 'contents'].includes(action))
  const tmp = temporary('json')
  try {
    fs.writeFileSync(tmp, JSON.stringify(body), { flag: 'wx' })
    if (action === 'receive') return cli('receive', tmp)
    if (action === 'contents') {
      assert(table === 'chapters' && /^[a-z0-9-]+$/i.test(id))
      return cli(action, id, tmp)
    }
    return cli(action, table, tmp)
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp)
  }
}
let count = 0
setInterval(() => {
  count = 0
}, 60000).unref()
const server = createServer(async (req, res) => {
  const origin = 'http://127.0.0.1:' + server.address().port
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
  res.setHeader('Cache-Control', 'no-store')
  const fail = (code, message) => {
    res.writeHead(code, { 'Content-Type': 'text/plain' })
    res.end(message)
  }
  if (req.headers.host !== origin.slice(7) || req.socket.remoteAddress !== '127.0.0.1')
    return fail(403, 'Local access only')
  if (req.method === 'GET' && ['/', '/editor.js'].includes(req.url)) {
    res.setHeader(
      'Content-Type',
      req.url === '/' ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8',
    )
    return res.end(
      fs.readFileSync(new URL(req.url === '/' ? 'editor.html' : 'editor.js', import.meta.url)),
    )
  }
  if (
    req.method !== 'POST' ||
    req.url !== '/api' ||
    req.headers.origin !== origin ||
    req.headers['content-type'] !== 'application/json'
  )
    return fail(403, 'Request refused')
  if (++count > 120) return fail(429, 'Wait a minute')
  const actual = Buffer.from(req.headers.authorization || '')
  if (actual.length !== token.length || !timingSafeEqual(actual, token))
    return fail(401, 'Check the console key')
  try {
    assert(Number(req.headers['content-length']) <= 4100000, 'Size limit exceeded')
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const result = run(JSON.parse(Buffer.concat(chunks).toString()))
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(result))
  } catch (e) {
    fail(400, e.message.slice(0, 250))
  }
})
server.requestTimeout = 15000
server.listen(Number(process.env.EDITOR_PORT || 4179), '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + server.address().port + '  Session key ' + secret),
)
