# WS-WESTSIDE

| Field | Value |
|---|---|
| Task | Q013 (MAP-011, MAP-022): West Kelowna's twenty cards and seven views, five models, the ground of the nut farm and Telemark, and five places drawn close up. Before it Q012, the list the user agreed to |
| Status | complete |
| In short | complete: West Kelowna's twenty landmarks, on main and live |
| Branch | `claude/westside-landmarks` |
| Owner | the session "LO · WESTSIDE · West Kelowna landmarks and detail" |
| Owns | `cities/kelowna/bake/westside.py` `cities/kelowna/bake/test_westside.py` |
| Interfaces | none: the hooks, ground types and settings are those on main |
| On main | all of it (pull requests 37 and 42), with the map `8b7dcfbd47` |
| Kind | new |
| Session | "LO · WESTSIDE · West Kelowna landmarks and detail", `session_01VtiR9PsNeTYT2YrLLKd2TA` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `cities/kelowna/places/west.json` `cities/kelowna/detail.geojson` (five shapes added at the end) `cities/kelowna/bake/more.py` (the import, and one entry in its list of areas) `cities/kelowna/bake/buildings.py` (the import, and what it adds to its answer) `cities/kelowna/registry/sources.json` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/westside.test.ts` `docs/WESTSIDE-LANDMARKS.md` `docs/WORK-QUEUE.md` (Q012, Q013) `docs/regions/westside.md` `CHANGELOG.md` this file |
| Depends on | nothing any more: the map release it waited for is done |
| Tests | types; Kelowna's tests (538 passed, 2 skipped); the page build of Kelowna; the bake's own tests of this and of the roofs, the measured heights, the waterfront and midtown. The window `-17,-10,-3,0` was baked and laid over a copy of the live map, and looked at by day, at night, in winter without snow, and on a phone's size with a card open. The packed map grows by 0.3 MB, from 93.7 |
| Next action | none. Closed on 29 December 2026 by WS-HARDENING, to which the user left the judgement |
