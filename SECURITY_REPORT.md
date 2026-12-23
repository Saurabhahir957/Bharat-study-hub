# Security and privacy report

## Boundaries

- The public build contains only HTML, client code, local fonts and art, public content and static site files. Students have no account or payment flow. The Node preview accepts GET and HEAD. Static deployment creates no application API, database endpoint, remote admin login or upload service.
- Staff use a command-line interface from an authorized private checkout. The operating system is the authentication boundary. The preview server has no path for a student to open this tool. A local user with write access to the checkout is a trusted editor. Use individual OS accounts and protect backups.
- Staff imports accept local JSON only. The CLI checks file size and shape, duplicate IDs, publisher URLs, content relationships, grade bounds, MCQ choices and KaTeX input. Publication excludes drafts from the build. The link checker makes metadata-only requests to reviewed HTTPS hosts. It checks robots rules, does not follow redirects and caches observations. Host allowlisting depends on a trusted editor.
- React text rendering escapes notes and reports. Only KaTeX output is inserted as HTML. Trust is disabled and expansion and size are capped. No public SQL is constructed. The optional database migration enables RLS, denies anonymous modifications and isolates unpublished rows, reports and audit history.
- The CSP limits scripts, connections, fonts and workers to the origin, denies framing, external form posts and plugins, and permits inline style attributes for mathematical layout and reader settings. The server also sends nosniff, no-referrer and a restrictive permissions policy. Confirm the deployed host honors these settings.
- Student history is stored in localStorage. Saved lesson data is in IndexedDB and the service worker caches same-origin files. The host can receive network addresses and query strings. Students should avoid personal data in queries or reports. Shared devices expose local progress to other users of the same browser profile. Clear site data to reset.
- Feedback is an explicit JSON download. No automatic transmission occurs. Received reports and backups are stored outside the public output. Do not send them to public issue trackers. No advertising or analytics code runs by default.

## Evidence and residual work

The locked dependency audit reported zero known vulnerabilities. Local tests verified 404s for administrator, data and secret paths, 405 on POST, CSP delivery, draft protection, invalid imports, duplicate prevention and restricted PostgreSQL roles. This is a bounded implementation check, not a penetration test or legal certification.

Do not expose the development server. For public hosting, use host-level traffic controls, TLS, compression, controlled release permissions and monitoring without student tracking. No write API exists to rate-limit in this build. Any future report or staff API needs authenticated staff actions, server-side validation, abuse controls, retention rules, audit trails and appropriate privacy review before release. Do not put database credentials or private values in VITE_ variables. Re-run the dependency audit when the lockfile changes.
