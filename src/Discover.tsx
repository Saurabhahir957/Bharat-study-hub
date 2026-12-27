import { tr } from './i18n'
import { useEffect, useState } from 'react'
import {
  BookOpen,
  GraduationCap,
  Calculator,
  Compass,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  School,
} from 'lucide-react'
import {
  chapters,
  marking,
  markingText,
  boards,
  exams,
  sources,
  schoolResults,
  results,
  grades,
  languages,
  native,
  search,
  pages,
  libraries,
  stages,
  query,
  boardPath,
  status,
  uniq,
  isLab,
  lessons,
  type Result,
} from './catalog'
import { useLocal, SearchBox, Section, ResultRow, Empty, Tiles, useParams } from './ui'
import { MathLine } from './MathLine'
export function Rows({ rows, q, suffix }: { rows: Result[]; q?: string; suffix?: string }) {
  const [limit, more] = useState(24)
  return rows.length ? (
    <div className="rows">
      {rows.slice(0, limit).map((r) => {
        const units = chapters[r.resource?.id || '']
        const aligned = units && lessons.filter((l) => l.source === r.resource?.id)
        return (
          <div key={r.href}>
            <ResultRow r={r} q={q} suffix={r.lesson ? suffix : ''} />
            {units && (
              <details
                className="units"
                open={
                  r.resource?.id === 'ref-38' ||
                  (!!q && units.some((u) => u.title.toLowerCase().includes(q.toLowerCase())))
                }
              >
                <summary>
                  {units.length} contents entries {r.stream && ' · ' + r.stream}
                </summary>
                <p className="muted">
                  The publisher link opens the reference for this edition.{' '}
                  {aligned.length > 0 && 'Linked titles open independent notes.'}
                </p>
                {units.map(({ title, no }, i) => {
                  const lesson = aligned.find((l) => l.title === title)
                  return (
                    <div className="unit" key={i}>
                      <b>{no}</b>
                      {r.board === 'MSBSHSE' && r.grades.length === 1 ? (
                        <a
                          className="inline-link"
                          href={
                            '/class/' +
                            r.grades[0] +
                            '?board=MSBSHSE&book=' +
                            r.resource?.id +
                            '&chapter=' +
                            (i + 1)
                          }
                        >
                          {title} →
                        </a>
                      ) : lesson ? (
                        <a className="inline-link" href={'/learn/' + lesson.id}>
                          {title} →
                        </a>
                      ) : (
                        title
                      )}
                    </div>
                  )
                })}
              </details>
            )}
          </div>
        )
      })}
      {rows.length > limit && (
        <button className="outline" onClick={() => more(limit + 24)}>
          {tr('Show more')} · {rows.length - limit}
        </button>
      )}
    </div>
  ) : (
    <Empty>
      {tr('No verified matches yet. Try a different filter or')}{' '}
      <a href="/library">{tr('browse all materials')}</a>.
    </Empty>
  )
}
export function Select({
  title,
  value,
  values,
  onChange,
}: {
  title: string
  value: string
  values: string[]
  onChange: (x: string) => void
}) {
  return (
    <label className="field">
      {tr(title)}
      <select aria-label={tr(title)} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{tr('All')}</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {title === 'Resource type'
              ? tr(pages[v])
              : title === 'Exam'
                ? exams.find((e) => e.id === v)?.title
                : v}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Directory() {
  const [filter, set] = useState(''),
    [region, choose] = useState('')
  const filtered = boards.filter(
    (b) =>
      (!region || b.region === region) &&
      [b.name, b.id, b.region].join(' ').toLowerCase().includes(filter.toLowerCase()),
  )
  return (
    <>
      <p>
        Find a national, state or open-school board. Directory entries include historical listings. Check
        the board’s latest notices for current recognition and sessions.
      </p>
      <div className="filters">
        <label className="field grow">
          {tr('Find a board')}
          <input
            type="search"
            placeholder={tr('Name, abbreviation or state')}
            maxLength={75}
            value={filter}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <Select
          title="Region"
          values={uniq(boards.map((b) => b.region))}
          value={region}
          onChange={choose}
        />
      </div>
      <div className="boardgrid">
        {filtered.map((b) => (
          <a href={boardPath(b.id)} key={b.id}>
            <School />
            <span>
              <strong>
                {b.id} · {b.region}
              </strong>
              <small>{b.name}</small>
            </span>
            <ChevronRight size={18} />
          </a>
        ))}
      </div>
      {!filtered.length && <Empty>{tr('No matches. Clear the region or search by state.')}</Empty>}
    </>
  )
}
export function LanguagesPage() {
  return (
    <>
      <p>{tr('Choose your study medium separately. Subjects vary by publisher.')}</p>
      <div className="boardgrid">
        {languages.map((l, i) => (
          <a href={query('/search', { language: l })} key={l}>
            <span>
              <strong>{native[i]}</strong>
              <small>
                {l} · {schoolResults.filter((r) => r.languages.includes(l)).length || 'No verified'}{' '}
                listings
              </small>
            </span>
            <ArrowRight size={18} />
          </a>
        ))}
      </div>
    </>
  )
}
export function ClassList({ values, board }: { values: number[]; board?: string }) {
  return (
    <div className="chips">
      {values.map((g) => (
        <a key={g} href={query('/class/' + g, { board })}>
          {tr('Class')} {g}
          <ChevronRight size={16} />
        </a>
      ))}
    </div>
  )
}
export function Classes() {
  let stage = useParams().get('stage')
  return (
    <>
      {stages
        .filter((s) => !stages.some((t) => t.id === stage) || s.id === stage)
        .map((s) => (
          <Section key={s.id} title={tr(s.title)}>
            <ClassList values={grades.filter((g) => g >= s.from && g <= s.to)} />
          </Section>
        ))}
      {stage && (
        <a className="inline-link" href="/classes">
          All classes <ArrowRight />
        </a>
      )}
    </>
  )
}
function Shelf({ matches, maha }: { matches: Result[]; maha: boolean }) {
  const [grade, select] = useState(''),
    [medium, setMedium] = useState(''),
    [subject, setSubject] = useState(''),
    [year, setYear] = useState(''),
    [term, find] = useState(''),
    [stream, setStream] = useState(''),
    [kind, setKind] = useState('')
  const grades = [9, 10, 11, 12]
  const rows = matches.filter(
    (r) =>
      (!grade || r.grades.includes(+grade)) &&
      (!year || r.year === year) &&
      (!medium || r.languages.includes(medium)) &&
      (!stream || r.stream.split(' / ').includes(stream)) &&
      (!kind || kind === r.kind),
  )
  const subjects = uniq(rows.map((r) => r.subject))
  const show = search(
    term,
    rows.filter((r) => !subject || r.subject === subject),
  )
  return (
    <>
      <div className="shelf">
        <div className="section-head">
          <h2>{maha ? 'Maharashtra · SSC & HSC' : tr('Board resources')}</h2>
          <button
            className="inline-link"
            onClick={() => {
              select('')
              setMedium('')
              setSubject('')
              setYear('')
              find('')
              setStream('')
              setKind('')
            }}
          >
            {tr('Clear filters')}
          </button>
        </div>
        {maha && (
          <p>
            Explore Balbharati textbooks and original lessons. Confirm the edition and subject
            combination with your school.
          </p>
        )}
        {maha && (
          <div className="maha-cards">
            {grades.map((g, i) => {
              const Icon = [BookOpen, Calculator, Compass, GraduationCap][i]
              const editions = matches.filter(
                (r) => r.resource && chapters[r.resource.id] && r.grades.includes(g),
              )
              return (
                <button
                  key={g}
                  aria-pressed={grade === String(g)}
                  onClick={() => {
                    select(grade === String(g) ? '' : String(g))
                    setSubject('')
                    setStream('')
                    setMedium('')
                  }}
                >
                  <Icon size={24} />
                  <b>
                    {tr('Class')} {g}
                    {g === 10 ? ' · SSC' : g === 12 ? ' · HSC' : ''}
                  </b>
                  <small>
                    {editions.length} books ·{' '}
                    {editions.reduce((a, b) => a + chapters[b.resource!.id].length, 0)} units
                  </small>
                </button>
              )
            })}
          </div>
        )}
        <div className="filters">
          {!maha && (
            <Select
              title="Class"
              values={Array.from(new Set(matches.flatMap((r) => r.grades)))
                .sort((a, b) => a - b)
                .map(String)}
              value={grade}
              onChange={(x) => {
                select(x)
                setSubject('')
              }}
            />
          )}
          <label className="field grow">
            {tr('Find a chapter or paper')}
            <input type="search" maxLength={90} value={term} onChange={(e) => find(e.target.value)} />
          </label>
          {[
            [year, setYear, 'Year', uniq(matches.map((r) => r.year))],
            [kind, setKind, 'Resource type', uniq(matches.map((r) => r.kind))],
            [medium, setMedium, 'Medium', uniq(matches.flatMap((r) => r.languages))],
            [stream, setStream, 'Stream', uniq(matches.flatMap((r) => r.stream.split(' / ')))],
            [subject, setSubject, 'Subject', subjects],
          ].map(
            ([value, change, title, values]) =>
              (values as string[]).length > 0 && (
                <Select
                  key={String(title)}
                  title={String(title)}
                  values={values as string[]}
                  value={String(value)}
                  onChange={(v) => {
                    ;(change as (s: string) => void)(v)
                    if (title !== 'Subject') setSubject('')
                  }}
                />
              ),
          )}
        </div>
        <b aria-live="polite">
          {show.length} {tr('results')}
        </b>
        {maha && (
          <a className="inline-link block mt-3" href="/textbooks?board=MSBSHSE">
            All Maharashtra textbooks · Classes 1–12 →
          </a>
        )}
      </div>
      <Rows rows={show} q={term} />
    </>
  )
}
export function BoardPage({ b }: { b: (typeof boards)[number] }) {
  const matches = schoolResults.filter((r) => r.board === b.id)
  const available = [...new Set([...b.grades, ...matches.flatMap((r) => r.grades)])].sort(
    (a, b) => a - b,
  )
  return (
    <>
      <p>{b.name}</p>
      <div className="actions flex-wrap">
        {['Reachable', 'Redirect'].includes(status(b.url)) ? (
          <a className="btn" href={b.url} rel="noreferrer" target="_blank">
            {tr('Official website')} <ArrowUpRight size={17} />
          </a>
        ) : (
          <span>{tr('Website availability pending')}</span>
        )}
        <a href={b.evidence} className="inline-link" target="_blank" rel="noreferrer">
          {tr('Directory source')} <ArrowUpRight size={17} />
        </a>
      </div>
      <small className="muted">
        Directory reviewed {b.reviewed} · Session and eligibility checks pending.
      </small>

      {b.id === 'MSBSHSE' && (
        <Section title="Maharashtra study rooms">
          <div className="flex flex-wrap gap-2">
            {grades.map((g) => (
              <a
                key={g}
                className={String(g) === '8' ? 'btn' : 'outline'}
                href={'/class/' + g + '?board=MSBSHSE'}
              >
                Standard {g}
              </a>
            ))}
          </div>
        </Section>
      )}
      {b.id !== 'MSBSHSE' && available.length > 0 && (
        <Section title="Select your class">
          <ClassList values={available} board={b.id} />
        </Section>
      )}
      {matches.length >= 8 && <Shelf matches={matches} maha={b.id === 'MSBSHSE'} />}
      {matches.length < 8 && (
        <Section title="Board resources">
          {matches.length ? (
            <Rows rows={matches} />
          ) : (
            <Empty>
              Course links for this board are awaiting verification.{' '}
              <a href="/classes">Browse independent lessons by class</a>.
            </Empty>
          )}
        </Section>
      )}
    </>
  )
}
export function MathsBook() {
  const [done] = useLocal<string[]>('done', [])
  const [recent] = useLocal<string[]>('recent', [])
  const book = schoolResults.find((r) => r.resource?.id === 'ref-38')
  const chaptersInOrder = (chapters['ref-38'] || []).flatMap(({ title, no }) => {
    const l = lessons.find((l) => l.source === 'ref-38' && l.title === title)
    return l ? [{ ...l, no }] : []
  })
  const count = chaptersInOrder.filter((l) => done.includes(l.id)).length
  const active =
    recent
      .map((id) => chaptersInOrder.find((l) => l.id === id))
      .find((l) => l && !done.includes(l.id)) || chaptersInOrder.find((l) => !done.includes(l.id))
  return (
    <>
      <div className="panel study-edition">
        <div>
          <b>English · 2026–27 reprint</b>
          <p>
            Follow the NCERT contents in order or choose a chapter to revise. These independent notes
            cover selected concepts. Educator review is pending.
          </p>
          <progress
            aria-label={tr('Lessons completed')}
            value={count}
            max={Math.max(chaptersInOrder.length, 1)}
          />
          <small>
            {count} / {chaptersInOrder.length} {tr('Lessons completed')}
          </small>
        </div>
        <div className="chips">
          {active && (
            <a className="btn" href={'/learn/' + active.id}>
              {tr('Continue learning')} <ArrowRight size={17} />
            </a>
          )}
          <a href="/practicepapers?grade=10&subject=Mathematics&year=2026-27&source=ref-38">
            {tr('Practice papers')}
          </a>
        </div>
      </div>
      <Section title="Chapter list">
        {chaptersInOrder.map((l) => (
          <a key={l.id} href={'/learn/' + l.id} className="row">
            <span className="ico">{l.no}</span>
            <span className="grow">
              <strong>{l.title}</strong>
              <small>{l.objective}</small>
            </span>
            {done.includes(l.id) && <b>{tr('Completed')}</b>}
            <ChevronRight size={18} />
          </a>
        ))}
      </Section>
      <Section title="Source">
        {book && <ResultRow r={book} />}
        <a className="inline-link" href="/class/10?subject=Mathematics">
          Explore all Class 10 maths resources →
        </a>
      </Section>
    </>
  )
}
export function Materials({ kind, grade }: { kind: string; grade?: number }) {
  const params = useParams()
  const [filters, change] = useState<Record<string, string>>({})
  useEffect(() => change(Object.fromEntries(params)), [params])
  const set = (key: string, v: string) => {
    let f = { ...filters, [key]: v }
    if (key === 'board' || key === 'stream') {
      delete f.subject
      if (key === 'board') delete f.stream
    }
    change(f)
    history.replaceState({}, '', query(location.pathname, f))
  }
  const q = (filters.q || '').slice(0, 100),
    mode = kind === 'search',
    special = [
      'revision',
      'formulas',
      'worksheets',
      'diagrams',
      'important',
      'practicepapers',
      'practicals',
    ].includes(kind)
  let base = mode
    ? results
    : schoolResults.filter((r) =>
        grade
          ? r.grades.includes(grade) && !r.exam
          : special
            ? r.lesson &&
              (kind !== 'diagrams' || isLab(r.lesson)) &&
              (kind !== 'practicals' ||
                ['electricity', 'light', 'metals', 'acids'].includes(r.lesson.id))
            : kind === 'library' || r.kind === kind,
      )
  let filtered = search(q, base).filter(
    (r) =>
      (!filters.source || filters.source === r.lesson?.source) &&
      (!filters.language || r.languages.includes(filters.language)) &&
      (!filters.grade || r.grades.includes(+filters.grade)) &&
      ['board', 'year', 'subject', 'stream', 'kind', 'exam'].every(
        (k) =>
          !filters[k] ||
          (k === 'stream'
            ? r.stream.split(' / ').includes(filters[k])
            : r[k as keyof Result] === filters[k]),
      ),
  )
  const options = (key: keyof Result) =>
    uniq(
      base
        .filter(
          (r) =>
            key !== 'subject' ||
            ((!filters.board || filters.board === r.board) &&
              (!filters.stream || r.stream.split(' / ').includes(filters.stream))),
        )
        .flatMap((r) => (key === 'stream' ? r.stream.split(' / ') : [String(r[key])])),
    )
  function select(key: string, label: string, values: string[]) {
    return (
      (values.length > 0 || filters[key]) && (
        <Select
          key={key}
          title={label}
          values={values}
          value={filters[key] || ''}
          onChange={(v) => set(key, v)}
        />
      )
    )
  }
  const subjectList = options('subject')
  const related =
    grade && filters.board && filtered.length === 0 && !q
      ? schoolResults.filter(
          (r) =>
            !r.board &&
            !r.exam &&
            r.grades.includes(grade) &&
            (!filters.language || r.languages.includes(filters.language)) &&
            (!filters.subject || r.subject === filters.subject),
        )
      : []
  const boardIds = grade
    ? boards
        .filter((b) => b.grades.includes(grade) || base.some((r) => r.board === b.id))
        .map((b) => b.id)
    : options('board')
  return (
    <>
      {(kind === 'textbooks' ||
        (grade === 10 && !filters.board && filters.subject === 'Mathematics')) && (
        <a className="inline-link" href="/ncert-class-10-maths">
          NCERT Class 10 Mathematics · Chapter list →
        </a>
      )}
      {filters.source === 'ref-38' && (
        <a className="inline-link" href="/ncert-class-10-maths">
          NCERT Class 10 Mathematics · Chapter list →
        </a>
      )}
      {kind === 'library' && <Tiles items={libraries} />}
      {(mode || grade || kind === 'formulas' || kind === 'library') && (
        <SearchBox value={q} onSearch={(v) => set('q', v)} />
      )}
      {kind === 'practicepapers' && (
        <p>
          Original mini papers by chapter. Select your class and subject to print just those sections.
        </p>
      )}
      <div className="filters">
        {select('board', 'Board', boardIds)}
        {!grade && select('grade', 'Class', grades.map(String))}
        {select('language', 'Medium', languages)}
        {(!grade || grade > 10) &&
          select('stream', 'Stream', uniq([...options('stream'), ...(grade ? ['Vocational'] : [])]))}
        {!grade && select('subject', 'Subject', subjectList)}
        {(mode || grade || kind === 'library') && select('kind', 'Resource type', options('kind'))}
        {select('year', 'Year', options('year'))}
        {mode && select('exam', 'Exam', options('exam'))}
        <button
          className="inline-link"
          onClick={() => {
            change({})
            history.replaceState({}, '', location.pathname)
          }}
        >
          {tr('Clear filters')}
        </button>
      </div>
      {grade && subjectList.length > 25 && select('subject', 'Subject', subjectList)}
      {grade && subjectList.length > 0 && (
        <div className="chips">
          {[
            '',
            ...(subjectList.length > 25
              ? subjectList.filter((v) => lessons.some((l) => l.grade === grade && l.subject === v))
              : subjectList),
          ].map((v) => (
            <button
              key={v}
              aria-pressed={v === (filters.subject || '')}
              onClick={() => set('subject', v)}
            >
              {v || tr('All subjects')}
            </button>
          ))}
        </div>
      )}
      {grade && filters.board && (
        <p className="muted">
          Showing only resources tagged for {filters.board}.{' '}
          <button className="inline-link" onClick={() => set('board', '')}>
            Include independent materials
          </button>
        </p>
      )}
      <p role="status" className="muted">
        {filtered.length} {filtered.length === 1 ? tr('result') : tr('results')}{' '}
        {q ? 'for “' + q + '”' : ''}
      </p>
      {grade && filtered.some((r) => r.lesson) && (
        <div className="study-links">
          {['formulas', 'worksheets', 'practicepapers', 'revision'].map((k) => (
            <a className="inline-link" key={k} href={query('/' + k, { ...filters, kind: '', grade })}>
              {tr(libraries[k])}
            </a>
          ))}
        </div>
      )}
      {kind === 'practicals' && (
        <p>
          Use these observation guides for school lab revision. Follow your teacher’s safety instructions
          in the lab.
        </p>
      )}
      {special && filtered.length > 0 && kind !== 'diagrams' && kind !== 'practicals' ? (
        <div className="sheets">
          <button className="btn print-hide" onClick={() => print()}>
            {tr('Print or save PDF')}
          </button>
          {filtered.map(
            ({ lesson: l }) =>
              l && (
                <section key={l.id}>
                  <a href={'/learn/' + l.id}>
                    {tr('Class')} {l.grade} · {l.title}
                  </a>
                  {kind === 'practicepapers' ? (
                    <>
                      <b className="block mt-3">Section A · Choose one answer for each question</b>
                      {l.questions.map((q, i) => (
                        <div key={q.text}>
                          <p>
                            {i + 1}. {q.text}
                          </p>
                          {q.choices.map((c, j) => (
                            <div key={c}>
                              {'ABCD'[j]}. {c}
                            </div>
                          ))}
                        </div>
                      ))}
                      <b className="block mt-3">Section B · Explain your reasoning</b>
                      <p>{l.task}</p>
                      <details>
                        <summary>Check your paper</summary>
                        {l.questions.map((q) => (
                          <p key={q.text}>
                            {q.choices[q.answer]} · {q.explanation}
                          </p>
                        ))}
                        <p>{l.solution}</p>
                      </details>
                    </>
                  ) : kind === 'important' ? (
                    <>
                      <p>{l.task}</p>
                      <details>
                        <summary>{tr('Show solution')}</summary>
                        <p>{l.solution}</p>
                      </details>
                    </>
                  ) : kind === 'worksheets' ? (
                    <>
                      <p>{l.task}</p>
                      <ol>
                        {l.questions.map((q) => (
                          <li key={q.text}>
                            {q.text} — {q.choices.join(' / ')}
                          </li>
                        ))}
                      </ol>
                      <details>
                        <summary>{tr('Answer key')}</summary>
                        {l.solution} {l.questions.map((q) => q.choices[q.answer]).join(', ')}
                      </details>
                    </>
                  ) : (
                    <>
                      {kind === 'revision' && <p>{l.body.replaceAll('**', '')}</p>}
                      <MathLine tex={l.formula} />
                    </>
                  )}
                </section>
              ),
          )}
        </div>
      ) : (
        <Rows rows={filtered} q={q} suffix={kind === 'diagrams' ? '#diagram' : ''} />
      )}
      {related.length > 0 && (
        <Section title="General study resources">
          <p>
            These are independent resources for Class {grade}. Alignment with {filters.board} has not
            been verified.
          </p>
          <Rows rows={related} />
        </Section>
      )}
    </>
  )
}
export function Exams() {
  return (
    <div className="boardgrid">
      {exams.map((e) => (
        <a key={e.id} href={'/exams/' + e.id}>
          <span>
            <strong>{e.title}</strong>
            <small>{e.track}</small>
          </span>
          <ArrowRight />
        </a>
      ))}
    </div>
  )
}
export function ExamPage({ exam: e }: { exam: (typeof exams)[number] }) {
  return (
    <>
      <p>{e.track} · Independent preparation</p>
      <div className="panel">
        <div className="exam-badge">
          {e.title} · {e.minutes} min
        </div>
        <h2>{tr('Preparation guide')}</h2>
        <p>{e.guide}</p>
        <p>
          {e.questions.length} {tr('original questions')} · {markingText(e.id)}. {marking[e.id]?.[2]}{' '}
          Check the official notice for full rules.
        </p>
        <div className="actions flex-wrap">
          <a className="btn" href={'/mock?exam=' + e.id}>
            {tr('Timed mock')} · {e.minutes} min
          </a>
          <a href={'/practice?exam=' + e.id} className="outline">
            {tr('Practice questions')}
          </a>
        </div>
      </div>
      <Section title="Official resources">
        <Rows rows={schoolResults.filter((r) => r.exam === e.id)} />
      </Section>
      <Section title="Formula review">
        {lessons
          .filter((l) => e.refs.includes(l.id))
          .map((l) => (
            <div key={l.id} className="panel">
              <b>{l.title}</b>
              <MathLine tex={l.formula} />
            </div>
          ))}
      </Section>
    </>
  )
}
