# WS-PLAY

| Field | Value |
|---|---|
| Task | Kelowna's play parks for parents: what stands in each playground, a closer likeness of it on the map, and a way to scout a park before bringing the children |
| Status | ready for validation |
| Branch | `claude/sharp-feynman-90ph7i` |
| Owner | the session `session_01VtiR9RRPWeq3T3GLbaZn5H` |
| Owns | `web/src/live/play.ts` `web/src/live/playgear.ts` `web/src/ui/scout.ts` `web/src/ui/scout.css` `cities/kelowna/play.json` `cities/kelowna/bake/play.py` `cities/kelowna/static/city/play.json` (new files of this workstream) |
| Interfaces | a new file of its own, `play.json`, read by the page; a new layer in the panel (SI-03) and cards of places (SI-02). No new ground types, props or other shared numbers, and no change to the baked map |
| On main | none |
| Kind | new |
| Queue item | none: the user asked for it directly |
| Authorisation | the user, 29 December 2026: "go big on the play parks in Kelowna", like Centennial Park: list the structures, make the parks look more like they are, "a virtual way for parents to scope out a park". Read as a yes to building it on this branch. The same day, "Yep" to merging the newest main into this branch and to a draft pull request to main. Not: taking it out of draft, a merge to main, a map release |
| Session | `session_01VtiR9RRPWeq3T3GLbaZn5H` |
| Worktree | the session's own container |
| Agreed shared files | none needed any more: `637774e` changed `web/src/main.ts` and `web/src/live/world.ts` while the copy of WS-TEN on this branch still owned them, without having asked. WS-TEN is complete and has given them back (pull request 61) |
| Modifies | `web/src/main.ts` `web/src/live/world.ts` `web/src/ui/app.ts` `web/src/ui/pick.ts` `web/src/ui/clock.ts` `web/src/engine/camera.ts` `web/src/engine/engine.ts` `web/src/engine/post.ts` `web/src/engine/tiles.ts` `web/src/engine/trees.ts` `cities/kelowna/city.json` `cities/kelowna/places/rutland.json` `cities/kelowna/registry/map.json` `cities/kelowna/registry/sources.json` `cities/kelowna/registry/_status.json` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/layers.txt` `cities/kelowna/tests/trust.test.ts` `tests/layers.test.ts` `docs/KELOWNA.md` `CHANGELOG.md` |
| Depends on | nothing |
| Next action | the user looks at the draft pull request, best on a real phone; what was put right after the review is read once more by somebody other than the builder; then the user decides on the merge |
| Tests | on the merge with main (`d0498a1`) and the line after it: types clean; Kelowna 1376 passed, 2 skipped; Boston 937 passed, 25 skipped; Seattle 926 passed, 24 skipped; the 29 Python test files, with `CITY=kelowna`; the builds of all three. Looked at in a container without a graphics card, at the lowest quality: the look round from the button of the card at 375x640, 390x780 and 1200x750, with the window turned, keys, double click, Escape, sent elsewhere, and a link opened meanwhile; on the merge at 390x780. Not tried: a real phone, full quality |
| Stopped at | `92a39e0`; draft pull request 75 |
| Done | 38 play parks as a layer with cards, 15 of them with a list of what stands there; 13 of those drawn piece by piece and to be looked round from close by (Quilchena and Gyro Beach keep the model of the map); shade, slope and distances reckoned; sources and licences recorded; the change log and docs; the 15 findings of a review put right; tests |
| Not done | lists for the other 23 parks: the guide Okanagan Family Fun has none for them, neither on its pages nor on its map, and kelowna.ca refuses automated reading; Rotary Beach Park, which the guide says has a playground, is missing, because the map has no outline of one; the real place of each piece, which is published nowhere |
| Reviewed | an agent that built none of it read the change at `3aa9457` on 29 December 2026: 15 findings, all put right in `73a30d8`, the worst that on a phone the bar hid half the playground. What was put right was checked by its builder only |
| Defects | both found are put right: `637774e` had a preset among the groups of layers in `city.json`, which broke the list of layers; a portable toilet and zip lines of Ballou Park were told of Rowcliffe Park |
| Decisions | the user's: when the pull request is taken out of draft and merged. The agent's own: where a piece stands, its colours and its look are representative, and the page says so; five outlines are plain shapes, because the map has none; old houses in Burne Park are left out, because the City's park covers them (an inference); kelowna.ca refuses automated reading, and that was not got round |
| Ready to integrate | no: a draft, until it was looked at on a phone and what was put right was read by another |

## What the merge with main settled

Main's `outdoors.found` set the marks of the outdoors alone, which took the play parks off the map; it is `spots` now, which sets both.
A press, a hover and a double click on the map do nothing while `scout.on`, and the address is not written.
