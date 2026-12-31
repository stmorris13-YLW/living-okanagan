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
| On main | the tours and the first visit (pull request 119, `0ac55d4`), 31 December 2026 (UTC). Not the photographs (Q125) |
| Kind | new |
| Queue item | `Q123` `Q124` `Q125` |
| Authorisation | the user, 30 December 2026: "I authorise building MAP-047 (visitor tours), MAP-009 (first visit) and MAP-060 (more photos), as scoped here, and opening the pull request as a draft. Keep it a draft until I have approved the tour text and the photos. Not authorised: the merge, a map release, contacting anyone, or adding sponsor names, logos or ads." The scope: three tours in `tours.json` (a first look, wine country route by route, the ale trail), from the official guides, in our own words, each fact with a source; the choices after "I agree" and "See it by day", without a change to the notice; the photographs numbered 22 to 35 in the assessment. Gaps in the map's makers are listed, not added. PD-09 and PD-13 stay open and are kept to. The text of the three tours as it stands at `22204b9`: approved by the user, 30 December 2026 ("I do approve"). Leaving draft without the photographs: the user, 30 December 2026, "yes, the photos can follow separately" |
| Session | `LO · WELCOME · Visitor tours and first visit`, `session_01VtiR9SnjBoUjZLswenUBkQ` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/ui/app.ts` `web/src/ui/first.ts` `web/src/ui/first.css` `web/src/ui/hours.ts` `web/src/ui/hours.css` `web/src/ui/place.ts` `web/src/main.ts` `web/src/live/tours.ts` `web/src/live/thing-trust.ts` `shared/city.ts` `cities/kelowna/city.json` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/registry/` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/` `tests/` `README.md` `ARCHITECTURE.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/PERFORMANCE.md` `docs/PHOTOGRAPHS-ASSESSMENT.md` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | for the photographs: Wikimedia Commons, which refused the one request made on 30 December 2026 (HTTP 429). By the user's rule nothing more was asked |
| Tests | on `c0fbe8e`, with main up to pull request 121 brought in, and documents alone since: types clean; Kelowna 1816 passed, 3 skipped; Boston 2645 passed, 36 skipped; the builds of both pass. Seattle on `44e7529`: 1215 passed, 35 skipped, and its build; the limits held by `weight.test.ts` are kept. Looked at before that merge, which changes nothing of the tours or the first visit, in Chromium with software drawing and no live feeds: all 19 stops on 1280 × 800 and on an iPhone 13's size, by day and after dark, and one in summer; the first visit on both, by keyboard alone, over a shared link, and on a page loaded again before and after an answer. Not tried: a real phone, Safari, Firefox, a real screen reader, a stop with live feeds on, the wiring in `app.ts` by a test |
| Next action | the photographs (Q125), in a pull request of their own, once the user has them. The tours and the first visit are accepted by the user, 31 December 2026: "yes, I accept 119 and 121" |
| Stopped at | `6580839` |
| Done | Q123: three tours, 19 stops, each with its guide and the pages of its facts. Q124: a card asks someone new where to begin, chosen by `first` in `city.json`, with the light of day on offer after dark. Two tools no longer lie over the close button of a stop's card on a phone |
| Not done | Q125, blocked: Wikimedia refused the request for the records of photographs 22 to 35, so none was looked at or added. Hints about the tools, which are in the scope of MAP-009 but not of this work. Five of the places the map lacked came with WS-MAKERS; Ellison Field Taphouse and Farming Karma are only named, in the record `visitor-guides` |
| Reviewed | `6580839`, by second-agent: nothing to put right. Read before that on `44e7529`, `c0fbe8e`, `5d4c34a`, `ca6712a`, `23ad330` and `22204b9`: every sentence of the tours against the saved pages, the code, and the merge of main. First 14 findings, then 8, then 5, all put right but these: `app.ts` itself has no test, and the list of sources says of a page read on a day that it "describes" that day, as other cards do |
| Defects | the page's own program, styles and letters weigh 487 kB on a first visit, over the 450 kB agreed on 29 December 2026. `main` was over it already; this adds about 1.3 kB |
| Decisions | the merge. Then, apart from it: how to get the photographs, and whether the limit of 450 kB goes up or the program is made lighter |
| Ready to integrate | the tours and the first visit are on main; the photographs are not begun |
