# WS-RELEASE

| Field | Value |
|---|---|
| Task | Join finished branches on one branch, and build and publish the map. First round, complete: Beaches (`ad89b25`), Gyro Beach (`3332b34`) and Rutland (`c38f5e0`), live since 25 December 2026 (pull request 8, map `35b1cece0c`). Second round: North End's surveyed ground (`148bcb1`), which the user agreed to on 25 December 2026 |
| Status | ready for validation; the map is on `tiles`, and the pull request is a draft for the user to merge |
| In short | ready for validation; its map is on `tiles`, the user merges |
| On main | none |
| Branch | `claude/next-release` |
| Owner | the session "Midtown build" |
| Owns | none |
| Interfaces | in `bake.py`: `LAID`, the grass and sand that stay last in `AREAS`, the hook `lots.py` (`LOTS(geo, roads, known)`), and trees of `crowns.py` moved behind the kerb. In `outdoors.json`: `vague` (words of towns that are none) and `drawn` (what of a model is a reading). `SANDS` in `waterfront.py`, `beaches` in `bake.json` and `meta.json`. `cities/kelowna/tiles.env` names the new map. Second round: `settle()` in `bake.py` lays streets on a beach's finer squares as a ground of their own; `lay.Ground` takes `but`; `beach_heights` in `bake.json`: `survey`, by the user's choice (unset means `contours`); a model with `land=True` is given the ground under it |
| Kind | new |
| Session | "Midtown build", `session_01VtiR9T6vKYGZ4igb6RHRaY` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. On 25 December 2026 the user agreed to the merge of the three branches, to the two fixes and to merging main |
| Modifies | `cities/kelowna/bake.json` `cities/kelowna/bake/beachside.py` `cities/kelowna/bake/gyro.py` `cities/kelowna/bake/heights.py` `cities/kelowna/bake/landmarks.py` `cities/kelowna/bake/lots.py` `cities/kelowna/bake/mission.py` `cities/kelowna/bake/more.py` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/roofs.py` `cities/kelowna/bake/rutland.py` `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/test_bake.py` `cities/kelowna/bake/test_gyro.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/bake/test_roofs.py` `cities/kelowna/bake/test_rutland.py` `cities/kelowna/bake/test_terrain.py` `cities/kelowna/bake/test_waterfront.py` `cities/kelowna/bake/waterfront.py` `cities/kelowna/city.json` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/tiles.env` `tests/outdoors.test.ts` `tools/bake/bake.py` `tools/bake/beach.py` `tools/bake/detail.py` `tools/bake/lay.py` `tools/bake/outdoors.py` `tools/bake/overture_layers.py` `tools/bake/test_beach.py` `tools/bake/test_detail.py` `tools/bake/test_finer.py` `tools/bake/test_lay.py` `tools/bake/test_outdoors.py` `web/src/engine/env.ts` `web/src/engine/ground.ts` `web/src/engine/shallows.ts` `web/src/engine/tiles.ts` `web/src/live/outdoors.ts` |
| Against main | the first round is all on main. The second: the merge of `148bcb1` (`951cfee`), `df2d226`, `be53bc2`, the merge of main (`08cadcd`) and the release commit. Nothing behind |
| Depends on | nothing. The user chose the survey for the beaches and said yes to this release on 25 December 2026 |
| Tests | with main in (`08cadcd`): types; Kelowna 492 passed, 2 skipped; Boston 441, Seattle 430, Toronto 445 passed; the bake's own tests. On `be53bc2`: page builds of Kelowna and Boston. Two full bakes of the released code gave the same map (`0f9517d669`, 93.5 MB packed, 84.6 before); the second bears another version, `9c6c84167c`, because the workers finish in another order: the tile list and 36 far tiles hold the same things in another order. Streets more than 6 cm under the drawn ground: 29.0 % before, 2.3 % now. A simulated phone, slowed six times: as fast as before; not tried on a real one |
| Next action | the user merges the draft by hand; then see that the live site has the map. After it, before more neighbourhoods: the packed map nears the 100 MB that GitHub takes (gzip would make it 79 MB) |
