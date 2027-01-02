# WS-BRIDGE

| Field | Value |
|---|---|
| Task | the William R. Bennett Bridge as it is built: a raised span on piers at the west end, a deck on columns coming down to concrete pontoons, in place of the flat strip on the water |
| Status | ready for validation |
| Branch | `claude/eager-hopper-jhrsg9` |
| Owner | the Claude Code session below |
| Owns | none |
| Interfaces | a new, optional `"decks"` in `bake.json` (docs/NEW_CITY.md) and in `meta.json`; landmark models may say `spread`, `boxes` and `lamps`; `city.road(x, z)` on the page is the height of the road, `city.height` still that of the ground. A city without `"decks"` is baked as before |
| On main | none |
| Kind | new |
| Queue item | none: the user asked for it directly |
| Authorisation | the user, on 1 January 2027: "We need to work on the bridge. The architecture is all wrong". That is a yes to the work and its pull request. Not to a merge, and not to a map release: neither was named |
| Session | `session_01VtiR9Ngex5uzauABcGisbp` |
| Worktree | the session's own container |
| Agreed shared files | `web/src/main.ts` (WS-TEN, agreed by the user on 1 January 2027: "Yes" to the lines of bus routes, highways and tours on the deck, two words in it) |
| Modifies | `tools/bake/bake.py` `tools/bake/solids.py` `tools/bake/beach.py` `tools/bake/test_solids.py` `tools/bake/test_beach.py` `cities/kelowna/bake.json` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/photos.test.ts` `web/src/engine/tiles.ts` `web/src/live/fleet.ts` `docs/NEW_CITY.md` |
| Depends on | a map release, before anyone sees it on the live site |
| Tests | on `818c176`: types clean; Kelowna 1838 passed, 3 skipped; Boston 2662 passed, 36 skipped; both builds pass; the 296 Python tests pass with `CITY=kelowna`. On `e09703d`, which changes a short deck's ends and two figures in the sources: Kelowna and the Python tests again, the same. Four tiles baked on `818c176` and compared with the published map: on the Tsinstikeptum reserve and 60 m round it no ground, road or path differs; 21 points of the height grid do, all at the two banks. Looked at on screen without a graphics card, on the bakes before the last repairs: from City Park, both ends, from below, by night, under snow and at 390x844, and the card. Not run: a whole bake, Boston's bake, Seattle's build (its tests pass: 1241, 35 skipped), a look at live buses on the deck (no feeds here) |
| Next action | the user: the two decisions below. Then, with a yes, the merge; then a map release by whoever holds that role |
| Stopped at | `e09703d` |
| Done | the bridge has its real shape: the deck at the heights of the laser survey of 2018, five piers, two slopes on columns, nine pontoons, abutments, parapets, lamps that shine; five lanes; a bank at each end on ground as fine as a beach's; cars and buses on the deck; a card with the photograph. It is cut where the tiles meet, so it no longer drops out of sight near Kelowna |
| Not done | the lines of the layers (bus routes, highways) and of the tours still lie on the lake under the bridge: see Decisions. `cities/kelowna/DATA_SOURCES.md` does not list the new source yet: `npm run registry` here would also have dropped measurements taken elsewhere |
| Reviewed | `e09703d`, by second-agent: nothing left to put right. Before that, on `217c56e`, it found that roads and paths on the reserve had been laid anew and that two statements were untrue; that was put right in `818c176` and read again |
| Defects | further west the bank is up to 4 m lower than the real one, on purpose: it comes down to the map's own ground before the Tsinstikeptum reserve. Where piers and columns stand is reckoned from one photograph. A service road at the foot of the west bank stands up to 0.45 m over the ground for a few metres, near (-1596, -1035) |
| Decisions | 1. May `web/src/main.ts` have two words changed (`height` to `road`), so that bus routes, highways and tours run on the deck? The guard names it as WS-TEN's; on main that workstream is complete and has given it back, but its old branch still says otherwise. 2. A map release: the bridge is seen on the live site only after one, and nobody holds that role now |
| Ready to integrate | yes, for the code. It changes nothing on the live site until a map release brings the new tiles |
