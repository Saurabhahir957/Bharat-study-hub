import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
// Exercise release metadata in a disposable build, never replace private preview files.
const here = process.cwd()
const dir = resolve('.cache/release-qa')
mkdirSync(dir + '/dist', { recursive: true })
mkdirSync(dir + '/.build', { recursive: true })
mkdirSync(dir + '/scripts', { recursive: true })
for (const file of ['scripts/worker.js', 'scripts/headers.mjs', 'dist/assets'])
  cpSync(file, dir + '/' + file, { recursive: true })
writeFileSync(dir + '/dist/index.html', readFileSync('index.html'))
process.env.SITE_URL = 'https://study.example.org'
process.chdir(dir)
await import(here + '/.build/prerender.js')
const page = (file) => readFileSync('dist/' + file, 'utf8')
assert.match(page('index.html'), /rel="canonical" href="https:\/\/study.example.org\/"/)
assert.match(page('robots.txt'), /Allow: \//)
assert.match(page('learn/bhinn/index.html'), /hreflang="hi-IN"/)
assert.match(page('learn/bhinn/index.html'), /hreflang="en-IN"/)
assert.match(page('sitemap.xml'), /boards\/cbse/)
assert.match(page('learn/polynomials/index.html'), /noindex/)
assert.ok(!page('sitemap.xml').includes('/bookmarks'))
assert.match(page('search/index.html'), /noindex/)
console.log('PASS public release metadata, multilingual alternatives and sitemap exclusions')
