# WS-PLACES

| Field | Value |
|---|---|
| Task | Kelowna's views, landmark cards and hand-built landmarks in a file for each neighbourhood, so that two neighbourhoods being worked on do not clash |
| Status | complete |
| In short | complete: a file for each neighbourhood's views, cards and models |
| Branch | `claude/split-city-files` |
| Owner | the session that split the register |
| Owns | none |
| Interfaces | new: `cities/<id>/places/*.json`, joined to `city.json` by `shared/city.ts` and `tools/bake/geo.py`. `cities/kelowna/bake/landmarks.py` finds the modules beside it that have `models(Kit, _m)`; `gyro.models` loses its middle argument. No change to `bake.py`, `bake.json` or the map |
| On main | all of it (pull request 30). The full bake that was not done here came with the map `8b7dcfbd47`, made from the split files |
| Kind | new |
| Session | `session_01VtiR9QUXkPvzHY9bPth6QQ` |
| Worktree | the session's own container |
| Modifies | `shared/city.ts` `tools/bake/geo.py` `cities/kelowna/city.json` `cities/kelowna/places/` `cities/kelowna/bake/landmarks.py` `cities/kelowna/bake/gyro.py` `cities/kelowna/bake/midtown.py` `cities/kelowna/bake/kettle.py` and the tests that read them |
| Depends on | nothing. `bake.json` is left whole until WS-NORTHEND, which has changes to it and to `bake.py`, is in |
| Tests | types; all tests and the page build for Kelowna, Boston and Seattle, and Toronto's build; the bake's own tests; the built page opened. Before against after: the same 55 views, 153 cards and 68 models. 105 squares from downtown to the Mission baked with the old code and the new: the same triangles, buildings and names, in another order in eight files. Two made-up neighbourhoods on two branches merge cleanly, and so does WS-NORTHEND's branch. Not done: a full bake |
| Next action | none. Closed on 29 December 2026 by WS-HARDENING, to which the user left the judgement |
