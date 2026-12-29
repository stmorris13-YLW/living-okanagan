# WS-BEACHES

| Field | Value |
|---|---|
| Task | Kelowna's beaches: shapes, washrooms, parks, small beaches and boat launches |
| Kind | transition |
| Status | checkpointed, paused; about a third done |
| In short | main first; must coordinate shared files |
| On main | what is done of it (pull request 8) |
| Session | "Beaches build" (was "Living Okanagan governance transition checkpoint"), `session_01VtiR9P4Y66v3XbyYfC1pzF`. Verified session: idle, nothing unpushed |
| Branch | `claude/practical-allen-jpphmr` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/beach.py` `tools/bake/overture_layers.py` `web/src/engine/env.ts` `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/shallows.ts` `cities/kelowna/bake.json` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/waterfront.py` |
| Interfaces | no new ground types, but type 7 (beach) gets a second value; replaces `height()`; how the lake's edge is drawn, at one fixed level; a rewritten ground-drawing step in `bake.py`, for every city |
| Depends on | WS-COURTS, for docks and launches and for a level for each lake |
| Against main | verified on GitHub: `b88eac2`, one commit, 1 ahead, 0 behind; exactly the 10 files listed above |
| Tests | run on `b88eac2`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: types pass, 310 passed and 2 skipped, 64 bake tests. None for the new code |
| Risks | Known faults: a strip of water without shallows, trees in the lake, an olive lawn at Gyro |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then settle docks and launches with COURTS and fix the three faults |
