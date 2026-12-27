# Maharashtra study rooms

## Subject sections and quizzes

Run npm run coverage before tests to generate individual chapter payloads. npm run dev and npm run build do this automatically. data/chapters.json is the ordered index. Every study record resolves to an edition ID and one-based position. data/editionOrder.json protects those mappings from accidental reordering. Inspect SUBJECT_MATRIX.json and run node tests/curriculum.mjs --strict to see the remaining completion blockers. The normal integrity test permits explicitly missing material.

Start at /class/8 or /boards/msbshse. See [coverage](MH_TRACKER.md), [remaining work](TASKS.md) and [verification](TEST_REPORT.md). Use [RESUME.md](RESUME.md) for data checks and the staged preview build.

# Bharat Study Hub

**One Nation. All Boards. Free Education.**

A local-first school study library built with React, TypeScript, Vite and Tailwind. The production build renders a separate HTML document per route. Students need no account, contact details or payment. Students can use English, Hindi or Marathi controls independently of the language of a book. See [coverage](CONTENT_COVERAGE.md) for the exact content inventory.

## Phase 2

- Open `/ncert-class-10-maths` to move between the 14 indexed chapters in the 2026–27 English reprint. The notes, questions and solutions are original and awaiting teacher review.
- Use `/boards/msbshse` for the Maharashtra shelf, `/boards/cbse` to filter the official curriculum and paper index, and `/calculators` for graphs, scientific calculations, marks, unit conversion and the periodic table.
- Pick a subject at `/mock?exam=jee-main`. The local timer continues across refreshes. Return to `/progress` to resume a chapter or review recent mistakes. All seven tracks use short independent practice sets.
- Run `npm run editor` only from a private local checkout. Its session key is printed in that terminal. See [staff operation](DATABASE_SCHEMA.md) for access restrictions and the publication workflow.

## Run the site

Use Node 24 and npm. No environment variables are needed for the private preview.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:3000 in a local browser. Service workers require localhost or HTTPS. For code editing, `npm run dev` serves Vite on loopback. Use the production server to test the PWA and error statuses.

## Try a lesson

1. Open **Boards → CBSE → Class 10 → Science** and choose **Electricity and Ohm’s law**.
2. Adjust the resistance. Use **Save offline**, then visit **My Study → Offline library** with the network disabled.
3. Choose **Practise MCQs**, submit and review explanations. Timed tests submit automatically. The seven competitive tracks are short independent drills.
4. Open **Study Materials → Practice papers** and filter by class. Use the browser print dialog to print or save as PDF. Published books remain on their publishers’ sites.

## Where to look

- [Coverage](CONTENT_COVERAGE.md) and [source register](SOURCES.md) distinguish verified URLs from unresolved availability checks, directory entries and independent teaching content.
- [Admin and database](DATABASE_SCHEMA.md) covers local editing, bulk import, link checking and optional PostgreSQL.
- [Deployment](DEPLOYMENT_GUIDE.md) covers private and public modes, static hosting and Search Console.
- [Test report](TEST_REPORT.md), [security report](SECURITY_REPORT.md) and [limitations](KNOWN_LIMITATIONS.md) describe the release boundary.
- [Progress](DEVELOPMENT_PROGRESS.md), [priorities](TASKS.md) and [resume instructions](RESUME.md) support future work.

## Project map

| Area | Files |
| --- | --- |
| App shell, home and design tokens | `src/App.tsx`, `src/ui.tsx`, `src/style.css` |
| Content model, search and selection | `data/`, `src/catalog.ts`, `src/Discover.tsx` |
| Reader, original diagrams and scoring | `src/Reader.tsx`, `src/Tools.tsx`, `src/MathLine.tsx`, `src/Experiments.tsx` |
| Build, offline and security policy | `src/prerender.tsx`, `scripts/worker.js`, `scripts/headers.mjs` |
| Administration and research | `scripts/admin.mjs`, `scripts/verify.py`, `scripts/coverage.mjs`, `scripts/editor.mjs`, `scripts/cbse_catalog.py` |
| PostgreSQL and tests | `db/001_catalog.sql`, `db/002_staff.sql`, `tests/` |

No paid API, analytics, remote font, live database or ad client is required. Production readiness still depends on content review, operator configuration and the outstanding checks in TASKS.md.

## Shared development

Start with [agent instructions](AGENTS.md), [project status](PROJECT_STATUS.md), and the [handover](HANDOVER.md). The [changelog](CHANGELOG.md) records shipped checkpoints. Run npm run lint for formatting and script syntax checks.

## SSC maths study room

Open /class/10?board=MSBSHSE and choose Mathematics I or II. See QUALITY_REPORT.md and PROGRESS.json for scope. Use Node 24 and run npm run study, npm run coverage and npm run test:study. The production build automatically runs the study validator.

For a reviewed update place private .json files or .md files with fenced json blocks in .cache/study-inbox and run npm run study:queue. Alternatively run npm run study -- path/to/batch.json. Each object may contain arrays named Notes, Quiz, Solutions and Papers matching data/ssc*.json. Pair new notes with a quiz in the same batch. The study importer targets already indexed English Maharashtra textbooks. Add source-backed textbook and chapter records through the existing catalogue workflow first. Supply the exact exercise list in data/sscSets.json before adding solutions. Never import a research dump directly.

The queue tracks file hashes in its local .checkpoint.json and retries failed files once per run. Inspect blocked entries, correct the source and rerun. Identical records are skipped. Conflicts require manual review. Version changes through Git and review diffs before publishing. This is a local authoring tool for trusted editors. Markdown is a transport for structured data and never rendered as arbitrary HTML.
