# WS-SHORERELEASE

| Field | Value |
|---|---|
| Task | the map release with the shore at Kinsmen Park and along Knox Mountain: build the whole map, compare it with the live one, correct two cards, and show the user the result before anything is published |
| Status | awaiting decision |
| Branch | `claude/kinsmen-knox-release` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | `lay.tops` in the bake looks for the ground up to 12 m off its expected height, 1.5 before |
| On main | none |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: "Yes" to preparing the map release: build the whole Kelowna map, compare it with the live one, correct the cards of Kinsmen Beach and of the washrooms at Tugboat Bay, show pictures; nothing published until they approve it. Not: packing, `tiles`, `tiles.env`, the role of map-release owner, a merge |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/places/beaches.json` `tools/bake/lay.py` `tools/bake/test_lay.py` `docs/WORK-QUEUE.md`, and `docs/workstreams/WS-SHORETRIAL.md` (this session's own, closed after its merge) |
| Depends on | the role of map-release owner, which is with nobody |
| Tests | on `33b4d46`: types; Kelowna 1574 passed, 3 skipped, with the new map; Boston 1059 passed, 36 skipped; both builds; all 30 bake test files. The whole map baked from this commit: version `7613a7fb88`. Looked at: Kinsmen Park at a low and a full lake, Tugboat Bay, Knox Mountain, a cliff on the west shore, a creek bank; on a phone screen Knox Mountain and Kinsmen in winter, by day and night (an earlier build of the same day, the same there). Not looked at: the largest gap left, a real phone |
| Next action | the user decides on the release, and names its map-release owner |
| Stopped at | `33b4d46` |
| Done | the two cards; walls that follow the ground on cliffs; the whole map built and compared with the live one. Packed about 90 MB, by our own archive (88.7 for the live one, packed the same way) |
| Not done | packing, publishing and `tiles.env`: not authorised |
| Reviewed | a second agent compared a build of the same day with the live map by its own program: nothing changed away from the lakes that is not explained, every tile whole. It found two stretches of wall standing 9 m above the ground at a creek; put right since, and its measure run again on the next build. That build and the last differ only in the order within 19 far tiles |
| Defects | 1.6 km of wall in 1504 end more than 15 cm under the ground, 2.3 m at worst (live: 194 km); 59 m stand above it, 0.5 m at worst (live: 277 km). About 31 m² of lawn at Kinsmen lies up to 13 cm under a full lake. Walls by creeks and small lakes of no known level end above the water, as before |
| Decisions | whether to release this map, and whether this session is its map-release owner |
| Ready to integrate | no: the cards go live only together with the map |
