# WS-CYCLING

| Field | Value |
|---|---|
| Task | Kelowna's cycling network made whole: lines name their street where the City does, unpaved paths apart from paved ones, kinds told apart by more than colour, joined with the rail trails, a key on the map and one press to show it all; and Vernon, Penticton and West Kelowna in the backlog |
| Status | complete |
| In short | Kelowna's cycling network with names, a key and one press to show it |
| Branch | `claude/practical-davinci-pmyr4x` |
| Owner | the session `session_01VtiR9S6GqeFvScmTrZgJMn` |
| Owns | none |
| Interfaces | `o/meta.json` (SI-03): optional `keys`, more keys to lines like the one `key` there is, which stays as it is; `thick` of a key becomes optional. A new overlay `unpavedpaths`, taken out of `sharedpaths` |
| On main | all of it (pull request 109, `75d82b7`), 30 December 2026 (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Kind | new |
| Queue item | `Q114` |
| Authorisation | the user, 30 December 2026: "Map and add the extensive bike network to Kelowna. Add to the backlog that this needs to be done for Vernon, Penticton and West Kelowna too." Under the standing request of the same day this covers its pull request, as a draft and then ready. The three towns are for the backlog, not to be built. Not: the merge, a map release |
| Session | `session_01VtiR9S6GqeFvScmTrZgJMn` |
| Worktree | the session's own container |
| Agreed shared files | none needed: looked at on 30 December 2026 after a fetch. No other branch changes the cycling files, `overlays.ts` or `keys.ts`. WS-PRESSES and WS-TRAFFIC change other lines of `app.ts` and `main.ts`, and WS-PRESSES other rows of the queue: whoever is second keeps both |
| Modifies | `cities/kelowna/bake/cycling.mjs` `cities/kelowna/static/city/o/` `cities/kelowna/city.json` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/cycling.test.ts` `cities/kelowna/tests/eyes.test.ts` `cities/kelowna/tests/layers.txt` `cities/kelowna/tests/page-layers.json` `web/src/live/overlays.ts` `web/src/ui/keys.ts` `web/src/ui/app.ts` `tests/overlays.test.ts` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/DISCOVERY-DATA.md` `docs/NEW_CITY.md` |
| Depends on | nothing |
| Tests | on `675a9c8`, with main of pull requests 106 and 107 in it, 30 December 2026: types clean; Kelowna 1696 passed, 3 skipped; Boston 1148 and 36; Seattle 1137 and 35; the three builds; the network and its key looked at once more. Before that looked at in Chromium with software drawing on `a0f206c`, whose cycling code and baked files are the same: the whole city, the wide view, downtown by day and by night, the winter preview, a phone's size (390 x 800), the panel, the key and a card. The Python tests of the bakes, 31 files on `a0f206c`: 23 pass, 8 fail (`test_bake`, `test_gyro`, `test_kettle`, `test_penticton`, `test_roofs`, `test_rutland`, `test_terrain`, `test_westside`), and the same 8 with the same messages on an untouched copy of main of that day; no Python was changed. Not tried: a real phone; the link to the City's page, which refuses this container |
| Next action | none: the user accepted it on 30 December 2026 (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Stopped at | `675a9c8` |
| Done | Kelowna's cycling network in four layers from the City's own list: lanes apart from traffic (17 km), paved shared paths (46 km), unpaved ones (43 km), painted lanes (306 km), by colour, width and dashes; a card with the street, the kind, the year and the primary network where the City has them; one press "By bicycle" with the rail trails, and a key on the map. The three basic layers were live before this (Q042). In the backlog, proposed and not begun: Vernon (Q115), Penticton (Q116), West Kelowna (Q117) |
| Not done | none of what was asked. Left out: the path over the William R. Bennett Bridge, which the City's list does not have; the search does not know "bike lanes" |
| Reviewed | `675a9c8`, by second-agent: nothing to fix in the code or the data, and the merge of main is clean. It read `a0f206c`, `056e843` and `ca27294` before that; what it found there was put right. It compared the baked files with the City's service: identical |
| Defects | none known that harm. 81 of the 1,421 lines, nearly all paths, have no name in the City's list and say only what they are. `cities/kelowna/tests/page-layers.json` was behind main before this for layers of others; only the cycling rows were put right |
| Decisions | the merge. Later: a yes to Q115, Q116 and Q117 |
| Ready to integrate | yes, with the user's merge; no map release |
