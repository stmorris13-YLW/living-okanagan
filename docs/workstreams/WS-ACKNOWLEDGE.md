# WS-ACKNOWLEDGE

| Field | Value |
|---|---|
| Task | the standard land acknowledgement on the site |
| Status | ready for validation |
| In short | a land acknowledgement in About |
| Branch | `claude/zen-cannon-c46yub` |
| Owner | the session `session_01VtiR9SU6G19CYocPmM3NXy` |
| Owns | none |
| Interfaces | a new optional key `text.land` in `city.json`; a city without it looks as before |
| On main | all of it (pull request 66), merged as `b5350b9` on 2026-12-29 UTC. Merged is not accepted: the user has not yet said that it does what was asked |
| Kind | new |
| Queue item | none: a direct request of the user, one sentence of text |
| Authorisation | the user, 29 December 2026: "Add in the standard land declaration on the site." Read as the one-sentence acknowledgement that local governments here publish. Not: any other name, place or story of the syilx people (PD-13). Later that day: "Yes about is a good place for it. Open a pr", which is a yes to About and to the pull request. Not: the merge |
| Session | `session_01VtiR9SU6G19CYocPmM3NXy` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `shared/city.ts` `cities/kelowna/city.json` `web/src/ui/app.ts` `tests/attribution.test.ts` `docs/NEW_CITY.md` `CHANGELOG.md` |
| Depends on | nothing. `claude/inspiring-ramanujan-7ibtg3` and `claude/ten-leftovers` change other lines of the same files |
| Tests | on `c3cc6ce`: typecheck; `CITY=kelowna npm test` and `npm test` (Boston) pass, 1,174 and 876; both builds. About looked at in a browser at the size of a computer and a phone, by day. Not run: a real phone |
| Next action | the user accepts it, or says what is to change: `npm run governance -- acceptance`. Before pull request 66 merged, this row read: "the user merges the pull request, or says what to change" (brought up to date by WS-ENFORCE on the user's request of 29 December 2026; nothing else in this entry was changed) |
| Stopped at | `c3cc6ce` |
| Done | a land acknowledgement near the top of About, in Kelowna's `city.json`. The words are the common ones here: the Regional District of Central Okanagan has "traditional, ancestral, and unceded" and "syilx / Okanagan people" in the foot of www.rdco.com (read 29 December 2026) |
| Not done | none |
| Reviewed | a second agent, which read the whole difference with main, 29 December 2026: no fault in the code, the other cities as before (read, not looked at), the sentence in keeping with the foot of www.rdco.com and outside PD-13. It ran the typecheck and the tests of `attribution` and `city`. One inexact line in the change log, put right |
| Defects | none known. The Okanagan Nation Alliance's own page on acknowledgements (learn.syilx.org) could not be opened from the cloud session; a search result quotes the same words from it, with "Syilx Okanagan people" |
| Decisions | none: About is the place, the user said |
| Ready to integrate | yes; the merge is the user's |
