# WS-BASELINE

| Field | Value |
|---|---|
| Task | bring MAP-010 in step in the product backlog: issue 9 is closed as completed and Q001 is complete, and the backlog still says `proposed`. First each "Accepted when" line of MAP-010 is held against the audit and its script on main; only if all are met does the status change |
| Status | ready for validation |
| In short | the status of MAP-010 in the backlog; documents only |
| Branch | `claude/ecstatic-knuth-0fnfew` |
| Owner | the session `session_01VtiR9RxmtedgUL8o14vYGo` |
| Owns | none |
| Interfaces | none: documents only |
| On main | none |
| Kind | new |
| Queue item | none: it brings a record in step, and builds nothing. The request of the user is its authorisation |
| Authorisation | the user, 30 December 2026: register first; check the criteria of MAP-010 and tell them each one, met or not; if all are met, set MAP-010 to `complete` in the backlog's index row and its own table, correct wording there that is now untrue, and add a file in `docs/changes/`; if any is not met, change nothing and recommend. A draft pull request to main, taken out of draft when its checks pass. Not: its merge, `merge-approved`, closing or reopening an issue, the status or priority of any other item, anything but documents |
| Session | "MAP-010 backlog status sync", `session_01VtiR9RxmtedgUL8o14vYGo` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `docs/PRODUCT-BACKLOG.md` (MAP-010 only) `docs/changes/2026-12-30-baseline.md` |
| Depends on | nothing. `claude/epic-gates-4vcdz5` (WS-CLARITY, #94), `claude/youthful-volta-ir1d8a` (WS-TOOLS, #93) and `claude/four-areas-sources` (WS-FOURAREAS) also change the backlog, in other items: their text of MAP-010 is the same as on main (compared on 30 December 2026) |
| Tests | at `93f41d4`, documents only. The criteria: `grade.py --check` agrees; `grades.csv` and the six tables of the report, emptied in a copy and made again from `measures.json`, are the same to the byte; the 11 tests of `test_audit.py` pass with the map that the report names, `0358e5ae8e`, its checksum checked. The records: `tests/product-backlog.test.ts`, `tests/changes.test.ts` and `tests/governance.test.ts` pass, 94 tests; `npm run governance` no longer reports issue 9, with nothing that it could not look up. Not run: `measure.py` and `leads.py`, which measure the map and test the sources anew; the full suites and the builds, since no code changed |
| Next action | the user merges the pull request, or says what is to change |
| Stopped at | `93f41d4` |
| Done | all five criteria of MAP-010 are met on main; MAP-010 is `complete` in the index row and in its own table, and two rows of that table say what is so now: ten kinds of thing in 112 areas and four parts of the land between, not "116 kinds of thing"; on which map; and that no work is under way in it |
| Not done | none |
| Reviewed | none yet |
| Defects | outside what was asked for, and left alone: the backlog's introduction still says "All are `proposed`", which has been untrue since other items moved on; Q001 has no row Result, its acceptance stands in the queue's table of workstreams and in issue 9; the report grades ten kinds of thing and not the seven dimensions that the row Expected output names, which is no criterion |
| Decisions | none open. By the user, 30 December 2026: "keep MAP-010 complete, and have #93 update its row". Pull request 93 (WS-TOOLS) measures the audit again without six areas that are reserves or lie on one, so 106 areas and not 112; it words the row What exists today anew, and the status stays. That row is changed here too: whoever is second takes the wording of 93 for the row, and `complete` for the status. The session of WS-TOOLS was told |
| Ready to integrate | yes: documents only. Its merge is the user's own |
