import type { Note, Paper, Exercise } from './mhTypes'
import type { Extra } from './MHQuiz'
import regionalCoverage from '../data/mhRegionalCoverage.json'
import ssc from '../data/sscIndex.json'
export const isSSC = (id: string) => Object.hasOwn(ssc, id)
const files = import.meta.glob(
  '../data/mh{Math,Science,Geo,English,History,8solutions,ScienceSolutions,GeoSolutions,HistorySolutions,EnglishSolutions,Extra,GeoExtra,EnglishExtra,HistoryExtra,Papers,GeoPapers,EnglishPapers,HistoryPapers,MarathiMath,MarathiMathExtra,MarathiMathPapers,MarathiMathSolutions}.json',
  { import: 'default' },
)
const subjects: Record<string, string> = {
  'mh8-math': 'Math',
  'mh8-science': 'Science',
  'mh8-geo': 'Geo',
  'mh8-history': 'History',
  'mh8-english': 'English',
  'mh-801020004': 'MarathiMath',
}
const has = (suffix: string) => !!files['../data/mh' + suffix + '.json']
type Section = 'notes' | 'papers' | 'solutions'
function available(id: string, section: Section, chapter?: number) {
  const coverage: Partial<Record<string, Record<Section, number[]>>> = { ...regionalCoverage, ...ssc }
  const list = coverage[id]?.[section]
  return list ? (chapter === undefined ? list.length > 0 : list.includes(chapter)) : true
}
export const hasGuide = (id: string, chapter?: number) =>
  (isSSC(id) || (!!subjects[id] && has(subjects[id]))) && available(id, 'notes', chapter)
const shared = (id: string) => id === 'mh8-math' || id === 'mh8-science'
const paperFile = (id: string) => (shared(id) ? '' : subjects[id]) + 'Papers'
export const hasPapers = (id: string, chapter?: number) =>
  (isSSC(id) || has(paperFile(id))) && available(id, 'papers', chapter)
export const hasAnswers = (id: string, chapter?: number) =>
  (isSSC(id) || has(id === 'mh8-math' ? '8solutions' : subjects[id] + 'Solutions')) &&
  available(id, 'solutions', chapter)
async function read<T>(name: string): Promise<T[]> {
  const get = files['../data/mh' + name + '.json']
  return get ? ((await get()) as T[]) : []
}
export async function loadUnit(book: string, chapter: number, mode: string) {
  const match = (n: Note | Exercise | Extra) => n.book === book && n.chapter === chapter
  if (isSSC(book)) {
    const base =
      mode === 'Notes' || mode === 'Quiz'
        ? (await import('../data/sscNotes.json')).default.find(
            (n) => n.book === book && n.chapter === chapter,
          )
        : undefined
    const quiz =
      mode === 'Quiz'
        ? (await import('../data/sscQuiz.json')).default.find(
            (q) => q.book === book && q.chapter === chapter,
          )?.quiz
        : []
    return {
      note: base ? { ...base, quiz: quiz ?? [] } : undefined,
      extra: undefined,
      items:
        mode === 'Solutions' ? (await import('../data/sscSolutions.json')).default.filter(match) : [],
      papers:
        mode === 'Papers'
          ? (await import('../data/sscPapers.json')).default.filter(
              (p) => p.book === book && p.chapters.includes(chapter),
            )
          : [],
    }
  }
  const name = subjects[book]
  const [notes, extra, answers, papers] = await Promise.all([
    mode === 'Notes' || mode === 'Quiz' ? read<Note>(name) : [],
    mode === 'Quiz' ? read<Extra>((shared(book) ? '' : name) + 'Extra') : [],
    mode === 'Solutions' ? read<Exercise>(book === 'mh8-math' ? '8solutions' : name + 'Solutions') : [],
    mode === 'Papers' ? read<Paper>(paperFile(book)) : [],
  ])
  return {
    note: notes.find(match),
    extra: extra.find(match),
    items: answers.filter(match),
    papers: papers.filter((p) => p.book === book && p.chapters.includes(chapter)),
  }
}
