# WS-SHORERELEASE

| Field | Value |
|---|---|
| Task | the map release with the shore at Kinsmen Park and along Knox Mountain: build the whole map, compare it with the live one, correct two cards, and show the user the result before anything is published |
| Status | active |
| Branch | `claude/kinsmen-knox-release` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | `lay.tops` in the bake looks for the ground up to 12 m off its expected height, 1.5 before |
| On main | the role (pull request 96) |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: "Yes" to preparing the map release, with nothing published before they approve it; then, after the comparison and the pictures, "Do it" to this release: a pull request that names this workstream as map-release owner for this one map and, once they have merged it, publishing the map file and opening the release pull request, with the two cards. Q083 is the item it finishes. Not: a merge, which is the user's, or any other release |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/places/beaches.json` `tools/bake/lay.py` `tools/bake/test_lay.py` `docs/WORK-QUEUE.md`, and `docs/workstreams/WS-SHORETRIAL.md` (this session's own, closed after its merge); `cities/kelowna/tiles.env` |
| Depends on | nothing |
| Tests | on `33b4d46`: types; Kelowna 1574 passed, 3 skipped, with the new map; Boston 1059 passed, 36 skipped; both builds; all 30 bake test files. The whole map baked from this commit: version `7613a7fb88`. Looked at: Kinsmen Park at a low and a full lake, Tugboat Bay, Knox Mountain, a cliff on the west shore, a creek bank; on a phone screen Knox Mountain and Kinsmen in winter, by day and night (an earlier build of the same day, the same there). Not looked at: the largest gap left, a real phone |
| Next action | package, publish, check the download, and open the release pull request |
| Stopped at | `33b4d46` |
| Done | the two cards; walls that follow the ground on cliffs; the whole map built and compared with the live one. Packed about 90 MB, by our own archive (88.7 for the live one, packed the same way) |
| Not done | packing, publishing and `tiles.env`: not authorised |
| Reviewed | `4854640`, by second-agent: the code is right and the map `7613a7fb88` whole; no fault that holds the release back. Its words on creek walls and on the sand north of Kinsmen are taken over under Defects. Before it, another agent compared the build of `cced2fb` with the live map and found two stretches of wall 9 m above the ground at a creek, put right since |
| Defects | 1.6 km of wall in 1504 end more than 15 cm under the ground, 2.3 m at worst (live: 194 km); 59 m stand above it, 0.5 m at worst (live: 277 km). About 31 m² of lawn at Kinsmen lies up to 13 cm under a full lake. Walls by creeks and small lakes of no known level: 44 km end above the water, 46 on the live map, but not the same ones: some 5.6 km do so newly and 7.5 km no longer, 31 m above at worst of those that were opened (live: 16 m there). Looked at in two of the three places named, where the bank looks no worse than on the live map. In the north of the outline of Kinsmen Park about 14 m² of the next beach still show at a full lake |
| Decisions | the merge of the release |
| Ready to integrate | not yet: the map is to be published first |
