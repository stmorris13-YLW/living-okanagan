# WS-KEEPUP

| Field | Value |
|---|---|
| Task | After each merge, the workflow `auto-merge` brings `main` into the other pull requests that are ready, and has them checked again, so that the user need not press "Update branch" and an approval outlives it |
| Status | complete |
| In short | ready pull requests are kept up with main by themselves |
| Branch | `claude/ecstatic-gates-1102hk` |
| Owner | the session `session_01VtiR9PcsksUqbn2wKyP68d` |
| Owns | none |
| Interfaces | how work reaches `main`: what `auto-merge` does, what an approval covers, and that the workflow writes to the branches of ready pull requests |
| On main | all of it (pull request 100, `25311d1`), 30 December 2026 (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Kind | new |
| Queue item | none: how work is done, not the map. The user's request is its authorisation |
| Authorisation | the user, 30 December 2026: "yes, automate the updates and open the pull request", to this proposal: after each merge the existing workflow brings main into the other ready pull requests and runs their checks again; `merge-approved` stays valid where the only new thing is main; real conflicts go back to the session; what is merged by hand still is; it changes the merge workflow and the written rules, and lets the workflow add main to other sessions' branches. Not: the merge, or a change of GitHub's settings |
| Session | "Branch update blocking merges", `session_01VtiR9PcsksUqbn2wKyP68d` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` (WS-GOVERNANCE, the user's yes of 30 December 2026 to changing the written rules for this) |
| Modifies | `.github/auto-merge.mjs` `.github/workflows/auto-merge.yml` `.github/workflows/check.yml` `tests/auto-merge.test.ts` `CLAUDE.md` `CONTRIBUTING.md` `docs/WORKTREE-PROTOCOL.md` `docs/DEPLOY.md` `docs/changes/2026-12-30-keepup.md` |
| Depends on | nothing. Pull request 98 (WS-ENFORCE) changes none of these files |
| Tests | at `83a0e10`: types clean; `CITY=kelowna npm test` 1610 passed and 67 skipped (they need the baked map); `npm test` 1136 passed and 36 skipped; both builds built. On GitHub, on pull request 100, 30 December 2026 (run 52780911891): main was brought in, the checks ran and passed, and with them and the status `passed` GitHub went from `behind` to no longer blocking the merge; the push is recorded so that an approval outlives it. Not tried: a real merge by the workflow of a branch it brought up. The first approved pull request after this one shows it |
| Next action | none: accepted by the user, 30 December 2026 (Kelowna time): "Yes to all", to a list of seven changes that were live and still needed the user's yes, "the working rules" among them, which the audit lists with this one (written down by WS-AUDIT) |
| Stopped at | `83a0e10` |
| Done | `auto-merge` brings main in, starts the checks, waits, and reports them as `passed`; an approval outlives that; what fails once is tried again, and the workflow also runs every half hour |
| Not done | none |
| Reviewed | `83a0e10`, by second-agent: four reads by an agent that built none of it, the last after the trial on GitHub. No way found for unapproved or untested work to be merged or to get `passed`, and nothing left to put right in the code; what remains is under Defects |
| Defects | known, none unsafe: (1) from about 7 or 8 approved at once the workflow may reach GitHub's 1,000 requests an hour, and goes on at the next half hour; (2) checks that somebody cancels every time are started twice again in each run, until `hold` or draft; (3) where GitHub refuses main, the status `auto-merge` changes twice on each run; (4) if a merge succeeds and its answer is lost, main's own checks are not started; (5) no test holds the 40-minute limit, an error while waiting in `report`, or a held run that was let go and failed |
| Decisions | none |
| Ready to integrate | done: on main, and accepted |
