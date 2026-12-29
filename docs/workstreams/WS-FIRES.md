# WS-FIRES

| Field | Value |
|---|---|
| Task | the live wildfire feed fails now and then with HTTP 400 from the Province's map server; find out why and make it hold |
| Status | ready for validation |
| In short | the wildfire feed asks again when the Province's server refuses, and shows fires without their perimeters; not merged |
| Branch | `claude/youthful-gauss-q5j28f` |
| Owner | the session `session_01VtiR9Q3y8a5VH7xU1Dhqyq` |
| Owns | none |
| Interfaces | the words of an HTTP error in `server/src/core/adapter.ts`, which every feed's health shows |
| On main | none |
| Kind | new |
| Queue item | none: the user asked for the repair directly |
| Authorisation | the user, 29 December 2026: "fix the live wildfires feed", and "Yep" to a pull request to main. Not: the merge |
| Session | `session_01VtiR9Q3y8a5VH7xU1Dhqyq` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/adapters/env/wildfires.ts` `server/src/core/adapter.ts` `docs/FEED-FAILURES.md` `CHANGELOG.md` |
| Depends on | nothing. WS-DISCOVERY adds other lines to `docs/FEED-FAILURES.md` |
| Tests | on `fd38e38`: typecheck; Kelowna 1,182 and Boston 875 tests pass; both builds; Seattle's tests and build; one poll of the real server answers (no fires, as it is winter). A refusal was only ever tried with made-up answers: the real one did not come back while we watched |
| Next action | the user merges the pull request, or says what to change |
| Stopped at | `fd38e38` |
| Done | a refused question is asked again after 2 and 6 seconds; fires are shown when only the perimeters fail, with the last outlines known, also after a restart; the log has the reason of each refusal ("asked again") |
| Not done | why the Province's server refuses is not known: the old log had cut the reason off. A refusal that lasts longer than the three tries still fails the poll. A second source, the ArcGIS copy named in the BC Data Catalogue, was not tried: its host is closed to this session |
| Reviewed | a second agent read `41ac65b` and found one middling and six small faults; five are put right in `fd38e38`, which nobody but the builder has read |
| Defects | after 2 hours without perimeters the feed is called "error" though the fires are fresh; fires from such a poll are not kept over a restart |
| Decisions | main and this branch each added an entry at the top of `CHANGELOG.md`: keep both, one after the other? |
| Ready to integrate | no: the pull request is a draft until that conflict is settled with the user |
