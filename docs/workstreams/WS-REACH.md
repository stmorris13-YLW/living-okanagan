# WS-REACH

| Field | Value |
|---|---|
| Task | the ten items after those of WS-DISCOVERY: bus stops and creeks in search and links, keyboard and screen reader, faint text, "near a bus", road works pages, the rock on six cards, small phone faults, the creek on gauge cards, lake water quality |
| Status | active |
| In short | the next ten: reach (search, links, keyboard, readable text) and small facts on cards |
| Branch | `claude/trusting-feynman-p1z7rt` |
| Owner | the session `session_01VtiR9P2hhsNX2hrf7cb6Pi` |
| Owns | none |
| Interfaces | the search's list of things and the links of cards (SI-01, SI-02) gain bus stops and creeks |
| On main | none |
| Kind | new |
| Queue item | `Q072` `Q073` `Q074` `Q075` `Q076` `Q077` `Q078` `Q079` `Q080` `Q081` |
| Authorisation | the user, 29 December 2026, naming the ten and their order: "What I say yes to: the work, merging main into your own branch when it has moved, and opening one pull request when the ten are done and reviewed. The merge to main is mine." Limits, in their words: "Nothing new on reserve land, and no nsyilxcən names or syilx stories, until the communities have been consulted"; "Ellison and Kekuli Bay campgrounds keep their plain mark"; "A first visit stays under 10.5 MB, and the map's own lists under 230 kB"; "Fire bans are linked to, never stated"; "No map release, and don't write to anyone for me". They approved the host coms.api.gov.bc.ca the same day |
| Session | `session_01VtiR9P2hhsNX2hrf7cb6Pi` |
| Worktree | the session's own container |
| Agreed shared files | none needed: looked at on 29 December 2026 after a fetch. No pull request is open. Of the branches that main lacks commits of, only `claude/confident-darwin-qfntw6` (WS-COURTS, "On main: all of it") changes `web/src/ui/app.ts` or `web/src/main.ts`; none changes `share.ts` or `pick.ts` |
| Modifies | `cities/kelowna/adapters/env/_watersheds.json` `cities/kelowna/adapters/env/water.ts` `cities/kelowna/bake/gauges.mjs` `cities/kelowna/bake/lakes.py` `cities/kelowna/bake/stops.py` `cities/kelowna/bake/test_lakes.py` `cities/kelowna/bake/test_stops.py` `cities/kelowna/city.json` `cities/kelowna/places/northend.json` `cities/kelowna/places/peachland.json` `cities/kelowna/places/provincial.json` `cities/kelowna/places/summerland.json` `cities/kelowna/places/west.json` `cities/kelowna/registry/sources.json` `cities/kelowna/static/city/lakes.json` `cities/kelowna/static/city/stops.json` `cities/kelowna/tests/creeks.test.ts` `cities/kelowna/tests/kelowna.test.ts` `cities/kelowna/tests/lakes.test.ts` `cities/kelowna/tests/places.test.ts` `cities/kelowna/tests/search.test.ts` `cities/kelowna/tests/stops.test.ts` `cities/kelowna/tests/watersheds.test.ts` `cities/kelowna/tests/weight.test.ts` `docs/ACCESSIBILITY-AUDIT.md` `docs/BUS-SERVICE.md` `docs/GEOLOGY-ASSESSMENT.md` `docs/KELOWNA.md` `docs/PHONE-FAULTS.md` `docs/SEARCH-QUERIES.md` `docs/STREET-WORKS-ASSESSMENT.md` `docs/WATER-QUALITY-ASSESSMENT.md` `docs/WATERSHEDS-ASSESSMENT.md` `docs/WORK-QUEUE.md` `shared/city.ts` `shared/known.ts` `tests/air-chart.test.ts` `tests/map-nav.test.ts` `web/index.html` `web/src/engine/camera.ts` `web/src/live/creeks.ts` `web/src/live/lakes.ts` `web/src/live/late.ts` `web/src/live/outdoors.ts` `web/src/live/stops.ts` `web/src/main.ts` `web/src/style.css` `web/src/ui/app.ts` `web/src/ui/card.ts` `web/src/ui/lakewater.ts` `web/src/ui/layers-panel.ts` `web/src/ui/place.ts` `web/src/ui/readings.ts` `web/src/ui/search.ts` `web/src/ui/share.ts` |
| Depends on | nothing |
| Tests | after each item the tests it touches; the full run comes at the end |
| Next action | the full checks, then a second agent's review |
| Stopped at | `ae85839` |
| Done | Q072: bus stops and creeks in search and in links; a stop is known by its system and number, a creek by its name and place; the lists (54 and 6 kB) come with the first letter typed, the layer, or a link; Q073 (the first notice is a dialog; panels take the keyboard and give it back; open state, ring, regions); Q074 (faint text at 58%, the credits and the masthead readable over snow); Q075 (a switch for keyboard shortcuts; numbers in button names; no camera motion for who asked for less); Q076 ("Near a bus" on the cards of places); Q077 (links to the road works pages of eight towns); Q078 (the rock on six cards; a card for Knox Mountain); Q079 (phone faults 7, 8, 11 and 13); Q080 (the creek and the size of its watershed on 24 gauge cards); Q081 (the water of five lakes: samples tested against the reports, then a card for each) |
| Not done | the change log, the pull request |
| Reviewed | none yet |
| Defects | none known |
| Decisions | none |
| Ready to integrate | no: just begun |
