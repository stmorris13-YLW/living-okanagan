# WS-SLOPES

| Field | Value |
|---|---|
| Task | Pale triangles lie over the road on slopes in Glenmore, outside the detailed neighbourhoods: find the cause and put it right |
| Status | complete |
| In short | complete: the page holds streets up on slopes, live since 29 December 2026 |
| Branch | `claude/ground-through-roads` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how the page draws what is laid on the ground, for every city |
| On main | all of it (pull request 70) |
| Kind | new |
| Queue item | none: left over from WS-JUNCTIONS, which names it under Defects |
| Authorisation | the user, 29 December 2026: "Please" to tracing the Glenmore triangles and building a fix on a new branch; then "Yep" to merging main into it and, the tests and builds passing, a pull request to `main`. No merge of that, no map release |
| Session | "Junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `web/src/engine/ground.ts` `web/src/live/future.ts` `web/src/live/wire.ts` `CHANGELOG.md` |
| Depends on | nothing: no map release |
| Tests | 29 December 2026, on `583247f`, with main at `fdacce2` in: types; Kelowna 1276 passed, 2 skipped; Boston 915 and 24; Seattle 904 and 23; Toronto 919 and 21; the page builds of all four. Looked at in software drawing, on `8fde026`, with the map `0358e5ae8e`: Glenmore and steep roads in the south-west by day and night, summer and winter without snow, at a phone's size; before main came in also downtown, the lake shore and docks, and low views over hills. Not run: a phone or any real graphics card, lying snow; the ground of Boston, Seattle and Toronto, whose maps are not here |
| Next action | none: what lay deeper than the page can hold up is put right in the map by WS-HILLROADS |
| Stopped at | `583247f` |
| Done | the cause: a street takes its height at its corners only, and the ground folds up through it, by up to 10 cm where the bake lays it (`lay.py`), by a metre and more where it does not. The page holds what is laid on the ground against it as if it lay higher (`web/src/engine/onground.ts`), by the depth alone. Planned buildings and overhead wires are drawn after it now |
| Not done | what lies deeper than that: about 3% of the road outside Kelowna in the closest view. The bake would have to lay streets there too (`bake.json` "lay"), at the cost of a larger map and a release |
| Reviewed | a second agent, given the change and not the conclusions, on `d38025e`: the depth formula right, some 30 views of Kelowna compared by pixel with nothing lost and nothing covered; one fault, that planned buildings (Boston) and wires (Toronto) lost their feet, and tests that missed a wrong sign. Both put right after it, and seen by the builder only: its scene again with both whole, and four faults made on purpose, each caught |
| Defects | in low views thin slivers just behind the top of a hill can show |
| Decisions | none: the user accepted the work on the roads as complete on 29 December 2026 |
| Ready to integrate | done: the user merged pull request 70 on 29 December 2026 |
