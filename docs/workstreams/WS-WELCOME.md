# WS-WELCOME

| Field | Value |
|---|---|
| Task | three things for visitors: tours (MAP-047), a first visit that asks who you are (MAP-009), more photographs (MAP-060), so that the site can be shown to Tourism Kelowna |
| Status | ready for validation |
| In short | visitor tours and a first visit with a choice; the photographs wait for Wikimedia |
| Branch | `claude/intelligent-heisenberg-dmeyx9` |
| Owner | the session `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Owns | none |
| Interfaces | a new optional setting `first` in `city.json`: which tours someone new is offered, by id, and whether the day is offered after dark. New optional fields of a tour: `from` at a stop (the pages its facts are from) and `read` on the tour (the day they were read). `--over` beside `--dock` on the page: the height of the preview bar above a tour's bar. A city without them stays as it was |
| On main | none |
| Kind | new |
| Queue item | `Q123` `Q124` `Q125` |
| Authorisation | the user, 30 December 2026: "I authorise building MAP-047 (visitor tours), MAP-009 (first visit) and MAP-060 (more photos), as scoped here, and opening the pull request as a draft. Keep it a draft until I have approved the tour text and the photos. Not authorised: the merge, a map release, contacting anyone, or adding sponsor names, logos or ads." The scope: three tours in `tours.json` (a first look, wine country route by route, the ale trail), from the official guides, in our own words, each fact with a source; the choices after "I agree" and "See it by day", without a change to the notice; the photographs numbered 22 to 35 in the assessment. Gaps in the map's makers are listed, not added. PD-09 and PD-13 stay open and are kept to |
| Session | `LO · WELCOME · Visitor tours and first visit`, `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/ui/app.ts` `web/src/ui/first.ts` `web/src/ui/first.css` `web/src/ui/hours.ts` `web/src/ui/hours.css` `web/src/ui/place.ts` `web/src/main.ts` `web/src/live/tours.ts` `web/src/live/thing-trust.ts` `shared/city.ts` `cities/kelowna/city.json` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/registry/` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/` `tests/` `README.md` `ARCHITECTURE.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/PERFORMANCE.md` `docs/PHOTOGRAPHS-ASSESSMENT.md` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | for the photographs: Wikimedia Commons, which refused the one request made on 30 December 2026 (HTTP 429). By the user's rule nothing more was asked |
| Tests | none yet |
| Next action | build the first visit |
| Stopped at | `dba007f` |
| Done | nothing yet |
| Not done | all of it |
| Reviewed | none yet |
| Defects | none known |
| Decisions | the user approves the text of the tours and the photographs; then the merge |
| Ready to integrate | no: a draft until the user has approved the text and the photographs |
