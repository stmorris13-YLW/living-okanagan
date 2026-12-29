# WS-VERNONGROUND

| Field | Value |
|---|---|
| Task | Q017 (MAP-058, OPP-001): the ground round Vernon from the federal laser survey, as one piece of land, on a branch only |
| Status | active |
| In short | the ground round Vernon from the laser survey |
| On main | none |
| Branch | `claude/vernon-ground` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | a new setting in `cities/kelowna/bake.json`, `lidar_land`: neighbourhoods whose ground is surveyed together with the land between them; read by `cities/kelowna/bake/terrain.py` (SI-04, the height of the ground). What is there keeps its meaning |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/test_terrain.py` `cities/kelowna/bake.json` `docs/WORK-QUEUE.md` (Q017) `docs/regions/north-okanagan.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `CHANGELOG.md` this file |
| Depends on | nothing for the branch. To reach the site it needs a map release, which is a yes of its own |
| Tests | none yet |
| Next action | build it, measure it against the survey, and show the user pictures and the size |
