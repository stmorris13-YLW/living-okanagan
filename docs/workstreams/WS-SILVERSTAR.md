# WS-SILVERSTAR

| Field | Value |
|---|---|
| Task | Q016 (MAP-011, MAP-022): the map 9 km further north, with SilverStar built like Big White |
| Status | active |
| In short | SilverStar, on a taller map |
| On main | none |
| Branch | `claude/silverstar` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | `cities/kelowna/places/silverstar.json` `cities/kelowna/tests/silverstar.test.ts` |
| Interfaces | `bounds` in `cities/kelowna/city.json`: the north edge is 50.41, was 50.33, so everything in `.geo/kelowna` has to be fetched again before the next bake; `ski` in `city.json` may be a list of hills (`shared/city.ts`); `tools/pack-city.sh` writes `.tar.gz`, was `.tar` |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. `docs/VERNON-LANDMARKS.md` is WS-VERNON's, the same session |
| Modifies | `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/areas.geojson` `cities/kelowna/bake/areas.py` `cities/kelowna/adapters/env/water.ts` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/kelowna.test.ts` `cities/kelowna/tests/geographic-programme.test.ts` `shared/city.ts` `web/src/live/ski.ts` `tests/ski.test.ts` `tools/bake/shore.py` `tools/pack-city.sh` `deploy/push.sh` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/PRODUCT-VISION.md` `docs/GEOGRAPHIC-PROGRAMME.md` `docs/regions/mountains-and-rural.md` `docs/regions/north-okanagan.md` `docs/VERNON-LANDMARKS.md` `docs/WORK-QUEUE.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/PRODUCT-BACKLOG.md` `cities/kelowna/tests/mountain.test.ts` `tools/bake/bake.py` `CHANGELOG.md` this file |
| Depends on | WS-VERNON, whose branch this one began from; a map release, which needs the user's own yes |
| Tests | types; all tests for Kelowna and Boston; the page build for Kelowna; the bake's own tests. A full bake of `da5af69` gave the map `6d488e5e70`, 82.9 MB packed (93.7 before), kept in the session's container and not on `tiles`. Against the live map the buildings and trees away from the edge are the same, and the ground differs by roundings. SilverStar was looked at beside Big White by day with snow (sample depths: the Province's feed cannot be reached from here), at night and at a phone's size, and the lake's shores in Kelowna and Penticton beside the live ones. `tools/pack-city.sh` itself was not run: its commands were, by hand, and the package unpacked to the same files |
| Next action | the user says yes to the map release, which goes with a new pull request |
