# WS-HAIRLINES

| Field | Value |
|---|---|
| Task | Thin hairlines across roads in the hills in close views: find the cause and put it right |
| Status | active |
| Branch | `claude/road-hairlines` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how `tools/bake/lay.py` cuts what is laid on the ground, for every city that has `lay` or `ease` in its `bake.json`. The format of the map stays as it is |
| On main | none |
| Kind | new |
| Queue item | none: named as a defect by WS-HILLROADS |
| Authorisation | the user, 29 December 2026: "Let's fix the hairlines too". No pull request, no merge, no map release: the role of map-release owner is with nobody |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `tools/bake/lay.py` `tools/bake/test_lay.py` `CHANGELOG.md` |
| Depends on | a map release, for the user to give |
| Tests | none yet |
| Next action | a check by someone other than its builder |
| Stopped at | `e8901d7` |
| Done | the cause, measured: where a triangle of road is cut along a fold of the ground and the one beside it is not, their common edge bends on one side only, by up to a metre, and what lies under the road shows through. Such edges are given the same corners (`sewn()` in `lay.py`) |
| Not done | the check; the map release |
| Reviewed | nobody yet |
| Defects | none known |
| Decisions | none yet |
| Ready to integrate | no: just begun |
