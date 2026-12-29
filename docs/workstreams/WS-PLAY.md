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
| Agreed shared files | none yet. **Changed before it was settled, in `637774e`:** `web/src/main.ts` and `web/src/live/world.ts`, which the entry of WS-TEN owns "until this work is on main". All of its branch is in main (`6e625e4`), but whether that ends its claim is for the user to say. Asked of the user on 29 December 2026 |
| Modifies | `web/src/main.ts` `web/src/live/world.ts` `web/src/ui/pick.ts` `web/src/ui/clock.ts` `web/src/engine/camera.ts` `web/src/engine/engine.ts` `web/src/engine/post.ts` `web/src/engine/tiles.ts` `web/src/engine/trees.ts` `cities/kelowna/city.json`. Still to come: `cities/kelowna/registry/sources.json` `cities/kelowna/places/rutland.json` `cities/kelowna/tests/layers.txt` `CHANGELOG.md` |
| Depends on | nothing |
| Next action | the user settles the shared files (see Agreed shared files) and whether main is merged in; until then only the files owned here are worked on. Then tests, builds, review by another |

## Overlap with WS-DISCOVERY (`claude/keen-heisenberg-age7ve`, `3552d7e`)

- `cities/kelowna/city.json` (the group "Outdoors & sport") and `web/src/ui/pick.ts` (`PLACES`): both add to the same line. Git stops on it; both additions are to be kept.
- `web/src/main.ts`: git joins it without a word, and it is then wrong. Their `outdoors.found` sets `world.spots = outdoors.spots()`, which takes the marks of the play parks off the map. Whoever comes second makes it call `spots()`, which this branch adds.
