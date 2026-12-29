# WS-VERNONGROUND

| Field | Value |
|---|---|
| Task | Q026 (MAP-058, OPP-001): the ground round Vernon from the federal laser survey, as one piece of land, on a branch only |
| Status | ready for validation |
| In short | the ground round Vernon from the laser survey |
| On main | none |
| Branch | `claude/vernon-ground` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | two new settings in `cities/kelowna/bake.json`: `lidar_land`, neighbourhoods whose ground is surveyed together with the land between them, read by `cities/kelowna/bake/terrain.py` (SI-04, the height of the ground); and `docks`, smaller lakes whose docks lie at one height over the water, read by `tools/bake/bake.py` and `decks.py`. A city without them is baked as before |
| Kind | new |
| Queue item | `Q026`; in commits up to `2e514b5` it is called Q017, a number that governance hardening had on main first |
| Authorisation | the user, 29 December 2026: "Yes, start on the ground around Vernon", asked for on a branch only: built from the federal laser survey, with pictures before and after and the new size of the map. The same day, asked whether to prepare a map release with the new ground, with the map-release role for this one release, up to a pull request for the user to merge: "Yep". The merge is theirs |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/test_terrain.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/bake.json` `tools/bake/decks.py` and `tools/bake/test_decks.py` (new) `tools/bake/bake.py` (how a dock is drawn: the same lines are unchanged on WS-NORTHEND's and WS-BEACHES' branches) `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/WORK-QUEUE.md` (Q026) `docs/regions/north-okanagan.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `CHANGELOG.md` this file |
| Depends on | nothing for the branch. To reach the site it needs a map release, which is a yes of its own, and the map-release role, which nobody holds since 29 December 2026 |
| Tests | on `5cb0c15`, joined with main as of pull request 45: types; Kelowna 628 passed, 2 skipped, on the new map; Boston 543 passed, 6 skipped; both builds; every test of the bake. `test_canal_at_oyama` fetches from the network and has lost its connection before. Looked at in Chromium: Kal Beach, Okanagan Landing, Bella Vista, Downtown Vernon, Adventure Bay, Swan Lake, Oyama and the edge of Priest's Valley 6 by day in winter, Downtown and Kal Beach at night at a phone's size, and after the docks were put right the cliff of Kalamalka Lake and Oyama. Not looked at: summer |
| Next action | the user merges pull request 46, which gives this workstream the map-release role; then pack `c71a60c715`, publish it on `tiles`, check the download, commit `tiles.env`, and open the release's pull request for the user to merge |
| Stopped at | `5cb0c15` |
| Done | the ground, streets, buildings, trees, lakes and docks round Vernon on surveyed ground; a full map baked from it, `c71a60c715`, 83.1 MB packed, in the session's container and not released. It can be baked again from the branch |
| Not done | Lumby, which has no survey; the reserves and Parker Cove; the land outside the piece, still too high; a map release |
| Reviewed | by a second agent that did not build it, on 29 December 2026, with scripts of its own: sound with remarks, nothing that blocks a release. It found docks lifted by the cliff beside Kalamalka Lake, the docks without a test, two gaps in the tests of the ground, and that a missing reserve would go unnoticed: all four put right in `5cb0c15`. The new map then compared with the one it checked: the same but for the docks in ten tiles. Its remarks are in Q026's Result and under Defects |
| Defects | in Adventure Bay more of the streets than before lie over 25 cm under the drawn ground (17%, was 11%). Beside Priest's Valley 6 the ground rises by up to about 10 m within 310 m, because the reserve's was left as it was. Swan Lake is drawn 0.6 m under the survey's level, where it was 0.3 m under |
| Decisions | none open: the release is agreed, and the merges are the user's |
| Ready to integrate | no: it waits for the map-release role (pull request 46) and the release's own pull request |
