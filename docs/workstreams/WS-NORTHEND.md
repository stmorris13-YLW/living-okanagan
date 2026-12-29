# WS-NORTHEND

| Field | Value |
|---|---|
| Task | The North End and Knox Mountain: landmarks and close detail; the surveyed ground and level streets of the valley towns; the ball diamonds |
| Status | ready for validation |
| In short | the North End up close and the ball diamonds are done; their map release comes after that of WS-VERNONGROUND |
| On main | Knox Mountain, the nine cards and the surveyed ground (pull requests 3 and 19). Not yet: the North End up close (`dc40c91`) and the ball diamonds (`4fccab2`) |
| Branch | `claude/magical-brahmagupta-rc30dv` |
| Owner | that session |
| Owns | not agreed |
| Interfaces | no new numbers. "North End" in `detail`, `spread` and `roofs` of `bake.json`. In a city's `outdoors.json`: `diamonds` (a home plate no rule can find). Nothing in `web/` is changed |
| Kind | transition |
| Queue item | none: it began before the queue |
| Authorisation | the user, 29 December 2026: merge main into this branch, take main's mend for the beaches in place of ours, make the ball field file again, run the checks, bake the North End's window and look at it, hand over. No pull request, no map release. Later the same day, asked whether this session should take the map-release role for one release, bake the whole valley, put the map on `tiles` and open a draft pull request with pictures: "Yes". Asked before it was known here that WS-VERNONGROUND had the role, so it waits until that release is live. The merge is theirs |
| Session | "North end and Knox mountain development", `session_01VtiR9QKajLqiqJSjkiikDn` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/bake.json` `cities/kelowna/bake/crowns.py` `cities/kelowna/bake/roofs.py` `cities/kelowna/bake/test_northend.py` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` |
| Depends on | the release of WS-VERNONGROUND, which has the map-release role: one map takes the place of the other, so ours has to be baked on top of it. In a trial merge of `1c3ac1e` with `d31c40b`, in a scratch folder, there was no conflict and all 24 Python test files passed. Then the map-release role, on main |
| Next action | when the ground round Vernon is live: merge main, get the role on main, bake the whole valley, compare it with the live map, publish it and open the draft pull request |
| Tests | on `4f89714`: types; Kelowna 628 passed, 2 skipped, with the live map installed; Boston 543 passed, 6 skipped, with no map; page builds of both; the 23 Python test files. Baked: the northern half of the valley, from north of the middle of the map (y 0) up, in one trial bake; and three small windows, two of them with the code of main, which gives the live tiles again byte for byte. Looked at: the North End by day, at night, in January, under snow put on by hand, and at the size of a phone. Not run: a full bake, a real phone |
| Stopped at | `4f89714` |
| Done | roofs, streets, lamps, yards, parked cars and trees of the North End as in the other towns; home plate of 26 fields and Elks Stadium in the right corner; main merged at `e78e2d2`, with its mend for the beaches in place of ours |
| Not done | a full bake and the release. No more landmarks were added |
| Reviewed | no second reader. The trial bake was compared with the live map tile by tile: heights the same; the North End and the tiles beside it change, as meant; elsewhere only the shade number that a lawn or car park takes from its place in a list, and a few square metres of sidewalk and road paint by Highway 97 (tiles 5_0, 5_1, 6_0, 6_1, 8_0). 0.46 MB more than live, compressed, in that half |
| Defects | some floodlights at Elks Stadium stand twice, once from the City's list of poles and once from our model; three trees stood on the infields of two Rutland fields that this did not move, last looked at on 25 December. Not ours, found on the way: `static/city/outdoors.json` on main was not made again when the map grew north for SilverStar, so 53 trails and 2 campgrounds up there are missing; left out here. `bec.json` in a `.geo` from before that growth has to be fetched again, or the woods up there come out thinner |
| Decisions | whether this session may open the small pull request that gives it the role, once Vernon is live |
| Ready to integrate | yes for the code. The North End shows only after a map release: merge first, then bake |
