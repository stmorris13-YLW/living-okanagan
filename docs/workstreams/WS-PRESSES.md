# WS-PRESSES

| Field | Value |
|---|---|
| Task | two small faults found when Q104 to Q113 were tried on the live site: the first press on a City tree finds nothing where the list comes slowly, and the search says a hotel is not here while the list of hotels is still coming. And the user's acceptance of Q105 to Q113, written in the queue |
| Status | active |
| Branch | `claude/press-and-search` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | `Late` (`web/src/live/late.ts`) tells whether its list is on its way (`busy`), and so does the hook `late` of the page |
| On main | none |
| Kind | new |
| Queue item | `Q104`, which is not accepted until this is live |
| Authorisation | the user, 30 December 2026: "Accept and please fix", when asked whether they accept Q105 to Q113 and whether to fix those two faults on a new branch, with a pull request for them to merge. No map release |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/main.ts` `web/src/ui/app.ts` `web/src/live/late.ts` `web/src/live/citytrees.ts` `web/src/live/outdoors.ts` `cities/kelowna/tests/weight.test.ts` `docs/WORK-QUEUE.md` |
| Depends on | nothing |
| Tests | not yet |
| Next action | make the two fixes |
| Stopped at | not yet |
| Done | nothing yet |
| Not done | both fixes |
| Reviewed | none yet |
| Defects | none known |
| Decisions | none |
| Ready to integrate | no: being made |
