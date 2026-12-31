# WS-VISITOR

| Field | Value |
|---|---|
| Task | what a tourist would miss: ten improvements that were not in the backlog, the four the user chose added to it, and now the first of them built: MAP-061, where am I |
| Status | complete |
| In short | MAP-060 to MAP-063 are in the backlog on main (pull request 63). MAP-061, a button that shows the visitor their own position, is on main |
| Branch | `claude/inspiring-ramanujan-7ibtg3` |
| Owner | the session `session_01VtiR9PexHZnDzoTLEkEjzD` |
| Owns | `web/src/ui/locate.ts` `tests/locate.test.ts` |
| Interfaces | the numbers MAP-060 to MAP-063, which are permanent; a new key `locate` in `city.json`, off unless a city sets it, and the `permissions-policy` header of a city that does; the view in the page's address and in shared links, which leaves out the visitor's position |
| On main | the four backlog items (pull request 63) and MAP-061 (pull request 65, `d823029`) |
| Kind | new |
| Queue item | `Q060` |
| Authorisation | the user, 29 December 2026: "List 10, rank by impact and add the most impactful to the backlog". The same day: "Open the pr to put 060 on main. I also like where am I. I love places to eat and stay. I love the postcard aspect", read as a yes to the pull request and to those three as proposed items. Documents only. Not: building any of them, the merge. Later that day, asked which of the four to build first: "Where am I. 63 merged", read as a yes to building MAP-061 on this branch. Then "Yes" to bringing main into this branch, putting right the two clashes and opening the pull request. Not: its merge, a map release |
| Session | `session_01VtiR9PexHZnDzoTLEkEjzD` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/main.ts` `web/src/ui/app.ts` `web/src/ui/share.ts` `web/src/style.css` `server/src/main.ts` `shared/city.ts` `cities/kelowna/city.json` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `CHANGELOG.md` `README.md` `ARCHITECTURE.md` |
| Depends on | nothing. WS-PLAY and WS-DISCOVERY change other lines of `city.json`, the change log and the queue |
| Tests | On `6685da0`, joined with main: types, `CITY=kelowna npm test` (1253 passed), `npm test` for Boston (901 passed), Seattle's tests, and the three builds. Looked at on screen in a browser without a graphics card and with a simulated position: phone upright by day, phone on its side, computer by night; permission refused, outside the map, a rough position, walking on, the dot tapped, a search begun meanwhile, and pressed at a place the address already had. Not looked at: a real phone, summer and winter, Boston's page |
| Next action | none: the user accepted it on 30 December 2026 (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Stopped at | `6685da0` |
| Done | the button, the dot and its ring, the list of what is near, the refusals, the header, the address and the links |
| Not done | none. The user tried it: "60 and 88 work fine" |
| Reviewed | an agent that did not build it read the code. It found six defects: two ways the position could still reach a link or the address, an old time in the list, a late answer that closed what had been begun, a dot that stopped gestures, and a button that switched off from far out. All six are put right, with tests; it has not read them again |
| Defects | none known. The pieces of map around the visitor are fetched as for any view, so the server can tell roughly which area is looked at |
| Decisions | the merge |
| Ready to integrate | yes, but for the trial on real phones |
