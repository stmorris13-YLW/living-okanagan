# WS-TOOLS

| Field | Value |
|---|---|
| Task | the ten items after those of WS-REACH: measuring, saved places, light and season, flights, postcards, and five assessments. Then a second ten (Q104 to Q113): City trees, places to stay, photographs, farm gates, seasons of fruit, farmland, the shape of the ground, blossom, the long temperature records, what the map knows of a place |
| Status | ready for validation |
| In short | twenty finished items: tools to measure, save and share, then City trees, places to stay, farms, photographs and what the map knows of a place |
| Branch | `claude/youthful-volta-ir1d8a` |
| Owner | the session `session_01VtiR9Q7xzKiEFU2pfMaKUq` |
| Owns | none |
| Interfaces | new switches in `city.json`: `measure`, `hours`, `flights`, `postcard`; without them a city stays as it was, and `postcard` needs `text.attribution`. A saved view in the browser (`lb.views`) may have a place and a name of its own. For other code: `App.tool` (a button by the compass), `App.footed` (a bar at the foot), `App.viewName`, `Engine.still` (one larger picture) and `Engine.unseen`: whatever is the visitor's own on the map has to be put in that list, or it lands on postcards. Second ten: more switches, `treelist`, `stay`, `photos`, `coverage`, `blossom` and `conditions.usual.long`. The picking order (SI-02) has City trees beside buildings, the nearer of the two first. A card may have `last` (a button after the others) and `photo`. New lists under `cities/kelowna/static/city/` are fetched on request (`web/src/live/late.ts`). `cities/kelowna/tests/coverage.test.ts` fails when `tiles.env` names a map that was not measured: the map-release owner runs the audit again (docs/KELOWNA.md) |
| On main | all ten, Q084 to Q093 (pull request 89, `dc48f02`) |
| Kind | new |
| Queue item | `Q084` `Q085` `Q086` `Q087` `Q088` `Q089` `Q090` `Q091` `Q092` `Q093` `Q104` `Q105` `Q106` `Q107` `Q108` `Q109` `Q110` `Q111` `Q112` `Q113` |
| Authorisation | the user, 30 December 2026, in their words: "I trust you can make all relevant changes and or creations and merges and continue building past the next 10 in the backlog. Go 10 by 10 and continue you build". The next ten are those of WS-REACH, so these are the ten after them; which ten was left to the agent. Read as a yes to the work, to its pull request and to bringing main into this branch. The merge to main stays with the user, by the rules on main. No map release was named, so none is made. For the second ten: the user, 30 December 2026: "Go 10 by 10 and continue you build", and "Yes to all" when asked to begin the next ten with street trees, places to stay and photographs. The other seven were chosen by the agent. Then, the same day: "This should be the last 10 before pausing", so no third ten is begun; and "You have my permission to create any and all prs and add the merge-approved labels.", read as this branch's own pull request, once it is checked. Not: a map release, anything added on reserve land |
| Session | "Backlog build in batches of ten", `session_01VtiR9Q7xzKiEFU2pfMaKUq` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. WS-CLARITY came to main first (pull request 91) and is merged in: both sides are kept |
| Modifies | `web/src/main.ts` `web/src/ui/app.ts` `web/src/ui/share.ts` `web/src/ui/clock.ts` `web/src/engine/engine.ts` `web/src/engine/camera.ts` `shared/city.ts` `cities/kelowna/city.json` `ARCHITECTURE.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` `web/src/ui/pick.ts` `web/src/ui/place.ts` `web/src/live/outdoors.ts` `web/src/live/overlays.ts` `web/src/engine/trees.ts` `cities/kelowna/registry/sources.json` `web/src/style.css` `web/src/engine/tiles.ts` `web/src/engine/env.ts` `web/src/engine/sky.ts` `web/src/live/late.ts` `web/src/ui/conditions.ts` `web/src/ui/measure.ts` `cities/kelowna/audit/` `docs/COVERAGE-AUDIT.md` |
| Depends on | nothing. WS-REACH is on main and merged in; both sides are kept |
| Tests | none yet |
| Next action | the user looks through Q104 to Q113 on the site and answers the two questions under Decisions; no third ten is begun until they say so |
| Stopped at | `dc48f02` |
| Done | the first ten, on main |
| Not done | the second ten |
| Reviewed | the first ten: two agents that built none of it, 30 December 2026. The first, on measuring and saved places: 14 findings, all put right or answered. The second, on light, flights, postcards and the engine: 17 findings, all put right; the worst was that the circle round the visitor's own position could land on a postcard. The second: none yet |
| Defects | none known |
| Decisions | (1) are the 237 fields of Kelowna that are likely orchards redrawn as orchards at the next map release? Recommended: yes. (2) May the page say in words that something is not drawn on First Nations reserves? It does for places to stay, the edge of the farmland and, from before, schools. Recommended: yes, keep it: an open gap without a word looks like a mistake |
| Ready to integrate | no: just begun |
