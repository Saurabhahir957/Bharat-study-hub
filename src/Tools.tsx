import { tr, locale } from './i18n'
import { useState, useEffect } from 'react'
import { Clock, Trash2, ArrowRight } from 'lucide-react'
import {
  questionBank,
  marking,
  markingText,
  uniq,
  chapterQuestions,
  lessons,
  exams,
  schoolResults,
  tools,
  type Question,
} from './catalog'
import { useParams, useLocal, Section, Empty, Tiles } from './ui'
import { useSaved } from './Reader'
import { Rows } from './Discover'
type Attempt = {
  points?: number
  title: string
  score: number
  total: number
  wrong: Question[]
  date: string
  topics: Record<string, number[]>
}
const practiceSets = [
  {
    title: 'Mixed school practice · English',
    id: 'mixed',
    questions: lessons
      .filter((l) => l.language === 'English')
      .flatMap(chapterQuestions)
      .filter((_, i) => i % 2 === 0),
  },
  ...exams,
  ...lessons.map((l) => ({
    title:
      'Class ' +
      l.grade +
      ' · ' +
      l.title +
      (l.source === 'ref-38' ? ' · NCERT' : l.board ? ' · ' + l.board : ''),
    id: l.id,
    questions: chapterQuestions(l),
  })),
]
function subject(topic: string) {
  if (['Mechanics', 'Waves', 'Electricity', 'Electrostatics', 'Optics'].includes(topic)) return 'Physics'
  if (
    [
      'Calculus',
      'Trigonometry',
      'Algebra',
      'Vectors',
      'Geometry',
      'Arithmetic',
      'Quantitative aptitude',
    ].includes(topic)
  )
    return 'Mathematics'
  if (['Physiology', 'Ecology', 'Botany', 'Genetics'].includes(topic)) return 'Biology'
  return topic
}
export function Quiz({ timed }: { timed: boolean }) {
  const params = useParams(),
    [history, record] = useLocal<Attempt[]>('results', [])
  const [id, choose] = useState('mixed'),
    [bank, start] = useState<Question[]>([]),
    [answers, save] = useState<number[]>([]),
    [result, finish] = useState<Attempt>(),
    [index, go] = useState(0),
    [end, limit] = useState(0),
    [left, tick] = useState(0)
  const set = practiceSets.find((s) => s.id === id) || practiceSets[0]
  const minutes = exams.find((e) => e.id === id)?.minutes || set.questions.length
  useEffect(() => {
    if (!bank.length) choose(params.get('lesson') || params.get('exam') || 'mixed')
  }, [params])
  const [flags, flag] = useState<number[]>([]),
    [filter, restrict] = useState('')
  const subjects = uniq(set.questions.map((q) => subject(q.topic)))
  const selection = set.questions.filter((q) => !filter || subject(q.topic) === filter)
  const duration = Math.max(1, Math.round((minutes * selection.length) / set.questions.length))
  const key = 'bsh-session-v2-' + (timed ? 'mock' : 'practice')
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return
      const a = JSON.parse(raw)
      const requested = new URLSearchParams(location.search)
      if ((requested.get('lesson') || requested.get('exam') || a.id) !== a.id) return
      const set = practiceSets.find((s) => s.id === a.id)
      if (!set || !Array.isArray(a.texts) || a.texts.length > set.questions.length) return
      const rows: Question[] = a.texts.map((t: string) => set.questions.find((q) => q.text === t))
      if (!rows[a.index] || rows.some((q) => !q) || !Array.isArray(a.flags) || !Array.isArray(a.answers))
        return
      if (timed && !Number.isFinite(a.end)) return
      choose(a.id)
      go(a.index)
      save(a.answers)
      flag(a.flags)
      start(rows)
      limit(a.end)
      tick(Math.max(0, Math.ceil((a.end - Date.now()) / 1000)))
    } catch {}
  }, [])
  useEffect(() => {
    if (!bank.length || result) return
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ id, index, answers, flags, end, texts: bank.map((q) => q.text) }),
      )
    } catch {
      window.dispatchEvent(new Event('storage-failed'))
    }
  }, [id, index, answers, flags, end, bank, result])
  function begin(qs: Question[], retry = false) {
    flag([])
    go(0)
    finish(undefined)
    save([])
    start(qs)
    let seconds =
      retry && timed
        ? qs.length * 60
        : timed
          ? Math.max(1, Math.round((minutes * qs.length) / set.questions.length)) * 60
          : 0
    limit(seconds ? Date.now() + seconds * 1000 : 0)
    tick(seconds)
  }
  function submit() {
    const wrong = bank.filter((q, i) => answers[i] !== q.answer),
      topics: Attempt['topics'] = {}
    bank.forEach((q, i) => {
      topics[q.topic] ??= [0, 0]
      topics[q.topic][1]++
      if (answers[i] === q.answer) topics[q.topic][0]++
    })
    const [plus, minus] = marking[id] || [1, 0]
    const points =
      (bank.length - wrong.length) * plus -
      bank.filter((q, i) => Number.isInteger(answers[i]) && answers[i] !== q.answer).length * minus
    try {
      localStorage.removeItem(key)
    } catch {}
    const a = {
      points: Math.round(points * 100) / 100,
      title: set.title,
      score: bank.length - wrong.length,
      total: bank.length,
      wrong,
      date: new Date().toISOString().slice(0, 10),
      topics,
    }
    finish(a)
    limit(0)
    record([a, ...history].slice(0, 30))
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!end) return
    function check() {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      tick(remaining)
      if (!remaining) submit()
    }
    const t = setInterval(check, 250)
    return () => clearInterval(t)
  }, [end, answers])
  if (!bank.length)
    return (
      <div className="panel">
        <h2>{timed ? tr('Start a timed mock') : tr('Choose a practice set')}</h2>
        <label className="field">
          {tr('Question set')}
          <select
            value={set.id}
            onChange={(e) => {
              choose(e.target.value)
              restrict('')
            }}
          >
            {practiceSets.map((s) => (
              <option value={s.id} key={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        {subjects.length > 1 && (
          <label className="field">
            {tr('Subject')}
            <select aria-label={tr('Subject')} value={filter} onChange={(e) => restrict(e.target.value)}>
              <option value="">{tr('All subjects')}</option>
              {subjects.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        )}
        <p>
          {selection.length} {tr('original questions')} ·{' '}
          {timed ? duration + ' min · ' + tr('Auto-submit when time runs out') : tr('Untimed')} ·{' '}
          {markingText(id)}
        </p>
        <p className="muted">
          {tr('Short practice set. Refreshing restores answers. The timer keeps running.')}
        </p>
        <button className="btn" onClick={() => begin(selection)}>
          {timed ? tr('Start mock test') : tr('Start practice')}
        </button>
        {history[0]?.wrong.length > 0 && (
          <button
            className="outline ml-2"
            onClick={() => {
              choose(practiceSets.find((s) => s.title === history[0].title)?.id || id)
              begin(history[0].wrong, true)
            }}
          >
            {tr('Retry last mistakes')}
          </button>
        )}
      </div>
    )
  if (result)
    return (
      <>
        <div className="panel">
          <h2>
            {tr('Score')} · {result.score} / {result.total}
          </h2>
          <p>
            {result.title} · {result.points} {tr('points')}
          </p>
          <p>{markingText(id)}</p>
          {Object.entries(result.topics).map(([k, [score, total]]) => (
            <p key={k}>
              {k} · {score}/{total}
            </p>
          ))}
          <div className="actions flex-wrap">
            {result.wrong.length > 0 && (
              <button className="btn" onClick={() => begin(result.wrong)}>
                {tr('Retry mistakes')}
              </button>
            )}
            <button className="outline" onClick={() => start([])}>
              {tr('Choose another set')}
            </button>
          </div>
        </div>
        {bank.map((q, i) => (
          <div key={i} className="panel">
            <strong>
              {i + 1}. {q.text}
            </strong>
            <p>
              {tr('Your answer')} · {q.choices[answers[i]] ?? tr('Skipped')}
            </p>
            <b>
              {tr('Correct answer')} · {q.choices[q.answer]}
            </b>
            <p>{q.explanation}</p>
          </div>
        ))}
      </>
    )
  const q = bank[index]
  return (
    <div className="panel quiz">
      <div className="section-head">
        <strong>
          {tr('Question')} {locale ? bank.length : index + 1} {tr('of')}{' '}
          {locale ? index + 1 : bank.length}
        </strong>
        {timed && (
          <span role="timer">
            <Clock size={17} />
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        )}
      </div>
      <progress
        max={bank.length}
        value={answers.filter(Number.isInteger).length}
        aria-label="Answered"
      />
      <h2>{q.text}</h2>
      {q.choices.map((v, i) => (
        <button
          key={v}
          className="choice"
          aria-pressed={answers[index] === i}
          onClick={() => {
            let a = answers.slice()
            a[index] = i
            save(a)
          }}
        >
          <b>{'ABCD'[i]}</b>
          {v}
        </button>
      ))}
      <div className="section-head">
        <button className="outline" disabled={!index} onClick={() => go(index - 1)}>
          {tr('Previous')}
        </button>
        {index < bank.length - 1 ? (
          <button className="btn" onClick={() => go(index + 1)}>
            {tr('Next')} <ArrowRight size={17} />
          </button>
        ) : (
          <button className="btn" onClick={submit}>
            {tr('Submit answers')}
          </button>
        )}
      </div>
      <p className="muted">
        {answers.filter(Number.isInteger).length} {tr('answered')} · {markingText(id)}
      </p>
      <div className="actions flex-wrap">
        <button
          className="inline-link"
          aria-pressed={flags.includes(index)}
          onClick={() =>
            flag(flags.includes(index) ? flags.filter((i) => i !== index) : [...flags, index])
          }
        >
          {flags.includes(index) ? tr('Remove flag') : tr('Flag for review')}
        </button>
        <button
          className="inline-link"
          onClick={() => {
            const a = answers.slice()
            delete a[index]
            save(a)
          }}
        >
          {tr('Clear answer')}
        </button>
        {index !== bank.length - 1 && (
          <button className="inline-link" onClick={submit}>
            {tr('Finish now')}
          </button>
        )}
      </div>
      <div className="question-nav">
        {bank.map((q, i) => (
          <button
            key={i}
            aria-current={index === i ? 'step' : undefined}
            aria-label={
              'Question ' +
              (i + 1) +
              (flags.includes(i) ? ' flagged' : '') +
              (Number.isInteger(answers[i]) ? ' answered' : '')
            }
            className={Number.isInteger(answers[i]) ? tr('answered') : ''}
            onClick={() => go(i)}
          >
            {i + 1}
            {flags.includes(i) ? ' ⚑' : ''}
          </button>
        ))}
      </div>
    </div>
  )
}
export function Flashcards() {
  const params = useParams(),
    [id, set] = useState(''),
    [n, go] = useState(0),
    [back, flip] = useState(false)
  useEffect(() => set(params.get('lesson') || ''), [params])
  const selected = lessons.find((l) => l.id === id)
  const list = selected ? chapterQuestions(selected) : questionBank
  const q = list[n % list.length]
  return (
    <>
      <label className="field">
        {tr('Chapter')}
        <select
          value={id}
          onChange={(e) => {
            set(e.target.value)
            go(0)
            flip(false)
          }}
        >
          <option value="">{tr('All lessons')}</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title} · {l.source === 'ref-38' ? 'NCERT' : l.board || l.subject} · {l.grade}
            </option>
          ))}
        </select>
      </label>
      <button className="flash panel" onClick={() => flip(!back)}>
        <small>
          {q.topic} · {n + 1} / {list.length}
        </small>
        <strong>{back ? q.choices[q.answer] : q.text}</strong>
        {back && <span>{q.explanation}</span>}
        <b>{back ? tr('Show question') : tr('Reveal answer')}</b>
      </button>
      <div className="section-head">
        {[-1, 1].map((d) => (
          <button
            key={d}
            className="outline"
            onClick={() => {
              go((n + d + list.length) % list.length)
              flip(false)
            }}
          >
            {d === 1 ? tr('Next') : tr('Previous')}
          </button>
        ))}
      </div>
    </>
  )
}
type Task = { id: string; task: string; time: string; done: boolean }
export function Planner() {
  const [tasks, save] = useLocal<Task[]>('plan', []),
    [date, set] = useLocal('date', '')
  const [task, edit] = useState(''),
    [time, when] = useState('')
  const [subjects, plan] = useState(''),
    [start, from] = useState('')
  const now = new Date(),
    today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((new Date(date + 'T00:00').getTime() - today.getTime()) / 86400000)
  return (
    <>
      <div className="panel">
        <h2>{tr('Exam countdown')}</h2>
        <label className="field">
          {tr('Exam date (optional)')}
          <input type="date" value={date} onChange={(e) => set(e.target.value)} />
        </label>
        {date && (
          <b>{days === 0 ? 'Exam today' : days > 0 ? days + ' days to go' : 'Exam date has passed'}</b>
        )}
      </div>
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault()
          if (!task.trim()) return
          save(
            [...tasks, { task: task.trim(), time, id: String(Date.now()), done: false }].sort((a, b) =>
              a.time.localeCompare(b.time),
            ),
          )
          edit('')
        }}
      >
        <label className="field grow">
          {tr('Study task')}
          <input
            required
            maxLength={100}
            placeholder="Revise light and reflection"
            value={task}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <label className="field">
          {tr('Date and time')}
          <input required type="datetime-local" value={time} onChange={(e) => when(e.target.value)} />
        </label>
        <button className="btn">{tr('Add task')}</button>
      </form>
      <details className="panel">
        <summary>{tr('Generate a weekly timetable')}</summary>
        <form
          className="filters"
          onSubmit={(e) => {
            e.preventDefault()
            const list = subjects
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean)
            if (!list.length || !start) return
            const next = Array.from({ length: 7 }, (_, i) => {
              const d = new Date(start)
              d.setDate(d.getDate() + i)
              const time = new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
              return { id: Date.now() + '-' + i, task: list[i % list.length], time, done: false }
            })
            save(
              [
                ...tasks,
                ...next.filter((t) => !tasks.some((x) => x.task === t.task && x.time === t.time)),
              ].sort((a, b) => a.time.localeCompare(b.time)),
            )
            plan('')
          }}
        >
          <label className="field grow">
            {tr('Subjects separated by commas')}
            <input required value={subjects} maxLength={100} onChange={(e) => plan(e.target.value)} />
          </label>
          <label className="field">
            {tr('First session')}
            <input required type="datetime-local" value={start} onChange={(e) => from(e.target.value)} />
          </label>
          <button className="btn">{tr('Plan 7 days')}</button>
        </form>
      </details>
      {tasks.map((t) => (
        <div className="row" key={t.id}>
          <label className="grow">
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => save(tasks.map((a) => (a.id === t.id ? { ...a, done: !a.done } : a)))}
            />{' '}
            {t.task}
            <small>{t.time.replace('T', ' ')}</small>
          </label>
          <button
            aria-label={'Delete ' + t.task}
            onClick={() => save(tasks.filter((a) => a.id !== t.id))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
    </>
  )
}
export function Personal({ kind }: { kind: string }) {
  const [recent] = useLocal<string[]>('recent', []),
    [bookmarks] = useLocal<string[]>('marks', []),
    [completed] = useLocal<string[]>('done', []),
    [scores] = useLocal<Attempt[]>('results', [])
  const { ids: offline, message } = useSaved()
  const ids = kind === 'bookmarks' ? bookmarks : kind === 'offline' ? offline : recent
  const rows = ids.flatMap((id) => schoolResults.filter((r) => r.lesson?.id === id))
  return (
    <>
      {kind === 'progress' && (
        <>
          <p>{tr('Your study history stays in this browser.')}</p>
          <div className="stats">
            {[
              [completed.length, 'Lessons completed'],
              [bookmarks.length, 'Bookmarks'],
              [scores.length, 'Recent tests'],
            ].map(([v, t]) => (
              <div className="panel" key={t}>
                <strong>{v}</strong>
                {tr(String(t))}
              </div>
            ))}
          </div>
          {rows[0] && (
            <div className="panel">
              <h2>{tr('Continue learning')}</h2>
              <Rows rows={rows.slice(0, 1)} />
              <progress
                aria-label={tr('Lessons completed')}
                value={completed.length}
                max={lessons.length}
              />
              <small>
                {completed.length} / {lessons.length} lessons
              </small>
            </div>
          )}
          {scores[0]?.wrong.length > 0 && (
            <div className="panel">
              <h2>{tr('Topics to revisit')}</h2>
              <p>{uniq(scores[0].wrong.map((q) => q.topic)).join(' · ')}</p>
              <a className="inline-link" href="/practice">
                Retry last mistakes →
              </a>
            </div>
          )}
          <Tiles items={Object.fromEntries(Object.entries(tools).filter(([k]) => k !== 'progress'))} />
          <Section title="Test history">
            {scores.length ? (
              scores.map((s, i) => (
                <div className="row" key={i}>
                  <span className="grow">
                    {s.title}
                    <small>{s.date}</small>
                  </span>
                  <b>
                    {s.score} / {s.total}
                  </b>
                </div>
              ))
            ) : (
              <a className="inline-link" href="/practice">
                Try a practice set <ArrowRight size={16} />
              </a>
            )}
          </Section>
          <h2>{tr('Recent studies')}</h2>
        </>
      )}
      {message && <p>{message}</p>}
      {kind === 'offline' && (
        <p>
          Use “Save offline” in a lesson to keep original notes on this device. Official websites require
          an internet connection.
        </p>
      )}
      {rows.length ? (
        rows.map((r) => (
          <div key={r.href}>
            <Rows rows={[r]} />
            <small>
              {completed.includes(r.lesson!.id)
                ? tr('Completed')
                : (localStorage.getItem('bsh-read-' + r.lesson!.id) || '0') + '% read'}
            </small>
          </div>
        ))
      ) : (
        <Empty>
          {kind === 'bookmarks'
            ? tr('Bookmark a lesson to find it here.')
            : kind === 'offline'
              ? tr('No saved lessons yet.')
              : tr('Lessons you open will appear here.')}{' '}
          <a href="/notes">{tr('Explore notes')}</a>
        </Empty>
      )}
    </>
  )
}
