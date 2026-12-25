# WS-GOLF

| Field | Value |
|---|---|
| Task | Golf courses as detailed parts of the map that can be clicked |
| Kind | transition |
| Status | ready for validation |
| In short | new work: main first |
| On main | all of it |
| Session | "Kelowna beaches, golf, and activities", `session_01VtiR9QiSufPsPhidrWUsEC`. Verified session: idle, nothing unpushed |
| Branch | `claude/youthful-meitner-pq0brv` |
| Worktree | the session's own container (reported clean) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `ARCHITECTURE.md` `CHANGELOG.md` `README.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/city.json` `cities/kelowna/fairways.geojson` `cities/kelowna/bake/fairways.py` `cities/kelowna/registry/_status.json` `cities/kelowna/registry/sources.json` `cities/kelowna/static/courses.json` `cities/kelowna/tests/golf.test.ts` `tests/golf.test.ts` `tools/bake/bake.py` `tools/bake/codec.py` `tools/bake/golf.py` `tools/bake/osm_extract.py` `tools/bake/osm_tags.py` `tools/bake/overture_layers.py` `tools/bake/test_golf.py` `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/live/golf.ts` `web/src/live/layers.ts` `web/src/live/props.ts` `web/src/live/ski.ts` `web/src/live/world.ts` `web/src/main.ts` `web/src/style.css` `web/src/ui/app.ts` |
| Interfaces | ground types 48 to 52; season previews now show fair weather, sand has a new texture, and phones hide the status line under a card, in every city |
| Depends on | a map release, before golf shows on the live site |
| Against main | verified on GitHub: `95a0e43`, 4 ahead, 0 behind |
| Tests | reported: 321 passed and 2 skipped (Kelowna), types and 7 bake test files passed, on the merged code. Production build not run since the merge. Boston had 3 failures before the merge and has not been run since |
| Risks | `city.json` was reformatted (338 changed lines for a change of credits), which invites conflicts. `release/living-kelowna-city-ab5d0a6311.tar` in its container is out of date and must not be published. The beaches and courts sessions asked for code it dropped: it is on `archive/recovered-work` |
| Can resume | ready for validation |
| Next action | check golf in the browser on the new map, run the production build, and put back the formatting of `city.json` |
