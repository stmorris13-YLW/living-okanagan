# WS-FIRES

| Field | Value |
|---|---|
| Task | the live wildfire feed fails now and then with HTTP 400 from the Province's map server; find out why and make it hold |
| Status | ready for validation |
| In short | the wildfire feed asks again when the Province's server refuses, and shows fires without their perimeters; pull request 68 |
| Branch | `claude/youthful-gauss-q5j28f` |
| Owner | the session `session_01VtiR9Q3y8a5VH7xU1Dhqyq` |
| Owns | none |
| Interfaces | the words of an HTTP error in `server/src/core/adapter.ts`, which every feed's health shows |
| On main | all of it (pull request 68), merged as `fdacce2` on 2026-12-29 UTC. Merged is not accepted: the user has not yet said that it does what was asked |
| Kind | new |
| Queue item | none: the user asked for the repair directly |
| Authorisation | the user, 29 December 2026: "fix the live wildfires feed", then yes to a pull request to main, and yes to joining main and taking it out of draft once the checks pass. Not: the merge |
| Session | `session_01VtiR9Q3y8a5VH7xU1Dhqyq` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/adapters/env/wildfires.ts` `server/src/core/adapter.ts` `docs/FEED-FAILURES.md` `CHANGELOG.md` |
| Depends on | nothing. WS-DISCOVERY adds other lines to `docs/FEED-FAILURES.md` |
| Tests | on `ccf5306`, joined with main: typecheck; Kelowna 1,186, Boston 879 and Seattle 868 tests pass; all three builds. One poll of the real server answered (no fires, as it is winter). A refusal was only ever tried with made-up answers: 100 real questions over 17 minutes on 29 December were all answered |
| Next action | the user accepts it, or says what is to change: `npm run governance -- acceptance`. Before pull request 68 merged, this row read: "the user merges the pull request, or says what to change" (brought up to date by WS-ENFORCE on the user's request of 29 December 2026; nothing else in this entry was changed) |
| Stopped at | `ccf5306` |
| Done | a refused question is asked again after 2 and 6 seconds; fires are shown when only the perimeters fail, with the last outlines known, also after a restart; the log has the reason of each refusal ("asked again") |
| Not done | why the Province's server refuses is not known: the old log had cut the reason off. A refusal that lasts longer than the three tries still fails the poll. A second source, the ArcGIS copy named in the BC Data Catalogue, was not tried: its host is closed to this session |
| Reviewed | a second agent read `41ac65b` and found one middling and six small faults; five are put right in `fd38e38`, which nobody but the builder has read |
| Defects | after 2 hours without perimeters the feed is called "error" though the fires are fresh; fires from such a poll are not kept over a restart |
| Decisions | none. The user settled `CHANGELOG.md` on 29 December 2026: every entry kept |
| Ready to integrate | yes; the merge is the user's |
