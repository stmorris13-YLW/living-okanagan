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
| Modifies | `shared/city.ts` (a type and its check; WS-BATCH changes other lines of it on its branch) `tools/bake/geo.py` `tools/bake/bake.py` `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/more.py` (the canal) `docs/NEW_CITY.md` `docs/KELOWNA.md` `docs/WORK-QUEUE.md` (Q031) this file |
| Depends on | nothing for the branch. To reach the site it needs a map release after WS-NORTHEND's, baked on top of it |
| Tests | on `e0649bf`, 29 December 2026: Kelowna 947 passed, 2 skipped, on the new map; Boston 694 passed, 6 skipped; Seattle 683 passed, 5 skipped; the builds of all three; types; the 24 files of bake tests. Not run: a bake of Boston, whose data is not here; without `lakes` the level is worked out as before |
| Next action | the user's decision on the walls at steep shores (see Decisions) |
| Stopped at | `e0649bf` |
| Done | both lakes and the canal at 391.6 m; the ground at Oyama, Woodsdale, most of Winfield and round both lakes from the survey; the canal open into Wood Lake; a full trial map, `75bb6e43ff`, 83,135,306 bytes packed, not published |
| Not done | the condition that no gap shows at the shores that was not there before: see Defects. The rest of Okanagan Centre, which lies outside the piece |
| Reviewed | by comparison, with programs, of the trial map with the live one, `c71a60c715`, tile by tile: nothing differs outside the piece and its edge; none of the 277,650 points of ground on reserves changed, and none round Vernon. All the water of both lakes and the canal has one height in the tiles. No second agent or person has read the code |
| Defects | the wall under a shore is 7 m deep, so where the land at the edge stands higher, water shows beneath it. That holds for 15.7 of 45.1 km of Kalamalka's shore (was 14.5) and 1.4 of 17.0 km of Wood Lake's (was 1.1): 4.3 km of new gap on Kalamalka and 3.1 km closed. The surveyed cliffs are steeper than the ground before |
| Decisions | whether the walls are to reach the water at steep shores, step 5 of [the assessment](../LAKES-ASSESSMENT.md), which needs a yes of its own. Recommended: yes, before any release, for these two lakes first |
| Ready to integrate | no: the gaps above, and no yes to a pull request yet |
