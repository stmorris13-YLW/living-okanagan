# WS-KEEPUP

| Field | Value |
|---|---|
| Task | After each merge, the workflow `auto-merge` brings `main` into the other pull requests that are ready, and has them checked again, so that the user need not press "Update branch" and an approval outlives it |
| Status | active |
| In short | ready pull requests are kept up with main by themselves |
| Branch | `claude/ecstatic-gates-1102hk` |
| Owner | the session `session_01VtiR9PcsksUqbn2wKyP68d` |
| Owns | none |
| Interfaces | how work reaches `main`: what `auto-merge` does, what an approval covers, and that the workflow writes to the branches of ready pull requests |
| On main | none |
| Kind | new |
| Queue item | none: how work is done, not the map. The user's request is its authorisation |
| Authorisation | the user, 30 December 2026: "yes, automate the updates and open the pull request", to this proposal: after each merge the existing workflow brings main into the other ready pull requests and runs their checks again; `merge-approved` stays valid where the only new thing is main; real conflicts go back to the session; what is merged by hand still is; it changes the merge workflow and the written rules, and lets the workflow add main to other sessions' branches. Not: the merge, or a change of GitHub's settings |
| Session | "Branch update blocking merges", `session_01VtiR9PcsksUqbn2wKyP68d` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` (WS-GOVERNANCE, the user's yes of 30 December 2026 to changing the written rules for this) |
| Modifies | `.github/auto-merge.mjs` `.github/workflows/auto-merge.yml` `.github/workflows/check.yml` `tests/auto-merge.test.ts` `CLAUDE.md` `CONTRIBUTING.md` `docs/WORKTREE-PROTOCOL.md` `docs/DEPLOY.md` `docs/changes/2026-12-30-keepup.md` |
| Depends on | nothing. Pull request 98 (WS-ENFORCE) changes none of these files |
| Tests | none yet |
| Next action | prove on GitHub that a check the workflow starts, and reports as `passed`, satisfies the protection of main |
| Stopped at | none yet |
| Done | none yet |
| Not done | all of it |
| Reviewed | none yet |
| Defects | none known |
| Decisions | none |
| Ready to integrate | no: just begun |
