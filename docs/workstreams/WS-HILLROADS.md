# WS-HILLROADS

| Field | Value |
|---|---|
| Task | The deepest places where streets lie under the hillside outside Kelowna, which the page cannot hold up (WS-SLOPES); and the centre lines that stop at a junction (WS-JUNCTIONS, 2), which wait for a map: both in one new map |
| Status | active |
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
| Depends on | a map release, for the user to give; and pull request 70 (WS-SLOPES), which holds up what is left. Neither needs the other to be merged first |
| Tests | none yet |
| Next action | build it, and try it on some tiles |
| Stopped at | `343f190` |
| Done | measured on 600 of the 7,044 squares outside the box of `lay`: which way costs least |
| Not done | the change, the map |
| Reviewed | nobody yet |
| Defects | none known |
| Decisions | none yet |
| Ready to integrate | no: just begun |
