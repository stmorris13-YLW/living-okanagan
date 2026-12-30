# WS-ENFORCE

| Field | Value |
|---|---|
| Task | Governance v2: close the gaps in what is enforced, and bring the records in step. A review bound to the commit it read; merged, verified and accepted kept apart; an audit that is right in a shallow clone; the role read rightly; strict checks on main, in the repository's file; a branch inventory; what counts as ready for release |
| Status | active |
| In short | governance v2: enforcement and reconciliation |
| Branch | `claude/peaceful-fermat-r9ilfm` |
| Owner | the session `session_01VtiR9SpAFSD5dYkQBbatH6` |
| Owns | none |
| Interfaces | the row Reviewed of a workstream's entry, which now names a commit; the queue's states, which gain `merged`; what `npm run governance` reports, and its `--json` |
| On main | none |
| Kind | new |
| Queue item | none: how work is done, not the map, as Q017 was. The user's request is its authorisation |
| Authorisation | the user, 29 December 2026: Governance v2, enforcement and reconciliation, and after the assessment "Approved, with four conditions. Proceed with WS-ENFORCE", in this order: registration, the enforcement fixes, audit and reconciliation fixes, configuration, tests, independent review, a draft pull request and the handover. The conditions: the seven product P0 items in progress do not block this, and are neither changed nor given another priority; of the files WS-GOVERNANCE owns, exactly `docs/WORKTREE-PROTOCOL.md` and `.claude/hooks/lib/repo.mjs` may be changed; merged items stay "merged, awaiting acceptance" until the user accepts them, with one report of them, and none is marked complete; the strict check goes into the repository's file with the exact change to make on GitHub written down, and GitHub's own settings are not touched. Not: a merge, closing an issue, a deployment, deleting a branch, declaring anything accepted |
| Session | "Governance v2", `session_01VtiR9SpAFSD5dYkQBbatH6` |
| Worktree | the session's own container |
| Agreed shared files | `docs/WORKTREE-PROTOCOL.md` `.claude/hooks/lib/repo.mjs` (WS-GOVERNANCE, agreed by the user on 29 December 2026, for these two and no other) |
| Modifies | `docs/WORKTREE-PROTOCOL.md` `.claude/hooks/lib/repo.mjs` `tools/governance.mjs` `tools/governance/` `.github/rulesets/main.json` `tests/governance.test.ts` `docs/workstreams/TEMPLATE.md` `docs/WORK-QUEUE.md` `docs/WORKTREE-REGISTER.md` `docs/DEPLOY.md` |
| Depends on | nothing. `claude/youthful-volta-ir1d8a` (WS-TOOLS) also changes `docs/WORK-QUEUE.md`; no other branch with work outside main changes a file listed here (looked at on 30 December 2026 UTC, after a fetch) |
| Tests | none yet |
| Next action | the review bound to its commit, in `tools/governance/check.mjs` |
