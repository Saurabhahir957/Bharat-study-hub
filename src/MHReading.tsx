import { useState, useEffect } from 'react'
import { Copy, Printer } from 'lucide-react'
import type { Exercise, Note, Paper } from './mhTypes'
import { useLocal } from './ui'
import MHQuiz, { type Extra } from './MHQuiz'
import { Diagram } from './MHArt'
import { loadUnit } from './mhLoad'
function CopyText({ value }: { value: string }) {
  const [msg, set] = useState('Copy')
  return (
    <>
      <button
        className="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set('Copied')
          } catch {
            set('Select text below')
          }
        }}
      >
        <Copy size={15} />
        {msg}
      </button>
      {msg.startsWith('Select') && (
        <textarea aria-label="Text to copy" readOnly onFocus={(e) => e.target.select()} value={value} />
      )}
    </>
  )
}
function Print() {
  return (
    <button className="outline" onClick={() => window.print()}>
      <Printer size={16} />
      Print / PDF
    </button>
  )
}
function Box({ kind, title, text }: { kind: string; title: string; text: string }) {
  return (
    <div className={'mhbox ' + kind}>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  )
}
export function Papers({ papers }: { papers: Paper[] }) {
  const [id, set] = useState(papers[0]?.id)
  const paper = papers.find((p) => p.id === id) ?? papers[0]
  const [key, show] = useState(false)
  if (!paper) return <p>No independent papers for this edition yet.</p>
  return (
    <article className="mhread">
      <div className="mhbar">
        <label>
          Choose a paper
          <select
            value={paper.id}
            onChange={(e) => {
              set(e.target.value)
              show(false)
            }}
          >
            {papers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <Print />
      </div>
      <h3>{paper.title}</h3>
      <p>
        Independent practice · {paper.level} · {paper.minutes} min ·{' '}
        {paper.questions.reduce((sum, q) => sum + q.marks, 0)} marks
      </p>
      <p>Contents entries {paper.chapters.join(', ')}. Suggested timing and marks are our own.</p>
      {paper.questions.map((q, i) => (
        <div key={i} className="mhquestion">
          <b>{i + 1}. </b>
          {q.prompt} <strong> [{q.marks}]</strong>
        </div>
      ))}
      <button className="btn" aria-expanded={key} onClick={() => show(!key)}>
        {key ? 'Hide' : 'Show'} marking key
      </button>
      {key && (
        <section>
          <h3>Answers and marking</h3>
          {paper.questions.map((q, i) => (
            <Box key={i} kind="good" title={String(i + 1) + '. ' + q.answer} text={q.rubric} />
          ))}
        </section>
      )}
      <p className="muted">
        Print with the key open to include the answers.{' '}
        <a
          className="inline-link"
          target="_blank"
          rel="noreferrer"
          href="https://www.maa.ac.in/index.php?tcf=squestion_suchanapatra"
        >
          MSCERT assessment resources ↗
        </a>
      </p>
    </article>
  )
}
export function Reading({
  note,
  mode,
  items,
  extra,
}: {
  extra?: Extra
  note?: Note
  mode: string
  items: Exercise[]
}) {
  const [size, resize] = useLocal('mh-size', 18)
  const [open, set] = useState(false)
  if (mode === 'Quiz' && note) return <MHQuiz note={note} more={extra} />
  if (mode === 'Solutions' && !items.length) return <p>Answers for this chapter are pending.</p>
  if (mode === 'Solutions')
    return (
      <article className="mhread">
        <div className="mhbar">
          <button className="outline" onClick={() => set(!open)}>
            {open ? 'Collapse' : 'Expand'} all
          </button>
          <Print />
        </div>
        <p>
          Selected exercises · Open answers before printing. Use the page link for the original question.
        </p>
        {items.map((x, i) => (
          <details key={String(open) + i} open={open} className="mhsolution">
            <summary>
              {x.exercise} · Q {x.question}
              <span>{x.prompt}</span>
            </summary>
            <ol>
              {x.steps.map((s, j) => (
                <li key={j}>{s}</li>
              ))}
            </ol>
            <Box kind="good" title="Answer" text={x.answer} />
            <div className="mhbar">
              <CopyText value={[x.prompt, ...x.steps, x.answer].join('\n')} />
              <a href={x.source} target="_blank" rel="noreferrer" className="inline-link">
                Textbook page ↗
              </a>
            </div>
          </details>
        ))}
      </article>
    )
  if (!note)
    return (
      <p>Original notes are pending for this chapter. Use the publisher PDF to read the textbook.</p>
    )
  return (
    <article className="mhread" style={{ fontSize: size }}>
      <div className="mhbar">
        <button
          className="outline"
          disabled={size <= 16}
          aria-label="A− Smaller text"
          onClick={() => resize(size - 2)}
        >
          A−
        </button>
        <button
          className="outline"
          disabled={size >= 26}
          aria-label="A+ Larger text"
          onClick={() => resize(size + 2)}
        >
          A+
        </button>
        <CopyText
          value={[
            note.objective,
            note.concept,
            note.definition,
            note.rule,
            note.example,
            note.tip,
            note.mistake,
            note.recap,
          ].join('\n\n')}
        />
        <Print />
      </div>
      {note.book === 'mh8-english' && (
        <p className="muted">
          Independent English skills practice for this title. Examples are original.
        </p>
      )}
      <h3>{note.objective}</h3>
      <p>{note.concept}</p>
      <Box kind="concept" title="Key concept" text={note.definition} />
      <Box
        kind="formula"
        title={note.book === 'mh8-math' ? 'Rule & formula' : 'Remember'}
        text={note.rule}
      />
      <Diagram book={note.book} chapter={note.chapter} />
      <h3>Worked example</h3>
      <p>{note.example}</p>
      <Box kind="tip" title="Exam tip" text={note.tip} />
      <Box kind="mistake" title="Common mistake" text={note.mistake} />
      <h3>Quick revision</h3>
      <p>{note.recap}</p>
    </article>
  )
}
export default function Study({ book, chapter, mode }: { book: string; chapter: number; mode: string }) {
  const [unit, set] = useState<Awaited<ReturnType<typeof loadUnit>>>()
  const [failed, warn] = useState(false)
  useEffect(() => {
    let active = true
    loadUnit(book, chapter, mode)
      .then((data) => {
        if (active) set(data)
      })
      .catch(() => {
        if (active) warn(true)
      })
    return () => {
      active = false
    }
  }, [book, chapter, mode])
  if (failed) return <p role="alert">Unable to load this section. Check your connection and reload.</p>
  if (!unit) return <p role="status">Loading {mode.toLowerCase()}…</p>
  return mode === 'Papers' ? <Papers papers={unit.papers} /> : <Reading {...unit} mode={mode} />
}
