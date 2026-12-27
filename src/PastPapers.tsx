import { useState } from 'react'
import { chapters } from './catalog'
import records from '../data/verifiedPyqs.json'

type PastQuestion = {
  chapterId: string
  year: number
  month: string
  subjectCode: string
  medium: string
  set: string
  question: string
  marks: number
  type: string
  prompt: string
  steps: string[]
  answer: string
  source: string
  page: number
  verification: 'verified'
}
const archive: PastQuestion[] = records

export default function PastPapers({ book, chapter }: { book: string; chapter: number }) {
  return <Archive key={book + ':' + chapter} book={book} chapter={chapter} />
}
function Archive({ book, chapter }: { book: string; chapter: number }) {
  const [selected, setSelected] = useState(chapter)
  const [filters, setFilters] = useState({ year: '', marks: '', type: '' })
  const units = chapters[book] ?? []
  const chapterIds = units.map((_, i) => book + ':' + (i + 1))
  const scoped = archive.filter(
    (r) =>
      r.verification === 'verified' &&
      chapterIds.includes(r.chapterId) &&
      (!selected || r.chapterId === chapterIds[selected - 1]) &&
      /^https:\/\/(www\.)?(mahahsscboard\.in|maa\.ac\.in)\//i.test(r.source),
  )
  const fields = { year: 'Examination year', marks: 'Marks', type: 'Question type' }
  const keys = Object.keys(fields) as (keyof typeof fields)[]
  const matches = scoped.filter((r) => keys.every((k) => !filters[k] || String(r[k]) === filters[k]))
  return (
    <section aria-label="Previous year questions">
      <div className="mhcontrols">
        {!chapter && units.length > 0 && (
          <label style={{ maxWidth: '100%' }}>
            Chapter
            <select
              style={{ minWidth: 0 }}
              value={selected}
              onChange={(e) => {
                setSelected(Number(e.target.value))
                setFilters({ year: '', marks: '', type: '' })
              }}
            >
              <option value={0}>All chapters</option>
              {units.map((u, i) => (
                <option key={chapterIds[i]} value={i + 1}>
                  {u.no} · {u.title}
                </option>
              ))}
            </select>
          </label>
        )}
        {keys.map((k) => (
          <label key={k} style={{ maxWidth: '100%' }}>
            {fields[k]}
            <select
              style={{ minWidth: 0 }}
              value={filters[k]}
              disabled={!scoped.length}
              onChange={(e) => setFilters({ ...filters, [k]: e.target.value })}
            >
              <option value="">All</option>
              {[...new Set(scoped.map((r) => String(r[k])))]
                .sort((a, b) =>
                  k === 'year' ? Number(b) - Number(a) : a.localeCompare(b, 'en', { numeric: true }),
                )
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          </label>
        ))}
        {keys.some((k) => filters[k]) && (
          <button
            type="button"
            className="outline"
            onClick={() => setFilters({ year: '', marks: '', type: '' })}
          >
            Clear filters
          </button>
        )}
      </div>
      <p role="status">
        {!scoped.length
          ? 'No verified past exam questions are available for this selection. Practice papers and question banks are listed separately.'
          : !matches.length
            ? 'No questions match these filters.'
            : matches.length + ' matching questions'}
      </p>
      {matches.map((q) => (
        <article key={[q.source, q.page, q.question].join(':')} className="mhread">
          <h3>
            {q.month} {q.year} · Q{q.question} · {q.marks} marks
          </h3>
          <p>
            {units[chapterIds.indexOf(q.chapterId)].title} · {q.subjectCode} · {q.medium} · Set {q.set} ·{' '}
            {q.type}
          </p>
          <p>Paraphrased question · {q.prompt}</p>
          <details className="mhsolution">
            <summary>Independent worked solution</summary>
            <ol>
              {q.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <div className="mhbox good">
              <strong>Final answer</strong>
              <p>{q.answer}</p>
            </div>
          </details>
          <a className="inline-link" href={q.source} target="_blank" rel="noreferrer">
            Official exam paper · Page {q.page} ↗
          </a>
        </article>
      ))}
    </section>
  )
}
