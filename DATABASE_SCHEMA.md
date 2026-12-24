# Local catalogue and optional database

## Live path

The website reads the reviewed JSON catalogue at build time. Source URLs are never fetched by the reader on behalf of students. An external link opens the original destination. The Vite loader excludes unpublished entries. No database credentials are built into JavaScript.

| File | Contents |
| --- | --- |
| data/boards.json | Stable ID, region, directory name, site URL, study shortcuts, evidence URL and review date |
| data/resources.json | Publisher reference, board or exam, grade list, medium list, stream, subject, chapter, year, category, licence and review data |
| data/chapters.json | Publisher resource ID mapped to an ordered array of unit numbers and source titles. Part numbering may restart within a book. |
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

## Visual editor

Run `npm run editor` on a private workstation. Open the printed loopback URL in a browser on that machine and enter the one-session key from the terminal. Stop with Ctrl+C. Never forward the port or include these files in a static deployment. Staff access is local and the private folder must be owned by that OS user with mode 0700.

Use the collection picker and search to review one JSON record at a time. Add a new subject through a resource or lesson. Add questions through its questions array. The **Import drafts** action accepts an object or an array. CSV requires exact field-name headers and valid JSON inside cells for grades, languages, refs, questions, grade, minutes and published. Quote cells containing commas according to CSV rules. The browser converts CSV into editable JSON. A board, resource, lesson or exam import starts unpublished. Keep a separate working copy when changing a live lesson. Updating a published record generally preserves publication, so review every diff before releasing a new build.

Edit ordered contents in the chapters collection or use `npm run admin -- contents ref-38 .cache/contents.json` with a reviewed array of objects containing no and title. The validator checks a linked lesson's exact title, grade, subject and medium and rejects duplicate unit pairs. To introduce a new book index, use the CLI with the actual book's ID. Backups include the catalogue, checks and book contents. A report export can be loaded and recorded with **Receive report**. Report resolution remains a local editorial process.

PDF intake is restricted to files under 3 MB with a PDF signature, end marker and a rights note. Intake stores a random private quarantine file. These checks do not establish file safety. No automated distribution, preview or retrieval endpoint exists. Require separate manual permission checks and malware scanning.

## New material

1. Check official publisher identity, reuse conditions, language, class, session, access and board applicability. Add only reviewed public HTTPS hostnames to `data/domains.txt`. Keep references link-only. Never paste protected course content into notes.
2. Use `show` for a row to see the exact shape. Prepare a JSON object or array under 4 MB. Choose new IDs. For original lessons, author the material and record the reviewer’s status. Provide four distinct options, a valid answer index and an explanation for each MCQ.
3. Run `npm run admin -- import resources .cache/links.json`. Imports start as drafts. Use `lessons`, `boards` or `exams` for other collections. A repeated ID or duplicate source URL is rejected.
4. Run `npm run audit:links`. Python 3 checks robots rules before fetching up to 2 KB of each page for availability, without following redirects or mirroring documents. It works on four separate hosts at a time, spaces requests per host, and stops on a rate-limit response. Each finished host batch is saved atomically. Rerun to resume. Recent checks are reused for seven days. `MAX_DAYS=1 npm run audit:links` shortens this interval.
5. Review metadata and actual contents separately. Publication of new resource rows requires a reachable check. Set `ID` to the actual record ID, then use `npm run admin -- publish resources "$ID"` or `npm run admin -- unpublish resources "$ID"`. Unpublish dependants first. Run the coverage generator, build and tests before committing a release.

Staff can receive an exported feedback file with `npm run admin -- receive .cache/study-feedback.json` and inspect `npm run admin -- reports`. Audits, feedback and backup snapshots are stored under `reports-private/` with restricted local permissions. Do not commit this directory. Use Git history for field-level changes. To restore a snapshot, compare each top-level collection to the current JSON and restore approved rows with the CLI or from a reviewed Git commit.

## Bounded research and static generation

Run one monitor at a time. The checker caches results for seven days, checks robots policy and stops the host on HTTP 429 or 503. Set CHECK_HOST to an approved hostname, BATCH_PER_HOST to a count up to 100 and MIN_PAUSE to the desired conservative delay in seconds. It processes unvisited destinations first and writes after each host batch. Earlier bulk checks counted remaining unattempted requests after an HTTP 503 as inconclusive. Do not infer that those documents were accessed.

The CBSE extractor reads authorized local HTML index snapshots and emits new URLs only. Place curriculum_2027.html, sqp_classx_2026-27.html and SQP_CLASSXii_2026-27.html under the names cb.html, c10.html and c12.html. Supply the sample-paper archive list as archive.html with reviewed older pages using their original archive names. No HTML or external PDF snapshots are bundled. From the project root run `python3 scripts/cbse_catalog.py .cache/cbse > .cache/new-links.json`. Verify grade, edition, language and title manually before importing. Update rules when the publisher changes formats. An empty result means no additional matches.

The Vite client omits the global resources, contents, checks and complete lesson JSON. Static rendering creates content-hashed JSON indexes with a .json.txt extension for plain-file hosting. Route payloads point at the needed indexes or carry a small matching subset. Book links, class pages, paper filters and publisher titles are resolved locally. The homepage loads extra autocomplete metadata on focus. Global search still assembles the entire search corpus. Publish the complete dist tree atomically so the HTML and hashed shards match.

## Optional PostgreSQL

The site currently uses the JSON path. The migration prepares an empty schema for a future server integration. It does not synchronize an external project or migrate private student state.

For an existing authorized Supabase PostgreSQL project or a local PostgreSQL 15+ database with the roles `anon` and `authenticated`, run `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/001_catalog.sql` once as the database owner. Supply that variable through a private shell or secret store. Never prefix it with VITE_. Test in an isolated database first.

The course table normalizes academic years, classes, languages, streams, subjects and board or exam scope. Chapters contain topics. Source rows reference licences, and resource rows connect to courses through a join table. Specializations hold notes, textbooks, formulas and videos. Questions reference either a topic or an exam, answers reference questions and mock tests order them through a join table. Verification records are separate from reports and staff audits.

All tables use row-level security. Unprivileged roles can select published boards, exams and checked resources only. The remaining tables have no browser grants. The partial unique index permits at most one correct option. The local validator also requires one correct answer. No production write provider or anonymous reporting RPC is configured. Run `node tests/database.mjs` to repeat the disposable PGlite test.

### Optional authenticated staff migration

Use the second migration only after the first on a database with Supabase Auth, auth.users and auth.uid(). Apply `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/002_staff.sql` as the owner. Keep study_private out of exposed API schemas. Provision an editor and a distinct reviewer only after verifying staff identities in Auth. The database owner maintains study_private.staff keyed by Auth user UUID. Disable access by removing membership. No enrolment or credentials are included.

An authenticated user without membership sees the same published subset as a visitor. Editors can create and edit pending resource records. Reviewers control publication and review fields. The trigger protects content from reviewer edits and records staff identity on changes. The owner manages source and course tables. PGlite tests simulate identity locally and exercise both roles. No hosted database, remote editor, synchronizer or production JWT validation was used.
