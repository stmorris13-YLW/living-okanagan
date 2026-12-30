# WS-TOOLS

| Field | Value |
|---|---|
| Task | the ten items after those of WS-REACH: measuring, saved places, light and season, flights, postcards, and five assessments |
| Status | ready for validation |
| In short | the ten after WS-REACH: measure, saved places, light and season, flights, postcards; five assessments |
| Branch | `claude/youthful-volta-ir1d8a` |
| Owner | the session `session_01VtiR9Q7xzKiEFU2pfMaKUq` |
| Owns | none |
| Interfaces | new switches in `city.json`: `measure`, `hours`, `flights`, `postcard`; without them a city stays as it was, and `postcard` needs `text.attribution`. A saved view in the browser (`lb.views`) may have a place and a name of its own. For other code: `App.tool` (a button by the compass), `App.footed` (a bar at the foot), `App.viewName`, `Engine.still` (one larger picture) and `Engine.unseen`: whatever is the visitor's own on the map has to be put in that list, or it lands on postcards |
| On main | all ten, Q084 to Q093 (pull request 89, `dc48f02`) |
| Kind | new |
| Queue item | `Q084` `Q085` `Q086` `Q087` `Q088` `Q089` `Q090` `Q091` `Q092` `Q093` |
| Authorisation | the user, 30 December 2026, in their words: "I trust you can make all relevant changes and or creations and merges and continue building past the next 10 in the backlog. Go 10 by 10 and continue you build". The next ten are those of WS-REACH, so these are the ten after them; which ten was left to the agent. Read as a yes to the work, to its pull request and to bringing main into this branch. The merge to main stays with the user, by the rules on main. No map release was named, so none is made |
| Session | "Backlog build in batches of ten", `session_01VtiR9Q7xzKiEFU2pfMaKUq` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. WS-REACH was first on main; its changes to `web/src/ui/app.ts`, `web/src/main.ts` and `web/src/ui/share.ts` are kept beside these |
| Modifies | `web/src/main.ts` `web/src/ui/app.ts` `web/src/ui/share.ts` `web/src/ui/clock.ts` `web/src/engine/engine.ts` `web/src/engine/camera.ts` `shared/city.ts` `cities/kelowna/city.json` `ARCHITECTURE.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` |
| Depends on | nothing. WS-REACH is on main and merged in; both sides are kept |
| Tests | 30 December 2026, on `1399e04`, with main merged in: types clean; Kelowna 1,485 passed, 3 skipped; Boston 1,008 passed, 35 skipped; Seattle 997 passed, 34 skipped; all three built. Looked at with a software renderer at the size of a phone and of a computer: every tool, by day, dusk, night and in snow; after the merge Places, measuring, a flight, postcards and light in a recording |
| Next action | none here: what the studies recommend goes on in WS-LOCAL. The user tries the postcard, a flight and measuring on a real phone |
| Stopped at | `1399e04` |
| Done | measure (Q084), saved places (Q085), light and season (Q086), five flights (Q087), postcards (Q088), and the assessments of places to eat and stay (Q089), photographs (Q090), coverage and confidence (Q091), farmland (Q092) and street trees (Q093) |
| Not done | nothing is built from the five assessments: each ends with decisions for the user. Of the 35 photographs on the first list 14 are not looked at yet: Wikimedia refuses the requests, also with the map's address as contact. None of the tools was tried on a real phone. How large a postcard a weak phone can make is set by its drawing limit, not measured |
| Reviewed | two agents that built none of it, 30 December 2026. The first, on measuring and saved places: 14 findings, all put right or answered. The second, on light, flights, postcards and the engine: 17 findings, all put right; the worst was that the circle round the visitor's own position could land on a postcard |
| Defects | none known. The circle round the visitor is kept out of a picture from `main.ts`, as `locate.ts` belongs to WS-VISITOR |
| Decisions | settled by the user, 30 December 2026: a postcard carries the address of the live site, not that of the copy it is made on ("Can we change the local host thing"); the design of the postcards is agreed ("The postcards look great"). Open: those at the end of each assessment |
| Ready to integrate | yes, once GitHub's checks pass; the merge is the user's |
