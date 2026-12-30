# WS-CLOSEOUT

| Field | Value |
|---|---|
| Task | Q120 and Q122 (MAP-001 to MAP-003, MAP-050, MAP-051, MAP-055): what is really left of the items of the highest priority, with the outdated notes put right; and the feeds and tests that nobody had tried |
| Status | ready for validation |
| In short | What is left of the five most important items, Boston's feeds when they fail, and the bake's tests on GitHub |
| Branch | `claude/closeout-feeds` |
| Owner | the session `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Owns | none |
| Interfaces | a job in `.github/workflows/check.yml` |
| On main | none |
| Kind | new |
| Queue item | `Q120` `Q122` |
| Authorisation | the user, 30 December 2026. Asked "Do you approve building items 1 to 4, including one map release for Skaha Lake and the orchard fields?", after a plan of three pull requests of which they approve each merge: "Go for it". Covers the records and small gaps of the five items, step 7 of docs/FEED-FAILURES.md, the list of distant earthquakes, running the bake's tests on GitHub, and this pull request. Not: a merge, the visitors' test of MAP-051, which is the user's, or setting an item complete that the user has not accepted |
| Session | `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Worktree | a third worktree in the session's own container |
| Agreed shared files | none |
| Modifies | `docs/PRODUCT-BACKLOG.md` `docs/FEED-FAILURES.md` `docs/TOP-PRIORITY-CHECK.md` `docs/WORK-QUEUE.md` `docs/WORKTREE-REGISTER.md` `docs/changes/` `cities/boston/adapters/` `cities/boston/tests/` `server/src/core/adapter.ts` `server/src/adapters/` `tests/` `.github/workflows/check.yml` |
| Depends on | nothing. The user merges it by hand, for it changes a workflow |
| Tests | on `6656e4c`, with main of pull request 108 in it, 30 December 2026: types clean; Kelowna 1,660 passed, 67 skipped (no map in this worktree); Boston 2,586 and 36; both builds. Before main was brought in: Seattle 1,137 and 35, Toronto 1,153 and 32. The job for the bake's tests was run here as the workflow has it, all 33 files; on GitHub it runs first with this pull request. Asked no provider: every answer in the tests is made up |
| Next action | the user merges by hand, first of the three pull requests of the day: only then may WS-SKAHA release its map |
| Stopped at | `22e9fea` |
| Done | [what is left of MAP-001, 002, 003, 050 and 051](../TOP-PRIORITY-CHECK.md), criterion by criterion: 20 of 24 met, 3 partly, 1 open; 22 outdated notes in the backlog; Boston's feeds tried with eight kinds of bad answers each, and what they took wrongly put right; the list of distant earthquakes; the bake's tests on GitHub; the row that names WS-SKAHA map-release owner for one release |
| Not done | the test of MAP-051 with five visitors, which is the user's; the small list left of MAP-001; no live answer of a provider was compared |
| Reviewed | `22e9fea`, by second-agent: nothing open. It read `0712b0c` and `6656e4c` before that; what it found there was put right (the campus networks ended before they were read, the usual figures of the day had a gap of hours, the test of the roles) |
| Defects | none known. How long Boston's readings last after a failure is our own judgement, with the reason in docs/FEED-FAILURES.md: the tide ends after two hours and the harbour is then drawn at mean sea level |
| Decisions | the merge, by hand. Whether MAP-002, MAP-003 and MAP-050 are accepted: recommended, yes |
| Ready to integrate | yes, with the user's merge by hand, for it changes a workflow and the register; no map release |
