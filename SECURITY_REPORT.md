# Security and privacy report

## Boundaries

- The public build contains only HTML, client code, local fonts and art, public content and static site files. Students have no account or payment flow. The Node preview accepts GET and HEAD. Static deployment creates no application API, database endpoint, remote admin login or upload service.
- Staff use the CLI or the workstation-only editor from an authorized private checkout. The operating system is the authentication boundary. The preview server has no path for a student to open this tool. A local user with write access to the checkout is a trusted editor. Use individual OS accounts and protect backups.
- Staff imports accept local JSON. The editor also converts a UTF-8 CSV to JSON in the browser before the same CLI validation. The CLI checks file size and shape, duplicate IDs, publisher URLs, content relationships, grade bounds, MCQ choices and KaTeX input. Publication excludes drafts from the build. The link checker makes metadata-only requests to reviewed HTTPS hosts. It checks robots rules, does not follow redirects and caches observations. Host allowlisting depends on a trusted editor.
- React text rendering escapes notes and reports. Only KaTeX output is inserted as HTML. Trust is disabled and expansion and size are capped. No public SQL is constructed. The optional database migration enables RLS, denies anonymous modifications and isolates unpublished rows, reports and audit history.
- The CSP limits scripts, connections, fonts and workers to the origin, denies framing, external form posts and plugins, and permits inline style attributes for mathematical layout and reader settings. The server also sends nosniff, no-referrer and a restrictive permissions policy. Confirm the deployed host honors these settings.
- Student history is stored in localStorage. Saved lesson data is in IndexedDB and the service worker caches same-origin files. The host can receive network addresses and query strings. Students should avoid personal data in queries or reports. Shared devices expose local progress to other users of the same browser profile. Clear site data to reset.
- Feedback is an explicit JSON download. No automatic transmission occurs. Received reports and backups are stored outside the public output. Do not send them to public issue trackers. No advertising or analytics code runs by default.

## Phase 2 protections

- The editor binds only to 127.0.0.1. It checks Host, Origin, the loopback peer, JSON content type and a random 32-byte bearer secret from the operator terminal. The session ends on process exit. The editor API limits calls to 120 per minute and JSON requests to 4.1 MB. The credential is held in memory, excluded from URLs and omitted from the static build. A local process, shared OS session or terminal history can still expose staff data. Protect the workstation.
- PDF submissions below 3 MB enter a private quarantine after basic format and rights-field validation. They are never served. No antivirus, document sanitization, signature verification or automated license checking is included. The operator must review files in a suitable isolated environment.
- The optional staff migration separates draft editors from resource reviewers through private membership rows and RLS. The local identity fixture verifies denial of ordinary authenticated writes, author self-publication and reviewer content edits. Production identity enrolment, token handling, role changes, gateway grants and logging require a separate live check.
- The calculator uses a numeric expression grammar with an explicit list of functions. It executes no JavaScript from input. Static route data is escaped for inclusion in HTML. The reader and offline pages do not rely on remote catalogues. The homepage suggestion file and global search are hosted on the same origin.
- A school or shared-device user can clear saved answers, bookmarks, readings and timetable entries by clearing site data. The exam state is a convenience for practice. Students have full access to the client-side answers and clock. This cannot support a proctored examination.

## Evidence and residual work

The locked dependency audit reported zero known vulnerabilities. Local tests verified 404s for administrator, data and secret paths, 405 on POST, CSP delivery, draft protection, invalid imports, duplicate prevention and restricted PostgreSQL roles. These were bounded implementation checks. Production penetration testing and legal review remain outstanding.

Do not expose the development server. For public hosting, use host-level traffic controls, TLS, compression, controlled release permissions and monitoring without student tracking. The static student build has no write API. Any future report or staff API needs authenticated staff actions, server-side validation, abuse controls, retention rules, audit trails and appropriate privacy review before release. Do not put database credentials or private values in VITE_ variables. Re-run the dependency audit when the lockfile changes.

## Maharashtra update · 26 December 2026

Classroom files in the explicit mhLoad.ts allowlist are public study data. Do not place unreviewed imports containing personal information, private staff feedback or credentials in those files. The selection logic only constructs paths from the edition IDs in the public catalogue. Links to publisher files remain external. Quiz responses, chapter keys and the current reading size use local browser storage. Printing and copying are user-triggered. No additional account, API or advertising script was introduced.

The existing role and publication tests ran on a local PGlite fixture. The loopback editor suite passed on this workspace. npm audit returned zero known vulnerabilities during this upgrade. A final server check returned 404 for /admin. The rollout did not create an external database or a public hosting account.
