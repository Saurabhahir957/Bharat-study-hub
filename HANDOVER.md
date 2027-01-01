# Handover

## Current Electricity · Class 9

Continue on codex/maharashtra-content-expansion after fetching origin. Inspect mh-903020456 chapter 4 starting at PDF page 56. Follow the import steps below with a fresh batch. Run node tests/current-electricity.mjs and node tests/grade-science.mjs after rebuilding.

## Science and measurement · 2027-01-01

Fetch origin and retain work on codex/maharashtra-content-expansion. Next inspect grade 9 Science mh-903020456 chapter 4 in the publisher PDF. Confirm printed IDs before extending data/mhExerciseIndex.json. Page counts are in printed order. Run node scripts/import-expansion.mjs batch.json and then node scripts/import-expansion.mjs --apply batch.json. Keep textbook files outside Git. Check generated coverage, run sh scripts/build-preview.sh and run node tests/grade-science.mjs with localhost:3000 serving dist. Review docs/science-grades.md and QUALITY_REPORT.md before reusing any draft.

## Class 10 Science and Technology II · English

Fetch origin, preserve local changes and stay on codex/maharashtra-content-expansion. The Science II edition mh-1003000270 now has chapter-end counts 23, 26, 31, 17, 29, 24, 27, 24, 25 and 27. Start by resolving Q11 on PDF page 86 with a confirmed source. Check classroom activities separately. The next English-medium book to inventory is SSC English Kumarbharati. Use a separate book key, never reuse Science question IDs. Keep the source PDF outside Git. Dry-run node scripts/import-expansion.mjs batch.json before adding --apply. Use node tests/science.mjs, sh scripts/build-preview.sh and node tests/expansion.mjs against the matching build.

## SSC Science and Technology I · chapters 3–10

Continue on codex/maharashtra-content-expansion after fetching origin and preserving local work. Science I chapter-end exercise counts in order are 18, 43, 31, 24, 22, 9, 14, 38, 49 and 15. No listed gaps in these groups. Next check in-text activities and begin mh-1003000270 Science II chapter 1 from the Balbharati English PDF. Add a separate book-specific inventory in scripts/question-coverage.mjs because both books reuse Exercise labels. Keep PDFs outside Git. Use node scripts/import-expansion.mjs batch.json and then node scripts/import-expansion.mjs --apply batch.json. Run node tests/science.mjs, npm run test:study, npm run test:data, sh scripts/build-preview.sh, npm test and node tests/expansion.mjs against localhost:3000. Never publish to main implicitly.

## Science I · 28 December 2026

Continue on codex/maharashtra-content-expansion. Start mh-1003000265 chapter 3, publisher PDF page 55. Inspect every continuation page, add a chapter-specific shape in scripts/question-coverage.mjs and import independent material via node scripts/import-expansion.mjs batch.json, then --apply before the filename. Keep the publisher PDF outside tracked paths. Run node tests/science.mjs, node tests/ssc-inventory.mjs, npm run coverage, sh scripts/build-preview.sh and node tests/expansion.mjs. The latter expects a matching paper for each new note.

## SSC Mathematics Part II · seven chapters

Continue mh-1003000265 chapter 1 from PDF pages 24–25. Use the cross-grade expansion format. Retain both maths inventories and run node tests/ssc-inventory.mjs and node tests/expansion.mjs.

## Mathematics Part I · numbered exercises

Continue book mh-1003000609 from Practice Set 1.1 on PDF page 15. Key the new inventory by book as well as exercise name. Preserve the 439 existing mappings in Part I. Run node tests/expansion.mjs after a staged build.

## GST exercises · 27 December 2026

On codex/maharashtra-content-expansion continue with mh-1003000608, Practice Set 4.3, PDF pages 112–113 and key page 183. Eight IDs remain in the current numbered inventory. Next verify 4.4 against the publisher before extending scripts/question-coverage.mjs. Use the staged workflow below. Retain the 283 SSC answers and the 212 other answers.

## Reader and browser checks · 27 December 2026

The reader regression in tests/expansion.mjs covers the companion link, deep links without board, printing and filtered counts. Keep the lesson-specific index in src/prerender.tsx to prevent hydration errors. Next content batch is 4.1.

## Maharashtra expansion · 27 December 2026

Fetch codex/maharashtra-content-expansion. Continue Part I, 1003000608.pdf page 97, Practice Set 4.1 Q4–7. Preserve Q1–3. Check all six Q6 parts. Count exercise items separately from in-text activities. See docs/shaalaaReview.md for access limits. Use node scripts/import-expansion.mjs batch.json, then repeat with --apply before the file argument. Use { "Solutions": [...] } for existing SSC maths sets or { "notes": [], "solutions": [], "papers": [] } for other editions. Validate with npm run coverage, npm run test:study, node tests/import-expansion.mjs and sh scripts/build-preview.sh. Serve dist on port 3000 and run node tests/expansion.mjs, node tests/ssc.mjs and npm test. Do not commit cached books or staging directories.

## Biology and combined coverage

Start from the newest GitHub tip. Next maths source is 1003000608.pdf page 63, Problem Set 2. For biology use 1203030421.pdf page 27 to check the Q6 arrow positions. See scripts/extended.mjs for independent Biology materials and tests/biology.mjs for the regression. Keep source PDFs outside the project.

## Subject sections and quizzes

Run npm run coverage, npm run test:curriculum and sh scripts/build-preview.sh. Verify with node tests/sections.mjs. Continue SSC Mathematics I Problem Set 2 on PDF p. 63. Retain the 73 existing quadratic answers. Do not change data/editionOrder.json without migrating affected IDs. The prior Gemini extraction is documented in QUALITY_REPORT.md. Keep unverified claims out of builds.

## Chapter 1 exercise checkpoint

Resume Class 10 Mathematics Part I, book mh-1003000608, Practice Set 2.1 on PDF p. 44. Retain Q1, Q2 (4) and Q3 (2). Check the answer key and subsequent page before adding the remaining items. Run npm run study:queue, npm run coverage, sh scripts/build-preview.sh and node tests/ssc-linear.mjs. Verify the remote tip after pushing.

## 27 December 2026 · SSC update

Fetch main and work/maharashtra-completion-2026-12, compare tips and keep local edits. Start at Balbharati 1003000608 Practice Set 2.1 on PDF p. 44. Check the complete set and publisher key. Add paraphrased answers through npm run study:queue, run npm run coverage, npm run test:study and the tests in QUALITY_REPORT.md. Preserve Class 8. Do not publish the unverified biology package. This priority supersedes the historical Class 8 queue below.


The Git history before migration ends at `5c66f61`, which contains the five English-medium Class 8 banks. The same worktree also held eight documentation changes. The full pre-edit workspace and Git bundle were verified locally. Use the live checkout and normal commits for subsequent work.

## Pick up work

1. Run `git fetch --prune origin` and check the remote default branch, working tree and local history. Use `git log --oneline --decorate -12` and keep existing edits.
2. Read AGENTS.md, PROJECT_STATUS.md, TASKS.md and MH_TRACKER.md.
3. Resolve the first unchecked Maharashtra item in TASKS.md. For an official edition change, verify the exact index and update dependent notes, solutions and progress keys together.
4. Regenerate coverage with `npm run coverage` and run `node tests/mh-content.mjs`. See RESUME.md for build and browser commands.
5. Commit the verified work and these status files. Push normally to the selected GitHub branch and confirm the resulting tip.
6. Use the existing staged build for a verified preview update. Preserve the earlier build for rollback.

## Migration state

The owner approved a public upload. The initial push sent the verified source and its existing history to main. GitHub confirmed commit 7cf59da and all 118 tracked files, including the app, curriculum data, schema and tests. Keep backups and private QA artifacts local.

## Verified migration checkpoint

The full regression rerun passed. See TEST_REPORT.md. Origin now tracks main. Fetch first and inspect any updates before beginning new work. Marathi mathematics chapters 1–8 now have independent notes, exercises, quizzes and papers. The next slice should cover chapters 9–17 and review the worked answers and textbook page anchors with a Marathi educator. The regional tabs use data/mhRegionalCoverage.json, regenerated by npm run coverage. Recheck the publisher’s current prescription before marking an academic year verified.
