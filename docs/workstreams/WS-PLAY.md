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
| Agreed shared files | none needed any more: `637774e` changed `web/src/main.ts` and `web/src/live/world.ts` while the copy of WS-TEN on this branch still owned them, without having asked. WS-TEN is complete and has given them back (pull request 61) |
| Modifies | `web/src/main.ts` `web/src/live/world.ts` `web/src/ui/app.ts` `web/src/ui/pick.ts` `web/src/ui/clock.ts` `web/src/engine/camera.ts` `web/src/engine/engine.ts` `web/src/engine/post.ts` `web/src/engine/tiles.ts` `web/src/engine/trees.ts` `cities/kelowna/city.json` `cities/kelowna/places/rutland.json` `cities/kelowna/registry/map.json` `cities/kelowna/registry/sources.json` `cities/kelowna/registry/_status.json` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/layers.txt` `cities/kelowna/tests/trust.test.ts` `tests/layers.test.ts` `docs/KELOWNA.md` `CHANGELOG.md` |
| Depends on | nothing |
| Next action | main is 51 commits ahead again (`f96dc45`) and is merged in when the user agrees; how the four conflicts are settled is below. Then the full checks, and a pull request if the user wants one |
| Tests | on `73a30d8`: types clean; Kelowna 1259 passed, 2 skipped; Boston 896 passed, 24 skipped; the 10 Python tests of `test_play.py`; both builds. Tried as joined with main `f96dc45`, settled as below and then undone: types clean, Kelowna 1375 passed, 2 skipped; Boston 937 passed, 25 skipped; no build, because the guard stops it. Looked at in a container without a graphics card, at the lowest quality: the look round from the button of the card at 375x640, 390x780 and 1200x750, with the window turned, keys, double click, Escape, sent elsewhere, and a link opened meanwhile. Not tried: a real phone |
| Stopped at | `73a30d8`, and after it one line of text, the dot of "where am I" and one more key in the look round |
| Done | 38 play parks as a layer with cards, 15 of them with a list of what stands there; 13 of those drawn piece by piece and to be looked round from close by (Quilchena and Gyro Beach keep the model of the map); shade, slope and distances reckoned; sources and licences recorded; the change log and docs; the 15 findings of a review put right; tests |
| Not done | main merged in (waits for the user); lists for the other 23 parks: the guide Okanagan Family Fun has none for them, neither on its pages nor on its map, and kelowna.ca refuses automated reading; Rotary Beach Park, which the guide says has a playground, is missing, because the map has no outline of one; the real place of each piece, which is published nowhere |
| Reviewed | an agent that built none of it read the change at `3aa9457` on 29 December 2026: 15 findings, all put right in `73a30d8`, the worst that on a phone the bar hid half the playground. What was put right was checked by its builder only |
| Defects | both found are put right: `637774e` had a preset among the groups of layers in `city.json`, which broke the list of layers; a portable toilet and zip lines of Ballou Park were told of Rowcliffe Park |
| Decisions | the user's: whether main is merged into this branch, and whether there is a pull request. The agent's own: where a piece stands, its colours and its look are representative, and the page says so; five outlines are plain shapes, because the map has none; old houses in Burne Park are left out, because the City's park covers them (an inference); kelowna.ca refuses automated reading, and that was not got round |
| Ready to integrate | no: main has to be merged in first |

## Joining it with main (`f96dc45`), tried and undone on 29 December 2026

Four files conflict. Both sides are kept in each:

- `CHANGELOG.md`: this branch's entry stands first.
- `cities/kelowna/city.json` (the group "Outdoors & sport") and `web/src/ui/pick.ts` (`PLACES`): the line of main, with `play` added.
- `web/src/main.ts`: main's lines, with `playFile` in what a link waits for; no address written, no press, no hover and no double click while `scout.on`; `play` and `scout` in `window.lb`.
- `web/src/main.ts` also, where git joins without a word and it is then wrong: `outdoors.found = () => { world.spots = outdoors.spots(); world.invalidate(); }` becomes `outdoors.found = spots;`, or the marks of the play parks go off the map.
