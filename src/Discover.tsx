import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronRight, School } from 'lucide-react'
import {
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
import { SearchBox, Section, ResultRow, Empty, Tiles, useParams } from './ui'
import { MathLine } from './MathLine'
export function Rows({ rows, q, suffix }: { rows: Result[]; q?: string; suffix?: string }) {
  return rows.length ? (
    <div className="rows">
      {rows.map((r) => (
        <ResultRow key={r.href} r={r} q={q} suffix={r.lesson ? suffix : ''} />
      ))}
    </div>
  ) : (
    <Empty>
      No verified matches yet. Try a different filter or <a href="/library">browse all materials</a>.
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
      {title}
      <select aria-label={title} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {title === 'Resource type'
              ? pages[v]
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
          Find a board
          <input
            type="search"
            placeholder="Name, abbreviation or state"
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
      {!filtered.length && <Empty>No matches. Clear the region or search by state.</Empty>}
    </>
  )
}
export function LanguagesPage() {
  return (
    <>
      <p>
        Choose the language of your study materials. The menus stay in English. Publishers may offer
        different subjects for each medium.
      </p>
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
          Class {g}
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
          <Section key={s.id} title={s.title}>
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
export function BoardPage({ b }: { b: (typeof boards)[number] }) {
  const matches = schoolResults.filter((r) => r.board === b.id)
  const available = [...new Set([...b.grades, ...matches.flatMap((r) => r.grades)])].sort(
    (a, b) => a - b,
  )
  return (
    <>
      <p>
        {b.region} · {b.name}
      </p>
      <div className="actions flex-wrap">
        {['Reachable', 'Redirect'].includes(status(b.url)) ? (
          <a className="btn" href={b.url} rel="noreferrer" target="_blank">
            Official website <ArrowUpRight size={17} />
          </a>
        ) : (
          <span>Website availability pending</span>
        )}
        <a href={b.evidence} className="inline-link" target="_blank" rel="noreferrer">
          Directory source <ArrowUpRight size={17} />
        </a>
      </div>
      <p className="muted">
        Directory reviewed {b.reviewed}. Class links are study shortcuts. Full class, medium, stream and
        session verification is pending.
      </p>
      {available.length > 0 && (
        <Section title="Select your class">
          <ClassList values={available} board={b.id} />
        </Section>
      )}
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
      (!filters.language || r.languages.includes(filters.language)) &&
      (!filters.grade || r.grades.includes(+filters.grade)) &&
      ['board', 'year', 'subject', 'stream', 'kind', 'exam'].every(
        (k) => !filters[k] || r[k as keyof Result] === filters[k],
      ),
  )
  const options = (key: keyof Result) =>
    uniq(
      base
        .filter(
          (r) =>
            key !== 'subject' ||
            ((!filters.board || filters.board === r.board) &&
              (!filters.stream || filters.stream === r.stream)),
        )
        .map((r) => String(r[key])),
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
      {kind === 'library' && <Tiles items={libraries} />}
      {(mode || grade) && <SearchBox value={q} onSearch={(v) => set('q', v)} />}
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
        {!grade && select('year', 'Year', options('year'))}
        {mode && select('exam', 'Exam', options('exam'))}
        <button
          className="inline-link"
          onClick={() => {
            change({})
            history.replaceState({}, '', location.pathname)
          }}
        >
          Clear filters
        </button>
      </div>
      {grade && subjectList.length > 0 && (
        <div className="chips">
          {['', ...subjectList].map((v) => (
            <button
              key={v}
              aria-pressed={v === (filters.subject || '')}
              onClick={() => set('subject', v)}
            >
              {v || 'All subjects'}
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
        {filtered.length} {filtered.length === 1 ? 'result' : 'results'} {q ? 'for “' + q + '”' : ''}
      </p>
      {grade && filtered.some((r) => r.lesson) && (
        <div className="study-links">
          {['formulas', 'worksheets', 'practicepapers', 'revision'].map((k) => (
            <a className="inline-link" key={k} href={query('/' + k, { ...filters, kind: '', grade })}>
              {libraries[k]}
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
            Print or save PDF
          </button>
          {filtered.map(
            ({ lesson: l }) =>
              l && (
                <section key={l.id}>
                  <a href={'/learn/' + l.id}>
                    Class {l.grade} · {l.title}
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
                        <summary>Show solution</summary>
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
                        <summary>Answer key</summary>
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
        <h2>Preparation guide</h2>
        <p>{e.guide}</p>
        <p>
          These short original drills use one point per correct answer. Check the official notice for the
          full syllabus and marking rules.
        </p>
        <div className="actions flex-wrap">
          <a className="btn" href={'/mock?exam=' + e.id}>
            Timed mock · {e.minutes} min
          </a>
          <a href={'/practice?exam=' + e.id} className="outline">
            Practice questions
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
