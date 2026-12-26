import type { Note, Paper, Exercise } from './mhTypes'
import type { Extra } from './MHQuiz'
const files = import.meta.glob(
  '../data/mh{Math,Science,Geo,English,History,8solutions,ScienceSolutions,GeoSolutions,HistorySolutions,EnglishSolutions,Extra,GeoExtra,EnglishExtra,HistoryExtra,Papers,GeoPapers,EnglishPapers,HistoryPapers}.json',
  { import: 'default' },
)
const subjects: Record<string, string> = {
  'mh8-math': 'Math',
  'mh8-science': 'Science',
  'mh8-geo': 'Geo',
  'mh8-history': 'History',
  'mh8-english': 'English',
}
const has = (suffix: string) => !!files['../data/mh' + suffix + '.json']
export const hasGuide = (id: string) => !!subjects[id] && has(subjects[id])
const shared = (id: string) => id === 'mh8-math' || id === 'mh8-science'
const paperFile = (id: string) => (shared(id) ? '' : subjects[id]) + 'Papers'
export const hasPapers = (id: string) => has(paperFile(id))
export const hasAnswers = (id: string) =>
  has(id === 'mh8-math' ? '8solutions' : subjects[id] + 'Solutions')
async function read<T>(name: string): Promise<T[]> {
  const get = files['../data/mh' + name + '.json']
  return get ? ((await get()) as T[]) : []
}
export async function loadUnit(book: string, chapter: number, mode: string) {
  const match = (n: Note | Exercise | Extra) => n.book === book && n.chapter === chapter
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
