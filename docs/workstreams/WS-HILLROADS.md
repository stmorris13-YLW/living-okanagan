# WS-HILLROADS

| Field | Value |
|---|---|
| Task | The deepest places where streets lie under the hillside outside Kelowna, which the page cannot hold up (WS-SLOPES); and the centre lines that stop at a junction (WS-JUNCTIONS, 2), which wait for a map: both in one new map |
| Status | complete |
| In short | complete: roads in the hills lie on the hillside, and centre lines stop where streets meet, live with the map `70b27e68ab` |
| Branch | `claude/roads-on-slopes` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | a new, optional setting of a city's `bake.json`, `ease`. The format of the map stays as it is; a city without the setting is baked as before |
| On main | all of it: the code and the map-release role (pull request 74), and the release with the map `70b27e68ab` (76), seen on the live site by day and night at a phone's size, on 29 December 2026 |
| Kind | new |
| Queue item | none: what WS-SLOPES and WS-JUNCTIONS left |
| Authorisation | the user, 29 December 2026, told that both were still to come: "If we can continue to work on the still to come pieces as well, let's do that". Then, asked whether to open a pull request with the map code, naming this workstream map-release owner for this one release, and, once they have merged it, to publish the new map file and open the release pull request for them to merge: "Yes, do both". Both merges are theirs. They merged both, and asked whether they accept the work as complete and whether a small pull request may hand back the role and close the records: "Yes" |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | `docs/WORKTREE-REGISTER.md` (WS-GOVERNANCE, agreed by the user on 29 December 2026: the row of the map-release owner) |
| Modifies | `cities/kelowna/tiles.env` `CHANGELOG.md`, and before the first pull request `tools/bake/lay.py` `tools/bake/bake.py` `tools/bake/test_lay.py` `cities/kelowna/bake.json` `docs/NEW_CITY.md` `docs/WORKTREE-REGISTER.md`; and, to close them on the user's yes, the entries `docs/workstreams/WS-SLOPES.md` and `docs/workstreams/WS-JUNCTIONS.md`, which are the same session's |
| Depends on | nothing: the map file is on `tiles` |
| Tests | 29 December 2026, on what is now `5a9cdbf`, with the map `70b27e68ab` installed from `tiles`: types; Kelowna 1345 passed, 2 skipped; Boston 917 and 25; Seattle 906 and 24; Toronto 921 and 22; the page build of Kelowna, served and looked at in software drawing at a phone's size: Glenmore and two places in the hills, summer day and winter night. On `4bcc416`: all bake tests and the page builds of all four cities. Measured against the ground in the file, in 485 squares outside the box of `lay`: road deeper than 40 cm 13.0% before, 0.3% after; deeper than 66 cm 7.0% and 0.0%; steps of over 50 cm at a bridge 20% and 16% of corners, none over 1 m. That was the bake `00f08e3f1f`, whose streets are the same to the byte. Not run: a phone or any real graphics card, lying snow; a bake of another city |
| Next action | none: the role was for that release only, and is with nobody again |
| Stopped at | `5a9cdbf` |
| Done | the code; the map `70b27e68ab`, 88,443,218 bytes packed (the one before it 83,613,979), on `tiles` (`21c74a3`), its download checked; `tiles.env` names it |
| Not done | none |
| Reviewed | a second agent, on `b8b3c36`, given the change and not the conclusions: streets newly under the ground at the rims of squares, and higher steps at bridges. Both put right after it, tested and measured by the builder only. The new map was compared with the live one, `0358e5ae8e`, file by file: only the ground files differ, and the order of some distant buildings, which differs between any two bakes |
| Defects | thin dark hairlines across a road in a few close views. About 0.15% of the road is newly more than 40 cm under the ground, none of it more than 66 |
| Decisions | none: the user accepted it as complete on 29 December 2026 |
| Ready to integrate | yes: only these records are left, documents alone |
