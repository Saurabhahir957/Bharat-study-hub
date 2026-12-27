import { useState, useEffect, lazy, Suspense } from 'react'
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Search,
  ExternalLink,
  GraduationCap,
  Maximize2,
  Minimize2,
  LibraryBig,
} from 'lucide-react'
import { sources, chapters, lessons, grades, uniq } from './catalog'
import { useLocal } from './ui'
import { Cover } from './MHArt'
import { hasGuide, hasPapers, hasAnswers } from './mhLoad'
import './maharashtra.css'
const questionBanks: Record<string, string> = {
  'mh-1003000608':
    'https://www.maa.ac.in/prashnapedhi2023/10th/eng/10th_Maths_Part_I_ENG_QueBank_MSCERT.pdf',
  'mh-1003000609':
    'https://www.maa.ac.in/prashnapedhi2023/10th/eng/10th_Maths_Part_II_ENG_QueBank_MSCERT.pdf',
  'mh-1001000608':
    'https://www.maa.ac.in/prashnapedhi2023/10th/mar/10th_Maths_Part_I_MARATHI_QueBank_MSCERT.pdf',
  'mh-1001000609':
    'https://www.maa.ac.in/prashnapedhi2023/10th/mar/10th_Maths_Part_II_MARATHI_QueBank_MSCERT.pdf',
}
const Study = lazy(() => import('./MHReading'))
const room = (grade: number) => '/class/' + grade + '?board=MSBSHSE'
export default function Maharashtra({ grade }: { grade: number }) {
  const books = sources.filter(
    (r) =>
      r.board === 'MSBSHSE' && r.kind === 'textbooks' && r.grades.length === 1 && r.grades[0] === grade,
  )
  const params = new URLSearchParams(location.search)
  const initial = books.find((b) => b.id === params.get('book'))
  const media = uniq(books.flatMap((b) => b.languages))
  const [medium, choose] = useState(
    initial?.languages[0] || (media.includes('English') ? 'English' : media[0]),
  )
  const [shelf, setShelf] = useState(false)
  const [stream, filter] = useState('')
  const [query, search] = useState('')
  const [onlySaved, toggle] = useState(false)
  const [focused, focus] = useState(false)
  const [selection, select] = useState({
    id: initial?.id || '',
    n: Number(params.get('chapter')) || 0,
    mode: params.get('mode') || 'Notes',
  })
  const [saved, save] = useLocal<string[]>('mh-saved', [])
  const [done, complete] = useLocal<string[]>('mh-done', [])
  const [last, resume] = useLocal<string>('mh-last-' + grade, '')
  const book = books.find((b) => b.id === selection.id)
  const units = chapters[book?.id || ''] || []
  const n = units[selection.n - 1] ? selection.n : 0
  const companion = lessons.find((l) => l.source === book?.id && l.title === units[n - 1]?.title)
  const key = selection.id + ':' + n
  const guided = hasGuide(selection.id, n)
  const modes = guided
    ? [
        'Notes',
        ...(hasAnswers(selection.id, n) ? ['Solutions'] : []),
        'Quiz',
        ...(hasPapers(selection.id, n) ? ['Papers'] : []),
      ]
    : ['Textbook']
  const mode = modes.includes(selection.mode) ? selection.mode : modes[0]
  function open(id = '', n = 0, mode = 'Notes') {
    const next = books.find((b) => b.id === id)
    if (next) choose(next.languages[0])
    const updated = { id, n, mode }
    history.pushState(
      updated,
      '',
      room(grade) + (id ? '&book=' + id : '') + (n ? '&chapter=' + n + '&mode=' + mode : ''),
    )
    if (n) resume(id + ':' + n)
    setShelf(false)
    select(updated)
    search('')
    toggle(false)
    if (!n) focus(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    const back = () => location.reload()
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])
  const q = query.trim().toLowerCase()
  const visible = books.filter(
    (b) =>
      onlySaved || (b.languages.includes(medium) && (!stream || b.stream.split(' / ').includes(stream))),
  )
  const streams = uniq(books.flatMap((b) => b.stream.split(' / ')).filter(Boolean))
  const prior = books.find((b) => b.id === last.split(':')[0]),
    pos = Number(last.split(':')[1])
  const rows = (id: string) =>
    (chapters[id] || []).flatMap((u, i) => {
      const code = id + ':' + (i + 1)
      if (!u.title.toLowerCase().includes(q) || (onlySaved && !saved.includes(code))) return []
      const original = lessons.find((l) => l.source === id && l.title === u.title)
      const body = (
        <>
          <span className="mhnum">{u.no}</span>
          <span>
            {u.title}
            <small>
              {!book && books.find((b) => b.id === id)?.subject + ' · '}
              {hasGuide(id, i + 1)
                ? hasPapers(id, i + 1)
                  ? 'Notes · Quiz · Papers'
                  : 'Notes · Quiz'
                : original
                  ? 'Open lesson'
                  : 'Textbook only'}
            </small>
          </span>
          {done.includes(code) && <CheckCircle2 aria-label="Completed" size={18} />}
          {saved.includes(code) && <Bookmark size={16} aria-label="Saved" />}
          <ChevronRight size={17} />
        </>
      )
      return [
        original && !hasGuide(id, i + 1) ? (
          <a key={code} className="mhrow" href={'/learn/' + original.id}>
            {body}
          </a>
        ) : (
          <button key={code} className="mhrow" onClick={() => open(id, i + 1)}>
            {body}
          </button>
        ),
      ]
    })
  const found = book ? rows(book.id) : visible.flatMap((b) => rows(b.id))
  const fields = (
    <label className="mhsearch">
      <Search size={19} />
      <input
        type="search"
        aria-label="Search chapters"
        value={query}
        placeholder="Search chapters"
        onChange={(e) => search(e.target.value)}
      />
    </label>
  )
  const pdf = book && (
    <a href={book.url} className="btn" target="_blank" rel="noreferrer">
      <BookOpen size={17} />
      Open textbook PDF <ExternalLink size={15} />
    </a>
  )
  return (
    <div className={'mhroom' + (focused ? ' mhfocus' : '')}>
      <div className="mhhead">
        <a href="/boards/msbshse" className="mhstate">
          <GraduationCap size={21} /> Maharashtra State Board
        </a>
        <select
          aria-label="Change class"
          value={grade}
          onChange={(e) => location.assign(room(Number(e.target.value)))}
        >
          {grades.map((g) => (
            <option key={g} value={g}>
              Class {g}
            </option>
          ))}
        </select>
      </div>
      {!book ? (
        <>
          <div className="mhcontrols">
            {fields}
            <label>
              Medium
              <select
                disabled={onlySaved}
                value={medium}
                onChange={(e) => {
                  choose(e.target.value)
                  filter('')
                }}
              >
                {media.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            {!!streams.length && (
              <label>
                Stream
                <select disabled={onlySaved} value={stream} onChange={(e) => filter(e.target.value)}>
                  <option value="">All</option>
                  {streams.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            )}
            <button
              className="outline"
              aria-pressed={onlySaved}
              onClick={() => {
                toggle(!onlySaved)
                setShelf(false)
              }}
            >
              <Bookmark size={16} />
              {onlySaved ? 'All subjects' : 'Saved'}
            </button>
          </div>
          {prior && chapters[prior.id]?.[pos - 1] && !q && !onlySaved && (
            <button className="mhresume" onClick={() => open(prior.id, pos)}>
              Continue · {chapters[prior.id][pos - 1].title} <ArrowRight size={17} />
            </button>
          )}
          {shelf && !q ? (
            <>
              <div className="mhbar">
                <button className="inline-link" onClick={() => setShelf(false)}>
                  ← Subjects
                </button>
              </div>
              <h2>Textbooks · {medium}</h2>
              <div className="mhlist">
                {visible.map((b) => (
                  <a key={b.id} className="mhrow" href={b.url} target="_blank" rel="noreferrer">
                    <BookOpen size={18} />
                    <span>
                      {b.title}
                      <small>
                        Balbharati · Class {grade} · {medium} · PDF
                      </small>
                    </span>
                    <ExternalLink size={16} />
                  </a>
                ))}
              </div>
              {!visible.length && <p>No confirmed books for this selection.</p>}
            </>
          ) : (
            <>
              <h2>{onlySaved ? 'Saved chapters' : q ? 'Chapter results' : 'Choose a subject'}</h2>
              {q || onlySaved ? (
                found.length ? (
                  <div className="mhlist">{found}</div>
                ) : (
                  <p>
                    {onlySaved
                      ? 'No matching saved chapters in this class.'
                      : 'No indexed chapter found for these filters.'}
                  </p>
                )
              ) : visible.length ? (
                <div className="mhgrid">
                  {visible.map((b) => {
                    const count = chapters[b.id]?.length || 0
                    const learned = lessons.filter((l) => l.source === b.id).length
                    const guidedChapters = (chapters[b.id] || []).filter((_, i) =>
                      hasGuide(b.id, i + 1),
                    ).length
                    return (
                      <button className="mhcard" key={b.id} onClick={() => open(b.id)}>
                        <div className="mhportrait">
                          <Cover subject={b.subject} />
                        </div>
                        <strong>{grade > 8 ? b.title : b.subject}</strong>
                        <small>
                          {count
                            ? count + (b.id === 'mh8-english' ? (count === 1 ? ' lesson' : ' lessons') : (count === 1 ? ' chapter' : ' chapters'))
                            : 'Textbook PDF'}
                          {guidedChapters
                            ? guidedChapters === count
                              ? ' · Notes & quizzes'
                              : ' · ' + guidedChapters + ' with notes & quizzes'
                            : learned
                              ? ' · ' + learned + (learned === 1 ? ' lesson' : ' lessons')
                              : ''}
                        </small>
                        <span>
                          {count ? 'View chapters' : 'View textbook'} <ArrowRight size={16} />
                        </span>
                      </button>
                    )
                  })}
                  <button className="mhcard mhlibrary" onClick={() => setShelf(true)}>
                    <div className="mhportrait">
                      <LibraryBig strokeWidth={1.4} color="currentColor" size={90} />
                    </div>
                    <strong>Textbooks</strong>
                    <small>Balbharati · {medium}</small>
                    <span>
                      Browse PDFs <ArrowRight size={16} />
                    </span>
                  </button>
                </div>
              ) : (
                <p>
                  Textbooks for this selection are awaiting verification. Try another medium or visit
                  Balbharati.
                </p>
              )}
            </>
          )}
          <div className="mhfoot">
            <a href="https://books.ebalbharati.in/" target="_blank" rel="noreferrer">
              <LibraryBig size={18} /> Balbharati library ↗
            </a>
            <a href={'/class/' + grade + '?library=1'}>Browse all class resources →</a>
          </div>
        </>
      ) : (
        <>
          <div className="mhbar print-hide">
            <button className="inline-link" onClick={() => open()}>
              <ArrowLeft size={16} /> Subjects
            </button>
            {n > 0 && (
              <button className="inline-link" onClick={() => open(book.id)}>
                {book.subject} · Chapters
              </button>
            )}
            {pdf}
          </div>
          {!n ? (
            <>
              <h2>{book.title}</h2>
              <p>
                {medium} · {book.review}
              </p>
              {questionBanks[book.id] && (
                <p>
                  <a
                    className="inline-link"
                    href={questionBanks[book.id]}
                    target="_blank"
                    rel="noreferrer"
                  >
                    MSCERT 2023 · Practice question bank ↗
                  </a>{' '}
                  · {medium} PDF
                </p>
              )}
              {units.length > 0 ? (
                <>
                  {fields}
                  <div className="mhlist">{found.length ? found : <p>No chapters match.</p>}</div>
                </>
              ) : (
                <p>
                  Open the textbook above. Chapter titles and independent notes are awaiting
                  verification.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="mhbar">
                <b>
                  {book.subject} · {medium} · {n} / {units.length}
                </b>
                <button
                  className="outline"
                  aria-pressed={saved.includes(key)}
                  onClick={() =>
                    save(saved.includes(key) ? saved.filter((x) => x !== key) : [...saved, key])
                  }
                >
                  <Bookmark size={16} />
                  {saved.includes(key) ? 'Saved' : 'Save'}
                </button>
                <button className="outline" aria-pressed={focused} onClick={() => focus(!focused)}>
                  {focused ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  {focused ? 'Exit reading' : 'Reading mode'}
                </button>
              </div>
              <h2 dir="auto" lang={medium === 'Marathi' ? 'mr' : medium === 'Hindi' ? 'hi' : undefined}>
                {units[n - 1].title}
              </h2>
              {guided ? (
                <>
                  {companion && (
                    <a className="inline-link" href={'/learn/' + companion.id}>
                      Extra lesson and practice →
                    </a>
                  )}
                  <div className="mhtabs">
                    {modes.map((m) => (
                      <button key={m} aria-pressed={mode === m} onClick={() => open(book.id, n, m)}>
                        {m}
                      </button>
                    ))}
                  </div>
                  <Suspense fallback={<p role="status">Loading lesson…</p>}>
                    <Study key={key + mode} book={book.id} chapter={n} mode={mode} />
                  </Suspense>
                </>
              ) : (
                <p>
                  Read this entry in the linked Balbharati textbook. Independent notes, solutions and
                  quizzes for this edition are pending.
                </p>
              )}
              <div className="mhbar print-hide">
                <button className="outline" disabled={n === 1} onClick={() => open(book.id, n - 1)}>
                  Previous
                </button>
                <button
                  className="btn"
                  aria-pressed={done.includes(key)}
                  onClick={() =>
                    complete(done.includes(key) ? done.filter((x) => x !== key) : [...done, key])
                  }
                >
                  {done.includes(key) ? 'Completed ✓' : 'Mark complete'}
                </button>
                <button
                  className="outline"
                  disabled={n === units.length}
                  onClick={() => open(book.id, n + 1)}
                >
                  Next <ArrowRight size={15} />
                </button>
              </div>
              <p>
                {done.filter((x) => x.startsWith(book.id + ':')).length} of {units.length} completed ·{' '}
                {book.review}
              </p>
            </>
          )}
        </>
      )}
      <p className="muted">
        Original study materials await educator review. Textbook coverage is partial. Confirm your
        edition and current syllabus with your school.
      </p>
    </div>
  )
}
