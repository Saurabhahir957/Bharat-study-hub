export type Note = {
  book: string
  chapter: number
  objective: string
  concept: string
  definition: string
  rule: string
  example: string
  tip: string
  mistake: string
  recap: string
  quiz: { question: string; options: string[]; correct: number; why: string }[]
}
export type Exercise = {
  book: string
  chapter: number
  exercise: string
  question: string
  prompt: string
  answer: string
  steps: string[]
  source: string
}
export type Textbook = {
  id: string
  grade: number
  title: string
  subject: string
  medium: string
  url: string
  units: string[]
  evidence: string
}
export type Paper = {
  id: string
  title: string
  book: string
  chapters: number[]
  minutes: number
  level: string
  questions: { prompt: string; marks: number; answer: string; rubric: string }[]
}
