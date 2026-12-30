# WS-KINSMENCARD

| Field | Value |
|---|---|
| Task | the cards of Kinsmen Beach, the Apple and the Waterfront Park concession, by two documents of the City that the user handed over: the rest of Q082 |
| Status | ready for validation |
| Branch | `claude/kinsmen-card` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none until this is on main, where WS-FOURAREAS, of the same session, still has `docs/LANDMARK-SOURCES.md` and the test under "Agreed shared files"; from then on those two |
| Interfaces | none |
| On main | none |
| Kind | new |
| Queue item | `Q082` |
| Authorisation | the user, 30 December 2026: handed over the City's sheet on Kinsmen Park, asked for in order to correct its card. The correction missed the merge of pull request 80 by two minutes, hence this branch. The same day: yes to a draft pull request, with the City's bid package for the concessions. The same day, from the user's own knowledge: the Apple is right where it is; at Tugboat Bay the south building is the washrooms and the north one the concession. Not: a merge, a map release |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | `docs/LANDMARK-SOURCES.md` `cities/kelowna/tests/landmark-sources.test.ts` (WS-FOURAREAS, of the same session) |
| Modifies | `cities/kelowna/places/beaches.json` `docs/PRODUCT-BACKLOG.md` `CHANGELOG.md` `docs/workstreams/WS-FOURAREAS.md` (this session's own, closed after its merge) |
| Depends on | nothing |
| Tests | types clean; Kelowna 1377 passed, 2 skipped; the Kelowna build passes. No shared code changed, so Boston was not run. In a browser, lowest quality: the four cards at 1300x850, one of them at 390x844. Not tried: a real phone |
| Next action | the user merges the draft pull request |
| Stopped at | `7e4f493` |
| Done | Kinsmen Beach names the City's sheet; its card says that there is no sandy beach; the Apple and the Waterfront Park concession name the City's bid package; at Tugboat Bay the washrooms (south) and the concession (north) have a card each |
| Not done | 22 of the 60: see [LANDMARK-SOURCES.md](../LANDMARK-SOURCES.md) |
| Reviewed | the places that the bid package marks: measured again by an agent that built none of it, 30 December 2026; same buildings and directions, and its distances were taken over. The card of Kinsmen Beach was held against the text that the user handed over by its author alone |
| Defects | for the next map release, in `cities/kelowna/bake/`: no band of sand at Kinsmen Park (`BANDS` in waterfront.py); the model at Tugboat Bay takes the name of the washrooms and loses its two serving windows (beachside.py). Until then a click on that model opens the card of the concession, whose text says which building is which |
| Decisions | for the user: whether Jewel Park becomes "Jewell Park", as the City's list and page have it |
| Ready to integrate | yes; the user said yes to the draft pull request; its merge is the user's own |
