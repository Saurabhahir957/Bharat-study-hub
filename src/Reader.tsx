import { Experiment, hasDemo } from './Experiments'
import { tr } from './i18n'
import { useEffect, useState } from 'react'
import { get, set, del, keys } from 'idb-keyval'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Download,
  Maximize,
  Minimize,
  Printer,
  WifiOff,
} from 'lucide-react'
import { chapters, lessons, isLab, excerpt, schoolResults, type Lesson } from './catalog'
import { CheckButton, ResultRow, useLocal } from './ui'
import { MathLine } from './MathLine'

function Diagram({ id }: { id: string }) {
  const [value, update] = useState(3)
  const mirror = id === 'light',
    ohm = id === 'electricity',
    poly = id === 'polynomials',
    rect = id === 'perimeter'
  const x = 150 * Math.sin((value * Math.PI) / 18),
    y = 150 * Math.cos((value * Math.PI) / 18)
  const label = mirror
    ? 'Angle from the normal'
    : ohm
      ? 'Resistance (Ω)'
      : poly
        ? 'Value of x'
        : rect
          ? 'Length (cm)'
          : 'Shaded parts'
  const answer = mirror
    ? 'Angle of reflection = ' + value * 10 + '°'
    : ohm
      ? 'Current at 12 V = ' + Number((12 / value).toFixed(2)) + ' A'
      : poly
        ? 'p(' + value + ') = ' + (value - 2) * (value - 5)
        : rect
          ? 'Perimeter = ' + 2 * (value + 3) + ' cm'
          : value + ' of 8 equal parts'
  return (
    <figure id="diagram">
      <h2>Try it yourself</h2>
      <svg
        viewBox="0 0 360 195"
        role="img"
        aria-label={answer}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        {mirror ? (
          <>
            <path d="M15 172H345M180 172V8" strokeDasharray="6 5" />
            <path d={`M${180 - x} ${172 - y}L180 172L${180 + x} ${172 - y}`} stroke="var(--action)" />
            <text x="188" y="18">
              Normal
            </text>
            <text x="26" y="190">
              Mirror
            </text>
          </>
        ) : ohm ? (
          <>
            <path d="M160 45H46V150H143l10 -12 14 24 14 -24 14 24 14 -24 10 12H314V45H200M160 23v44M200 31v28" />
            <text x="165" y="26">
              12 V
            </text>
            <text x="164" y="187">
              {value} Ω
            </text>
            <circle cx="48" cy="96" r="14" fill="var(--paper)" />
            <text x="42" y="101">
              A
            </text>
          </>
        ) : poly ? (
          <>
            <path d="M20 125H345M40 180V8" strokeWidth="1" />
            <path d="M40 25Q180 270 320 25" stroke="var(--action)" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <text key={i} x={36 + 40 * i} y="142">
                {i}
              </text>
            ))}
            <circle cx={40 + 40 * value} cy={125 - 10 * (value - 2) * (value - 5)} r="5" fill="orange" />
          </>
        ) : rect ? (
          <>
            <rect x="50" y="40" width={30 * value} height="90" fill="var(--tint)" />
            <text x="5" y="86">
              3 cm
            </text>
            <text x="50" y="155">
              {value} cm
            </text>
          </>
        ) : (
          Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={20 + i * 40}
              y="50"
              width="40"
              height="90"
              fill={i < value ? 'var(--action)' : 'var(--paper)'}
            />
          ))
        )}
      </svg>
      <label>
        {label} · {mirror ? value * 10 : value}
        <input
          aria-label={label}
          type="range"
          min={ohm || rect ? 1 : 0}
          max={poly ? 7 : 8}
          value={value}
          onChange={(e) => update(+e.target.value)}
        />
      </label>
      <output>{answer}</output>
      {ohm && (
        <p>
          In a circuit, place the ammeter in series and a voltmeter across the resistor. Compare readings
          at constant temperature. Use the slider to simulate changing the resistor.
        </p>
      )}
    </figure>
  )
}
export function useSaved() {
  const [ids, change] = useState<string[]>([])
  const [message, notify] = useState('')
  useEffect(() => {
    keys()
      .then((all) =>
        change(
          all
            .map(String)
            .filter((k) => k.startsWith('lesson:'))
            .map((k) => k.slice(7)),
        ),
      )
      .catch(() => notify('Offline storage is unavailable.'))
  }, [])
  async function save(l: Lesson) {
    try {
      const key = 'lesson:' + l.id
      if (await get(key)) {
        await del(key)
        navigator.serviceWorker?.controller?.postMessage('remove:/learn/' + l.id)
        change(ids.filter((i) => i !== l.id))
        notify('Removed from offline library.')
        return
      }
      if (!navigator.serviceWorker?.controller) throw Error()
      const reg = await navigator.serviceWorker.ready
      const channel = new MessageChannel()
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(reject, 15000)
        channel.port1.onmessage = (e) => {
          clearTimeout(timeout)
          e.data ? resolve() : reject()
        }
        reg.active?.postMessage('/learn/' + l.id, [channel.port2])
      })
      await set(key, l)
      change([...ids, l.id])
      notify('Saved on this device.')
    } catch {
      notify('Could not save offline. Reconnect and reload, then try again.')
    }
  }
  return { ids, message, save }
}
export function Markdown({ text }: { text: string }) {
  return (
    <>
      {text.split('\n\n').map((p, i) => (
        <p key={i}>{p.split('**').map((part, j) => (j % 2 ? <strong key={j}>{part}</strong> : part))}</p>
      ))}
    </>
  )
}
export function Reader({ lesson: l }: { lesson: Lesson }) {
  const position = (chapters[l.source] || []).findIndex((c) => c.title === l.title) + 1
  const [marks, bookmark] = useLocal<string[]>('marks', []),
    [done, finish] = useLocal<string[]>('done', [])
  const [focus, toggle] = useState(false),
    [size, resize] = useLocal('size', 18),
    [progress, read] = useState(0)
  const { ids, message, save } = useSaved()
  useEffect(() => {
    try {
      let recent = JSON.parse(localStorage.getItem('bsh-recent') || '[]') as string[]
      localStorage.setItem(
        'bsh-recent',
        JSON.stringify([l.id, ...recent.filter((id) => id !== l.id)].slice(0, 30)),
      )
    } catch {}
    const onScroll = () => {
      const bottom = document.querySelector('article')!.getBoundingClientRect().bottom
      const percent = Math.min(
        100,
        Math.round((scrollY / Math.max(1, bottom + scrollY - innerHeight)) * 100),
      )
      read(percent)
      try {
        localStorage.setItem('bsh-read-' + l.id, String(percent))
      } catch {}
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggle(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', escape)
    }
  }, [l.id])
  const siblings = lessons.filter(
    (row) =>
      row.grade === l.grade &&
      row.subject === l.subject &&
      row.language === l.language &&
      row.board === l.board &&
      (l.source === 'ref-38' ? row.source === l.source : row.source !== 'ref-38'),
  )
  const index = siblings.indexOf(l),
    prev = siblings[index - 1],
    next = siblings[index + 1]
  const marked = marks.includes(l.id),
    complete = done.includes(l.id),
    saved = ids.includes(l.id)
  const sectionNames = [
    'Concept',
    'Worked example',
    ...(isLab(l) ? ['Diagram'] : []),
    'Practice',
    'Quick revision',
    'Source',
  ]
  const original = schoolResults.find((r) => r.resource?.id === l.source)
  const download = () => {
    const blob = new Blob(
      [
        [
          l.title,
          l.objective,
          l.body,
          l.formula,
          l.example,
          l.task,
          l.solution,
          'Bharat Study Hub · ' + l.review,
          original?.href,
        ].join('\n\n'),
      ],
      { type: 'text/markdown' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = l.id + '.md'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 500)
  }
  return (
    <div className={focus ? 'reader focus' : 'reader'}>
      <progress aria-label="Reading progress" value={progress} max="100" />
      <aside>
        <b>{tr('In this lesson')}</b>
        {sectionNames.map((t) => (
          <a key={t} href={'#' + t.split(' ')[0].toLowerCase()}>
            {tr(t)}
          </a>
        ))}
        <a href={'/class/' + l.grade}>{tr('All class materials')}</a>
      </aside>
      <article style={{ fontSize: size }}>
        <div className="muted">
          {tr('Class')} {l.grade} · {l.subject} ·{' '}
          {l.source === 'ref-38' ? 'NCERT · 2026–27 reprint' : l.board || 'General practice'} ·{' '}
          {l.language}
        </div>
        <h1 lang={l.language === 'Hindi' ? 'hi' : l.language === 'Marathi' ? 'mr' : 'en'}>{l.title}</h1>
        <div className="reader-tools">
          <button
            aria-pressed={marked}
            onClick={() => bookmark(marked ? marks.filter((v) => v !== l.id) : [...marks, l.id])}
          >
            <Bookmark size={18} fill={marked ? 'currentColor' : 'none'} />
            {marked ? tr('Bookmarked') : tr('Bookmark')}
          </button>
          <button onClick={() => save(l)}>
            <WifiOff size={17} />
            {saved ? tr('Remove offline') : tr('Save offline')}
          </button>
          <button onClick={download}>
            <Download size={17} />
            {tr('Notes')}
          </button>
          <button onClick={() => print()}>
            <Printer size={17} />
            {tr('Print / PDF')}
          </button>
          <button aria-label="A− Smaller text" disabled={size <= 16} onClick={() => resize(size - 2)}>
            A−
          </button>
          <button aria-label="A+ Larger text" disabled={size >= 26} onClick={() => resize(size + 2)}>
            A+
          </button>
          <button onClick={() => toggle(!focus)}>
            {focus ? <Minimize size={16} /> : <Maximize size={16} />}
            {focus ? tr('Exit focus') : tr('Focus')}
          </button>
        </div>
        {message && <small role="status">{tr(message)}</small>}
        <div lang={l.language === 'Hindi' ? 'hi' : 'en'}>
          <div className="objective">{l.objective}</div>
          <h2 id="concept">{tr('Concept')}</h2>
          <Markdown text={l.body} />
          <MathLine tex={l.formula} />
          <h2 id="worked">{tr('Worked example')}</h2>
          <p>{l.example}</p>
          {hasDemo(l.id) ? <Experiment id={l.id} /> : isLab(l) && <Diagram id={l.id} />}
          {['light', 'acids', 'metals'].includes(l.id) && (
            <details>
              <summary>Lab theory and observations</summary>
              <p>
                {l.id === 'light'
                  ? 'For a plane mirror, record pairs of angles measured from the normal with a protractor. Plot the angle of reflection against the angle of incidence. A slope near one supports the law of reflection. Check whether you traced the normal at 90° to the mirror.'
                  : l.id === 'acids'
                    ? 'In a supervised indicator demonstration, compare each colour with the supplied pH chart. Record observations before drawing a conclusion. Using different indicators for different samples makes colour comparisons unreliable.'
                    : 'Compare the original colour of the solution with its colour after the teacher demonstration. Record both the colour and any deposit. A colour change alone cannot identify a metal. Use the identity of the original salt and the reactivity series.'}
              </p>
            </details>
          )}
          <h2 id="practice">{tr('Practice')}</h2>
          <p>{l.task}</p>
          <details>
            <summary>{tr('Show worked solution')}</summary>
            <p>{l.solution}</p>
          </details>
          <a className="inline-link print-hide" href={'/practice?lesson=' + l.id}>
            {tr('Practise MCQs')} <ArrowRight size={18} />
          </a>
          <h2 id="quick">{tr('Quick revision')}</h2>
          <p>
            {excerpt(l)} {l.questions[0].explanation}
          </p>
        </div>
        {siblings.length > 1 && (
          <details className="print-hide">
            <summary>More chapters in {l.subject}</summary>
            {siblings
              .filter((s) => s.id !== l.id)
              .map((s) => (
                <p key={s.id}>
                  <a className="inline-link" href={'/learn/' + s.id}>
                    {s.title}
                  </a>
                </p>
              ))}
          </details>
        )}
        {l.source === 'ref-38' && (
          <a href="/ncert-class-10-maths" className="inline-link">
            NCERT Class 10 Mathematics · {tr('Chapter list')} →
          </a>
        )}
        {l.board === 'MSBSHSE' && position > 0 && (
          <p>
            <a
              className="inline-link"
              href={
                '/class/' +
                l.grade +
                '?board=MSBSHSE&book=' +
                l.source +
                '&chapter=' +
                position +
                '&mode=Solutions'
              }
            >
              Textbook solutions and availability →
            </a>
          </p>
        )}
        {l.board === 'MSBSHSE' && (
          <a className="inline-link" href="/boards/msbshse">
            Explore Maharashtra textbooks →
          </a>
        )}
        <h2 id="source">{tr('Source')}</h2>
        <p className="muted">
          {l.review}.{' '}
          {l.source === 'ref-38'
            ? 'NCERT Mathematics, Class X, 2026–27 reprint. These independent notes cover selected concepts from this chapter'
            : l.board === 'MSBSHSE'
              ? 'Publisher textbook reference · confirm the edition with your school'
              : l.board
                ? 'Official syllabus reference'
                : 'Suggested textbook library for further reading'}
          .
        </p>
        {original && <ResultRow r={original} />}
        <div className="section-head print-hide">
          <CheckButton
            yes={complete}
            set={() => finish(complete ? done.filter((v) => v !== l.id) : [...done, l.id])}
            label="Mark complete"
            done="Completed"
          />
          <a className="inline-link" href={'/report?lesson=' + l.id}>
            {tr('Report a correction')}
          </a>
        </div>
        <div className="section-head print-hide">
          <a href={prev ? '/learn/' + prev.id : '/class/' + l.grade}>
            <ArrowLeft size={17} />
            {prev ? prev.title : 'Class ' + l.grade}
          </a>
          <a href={next ? '/learn/' + next.id : '/flashcards?lesson=' + l.id}>
            {next ? next.title : tr('Review flashcards')} <ArrowRight size={17} />
          </a>
        </div>
      </article>
    </div>
  )
}
