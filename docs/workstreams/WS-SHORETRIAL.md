# WS-SHORETRIAL

| Field | Value |
|---|---|
| Task | the shore at Kinsmen Park for the next map release: a trial bake, the lawn above a full lake, and walls that follow the ground |
| Status | active |
| Branch | `claude/shore-trial` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | a city's `bake/waterfront.py` may have `WALLED(geo)`; `beach.Fine` has `stand`, `bed` and `cut`; `skirt_edges` has `along` and `cut` |
| On main | none |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: yes to a trial build here once pull request 85 was merged, without publishing it, with pictures at the default and the full level of the lake. If the lawn floods: a suggested fix first, before anything is changed. Not: a map release, `tiles`, `tiles.env`, a pull request, a merge Later that day, shown the result: yes to the surveyed ground at Kinsmen Park and to closing the gap behind the wall, on this branch, with a rebuild of the trial tiles and nothing published. Closing WS-SHOREFIXES here is this same session's own record. Then, shown the last trial build: yes to stopping the sand of the next beach where the wall of Kinsmen Park begins, and to closing the older fault, the walls along Knox Mountain and part of the North End; nothing published |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container; the trial map is in its scratch folder, not in `web/public/city` |
| Agreed shared files | none |
| Modifies | `tools/bake/beach.py` `tools/bake/bake.py` `tools/bake/test_beach.py` `cities/kelowna/bake/waterfront.py` `cities/kelowna/bake/test_waterfront.py` `docs/changes/2026-12-30-shoretrial.md`, and `docs/workstreams/WS-SHOREFIXES.md` (this session's own, closed after its merge) |
| Depends on | nothing |
| Tests | 30 December 2026: types; on `6b806a5`, with main of that day in it: Kelowna 1420 passed, 2 skipped; Boston 952 and 25 (one test of the work queue's wording failed in both and passes since its row was put right); both page builds; all 30 `test_*.py` of the bake. 18 tiles (`-1,-4,1,1`) baked from the same downloads before and after, measured, and looked at in software drawing with the lake at 341.26, 342.0 and 342.48 m. No bake of the whole map, none of another city, no phone |
| Next action | the sand at the north end, the walls in the tiles with finer ground, then trial tiles of both |
| Stopped at | `6b806a5` |
| Done | At a full lake 52 m² of lawn lie under water, 730 before: about half passes into the beach on purpose, and about 25 m² are a low spot in the survey itself. In the two Kinsmen tiles the ground is over 15 cm off the top of a wall on 0.1% of the points measured, 24% before; in all 18 on 1.3%, 20% before. The ground tiles are 0.9% larger. The washrooms at Tugboat Bay are right |
| Not done | the sand at the north end; the walls along Knox Mountain and part of the North End; a release |
| Reviewed | an agent that had not built it, on the version before the last. Its findings on `rims`, `upon` and the tests are put right. The corrected version was tested, baked and looked at, not reviewed again |
| Defects | 1. With the lake low, as it is now (341.26 m), sand still shows along some 60 m of the north end of Kinsmen Park and ends square: the bed of the next beach is drawn 46 m past its end. 2. Older than this work: in the tiles with finer ground (x 0 to 2, y 1 to 4) walls are up to 12 m off the drawn ground, by the reviewer's calculation; not looked at on screen. The "gap of 72 m²" of the first trial was a misreading: the outline of the park reaches into the lake |
| Decisions | none |
| Ready to integrate | as code yes, for the map no: the first defect shows as soon as a map with this is released |
