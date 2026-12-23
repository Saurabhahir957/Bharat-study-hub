import { useState, useEffect } from 'react'
export function MathLine({ tex }: { tex: string }) {
  const [html, set] = useState('')
  useEffect(() => {
    let live = true
    import('./math')
      .then((m) => {
        if (live) set(m.render(tex))
      })
      .catch(() => set(''))
    return () => {
      live = false
    }
  }, [tex])
  return html ? (
    <div className="equation" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className="equation loading">{tex}</div>
  )
}
