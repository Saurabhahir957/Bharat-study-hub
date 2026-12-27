import { tr } from './i18n'
import { Calculators } from './Calculators'
import { Sponsorship } from './Sponsorship'
import { lazy, Suspense, useEffect, useState } from 'react'
import {
  boards,
  sources,
  boardPath,
  exams,
  lessons,
  pages,
  routeTitles,
  titleFor,
  tools,
  libraryRoutes,
  info,
} from './catalog'
import { Header, Footer, HomePage, Tiles, Breadcrumb, useParams } from './ui'
import {
  MathsBook,
  Directory,
  BoardPage,
  Classes,
  LanguagesPage,
  Exams,
  ExamPage,
  Materials,
} from './Discover'
import { Reader } from './Reader'
import { Quiz, Personal, Planner, Flashcards } from './Tools'

const Maharashtra = lazy(() => import('./Maharashtra'))
function ClassRoom({ grade }: { grade: number }) {
  const [view, setView] = useState('loading')
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setView(
      params.get('board') === 'MSBSHSE' ||
        (!params.has('board') &&
          !params.has('library') &&
          (grade === 8 ||
            sources.some(
              (r) =>
                r.board === 'MSBSHSE' &&
                r.kind === 'textbooks' &&
                r.id === params.get('book') &&
                r.grades.includes(grade),
            )))
        ? 'mh'
        : 'general',
    )
  }, [grade])
  const loading = (
    <div className="panel" role="status">
      <strong>Class {grade} study materials</strong>
      <p>Opening your class…</p>
      <a className="inline-link" href="/boards/msbshse">
        Maharashtra textbooks and study resources →
      </a>
    </div>
  )
  if (view === 'loading' && grade === 8) return loading
  if (view === 'mh')
    return (
      <Suspense fallback={loading}>
        <Maharashtra grade={grade} />
      </Suspense>
    )
  return (
    <>
      <a className="inline-link" href={'/class/' + grade + '?board=MSBSHSE'}>
        Maharashtra State Board · Study room →
      </a>
      <Materials kind="class" grade={grade} />
    </>
  )
}
const policies: Record<string, string[]> = {
  about: [
    'Bharat Study Hub is an independent, free study library for school students in India. You can read notes and practise without creating an account.',
    'Our directory brings together official publisher links and original lessons. Subject coverage varies by board. We label external sources and identify material still awaiting educator review.',
  ],
  privacy: [
    'No account, advertising cookies or analytics are required. Your bookmarks, planner, scores and reading history stay in this browser. Saved notes use IndexedDB and offline files use Cache Storage. Clearing site data removes them.',
    'The hosting provider may process network information such as IP addresses and page URLs when delivering a page. Avoid personal details in search queries and feedback. Following an external link opens another site with its own privacy practices.',
    'Feedback downloads stay on your device until you choose to share them.',
  ],
  terms: [
    'You may study, download and print original notes for personal learning. The site is free to use. Respect the rights of linked publishers.',
    'Use the current board notice to confirm dates, syllabuses and exam rules. Service availability and local storage can change.',
  ],
  copyright: [
    'Original explanations, examples and exercises are independent work. Official textbooks, websites and papers remain the property of their respective rights holders. Links carry no redistribution permission.',
    'To flag a rights concern, prepare a report with the page address, the work involved and a short explanation.',
  ],
  disclaimer: [
    'Bharat Study Hub is independent of government departments, examination authorities and school boards. A directory listing does not certify current recognition.',
    'Original drills are for practice. They do not predict results or reproduce a full official test. Follow the publisher’s current notice if information differs.',
  ],
  accessibility: [
    'Use Tab to move through controls and Enter to follow links. Escape closes menus and exits focus mode. Use A− and A+ in a lesson to resize text.',
    'The site respects reduced motion preferences. Equations include MathML. Diagrams also display their calculated values as text. External resources may have different accessibility features.',
  ],
}
function Feedback({ report }: { report: boolean }) {
  const params = useParams(),
    [note, set] = useState(''),
    [saved, confirm] = useState(false)
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault()
        if (!note.trim()) return
        const link = document.createElement('a')
        link.href = URL.createObjectURL(
          new Blob(
            [
              JSON.stringify(
                {
                  type: report ? 'correction' : 'feedback',
                  lesson: params.get('lesson') || '',
                  note: note.trim(),
                },
                null,
                2,
              ),
            ],
            { type: 'application/json' },
          ),
        )
        link.download = 'study-feedback.json'
        link.click()
        confirm(true)
        setTimeout(() => URL.revokeObjectURL(link.href), 5000)
      }}
    >
      <p>
        This edition accepts offline reports. Download your message to share with the site operator.
        Online delivery is unavailable.
      </p>
      {params.get('lesson') && <b>Lesson · {params.get('lesson')}</b>}
      <label className="field">
        {report ? tr('What needs correcting?') : tr('Your feedback')}
        <textarea
          required
          maxLength={1800}
          rows={6}
          value={note}
          onChange={(e) => {
            set(e.target.value)
            confirm(false)
          }}
        />
      </label>
      <p className="muted">Leave out names, contact details and other personal information.</p>
      <button className="btn">{tr('Download report')}</button>
      {saved && <p role="status">Download requested. Nothing was sent online.</p>}
    </form>
  )
}
export function App({ path }: { path: string }) {
  const [, kind, id] = path.split('/'),
    title = tr(titleFor(path))
  const [failed, warn] = useState(false)
  useEffect(() => {
    window.addEventListener('storage-failed', () => warn(true), { once: true })
  }, [])
  const lesson = lessons.find((l) => l.id === id),
    b = boards.find((b) => boardPath(b.id) === path),
    exam = exams.find((e) => e.id === id)
  const parent: [string, string] | undefined =
    kind === 'learn' && lesson
      ? ['Class ' + lesson.grade, '/class/' + lesson.grade]
      : b
        ? ['Boards', '/boards']
        : kind === 'class'
          ? ['Classes', '/classes']
          : kind === 'exams' && id
            ? ['Exams', '/exams']
            : libraryRoutes.includes(kind)
              ? ['Library', '/library']
              : tools[kind]
                ? ['Tools', '/tools']
                : undefined
  function content() {
    if (!Object.hasOwn(routeTitles, path))
      return (
        <>
          <p>{tr('This address is unavailable. Search for a chapter or start again from home.')}</p>
          <a className="btn" href="/">
            {tr('Back to home')}
          </a>
        </>
      )
    if (kind === 'ncert-class-10-maths') return <MathsBook />
    if (kind === 'boards') return b ? <BoardPage b={b} /> : <Directory />
    if (kind === 'classes') return <Classes />
    if (kind === 'class') return <ClassRoom grade={+id} />
    if (kind === 'languages') return <LanguagesPage />
    if (kind === 'exams') return exam ? <ExamPage exam={exam} /> : <Exams />
    if (kind === 'learn' && lesson) return <Reader lesson={lesson} />
    if (kind === 'tools') return <Tiles items={tools} />
    if (kind === 'mock' || kind === 'practice') return <Quiz timed={kind === 'mock'} />
    if (kind === 'flashcards') return <Flashcards />
    if (kind === 'calculators') return <Calculators />
    if (kind === 'planner') return <Planner />
    if (tools[kind]) return <Personal kind={kind} />
    if (kind === 'sitemap')
      return (
        <div className="boardgrid">
          {Object.entries(pages).map(([k, v]) => (
            <a href={'/' + k} key={k}>
              {v}
            </a>
          ))}
        </div>
      )
    if (kind === 'report' || kind === 'contact') return <Feedback report={kind === 'report'} />
    if (info[kind])
      return (
        <div className="panel">
          {policies[kind]?.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <a className="inline-link" href="/report">
            {tr('Report incorrect content')}
          </a>
        </div>
      )
    return <Materials kind={kind} />
  }
  return (
    <>
      <Header path={path} />
      {failed && <p role="alert">{tr('Storage is full or unavailable. Changes may not persist.')}</p>}
      <main id="main">
        {path === '/' ? (
          <HomePage />
        ) : (
          <div
            className={
              'wrap inner ' +
              (info[kind] || ['practice', 'mock', 'flashcards'].includes(kind) ? 'narrow' : '')
            }
          >
            <Breadcrumb title={b ? b.id : title} parent={parent} />
            {!(lesson && kind === 'learn') && (
              <h1>{b?.id === 'MSBSHSE' ? 'Maharashtra Board' : b ? b.id : title}</h1>
            )}
            {content()}
          </div>
        )}
      </main>
      <Sponsorship path={path} />
      <Footer />
    </>
  )
}
