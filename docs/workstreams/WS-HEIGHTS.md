# WS-HEIGHTS

| Field | Value |
|---|---|
| Task | Kelowna's buildings at their surveyed heights, from the City's 2021 building survey, outside the neighbourhoods that have them already |
| Status | ready for validation: the map is on `tiles`, and the user merges the pull request by hand |
| In short | ready for validation: the map release, which the user merges |
| On main | the heights (pull request 23) |
| Branch | `claude/kelowna-heights` |
| Owner | the session that made the coverage audit |
| Owns | `cities/kelowna/bake/measured.py` `cities/kelowna/bake/test_measured.py` |
| Interfaces | none new. Fills the layer `osm_building`, which `bake.py` reads and which is empty for Kelowna, and adds 11 towers to `part`, through the hook `more.py` |
| Kind | new |
| Session | `session_01VtiR9QUXkPvzHY9bPth6QQ` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. `tools/bake/bake.py` is left alone: WS-NORTHEND has unmerged work in it |
| Modifies | `cities/kelowna/bake/more.py` (two lines) `cities/kelowna/bake/test_kettle.py` (what `more.py` adds) `cities/kelowna/tiles.env` (the release) `docs/KELOWNA.md` `docs/WORKTREE-REGISTER.md` (this entry) |
| Depends on | nothing |
| Tests | types; all tests and the page build for Kelowna, Boston and Seattle; the bake's own tests. A full bake of `63a8892` gave the map `5ebcb33b98`, 93.6 MB packed (93.5 before), on `tiles` since `cb579e8`, downloaded again and its checksum checked: 25,537 buildings change height, 10 towers come, the canal at Oyama is drawn, and some 30 ground tiles differ by a few points, as they do in a bake of main without the heights on the same machine. With it installed: Kelowna's tests (496 passed, 2 skipped) and the page build. Looked at by day, at night, in summer, in snow and at a phone's size, at a dozen places. Not on a real phone |
| Next action | the user merges the pull request by hand; then see that the live site has the map. GitHub counts the packed map as 89.3 MB, and takes 100 |
