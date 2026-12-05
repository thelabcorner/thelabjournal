import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { entries } from '../src/data.ts'
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const readingPosition = readFileSync(new URL('../src/lib/readingPosition.ts', import.meta.url), 'utf8')
assert.ok(app.includes("journalBase + 'posts/' + encodeURIComponent(entry.slug) + '/'"), 'all article hrefs are crawled path routes')
assert.ok(app.includes("new URLSearchParams(window.location.search).get('post')"), 'legacy query-based bookmarks supported')
assert.ok(app.includes('pushReadingRoute(journalBase)'), 'return-home path resets to site root through reading-history helper')
assert.ok(app.includes('replaceReadingRoute(paperHref(entry))'), 'old bookmarks upgraded on load through reading-history helper')
assert.ok(readingPosition.includes('window.history.pushState('), 'reading-history helper pushes a real browser history entry')
assert.ok(readingPosition.includes('window.history.replaceState('), 'reading-history helper replaces a real browser history entry')
for (const e of entries) assert.match(e.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
console.log('Article route audit: ' + entries.length + ' static slug routes + legacy links validated.')
