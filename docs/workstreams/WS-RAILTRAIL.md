# WS-RAILTRAIL

| Field | Value |
|---|---|
| Task | The Okanagan Rail Trail. Its tour, labels, cards and saved view are on main (pull request 16). Now: the piece that is not open shown as such on the trail's own line, the canal at Oyama in the baked map, the documents, and a picture |
| Status | complete |
| In short | complete: the tour, the cards and the closed piece are on main, the canal is on the map |
| On main | all of it (pull requests 16 and 22). The canal came with the map of pull request 26 |
| Branch | `claude/nice-newton-yh9198` |
| Owner | the session "Rail trail living Okanagan build" |
| Owns | none |
| Interfaces | new, optional: `shut` under `trails` in a city's `outdoors.json` (the two ends of a piece that is not open), which `tools/bake/outdoors.py` writes as `x` on a trail and `web/src/live/trails.ts` draws. No numbers |
| Kind | new |
| Session | "Rail trail living Okanagan build", `session_01VtiR9QwxFUXYxbPcGDUsQT` |
| Worktree | the session's own container |
| Agreed shared files | the files under "Modifies", for this work only (the user's request of 25 December 2026). WS-NORTHEND changes `tools/bake/outdoors.py`, its test, `cities/kelowna/outdoors.json` and `cities/kelowna/static/city/outdoors.json` too, for the ball diamonds: other lines of them. WS-RELEASE changes other lines of `test_kettle.py` |
| Modifies | `web/src/live/trails.ts` `web/src/live/outdoors.ts` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `tests/outdoors.test.ts` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/city.json` `cities/kelowna/bake/more.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/tests/railtrail.test.ts` `README.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/media/` |
| Depends on | nothing any more: the map release it waited for is done |
| Tests | 25 December 2026, with main merged at `838fc81`: types; Kelowna 494 passed, 2 skipped; Boston 442 passed, 6 skipped; Seattle 431 passed, 5 skipped; all three builds; `test_outdoors.py` and `test_kettle.py`. The canal in a bake of nine tiles round Oyama, on this branch's ground: not with the surveyed ground of WS-RELEASE, and not in a full bake. Looked at with a software renderer: the closed piece by day, by night, in snow and at a phone's size, and the canal from four sides |
| Next action | none. Closed on 29 December 2026 by WS-HARDENING, to which the user left the judgement |
