import { useState, useEffect } from 'react'
import { Clock, Trash2, ArrowRight } from 'lucide-react'
import {
  questionBank,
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
    title: 'Class ' + l.grade + ' · ' + l.title,
    id: l.id,
    questions: chapterQuestions(l),
  })),
]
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
    choose(params.get('lesson') || params.get('exam') || 'mixed')
  }, [params])
  function begin(qs: Question[], retry = false) {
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
    const a = {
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
        <h2>{timed ? 'Start a timed mock' : 'Choose a practice set'}</h2>
        <label className="field">
          Question set
          <select value={set.id} onChange={(e) => choose(e.target.value)}>
            {practiceSets.map((s) => (
              <option value={s.id} key={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <p>
          {set.questions.length} original questions ·{' '}
          {timed ? minutes + ' min · Auto-submit when time runs out' : 'Untimed'} · 1 point each
        </p>
        <p className="muted">This is a short drill. Stay on this page until you submit.</p>
        <button className="btn" onClick={() => begin(set.questions)}>
          {timed ? 'Start mock test' : 'Start practice'}
        </button>
        {history[0]?.wrong.length > 0 && (
          <button
            className="outline ml-2"
            onClick={() => {
              choose(practiceSets.find((s) => s.title === history[0].title)?.id || id)
              begin(history[0].wrong, true)
            }}
          >
            Retry last mistakes
          </button>
        )}
      </div>
    )
  if (result)
    return (
      <>
        <div className="panel">
          <h2>
            Score · {result.score} / {result.total}
          </h2>
          <p>{result.title}</p>
          {Object.entries(result.topics).map(([k, [score, total]]) => (
            <p key={k}>
              {k} · {score}/{total}
            </p>
          ))}
          <div className="actions flex-wrap">
            {result.wrong.length > 0 && (
              <button className="btn" onClick={() => begin(result.wrong)}>
                Retry mistakes
              </button>
            )}
            <button className="outline" onClick={() => start([])}>
              Choose another set
            </button>
          </div>
        </div>
        {bank.map((q, i) => (
          <div key={i} className="panel">
            <strong>
              {i + 1}. {q.text}
            </strong>
            <p>Your answer · {q.choices[answers[i]] ?? 'Skipped'}</p>
            <b>Correct answer · {q.choices[q.answer]}</b>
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
          Question {index + 1} of {bank.length}
        </strong>
        {timed && (
          <span role="timer">
            <Clock size={17} />
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        )}
      </div>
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
          Previous
        </button>
        {index < bank.length - 1 ? (
          <button className="btn" onClick={() => go(index + 1)}>
            Next <ArrowRight size={17} />
          </button>
        ) : (
          <button className="btn" onClick={submit}>
            Submit answers
          </button>
        )}
      </div>
      <p className="muted">
        {answers.filter((x) => x !== undefined).length} answered · Skipped questions earn zero.
      </p>
    </div>
  )
}
export function Flashcards() {
  const params = useParams(),
    [id, set] = useState(''),
    [n, go] = useState(0),
    [back, flip] = useState(false)
  useEffect(() => set(params.get('lesson') || ''), [params])
  const list = lessons.some((l) => l.id === id)
    ? questionBank.filter((q) => q.topic === lessons.find((l) => l.id === id)?.title)
    : questionBank
  const q = list[n % list.length]
  return (
    <>
      <label className="field">
        Chapter
        <select
          value={id}
          onChange={(e) => {
            set(e.target.value)
            go(0)
            flip(false)
          }}
        >
          <option value="">All lessons</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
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
        <b>{back ? 'Show question' : 'Reveal answer'}</b>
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
            {d === 1 ? 'Next' : 'Previous'}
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
  const now = new Date(),
    today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((new Date(date + 'T00:00').getTime() - today.getTime()) / 86400000)
  return (
    <>
      <div className="panel">
        <h2>Exam countdown</h2>
        <label className="field">
          Exam date (optional)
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
          Study task
          <input
            required
            maxLength={100}
            placeholder="Revise light and reflection"
            value={task}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <label className="field">
          Date and time
          <input required type="datetime-local" value={time} onChange={(e) => when(e.target.value)} />
        </label>
        <button className="btn">Add task</button>
      </form>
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
          <p>Your study history stays in this browser.</p>
          <div className="stats">
            {[
              [completed.length, 'Lessons completed'],
              [bookmarks.length, 'Bookmarks'],
              [scores.length, 'Recent tests'],
            ].map(([v, t]) => (
              <div className="panel" key={t}>
                <strong>{v}</strong>
                {t}
              </div>
            ))}
          </div>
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
          <h2>Recent studies</h2>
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
                ? 'Completed'
                : (localStorage.getItem('bsh-read-' + r.lesson!.id) || '0') + '% read'}
            </small>
          </div>
        ))
      ) : (
        <Empty>
          {kind === 'bookmarks'
            ? 'Bookmark a lesson to find it here.'
            : kind === 'offline'
              ? 'No saved lessons yet.'
              : 'Lessons you open will appear here.'}{' '}
          <a href="/notes">Explore notes</a>
        </Empty>
      )}
    </>
  )
}
