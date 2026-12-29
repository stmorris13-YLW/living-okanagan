# WS-REGISTER

| Field | Value |
|---|---|
| Task | A file for each workstream in place of one register and its table, where every two branches clashed: six of the nine conflicts on 25 December 2026 |
| Status | complete |
| In short | complete: a file for each workstream |
| Branch | `claude/split-register` |
| Owner | the session that made the coverage audit and Kelowna's heights |
| Owns | none |
| Interfaces | where the hooks read who works on what: `docs/workstreams/WS-NAME.md`, and the old place for branches that still have it. The roles stay where they were, so `auto-merge` is not changed |
| On main | all of it (pull request 29) |
| Kind | new |
| Session | `session_01VtiR9QUXkPvzHY9bPth6QQ` |
| Worktree | the session's own container |
| Agreed shared files | `.claude/` `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `docs/INTEGRATION.md` `tests/worktree-hooks.test.ts` (WS-GOVERNANCE, whose work is on main; the user asked for this change on 25 December 2026) |
| Modifies | `.claude/hooks/` `.claude/skills/living-ok-build/SKILL.md` `CLAUDE.md` `CONTRIBUTING.md` `package.json` `docs/WORKTREE-REGISTER.md` `docs/WORKTREE-PROTOCOL.md` `docs/INTEGRATION.md` `docs/PRODUCT-BACKLOG.md` `docs/workstreams/` `tests/worktree-hooks.test.ts` `tests/living-ok-build-skill.test.ts` `tools/workstreams.mjs` |
| Depends on | nothing |
| Tests | types; all tests and the page build for Kelowna, Boston and Seattle. Every field of the 18 entries compared before and after the move: none differs. WS-NAMES, which reached main in the old form meanwhile, was brought over. Both hooks run on this repository. Not tried: a second real session starting under the new rules |
| Next action | none. Closed on 29 December 2026 by WS-HARDENING, to which the user left the judgement |
