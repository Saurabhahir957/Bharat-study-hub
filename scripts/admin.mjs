// Staff CLI. This module and the private report files are never served by the site.
import fs from 'node:fs'
import { userInfo } from 'node:os'
import assert from 'node:assert/strict'
import katex from 'katex'
import { spawnSync } from 'node:child_process'
process.umask(0o077)
const allowed = new Set(fs.readFileSync('data/domains.txt', 'utf8').trim().split(/\s+/))
const types = ['boards', 'resources', 'lessons', 'exams']
const input = (path) => {
  const stat = fs.lstatSync(path)
  assert(
    stat.isFile() && stat.size < 4_000_000 && path.endsWith('.json'),
    'Requires a JSON file under 4 MB, no symbolic links',
  )
  return JSON.parse(fs.readFileSync(path, 'utf8'))
}
const catalog = Object.fromEntries(types.map((t) => [t, input('data/' + t + '.json')]))
const privateDir = 'reports-private'
const date = new Date().toISOString()
const [cmd, table, arg] = process.argv.slice(2)
const available = (t, id) => catalog[t].find((x) => x.id === id && x.published !== false)
function secureURL(raw) {
  const u = new URL(raw)
  assert(
    u.protocol === 'https:' && !u.username && !u.password && allowed.has(u.host) && raw === raw.trim(),
    'Review domain and HTTPS URL',
  )
}
function nonempty(s) {
  assert(typeof s === 'string' && s.trim() && s.length <= 30000, 'Missing or oversized text')
}
function validate(t, rows) {
  const ids = new Set(),
    urls = new Set(),
    titles = new Set()
  const keys = Object.keys(catalog[t][0]).filter((k) => k !== 'published')
  for (const r of rows) {
    assert(
      r && typeof r === 'object' && typeof r.id === 'string' && /^[a-z0-9-]{1,65}$/i.test(r.id),
      'Invalid record ID',
    )
    assert(!ids.has(r.id.toLowerCase()), 'Duplicate ID ' + r.id)
    ids.add(r.id.toLowerCase())
    for (const key of keys) {
      assert(
        Object.hasOwn(r, key) && typeof r[key] === typeof catalog[t][0][key],
        'Missing or invalid ' + key,
      )
      if (Array.isArray(catalog[t][0][key])) assert(Array.isArray(r[key]), 'Expected array')
    }
    assert(
      Object.keys(r).every((k) => keys.includes(k) || k === 'published'),
      'Unexpected field',
    )
    assert(r.published === undefined || typeof r.published === 'boolean')
    if (t !== 'boards') nonempty(r.title)
    if (t === 'boards' || t === 'resources') {
      secureURL(r.url)
      const clean = new URL(r.url)
      clean.hash = ''
      assert(!urls.has(clean.href), 'Duplicate URL')
      urls.add(clean.href)
      assert(r.grades.every((g) => Number.isInteger(g) && g >= 1 && g <= 12))
    }
    if (t === 'boards') {
      nonempty(r.name)
      nonempty(r.region)
      assert(new URL(r.evidence).protocol === 'https:')
    } else if (t === 'resources') {
      assert(r.license === 'Link only', 'Only link references are allowed')
      assert(['textbooks', 'syllabus', 'papers', 'samples', 'guides', 'videos'].includes(r.kind))
      nonempty(r.publisher)
      nonempty(r.review)
      assert(r.languages.every((x) => typeof x === 'string'))
      assert(/^\d{4}-\d\d-\d\d$/.test(r.verified))
      if (r.published !== false) {
        if (r.board) assert(available('boards', r.board), 'Board absent or unpublished')
        if (r.exam) assert(!r.board && available('exams', r.exam), 'Exam absent or mixed with board')
      }
    } else {
      assert(/^[a-z0-9-]+$/.test(r.id))
      if (t === 'lessons') {
        assert(Number.isInteger(r.grade) && r.grade >= 1 && r.grade <= 12)
        const key = [r.board, r.grade, r.subject, r.language, r.title].join('/').toLowerCase()
        assert(!titles.has(key), 'Duplicate chapter')
        titles.add(key)
        if (r.published !== false) {
          const reference = available('resources', r.source)
          assert(reference && reference.board === r.board, 'Check source and board alignment')
          if (r.board) assert(available('boards', r.board))
        }
        for (const k of [
          'objective',
          'body',
          'example',
          'task',
          'solution',
          'language',
          'subject',
          'review',
        ])
          nonempty(r[k])
        assert(r.formula.length < 800)
        katex.renderToString(r.formula, {
          throwOnError: true,
          trust: false,
          strict: 'error',
          maxExpand: 100,
          maxSize: 10,
        })
      } else {
        assert(Number.isInteger(r.minutes) && r.minutes > 0 && r.minutes < 360)
        nonempty(r.guide)
        if (r.published !== false)
          assert(
            r.refs.every((id) => available('lessons', id)),
            'Exam depends on missing lesson',
          )
      }
      assert(r.questions.length > 0)
      for (const q of r.questions) {
        nonempty(q.text)
        nonempty(q.explanation)
        if (t === 'exams') nonempty(q.topic)
        assert(
          q.choices.length === 4 &&
            new Set(q.choices).size === 4 &&
            Number.isInteger(q.answer) &&
            q.answer >= 0 &&
            q.answer < 4,
          'Invalid question',
        )
        q.choices.forEach(nonempty)
      }
    }
  }
}
const contents = input('data/chapters.json')
function validateAll() {
  for (const t of types) validate(t, catalog[t])
  for (const [id, entries] of Object.entries(contents)) {
    const textbook = catalog.resources.find((r) => r.id === id)
    assert(textbook?.kind === 'textbooks', 'Missing book ' + id)
    assert(Array.isArray(entries) && entries.length > 0 && entries.length <= 250)
    const titles = new Set()
    for (const entry of entries) {
      const { no, title } = entry
      nonempty(no)
      nonempty(title)
      assert(Object.keys(entry).length === 2 && no.length <= 20 && title.length <= 300)
      assert(!titles.has(no + ' ' + title), 'Duplicate unit in ' + id)
      titles.add(no + ' ' + title)
    }
    for (const l of catalog.lessons.filter((l) => l.source === id && l.published !== false))
      assert(
        entries.some((u) => u.title === l.title) &&
          textbook.grades.includes(l.grade) &&
          textbook.languages.includes(l.language) &&
          textbook.subject === l.subject,
        'Lesson does not match textbook ' + l.id,
      )
  }
  for (const row of [...catalog.lessons, ...catalog.exams])
    assert(
      new Set(row.questions.map((q) => q.text.trim().toLowerCase())).size === row.questions.length,
      'Duplicate question in ' + row.id,
    )
}
function privateStorage() {
  fs.mkdirSync(privateDir, { recursive: true, mode: 0o700 })
  const s = fs.lstatSync(privateDir)
  assert(
    s.isDirectory() && s.uid === userInfo().uid && (s.mode & 0o077) === 0,
    'Use a private staff directory (0700)',
  )
}
function log(action, records) {
  fs.appendFileSync(
    privateDir + '/audit.ndjson',
    JSON.stringify({ date, actor: userInfo().username, action, records }) + '\n',
  )
}
function backup() {
  privateStorage()
  const dest = privateDir + '/catalog-' + Date.now() + '.json'
  fs.writeFileSync(
    dest,
    JSON.stringify({ ...catalog, chapters: contents, checks: input('data/checks.json') }, null, 2),
    { flag: 'wx' },
  )
  console.log('Backup', dest)
}
function commit(t, next, ids) {
  privateStorage()
  const old = catalog[t]
  catalog[t] = next
  validateAll()
  catalog[t] = old
  backup()
  const tmp = 'data/' + t + '.json.next'
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2) + '\n', { flag: 'wx' })
  fs.renameSync(tmp, 'data/' + t + '.json')
  log(cmd + ' ' + t, ids)
  console.log('Saved', ids.length, 'records. Rebuild to release.')
}
if (cmd === 'validate') {
  validateAll()
  console.log(
    'Validated',
    types.map((t) => [t, catalog[t].length]),
  )
} else if (cmd === 'contents') {
  assert(catalog.resources.some((r) => r.id === table && r.kind === 'textbooks'))
  const incoming = input(arg)
  const before = contents[table]
  contents[table] = incoming
  validateAll()
  const next = JSON.stringify(contents, null, 2) + '\n'
  if (before) contents[table] = before
  else delete contents[table]
  backup()
  fs.writeFileSync('data/chapters.json.next', next, { flag: 'wx' })
  fs.renameSync('data/chapters.json.next', 'data/chapters.json')
  log('contents', [table])
  console.log('Saved contents. Rebuild to release.')
} else if (cmd === 'backup') {
  backup()
  log('backup', [])
} else if (cmd === 'check-links') {
  validateAll()
  process.exitCode = spawnSync('python3', ['scripts/verify.py'], { stdio: 'inherit' }).status ?? 1
} else if (cmd === 'history' || cmd === 'reports') {
  privateStorage()
  const f = privateDir + (cmd === 'history' ? '/audit.ndjson' : '/reports.ndjson')
  console.log(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : 'No entries.')
} else if (cmd === 'receive') {
  const entry = input(table)
  assert(['correction', 'feedback'].includes(entry.type))
  assert(typeof entry.note === 'string' && entry.note.trim() && entry.note.length <= 1800)
  assert(!entry.lesson || available('lessons', entry.lesson))
  privateStorage()
  fs.appendFileSync(
    privateDir + '/reports.ndjson',
    JSON.stringify({ date, type: entry.type, note: entry.note, lesson: entry.lesson || '' }) + '\n',
  )
  log('report received', [entry.lesson || 'general'])
} else if (cmd === 'list' || cmd === 'show') {
  assert(types.includes(table))
  if (cmd === 'list')
    console.table(
      catalog[table].map((r) => ({ id: r.id, title: r.title || r.name, live: r.published !== false })),
    )
  else {
    const r = catalog[table].find((r) => r.id === arg)
    assert(r, 'Unknown ID')
    console.log(JSON.stringify(r, null, 2))
  }
} else if (cmd === 'import' || cmd === 'update') {
  assert(types.includes(table))
  const payload = input(arg),
    rows = Array.isArray(payload) ? payload : [payload]
  assert(rows.length && rows.length < 2000)
  validate(table, rows)
  const current = new Map(catalog[table].map((x) => [x.id, x]))
  for (const row of rows) {
    if (cmd === 'import') {
      assert(!current.has(row.id), 'Use update for an existing record')
      row.published = false
    } else {
      assert(current.has(row.id))
      row.published = current.get(row.id).published ?? true
      if (row.url && current.get(row.id).url !== row.url) row.published = false
    }
    current.set(row.id, row)
  }
  commit(
    table,
    [...current.values()],
    rows.map((r) => r.id),
  )
} else if (cmd === 'publish' || cmd === 'unpublish') {
  assert(types.includes(table) && catalog[table].some((r) => r.id === arg))
  const rows = catalog[table].map((r) => (r.id === arg ? { ...r, published: cmd === 'publish' } : r))
  if (cmd === 'publish' && table === 'resources') {
    const r = rows.find((x) => x.id === arg)
    assert(
      input('data/checks.json')[r.url]?.status === 'Reachable',
      'Run check-links and verify source before publishing',
    )
  }
  commit(table, rows, [arg])
} else {
  console.log(
    'Commands: validate | list TABLE | show TABLE ID | import TABLE FILE.json | update TABLE FILE.json | publish TABLE ID | unpublish TABLE ID | check-links | receive REPORT.json | reports | history | backup',
  )
}
