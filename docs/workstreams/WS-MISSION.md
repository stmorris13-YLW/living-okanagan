# WS-MISSION

| Field | Value |
|---|---|
| Task | Mission Creek, the H2O Centre's park, the Regional Park and Scenic Canyon |
| Kind | transition |
| Status | complete |
| In short | new work: main first |
| On main | all of it |
| Session | "Mission Creek and H20 area", `session_01VtiR9RX83C1BAVAEvu38rB`. Verified session: idle |
| Branch | `claude/awesome-curie-qynmlx` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/osm_extract.py` `tools/bake/overture_layers.py` `web/src/engine/ground.ts` `web/src/engine/props.ts` `web/src/engine/water.ts` `cities/kelowna/bake.json` `cities/kelowna/detail.geojson` `cities/kelowna/bake/buildings.py` `cities/kelowna/bake/forest.py` `cities/kelowna/bake/lamps.py` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/ground.py` |
| Interfaces | ground types 48 to 50 and props 9 to 17, which clash with GOLF's and MIDTOWN's; the `GROUND` and `STANDS` hooks; another field in stream records; the water and prop shaders, in every city |
| Depends on | WS-GOLF, for the ground type numbers; WS-COURTS, for the sports fields |
| Against main | verified on GitHub: `b8a5f69`, one commit, 1 ahead, 0 behind; exactly the 14 files listed above |
| Tests | run on `b8a5f69`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. The numbers test fails, as it should: 48 to 50 and 9 to 17 are not agreed. No bake or build. The session's report: `test_detail.py` 10 of 10 and types pass, both before the last edits. `npm test` and builds not run |
| Risks | Known fault: the ground hides parts of the infields and some paths. The two map files it replaced need no saving: see "Still to be cleared up" |
| Can resume | when the user says so; must coordinate shared files |
| Next action | none: closed by the user on 30 December 2026. All of it is on main. Its known fault, ground over parts of the infields and some paths, was not looked at again (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
