# WS-COVERAGE

| Field | Value |
|---|---|
| Task | Q001 (MAP-010, issue 9): grade what the released map shows in each of the 111 areas and the land between them, with a script that can be run again, and rank the gaps |
| Status | complete: on main, and the user has read the report |
| In short | complete |
| On main | all of it (pull request 21) |
| Branch | `claude/coverage-audit` |
| Owner | the session started with `/living-ok-build Q001` |
| Owns | none |
| Interfaces | none: it only reads the baked map, `areas.geojson`, `bake.json`, `city.json` and the registry |
| Kind | new |
| Session | `session_01VtiR9QUXkPvzHY9bPth6QQ` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `docs/COVERAGE-AUDIT.md` `cities/kelowna/audit/` `docs/WORK-QUEUE.md` (its own row and section, and the two lines around the table that said Q001 was not authorised, which the user asked for) `docs/WORKTREE-REGISTER.md` (this entry) |
| Against main | `6168a3d` merged in, as the user asked; 0 behind |
| Depends on | nothing. Measures `living-kelowna-city-35b1cece0c.tar` |
| Tests | types; all tests for Kelowna; the page build for Kelowna; its own 11 tests; measured twice with the same result. Ten areas looked at on screen, by night and by day |
| Next action | nothing |
