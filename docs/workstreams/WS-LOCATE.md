# WS-LOCATE

| Field | Value |
|---|---|
| Task | MAP-061, where am I: a button that shows the visitor's own position on the map, with how exact it is and what is near |
| Status | active |
| Branch | `claude/inspiring-ramanujan-7ibtg3` |
| Owner | the session `session_01VtiR9PexHZnDzoTLEkEjzD` |
| Owns | `web/src/ui/locate.ts` `tests/locate.test.ts` |
| Interfaces | a new key `locate` in `city.json`, off unless a city sets it; the `permissions-policy` header of a city that does; the view in the page's address and in shared links |
| On main | none |
| Kind | new |
| Queue item | `Q060` |
| Authorisation | the user, 29 December 2026: "Where am I", in answer to which of MAP-060 to MAP-063 to build first. Read as a yes to building MAP-061 on this branch. Not: a pull request, a merge, a map release |
| Session | `session_01VtiR9PexHZnDzoTLEkEjzD` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/main.ts` `web/src/ui/app.ts` `web/src/ui/share.ts` `web/src/style.css` `server/src/main.ts` `shared/city.ts` `cities/kelowna/city.json` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `CHANGELOG.md` |
| Depends on | nothing. WS-PLAY changes `cities/kelowna/city.json` and `CHANGELOG.md` too, in other lines |
| Tests | none yet |
| Next action | build it |
| Stopped at | `3667c08` |
| Done | nothing yet |
| Not done | all of it |
| Reviewed | none yet |
| Defects | none known |
| Decisions | none |
| Ready to integrate | no: just begun |
