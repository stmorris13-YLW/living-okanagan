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
| Modifies | `.github/auto-merge.mjs` `.github/workflows/auto-merge.yml` `.github/workflows/check.yml` `.github/workflows/keepup-trial.yml` (temporary) `tests/auto-merge.test.ts` `CLAUDE.md` `CONTRIBUTING.md` `docs/WORKTREE-PROTOCOL.md` `docs/DEPLOY.md` `docs/changes/2026-12-30-keepup.md` |
| Depends on | nothing. Pull request 98 (WS-ENFORCE) changes none of these files |
| Tests | at `db4dafd`: types clean; `CITY=kelowna npm test` 1609 passed and 67 skipped (they need the baked map); `npm test` 1135 passed and 36 skipped; both builds built. 24 breaks put into the script and the workflow at `4c79281` were each caught by a test. Not yet tried on GitHub itself |
| Next action | the trial on GitHub by `keepup-trial.yml`, on this pull request and on `hold`; then that file is taken out |
| Stopped at | `db4dafd` |
| Done | `auto-merge` brings main in, starts the checks, waits, and reports them as `passed`; an approval outlives that; what fails once is tried again, and the workflow also runs every half hour |
| Not done | the trial on GitHub, and taking `keepup-trial.yml` out again |
| Reviewed | `db4dafd`, by second-agent: three reads by an agent that built none of it, of `820f23f`, `af3ee66` and `db4dafd`. No way found for unapproved or untested work to be merged or to get `passed`. What could leave a pull request waiting, or wrongly ask for the button, was put right with tests; what remains is under Defects |
| Defects | known, none unsafe: (1) from about 7 or 8 approved at once the workflow may reach GitHub's 1,000 requests an hour, and goes on at the next half hour; (2) checks that somebody cancels every time are started twice again in each run, until `hold` or draft; (3) where GitHub refuses main, the status `auto-merge` changes twice on each run; (4) if a merge succeeds and its answer is lost, main's own checks are not started; (5) no test holds the 40-minute limit, or an error while waiting in `report` |
| Decisions | none |
| Ready to integrate | no: not yet tried on GitHub, and `keepup-trial.yml` is still in |
