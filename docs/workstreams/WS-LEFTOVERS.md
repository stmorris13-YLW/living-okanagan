# WS-LEFTOVERS

| Field | Value |
|---|---|
| Task | the three small faults that WS-TEN left on cards and the keyboard, and the gap in the build guard |
| Status | complete |
| In short | snow stations tell the age of each reading, landmarks without a page say that their source is not known, the keyboard goes on from the card, and the guard sees through `flock` |
| Branch | `claude/ten-leftovers` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | the card's line (SI-02): a landmark or golf course that names no page of its own has no source, in place of all of its layer's. `reading()` in `web/src/ui/age.ts` writes a reading with its own age |
| On main | all of it (pull request 67) |
| Kind | new |
| Queue item | none: repairs of Q004, Q005 and Q007, which are complete |
| Authorisation | the user, 29 December 2026: "Three small faults" and "Build guard gap", on a new branch from main, tested and pushed; to be asked again before any pull request. Later that day, asked: yes to merging main into this branch and to a draft pull request; its merge is not authorised. The same day, decided: Ellison, Kekuli Bay and Campbell-Brown get no card until the user has spoken with the Okanagan Indian Band; Sudbury Beach gets no card; the lines of roads, buses and trails stay whole where they cross reserve land |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | `.claude/hooks/lib/shell.mjs` `tests/worktree-hooks.test.ts` (WS-GOVERNANCE, agreed by the user on 29 December 2026) |
| Modifies | `web/src/ui/app.ts` `web/src/ui/age.ts` `web/src/live/thing-trust.ts` `tests/card.test.ts` `tests/age.test.ts` `docs/DISCOVERY-DATA.md` `CHANGELOG.md` |
| Depends on | nothing |
| Tests | with main (`b5350b9`) in it: types clean; Kelowna 1231 passed, 2 skipped; Boston 879 passed, 24 skipped; Seattle 868 passed, 23 skipped; Toronto 883 passed, 21 skipped; the Kelowna, Boston and Seattle builds pass. In a browser, before main came in, at 1300x850, lowest quality: the card of a snow station (a made-up one: the live feed cannot be reached from here), cards of landmarks (two at 390x844 too), and Tab after a press, a drag, a drawer opened and closed, and a press in a drawer. Not tried: a real phone, a screen reader, Safari and Firefox, tours |
| Next action | none. Live since 21:10 UTC on 29 December 2026, and looked at there: the cards of a snow station and of a landmark without a source |
| Stopped at | `b5152d5` |
| Done | see "In short" |
| Not done | none of what was asked. 81 of the 399 landmarks in the list still name no source: finding one for each is work of its own |
| Reviewed | by an agent that built none of it, 29 December 2026: two faults, Tab going to an open card without a press on the map, and spellings of the options of `flock` that got past the guard. Both put right and tried again by the builder, not by a second reviewer |
| Defects | the guard does not see through `flock $OPTS file git push`, where an unknown variable stands in the place of the options |
| Decisions | none |
| Ready to integrate | done: the user merged pull request 67 on 29 December 2026 |
