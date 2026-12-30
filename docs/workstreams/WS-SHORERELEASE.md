# WS-SHORERELEASE

| Field | Value |
|---|---|
| Task | the map release with the shore at Kinsmen Park and along Knox Mountain: build the whole map, compare it with the live one, correct two cards, and show the user the result before anything is published |
| Status | complete |
| Branch | `claude/q083-accepted`, for the acceptance written down; the release was on `claude/kinsmen-knox-release`, the role given back on `claude/shorerelease-close` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | `lay.tops` in the bake looks for the ground up to 12 m off its expected height, 1.5 before |
| On main | all of it (pull requests 96, 101 and 102) |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: "Yes" to preparing the map release, with nothing published before they approve it; then, after the comparison and the pictures, "Do it" to this release: a pull request that names this workstream as map-release owner for this one map and, once they have merged it, publishing the map file and opening the release pull request, with the two cards. Q083 is the item it finishes. Not: a merge, which is the user's, or any other release |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/places/beaches.json` `tools/bake/lay.py` `tools/bake/test_lay.py` `docs/WORK-QUEUE.md`, and `docs/workstreams/WS-SHORETRIAL.md` (this session's own, closed after its merge); `cities/kelowna/tiles.env`; `cities/kelowna/audit/` `cities/kelowna/static/city/coverage.json` `docs/COVERAGE-AUDIT.md`, by their own programs; `docs/PRODUCT-BACKLOG.md` |
| Depends on | nothing |
| Tests | the acceptance written down, on `f36846b`, documents alone: Kelowna 1675 passed and 3 skipped, Boston 1137 passed and 36 skipped, `npm run governance`. Before it, the role given back, on `b4cd6d9`: types, Kelowna 1675 passed and 3 skipped, Boston 1137 passed and 36 skipped, the Kelowna build. The release, on `e4a97e2` (the types, the builds and the bake's tests on `b95e9f4`, before three documents changed), with the published map installed by `get-city.sh`: types; Kelowna 1647 passed, 3 skipped; Boston 1109 passed, 36 skipped; both builds; 31 bake test files; the audit's own 15. The download has the checksum in `tiles.env`, and what it unpacks to is the map that was reviewed. Looked at with it: Kinsmen Park at a low and a full lake, Tugboat Bay, Knox Mountain. With builds before it, the same there: a cliff on the west shore, two creek banks, and in winter by day and night on a phone's screen. Not looked at: a real phone, the largest gap left |
| Next action | none. The walls by creeks and small lakes of no known level, under Defects, wait for an item of their own |
| Stopped at | `f36846b` |
| Done | the map `7613a7fb88` is on `tiles`; `tiles.env` names it; the two cards; walls that follow the ground on cliffs; the coverage comparison made again for this map: no word on the page changes, and grades change only by beach cards that others have added since. Live since 30 December 2026, 16:31 UTC, and looked at on the live site: Kinsmen Park at a low and a full lake, Tugboat Bay, Knox Mountain; the new words of the cards are in the page |
| Not done | none |
| Reviewed | `e4a97e2`, by second-agent: the whole release is fit to merge. The file on `tiles` downloads as pinned and is the map that was reviewed, and every change of the coverage figures is explained; four words and figures in the documents, put right. The bake, the cards and the map itself were reviewed at `4854640` and have not changed since; before that a comparison with the live map found two stretches of wall 9 m above the ground at a creek, put right too |
| Defects | 1.6 km of wall in 1504 end more than 15 cm under the ground, 2.3 m at worst (live: 194 km); 59 m stand above it, 0.5 m at worst (live: 277 km). About 31 m² of lawn at Kinsmen lies up to 13 cm under a full lake. Walls by creeks and small lakes of no known level: 44 km end above the water, 46 on the live map, but not the same ones: some 5.6 km do so newly and 7.5 km no longer, 31 m above at worst of those that were opened (live: 16 m there). Looked at in two of the three places named, where the bank looks no worse than on the live map. In the north of the outline of Kinsmen Park about 14 m² of the next beach still show at a full lake |
| Decisions | none. The user accepted Q083 on 30 December 2026, after the live site was shown to them |
| Ready to integrate | done: the user merged pull request 101 on 30 December 2026; the role goes back to nobody with this |
