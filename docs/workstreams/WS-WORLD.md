# WS-WORLD

| Field | Value |
|---|---|
| Task | an agent that reads the Living World list and the repositories of the other cities, finds what they built that this map lacks, holds it against the sources this map already has, and writes the best of it into the backlog as proposals |
| Status | ready for validation |
| In short | the agent `world-scout`: what other cities built, as proposals in the backlog |
| Branch | `claude/inspiring-franklin-jk4sai` |
| Owner | the session `session_01VtiR9S7WGQWjuUDEdr6DVw`, a scheduled run |
| Owns | none |
| Interfaces | none changed |
| On main | all of it: the agent, its scan and the first scan (pull request 108, `86ae7fe`), and the first weekly run (pull request 113), 30 December 2026. Merged is not accepted (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Kind | new |
| Queue item | none: the user asked for it directly. How work is found, not the map |
| Authorisation | the user, 30 December 2026, as the text of the scheduled task "Weekly world scout" gives it: "Run weekly. Add anything to the backlog". Read there as a yes to the weekly scan, to new items in the backlog as `proposed` without a limit of five, to leads in the "Data" field of items that are there, and to the pull request. Not: building any item, a place in the queue, the merge. The agent itself was authorised the same day (pull request 108) |
| Session | "Weekly world scout", `session_01VtiR9S7WGQWjuUDEdr6DVw` |
| Worktree | the session's own container |
| Agreed shared files | none needed: this run changes documents only |
| Modifies | `docs/OTHER-CITIES.md` `docs/PRODUCT-BACKLOG.md` `docs/changes/2026-12-30-world-weekly.md` |
| Depends on | nothing |
| Tests | on `0a70cc4`, with main brought in: typecheck clean; Kelowna 1,687 passed, 67 skipped; the Kelowna build passes. The scan ran over the network: 53 branches of 45 repositories, none changed. Not run: Boston, as no shared code changed; a map bake, as none is needed |
| Next action | the user says whether they accept it, or what is to change (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
| Stopped at | `0a70cc4` |
| Done | the first weekly run: no repository had changed since the first scan, so no new item. Leads in the Data field of MAP-041 and MAP-068. The rows of `docs/OTHER-CITIES.md` that wait for a source were looked at again |
| Not done | police incidents and fire reports still have no item: no publisher was found for the Okanagan. Clouds, power outages and northern lights still wait for a source or its terms |
| Reviewed | none yet |
| Defects | of the scan, as before: fetching, `--new` and `-- seen` have no automatic test. It misses a layer whose name is worked out by the code, and a change inside a file already listed. 14 places on the list have no published code. In `docs/PRODUCT-DEPENDENCIES.md`, "Data that has to be found" still says of MAP-068 "no source opened", which is no longer exact; the authorisation covers only the Data field, so it was left |
| Decisions | the merge. Whether to ask the RCMP or the City, and the Kelowna Fire Department, for delayed and coarse counts: nothing has been sent. Whether these runs may reach the hosts that `docs/OTHER-CITIES.md` names as refused. Whether MAP-065 to MAP-067 are wanted |
| Ready to integrate | yes. Documents only, so no second reader is required |
