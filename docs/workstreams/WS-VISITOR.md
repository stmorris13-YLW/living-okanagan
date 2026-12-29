# WS-VISITOR

| Field | Value |
|---|---|
| Task | what a tourist would miss: ten improvements that were not in the backlog, the four the user chose added to it, and now the first of them built: MAP-061, where am I |
| Status | active |
| In short | MAP-060 to MAP-063 are in the backlog on main (pull request 63). MAP-061, a button that shows the visitor their own position, is built on this branch |
| Branch | `claude/inspiring-ramanujan-7ibtg3` |
| Owner | the session `session_01VtiR9PexHZnDzoTLEkEjzD` |
| Owns | `web/src/ui/locate.ts` `tests/locate.test.ts` |
| Interfaces | the numbers MAP-060 to MAP-063, which are permanent; a new key `locate` in `city.json`, off unless a city sets it, and the `permissions-policy` header of a city that does; the view in the page's address and in shared links, which leaves out the visitor's position |
| On main | the four backlog items (pull request 63) |
| Kind | new |
| Queue item | `Q060` |
| Authorisation | the user, 29 December 2026: "List 10, rank by impact and add the most impactful to the backlog". The same day: "Open the pr to put 060 on main. I also like where am I. I love places to eat and stay. I love the postcard aspect", read as a yes to the pull request and to those three as proposed items. Documents only. Not: building any of them, the merge. Later that day, asked which of the four to build first: "Where am I. 63 merged", read as a yes to building MAP-061 on this branch. Not: a pull request for it, a merge, a map release |
| Session | `session_01VtiR9PexHZnDzoTLEkEjzD` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/main.ts` `web/src/ui/app.ts` `web/src/ui/share.ts` `web/src/style.css` `server/src/main.ts` `shared/city.ts` `cities/kelowna/city.json` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `CHANGELOG.md` `README.md` `ARCHITECTURE.md` |
| Depends on | nothing. WS-PLAY and WS-DISCOVERY change other lines of `city.json`, the change log and the queue |
| Tests | being run |
| Next action | the full checks, and a look by someone other than its builder |
| Stopped at | `83c9416` |
| Done | the button, the dot and its ring, the list of what is near, the refusals, the header, the address and the links |
| Not done | the trial on a real iPhone and a real Android phone, which needs the user |
| Reviewed | under way |
| Defects | none known |
| Decisions | none open. The hosting stays on the free plan for now, the user said on 29 December 2026 |
| Ready to integrate | no: being checked |
