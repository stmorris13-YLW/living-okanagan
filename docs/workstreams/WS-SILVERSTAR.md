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
| Modifies | `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/areas.geojson` `cities/kelowna/bake/areas.py` `cities/kelowna/adapters/env/water.ts` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/kelowna.test.ts` `cities/kelowna/tests/geographic-programme.test.ts` `shared/city.ts` `web/src/live/ski.ts` `tests/ski.test.ts` `tools/bake/shore.py` `tools/pack-city.sh` `deploy/push.sh` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/PRODUCT-VISION.md` `docs/GEOGRAPHIC-PROGRAMME.md` `docs/regions/mountains-and-rural.md` `docs/regions/north-okanagan.md` `docs/VERNON-LANDMARKS.md` `docs/WORK-QUEUE.md` `CHANGELOG.md` this file |
| Depends on | WS-VERNON, whose branch this one began from; a map release, which needs the user's own yes |
| Tests | under way |
| Next action | look at the first bake |
