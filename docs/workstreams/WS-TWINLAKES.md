# WS-TWINLAKES

| Field | Value |
|---|---|
| Task | Q031 (MAP-014, MAP-058): Kalamalka and Wood Lakes at one level, with the ground round them from the laser survey, and their map release |
| Status | complete |
| In short | complete: Kalamalka and Wood Lakes at one level, live with the map `0358e5ae8e` |
| On main | all of it: the code (pull request 55), the map-release role (56) and the release with the map `0358e5ae8e` (57), seen on the live site by day, on a wide screen and at a phone's size, on 29 December 2026 |
| Branch | `claude/twin-lakes` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | new and optional: `lakes` in a city's `city.json`, a level for a lake with its source, read by the bake (SI-09), as Q022's assessment plans it; and `around` in `lidar_land` of `bake.json`. A city without them is baked as before |
| Kind | new |
| Queue item | `Q031` |
| Authorisation | the user, 29 December 2026, asked whether to build the Kalamalka and Wood Lake fix, on a branch only: "Yep"; and the same day, asked whether to extend the banks down to the water on Kalamalka and Wood Lakes, on the same branch only: "Yep" (step 5 of the assessment, for these two lakes); and then: "open a pull request to main for the Kalamalka and Wood Lake fix, for me to merge". The same day, asked whether to prepare a map release with this fix, starting with the role pull request, up to a release pull request for them to merge: yes ("Pleqse"). They merged it, and asked whether they accept the work as complete and whether a small records pull request may be opened: "Yes to both" |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `shared/city.ts` (a type and its check; WS-BATCH changes other lines of it on its branch) `tools/bake/geo.py` `tools/bake/bake.py` `tools/bake/banks.py` (new) `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/more.py` (the canal) `docs/NEW_CITY.md` `docs/KELOWNA.md` `docs/WORK-QUEUE.md` (Q031) this file |
| Depends on | nothing |
| Tests | on `150fb94` with the map `0358e5ae8e` as downloaded from `tiles`, 29 December 2026: Kelowna 960 passed, 2 skipped, and the site's build; types. Boston 707 passed, 6 skipped, and Seattle 696 passed, 5 skipped, without a map; the 26 files of bake tests. The builds of Boston and Seattle on `ec7dbe8`. Looked at by day: the canal's mouth, a steep bank, the cycle track on Watt Road. Not run: a bake of Boston, whose data is not here; without `lakes` its levels and walls are worked out as before |
| Next action | none. It had the map-release role for that release only; the role is with nobody again |
| Stopped at | `150fb94` |
| Done | both lakes and the canal at 391.6 m; the ground at Oyama, Woodsdale, most of Winfield and round both lakes from the survey; the canal open into Wood Lake; the banks of both lakes down to 2 m under the water, their tops on the ground, those over 4 m high in bare stone; a full map on top of the North End's, `0358e5ae8e`, 83,613,979 bytes packed, on `tiles` (`7bcca18`), its download checked |
| Not done | the rest of Okanagan Centre, which lies outside the piece. The banks of other lakes, which are not in `lakes` |
| Reviewed | no second reader. Programs compared the map `0358e5ae8e` with the live one, `7036c27004`, file by file: outside the piece round the two lakes nothing differs but the order in which distant buildings are listed, which differs between any two bakes; the North End, the bus lines, the places and the golf courses are the same. The Okanagan Gondola at Oyama stands on the new ground. None of the 277,650 points of ground on reserves changed, and none round Vernon. All the water of both lakes and the canal has one height. A bake before it, `a4adc82ba0`, was never published: it was made from older copies of the bus lines and of the City's paths, and the comparison showed route 23 on its old line and a new cycle track missing |
| Defects | none known that this work brought. A high bank is a plain upright face: the ground is known every 31 m, and the slope of a cliff is lost in that |
| Decisions | none open: the user accepted it as complete on 29 December 2026 |
| Ready to integrate | yes: only these records are left, documents alone |
