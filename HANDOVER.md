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

The target initially reported public visibility and no refs. The owner’s public upload decision is pending. Keep any backup and QA artifacts local. Follow the latest checkpoint below if work stops during migration.

## Verified migration checkpoint

The full regression rerun passed. See TEST_REPORT.md. The repository is ready for a regular push to the approved visibility. Fetch first and inspect any refs added since the dry run. After the owner confirms public upload or the repository is private, push `HEAD:refs/heads/main` without force and verify the remote commit and tree. Preserve the existing port 3000 preview and continue the Maharashtra queue only after the source push is confirmed.
