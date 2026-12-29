# WS-NORTHEND

| Field | Value |
|---|---|
| Task | The North End and Knox Mountain: landmarks and close detail; the surveyed ground and level streets of the valley towns; the ball diamonds |
| Status | ready for validation |
| In short | the North End up close and the ball diamonds, with their map `7036c27004` on `tiles`; the release waits for the user's merge |
| On main | Knox Mountain, the nine cards and the surveyed ground (pull requests 3 and 19); the map-release role (48). Not yet: the North End up close (`dc40c91`), the ball diamonds (`4fccab2`) and the map `7036c27004` |
| Branch | `claude/magical-brahmagupta-rc30dv` |
| Owner | that session |
| Owns | not agreed |
| Interfaces | no new numbers. "North End" in `detail`, `spread` and `roofs` of `bake.json`. In a city's `outdoors.json`: `diamonds` (a home plate no rule can find). Nothing in `web/` is changed |
| Kind | transition |
| Queue item | none: it began before the queue |
| Authorisation | the user, 29 December 2026: merge main into this branch, take main's mend for the beaches in place of ours, make the ball field file again, run the checks, bake the North End's window and look at it, hand over. No pull request, no map release. Later the same day, asked whether this session should take the map-release role for one release, bake the whole valley, put the map on `tiles` and open a draft pull request with pictures: "Yes". Asked before it was known here that WS-VERNONGROUND had the role, so it waits until that release is live. The same day: "Yes, once Vernon is live" to the role's pull request (48, merged); "Yes" to one commit on `tiles` made with `git commit-tree`, since the guard lets nobody commit there; "Yep" to merging main, baking again with the whole bus lines and putting that on `tiles` as a second file. The merge is theirs |
| Session | "North end and Knox mountain development", `session_01VtiR9QKajLqiqJSjkiikDn` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/bake.json` `cities/kelowna/bake/crowns.py` `cities/kelowna/bake/roofs.py` `cities/kelowna/bake/test_northend.py` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` |
| Depends on | nothing. It has the map-release role for this one release |
| Next action | the user merges the release by hand; then see the live site, and give the role back to nobody |
| Tests | on `b9a7ca3`, with main as of pull request 51 and the map `7036c27004` as downloaded from `tiles`: types; Kelowna 958 passed, 2 skipped; Boston 706 passed, 6 skipped; Seattle 695 passed, 5 skipped; the builds of all three; all 25 Python test files. A full bake. Looked at with that map: the North End by day and at night. In January, under snow and at the size of a phone only with the trial bake before it. Not tried: a real phone, live buses on their whole lines |
| Stopped at | `b9a7ca3` |
| Done | roofs, streets, lamps, yards, parked cars and trees of the North End as in the other towns; home plate of 26 fields and Elks Stadium in the right corner; the whole valley baked on the ground round Vernon, 83,597,088 bytes packed (the live one has 83,120,997); on `tiles`, its download checked against `tiles.env` |
| Not done | no more landmarks were added |
| Reviewed | no second reader. A program compared the map with the live one, file by file: heights the same to the byte; the North End and the tiles beside it change, as meant; 20 of 40 bus routes get their whole line (1,132 km in all, now 1,420). Elsewhere only the shade number that a lawn or car park takes from its place in a list, the order of the far view, and small differences along Highway 97: a few square metres of sidewalk and road paint and 39 of footpath. `07fdad0216`, also on `tiles`, is the same map without the whole bus lines and was never live |
| Defects | one small ball field south of Elks Stadium (503, 946) is drawn by two parts of the project: its dugouts stand on the foul lines and it has two fences. It is the open question 5 of [INTEGRATION.md](../INTEGRATION.md), as on the 13 fields of Mission Recreation Park; some floodlights at Elks Stadium stand twice, once from the City's list of poles and once from our model; three trees stood on the infields of two Rutland fields that this did not move, last looked at on 25 December. Not ours, found on the way: `static/city/outdoors.json` on main was not made again when the map grew north for SilverStar, so 53 trails and 2 campgrounds up there are missing; left out here. `bec.json` in a `.geo` from before that growth has to be fetched again, or the woods up there come out thinner |
| Decisions | none for this release |
| Ready to integrate | yes: the map is on `tiles`, its download checked, and the site built with it. The user merges by hand, for it changes a `tiles.env` |
