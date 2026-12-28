import SolutionChart from './SolutionChart'
import Ovule from './Ovule'
import { useState, useEffect } from 'react'
import { Copy, Printer } from 'lucide-react'
import type { Exercise, Note, Paper } from './mhTypes'
import { useLocal } from './ui'
import MHQuiz, { isMarathi, type Extra } from './MHQuiz'
import { Diagram } from './MHArt'
import sets from '../data/sscSets.json'
import SSCVisual from './SSCVisual'
import { loadUnit, isSSC, type Unit } from './mhLoad'
function CopyText({ value, mr }: { value: string; mr: boolean }) {
  const [msg, set] = useState<'copy' | 'copied' | 'manual'>('copy')
  return (
    <>
      <button
        className="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set('copied')
          } catch {
            set('manual')
          }
        }}
      >
        <Copy size={15} />
        {msg === 'copied'
          ? mr
            ? 'प्रत घेतली'
            : 'Copied'
          : msg === 'manual'
            ? mr
              ? 'खालील मजकूर निवडा'
              : 'Select text below'
            : mr
              ? 'प्रत घ्या'
              : 'Copy'}
      </button>
      {msg === 'manual' && (
        <textarea
          aria-label={mr ? 'प्रत घ्यायचा मजकूर' : 'Text to copy'}
          readOnly
          onFocus={(e) => e.target.select()}
          value={value}
        />
      )}
    </>
  )
}
function Print({ mr }: { mr: boolean }) {
  return (
    <button className="outline" onClick={() => window.print()}>
      <Printer size={16} />
      {mr ? 'छापा / PDF' : 'Print / PDF'}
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
  const mr = isMarathi(paper?.book)
  if (!paper) return <p>No independent papers for this edition yet.</p>
  return (
    <article className="mhread" lang={mr ? 'mr' : 'en'}>
      <div className="mhbar">
        <label>
          {mr ? 'प्रश्नपत्रिका निवडा' : 'Choose a paper'}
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
        <Print mr={mr} />
      </div>
      <h3>{paper.title}</h3>
      <p>
        {mr ? 'स्वतंत्र सराव' : 'Independent practice'} · {paper.level} · {paper.minutes}{' '}
        {mr ? 'मिनिटे' : 'min'} · {paper.questions.reduce((sum, q) => sum + q.marks, 0)}{' '}
        {mr ? 'गुण' : 'marks'}
      </p>
      <p>
        {mr
          ? `प्रकरणे ${paper.chapters.join(', ')}. वेळ व गुणांचा आराखडा आम्ही सरावासाठी सुचवला आहे.`
          : `Contents entries ${paper.chapters.join(', ')}. Suggested timing and marks are our own.`}
      </p>
      {paper.questions.map((q, i) => (
        <div key={i} className="mhquestion">
          <b>{i + 1}. </b>
          {q.prompt} <strong> [{q.marks}]</strong>
        </div>
      ))}
      <button className="btn" aria-expanded={key} onClick={() => show(!key)}>
        {mr
          ? key
            ? 'उत्तरपत्रिका लपवा'
            : 'उत्तरपत्रिका दाखवा'
          : key
            ? 'Hide marking key'
            : 'Show marking key'}
      </button>
      {key && (
        <section>
          <h3>{mr ? 'उत्तरे व गुणदान' : 'Answers and marking'}</h3>
          {paper.questions.map((q, i) => (
            <Box key={i} kind="good" title={String(i + 1) + '. ' + q.answer} text={q.rubric} />
          ))}
        </section>
      )}
      <p className="muted">
        {mr
          ? 'उत्तरांसह छापण्यासाठी उत्तरपत्रिका उघडी ठेवा.'
          : 'Print with the key open to include the answers.'}{' '}
        <a
          className="inline-link"
          target="_blank"
          rel="noreferrer"
          href="https://www.maa.ac.in/index.php?tcf=squestion_suchanapatra"
        >
          {mr ? 'MSCERT मूल्यमापन साहित्य ↗' : 'MSCERT assessment resources ↗'}
        </a>
      </p>
    </article>
  )
}
export function Reading({
  note,
  mode,
  items,
  insight,
  extra,
}: {
  insight?: Unit['insight']
  extra?: Extra
  note?: Note
  mode: string
  items: Exercise[]
}) {
  const [size, resize] = useLocal('mh-size', 18)
  const [open, set] = useState(false)
  const [exercise, chooseExercise] = useState('')
  const choices = [...new Set(items.map((item) => item.exercise))]
  const [question, findQuestion] = useState('')
  const normalize = (s: string) =>
    s.normalize('NFKC').toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '')
  const order = sets
    .filter((s) => s.book === items[0]?.book && s.chapter === items[0]?.chapter)
    .map((s) => s.exercise)
  const numbers = new Intl.Collator('en', { numeric: true })
  if (order.length) choices.sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const shown = items.filter(
    (x) =>
      (!exercise || exercise === x.exercise) &&
      normalize(x.exercise + ' Q' + x.question + ' ' + x.prompt + ' ' + x.answer).includes(
        normalize(question),
      ),
  )
  if (order.length)
    shown.sort(
      (a, b) =>
        order.indexOf(a.exercise) - order.indexOf(b.exercise) || numbers.compare(a.question, b.question),
    )
  useEffect(() => {
    if (mode !== 'Solutions') return
    let collapsed: HTMLDetailsElement[] = []
    const before = () => {
      collapsed = Array.from(
        document.querySelectorAll<HTMLDetailsElement>('details[data-answer]:not([open])'),
      )
      for (const d of collapsed) d.open = true
    }
    const after = () => {
      for (const d of collapsed) d.open = false
      collapsed = []
    }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [mode])
  const mr = isMarathi(note?.book ?? items[0]?.book)
  if (mode === 'Quiz' && note) return <MHQuiz note={note} more={extra} />
  if (mode === 'Solutions' && !items.length) return <p>Answers for this chapter are pending.</p>
  if (mode === 'Solutions')
    return (
      <article className="mhread" lang={mr ? 'mr' : 'en'}>
        <div className="mhbar">
          {choices.length > 1 && (
            <label>
              Exercise set
              <select
                aria-label="Exercise set"
                value={exercise}
                onChange={(e) => chooseExercise(e.target.value)}
              >
                <option value="">All exercises ({items.length})</option>
                {choices.map((choice) => (
                  <option value={choice} key={choice}>
                    {choice} ({items.filter((item) => item.exercise === choice).length})
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="mhsearch">
            <input
              type="search"
              aria-label={mr ? 'प्रश्न शोधा' : 'Search questions'}
              placeholder={mr ? 'प्रश्न शोधा' : 'Search questions or answers'}
              value={question}
              onChange={(e) => findQuestion(e.target.value)}
            />
          </label>
          <button className="outline" disabled={!shown.length} onClick={() => set(!open)}>
            {mr ? (open ? 'सर्व बंद करा' : 'सर्व उघडा') : open ? 'Collapse all' : 'Expand all'}
          </button>
          <Print mr={mr} />
        </div>
        <p>
          {mr
            ? 'निवडक उदाहरणे · निवडलेली सर्व उत्तरे छापली जातील. मूळ प्रश्न पाहण्यासाठी पाठ्यपुस्तकाचे पान उघडा.'
            : 'Selected exercises · Printing includes all filtered answers. Follow the page link for the original question.'}
        </p>
        <p role="status">
          {shown.length} / {items.length} {mr ? 'उत्तरे' : 'answers'}
          {!shown.length && (
            <button
              className="inline-link"
              onClick={() => {
                chooseExercise('')
                findQuestion('')
              }}
            >
              {mr ? 'सर्व दाखवा' : 'Clear filters'}
            </button>
          )}
        </p>
        {isSSC(items[0]?.book) && (
          <details className="mhsolution">
            <summary>All textbook exercise sets · PDF links</summary>
            <ul>
              {sets
                .filter((s) => s.book === items[0].book && s.chapter === items[0].chapter)
                .map((s) => (
                  <li key={s.exercise}>
                    <a className="inline-link" href={s.source} target="_blank" rel="noreferrer">
                      {s.exercise} · PDF p. {s.page} ↗
                    </a>{' '}
                    {items.some((x) => x.exercise === s.exercise)
                      ? 'Worked answers available'
                      : 'Answers pending'}
                  </li>
                ))}
            </ul>
          </details>
        )}
        {shown.map((x) => (
          <details
            data-answer
            key={JSON.stringify([x.exercise, x.question, open])}
            open={open}
            className="mhsolution"
          >
            <summary>
              {x.exercise} · {mr ? 'प्र.' : 'Q'} {x.question}
              <span>{x.prompt}</span>
            </summary>
            {x.book === 'mh-1203030421' && x.question === '4 (4)' && <Ovule />}
            <ol>
              {x.steps.map((s, j) => (
                <li key={j}>{s}</li>
              ))}
            </ol>
            <SolutionChart item={x} />
            <Box kind="good" title={mr ? 'उत्तर' : 'Answer'} text={x.answer} />
            <div className="mhbar">
              <CopyText mr={mr} value={[x.prompt, ...x.steps, x.answer].join('\n')} />
              <a href={x.source} target="_blank" rel="noreferrer" className="inline-link">
                {mr ? 'पाठ्यपुस्तकाचे पान ↗' : 'Textbook page ↗'}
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
    <article className="mhread" lang={mr ? 'mr' : 'en'} style={{ fontSize: size }}>
      <div className="mhbar">
        <button
          className="outline"
          disabled={size <= 16}
          aria-label={mr ? 'A− अक्षरे लहान करा' : 'A− Smaller text'}
          onClick={() => resize(size - 2)}
        >
          A−
        </button>
        <button
          className="outline"
          disabled={size >= 26}
          aria-label={mr ? 'A+ अक्षरे मोठी करा' : 'A+ Larger text'}
          onClick={() => resize(size + 2)}
        >
          A+
        </button>
        <CopyText
          mr={mr}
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
        <Print mr={mr} />
      </div>
      {note.book === 'mh8-english' && (
        <p className="muted">
          Independent English skills practice for this title. Examples are original.
        </p>
      )}
      <h3>{note.objective}</h3>
      <p>{note.concept}</p>
      {insight && (
        <section>
          <h3>{insight.heading}</h3>
          {insight.paragraphs.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <table className="mhCompare">
            <thead>
              <tr>
                {insight.columns.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {insight.rows.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <Box kind="concept" title={mr ? 'मुख्य संकल्पना' : 'Key concept'} text={note.definition} />
      <Box
        kind="formula"
        title={
          mr
            ? 'नियम व सूत्र'
            : note.book === 'mh8-math' || isSSC(note.book)
              ? 'Rule & formula'
              : 'Remember'
        }
        text={note.rule}
      />
      {note.book === 'mh-1203030421' && note.chapter === 1 ? (
        <Ovule />
      ) : isSSC(note.book) ? (
        <SSCVisual note={note} />
      ) : (
        <Diagram book={note.book} chapter={note.chapter} />
      )}
      <h3>{mr ? 'सोडवलेले उदाहरण' : 'Worked example'}</h3>
      <p>{note.example}</p>
      <Box kind="tip" title={mr ? 'परीक्षेसाठी सूचना' : 'Exam tip'} text={note.tip} />
      <Box kind="mistake" title={mr ? 'नेहमी होणारी चूक' : 'Common mistake'} text={note.mistake} />
      <h3>{mr ? 'झटपट उजळणी' : 'Quick revision'}</h3>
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
  if (isMarathi(book)) {
    if (failed)
      return (
        <p role="alert" lang="mr">
          विभाग उघडता आला नाही. इंटरनेट जोडणी तपासून पान पुन्हा उघडा.
        </p>
      )
    if (!unit)
      return (
        <p role="status" lang="mr">
          अभ्यास साहित्य उघडत आहे…
        </p>
      )
  }
  if (failed) return <p role="alert">Unable to load this section. Check your connection and reload.</p>
  if (!unit) return <p role="status">Loading {mode.toLowerCase()}…</p>
  return mode === 'Papers' ? <Papers papers={unit.papers} /> : <Reading {...unit} mode={mode} />
}
