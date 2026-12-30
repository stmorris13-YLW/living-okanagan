# WS-HAIRLINES

| Field | Value |
|---|---|
| Task | Thin hairlines across roads in the hills in close views: find the cause and put it right |
| Status | ready for validation |
| Branch | `claude/road-hairlines` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how `tools/bake/lay.py` cuts what is laid on the ground, for every city that has `lay` or `ease` in its `bake.json`. The format of the map stays as it is |
| On main | none |
| Kind | new |
| Queue item | none: named as a defect by WS-HILLROADS |
| Authorisation | the user, 29 December 2026: "Let's fix the hairlines too". On 30 December, asked whether to open a pull request with the fix and this session as map-release owner for this one release, then, once they have merged it, to publish the new map file and open the release pull request: "Yes". The merges are the user's |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `tools/bake/lay.py` `tools/bake/test_lay.py` `CHANGELOG.md` `docs/WORKTREE-REGISTER.md`; then `cities/kelowna/tiles.env` |
| Depends on | the merge of the code |
| Tests | 29 December 2026. On `f41ee2f`: all 29 bake test files, with `CITY=kelowna`; 13 safeguards taken out one at a time, each caught by `test_lay.py`; a whole bake measured against the live map `70b27e68ab`: cracks over 20 cm in the roads outside the town box 1,816 before, 14 after, inside it 99 and 73; streets lie no deeper under the ground, and the steps at bridges are the same; only streets, paths and fields differ, and the order of some distant buildings; 88,689,423 bytes packed, 0.24 MB more. Looked at in software drawing by day, seven places. On `8c9fe0a`, before the last two changes, which are in `tools/bake` alone: types; Kelowna 1377 passed, 2 skipped; Boston 937 and 25; Seattle 926 and 24; Toronto 941 and 22; the page builds of Kelowna and Boston. Not run: a phone or a real graphics card, winter, a bake of another city |
| Next action | the user merges the pull request with the code and the role; then this session bakes from main, publishes the map and opens the release pull request |
| Stopped at | `f41ee2f` |
| Done | the cause, measured: where a triangle of road is cut along a fold of the ground and the one beside it is not, their common edge bends on one side only, by up to a metre, and what lies under the road shows through. Such edges are given the same corners (`sewn()` in `lay.py`) |
| Not done | the map release |
| Reviewed | by a second agent, on `8c9fe0a`: nothing to stop it. Of its findings, cracks missed on steep slopes, a bridge guard looser than its text, and thin tests are put right in `eece303` and `f41ee2f`, which nobody else has read. Left as they are: a triangle too small to cut costs a few passes, in 2 of 700 tiles |
| Defects | on a road drawn up a cliff, as at -5670, 37180, the centre line is ragged; it is so on the live map too. A few cracks are left where an end is not on the ground, as at a shore or a bridge |
| Decisions | the merge |
| Ready to integrate | yes: the code and the role first, then the map release, which makes it show |
