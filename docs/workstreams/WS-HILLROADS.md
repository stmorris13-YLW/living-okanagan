# WS-HILLROADS

| Field | Value |
|---|---|
| Task | The deepest places where streets lie under the hillside outside Kelowna, which the page cannot hold up (WS-SLOPES); and the centre lines that stop at a junction (WS-JUNCTIONS, 2), which wait for a map: both in one new map |
| Status | ready for validation |
| Branch | `claude/roads-on-slopes` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | a new, optional setting of a city's `bake.json`, `ease`. The format of the map stays as it is; a city without the setting is baked as before |
| On main | none |
| Kind | new |
| Queue item | none: what WS-SLOPES and WS-JUNCTIONS left |
| Authorisation | the user, 29 December 2026, told that both were still to come: "If we can continue to work on the still to come pieces as well, let's do that". Then, asked whether to open a pull request with the map code, naming this workstream map-release owner for this one release, and, once they have merged it, to publish the new map file and open the release pull request for them to merge: "Yes, do both". Both merges are theirs |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | `docs/WORKTREE-REGISTER.md` (WS-GOVERNANCE, agreed by the user on 29 December 2026: the row of the map-release owner) |
| Modifies | `tools/bake/lay.py` `tools/bake/bake.py` `tools/bake/test_lay.py` `cities/kelowna/bake.json` `docs/NEW_CITY.md` `docs/WORKTREE-REGISTER.md` `CHANGELOG.md` |
| Depends on | the merge of its first pull request, which gives it the role; then the release. WS-SLOPES, whose page holds up the last 60 cm, is on main (pull request 70) |
| Tests | 29 December 2026, on `4bcc416`, with main at `f96dc45` in: types; Kelowna 1344 passed, 2 skipped; Boston 917 and 25; Seattle 906 and 24; Toronto 921 and 22; all files of bake tests; the page builds of all four. A full bake of Kelowna on the commit before that join, `00f08e3f1f`, about 88.6 MB packed (the live one 83.6), not published. Measured against the ground in the file, in 485 squares outside the box of `lay`: road deeper than 40 cm 13.0% before, 0.3% after; deeper than 66 cm 7.0% and 0.0%; steps of over 50 cm at a bridge 20% and 16% of corners, none over 1 m. Looked at in software drawing, by day and night, with the page of WS-SLOPES: Glenmore, six places in the hills, downtown. Not run: a phone or any real graphics card, winter; a bake of another city |
| Next action | the user merges the pull request with the code and the role; then this session publishes the map and opens the release |
| Stopped at | `4bcc416` |
| Done | `ease`: the corners of streets on the ground as it is drawn, only the deepest cut, the ground parted where something lies on it, bridges met at their height. With the same bake the centre lines that stop at a junction (WS-JUNCTIONS, 2) |
| Not done | the map is not published: it is in the session's container only, and a bake of this branch makes it again in about 12 minutes |
| Reviewed | a second agent, on `b8b3c36`, given the change and not the conclusions: streets newly under the ground at the rims of squares, and higher steps at bridges. Both put right after it, tested and measured by the builder only. The new map was compared with the live one, `0358e5ae8e`, file by file: only the ground files differ, and the order of some distant buildings, which differs between any two bakes |
| Defects | thin dark hairlines across a road in a few close views. About 0.15% of the road is newly more than 40 cm under the ground, none of it more than 66 |
| Decisions | the merge of the pull request |
| Ready to integrate | yes for the code; the map needs its release |
