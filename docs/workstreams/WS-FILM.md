# WS-FILM

| Field | Value |
|---|---|
| Task | Give Kelowna the film and the still that the page shows where the live map cannot run, cut from the user's highlights film |
| Status | complete |
| In short | the short film for browsers without WebGL 2 |
| Branch | `claude/sweet-cray-unrsaw` |
| Owner | the session `session_01VtiR9RNQReAWUtCHUEhASr` |
| Owns | none |
| Interfaces | in every city: the fallback page takes back its promise of a film that cannot be read, the page without JavaScript carries the city's credit line, and the server sends `.mp4` as `video/mp4` |
| On main | all of it (pull request 104), merged as `24594ae` on 2026-12-30 UTC |
| Kind | new |
| Queue item | none: a fault found while answering the user's question about WebGL 2 |
| Authorisation | the user, 30 December 2026, on being told that the page is empty and shown what would be built: "Can you use this? Check the session that built it backyard LinkedIn", with the film `living-okanagan-highlights.mp4`. Not: the merge |
| Session | "Living city WebGL2 fallback video", `session_01VtiR9RNQReAWUtCHUEhASr` |
| Worktree | the session's own container |
| Agreed shared files | none: nobody owns `web/src/main.ts`, `web/index.html`, `web/vite.config.ts` or `server/src/main.ts`, and no branch looked at changes these lines (three old ones were not: `archive/recovered-work`, `satellites`, `tiles`) |
| Modifies | `cities/kelowna/static/media/preview.mp4` `cities/kelowna/static/media/poster.jpg` `cities/kelowna/tests/film.test.ts` `web/src/main.ts` `web/index.html` `web/vite.config.ts` `server/src/main.ts` `docs/changes/2026-12-30-film.md` |
| Depends on | nothing; no map release |
| Tests | on `5890d40`, 30 December 2026: types clean; Kelowna 1616 passed, 67 skipped (most need the baked map, which was not installed); Boston 1138 and 36; Seattle 1127 and 35; the three builds. The page looked at in Chromium, served by the real server: without WebGL 2 at 1280 x 800, 390 x 844 and 844 x 390, with software drawing on a phone's size, with the film kept from loading, and without JavaScript; the credits measured clear of the button at 11 sizes from 320 to 1920 wide. On the live site after the merge, in Chromium: the film plays without WebGL 2 at 1280 x 800 and 390 x 844, and with software drawing. The user opened the film by its address on their iPhone and it plays. Not tried: the page itself in Safari, Firefox, and the page after graphics memory runs out |
| Next action | none. The user accepted it on 30 December 2026 |
| Stopped at | `5890d40` |
| Done | the film (27 s, 3.4 MB, no sound) and its still. Where they come from: `living-okanagan-highlights.mp4`, which the session "Backyard discovery build LinkedIn post" filmed from this map on 30 December 2026 and the user handed over. The captions, the wildfire years and the end card are cut away, and the end runs into the start. The sources are the map's own: the end card named OpenStreetMap contributors, Overture Maps, BC Transit, the City of Kelowna, the Province of BC, Environment Canada and Natural Resources Canada, and said that season, sky and light were chosen for filming. The page also takes back its promise where the film cannot be read, and names the map's sources without JavaScript |
| Not done | none |
| Reviewed | `5890d40`, by second-agent: nothing that must be fixed; its smaller points on `4e323d8` were taken up |
| Defects | none that harm. Where a phone blocks films from starting by themselves (iPhone in Low Power Mode, by reasoning, not tried) the still stays under "Here is a short film of it". The film is nearly square, so a wide screen shows about 60% of its height, a little soft |
| Decisions | none: the user accepted it as complete on 30 December 2026 |
| Ready to integrate | yes |
