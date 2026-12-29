# WS-PLAY

| Field | Value |
|---|---|
| Task | Kelowna's play parks for parents: what stands in each playground, a closer likeness of it on the map, and a way to scout a park before bringing the children |
| Status | active |
| Branch | `claude/sharp-feynman-90ph7i` |
| Owner | the session `session_01VtiR9RRPWeq3T3GLbaZn5H` |
| Owns | `web/src/live/play.ts` `web/src/live/playgear.ts` `web/src/ui/scout.ts` `web/src/ui/scout.css` `cities/kelowna/play.json` `cities/kelowna/bake/play.py` `cities/kelowna/static/city/play.json` (new files of this workstream) |
| Interfaces | a new file of its own, `play.json`, read by the page; a new layer in the panel (SI-03) and cards of places (SI-02). No new ground types, props or other shared numbers, and no change to the baked map |
| On main | none |
| Kind | new |
| Queue item | none: the user asked for it directly |
| Authorisation | the user, 29 December 2026: "go big on the play parks in Kelowna", like Centennial Park: list the structures, make the parks look more like they are, "a virtual way for parents to scope out a park". Read as a yes to building it on this branch. Not: a pull request, a merge, a map release |
| Session | `session_01VtiR9RRPWeq3T3GLbaZn5H` |
| Worktree | the session's own container |
| Agreed shared files | none needed any more: `637774e` changed `web/src/main.ts` and `web/src/live/world.ts` while the copy of WS-TEN on this branch still owned them, without having asked. On the newer main WS-TEN is complete and has given them back (pull request 61) |
| Modifies | `web/src/main.ts` `web/src/live/world.ts` `web/src/ui/pick.ts` `web/src/ui/clock.ts` `web/src/engine/camera.ts` `web/src/engine/engine.ts` `web/src/engine/post.ts` `web/src/engine/tiles.ts` `web/src/engine/trees.ts` `cities/kelowna/city.json`. Still to come: `cities/kelowna/registry/sources.json` `cities/kelowna/places/rutland.json` `cities/kelowna/tests/layers.txt` `CHANGELOG.md` |
| Depends on | nothing |
| Next action | main is merged in when the user agrees (21 commits behind, over the limit of 15). Until then only tests and the files owned here. Then the source records, builds, review by another |
| Tests | on `0b11f49`, without the newer main: types clean; Kelowna's suite and Boston's pass; the 27 Python test files pass. Builds not run. Looked at in a container without a graphics card, at the lowest quality: all 13 drawn playgrounds from close by at 960x600, one at 390x780, one on a winter night, and leaving the look round. Not tried: a real phone |
| Stopped at | `0b11f49` |
| Done | 38 play parks as a layer with cards, 15 of them with a list of what stands there; 13 of those drawn piece by piece and to be looked round from close by (Quilchena and Gyro Beach keep the model of the map); shade, slope and distances measured; tests |
| Not done | main merged in (waits for the user); the source record in `cities/kelowna/registry/sources.json`, without which the card says "Source, basis and date not known"; the text on this playground in `cities/kelowna/places/rutland.json`; `CHANGELOG.md` and the docs; the builds; lists for the other 23 parks |
| Reviewed | no: shared code and data, so somebody other than the builder has to |
| Defects | the one found was put right: `637774e` had a preset among the groups of layers in `city.json`, which broke the list of layers |
| Decisions | the user's: whether main is merged into this branch. The agent's own: where a piece stands, its colours and its look are representative, and the page says so; five outlines are plain shapes, because the map has none; old houses in Burne Park are left out, because the City's park covers them (an inference); kelowna.ca refuses automated reading, and that was not got round |
| Ready to integrate | no |

## Overlap with WS-DISCOVERY (`claude/keen-heisenberg-age7ve`, `3552d7e`)

- `cities/kelowna/city.json` (the group "Outdoors & sport") and `web/src/ui/pick.ts` (`PLACES`): both add to the same line. Git stops on it; both additions are to be kept.
- `web/src/main.ts`: git joins it without a word, and it is then wrong. Their `outdoors.found` sets `world.spots = outdoors.spots()`, which takes the marks of the play parks off the map. Whoever comes second makes it call `spots()`, which this branch adds.
