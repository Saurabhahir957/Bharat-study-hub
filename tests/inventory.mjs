import assert from 'node:assert/strict'
import fs from 'node:fs'
const data = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json', 'utf8'))
const read = (name) => fs.readFileSync('dist/' + name, 'utf8')
const routes = JSON.parse(fs.readFileSync('.build/routes.json', 'utf8'))
const [boards, records, lessons, exams, contents, audit] = [
  'boards',
  'resources',
  'lessons',
  'exams',
  'chapters',
  'checks',
].map(data)
const active = (r) => r.published !== false
const visible = records.filter((r) => active(r) && audit[r.url]?.status !== 'Broken')
const ids = new Set(visible.map((r) => r.id))
const errors = records.filter((r) => audit[r.url]?.status === 'Broken' || !active(r))
const files = new Map()
const publicFiles = []
function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    assert(!f.isSymbolicLink())
    const path = dir + '/' + f.name
    if (f.isDirectory()) walk(path)
    else publicFiles.push(path)
  }
}
walk('dist')
assert.ok(
  publicFiles.every(
    (p) => !p.match(/\/\.env|\/reports-private\/|\/editor\.|\/admin\.|\.sql$|\.ndjson$|\.map$/),
  ),
)
for (const [book, rows] of Object.entries(contents)) {
  assert.ok(records.some((r) => r.id === book && r.kind === 'textbooks'))
  assert.ok(rows.every((x) => x.title === x.title.trim() && x.no))
}
const course = lessons.filter((l) => active(l) && l.source === 'ref-38')
assert.deepEqual(
  course.map((l) => l.title),
  contents['ref-38'].map((u) => u.title),
)
const questions = [...lessons, ...exams].filter(active).flatMap((r) => r.questions)
assert.equal(new Set(questions.map((q) => q.text.normalize().trim())).size, questions.length)
assert.ok(questions.every((q) => q.choices[q.answer] && q.explanation.trim()))
const broken = errors.map((r) => r.url)
const allSeen = new Set()
for (const path of routes) {
  const page = read(path.slice(1) + (path === '/' ? '' : '/') + 'index.html')
  const raw = page.match(/id="study-data">(.+?)<\/script>/)
  assert.ok(raw, path)
  const payload = JSON.parse(raw[1])
  if (!process.env.SITE_URL) assert.ok(page.includes('content="noindex,follow"'))
  for (const blocked of broken)
    assert.ok(!page.includes(blocked), path + ' lists a broken or private reference')
  if (path === '/' || path === '/offline' || path.startsWith('/learn/'))
    assert.equal(payload.files.length, 0)
  const rows = [...payload.inline]
  for (const file of payload.files) {
    assert.match(file, /^\/catalog\/[a-zA-Z0-9-]+\.json\.txt$/)
    if (!files.has(file)) files.set(file, JSON.parse(read(file.slice(1))))
    rows.push(...files.get(file))
  }
  for (const [, row] of rows) assert.ok(ids.has(row.id), path + ' leaked ' + row.id)
  if (path === '/search') {
    rows.forEach(([, r]) => allSeen.add(r.id))
    assert.equal(allSeen.size, ids.size)
  }
  if (path.startsWith('/learn/')) {
    const full = payload.lessons.filter((l) => l.example && l.solution)
    assert.equal(full.length, 1)
    assert.equal(path, '/learn/' + full[0].id)
    assert.equal(rows[0][1].id, full[0].source)
  }
  if (path.startsWith('/boards/'))
    assert.ok(rows.every(([, r]) => r.board.toLowerCase() === path.split('/')[2]))
}
for (const file of publicFiles.filter((p) => /\.(js|txt)$/.test(p))) {
  const text = fs.readFileSync(file, 'utf8')
  for (const url of broken) assert.ok(!text.includes(url))
}
const report = {
  routes: routes.length,
  files: publicFiles.length,
  sharedIndexesRead: files.size,
  boards: boards.filter(active).length,
  searchableListings: allSeen.size,
  unpublishedOrBroken: errors.length,
  directChecksPassed: visible.filter((r) => audit[r.url]?.status === 'Reachable').length,
  contents: Object.values(contents).flat().length,
  originalLessons: lessons.filter(active).length,
  ncertMathsChapters: course.length,
  questions: questions.length,
}
console.log(
  'PASS deployment file checks, publisher coverage, book order, privacy exclusions and reader isolation',
)
console.log(JSON.stringify(report, null, 2))
