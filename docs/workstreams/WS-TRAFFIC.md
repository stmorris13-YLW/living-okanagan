# WS-TRAFFIC

| Field | Value |
|---|---|
| Task | the ambient traffic made again: cars that stop at lights, fewer of them, more kinds of cars and trucks, and better models for every road vehicle, the bus included |
| Status | complete |
| In short | ambient traffic as real models that stop at lights, and a better bus |
| Branch | `claude/awesome-bohr-mjx717` |
| Owner | the session `session_01VtiR9NxwjfyCG7Sv5iBMEd` |
| Owns | none |
| Interfaces | a city may bring `static/city/signals.json` (docs/NEW_CITY.md); `City.streets`, `signalPosts` and `posted` in `web/src/engine/tiles.ts`. The layer `traffic`, its switch and its hourly volume stay as they are, and so do the tiles and their numbers |
| On main | all of it (pull request 110, `bd5754a`), 30 December 2026 (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Kind | new |
| Queue item | none: a direct request of the user |
| Authorisation | the user, 30 December 2026: "Ambient traffic needs a rework, stopping at lights less traffic more variation in the cars trucks. They also in some videos appear like below. I think all vehicles should have like an upgrade. The bus is too." Under the standing request of the same day this covers its pull request, as a draft and then ready. Not: the merge, a map release |
| Session | LO · TRAFFIC · Cars and buses, `session_01VtiR9NxwjfyCG7Sv5iBMEd` |
| Worktree | the session's own container |
| Agreed shared files | none needed: looked at on 30 December 2026 after a fetch. No branch that main lacks commits of changes the ground shader, the models, the fleet or the signals |
| Modifies | `web/src/engine/ground.ts` `web/src/engine/env.ts` `web/src/engine/tiles.ts` `web/src/engine/tile.worker.ts` `web/src/engine/props.ts` `web/src/live/models.ts` `web/src/live/fleet.ts` `web/src/main.ts` `cities/kelowna/city.json` `cities/kelowna/registry/sources.json` `ARCHITECTURE.md` `docs/DATA-TRUST.md` `docs/NEW_CITY.md` |
| Depends on | nothing |
| Tests | on `c71ea7d`, 30 December 2026, with main in it: `npm run typecheck` clean; `CITY=kelowna npm test` 1,748 passed, 3 skipped; `npm test` (Boston) 1,194 passed, 36 skipped; both builds pass; all 32 bake tests in Python pass. Memory of the page against main, by `tools/dev/perf.mjs` at `e5a66b8`: Downtown Kelowna 64.6 to 72.4 MB, Downtown Vernon 54.0 to 61.2 MB, within the limits. Looked at on screen, with a software renderer: every shape and the buses by day and by night, junctions, queues, snow, phone size. Not looked at: any other city, a real phone, a real graphics card |
| Next action | none: accepted by the user, 30 December 2026 (Kelowna time): "Yes to all", to a list of seven changes that were live and still needed the user's yes, this one among them (written down by WS-AUDIT) |
| Stopped at | `c71ea7d` |
| Done | vehicles as real shapes from one table (`web/src/engine/vehicles.ts`); lanes, junctions and lights (`web/src/live/roadnet.ts`); cars that obey them (`web/src/live/drivers.ts`); fewer cars; new buses, in their lane; signals, stop signs and crossings of the valley (`cities/kelowna/bake/signals.py`) |
| Not done | `cities/kelowna/DATA_SOURCES.md` was not made again: `npm run registry` writes the health of the feeds into it, and most feeds cannot be reached from this container. The picture that the user meant ("appear like below") never arrived |
| Reviewed | `c71ea7d`, by second-agent: read in four rounds, its own runs on the real map. It found eight faults; six are put right (false lights at tile borders, the net laid again for each tile, lights out of step after a pan, an error in the shadow pass, a bus that jumped, posts gone while the layer was off), a long frame is mostly gone, and a mark on a roundabout out of sight is left. Nothing on reserve land. The last change, a car that loses its leave when the light turns red, was found right |
| Defects | now and then a single car, or a few behind it, waits too long at a hard junction and fades out after 150 seconds: in 17 simulated drives of six minutes at the busiest hour with some 240 cars, one car in each of four, three of them at the crossing near (3000, 640). Known cause of one, near (1, 407): a car keeps its leave when the one that waits in front of it is two short lanes on. Where ramps lie almost on top of the highway before they join, near (-2060, 460), cars drive through each other. A roundabout cut by a tile that is taken up keeps its old mark until the tile is back, out of sight. By the reviewer's sweep, not seen in a drive: a car that stands a little past its stopping place may flicker its brake lights during amber (`web/src/live/drivers.ts`, `may`: the test for a car without leave measures to the stopping place, not to the line) |
| Decisions | none |
| Ready to integrate | yes, once the user has looked at it |
