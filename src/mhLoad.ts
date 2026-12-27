import type { Note, Paper, Exercise } from './mhTypes'
import type { Extra } from './MHQuiz'
import ssc from '../data/sscIndex.json'
import bankIndex from '../data/subjectBank.json'
import index from '../data/mhSections.json'
export const isSSC = (id: string) => Object.hasOwn(ssc, id)
export const unitId = (book: string, chapter: number) => book + ':' + chapter
type Flags = (typeof index)[keyof typeof index]
const entries: Record<string, Flags> = index
export const flags = (book: string, chapter: number) => entries[unitId(book, chapter)]
export function hasGuide(book: string, chapter?: number) {
  return chapter === undefined
    ? Object.keys(entries).some((k) => k.startsWith(book + ':') && entries[k].notes)
    : !!flags(book, chapter)?.notes
}
export const hasPapers = (book: string, chapter: number) => !!flags(book, chapter)?.papers
export const hasAnswers = (book: string, chapter: number) => !!flags(book, chapter)?.solutions
export type Unit = {
  id: string
  insight?: { heading: string; paragraphs: string[]; columns: string[]; rows: string[][] }
  note?: Note
  extra?: Extra
  items: Exercise[]
  papers: Paper[]
  questions: Note['quiz']
}
const files = import.meta.glob<Unit>('../data/generated/mhUnit-*.json', { import: 'default' })
export async function loadUnit(book: string, chapter: number, _mode?: string): Promise<Unit> {
  const id = unitId(book, chapter)
  if (!entries[id]) return { id, items: [], papers: [], questions: [] }
  const unit = await files['../data/generated/mhUnit-' + book + '-' + chapter + '.json']()
  if (unit.id !== id) throw Error('Chapter mismatch')
  return unit
}

const banks = import.meta.glob<Unit['questions']>('../data/generated/mhBank-*.json', {
  import: 'default',
})
export const subjectInfo = (id: string) =>
  (bankIndex as Record<string, { key: string; chapters: number; volumes: number }>)[id]
export async function loadSubject(book: string): Promise<Unit> {
  const info = subjectInfo(book)
  const questions = info ? await banks['../data/generated/mhBank-' + info.key + '.json']() : []
  return { id: (info?.key || book) + ':full', items: [], papers: [], questions }
}
