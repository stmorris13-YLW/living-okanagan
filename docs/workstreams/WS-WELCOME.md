# WS-WELCOME

| Field | Value |
|---|---|
| Task | three things for visitors: tours (MAP-047), a first visit that asks who you are (MAP-009), more photographs (MAP-060), so that the site can be shown to Tourism Kelowna |
| Status | active |
| In short | visitor tours, a first visit with a choice, and more photographs |
| Branch | `claude/intelligent-heisenberg-dmeyx9` |
| Owner | the session `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Owns | none |
| Interfaces | a new setting `first` in `city.json`: which tours someone new is offered, by id, and whether the day is offered after dark. A city without it stays as it was |
| On main | none |
| Kind | new |
| Queue item | `Q123` `Q124` `Q125` |
| Authorisation | the user, 30 December 2026: "I authorise building MAP-047 (visitor tours), MAP-009 (first visit) and MAP-060 (more photos), as scoped here, and opening the pull request as a draft. Keep it a draft until I have approved the tour text and the photos. Not authorised: the merge, a map release, contacting anyone, or adding sponsor names, logos or ads." The scope: three tours in `tours.json` (a first look, wine country route by route, the ale trail), from the official guides, in our own words, each fact with a source; the choices after "I agree" and "See it by day", without a change to the notice; the photographs numbered 22 to 35 in the assessment. Gaps in the map's makers are listed, not added. PD-09 and PD-13 stay open and are kept to |
| Session | `LO · WELCOME · Visitor tours and first visit`, `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/ui/app.ts` `web/src/style.css` `shared/city.ts` `cities/kelowna/city.json` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/static/city/photos/` `cities/kelowna/tests/` `tests/` `docs/NEW_CITY.md` `docs/PHOTOGRAPHS-ASSESSMENT.md` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | access to the official guides and to Wikimedia Commons, which this container's network does not allow yet |
| Tests | none yet |
| Next action | build the first visit |
| Stopped at | `dba007f` |
| Done | nothing yet |
| Not done | all of it |
| Reviewed | none yet |
| Defects | none known |
| Decisions | the user approves the text of the tours and the photographs; then the merge |
| Ready to integrate | no: a draft until the user has approved the text and the photographs |
