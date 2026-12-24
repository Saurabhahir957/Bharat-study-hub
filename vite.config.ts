import { defineConfig, type Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
// Prevent draft data and obsolete link audits from entering public bundles.
let browserBuild = false
const publicCatalogue: Plugin = {
  name: 'public-catalogue',
  enforce: 'pre',
  configResolved(c) {
    browserBuild = c.command === 'build' && !c.build.ssr
  },
  load(id) {
    if (browserBuild && /\/data\/(lessons|resources|checks|chapters)\.json$/.test(id))
      return /(chapters|checks)\.json$/.test(id) ? '{}' : '[]'
    if (!/\/data\/(lessons|resources|boards|exams|checks)\.json$/.test(id)) return
    const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'))
    const active = (r: { published?: boolean }) => r.published !== false
    if (id.endsWith('/checks.json')) {
      const visible = new Set(
        ['boards', 'resources'].flatMap((t) =>
          read('data/' + t + '.json')
            .filter(active)
            .map((r: { url: string }) => r.url),
        ),
      )
      return JSON.stringify(
        Object.fromEntries(Object.entries(read(id)).filter(([url]) => visible.has(url))),
      )
    }
    return JSON.stringify(read(id).filter(active))
  },
}
export default defineConfig({
  plugins: [publicCatalogue, react(), tailwind()],
  server: {
    host: '127.0.0.1',
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/reports-private/**',
        '**/db/**',
        '**/scripts/**',
      ],
    },
  },
  build: { assetsInlineLimit: 0 },
})
