# WS-HAIRLINES

| Field | Value |
|---|---|
| Task | Thin hairlines across roads in the hills in close views: find the cause and put it right |
| Status | complete |
| In short | complete: roads on slopes have no thin lines across them, live with the map `ec19c44a2e` |
| Branch | `claude/road-hairlines` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how `tools/bake/lay.py` cuts what is laid on the ground, for every city that has `lay` or `ease` in its `bake.json`. The format of the map stays as it is |
| On main | all of it: the code and the map-release role (pull request 81), and the release with the map `ec19c44a2e` (82), seen on the live site by day and night at a phone's size, on 30 December 2026 |
| Kind | new |
| Queue item | none: named as a defect by WS-HILLROADS |
| Authorisation | the user, 29 December 2026: "Let's fix the hairlines too". On 30 December, asked whether to open a pull request with the fix and this session as map-release owner for this one release, then, once they have merged it, to publish the new map file and open the release pull request: "Yes". The merges are the user's. They merged both, and asked whether they accept the fix as complete and whether a small pull request may hand back the role and close the records: "Yes" |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `tools/bake/lay.py` `tools/bake/test_lay.py` `CHANGELOG.md` `docs/WORKTREE-REGISTER.md`; then `cities/kelowna/tiles.env` |
| Depends on | nothing: the map file is on `tiles` |
| Tests | 30 December 2026, on `a6c93d3` with the map `ec19c44a2e` installed from `tiles`: types; Kelowna 1377 passed, 2 skipped; Boston 937 and 25; Seattle 926 and 24; Toronto 941 and 22; the page build of Kelowna, served and looked at in software drawing at a phone's size, two places in the hills and one downtown, summer day and winter night. Before that: 29 December 2026. On `f41ee2f`: all 29 bake test files, with `CITY=kelowna`; 13 safeguards taken out one at a time, each caught by `test_lay.py`; a whole bake measured against the live map `70b27e68ab`: cracks over 20 cm in the roads outside the town box 1,816 before, 14 after, inside it 99 and 73; streets lie no deeper under the ground, and the steps at bridges are the same; only streets, paths and fields differ, and the order of some distant buildings; 88,558,411 bytes packed, 0.12 MB more. Looked at in software drawing by day, seven places. On `8c9fe0a`, before the last two changes, which are in `tools/bake` alone: types; Kelowna 1377 passed, 2 skipped; Boston 937 and 25; Seattle 926 and 24; Toronto 941 and 22; the page builds of Kelowna and Boston. Not run: a phone or a real graphics card, winter, a bake of another city |
| Next action | none: the role was for that release only, and is with nobody again |
| Stopped at | `f8597c1` |
| Done | the cause, measured: where a triangle of road is cut along a fold of the ground and the one beside it is not, their common edge bends on one side only, by up to a metre, and what lies under the road shows through. Such edges are given the same corners (`sewn()` in `lay.py`); the map `ec19c44a2e` on `tiles` (`485cbd2`), its download checked; `tiles.env` names it |
| Not done | none |
| Reviewed | by a second agent, on `8c9fe0a`: nothing to stop it. Of its findings, cracks missed on steep slopes, a bridge guard looser than its text, and thin tests are put right in `eece303` and `f41ee2f`, which nobody else has read. Left as they are: a triangle too small to cut costs a few passes, in 2 of 700 tiles |
| Defects | on a road drawn up a cliff, as at -5670, 37180, the centre line is ragged; it is so on the live map too. A few cracks are left where an end is not on the ground, as at a shore or a bridge |
| Decisions | none: the user accepted it as complete on 30 December 2026 |
| Ready to integrate | yes: only these records are left, documents alone |
