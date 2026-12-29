# WS-TEN

| Field | Value |
|---|---|
| Task | the next ten items of the backlog: Q004, Q005, Q007 and Q033 to Q039 |
| Status | ready for validation |
| In short | all ten built, reviewed, joined with main and looked at; the user decides whether a pull request is opened |
| Branch | `claude/determined-johnson-ipa6h7` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27`, with an agent for each item |
| Owns | `web/src/main.ts` `web/src/ui/app.ts` `web/src/style.css` `web/src/ui/place.ts` `web/src/live/layers.ts` `web/src/live/world.ts` `web/src/live/overlays.ts` (agreed by the user, 29 December 2026, until this work is on main or given up) |
| Interfaces | `shared/model.ts` and the source records (SI-11), the layer list and overlays (SI-03), the app shell (SI-01), the card (SI-02), tours (SI-12), the form of the page's address. New in `city.json`: `share`, `compass`, `layers`, `cards`, `conditions`; without them a city stays as it was. A new layer needs a source record, a line in each city's `layers.txt`, and a word in `web/src/ui/pick.ts` ([how](../ADDING-A-LAYER.md)) |
| On main | none |
| Kind | new |
| Queue item | `Q004` `Q005` `Q007` `Q033` `Q034` `Q035` `Q036` `Q037` `Q038` `Q039` |
| Authorisation | the user, 29 December 2026: these ten items with the scopes in the queue, one agent each, all on this one branch. Also the written recommendations for D3, D4, D6, L1 and L2, and that later items build on earlier ones on this branch before those are on main. Not: a merge, a pull request, a map release. Later the same day: main may be merged into this branch now and until the ten are finished |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container, with a local worktree for each item beside it. Nothing is pushed from those: finished work is brought together here |
| Agreed shared files | none owned by another |
| Modifies | `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` `docs/DATA-TRUST.md` `docs/LAYER-ARCHITECTURE.md` `docs/IOT.md` `docs/NEW_CITY.md` `ARCHITECTURE.md` `CHANGELOG.md` `shared/model.ts` `shared/city.ts` `docs/ADAPTERS.md` `cities/kelowna/city.json` `cities/kelowna/registry/` `cities/kelowna/places/` `cities/kelowna/adapters/env/` `cities/kelowna/bake/pipes.mjs` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/static/city/o/` `server/src/adapters/env/_readings.ts` `web/src/engine/camera.ts` `web/src/engine/tiles.ts` `web/src/live/outdoors.ts` `web/src/ui/readings.ts` `web/src/ui/search.ts` |
| Depends on | nothing |
| Tests | on the last code, with main (`0fece56`) in it: types clean; Kelowna 1204 passed, 2 skipped; Boston 873 passed, 24 skipped; Seattle 862 passed, 23 skipped; Toronto 877 passed, 21 skipped; the Kelowna and Boston builds pass; the 26 Python test files pass with `CITY=kelowna`. Looked at in a container without a graphics card, at the lowest quality, on the map `0358e5ae8e`: the Layers panel, Conditions now and places side by side at 1600x900 and 390x844, cards of places from lists. Links, compass, scale, tours and the other cards were looked at before main came in. Not tried: a real phone, a screen reader, Safari and Firefox, the other cities' maps on screen, a real weather alert or wildfire |
| Next action | the user decides on the merge of the draft pull request from this branch |
| Stopped at | `ecb4a79` |
| Done | Q033 to Q039, Q004, Q005 and Q007: what each brought is in [PRODUCT-BACKLOG.md](../PRODUCT-BACKLOG.md) under its item and in [CHANGELOG.md](../../CHANGELOG.md). Main merged in twice, both sides kept; the layers of WS-DISCOVERY have a place in the panel, a card and a source |
| Not done | the line on the state of all feeds (D5); signs in About, the texts in the agreed words and the test with visitors (steps 6 to 8 of [DATA-TRUST.md](../DATA-TRUST.md)); cards for Ellison, Kekuli Bay, Campbell-Brown and Sudbury Beach, which wait for the user (PD-13); the limits of late and stopped are to be looked at again at the end of January 2027 (D4). Links to bcparks.ca and penticton.ca could not be opened from here |
| Reviewed | by agents that built none of it, 29 December 2026: Q033 to Q039 joined (11 faults), the Layers panel and the first repairs (11), the facts of parks, beaches and buses against their originals, the cards and the second repairs (10), Conditions now (13). All were put right. The last repairs of Conditions now were read and run by the integrator, not by a second reviewer, and one more thing was changed: an estimated wind gives no direction, because it was right in only half the cases |
| Defects | a snow station's own card shows one age for all its readings; landmarks without a page of their own say "one or more of" the landmark sources; after a press on the map the keyboard starts from the top of the page. In `.claude/hooks/`, for WS-GOVERNANCE: a build behind `flock` is not seen by the guard |
| Decisions | D3, D4, D6, L1 and L2 as recommended, by the user, 29 December 2026. How near a station must be to speak for a place is the agent's own judgement, written with its reasons in `web/src/live/conditions.ts` |
| Ready to integrate | the draft pull request was authorised by the user, 29 December 2026; its merge is not, and is the user's own |
