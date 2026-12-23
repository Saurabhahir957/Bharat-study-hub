import katex from 'katex'
import 'katex/dist/katex.min.css'
export const render = (tex: string) =>
  katex.renderToString(tex, {
    throwOnError: false,
    trust: false,
    strict: 'error',
    maxExpand: 100,
    maxSize: 10,
    displayMode: true,
  })
