import fs from 'node:fs'
const read = (key) => JSON.parse(fs.readFileSync('data/' + key + '.json'))
const all = (keys) => keys.flatMap(read)
export const subjects = ['mh8-math', 'mh8-science', 'mh8-geo', 'mh8-history', 'mh8-english']
export const notes = all(['mhMath', 'mhScience', 'mhGeo', 'mhHistory', 'mhEnglish'])
export const solutions = all([
  'mh8solutions',
  'mhScienceSolutions',
  'mhHistorySolutions',
  'mhGeoSolutions',
  'mhEnglishSolutions',
])
export const extras = all(['mhExtra', 'mhGeoExtra', 'mhHistoryExtra', 'mhEnglishExtra'])
export const papers = all(['mhPapers', 'mhGeoPapers', 'mhHistoryPapers', 'mhEnglishPapers'])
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
