# WS-BOSTON

| Field | Value |
|---|---|
| Task | Boston's two tests of the baked map are skipped when the map installed is another city's, instead of failing |
| Status | ready for validation |
| In short | Boston's tests no longer fail where Kelowna's map is installed; waits for the user to put it on main |
| Branch | `claude/boston-map-tests` |
| Owner | the session `session_01VtiR9S2tCk6PPQZhCfDmF4` |
| Owns | none |
| Interfaces | none |
| On main | none |
| Kind | new |
| Session | "Bake test files", `session_01VtiR9S2tCk6PPQZhCfDmF4` |
| Worktree | the session's own container |
| Agreed shared files | `docs/WORKTREE-PROTOCOL.md` (WS-GOVERNANCE, agreed by the user on 25 December 2026: only the note about these tests) |
| Modifies | `cities/boston/tests/boston.test.ts` `docs/WORKTREE-PROTOCOL.md` |
| Depends on | nothing |
| Tests | types; the page build for Kelowna and Boston; Kelowna's tests with its published map (542 passed, 2 skipped); Boston's with no map and with Kelowna's (471 passed, 6 skipped each), and with Boston's own, where the two tests run and pass (475 passed, 2 skipped). Before the change the two failed with Kelowna's map. The bake's own tests were not run: nothing of the bake has changed |
| Next action | the user decides on a pull request to main, and merges it by hand (it changes `docs/WORKTREE-PROTOCOL.md`) |
