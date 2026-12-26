# Handover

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

The full regression rerun passed. See TEST_REPORT.md. Origin now tracks main. Fetch first and inspect any updates before beginning new work. The next Maharashtra slice adds independently authored Marathi-medium Class 8 mathematics material and verifies candidate textbook indexes.
