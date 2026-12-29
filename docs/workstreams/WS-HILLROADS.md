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
| Authorisation | the user, 29 December 2026, told that both were still to come: "If we can continue to work on the still to come pieces as well, let's do that". No pull request, no merge, no map release: the role of map-release owner is with nobody |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `tools/bake/lay.py` `tools/bake/bake.py` `tools/bake/test_lay.py` `cities/kelowna/bake.json` `docs/NEW_CITY.md` `CHANGELOG.md` |
| Depends on | a map release, for the user to give. WS-SLOPES (pull request 70) goes first: its page holds up the last 60 cm, and without it the new map shows a pale patch of pavement on a few bends |
| Tests | 29 December 2026, on `587e5ce`: types; Kelowna 1262 passed, 2 skipped; Boston 901 and 24; Seattle 890 and 23; Toronto 905 and 21; all 26 files of bake tests; the page builds of Kelowna and Boston. A full bake of Kelowna, `00f08e3f1f`, about 88.6 MB packed (the live one 83.6), not published. Measured against the ground in the file, in 485 squares outside the box of `lay`: road deeper than 40 cm 13.0% before, 0.3% after; deeper than 66 cm 7.0% and 0.0%; steps of over 50 cm at a bridge 20% and 16% of corners, none over 1 m. Looked at in software drawing, by day and night, with the page of WS-SLOPES: Glenmore, six places in the hills, downtown. Not run: a phone or any real graphics card, winter; the builds of Seattle and Toronto; a bake of another city |
| Next action | the user decides on a pull request and on the map release |
| Stopped at | `587e5ce` |
| Done | `ease`: the corners of streets on the ground as it is drawn, only the deepest cut, the ground parted where something lies on it, bridges met at their height. With the same bake the centre lines that stop at a junction (WS-JUNCTIONS, 2) |
| Not done | the map is not published: it is in the session's container only, and a bake of this branch makes it again in about 12 minutes |
| Reviewed | a second agent, on `b8b3c36`, given the change and not the conclusions: streets newly under the ground at the rims of squares, and higher steps at bridges. Both put right after it, tested and measured by the builder only. The new map was compared with the live one, `0358e5ae8e`, file by file: only the ground files differ, and the order of some distant buildings, which differs between any two bakes |
| Defects | thin dark hairlines across a road in a few close views. About 0.15% of the road is newly more than 40 cm under the ground, none of it more than 66 |
| Decisions | a pull request for this branch, and the map release with its role |
| Ready to integrate | yes for the code; the map needs its release |
