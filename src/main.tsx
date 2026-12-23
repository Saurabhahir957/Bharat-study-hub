import { hydrateRoot, createRoot } from 'react-dom/client'
import { App } from './App'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
const root = document.getElementById('root')!
const path = location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '') || '/'
const page = <App path={path} />
if (root.hasChildNodes() && root.dataset.path === path) hydrateRoot(root, page)
else createRoot(root).render(page)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js').catch(() => {})
