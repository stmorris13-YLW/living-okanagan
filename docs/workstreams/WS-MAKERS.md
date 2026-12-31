# WS-MAKERS

| Field | Value |
|---|---|
| Task | five makers of drink that the official visitor guides list and the map lacks (MAP-025) |
| Status | ready for validation |
| Branch | `claude/five-makers` |
| Owner | the session `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Owns | none |
| Interfaces | `cities/<id>/outdoors.json`: under `makers`, a new optional `add`, for a place the listings lack or have wrong. `tools/bake/outdoors.py --makers`: only the makers made anew. A city that uses neither stays as it was |
| On main | none |
| Kind | new |
| Queue item | `Q141` |
| Authorisation | the user, 30 December 2026: "add the five missing places in a follow-up", in answer to a list that named Ailm Estate, Vows & Vines Vineyard, The Hatching Post, Yellow Dog Brewing and Barley Mill Brew Pub, and left out Ellison Field Taphouse and Wild Ambition. Its pull request is covered by the standing yes in `CLAUDE.md`. Not the merge |
| Session | `session_01VtiR9SnjBoUjZLswenUBkQ`, which also has WS-WELCOME |
| Worktree | a folder of its own in that session's container |
| Agreed shared files | none |
| Modifies | `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/registry/map.json` `cities/kelowna/tests/makers.test.ts` `docs/NEW_CITY.md` `docs/PRODUCT-BACKLOG.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | nothing. WS-WELCOME (pull request 119) names these five as missing in the record `visitor-guides`: whichever of the two reaches main second puts that sentence right |
| Tests | none yet |
| Next action | look at the five on screen, and have the change read by a second agent |
| Stopped at | the first commit of this branch |
| Done | the five are in the data, with a test |
| Not done | nothing known |
| Reviewed | none yet |
| Defects | made anew as a whole from the same release, `outdoors.json` would also gain 51 trails, most of them near Vernon, and give two others another length (Grey Canal Trail, Sidewinder): older than this work, and left alone by `--makers` |
| Decisions | the merge |
| Ready to integrate | no: not yet read by a second agent |
