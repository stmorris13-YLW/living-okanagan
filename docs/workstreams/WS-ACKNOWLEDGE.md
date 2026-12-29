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
| On main | none |
| Kind | new |
| Queue item | none: a direct request of the user, one sentence of text |
| Authorisation | the user, 29 December 2026: "Add in the standard land declaration on the site." Read as the one-sentence acknowledgement that local governments here publish. Not: any other name, place or story of the syilx people (PD-13), a pull request, the merge |
| Session | `session_01VtiR9SU6G19CYocPmM3NXy` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `shared/city.ts` `cities/kelowna/city.json` `web/src/ui/app.ts` `tests/attribution.test.ts` `docs/NEW_CITY.md` `CHANGELOG.md` |
| Depends on | nothing. `claude/inspiring-ramanujan-7ibtg3` and `claude/ten-leftovers` change other lines of the same files |
| Tests | on the commit that holds this text: typecheck; `CITY=kelowna npm test` and `npm test` (Boston) pass, 1,174 and 876; both builds. About looked at in a browser at the size of a computer and a phone, by day. Not run: a real phone |
| Next action | someone other than its builder looks at it; then the user says whether to open a pull request |
| Stopped at | the commit that holds this text |
| Done | a land acknowledgement near the top of About, in Kelowna's `city.json`. The words are the common ones here: the Regional District of Central Okanagan has "traditional, ancestral, and unceded" and "syilx / Okanagan people" in the foot of www.rdco.com (read 29 December 2026) |
| Not done | none |
| Reviewed | nobody but its builder |
| Defects | none known. The Okanagan Nation Alliance's own page on acknowledgements (learn.syilx.org) could not be opened from the cloud session; a search result quotes the same words from it, with "Syilx Okanagan people" |
| Decisions | none that hold it up. The user may prefer other words, or a line on the map itself as well |
| Ready to integrate | not yet: `npm run governance -- risk` asks for a look by someone else. The merge is the user's |
