const $ = (id) => document.getElementById(id)
let auth = '',
  rows = []
const act =
  (fn) =>
  async (...args) => {
    try {
      await fn(...args)
    } catch (e) {
      $('status').textContent = e.message
    }
  }
async function call(action, extra = {}) {
  const response = await fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + auth },
    body: JSON.stringify({ table: $('table').value, action, ...extra }),
  })
  if (!response.ok) throw Error(await response.text())
  return response.json()
}
function show() {
  const selected = rows.find((r) => r.id === $('record').value)
  $('json').value = selected ? JSON.stringify(selected.units || selected, null, 2) : ''
}
function filter() {
  const query = $('find').value.toLowerCase()
  $('record').replaceChildren(
    ...rows
      .filter((r) => [r.id, r.name, r.title, r.year].join(' ').toLowerCase().includes(query))
      .map(
        (r) =>
          new Option(
            [r.id, r.title || r.name || '', r.year, r.published === false ? 'draft' : ''].join(' '),
            r.id,
          ),
      ),
  )
  show()
}
async function refresh(id) {
  const r = await call('read')
  rows = Array.isArray(r) ? r : Object.entries(r).map(([id, units]) => ({ id, units }))
  $('find').value = ''
  filter()
  if (rows.some((r) => r.id === id)) {
    $('record').value = id
    show()
  }
  for (const op of ['import', 'publish', 'unpublish'])
    document.querySelector('[data-op="' + op + '"]').hidden = $('table').value === 'chapters'
}
async function stats() {
  const s = await call('stats')
  $('stats').textContent =
    s.counts.map(([t, n]) => n + ' ' + (t === 'chapters' ? 'book indexes' : t)).join(' · ') +
    ' · ' +
    s.reachable +
    ' reachable · ' +
    s.pending +
    ' unchecked'
  return s.issues
}
$('connect').onclick = act(async () => {
  auth = $('token').value.trim()
  $('token').value = ''
  $('desk').hidden = true
  await stats()
  await refresh()
  $('desk').hidden = false
  $('status').textContent = 'Local session unlocked. Changes require a rebuild.'
})
$('record').onchange = show
$('find').oninput = filter
$('table').onchange = act(() => refresh())
for (const button of document.querySelectorAll('[data-op]'))
  button.onclick = act(async () => {
    let action = button.dataset.op
    const id = $('record').value
    const edit = ['update', 'import', 'receive'].includes(action)
    if (action === 'update' && $('table').value === 'chapters') action = 'contents'
    if (
      ['update', 'contents', 'publish', 'unpublish'].includes(action) &&
      !confirm('Apply ' + action + ' to ' + id + '?')
    )
      return
    const body = edit ? JSON.parse($('json').value) : undefined
    if (action === 'update' && body.id !== id)
      throw Error('Select the matching record to update or import as a new draft.')
    const result = action === 'stats' ? await stats() : await call(action, { id, body })
    $('output').textContent = typeof result === 'string' ? result : JSON.stringify(result, null, 2)
    $('status').textContent = 'Finished ' + action
    if (edit || ['publish', 'unpublish'].includes(action)) {
      await refresh(id)
      await stats()
    }
  })
function csv(input) {
  const lines = []
  let row = [],
    cell = '',
    quote = false
  for (let i = 0; i < input.length; i++) {
    const c = input[i]
    if (c === '"') {
      if (quote && input[i + 1] === '"') {
        cell += '"'
        i++
      } else quote = !quote
    } else if (!quote && (c === ',' || c === '\n')) {
      row.push(cell)
      cell = ''
      if (c === '\n') {
        if (row.some(Boolean)) lines.push(row)
        row = []
      }
    } else if (c !== '\r') cell += c
  }
  if (quote) throw Error('Unclosed CSV field')
  if (cell || row.length) lines.push([...row, cell])
  const keys = lines.shift()
  if (!keys || new Set(keys).size !== keys.length) throw Error('Check CSV headers')
  return lines.map((r) => {
    if (r.length !== keys.length) throw Error('Check CSV column counts')
    return Object.fromEntries(
      keys.map((k, i) => [
        k,
        ['grades', 'languages', 'refs', 'questions', 'published', 'grade', 'minutes'].includes(k)
          ? JSON.parse(r[i])
          : r[i],
      ]),
    )
  })
}
$('bulk').onchange = act(async () => {
  const f = $('bulk').files[0]
  if (!f || f.size > 3900000) throw Error('Choose a file under 3.9 MB')
  const text = await f.text()
  $('json').value = JSON.stringify(f.name.endsWith('.csv') ? csv(text) : JSON.parse(text), null, 2)
  $('status').textContent = 'Loaded locally. Review before saving.'
})
$('send').onclick = act(async () => {
  const f = $('document').files[0]
  if (!f || f.size >= 3000000 || !f.name.toLowerCase().endsWith('.pdf'))
    throw Error('Choose a PDF under 3 MB')
  const url = await new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onerror = reject
    r.onload = () => resolve(r.result)
    r.readAsDataURL(f)
  })
  $('status').textContent = await call('upload', {
    license: $('license').value,
    body: url.split(',')[1],
  })
})
