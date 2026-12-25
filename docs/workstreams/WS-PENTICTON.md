# WS-PENTICTON

| Field | Value |
|---|---|
| Task | Q011 (MAP-011): models of the PENTICTON sign, the S.S. Sicamous and the Peach, and the map release that shows them. Before it Q010, the ten cards and three views, which is complete and on main |
| Status | active |
| In short | Penticton's three models are built and looked at; their map release needs the role on main |
| On main | the ten cards and three views (pull request 27) |
| Branch | `claude/penticton-models` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | `cities/kelowna/bake/penticton.py` `cities/kelowna/bake/test_penticton.py` |
| Interfaces | `lies` on a landmark (`shared/city.ts`): it lies on the ground, so its card gives no height |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `cities/kelowna/bake/more.py` (the slope under the letters stays grass) `cities/kelowna/bake/test_kettle.py` (two numbers) `cities/kelowna/registry/sources.json` `cities/kelowna/city.json` (one credit) `cities/kelowna/places/penticton.json` `shared/city.ts` `web/src/ui/place.ts` `web/src/ui/app.ts` (one field, for a card's height) `tests/place.test.ts` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/penticton.test.ts` `cities/kelowna/tiles.env` (the release) `docs/PENTICTON-LANDMARKS.md` `docs/regions/penticton.md` `docs/regions/central-kelowna.md` `cities/kelowna/tests/geographic-programme.test.ts` `docs/WORK-QUEUE.md` (Q010, Q011) this file |
| Depends on | the map-release role, which the user's yes of 25 December 2026 to this release asks for, once it stands on main |
| Tests | the bake's own tests, all; its own 6. A window of eight tiles baked and looked at by day, at night and at a phone's size |
| Next action | a full bake, then the release, once the map-release role is this workstream's on main |
