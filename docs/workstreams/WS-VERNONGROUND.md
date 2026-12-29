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
| Interfaces | two new settings in `cities/kelowna/bake.json`: `lidar_land`, neighbourhoods whose ground is surveyed together with the land between them, read by `cities/kelowna/bake/terrain.py` (SI-04, the height of the ground); and `docks`, smaller lakes whose docks stand clear of the water, read by `tools/bake/bake.py`. A city without them is baked as before |
| Kind | new |
| Queue item | `Q026`; in commits up to `2e514b5` it is called Q017, a number that governance hardening had on main first |
| Authorisation | the user, 29 December 2026: "Yes, start on the ground around Vernon", asked for on a branch only: built from the federal laser survey, with pictures before and after and the new size of the map. The same day, asked whether to prepare a map release with the new ground, with the map-release role for this one release, up to a pull request for the user to merge: "Yep". The merge is theirs |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/test_terrain.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/bake.json` `tools/bake/bake.py` (how a dock is drawn: the same lines are unchanged on WS-NORTHEND's and WS-BEACHES' branches) `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/WORK-QUEUE.md` (Q026) `docs/regions/north-okanagan.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `CHANGELOG.md` this file |
| Depends on | nothing for the branch. To reach the site it needs a map release, which is a yes of its own, and the map-release role, which nobody holds since 29 December 2026 |
| Tests | on `95ae6b8`: types; Kelowna 557 passed, 2 skipped, on the new map; Boston 472 passed, 6 skipped; Kelowna's build; the bake's own tests, of which `test_canal_at_oyama` fetches from the network and lost its connection in two runs of three. Looked at in Chromium: Kal Beach, Okanagan Landing, Bella Vista, Downtown Vernon, Adventure Bay, Swan Lake, Oyama and the edge of Priest's Valley 6 by day in winter, Downtown and Kal Beach at night at a phone's size. Not looked at: summer |
| Next action | the user looks at the pictures, and says whether it goes into a map release |
| Stopped at | `95ae6b8` |
| Done | the ground, streets, buildings, trees, lakes and docks round Vernon on surveyed ground; a full map baked from it, `8fe2a6644f`, 83.1 MB packed, in the session's container and not released. It can be baked again from the branch |
| Not done | Lumby, which has no survey; the reserves and Parker Cove; the land outside the piece, still too high; a map release |
| Reviewed | by a program, the new map against the live one, tile by tile: outside the piece only Kalamalka Lake with its docks and bed and one pond differ, and no ground on a reserve does. No second agent or person yet |
| Defects | in Adventure Bay more of the streets than before lie over 25 cm under the drawn ground (17%, was 11%). Beside Priest's Valley 6 the ground rises by up to about 10 m within 310 m, because the reserve's was left as it was |
| Decisions | whether it goes into a map release |
| Ready to integrate | no: it needs a map release and the user's yes |
