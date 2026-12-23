# Local catalogue and optional database

## Live path

The website reads the reviewed JSON catalogue at build time. Source URLs are never fetched by the reader on behalf of students. An external link opens the original destination. The Vite loader excludes unpublished entries. No database credentials are built into JavaScript.

| File | Contents |
| --- | --- |
| data/boards.json | Stable ID, region, directory name, site URL, study shortcuts, evidence URL and review date |
| data/resources.json | Publisher reference, board or exam, grade list, medium list, stream, subject, chapter, year, category, licence and review data |
| data/lessons.json | Original text, source key, class, subject, medium, worked example, written prompt, solution, formula and MCQs |
| data/exams.json | Exam ID, preparation guide, lesson references, minutes and question bank |
| data/checks.json | URL-keyed availability result with time and HTTP status where observed |
| data/domains.txt | Allowed HTTPS hosts for staff-initiated metadata checks |

An empty grade, stream, year, language or chapter denotes an unspecified or collection-wide value. It does not mean that every combination exists. The source ID connects each study module to a syllabus or suggested reading. Markdown paragraphs and **bold** text are rendered as React text nodes. Formulas use KaTeX with trust disabled. Answers use zero-based choice indexes.

## Staff operation

The administrator interface is a local command-line tool. The staff operating-system account controls access. Use a private checkout. The web server serves only `dist`. No web admin login, public upload handler or database key is shipped.

```sh
npm run admin -- validate
npm run admin -- list boards
mkdir -p .cache
node scripts/admin.mjs show lessons electricity > .cache/electricity.json
npm run admin -- backup
npm run admin -- history
```

To edit a record, modify a copy in that folder, preserve its ID, then run `npm run admin -- update lessons .cache/electricity.json`. Use the same flow with `boards`, `resources` and `exams`. Classes and subjects are managed through the grade and subject fields, chapter MCQs through the lesson’s questions and mock questions through the exam bank. An update to a live record changes the next build. Keep the checkout private until the change is approved.

## New material

1. Check official publisher identity, reuse conditions, language, class, session, access and board applicability. Add only reviewed public HTTPS hostnames to `data/domains.txt`. Keep references link-only. Never paste protected course content into notes.
2. Use `show` for a row to see the exact shape. Prepare a JSON object or array under 4 MB. Choose new IDs. For original lessons, author the material and record the reviewer’s status. Provide four distinct options, a valid answer index and an explanation for each MCQ.
3. Run `npm run admin -- import resources .cache/links.json`. Imports start as drafts. Use `lessons`, `boards` or `exams` for other collections. A repeated ID or duplicate source URL is rejected.
4. Run `npm run audit:links`. Python 3 checks robots rules before fetching up to 2 KB of each page for availability, without following redirects or mirroring documents. It works on four separate hosts at a time, spaces requests per host, and stops on a rate-limit response. Each finished host batch is saved atomically. Rerun to resume. Recent checks are reused for seven days. `MAX_DAYS=1 npm run audit:links` shortens this interval.
5. Review metadata and actual contents separately. Publication of new resource rows requires a reachable check. Set `ID` to the actual record ID, then use `npm run admin -- publish resources "$ID"` or `npm run admin -- unpublish resources "$ID"`. Unpublish dependants first. Run the coverage generator, build and tests before committing a release.

Staff can receive an exported feedback file with `npm run admin -- receive .cache/study-feedback.json` and inspect `npm run admin -- reports`. Audits, feedback and backup snapshots are stored under `reports-private/` with restricted local permissions. Do not commit this directory. Use Git history for field-level changes. To restore a snapshot, compare each top-level collection to the current JSON and restore approved rows with the CLI or from a reviewed Git commit.

## Optional PostgreSQL

The site currently uses the JSON path. The migration prepares an empty schema for a future server integration. It does not synchronize an external project or migrate private student state.

For an existing authorized Supabase PostgreSQL project or a local PostgreSQL 15+ database with the roles `anon` and `authenticated`, run `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/001_catalog.sql` once as the database owner. Supply that variable through a private shell or secret store. Never prefix it with VITE_. Test in an isolated database first.

The course table normalizes academic years, classes, languages, streams, subjects and board or exam scope. Chapters contain topics. Source rows reference licences, and resource rows connect to courses through a join table. Specializations hold notes, textbooks, formulas and videos. Questions reference either a topic or an exam, answers reference questions and mock tests order them through a join table. Verification records are separate from reports and staff audits.

All tables use row-level security. Unprivileged roles can select published boards, exams and checked resources only. The remaining tables have no browser grants. The partial unique index permits at most one correct option. The local validator also requires one correct answer. No production write provider or anonymous reporting RPC is configured. Run `node tests/database.mjs` to repeat the disposable PGlite test.
