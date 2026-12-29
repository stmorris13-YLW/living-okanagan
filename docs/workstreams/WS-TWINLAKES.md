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
| Authorisation | the user, 29 December 2026, asked whether to build the Kalamalka and Wood Lake fix, on a branch only: "Yep". Not: a pull request, a merge, a map release |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `shared/city.ts` (a type and its check; WS-BATCH changes other lines of it on its branch) `tools/bake/geo.py` `tools/bake/bake.py` `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/bake/terrain.py` `docs/NEW_CITY.md` `docs/KELOWNA.md` `docs/WORK-QUEUE.md` (Q031) this file |
| Depends on | nothing for the branch. To reach the site it needs a map release after WS-NORTHEND's, baked on top of it |
| Next action | the level, the ground, then a trial bake of the tiles round both lakes |
