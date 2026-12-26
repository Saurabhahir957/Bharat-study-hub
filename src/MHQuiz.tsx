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
// The textbook edition, not the site navigation preference, sets the study language.
export const isMarathi = (book?: string) => book === 'mh-801020004'
const normal = (v: string) => {
  const value = v
    .trim()
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - '०'.charCodeAt(0)))
  return /^[-+]?\d+(?:\.\d+)?$/.test(value) ? String(Number(value)) : value
}
export default function MHQuiz({ note, more }: { note: Note; more?: Extra }) {
  const { book, chapter } = note
  const mr = isMarathi(book)
  const t = (en: string, marathi: string) => (mr ? marathi : en)
  const truth = t('True', 'बरोबर'),
    falsehood = t('False', 'चूक')
  const title = t('Chapter quiz', 'प्रकरणाची चाचणी')

  const items: Item[] = note.quiz.map((q) => ({
    kind: t('Multiple choice', 'बहुपर्यायी प्रश्न'),
    prompt: q.question,
    options: q.options,
    answer: q.options[q.correct],
    why: q.why,
  }))
  if (more) {
    items.push(
      {
        kind: t('True or false', 'बरोबर की चूक'),
        prompt: more.statement,
        options: [truth, falsehood],
        answer: more.truth ? truth : falsehood,
        why: more.explain,
      },
      {
        kind: t('Fill in the blank', 'रिकामी जागा भरा'),
        prompt: mr
          ? more.blank.replace('(उत्तर 0 ते 9 हे अंक वापरून लिहा.)', '(०–९ किंवा 0–9 हे अंक वापरा.)')
          : more.blank,
        answer: more.answer,
        why: more.reason,
      },
      {
        kind: t('Match the pairs', 'जोड्या लावा'),
        prompt: t('Choose a different match for each row.', 'प्रत्येक ओळीसाठी वेगळा पर्याय निवडा.'),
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
    <section className="mhq" lang={mr ? 'mr' : 'en'} aria-label={title}>
      <h3>{review.length ? t('Review missed questions', 'चुकलेल्या प्रश्नांची उजळणी') : title}</h3>
      <p role="status">
        {mr
          ? `${items.length} पैकी ${count} प्रश्न तपासले · गुण `
          : `${count} of ${items.length} checked · Score `}
        {ids.filter(correct).length}/{items.length}
      </p>
      <progress aria-label={t('Questions checked', 'तपासलेले प्रश्न')} max={items.length} value={count} />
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
                        <option value="">{t('Choose a match', 'जोडी निवडा')}</option>
                        {(chapter % 2 ? [...q.pairs!].reverse() : q.pairs!).map(([, o]) => (
                          <option key={o} disabled={matches[1 - j] === o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <button type="submit" className="btn">
                    {t('Check pairs', 'जोड्या तपासा')}
                  </button>
                  <button type="button" onClick={() => pick(['', ''])}>
                    {t('Clear pairs', 'निवड रद्द करा')}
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
                    {t('Enter a number or word', 'संख्या किंवा शब्द लिहा')}{' '}
                    <input
                      required
                      autoComplete="off"
                      maxLength={80}
                      value={blank}
                      onChange={(e) => type(e.target.value)}
                    />
                  </label>
                  <button type="submit" className="btn">
                    {t('Check answer', 'उत्तर तपासा')}
                  </button>
                </form>
              ))}
            <div role="status">
              {done(i) && (
                <>
                  {!right && (
                    <p className="mhqWrong">
                      {t('Incorrect · You chose', 'चूक · तुमचे उत्तर')} {answers[i]}
                    </p>
                  )}
                  <p className="mhqRight">
                    <strong>
                      {right ? t('Correct', 'बरोबर') : t('Correct answer', 'योग्य उत्तर')} ·{' '}
                      {q.pairs ? t('Matches', 'योग्य जोड्या') : q.answer}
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
            ? wrong.length + t(' still to review', ' प्रश्न पुन्हा सोडवायचे आहेत')
            : count === items.length
              ? t('All correct. Well done!', 'सर्व उत्तरे बरोबर. शाबास!')
              : t(
                  'Review complete. Return to all questions to finish.',
                  'उजळणी पूर्ण झाली. उरलेले प्रश्न सोडवण्यासाठी सर्व प्रश्न पहा.',
                )}
        </p>
      )}
      <div className="mhqChoices">
        {!!wrong.length && (
          <button type="button" onClick={() => reset(wrong)}>
            {t('Retry missed', 'चुकलेले प्रश्न पुन्हा सोडवा')} ({wrong.length})
          </button>
        )}
        {review.length > 0 && (
          <button type="button" onClick={() => save({ answers, review: [] })}>
            {t('Show all questions', 'सर्व प्रश्न पहा')}
          </button>
        )}
        {count > 0 && (
          <button type="button" onClick={() => reset([])}>
            {t('Retry quiz', 'चाचणी पुन्हा सोडवा')}
          </button>
        )}
      </div>
    </section>
  )
}
