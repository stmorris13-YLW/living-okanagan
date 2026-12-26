# WS-WESTSIDE

| Field | Value |
|---|---|
| Task | Q013 (MAP-011, MAP-022): West Kelowna's twenty cards and seven views, five models, the ground of the nut farm and Telemark, and five places drawn close up. Before it Q012, the list the user agreed to |
| Status | active |
| Branch | `claude/westside-landmarks` |
| Owner | the session "LO · WESTSIDE · West Kelowna landmarks and detail" |
| Owns | `cities/kelowna/bake/westside.py` `cities/kelowna/bake/test_westside.py` |
| Interfaces | none: the hooks, ground types and settings are those on main |
| On main | none |
| Kind | new |
| Session | "LO · WESTSIDE · West Kelowna landmarks and detail", `session_01VtiR9PsNeTYT2YrLLKd2TA` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `cities/kelowna/places/west.json` `cities/kelowna/detail.geojson` (five shapes added at the end) `cities/kelowna/bake/more.py` (the import, and one entry in its list of areas) `cities/kelowna/bake/buildings.py` (the import, and what it adds to its answer) `cities/kelowna/registry/sources.json` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/westside.test.ts` `docs/WESTSIDE-LANDMARKS.md` `docs/WORK-QUEUE.md` (Q012, Q013) `docs/regions/westside.md` `CHANGELOG.md` this file |
| Depends on | a map release, for the models, the ground and the places drawn close up. The cards and views need none |
| Tests | types; Kelowna's tests (538 passed, 2 skipped); the page build of Kelowna; the bake's own tests of this and of the roofs, the measured heights, the waterfront and midtown. The window `-17,-10,-3,0` was baked and laid over a copy of the live map, and looked at by day, at night, in winter without snow, and on a phone's size with a card open. The packed map grows by 0.3 MB, from 93.7 |
| Next action | WS-PENTICTON's session makes the map release, as the user said on 25 December 2026. The pull request stays a draft with the label `hold` until then: six of its cards speak of shapes the live map does not have yet |
