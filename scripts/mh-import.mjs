import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = (name) => JSON.parse(fs.readFileSync('data/' + name + '.json', 'utf8'))
const resources = read('resources'),
  chapters = read('chapters')
const books = [...read('mh8books').map((b) => ({ ...b, grade: 8 })), ...read('mhOtherBooks')]
const ids = new Set(),
  links = new Set()
for (const { id, title, subject, grade, medium, url, units, evidence, verified } of books) {
  assert(!ids.has(id) && !links.has(url), id)
  ids.add(id)
  links.add(url)
  assert(/^https:\/\/e?books\.ebalbharati\.in\/pdfs\/\d+\.pdf$/i.test(url), url)
  assert(
    grade >= 1 && grade <= 12 && Number.isInteger(grade) && medium && subject && title && evidence,
    id,
  )
  const record = {
    id,
    title,
    kind: 'textbooks',
    board: 'MSBSHSE',
    grades: [grade],
    publisher: 'Balbharati',
    url,
    year: '',
    languages: [medium],
    subject,
    stream: '',
    exam: '',
    chapter: '',
    license: 'Link only',
    verified: verified ?? '2026-12-26',
    review: evidence,
    availability: 'See link audit',
  }
  const match = resources.find((r) => r.id === id || r.url === url)
  if (match) {
    assert.equal(match.id, id)
    assert.equal(match.url, url)
    Object.assign(match, record)
  } else resources.push(record)
  if (units.length) chapters[id] = units.map((title, i) => ({ no: String(i + 1), title: title.trim() }))
}
for (const [name, data] of Object.entries({ resources, chapters }))
  fs.writeFileSync('data/' + name + '.json', JSON.stringify(data, null, 2) + '\n')
console.log(books.length, 'publisher records merged')
