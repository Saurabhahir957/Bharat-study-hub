import { useEffect, useState } from 'react'
import { chapters, lessons } from './catalog'
import { loadUnit, flags, type Unit } from './mhLoad'
import ChapterTest from './ChapterTest'
import { MathLine } from './MathLine'
import PastPapers from './PastPapers'
export default function StudyExtras({
  book,
  chapter,
  mode,
}: {
  book: string
  chapter: number
  mode: string
}) {
  const [units, set] = useState<Unit[]>()
  const [error, fail] = useState(false)
  useEffect(() => {
    let active = true
    const ids = chapter
      ? [chapter]
      : (chapters[book] || []).map((_, i) => i + 1).filter((n) => flags(book, n)?.mcqs)
    Promise.all(ids.map((n) => loadUnit(book, n)))
      .then((result) => {
        if (active) set(result)
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
    }
  }, [book, chapter])
  if (mode === 'PYQ') return <PastPapers book={book} chapter={chapter} />
  if (error) return <p role="alert">This material could not be loaded. Please reconnect and reload.</p>
  if (!units) return <p role="status">Loading study material…</p>
  const unit = units[0],
    note = unit?.note
  const lesson = lessons.find(
    (l) => l.source === book && l.title === chapters[book]?.[chapter - 1]?.title,
  )
  if (mode === 'Test')
    return (
      <ChapterTest
        chapterId={chapter ? unit.id : book + ':full'}
        questions={units.flatMap((u) => u.questions)}
      />
    )
  if (mode === 'Important') {
    const questions = unit.papers.filter((p) => p.chapters.length === 1).flatMap((p) => p.questions)
    if (lesson) questions.push({ prompt: lesson.task, answer: lesson.solution, rubric: '', marks: 0 })
    if (!questions.length) return <p>Written practice is pending for this chapter.</p>
    return (
      <article className="mhread">
        <h3>Important questions</h3>
        <p>Independent revision practice from this chapter. These questions are not exam predictions.</p>
        {questions.map((q, i) => (
          <details className="mhsolution" key={i}>
            <summary>{q.prompt}</summary>
            <div className="mhbox good">
              <strong>Answer</strong>
              <p>{q.answer}</p>
            </div>
            {q.rubric && <p>{q.rubric}</p>}
          </details>
        ))}
      </article>
    )
  }
  if (mode === 'Revision' && (note || lesson))
    return (
      <article className="mhread">
        <h3>Quick revision</h3>
        {note ? (
          <>
            <p>{note.recap}</p>
            <div className="mhbox">
              <strong>Key concept</strong>
              <p>{note.definition}</p>
            </div>
            <div className="mhbox formula">
              <strong>Remember</strong>
              <p>{note.rule}</p>
            </div>
            <div className="mhbox mistake">
              <strong>Common mistake</strong>
              <p>{note.mistake}</p>
            </div>
          </>
        ) : (
          lesson && (
            <>
              <p>{lesson.objective}</p>
              <MathLine tex={lesson.formula} />
              <p>{lesson.example}</p>
            </>
          )
        )}
        {unit.questions.map((q, i) => (
          <details key={i} className="mhsolution">
            <summary>{q.question}</summary>
            <div className="mhbox good">
              <strong>Answer · {q.options[q.correct]}</strong>
              <p>{q.why}</p>
            </div>
          </details>
        ))}
        <button className="outline print-hide" onClick={() => window.print()}>
          Print / PDF
        </button>
      </article>
    )
  if (mode === 'Notes' && lesson)
    return (
      <a className="btn" href={'/learn/' + lesson.id}>
        Read chapter notes →
      </a>
    )
  return <p>Material for this section is pending verification. Use the publisher textbook above.</p>
}
