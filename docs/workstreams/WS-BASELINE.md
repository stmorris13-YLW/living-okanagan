# WS-BASELINE

| Field | Value |
|---|---|
| Task | bring MAP-010 in step in the product backlog: issue 9 is closed as completed and Q001 is complete, and the backlog still says `proposed`. First each "Accepted when" line of MAP-010 is held against the audit and its script on main; only if all are met does the status change |
| Status | complete |
| In short | the status of MAP-010 in the backlog; documents only |
| Branch | `claude/ecstatic-knuth-0fnfew` |
| Owner | the session `session_01VtiR9RxmtedgUL8o14vYGo` |
| Owns | none |
| Interfaces | none: documents only |
| On main | all of it (pull request 97, `c8ab400`) |
| Kind | new |
| Queue item | none: it brings a record in step, and builds nothing. The request of the user is its authorisation |
| Authorisation | the user, 30 December 2026: register first; check the criteria of MAP-010 and tell them each one, met or not; if all are met, set MAP-010 to `complete` in the backlog's index row and its own table, correct wording there that is now untrue, and add a file in `docs/changes/`; if any is not met, change nothing and recommend. A draft pull request to main, taken out of draft when its checks pass. Not: its merge, `merge-approved`, closing or reopening an issue, the status or priority of any other item, anything but documents. Later that day, "yes, mark WS-BASELINE complete in the next records PR" |
| Session | "MAP-010 backlog status sync", `session_01VtiR9RxmtedgUL8o14vYGo` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `docs/PRODUCT-BACKLOG.md` (MAP-010 only) `docs/changes/2026-12-30-baseline.md` |
| Depends on | nothing. Pull request 99 (WS-TOOLS) sets the row What exists today of MAP-010 to the same words as here, so that the two join in either order. `claude/epic-gates-4vcdz5` (WS-CLARITY, #94) and `claude/four-areas-sources` (WS-FOURAREAS) change the backlog in other items |
| Tests | documents only. The criteria, at `93f41d4`, before pull request 93: `grade.py --check` agrees; `grades.csv` and the six tables of the report, emptied in a copy and made again from `measures.json`, are the same to the byte; the 11 tests of `test_audit.py` pass with the map that the report names, `0358e5ae8e`, its checksum checked. The records: `tests/product-backlog.test.ts`, `tests/changes.test.ts` and `tests/governance.test.ts` pass, 94 tests; `npm run governance` no longer reports issue 9, with nothing that it could not look up. Not run: `measure.py` and `leads.py`, which measure the map and test the sources anew; the full suites and the builds, since no code changed. After main came in with pull request 93: `grade.py --check` agrees, and the audit leaves out the six areas that the row says. On main at `c8ab400` the audit no longer reports issue 9 |
| Next action | none. The user accepted it on 30 December 2026 |
| Stopped at | `b2f4dd5` |
| Done | all five criteria of MAP-010 were met on main at `241a626`, by the report the user accepted and by the one of 29 December; MAP-010 is `complete` in the index row and in its own table, and two rows of that table say what is so now: what the audit covers since pull request 93, on which map, and that no work is under way in it |
| Not done | none |
| Reviewed | none yet |
| Defects | outside what was asked for, and left alone: the backlog's introduction still says "All are `proposed`", which has been untrue since other items moved on; Q001 has no row Result, its acceptance stands in the queue's table of workstreams and in issue 9; the report grades ten kinds of thing and not the seven dimensions that the row Expected output names, which is no criterion |
| Decisions | none open. By the user, 30 December 2026: "keep MAP-010 complete, and have #93 update its row". The user merged pull request 93 before its session had that ready; that session (WS-TOOLS) brings the row in pull request 99, and its words are taken over here, so that main says nothing untrue whichever comes first |
| Ready to integrate | done: the user merged pull request 97 on 30 December 2026 |
