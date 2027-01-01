# Maharashtra release · 26 December 2026

## Current Electricity · Class 9

Passed the isolated import, production build, typecheck, lint, test:study, mh-content, test:data and test:seo. node tests/current-electricity.mjs verified all 29 displayed answers and links, the three initial diagrams, all four switch states, reset, quiz explanations, marking key and widths 320, 768 and 1366 in Chromium. node tests/grade-science.mjs rechecked 17 selections across 12 grades and printed them. The earlier full-site sweep predates this chapter.

## Science and measurement · 2027-01-01

Two isolated dry runs passed before applying each backed-up import. Existing expansion records and prior grade 8 answers were compared with 3149f93 and retained. TypeScript and staged production build passed. See tests/grade-science.mjs for exercise order, numeric regression, diagram and print checks. Passed npm run lint, npm run test:data (local database fixtures), npm run test:study, node tests/science.mjs, node tests/ssc-inventory.mjs, node tests/mh-content.mjs, node tests/inventory.mjs, npm run test:seo and node tests/grade-science.mjs. Chromium opened 16 selected lessons across grades 1–12 and checked mobile width, mapped answer counts and nine diagram placements. The 172-page combined print export contained the beginning of every new answer and no blank pages.

Passed npm test (167 routes and 6,310 internal link checks) and node tests/mh-ui.mjs (12 grades at four widths). A visual inspection exposed collapsed SVG coordinates with reduced motion enabled. Scoped transform suppression to hover effects, rebuilt and reran the grade export with distinct-label position checks. The first expansion run timed out on navigation during the rebuild. Rerun with a 45-second navigation limit. The full rerun passed for 38 guides, 376 quiz responses, 38 marking keys, 853 expansion answers and 849 SSC mathematics answers. The independent checklist passed filtering and width checks at 320, 768 and 1440 pixels.

## Class 10 Science and Technology II · English

Both isolated content imports succeeded before application. node tests/science.mjs checked the exact PDF page for every Science II answer, ordered chapter mappings, MCQ prompt uniqueness, marks totals and solar panel calculation. Compared all earlier expansion records with 9ede571 and confirmed preservation. Build via sh scripts/build-preview.sh passed typecheck and rendered 167 routes plus the error page. Local Chromium generated a 134-page export, with every Part II answer prefix present and no blank pages.

Passed npm run lint, npm run typecheck, npm run test:data (local PostgreSQL fixtures), npm run test:study, npm run test:seo, npm test, node tests/ssc-inventory.mjs, node tests/inventory.mjs, node tests/mh-content.mjs, node tests/mh-ui.mjs and node tests/expansion.mjs. Chromium verified 543 expansion answers and links, 246 quiz responses, 25 notes and marking keys plus 849 SSC maths answers. The suite checked 167 routes, 6,189 internal links and 12 Maharashtra class pages at four widths. Sampled axe checks reported no issues. No external deployment test or teacher sign-off.

## SSC Science and Technology I · chapters 3–10

Production build, formatting, data and database fixtures, study import, SSC inventory, Science I, Maharashtra content, inventory and public metadata checks passed. The science test checks chapter counts and source ranges and independently calculates selected results. Chromium exported ten chapter PDFs containing all 263 answer prefixes. Combined output had 142 nonempty pages. PDF text checks do not constitute independent academic review. Browser checks passed for 167 routes and 6,189 internal link checks, Maharashtra navigation, 290 expansion answers, 146 quiz selections, 15 notes and paper keys, and the 849 SSC mathematics answers. No reported page errors or findings in sampled axe checks.

## Science I · 28 December 2026

Passed staged npm run build with typecheck, npm run lint, npm run test:study, npm run test:data, npm test, npm run test:seo and git diff --check. Also passed science, ssc-inventory, mh-content, inventory and expansion tests. The site suite checked 167 routes and 6,189 internal links with no sampled axe or console errors. The expansion browser run checked all 849 SSC mathematics answers and 88 extension answers including 61 Science I entries, seven guides, 66 MCQs and seven marking keys. Printed Gravitation PDF includes first and last responses. Source URL checks cover matching page anchors, not fresh network probes of all third-party resources. Browser coverage is Chromium only.

## SSC Mathematics Part II · seven chapters

Passed isolated imports, inventory, staged build with typecheck, lint, test:data, test:study, mh-content, test:seo, npm test, mh-ui, expansion and diff checks. The Class 8 chapter sweep now returns from Solutions to Notes before Next and includes the extended bank. All 84 English guides passed. Chromium verified all 849 SSC maths prompts, answers and source hrefs. Seven pie charts sum to 360 degrees each. The publisher files were consulted locally only.

## Mathematics Part I · numbered exercises

Passed isolated dry run, coverage, curriculum checks, TypeScript, lint, test:data, test:study, mh-content, staged production build and git diff --check. Chromium tests/expansion.mjs checked all 456 SSC question and answer pairs plus cross-grade records, quiz, filtering and PDF printing.

## GST batch · 27 December 2026

Passed isolated import, curriculum integrity, staged production build including typecheck, lint, test:study, test:data, npm test and git diff --check. Chromium tests/expansion.mjs checked all 283 SSC prompt and answer pairs in the rendered reader, 27 cross-grade answers, 46 quiz questions, five paper keys, filtered PDF text, navigation and mobile overflow. The site suite passed 167 routes and 6,189 links with no sampled axe findings or console errors. This is a functional check. Independent academic review remains open.

## Reader and browser checks · 27 December 2026

Passed npm run typecheck, npm run lint, npm run test:study, npm run test:data, node tests/mh-content.mjs, node tests/import-expansion.mjs, npm run coverage, npm run build via sh scripts/build-preview.sh, npm test and git diff --check. Chromium passed tests/sections.mjs, tests/mh-ui.mjs, tests/ssc.mjs and tests/expansion.mjs. Verified 267 SSC answers, 72 SSC quiz responses, 27 other new answers, 46 new quiz responses and five new marking keys. PDF text included the selected answer and excluded an unrelated answer. The first npm test caught React error 418 on the companion reader. Including the lesson edition index fixed the mismatch. Rerun passed all 167 route checks and 6,189 internal link checks with no console errors or sampled axe findings. Checks do not establish all external link availability or academic sign-off.

## Biology and combined coverage

Chromium passed node tests/biology.mjs at 320, 375 and 1440 pixels, including the comparison table, diagram toggle, 28 answer panels, a perfect 10-question quiz and both paper keys. node tests/sections.mjs, npm run test:study, npm run lint, npm run typecheck and the staged production build passed. node tests/curriculum.mjs confirmed 118 populated chapters and 20 subject banks. The strict completion test correctly remains red. The preceding d0fc2ce browser run passed 167 routes and 5,768 internal links, with zero logged browser errors. The SSC rerun checked all 166 worked maths answers and 72 SSC questions.

## Subject sections and quizzes

Passed npm run lint, npm run test:data, npm run test:study, npm audit (zero findings), node tests/mh-content.mjs, node tests/curriculum.mjs, production build (167 routes), inventory and SEO. Chromium passed tests/sections.mjs, tests/mh-ui.mjs, tests/mh-marathi.mjs and tests/ssc.mjs (122 SSC solutions and 72 original SSC quiz answers). The initial accessibility harness needed an explicit browser context. The corrected run passed. node tests/curriculum.mjs --strict fails on real gaps, including 789 entries lacking notes or a quiz, 801 without solutions and 46 of 65 inventoried sets without worked answers.

## Chapter 1 exercise checkpoint

npm run lint, npm run test:study, npm run test:data, node tests/mh-content.mjs and the staged production build passed. node tests/ssc-linear.mjs checked all six exercise filters, all 66 Chapter 1 solution panels and source URLs, collapse and expand controls and overflow at 320, 768 and 1440 pixels.

## 27 December 2026 · SSC update

The SSC batch is documented in QUALITY_REPORT.md. Run node tests/ssc.mjs and node tests/ssc-capture.mjs against port 3000 after the staged build.


The results below apply to the current build. The older Phase 2 report further down records a separate snapshot.

- The staged build ran validation, TypeScript and both Vite builds, then rendered 167 routes and a custom 404. The deployment inventory and public-origin metadata test passed. The fixture produced 69 indexable routes. The actual private build disables indexing.
- On the non-loopback address, the Class 8 route, a science lesson link, Maharashtra board page and service worker returned 200. The admin path returned 404. The external authenticated gateway was not independently tested.
- The publisher checks returned nonempty HTTP 200 PDF signatures for all 27 additions. These checks establish response type at inspection time. The year prescription and complete mapping require human source review.
- `node tests/mh-content.mjs` passed 84 guides, 149 selected answer references, 168 multiple-choice questions, 252 other interactive items and 121 arrangements of 168 written questions. Some answers were independently recomputed. See [review scope](docs/mhReview.md) and [marking](docs/mhAssessment.md). Earlier checkpoints in data.log show the initial smaller set.
- `node tests/mh-chapters.mjs` opened all 84 indexed English-medium Class 8 units in order at 360 px in Chromium. Each objective and expected exercise count matched. It observed 32 diagram placements, no page overflow in the guide checks, no console errors and no HTTP failures on requested local assets.
- `node tests/mh-ui.mjs` passed for all twelve class selectors at 320, 375, 768 and 1440 px. It exercised Marathi search, independent study material in five subjects, quiz feedback and recovery, missed-answer revision, bookmarking, reading mode, answer expansion, a diagram control, dark mode, textbook links, printable marking keys and a PDF export. The five WCAG 2.0/2.1 A and AA axe samples reported zero findings after the font-size label correction. Browser checks exercised selected flows and did not open every external PDF.
- The earlier local PostgreSQL, role separation, CLI, private editor and dependency audit checks passed. No live Supabase instance was used. No vulnerabilities were reported by npm audit at the time of the check.
- The Class 8 HTML file measured 93,966 bytes before compression and 22,501 bytes with Python gzip. The 18 Maharashtra content chunks totalled 99,764 bytes using the same compression and were excluded from service worker precaching. These are file sizes. A full network waterfall, current Lighthouse score, Firefox, WebKit, screen reader and physical device checks for the new rooms are outstanding.

The regression run at the interruption passed the interactive flows then timed out during the accessibility sweep. The migration rerun used a DOM readiness wait and a separate navigation timeout. It passed all 167 routes, 5,768 internal link occurrences, student flows and 11 accessibility samples. The rerun recorded zero browser errors and zero axe findings.
# Phase 2 verification · 24 December 2026

Checks ran against the local production build. The QA archive contains machine output, screenshots, two example print exports and the Lighthouse reports. See [RESUME.md](RESUME.md) for commands and [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md) for the scope of this release.

## Build, data and editorial controls

| Check | Result | Evidence |
| --- | --- | --- |
| `npm run test:data` | Passed catalogue validation, CLI import and update, duplicate checks, review history, private reports and backups. Both SQL migrations passed in PGlite including role, write and publication restrictions. Staff authentication used a local identity fixture. | test-data.log |
| `npm run test:editor` | Passed loopback editor authentication, bad origin rejection, invalid uploads, chapter relationship checks, CSV draft creation and backup. | editor.log |
| `npm run coverage` | Regenerated coverage and publisher lists from local data. The 1,460 source records include two broken links excluded from publication. | coverage.log and CONTENT_COVERAGE.md |
| `npm run build` | Passed validation, TypeScript, client and server bundles, static generation of 167 routes plus custom 404. | build.log |
| `npm run test:seo` | Passed isolated public-origin fixture with 69 indexable routes, canonical and language metadata, and sitemap exclusions. Indexing remains off in the delivered build. | seo.log |
| `node tests/inventory.mjs` | Checked 309 deployment files, 14 referenced index files, all 1,458 visible listings in search, exclusions, board isolation, one full lesson per reader, 14 ordered NCERT maths chapters, 668 contents entries and 212 distinct question texts with answers and explanations. | inventory.log |
| `npm audit --audit-level=moderate` | Reported zero known vulnerabilities at check time. | audit.log |

## Browser and export tests

- **Chromium regression suite** · `npm test` passed for 167 rendered pages and 5,749 internal link occurrences. Checked titles, response headers, forbidden paths and error responses. Exercised board to reader navigation, Unicode and fuzzy search, medium and stream controls, equations, focus, bookmarking, diagram interaction, IndexedDB and offline lesson retrieval, scoring, timed submission, retry, flashcards, planner, theme and feedback export. The suite recorded zero browser errors.
- **Accessibility** · axe reported zero findings across 11 page and viewport combinations using WCAG 2.0 and 2.1 A and AA tags. This sample does not establish full conformance. Manual keyboard, screen reader and physical-device coverage remains incomplete.
- **Cross-browser feature tests** · `npm run test:phase2` passed in Chromium 156.0.8078.79, Firefox 162.0.1 and WebKit 27.2 at 390 × 870. These flows included search suggestions, NCERT progress, paper filtering, distinct flashcards by edition, Maharashtra chapters, CBSE session selection, calculators, element lookup, scoring with deductions, flags, refresh recovery, seven-day planning, Hindi and Marathi controls and a separately selected English study medium.
- **Route sweep** · `npm run test:sweep` passed on Chromium. All 167 routes loaded at 320 px and were resized to 768, 1,440 and 1,920 px. Checked horizontal overflow, a single main heading, image alternatives, basic control labelling, mathematical rendering on lessons, browser errors and failed requests. Additional homepage geometry checks at 21 widths from 320 to 1,920 px found no tested overlaps or overflow.
- **Exports** · `node tests/exports.mjs` passed the Markdown content check, absence of sponsor placements in the reader, print layout, six-section science practice set and missing page response. The archive includes electricity.pdf and practice.pdf.
- **Visual review** · `npm run capture` produced 14 PNGs. Reviewed representative desktop, tablet and phone layouts including the NCERT course, the Maharashtra selector, reader and calculators. Earlier review led to separate Maharashtra grade shortcuts and removal of duplicate controls. The final screenshots include light and dark modes.

Initial runs exposed an accessible name mismatch and timing-sensitive navigation on a busy test host. Fixes preserved the visible class text, waited for content, math fonts and search filters, and allowed a longer readiness timeout. The final results above come from reruns. The full route sweep and axe checks ran in Chromium only.

## Lighthouse mobile measurements

Each row is a single Lighthouse 13.9.1 mobile run on localhost after the automated browser suites finished. LCP measures largest contentful paint. TBT measures total blocking time. Scores are out of 100.

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 53 | 100 | 100 | 66 | 4.09 s | 4.91 s |
| Maharashtra board | 53 | 100 | 100 | 66 | 3.92 s | 4.14 s |
| Gravitation reader | 69 | 100 | 100 | 66 | 1.53 s | 4.39 s |
| JEE Main guide | 69 | 100 | 100 | 66 | 1.53 s | 4.57 s |

The noindex directive in the private build failed the crawlability audit as intended. Public SEO still needs measurement at the final origin. Blocking times are high. Lighthouse warned about a slower than expected CPU on the board, reader and exam runs. Prioritize profiling script execution and hydration and testing on low-end physical devices. These measurements provide lab data only. The archive includes the raw reports in lh-home.json, lh-board.json, lh-reader.json and lh-exam.json.

## Verification limits

The local checks did not certify board recognition, publisher rights or the accuracy of answers. Of 1,458 searchable external listings, 396 directly returned successful responses, 997 had no direct check, 62 had inconclusive robots checks, two remained pending and one redirected. Two broken references were excluded from search. No live Supabase instance was connected. No paid service, public site or advertising was activated.

## GitHub migration checks · 26 December 2026

- The complete pre-edit checkout archive, history bundle and patch for eight uncommitted documents were read back successfully. Checksums matched.
- The local history and staged changes were checked for excluded paths and common credential patterns. No matches were found. The data uses external official PDF links.
- Formatting and syntax checks passed. The isolated production build passed TypeScript and rendered 167 routes plus the custom 404. The inventory check passed for 331 files in the running build.
- Class 8 content, CLI validation, local PostgreSQL roles, the private editor, public-mode SEO and dependency auditing passed. npm audit reported zero known vulnerabilities. Publisher reachability uses the verified audit cache from this Maharashtra release.
- GitHub authenticated a push dry run to an initially empty public repository. The dry run sent no project files. External preview gateway access from the owner's device remains unverified.

## Marathi Class 8 continuation

The staged TypeScript and production build passed with 167 routes plus 404. Formatting, syntax, coverage and content checks passed. The existing 27-edition audit cache remained valid for the added contents entries.

The Class 8 inventory now indexes 207 entries. The content suite checked 92 guides, 157 selected answers, 184 MCQs, 276 other interactive items and 129 arrangements using 184 distinct written questions. The independent Marathi data checks recomputed selected answers, validated edition-specific page links and checked paper scoring.

`node tests/mh-marathi.mjs` passed against the staged build. Chromium verified notes, solutions, marking keys, language attributes, Devanagari digit input, a 5/5 score after refresh, the chapter 9 textbook-only state and both newly indexed Marathi books. No overflow or browser errors were observed in the tested sections at 320, 375 or 1,440 pixels. Current session applicability and Marathi educator review remain pending.

The second batch passed the 19 subject bank scope checks, lint and staged production build. tests/sections.mjs verified the combined English maths bank (78 items), expired deadline recovery and each of the six quadratic practice set filters.
