import { useState } from 'react'
import type { Note } from './mhTypes'
import { useLocal } from './ui'
export type Extra = {
  book: string
  chapter: number
  statement: string
  truth: boolean
  explain: string
  blank: string
  answer: string
  reason: string
  pairs: string[][]
}
import './mhQuiz.css'

type Item = {
  kind: string
  prompt: string
  options?: string[]
  answer: string
  why: string
  pairs?: string[][]
}
const normal = (v: string) => {
  const value = v.trim().toLowerCase()
  return /^[-+]?\d+(?:\.\d+)?$/.test(value) ? String(Number(value)) : value
}
export default function MHQuiz({ note, more }: { note: Note; more?: Extra }) {
  const { book, chapter } = note

  const items: Item[] = note.quiz.map((q) => ({
    kind: 'Multiple choice',
    prompt: q.question,
    options: q.options,
    answer: q.options[q.correct],
    why: q.why,
  }))
  if (more) {
    items.push(
      {
        kind: 'True or false',
        prompt: more.statement,
        options: ['True', 'False'],
        answer: more.truth ? 'True' : 'False',
        why: more.explain,
      },
      { kind: 'Fill in the blank', prompt: more.blank, answer: more.answer, why: more.reason },
      {
        kind: 'Match the pairs',
        prompt: 'Choose a different match for each row.',
        pairs: more.pairs,
        answer: more.pairs.map((p) => p[1]).join(' / '),
        why: more.pairs.map((p) => p.join(' → ')).join(' · '),
      },
    )
  }
  const [saved, save] = useLocal<{ answers: Record<number, string>; review: number[] }>(
    'mh-quiz-v1-' + book + '-' + chapter,
    { answers: {}, review: [] },
  )
  const answers = saved?.answers || {}
  const review = Array.isArray(saved?.review) ? saved.review : []
  const [blank, type] = useState(''),
    [matches, pick] = useState(['', ''])
  const done = (i: number) => typeof answers[i] === 'string'
  const correct = (i: number) => done(i) && normal(answers[i]) === normal(items[i].answer)
  const ids = items.map((_, i) => i)
  const wrong = ids.filter((i) => done(i) && !correct(i))
  const count = ids.filter(done).length
  const reset = (retry: number[]) => {
    const next = { ...answers }
    retry.forEach((i) => delete next[i])
    save({ answers: retry.length ? next : {}, review: retry })
    type('')
    pick(['', ''])
  }
  const base = book + '-' + chapter
  const list = review.length ? ids.filter((i) => review.includes(i)) : ids
  const stillOpen = list.some((i) => !done(i))
  return (
    <section className="mhq" aria-label="Chapter quiz">
      <h3>{review.length ? 'Review missed questions' : 'Chapter quiz'}</h3>
      <p role="status">
        {count} of {items.length} checked · Score {ids.filter(correct).length}/{items.length}
      </p>
      <progress aria-label="Questions checked" max={items.length} value={count} />
      {list.map((i) => {
        const q = items[i]
        const submit = (answer: string) => {
          if (!done(i) && answer.trim()) save({ answers: { ...answers, [i]: answer }, review })
        }
        const id = base + '-q-' + i
        const right = correct(i)
        return (
          <fieldset key={id}>
            <legend>
              <small>
                {i + 1} · {q.kind}
              </small>
              {q.prompt}
            </legend>
            {!done(i) &&
              (q.options ? (
                <div className="mhqChoices">
                  {q.options.map((o, n) => (
                    <button type="button" key={n} onClick={() => submit(o)}>
                      {o}
                    </button>
                  ))}
                </div>
              ) : q.pairs ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submit(matches.join(' / '))
                  }}
                >
                  {q.pairs.map(([label], j) => (
                    <label key={j}>
                      {label}
                      <select
                        required
                        value={matches[j]}
                        onChange={(e) => pick(matches.map((old, k) => (k === j ? e.target.value : old)))}
                      >
                        <option value="">Choose a match</option>
                        {(chapter % 2 ? [...q.pairs!].reverse() : q.pairs!).map(([, o]) => (
                          <option key={o} disabled={matches[1 - j] === o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <button type="submit" className="btn">
                    Check pairs
                  </button>
                  <button type="button" onClick={() => pick(['', ''])}>
                    Clear pairs
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submit(blank)
                  }}
                >
                  <label>
                    Enter a number or word{' '}
                    <input
                      required
                      autoComplete="off"
                      maxLength={80}
                      value={blank}
                      onChange={(e) => type(e.target.value)}
                    />
                  </label>
                  <button type="submit" className="btn">
                    Check answer
                  </button>
                </form>
              ))}
            <div role="status">
              {done(i) && (
                <>
                  {!right && <p className="mhqWrong">Incorrect · You chose {answers[i]}</p>}
                  <p className="mhqRight">
                    <strong>
                      {right ? 'Correct' : 'Correct answer'} · {q.pairs ? 'Matches' : q.answer}
                    </strong>
                    <br />
                    {q.why}
                  </p>
                </>
              )}
            </div>
          </fieldset>
        )
      })}
      {!stillOpen && (
        <p role="status">
          {wrong.length
            ? wrong.length + ' still to review'
            : count === items.length
              ? 'All correct. Well done!'
              : 'Review complete. Return to all questions to finish.'}
        </p>
      )}
      <div className="mhqChoices">
        {!!wrong.length && (
          <button type="button" onClick={() => reset(wrong)}>
            Retry missed ({wrong.length})
          </button>
        )}
        {review.length > 0 && (
          <button type="button" onClick={() => save({ answers, review: [] })}>
            Show all questions
          </button>
        )}
        {count > 0 && (
          <button type="button" onClick={() => reset([])}>
            Retry quiz
          </button>
        )}
      </div>
    </section>
  )
}
