# WS-GEOGRAPHY

| Field | Value |
|---|---|
| Task | The geographic programme: the map's 111 areas in regional programmes, one way to assess them, a register of opportunities for each region, and their place in the backlog and the queue. Planning only. Also Q009, the list of Penticton's landmarks: a document, on this branch because its queue row is here |
| Status | complete |
| In short | complete: the regions, their grades and the opportunities, on main |
| On main | all of it (pull request 24) |
| Branch | `claude/geographic-programme` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | the table of areas in `docs/GEOGRAPHIC-PROGRAMME.md` and the register in `docs/GEOGRAPHIC-OPPORTUNITIES.md`, which their test reads. What the audit (Q001) is expected to deliver |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. WS-COVERAGE is doing Q001: its state and authorisation in the queue are left as they are |
| Modifies | `docs/PRODUCT-VISION.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/WORK-QUEUE.md` `docs/WORKTREE-REGISTER.md` (this entry) `docs/GEOGRAPHIC-PROGRAMME.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/regions/` `docs/PENTICTON-LANDMARKS.md` `cities/kelowna/tests/geographic-programme.test.ts` |
| Against main | `62fd9d7` is merged in, with the audit, the map on surveyed ground, the Rail Trail and Kelowna's surveyed heights; 0 behind |
| Risks | the summed grades are the audit's, of `living-kelowna-city-35b1cece0c.tar`. The map has changed since: `0f9517d669` has surveyed ground in part of Kelowna, so REG-03 is graded too low for its ground. The outcome of Q001 in the queue was refined at the user's request while WS-COVERAGE was at work on it: the wider report is not part of what the user authorised there until they say so in that session. The user accepted its report on 25 December 2026. Q001 is complete |
| Depends on | nothing |
| Tests | passed on 25 December 2026: types; Kelowna 501 (4 skipped); Boston 441 (6 skipped); production build. The new test was seen to fail on six deliberate mistakes. All of it was run again after `2855900` was merged in: Kelowna 505, Boston 444. Nothing was looked at in the browser: nothing drawn has changed |
| Can resume | yes |
| Next action | none here. The cards of Penticton (Q010) are done, by WS-PENTICTON. The user asks the First Nations themselves (PD-13). Closed on 29 December 2026 by WS-HARDENING, to which the user left the judgement |
