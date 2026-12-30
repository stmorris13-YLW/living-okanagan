# WS-WORLD

| Field | Value |
|---|---|
| Task | an agent that reads the Living World list and the repositories of the other cities, finds what they built that this map lacks, holds it against the sources this map already has, and writes the best of it into the backlog as proposals |
| Status | ready for validation |
| In short | the agent `world-scout`: what other cities built, as proposals in the backlog |
| Branch | `claude/quirky-mccarthy-glzyvn` |
| Owner | the session `session_01VtiR9NdhM9FdGBU8XbNuR5` |
| Owns | none |
| Interfaces | none changed. It reads `https://world.pja.fyi/cities.json`, the registries, and the layout of the backlog that `tests/product-backlog.test.ts` checks |
| On main | none |
| Kind | new |
| Queue item | none: the user asked for it directly. How work is found, not the map |
| Authorisation | the user, 30 December 2026: "I'd like to create an agent that scans the living world page and all the city repositories to see how other cities have been built and to leverage my own data points to add in new features that get added to the backlog", naming Toronto's police incidents, fire reports and recognisable buildings as examples. Read as a yes to the agent, to its first scan, and to new items in the backlog as `proposed`. Asked the same day whether the agent may also add leads to the "Data" field of items that are there, now and in later scans, the user chose "Yes, both". Not: building any of them, a place in the queue, the merge |
| Session | "Living world city repository scanner agent", `session_01VtiR9NdhM9FdGBU8XbNuR5` |
| Worktree | the session's own container |
| Agreed shared files | `.claude/agents/world-scout.md` (WS-GOVERNANCE, agreed by the user on 30 December 2026, for this one new file; no hook, setting or skill) |
| Modifies | `.claude/agents/world-scout.md` `tools/world.mjs` `tests/world.test.ts` `package.json` `docs/OTHER-CITIES.md` `docs/other-cities.json` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/changes/2026-12-30-world.md` |
| Depends on | nothing |
| Tests | on `0dbf31f`, with main brought in: typecheck clean; Kelowna 1,650 passed, 67 skipped; Boston 1,172 passed, 36 skipped; Seattle 1,161 passed, 35 skipped; the three builds pass. The scan itself was run over the network at `c6e59d2`, and has not changed since: 53 branches of 45 repositories, 1,982 differences, about 10 seconds, about 0.9 GB. Not run: a map bake (none is needed). Not looked at: anything on screen, as nothing drawn changed |
| Next action | the user reads the pull request and merges it by hand |
| Stopped at | `0dbf31f` |
| Done | the agent (`.claude/agents/world-scout.md`) and its scan (`npm run world`, `-- --new`, `-- seen`); the first scan, written up in `docs/OTHER-CITIES.md` with 36 ideas and a verdict on each; MAP-065 (recognisable buildings), MAP-066 (when the sun reaches a place) and MAP-067 (what the season usually brings) as `proposed`; leads in the Data field of 13 items |
| Not done | police incidents and fire reports have no item: no publisher was found for the Okanagan, and `docs/OTHER-CITIES.md` says what was looked at and which hosts the network refused. The scan is not on a schedule, as that was not asked for |
| Reviewed | `0dbf31f`, by second-agent: may go forward; the conflict with main was read against both sides, and nothing was lost or doubled. The four earlier readings (`bf48cdc`, `9acc003`, `05a7410`, `c6e59d2`) found faults that are put right |
| Defects | fetching, `--new` and `-- seen` have no automatic test, and were tried by hand. The scan misses a layer whose name is worked out by the code, and a change inside a file already listed. It drops all `GIT_*` settings, so a machine that reaches GitHub only through one of them could fail to fetch. 14 places on the list have no published code |
| Decisions | the merge. Whether MAP-065 to MAP-067 are wanted, and their place in the queue. Whether to ask the RCMP or the City, and the Kelowna Fire Department, for delayed and coarse counts: nothing has been sent |
| Ready to integrate | yes, by the user's own hand, as it changes `.claude/agents/`: the label `merge-approved` does not merge it. Pull request 106 (WS-IDEAS) is on main and joined here, with both sides kept. For a later change: MAP-069 and MAP-074 rely on MAP-066, and do not list it under "Depends on" |
