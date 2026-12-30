# WS-SHORETRIAL

| Field | Value |
|---|---|
| Task | the shore at Kinsmen Park and along Knox Mountain for the next map release: a trial bake, the lawn above a full lake, no sand before the wall, and walls that follow the ground |
| Status | awaiting decision |
| Branch | `claude/shore-trial` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | a city's `bake/waterfront.py` may have `WALLED(geo)`; `beach.Fine` has `stand`, `bed` and `cut`; `skirt_edges` has `along` and `cut`; `lay.tops`; `known_lakes(wt, oc)` holds the big lake where the city has its beaches; by such a lake `ground_tile` builds the walls last |
| On main | none |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: yes to a trial build here once pull request 85 was merged, without publishing it, with pictures at the default and the full level of the lake. If the lawn floods: a suggested fix first, before anything is changed. Not: a map release, `tiles`, `tiles.env`, a pull request, a merge Later that day, shown the result: yes to the surveyed ground at Kinsmen Park and to closing the gap behind the wall, on this branch, with a rebuild of the trial tiles and nothing published. Closing WS-SHOREFIXES here is this same session's own record. Then, shown the last trial build: yes to stopping the sand of the next beach where the wall of Kinsmen Park begins, and to closing the older fault, the walls along Knox Mountain and part of the North End; nothing published |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container; the trial map is in its scratch folder, not in `web/public/city` |
| Agreed shared files | none |
| Modifies | `tools/bake/beach.py` `tools/bake/bake.py` `tools/bake/lay.py` `tools/bake/test_beach.py` `tools/bake/test_lay.py` `cities/kelowna/bake/waterfront.py` `cities/kelowna/bake/test_waterfront.py` `docs/changes/2026-12-30-shoretrial.md`, and `docs/workstreams/WS-SHOREFIXES.md` (this session's own, closed after its merge) |
| Depends on | nothing |
| Tests | 30 December 2026, on `d7f8de0`, after which only two test files changed and were run again, with main `a6d43b9` in it: types; Kelowna 1420 passed, 2 skipped; Boston 952 and 25; both page builds; all 30 `test_*.py` of the bake. 36 squares (`-1,-4,2,4`, 34 with ground) baked from the same downloads, measured against the live map, and looked at in software drawing with the lake at 341.26, 342.0 and 342.48 m. No bake of the whole map, none of another city, no phone |
| Next action | the merge, which is the user's; then a map release, which nobody is authorised for. In that full bake look out for ground drawn more than 1.5 m off its expected height by a steep shore: there `lay.tops` leaves the wall as it was, without saying so |
| Stopped at | `4abfad6` |
| Done | At a full lake 52 m² of the lawn of Kinsmen Park lie under water, 730 in the first trial: about half passes into the beach on purpose, about 25 m² are a low spot in the survey itself. At a low lake no sand lies before its wall but the last 14 m by the beach. In 34 tiles the ground is over 15 cm off the top of a wall on none of the 25,700 points measured, but for one that is an artefact of the measure; on the live map on 26%. The ground tiles are 2.4% larger. The washrooms at Tugboat Bay are right |
| Not done | a release; the cards of Kinsmen Beach and of the washrooms, which change with it |
| Reviewed | an agent that had not built it, three times; the last on `d7f8de0`, the code as it stands: no defect found, and what it said of the tests is done |
| Defects | none known in the shore. The stone and the built wall change places along Knox Mountain where the bank is about 4 m high |
| Decisions | none |
| Ready to integrate | yes; the map shows it after a release |
