# WS-AUTOMERGE

| Field | Value |
|---|---|
| Task | An agent on GitHub that merges pull requests to `main` once their checks pass |
| Status | complete |
| In short | complete: the workflow merges pull requests; since 29 December only those the owner approved |
| On main | all of it (pull requests 18 and 20). It has merged pull requests since, and Render took them |
| Branch | `claude/magical-pasteur-4k20yh` |
| Owner | the session `session_01VtiR9SpSNbtm77HA5rQQNE` |
| Owns | none |
| Interfaces | how work reaches `main`: a pull request that is ready and passes `check` is merged without a further yes, except those the agent holds for the user. Since 29 December 2026 it also needs the label `merge-approved` (WS-HARDENING, pull request 44) |
| Kind | new |
| Session | `session_01VtiR9SpSNbtm77HA5rQQNE` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` (WS-GOVERNANCE, the user's yes on 25 December 2026 to bringing the merge rule into line, there and under the roles above) |
| Modifies | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.github/auto-merge.mjs` `.github/workflows/auto-merge.yml` `.github/workflows/check.yml` `tests/auto-merge.test.ts` `CONTRIBUTING.md` |
| Depends on | nothing |
| Tests | types; its own 16 tests; all tests for Kelowna and Boston. On GitHub it has run after `check` and found nothing to merge. It has merged nothing yet. Marking a draft ready did not start it (pull request 19): GitHub blocks `pull_request_target`, which it no longer uses |
| Next action | none. Closed on 29 December 2026 by WS-HARDENING, to which the user left the judgement |
