# WS-WORLD

| Field | Value |
|---|---|
| Task | an agent that reads the Living World list and the repositories of the other cities, finds what they built that this map lacks, holds it against the sources this map already has, and writes the best of it into the backlog as proposals |
| Status | active |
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
| Tests | none run yet |
| Next action | write the scan, run it over every city, and write up what it finds |
| Stopped at | not stopped |
| Done | nothing yet |
| Not done | all of it |
| Reviewed | none yet |
| Defects | none known |
| Decisions | none yet |
| Ready to integrate | no, just begun |
