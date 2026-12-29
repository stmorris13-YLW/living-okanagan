# WS-DISCOVERY

| Field | Value |
|---|---|
| Task | the ten items of the backlog after those of WS-TEN: Q040 to Q049 |
| Status | ready for validation |
| In short | ten items built and tested; waits for a yes to join one table of the queue with main, then the builds and the pull request |
| Branch | `claude/keen-heisenberg-age7ve` |
| Owner | the session `session_01VtiR9T9rv875A1A2nByAbk` |
| Owns | none |
| Interfaces | the outdoors data (SI-07): new kinds of place in `outdoors.json`; the city's own lists (SI-08): new files only |
| On main | none |
| Kind | new |
| Queue item | `Q040` `Q041` `Q042` `Q043` `Q044` `Q045` `Q046` `Q047` `Q048` `Q049` |
| Authorisation | the user, 29 December 2026, in their words: "you can make all relevant changes and or creations and merges and continue building past the next 10 in the backlog. Go 10 by 10". The next ten are WS-TEN's, so these are the ten after them; which ten was left to the agent. Read as a yes to the work and to a pull request. The merge stays with the user, because the rules on main let no other session do it. No map release was named, so none is made |
| Session | LO · DISCOVERY · Ten items after WS-TEN, `session_01VtiR9T9rv875A1A2nByAbk` |
| Worktree | the session's own container |
| Agreed shared files | none. WS-TEN owns `main.ts`, `app.ts`, `style.css`, `place.ts`, `layers.ts`, `world.ts` and `overlays.ts`; none of them is changed here |
| Modifies | `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/DISCOVERY-DATA.md` `docs/NEW_CITY.md` `docs/WATERSHEDS-ASSESSMENT.md` `docs/CLIMATE-ASSESSMENT.md` `CHANGELOG.md` `web/src/live/outdoors.ts` `tests/outdoors.test.ts` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `cities/kelowna/city.json` `cities/kelowna/listed.json` `cities/kelowna/bake/listed.py` `cities/kelowna/bake/cycling.mjs` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/static/city/o/` `cities/kelowna/places/regional.json` `cities/kelowna/places/peachland.json` `cities/kelowna/places/summerland.json` `cities/kelowna/places/pentictonparks.json` `cities/kelowna/places/vernonparks.json` `cities/kelowna/places/naramata.json` `cities/kelowna/places/lumby.json` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/listed.test.ts` `cities/kelowna/tests/cycling.test.ts` `cities/kelowna/tests/eyes.test.ts` |
| Depends on | nothing. WS-TEN adds rows at the same place of the queue: whoever reaches main second puts both in |
| Tests | on this branch, without main as it is now: types clean; Kelowna 972 passed, 2 skipped, again after the corrections; Boston 707 passed, 6 skipped; all Python test files passed. Tried once with main (`8fbeb71`) merged in and not committed: types clean, Kelowna 974 passed, Boston 708. **The builds of Kelowna and Boston did not run**: the guard stops builds more than 15 commits behind main. Looked at in a container without a graphics card, at the lowest quality, on the map `c71a60c715`: Peachland, Naramata, Summerland, Lumby, a campground, the cycling layers; day, night, summer, winter, and a phone's size. Not looked at: the new map `7036c27004`, a real phone |
| Next action | with the user's yes: merge main, join the one table as under Decisions, run `outdoors.py --listed`, the tests and both builds, look at the new map, and open the pull request |
| Stopped at | not stopped |
| Done | all ten items: 22 more places to camp, pitches and closures (Q040); 12 libraries, 9 halls, 100 schools (Q041); three layers of cycling routes in Kelowna (Q042); cards of 99 parks in four towns (Q043, Q044) and of 15 regional parks (Q045); the assessments of watersheds (Q046) and climate (Q047); 24 cards in Peachland, Summerland, Naramata and Lumby (Q048, Q049). What was left out, and why, is in [DISCOVERY-DATA.md](../DISCOVERY-DATA.md) |
| Not done | main is not merged in: see Next action. The towns' own sites could not be opened, so what a park has was read through a search engine. `DATA_SOURCES.md` was not made again: it needs a server that reaches every feed. Peachland has 4 cards beside its parks, not ten: no more had an official source |
| Reviewed | a second agent that built none of it, 29 December 2026, on `e9f0b70`: every card against the map's bounds, the towns' outlines and the reserves; about 20 claims by web search; the lists, the cycling lines, the code for other cities, both assessments. One thing to put right (the size of Giant's Head Park), seven that should be, six small. Put right since: sizes from outlines left out or marked "about", none for regional parks; the cards of BX Trail, Campbell Mountain and the Peach Orchard dog beach taken out; the shares of snowfall explained; Deer Park in Vernon known as the park of the card. Left: a ball field in Penticton is still called "Kiawanis Park". The corrections were not read a second time |
| Defects | a full run of `outdoors.py` changes other things too (courts in a strip north of Vernon), so only `--listed` was used. `pipes.mjs` overwrites the list of layers `o/meta.json`; Q039 of WS-TEN mends it. The base map has Deer Park in Vernon twice, from before. Where a list of WS-TEN and this one meet in `sources.json`, `eyes.test.ts` (the number of layers) and `o/meta.json`, whoever is second puts both in |
| Decisions | one for the user: how the table of `docs/WORK-QUEUE.md` is joined with main. Proposed: the rows Q029 to Q032 as main has them, then Q040 to Q049 of this branch; nothing else conflicts |
| Ready to integrate | no: main is not merged in and the builds have not run |
