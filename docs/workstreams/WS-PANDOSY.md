# WS-PANDOSY

| Field | Value |
|---|---|
| Task | Pandosy Village up close: building shapes, shopfronts, trees and streets |
| Kind | transition |
| Status | complete |
| In short | main first; must coordinate shared files |
| On main | the village; not Gyro |
| Session | "Pandosy village details", `session_01VtiR9Q4KTqKzXcJDgEjpPY`. Verified session: idle |
| Branch | `claude/modest-ptolemy-5amail` |
| Worktree | the session's own container (not checked since the push; reported: two stashes, `3b2e61e` and `cdb6e06`, both also on `archive/recovered-work`) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/test_detail.py` `tools/bake/forms.py` `tools/bake/test_forms.py` `web/src/engine/buildings.ts` `cities/kelowna/areas.geojson` `cities/kelowna/bake.json` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/test_bake.py` `cities/kelowna/bake/roofs.py` |
| Interfaces | the `roofs` setting and `forms.py`, which KETTLE wants to use; `buildings.ts` runs in every city; downtown's streets and signals change at the next bake |
| Depends on | nothing |
| Against main | verified on GitHub: `ed83381`, one commit, 1 ahead, 0 behind; exactly the 11 files listed above |
| Tests | run on `ed83381`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: 73 bake tests, 310 passed and 2 skipped (Kelowna), types pass. No full bake or production build |
| Risks | `web/public/city` there is a mixture of maps and must not be packaged |
| Can resume | when the user says so; must coordinate shared files |
| Next action | none: closed by the user on 30 December 2026. The saved views, labels and credits it was waiting for are on main (`b3968ec`, `ad6e4d1`) (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
