# WS-SHORETRIAL

| Field | Value |
|---|---|
| Task | a trial bake of the tiles round Kinsmen Park and Tugboat Bay, to see whether the shore stands above a full lake |
| Status | active |
| Branch | `claude/shore-trial` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | a city's `bake/waterfront.py` may have `WALLED(geo)`; `beach.Fine` has `stand`, `bed` and `cut`; `skirt_edges` has `along` and `cut` |
| On main | none |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: yes to a trial build here once pull request 85 was merged, without publishing it, with pictures at the default and the full level of the lake. If the lawn floods: a suggested fix first, before anything is changed. Not: a map release, `tiles`, `tiles.env`, a pull request, a merge Later that day, shown the result: yes to the surveyed ground at Kinsmen Park and to closing the gap behind the wall, on this branch, with a rebuild of the trial tiles and nothing published. Closing WS-SHOREFIXES here is this same session's own record |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container; the trial map is in its scratch folder, not in `web/public/city` |
| Agreed shared files | none |
| Modifies | `tools/bake/beach.py` `tools/bake/bake.py` `tools/bake/test_beach.py` `cities/kelowna/bake/waterfront.py` `cities/kelowna/bake/test_waterfront.py` `docs/changes/2026-12-30-shoretrial.md`, and `docs/workstreams/WS-SHOREFIXES.md` (this session's own, closed after its merge) |
| Depends on | nothing |
| Tests | none of the suites: no code is changed. 30 December 2026: 18 tiles (`-1,-4,1,1`) baked twice from the same downloads, with the code of `533efef` (before pull request 85) and of `4d49362` (after it), measured, and looked at in software drawing with the lake at 341.26, 342.0 and 342.48 m. The first gives the same figures at Kinsmen as the installed map `0358e5ae8e` |
| Next action | the two fixes, then the trial tiles again |
| Stopped at | `4d49362` |
| Done | the trial. The sand is gone, and the washrooms have three doors and no serving windows. **At a full lake (342.48 m) 730 m² of lawn lie under water, up to about 12 m inland.** At 342.0 m and below no lawn does |
| Not done | the fix; a bake of the whole map |
| Reviewed | nobody yet |
| Defects | 1. The lawn: the map has it at 342.1 to 342.7 m by the water, the 1 m laser survey (HRDEM) at 343.0 to 343.5 m from about 4 m inland, so the flood is a fault of the map. 2. A gap of 72 m² without ground behind the wall, up to 4 m wide, mostly towards the north end of the park: water shows through. Its cause is not looked into |
| Decisions | none |
| Ready to integrate | no: records only |
