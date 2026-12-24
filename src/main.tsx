import { codes, locale, tr } from './i18n'
import { hydrateRoot, createRoot } from 'react-dom/client'
import type { ClientData } from './catalog'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
const root = document.getElementById('root')!
const path = location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '') || '/'
async function boot() {
  const tag = document.getElementById('study-data')
  if (tag) {
    type Chunk = Array<[number, ClientData['resources'][number], string]>
    const data: Omit<ClientData, 'resources'> & { files: string[]; inline: Chunk } = JSON.parse(
      tag.textContent!,
    )
    const parts = await Promise.all(
      data.files.map(async (url) => {
        const response = await fetch(url)
        if (!response.ok) throw Error('Missing index')
        return (await response.json()) as Chunk
      }),
    )
    parts.push(data.inline)
    const resources: ClientData['resources'] = []
    for (const [, r, status] of parts.flat().sort(([a], [b]) => a - b)) {
      resources.push(r)
      data.checks[r.url] = { status }
    }
    globalThis.studyData = { ...data, resources }
  }
  const { App } = await import('./App')
  const page = <App path={path} />
  document.documentElement.lang = codes[locale]
  if (!locale && root.hasChildNodes() && root.dataset.path === path) hydrateRoot(root, page)
  else createRoot(root).render(page)
  document.documentElement.dataset.ready = 'true'
}
boot().catch(() => {
  const msg = document.createElement('p')
  msg.role = 'alert'
  msg.textContent = tr('Unable to load study tools. Check your connection and reload.')
  root.prepend(msg)
})
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js').catch(() => {})
