import { useEffect, useMemo, useState } from 'react'
import { useLocal } from './ui'
import './mhQuiz.css'
import './chapterTest.css'

type Question = {
  question: string
  options: string[]
  correct: number
  why: string
  difficulty?: string
}
type Props = { chapterId: string; questions: Question[] }
type Run = {
  ids: number[]
  answers: number[]
  position: number
  deadline: number
  submitted: boolean
  seconds: number
  version: string
}

function draw(ids: number[], count: number) {
  const pool = ids.slice()
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}
function valid(run: Run | null, version: string, size: number): run is Run {
  return (
    !!run &&
    run.version === version &&
    Array.isArray(run.ids) &&
    run.ids.length > 0 &&
    run.ids.length <= size &&
    new Set(run.ids).size === run.ids.length &&
    run.ids.every((i) => Number.isInteger(i) && i >= 0 && i < size) &&
    Array.isArray(run.answers) &&
    run.answers.length === run.ids.length &&
    run.answers.every((a) => Number.isInteger(a) && a >= -1 && a < 4) &&
    Number.isInteger(run.position) &&
    run.position >= 0 &&
    run.position < run.ids.length &&
    Number.isSafeInteger(run.deadline) &&
    run.deadline >= 0 &&
    [0, 30, 60, 120].includes(run.seconds) &&
    typeof run.submitted === 'boolean'
  )
}
// Only use saved indices for the same ordered edition of the bank.
function revision(bank: Question[]) {
  const content = JSON.stringify(bank)
  let v = 0
  for (let i = 0; i < content.length; i++) v = (Math.imul(v, 31) + content.charCodeAt(i)) | 0
  return content.length + '-' + v
}
export default function ChapterTest(props: Props) {
  return <Session key={props.chapterId} {...props} />
}

function Session({ chapterId, questions }: Props) {
  const bank = useMemo(() => {
    const unique = new Map<string, Question>()
    for (const q of questions) {
      const key = q.question.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase()
      if (
        key &&
        !unique.has(key) &&
        q.options.length === 4 &&
        q.options.every((o) => o.trim()) &&
        new Set(q.options).size === 4 &&
        Number.isInteger(q.correct) &&
        q.correct >= 0 &&
        q.correct < 4 &&
        q.why.trim()
      )
        unique.set(key, q)
    }
    return [...unique.values()]
  }, [questions])
  const version = useMemo(() => revision(bank), [bank])
  const [saved, persist] = useLocal<Run | null>('chapter-test-v1-' + chapterId, null)
  const run = valid(saved, version, bank.length) ? saved : null
  const [now, setNow] = useState(Date.now)
  const [level, setLevel] = useState('Mixed')
  const [count, setCount] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const deadline = run && !run.submitted ? run.deadline : 0
  useEffect(() => {
    if (!deadline) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline])
  const expired = !!deadline && now >= deadline
  useEffect(() => {
    if (expired && run) persist({ ...run, submitted: true })
  }, [expired, run, persist])
  function start(ids: number[], duration: number) {
    const time = Date.now()
    setNow(time)
    persist({
      version,
      ids,
      answers: ids.map(() => -1),
      position: 0,
      seconds: duration,
      deadline: duration ? time + duration * ids.length * 1000 : 0,
      submitted: false,
    })
  }
  if (!bank.length) return <p>Four-option questions are pending for this selection.</p>
  if (!run) {
    const ids = bank.flatMap((q, i) =>
      level === 'Mixed' || q.difficulty?.toLowerCase() === level.toLowerCase() ? [i] : [],
    )
    return (
      <section className="mhq chapterTest" aria-label="Quiz settings">
        <h3>Set up your quiz</h3>
        <p>Each question is worth one point. Skipped questions score zero.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            start(draw(ids, count && count <= ids.length ? count : ids.length), seconds)
          }}
        >
          <label>
            Difficulty
            <select
              value={level}
              onChange={(e) => {
                setLevel(e.target.value)
                setCount(0)
              }}
            >
              {['Mixed', 'Easy', 'Medium', 'Hard'].map((l) => (
                <option
                  key={l}
                  disabled={
                    l !== 'Mixed' && !bank.some((q) => q.difficulty?.toLowerCase() === l.toLowerCase())
                  }
                >
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Number of questions
            <select value={count} onChange={(e) => setCount(+e.target.value)}>
              <option value={0}>All available questions ({ids.length})</option>
              {[10, 20, 30, 50]
                .filter((n) => n <= ids.length)
                .map((n) => (
                  <option key={n} value={n}>
                    {n} questions
                  </option>
                ))}
            </select>
          </label>
          <label>
            Timer
            <select value={seconds} onChange={(e) => setSeconds(+e.target.value)}>
              <option value={0}>No timer</option>
              {[30, 60, 120].map((t) => (
                <option key={t} value={t}>
                  {t} seconds × question count
                </option>
              ))}
            </select>
          </label>
          <button className="btn" disabled={!ids.length}>
            Start quiz
          </button>
        </form>
        {seconds > 0 && (
          <p>Shared time for the whole quiz. The clock continues after you leave or reload.</p>
        )}
      </section>
    )
  }
  const { position, ids, answers } = run
  const total = ids.length
  const answered = answers.filter((a) => a >= 0).length
  const wrong = ids.filter((id, i) => answers[i] >= 0 && answers[i] !== bank[id].correct)
  const correct = answered - wrong.length
  if (run.submitted || expired)
    return (
      <section className="mhq chapterTest" aria-label="Quiz results">
        <h3 role="status">
          Score {correct}/{total} · {Math.round((100 * correct) / total)}%
        </h3>
        <p>
          {correct} correct · {wrong.length} incorrect · {total - answered} skipped
        </p>
        <div className="mhqChoices">
          <button className="btn" onClick={() => start(draw(ids, total), run.seconds)}>
            Retry quiz
          </button>
          {!!wrong.length && (
            <button onClick={() => start(draw(wrong, wrong.length), run.seconds)}>
              Practice incorrect answers
            </button>
          )}
          <button onClick={() => persist(null)}>New quiz</button>
        </div>
        <h3>Answer review</h3>
        {ids.map((id, i) => {
          const q = bank[id]
          return (
            <article key={id}>
              <strong>
                {i + 1}. {q.question}
              </strong>
              {answers[i] !== q.correct && (
                <p className="mhqWrong">
                  {answers[i] < 0 ? 'Skipped' : 'Your answer · ' + q.options[answers[i]]}
                </p>
              )}
              <p className="mhqRight">
                <strong>Correct answer · {q.options[q.correct]}</strong>
                <br />
                {q.why}
              </p>
            </article>
          )
        })}
      </section>
    )
  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  const q = bank[ids[position]]
  function change(update: Partial<Run>) {
    if (!run) return
    persist(deadline && Date.now() >= deadline ? { ...run, submitted: true } : { ...run, ...update })
  }
  const nextBlank = answers.findIndex((a, i) => i !== position && a < 0)
  return (
    <section className="mhq chapterTest" aria-label="Quiz in progress">
      <h3 aria-live="polite">
        Question {position + 1} of {total}
      </h3>
      <span>
        {answered} answered · {total - answered} remaining
      </span>
      {!!deadline && (
        <strong role="timer">
          {' '}
          · Time left {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </strong>
      )}
      <progress aria-label="Questions answered" max={total} value={answered} />
      <fieldset key={position}>
        <legend>{q.question}</legend>
        {q.options.map((o, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={answers[position] === i}
            onClick={() => change({ answers: answers.map((a, j) => (j === position ? i : a)) })}
          >
            {String.fromCharCode(65 + i)}. {o}
          </button>
        ))}
      </fieldset>
      <div className="mhqChoices">
        <button disabled={!position} onClick={() => change({ position: position - 1 })}>
          Previous
        </button>
        <button
          disabled={position === total - 1 && nextBlank < 0 && answers[position] < 0}
          onClick={() =>
            change({
              answers: answers.map((a, j) => (j === position ? -1 : a)),
              position: position < total - 1 ? position + 1 : nextBlank >= 0 ? nextBlank : position,
            })
          }
        >
          Skip
        </button>
        <button disabled={position === total - 1} onClick={() => change({ position: position + 1 })}>
          Next
        </button>
        <button className="btn" onClick={() => change({ submitted: true })}>
          Submit quiz
        </button>
      </div>
    </section>
  )
}
