# WS-ENFORCE

| Field | Value |
|---|---|
| Task | Governance v2: close the gaps in what is enforced, and bring the records in step. A review bound to the commit it read; merged, verified and accepted kept apart; an audit that is right in a shallow clone; the role read rightly; strict checks on main, in the repository's file; a branch inventory; what counts as ready for release |
| Status | awaiting decision |
| In short | governance v2: enforcement and reconciliation |
| Branch | `claude/peaceful-fermat-r9ilfm` |
| Owner | the session `session_01VtiR9SpAFSD5dYkQBbatH6` |
| Owns | none |
| Interfaces | the row Reviewed of a workstream's entry, which now names a commit; the queue's states, which gain `merged`; what `npm run governance` reports, and its `--json` |
| On main | none |
| Kind | new |
| Queue item | none: how work is done, not the map. The user's request is its authorisation |
| Authorisation | the user, 29 December 2026: Governance v2, enforcement and reconciliation, and after the assessment "Approved, with four conditions. Proceed with WS-ENFORCE", in this order: registration, the enforcement fixes, audit and reconciliation fixes, configuration, tests, independent review, a draft pull request and the handover. The conditions: the seven product P0 items in progress do not block this, and are neither changed nor given another priority; of the files WS-GOVERNANCE owns, exactly `docs/WORKTREE-PROTOCOL.md` and `.claude/hooks/lib/repo.mjs` may be changed; merged items stay "merged, awaiting acceptance" until the user accepts them, with one report of them, and none is marked complete; the strict check goes into the repository's file with the exact change to make on GitHub written down, and GitHub's own settings are not touched. Not: a merge, closing an issue, a deployment, deleting a branch, declaring anything accepted |
| Session | "Governance v2", `session_01VtiR9SpAFSD5dYkQBbatH6` |
| Worktree | the session's own container |
| Agreed shared files | `docs/WORKTREE-PROTOCOL.md` `.claude/hooks/lib/repo.mjs` (WS-GOVERNANCE, agreed by the user on 29 December 2026, for these two and no other) |
| Modifies | `docs/WORKTREE-PROTOCOL.md` `.claude/hooks/lib/repo.mjs` `tools/governance.mjs` `tools/governance/` `.github/rulesets/main.json` `tests/governance.test.ts` `docs/workstreams/TEMPLATE.md` `docs/WORK-QUEUE.md` `docs/WORKTREE-REGISTER.md` `docs/DEPLOY.md` `tests/product-backlog.test.ts` `docs/RELEASE-READINESS.md` `docs/GOVERNANCE-V2-REPORT.md` `docs/changes/2026-12-29-enforce.md`, and the rows "On main" and "Next action" of `docs/workstreams/WS-ACKNOWLEDGE.md` `WS-CHANGELOG.md` `WS-FIRES.md` `WS-PLAY.md` `WS-RECORDS.md` `WS-REACH.md`, which the user's request to bring the records in step covers |
| Depends on | nothing. `claude/youthful-volta-ir1d8a` (WS-TOOLS) also changes `docs/WORK-QUEUE.md`; no other branch with work outside main changes a file listed here (looked at on 30 December 2026 UTC, after a fetch) |
| Tests | at `dff011f`, 30 December 2026 (UTC): `npm run typecheck` clean; `CITY=kelowna npm test` 1378 passed, 61 skipped (they need the baked map, which this container does not have); `npm test` 969 passed, 25 skipped; `CITY=kelowna npm run build` and `npm run build` built; `tests/governance.test.ts` 74 passed. The audit was run in a fresh depth-50 clone and in the whole repository and compared. Not run: a bake, a look on screen (nothing a visitor sees changes), GitHub's own checks (no pull request yet) |
| Next action | the user decides how the row Reviewed is to be read (see Not done), then: put right what the third review found, have the final commit reviewed, open the draft pull request |
| Stopped at | `dff011f` |
| Done | WS-ENFORCE registered; a review bound to the commit it read (what the branch changed after it, joined with main as git joins it); `merged` kept apart from accepted, with 33 queue rows moved from `review` to `merged` and none to complete; `npm run governance -- acceptance`; an audit that guesses nothing in a shallow clone; the role read from the ID; strict checks in `.github/rulesets/main.json` and the owner's steps in `docs/DEPLOY.md`; the branch inventory; `docs/RELEASE-READINESS.md`; `docs/GOVERNANCE-V2-REPORT.md` |
| Not done | stopped after two rounds of fixes to the same check, as the user's rule asks. The third review still gets past it: (1) the reviewer is read from free text, so "not yet reviewed by a second agent" passes, and honest rows such as "a third review agent" fail; (2) a join with main that keeps the branch's side passes for a binary file, a file marked `-merge`, and a file main deleted. Also open from it: a shallow clone of depth 8 proposes `kelowna` for deletion and misreads a review; two "verified" lines are said in a shallow clone with branches hidden; "1 files"; the report's line on WS-TOOLS is out of date. No pull request is open. Live GitHub settings are unchanged |
| Reviewed | none that covers the branch as it is. Three reviews, each by a second agent given the change and not the conclusions, read `ad306c1`, `f299500` and `dff011f`; each found faults, and those of the third are not put right |
| Defects | those under Not done |
| Decisions | for the user: whether the reviewer is named by a fixed form or by free text; whether to accept the 33 merged items; issues 9, 10 and 13 against the backlog; when to switch strict checks on |
| Ready to integrate | no: see Not done |
