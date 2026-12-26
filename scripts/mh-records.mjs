import fs from 'node:fs'
const read = (key) => JSON.parse(fs.readFileSync('data/' + key + '.json'))
const all = (keys) => keys.flatMap(read)
const regionalFile = (key) => (fs.existsSync('data/' + key + '.json') ? [key] : [])
export const subjects = ['mh8-math', 'mh8-science', 'mh8-geo', 'mh8-history', 'mh8-english']
export const notes = all(['mhMath', 'mhScience', 'mhGeo', 'mhHistory', 'mhEnglish', 'mhMarathiMath'])
export const solutions = all([
  'mh8solutions',
  'mhScienceSolutions',
  'mhHistorySolutions',
  'mhGeoSolutions',
  'mhEnglishSolutions',
  ...regionalFile('mhMarathiMathSolutions'),
])
export const extras = all([
  'mhExtra',
  'mhGeoExtra',
  'mhHistoryExtra',
  'mhEnglishExtra',
  ...regionalFile('mhMarathiMathExtra'),
])
export const papers = all([
  'mhPapers',
  'mhGeoPapers',
  'mhHistoryPapers',
  'mhEnglishPapers',
  ...regionalFile('mhMarathiMathPapers'),
])
export const regionalCoverage = Object.fromEntries(
  [...new Set(notes.map((note) => note.book))]
    .filter((book) => !subjects.includes(book))
    .map((book) => {
      const chapters = (items) => [...new Set(items)].sort((a, b) => a - b)
      return [
        book,
        {
          notes: chapters(notes.filter((note) => note.book === book).map((note) => note.chapter)),
          papers: chapters(
            papers.filter((paper) => paper.book === book).flatMap((paper) => paper.chapters),
          ),
          solutions: chapters(
            solutions.filter((solution) => solution.book === book).map((solution) => solution.chapter),
          ),
        },
      ]
    }),
)
export const summary =
  notes.length +
  ' Class 8 guides, ' +
  solutions.length +
  ' selected textbook solutions, ' +
  notes.flatMap((n) => n.quiz).length +
  ' MCQs, ' +
  extras.length * 3 +
  ' other interactive prompts and ' +
  new Set(papers.flatMap((p) => p.questions.map((q) => q.prompt))).size +
  ' written questions in ' +
  papers.length +
  ' arrangements'
