# WS-MAKERS

| Field | Value |
|---|---|
| Task | five makers of drink that the official visitor guides list and the map lacks (MAP-025) |
| Status | complete |
| Branch | `claude/five-makers` |
| Owner | the session `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Owns | none |
| Interfaces | `cities/<id>/outdoors.json`: under `makers`, a new optional `add`, for a place the listings lack or have wrong. `tools/bake/outdoors.py --makers`: only the makers made anew. A city that uses neither stays as it was |
| On main | all of it (pull request 121, `27d7df2`), 31 December 2026; live the same day |
| Kind | new |
| Queue item | `Q141` |
| Authorisation | the user, 30 December 2026: "add the five missing places in a follow-up", in answer to a list that named Ailm Estate, Vows & Vines Vineyard, The Hatching Post, Yellow Dog Brewing and Barley Mill Brew Pub, and left out Ellison Field Taphouse and Wild Ambition. Its pull request is covered by the standing yes in `CLAUDE.md`. Not the merge |
| Session | `session_01VtiR9SnjBoUjZLswenUBkQ`, which also has WS-WELCOME |
| Worktree | a folder of its own in that session's container |
| Agreed shared files | none |
| Modifies | `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/registry/map.json` `cities/kelowna/tests/makers.test.ts` `docs/NEW_CITY.md` `docs/PRODUCT-BACKLOG.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | nothing. WS-WELCOME (pull request 119) names these five as missing in the record `visitor-guides`: that sentence is put right there |
| Tests | on `7c263ef`: types clean; Kelowna 1790 passed, 3 skipped; Boston 2627 passed, 36 skipped; both builds pass; the Python tests of `tools/bake` and `cities/kelowna/bake` pass. In Chromium, by day, at 1280 × 800 and an iPhone 13's size: each of the five found by search, its mark in place, its card open. None lies on a reserve: the nearest is 709 m off (the province's outlines). Not tried: a real phone, Safari, and whether the four web addresses answer, which this environment's network does not allow |
| Next action | none: accepted by the user, 31 December 2026: "yes, I accept 119 and 121" |
| Stopped at | `7c263ef` |
| Done | the five have a mark and a card and are found by search; nothing else in `outdoors.json` changed but two names the search leaves out |
| Not done | Ellison Field Taphouse and Wild Ambition, by the user's choice of the five. Ailm Estate has no web address on its card: none was found with certainty |
| Reviewed | `7c263ef`, by second-agent: nothing left to put right. Read first on `3cc6c5f`: the data right, one weakness of the tool and six sentences or records put right since |
| Defects | made anew as a whole from the same release, `outdoors.json` would also gain 51 trails, most of them near Vernon, and give two others another length (Grey Canal Trail, Sidewinder): older than this work, and left alone by `--makers` |
| Decisions | none |
| Ready to integrate | it is on main |
