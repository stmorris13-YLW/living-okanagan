# WS-JUNCTIONS

| Field | Value |
|---|---|
| Task | Streets look wrong where they meet: (1) pavement drawn over the road at the edges of map tiles, (2) centre lines that run into a junction outside the detailed neighbourhoods, (3) lamp light that breaks off at hard edges in a junction at night |
| Status | complete |
| Branch | `claude/determined-allen-svvcz4` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how the page draws a tile's streets; the street bits of docs/SHARED-NUMBERS.md (bit 128 used in more places, no new bit). For every city |
| On main | all of it (pull request 59) |
| Kind | new |
| Queue item | none: a fault the user saw downtown at night |
| Authorisation | the user, 29 December 2026: "Begin on 1 2 and 3"; then yes to a pull request to `main` and to the one line in `docs/SHARED-NUMBERS.md`. No merge, no map release |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | `docs/SHARED-NUMBERS.md` (WS-GOVERNANCE, agreed by the user on 29 December 2026: the one line on bit 128) |
| Modifies | `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/streets.ts` `tests/streets.test.ts` `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/test_detail.py` `docs/SHARED-NUMBERS.md` `CHANGELOG.md` |
| Depends on | a map release, for (2) only |
| Tests | 29 December 2026. On `759467d`, with main and its map `0358e5ae8e` in: types; Kelowna 973 passed, 2 skipped; Boston 720 passed, 6 skipped; Seattle 709 passed, 5 skipped; the page builds of all three. On `ac44de6`, which changes only `bake.py` and the change log: `test_detail.py`, and a second trial bake of 29 tiles, downtown to Glenmore (`bake.py ... 0,-1,4,4`). The other bake tests, Kelowna's with `CITY=kelowna`, on `d2c514e`. Looked at in software drawing: downtown and Glenmore by night and day, Capri, Penticton (page only). About 8 more draws in 122 close up, none from afar. Not run: a full bake, a phone or any real graphics card |
| Next action | none here: whoever makes the next map release looks at (2), which comes with any full bake of main. Closed by WS-RECORDS on 29 December 2026, on the user's yes |
| Stopped at | `ac44de6` |
| Done | (1) `streetsFrom()` in `web/src/engine/streets.ts`: the page draws the streets of every tile after the pavements of all; (3) `lampPools()` in `ground.ts`: light by place and not by street, and on painted lines; both show with the map that is live. (2) `detail.bare()` and `ENDS` in `bake.py`: 15,179 more streets have ends without lines, laid under all other streets |
| Not done | (2) is not in any published map |
| Reviewed | a second agent, given the change and not the conclusions, on `feddeaa`: no fault in the page, by reading it and decoding all 5,268 overlays; one in the bake, a one-lane side street drawn over an avenue inside a junction. Put right in `ac44de6`, and held by a program against the live map in 29 tiles: wide road turned side street 389 m2 before, 96 m2 after, under 1 m2 in the tile it named; road lost only as slivers along edges, in the four tiles looked into. On the first trial, streets in detail were the same to the corner in four tiles |
| Defects | pale triangles over the road in Glenmore, probably the ground showing through: there before, not part of this task, not traced. Corners of pavements are square. A dash of line may be left between two junctions that are close together, and in about 11 places a line starts just inside one. Where a map takes its streets from OpenStreetMap, as Boston, most run through a junction unsplit and keep their lines |
| Decisions | none |
| Ready to integrate | done: the user merged pull request 59 on 29 December 2026. (2) shows with the next map release |
