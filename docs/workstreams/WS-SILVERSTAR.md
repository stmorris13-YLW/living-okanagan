# WS-SILVERSTAR

| Field | Value |
|---|---|
| Task | Q016 (MAP-011, MAP-022): the map 9 km further north, with SilverStar built like Big White; and one map release of it with Vernon's cards (Q015) and West Kelowna's landmarks (Q013) |
| Status | complete |
| In short | complete: SilverStar on a taller map, released with Vernon and West Kelowna, on main and live |
| On main | the roles for this release (pull request 39), and the release with the map `8b7dcfbd47` (42), seen on the live site at a phone's size on 26 December 2026 |
| Branch | `claude/silverstar` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | `cities/kelowna/places/silverstar.json` `cities/kelowna/tests/silverstar.test.ts` |
| Interfaces | `bounds` in `cities/kelowna/city.json`: the north edge is 50.41, was 50.33, so everything in `.geo/kelowna` has to be fetched again before the next bake; `ski` in `city.json` may be a list of hills (`shared/city.ts`); `tools/pack-city.sh` writes `.tar.gz`, was `.tar` |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. `docs/VERNON-LANDMARKS.md` is WS-VERNON's, the same session. On 26 December 2026 the user approved joining `claude/westside-landmarks`, whose files came as they were |
| Modifies | `cities/kelowna/tiles.env` (the release) `docs/WORKTREE-REGISTER.md` (the roles) `cities/kelowna/bake/test_bake.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/areas.geojson` `cities/kelowna/bake/areas.py` `cities/kelowna/adapters/env/water.ts` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/kelowna.test.ts` `cities/kelowna/tests/geographic-programme.test.ts` `shared/city.ts` `web/src/live/ski.ts` `tests/ski.test.ts` `tools/bake/shore.py` `tools/pack-city.sh` `deploy/push.sh` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/PRODUCT-VISION.md` `docs/GEOGRAPHIC-PROGRAMME.md` `docs/regions/mountains-and-rural.md` `docs/regions/north-okanagan.md` `docs/VERNON-LANDMARKS.md` `docs/WORK-QUEUE.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/PRODUCT-BACKLOG.md` `cities/kelowna/tests/mountain.test.ts` `tools/bake/bake.py` `CHANGELOG.md` this file |
| Depends on | nothing. The user approved the release on 26 December 2026 |
| Tests | types; all tests for Kelowna (557 passed, 2 skipped), Boston and Seattle; the page build for Kelowna; the bake's own tests. A full bake of `f1a080e`, which has all three branches, gave the map `8b7dcfbd47`, 83.2 MB packed, on `tiles` since `63795f2`, downloaded again and its checksum checked. Against the bake of SilverStar alone, buildings, models and trees differ only in West Kelowna; elsewhere the ground differs by roundings, and the representative parked cars of Kelowna's neighbourhoods stand in other bays, for they are dealt from one sequence. Looked at on a simulated browser: West Kelowna's five models and three of its views, by day and the views at night; Vernon and SilverStar at a phone's size; before that SilverStar beside Big White by day with sample snow and at night, and the lake's shores. Not on a real phone |
| Next action | none. It keeps the two roles only for that release, which is done, until the user names another |
