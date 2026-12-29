# WS-TWINLAKES

| Field | Value |
|---|---|
| Task | Q031 (MAP-014, MAP-058): Kalamalka and Wood Lakes at one level, with the ground round them from the laser survey, on a branch only |
| Status | active |
| In short | Kalamalka and Wood Lakes at one level |
| On main | none |
| Branch | `claude/twin-lakes` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | new and optional: `lakes` in a city's `city.json`, a level for a lake with its source, read by the bake (SI-09), as Q022's assessment plans it; and `around` in `lidar_land` of `bake.json`. A city without them is baked as before |
| Kind | new |
| Queue item | `Q031` |
| Authorisation | the user, 29 December 2026, asked whether to build the Kalamalka and Wood Lake fix, on a branch only: "Yep"; and the same day, asked whether to extend the banks down to the water on Kalamalka and Wood Lakes, on the same branch only: "Yep" (step 5 of the assessment, for these two lakes). Not: a pull request, a merge, a map release |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `shared/city.ts` (a type and its check; WS-BATCH changes other lines of it on its branch) `tools/bake/geo.py` `tools/bake/bake.py` `tools/bake/banks.py` (new) `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/more.py` (the canal) `docs/NEW_CITY.md` `docs/KELOWNA.md` `docs/WORK-QUEUE.md` (Q031) this file |
| Depends on | nothing for the branch. To reach the site it needs a map release after WS-NORTHEND's, baked on top of it |
| Tests | on `20d4f0d`, 29 December 2026: Kelowna 947 passed, 2 skipped, on the trial map; types; the 25 files of bake tests. Boston 694 passed, 6 skipped, and Seattle 683 passed, 5 skipped, on `3f8decb`, and the builds of all three cities on `e0649bf`: after those only the bake and documents changed. Not run: a bake of Boston, whose data is not here; without `lakes` its levels and walls are worked out as before |
| Next action | the user looks at the pictures, and decides about a pull request |
| Stopped at | `20d4f0d` |
| Done | both lakes and the canal at 391.6 m; the ground at Oyama, Woodsdale, most of Winfield and round both lakes from the survey; the canal open into Wood Lake; the banks of both lakes down to 2 m under the water, their tops on the ground, those over 4 m high in bare stone; a full trial map, `8bdb5b65c6`, 83,160,522 bytes packed, not published |
| Not done | the rest of Okanagan Centre, which lies outside the piece. The banks of other lakes, which are not in `lakes` |
| Reviewed | by comparison, with programs, of the trial map with the live one, `c71a60c715`, tile by tile: outside the piece and its edge nothing differs but the order in which distant buildings are listed, which differs between any two bakes. None of the 277,650 points of ground on reserves changed, and none round Vernon. All the water of both lakes and the canal has one height in the tiles. No second agent or person has read the code |
| Defects | none known that this work brought. A high bank is a plain upright face: the ground is known every 31 m, and the slope of a cliff is lost in that |
| Decisions | whether a pull request is opened |
| Ready to integrate | no: no yes to a pull request yet, and main has to be merged in first (`CHANGELOG.md`, `docs/WORK-QUEUE.md`) |
