# WS-WINTER

| Field | Value |
|---|---|
| Task | four places for the winter that the map lacks, and a tour "January in the valley" (MAP-022, MAP-025, MAP-047), from Tourism Kelowna's newsletter of 1 January 2027 |
| Status | ready for validation |
| Branch | `claude/bold-turing-e3ksdi` |
| Owner | the session `session_01VtiR9NhubtcdV7jrruCmCz` |
| Owns | none |
| Interfaces | none: data in forms that exist, `cities/kelowna/places/` and `tours.json` |
| On main | none |
| Kind | new |
| Queue item | `Q144` |
| Authorisation | the user, 1 January 2027: asked "Should I go ahead and build the four place cards and the January list?", they answered "Yes". The four: Kelowna Nordic, Sovereign Lake Nordic Centre, Kelowna Community Theatre, Kelowna Visitor Centre. Its one small pull request is covered by the standing yes in `CLAUDE.md`. Not: the merge, a map release, dated events, saunas, restaurants, anything on reserve land or in nsyilxcən |
| Session | `session_01VtiR9NhubtcdV7jrruCmCz` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/places/` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/registry/sources.json` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/tests/` `docs/LANDMARK-SOURCES.md` `docs/KELOWNA.md` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `docs/changes/` |
| Depends on | nothing |
| Tests | 1 January 2027, at `40392c9`: `npm run typecheck`, `CITY=kelowna npm test` (1,768 passed, 68 skipped) and `CITY=kelowna npm run build`, all without errors. On a local build with the released map: every stop and card at 1400 by 900 before the corrections to the text, and every one whose text changed at 390 by 844 after them. Boston not run: no shared code changed |
| Next action | the user reads the pull request and merges it, or says what to change |
| Stopped at | `40392c9` |
| Done | four cards; the tour `january`, 8 stops; tests, sources and documents |
| Not done | the place of the lodge of Sovereign Lake: no open record of it was found, so the mark is at the car park and the card says so. The sites of Kelowna Nordic, Sovereign Lake and the theatre could not be opened from here. What is on, saunas and restaurants: left out on purpose |
| Reviewed | `c7f1e96`, by second-agent: two sentences and two small points open, each then changed as it proposed. It had read every sentence against its page at `5d8bd54` and found seven things, put right: the length and height of Myra Canyon, winter tires for both ski hills, two phrases too near their source, two figures without theirs, one record, the line on age |
| Defects | none known |
| Decisions | none |
| Ready to integrate | yes, by the user |
