# WS-MIDTOWN

| Field | Value |
|---|---|
| Task | Midtown, Harvey Avenue and Highway 97, the malls and Benvoulin |
| Kind | transition |
| Status | complete |
| In short | new work: main first |
| On main | all of it |
| Session | "Midtown build" (was "Living Okanagan governance checkpoint"), `session_01VtiR9T6vKYGZ4igb6RHRaY`. Verified session: idle |
| Branch | `claude/sweet-feynman-xvfl5h` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/solids.py` `web/src/engine/buildings.ts` `web/src/engine/ground.ts` `web/src/engine/props.ts` `cities/kelowna/bake.json` `cities/kelowna/bake/landmarks.py` `cities/kelowna/bake/ground.py` `cities/kelowna/bake/kit.py` `cities/kelowna/bake/midtown.py` |
| Interfaces | the `mast` prop (9, which MISSION also uses) and `store` material (19), which must match between bake and page; `corridors`, `hov` and an area for `lanes` in `bake.json`; the `ground.py` hook; new kerbs and store fronts in every city that uses `detail` |
| Depends on | nothing |
| Against main | verified on GitHub: `095e975`, one commit, 1 ahead, 0 behind; exactly the 11 files listed above |
| Tests | run on `095e975`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. The numbers test fails, as it should: prop 9 is not agreed. No bake or build. The session's report: types pass, 310 passed and 2 skipped (Kelowna), bake tests pass. None for the new code; no production build |
| Risks | The three landmark models have never been seen on the map. Its detail area reaches into MISSION's |
| Can resume | when the user says so; must coordinate shared files |
| Next action | none: closed by the user on 30 December 2026. All of it is on main. Its session was paused and said that the three models had not been seen on the map (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
