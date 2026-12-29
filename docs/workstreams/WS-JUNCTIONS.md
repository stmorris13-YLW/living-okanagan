# WS-JUNCTIONS

| Field | Value |
|---|---|
| Task | Streets look wrong where they meet: (1) pavement drawn over the road at the edges of map tiles, (2) centre lines that run into a junction outside the detailed neighbourhoods, (3) lamp light that breaks off at hard edges in a junction at night |
| Status | ready for validation |
| Branch | `claude/determined-allen-svvcz4` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how the page draws a tile's streets; the street bits of docs/SHARED-NUMBERS.md (bit 128 used in more places, no new bit; the document itself is owned by WS-GOVERNANCE and not changed). For every city |
| On main | none |
| Kind | new |
| Queue item | none: a fault the user saw downtown at night |
| Authorisation | the user, 29 December 2026: "Begin on 1 2 and 3". Work on this branch only: no pull request, no merge, no map release |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none: `web/src/engine/ground.ts`, `web/src/engine/tiles.ts` and `tools/bake/bake.py` have no owner |
| Modifies | `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/streets.ts` `tests/streets.test.ts` `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/test_detail.py` `CHANGELOG.md` |
| Depends on | a map release, for (2) only |
| Tests | on `d2c514e`, 29 December 2026: types; Kelowna 973 passed, 2 skipped; Boston 720 passed, 6 skipped; the page builds of both; every file of bake tests, Kelowna's with `CITY=kelowna`. A trial bake of 29 tiles, downtown to Glenmore (`bake.py ... 0,-1,4,4`): in four detailed tiles every corner of the streets in detail is as in the live map, ground files 2% larger. Looked at in software drawing: downtown by night and day, Capri, Glenmore, Penticton (page only). About 8 more draws in 122 close up, none from afar. Not run: a full bake, a phone or any real graphics card, Seattle |
| Next action | the user decides on a pull request for the page; then (2) goes with the next map release |
| Stopped at | `d2c514e` |
| Done | (1) `streetsFrom()` in `web/src/engine/streets.ts`: the page draws the streets of every tile after the pavements of all; (3) `lampPools()` in `ground.ts`: light by place and not by street, and on painted lines; both show with the map that is live. (2) `detail.bare()` and `ENDS` in `bake.py`: lines stop short of a junction for 14,658 more streets |
| Not done | (2) is not in any published map |
| Reviewed | the map by a program that compared the trial with the live one: streets in detail the same to the corner in four tiles; ground, areas and bridges the same in the six looked at; only streets outside the detailed areas differ, as meant. The page by its builder's before and after pictures only: nobody else has read the code |
| Defects | pale triangles over the road in Glenmore, probably the ground showing through: there before, not part of this task, not traced. Corners of pavements are square. A dash of centre line may be left between two junctions that are close together |
| Decisions | whether to open a pull request; whether the line on bit 128 in `docs/SHARED-NUMBERS.md`, which WS-GOVERNANCE owns, may say that it is now used in every neighbourhood |
| Ready to integrate | yes for the page; the bake with the next map release |
