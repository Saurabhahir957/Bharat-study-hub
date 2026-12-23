// No ad SDK or publisher account. A separate deployment review is required
// before integrating any third-party script. Reading and testing routes have no slot.
export function Sponsorship({ path }: { path: string }) {
  if (!['/', '/library'].includes(path) || import.meta.env.VITE_CONTEXTUAL_APPROVED !== 'true')
    return null
  const name = import.meta.env.VITE_EDUCATIONAL_SPONSOR?.trim()
  if (!name || name.length > 120) return null
  return (
    <aside
      className="wrap panel print-hide"
      aria-label="Educational sponsorship"
      data-placement={path === '/' ? 'home-end' : 'library-end'}
    >
      <small>Educational sponsorship</small>
      <strong>{name}</strong>
    </aside>
  )
}
