# Bharat Study Hub

**One Nation. All Boards. Free Education.**

A local-first school study library built with React, TypeScript, Vite and Tailwind. The production build renders a separate HTML document per route. Students need no account, contact details or payment. The interface is in English. The medium selector filters known resources and includes a Hindi lesson.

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
| Reader, original diagrams and scoring | `src/Reader.tsx`, `src/Tools.tsx`, `src/MathLine.tsx` |
| Build, offline and security policy | `src/prerender.tsx`, `scripts/worker.js`, `scripts/headers.mjs` |
| Administration and research | `scripts/admin.mjs`, `scripts/verify.py`, `scripts/coverage.mjs` |
| PostgreSQL and tests | `db/001_catalog.sql`, `tests/` |

No paid API, analytics, remote font, live database or ad client is required. Production readiness still depends on content review, operator configuration and the outstanding checks in TASKS.md.
