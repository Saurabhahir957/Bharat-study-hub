# Test report · 23 December 2026

Tested locally with Node 24.22.3 and Playwright driving the installed headless Chromium. The working directory was /workspace/bharat-study-hub. The companion QA archive contains browser logs, the dependency audit, the final Lighthouse JSON, sample print outputs and screenshots. The preview uses the production bundle with indexing disabled.

| Check | Observed result |
| --- | --- |
| npm run build | Passed catalogue validation, TypeScript and both Vite builds. 136 routes plus a custom 404 |
| npm test | Passed all 136 HTML checks, unique titles, required metadata, CSP, 4,474 internal anchor occurrences, restricted paths and unsupported POST |
| npm run test:sweep | Loaded all 136 pages in Chromium with rotating widths and checked for a single H1, body overflow, console exceptions and lesson math. No failures |
| Student flows | Passed CBSE → Class 10 → Mathematics → Real numbers, focus, bigger text, saved bookmarks and completion after reload |
| Search | Passed autocomplete, misspelling, Hindi matching, empty state, reset, stream selection and textbook destination |
| Offline | Saved a lesson through IndexedDB and the service worker, disabled network, opened the library and verified lesson text and KaTeX |
| Learning tools | Verified diagram value update, 1/2 scoring, correct answer text, single-question retry, JEE Main auto-submit at simulated expiry, flashcards, planner add/reload/check/delete and persistent theme |
| node tests/exports.mjs | Downloaded and read the original Markdown notes. Printed a lesson and a six-section filtered Class 10 science practice paper to PDF. Verified custom 404 and absence of active sponsorship |
| Feedback | Verified JSON download with no transmission |
| Accessibility | axe-core WCAG 2.0/2.1 A and AA tag subset across seven viewport/page combinations reported zero violations. Skip link and Escape were exercised. No console errors on the final standard flows |
| npm run test:data | Passed CLI validation, duplicate rejection, import, editing, publish/unpublish, private report handling and backup in a temporary copy |
| PostgreSQL | Applied the migration to PGlite. Checked uniqueness, class bounds, publication constraints and denied private reads/writes under anon and authenticated roles |
| npm run test:seo | Disposable release-mode render generated 96 indexable URLs. Verified canonical metadata, Hindi/English alternatives, crawl settings and exclusions |
| npm audit | Zero known findings across all severity levels for the installed dependency lock |
| External availability | 60 of 76 resources returned HTTP 200, 14 robots checks inconclusive, one redirect and one pending. See SOURCES.md for the separate board portal audit |

## Rendering

Screenshot review checked the original study illustration, class-stage artwork, labels, reading order, theme colors, content fit, compact navigation and equation rendering. The home layout places search before class selection. The narrow layout keeps controls above the illustration. Independent mobile and tablet captures show the student art and class cards clear of the search box. The initial mobile prompt clipped, the senior-class label touched its artwork, an embedded font conflicted with CSP, and medium-width artwork crossed the search bounds. These were repaired. The final width sweep returned no overlap or overflow errors.

| Screenshot | Viewport | View |
| --- | --- | --- |
| desktop.png | 1440 × 960 | Light home |
| laptop.png | 1280 × 860 | Home and school stages |
| tablet.png | 768 × 1024 | Two-column class grid |
| mobile.png | 375 × 812 | Compact home and bottom navigation |
| classes.png | 390 × 850 | CBSE Class 10 filters |
| reader.png | 1280 × 940 | Electricity reader and rendered equation |
| dark.png | 1024 × 900 | Dark home |

Widths checked programmatically on the homepage were 320, 360, 375, 390, 430, 600, 740, 741, 768, 880, 881, 970, 1024, 1041, 1100, 1190, 1191, 1280, 1440 and 1600 CSS pixels. The tests use reduced motion. Static review covered App, ui, Discover, Reader, MathLine, Tools, Sponsorship and the shared stylesheet. The route switch and catalogue are separate from the reader and local tools. The shared stylesheet owns the color and spacing system. Formula code is loaded on demand. The current search module still ships the full catalogue to every page. Splitting it is a scale-up task.

## Mobile Lighthouse

Lighthouse 13.9.1 against the local production homepage reported performance **99**, accessibility **100**, best practices **100** and SEO **66**. The private robots configuration prevented the crawlability check from passing. There is no measured public-host SEO score. First contentful paint was 1.2 s, largest contentful paint 2.1 s, cumulative layout shift 0 and total blocking time 30 ms. The earlier mobile run scored 91 for performance before image and cache changes. These are individual synthetic runs, not traffic measurements.

The final main JavaScript asset is about 113 kB gzipped per Vite. The preview server itself serves uncompressed files. Use host compression in production.

## Limits

There was no physical device, Safari, Firefox, human screen-reader, live database, live search indexing, formal accessibility certification or external load test. Automated tests validate implementation behavior. They cannot certify teaching accuracy or current board recognition.
