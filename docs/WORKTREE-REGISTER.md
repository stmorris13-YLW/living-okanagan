# Workstream register

Who is working on what. The rules are in [WORKTREE-PROTOCOL.md](WORKTREE-PROTOCOL.md). The hooks in `.claude/hooks/` read this file, so
the layout matters: one `### ID` heading for each workstream, with a table of `Field` and `Value` under it, and names, branches and paths
in `backticks`.

**Who keeps it.** Each workstream edits its own section, on its own branch, and pushes it: at the start, when its files or status
change, and when it stops. Nobody edits another's section. The hooks read each section from that workstream's own branch on GitHub, so
others see it after their next `git fetch origin`, without waiting for a merge.

Where the workstreams meet, and an order for bringing them together, is in [INTEGRATION.md](INTEGRATION.md); numbers are in [SHARED-NUMBERS.md](SHARED-NUMBERS.md).

**What it does not say.** Having changed a file does not make a workstream its owner. Where nobody has agreed an owner, it says so.

## Roles

These count only as they stand on `main`. A branch cannot give itself a role.

| Role | Who |
|---|---|
| Integration owner | `WS-RELEASE`, named by the user on 25 December 2026, for joining branches on `claude/next-release` when the user says so for each. Merging to main stays with the user, on GitHub |
| Map-release owner | `WS-HEIGHTS`, named by the user on 25 December 2026, for the release with Kelowna's surveyed heights and the canal at Oyama, until the user names another. `WS-RELEASE` had the role before. Each release still needs the user's yes, and only the user merges it to main |

To give a role to a workstream, put its ID here in backticks.

Where a role says that the user merges to main, the workflow `auto-merge` does it for them once a ready pull request passes its checks, except what it leaves to be merged by hand (the
user's decision, 25 December 2026). See "Integration" in the protocol.

## Where things stand

Looked up on GitHub on 25 December 2026, about 06:15 UTC, with main at `cd6103a`. Where this and a workstream's own entry differ, this is the newer. The entries themselves are left for their workstreams to bring up to date, as the rule above says.

Six workstreams reached main together that day, with their map, by pull request 3, which the user merged. That their commits are on main does not say that their task is finished: only the workstream or the user can.

| Branch | At | Not on main |
|---|---|---|
| `claude/youthful-meitner-pq0brv` (WS-GOLF) | `6df226f` | nothing |
| `claude/confident-darwin-qfntw6` (WS-COURTS) | `79b5d82` | nothing |
| `claude/awesome-curie-qynmlx` (WS-MISSION) | `7fcac66` | nothing |
| `claude/sweet-feynman-xvfl5h` (WS-MIDTOWN) | `93e08a5` | nothing. Its session made `claude/next-release` |
| `claude/dreamy-gates-wgleo5` (WS-KETTLE) | `d99165b` | nothing by git's count, but its unfinished `height()` and `drape()` were **left out by hand** when it was merged |
| `claude/magical-brahmagupta-rc30dv` (WS-NORTHEND) | `9ca2a4f` | 7 commits: surveyed ground. Work goes on |
| `claude/modest-ptolemy-5amail` (WS-PANDOSY) | `3332b34` | 4 commits: Gyro Beach Park, joined in `claude/next-release`. The village itself is on main (pull request 2) |
| `claude/practical-allen-jpphmr` (WS-BEACHES) | `ad89b25` | all 10 commits, joined in `claude/next-release` |
| `claude/rutland`, which has no entry of its own | `c38f5e0` | all 8 commits, joined in `claude/next-release` |
| `claude/next-release` (WS-RELEASE) | `be53bc2` | North End's surveyed ground, and what stood on the old ground set right. Its map is on `tiles` |
| `claude/nice-newton-yh9198` (WS-RAILTRAIL) | `aaad08f` | the Okanagan Rail Trail. Its entry is on that branch until it is merged |
| `chore/worktree-governance`, `claude/hopeful-planck-x7n0hj` (WS-SKILL) | | nothing: pull requests 1, 4 and 6 |

## Where the first entries come from

Audited 24 December 2026, about 05:30 UTC, with main at `090e4fe`. Each entry says how its facts are known:

- **Verified on GitHub**: read from the branch itself.
- **Verified session**: Claude's session service names this branch for the session, and says whether it holds unpushed work.
- **Reported**: from the session's own checkpoint report of 24 December, about 04:00 UTC. Its container cannot be seen from outside, so nobody
  else has checked what is said of its worktree. All six of those branches were pushed later that day and read again.

Every reported worktree has the same path, `/home/user/living-okanagan`, because each cloud session has a machine of its own. They are
eight different folders on eight machines.

## Overview

| Workstream | Branch | On main | Can resume |
|---|---|---|---|
| [WS-GOLF](#ws-golf) | `claude/youthful-meitner-pq0brv` | all of it | new work: main first |
| [WS-COURTS](#ws-courts) | `claude/confident-darwin-qfntw6` | all of it | new work: main first |
| [WS-PANDOSY](#ws-pandosy) | `claude/modest-ptolemy-5amail` | the village; not Gyro | main first; must coordinate shared files |
| [WS-NORTHEND](#ws-northend) | `claude/magical-brahmagupta-rc30dv` | all but its newest commits | under way; must coordinate shared files |
| [WS-MISSION](#ws-mission) | `claude/awesome-curie-qynmlx` | all of it | new work: main first |
| [WS-MIDTOWN](#ws-midtown) | `claude/sweet-feynman-xvfl5h` | all of it | new work: main first |
| [WS-BEACHES](#ws-beaches) | `claude/practical-allen-jpphmr` | none | main first; must coordinate shared files |
| [WS-KETTLE](#ws-kettle) | `claude/dreamy-gates-wgleo5` | all but its unfinished ground change | new work: main first |
| [WS-GOVERNANCE](#ws-governance) | `chore/worktree-governance` | all of it (pull request 1) | new work: main first |
| [WS-RAILTRAIL](#ws-railtrail) | `claude/nice-newton-yh9198` | its tour and cards (pull request 16) | ready for validation; the canal needs a map release |
| [WS-PRODUCT](#ws-product) | `claude/relaxed-hamilton-hvi5bc` | the documents (pull request 5) | ready for validation |
| [WS-SKILL](#ws-skill) | `claude/hopeful-planck-x7n0hj` | none | ready for validation |
| [WS-RELEASE](#ws-release) | `claude/next-release` | none | ready for validation; its map is on `tiles`, the user merges |
| [WS-AUTOMERGE](#ws-automerge) | `claude/magical-pasteur-4k20yh` | none | ready for validation |
| [WS-COVERAGE](#ws-coverage) | `claude/coverage-audit` | all of it (pull request 21) | complete |
| [WS-HEIGHTS](#ws-heights) | `claude/kelowna-heights` | the heights (pull request 23) | ready for validation: the map release, which the user merges |
| [WS-GEOGRAPHY](#ws-geography) | `claude/geographic-programme` | none | the audit's grades are in the regions; Q009's list is agreed. Documents only |
| [WS-PENTICTON](#ws-penticton) | `claude/penticton-cards` | none | ready for validation: Penticton's ten cards and three views. No map release |
| [WS-NAMES](#ws-names) | `claude/session-names` | none | ready for validation: the build skill only, no app files |

## Files more than one workstream has changed

Only work that is not on main, as it is on GitHub (25 December 2026, 05:10 UTC). Everything else that was listed here on 24 December has come together on main.

| File | Workstreams |
|---|---|
| `cities/kelowna/bake.json` | four: PANDOSY, NORTHEND, BEACHES, `claude/rutland` |
| `tools/bake/bake.py` | three: NORTHEND, BEACHES, `claude/rutland` |
| `cities/kelowna/bake/landmarks.py` | three: PANDOSY, BEACHES, `claude/rutland` |
| `cities/kelowna/city.json` | three: PANDOSY, BEACHES, `claude/rutland` |

In a trial merge with main, WS-BEACHES conflicts in 8 files, `claude/rutland` in 4 and WS-PANDOSY in 2; WS-NORTHEND and the Rail Trail in none.

What each of them changes there, and the clashes that no file comparison shows, are in [INTEGRATION.md](INTEGRATION.md).

## Still to be cleared up

Written on 24 December.

**All eight workstreams are on GitHub.** The six that were not were pushed about 13:30 UTC on 24 December. Each branch holds one commit on `090e4fe` with exactly the files its report listed.

**What was only in containers is saved too**, on the branch [`archive/recovered-work`](https://github.com/stmorris13-YLW/living-okanagan/tree/archive/recovered-work), commit `bc123c9`. It is to be read, never merged or deployed, and shares no history with main. Its README says
what each file is, and `SHA256SUMS` has the checksums.

- WS-GOLF: the beach and courts code it dropped, with the checksum the session gave. Four small edits that went with it were made again from the session's record: there is no original left to compare them with.
- WS-PANDOSY: patches of both stashes, `cdb6e06` and `3b2e61e`, with the checksums the session gave. The stashes themselves are still in its container (reported, 24 December). **`cdb6e06` must not be applied to current code**: its numbers mean other things now.
- WS-MISSION: nothing needed saving. The nine tiles it replaced are the same as in the published map (compared by checksum), and `layers.pkl` can be made again while Overture still offers release 2026-12-16.0.

What did not agree, or could not be explained:

- WS-PANDOSY has more than its 11 files. Stash `cdb6e06` holds an earlier `cities/kelowna/bake/detail.py` and earlier changes to `overture_layers.py`, `solids.py` and
  `ground.ts`; stash `3b2e61e` holds about a dozen earlier lines. The session says both are replaced and not needed. The 11 files do not hold them; the archive does. The commit `ad267a4` in its checkout is, it
  says, its own earlier merge of what is now on main, and holds nothing else.
- WS-KETTLE's local branch `kv-wip` stands at `a78765f`, which is on main (verified): nothing to save there.
- WS-COURTS and WS-MISSION: WS-MISSION had not checked whether WS-COURTS draws its fields. It does, all 13 (compared by position).
- WS-MIDTOWN and WS-MISSION: both claim prop number 9. No report mentioned it.

## Decisions waiting for the user

1. **Who decides what**: the roles above, and the questions still open in [INTEGRATION.md](INTEGRATION.md#what-has-happened-since).
2. **Protection** of `main` and `tiles` on GitHub, which is off.

Settled: the numbers, by the release of 25 December.

## Workstreams

### WS-GOLF

| Field | Value |
|---|---|
| Task | Golf courses as detailed parts of the map that can be clicked |
| Kind | transition |
| Status | ready for validation |
| Session | "Kelowna beaches, golf, and activities", `session_01VtiR9QiSufPsPhidrWUsEC`. Verified session: idle, nothing unpushed |
| Branch | `claude/youthful-meitner-pq0brv` |
| Worktree | the session's own container (reported clean) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `ARCHITECTURE.md` `CHANGELOG.md` `README.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `cities/kelowna/DATA_SOURCES.md` `cities/kelowna/city.json` `cities/kelowna/fairways.geojson` `cities/kelowna/bake/fairways.py` `cities/kelowna/registry/_status.json` `cities/kelowna/registry/sources.json` `cities/kelowna/static/courses.json` `cities/kelowna/tests/golf.test.ts` `tests/golf.test.ts` `tools/bake/bake.py` `tools/bake/codec.py` `tools/bake/golf.py` `tools/bake/osm_extract.py` `tools/bake/osm_tags.py` `tools/bake/overture_layers.py` `tools/bake/test_golf.py` `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/live/golf.ts` `web/src/live/layers.ts` `web/src/live/props.ts` `web/src/live/ski.ts` `web/src/live/world.ts` `web/src/main.ts` `web/src/style.css` `web/src/ui/app.ts` |
| Interfaces | ground types 48 to 52; season previews now show fair weather, sand has a new texture, and phones hide the status line under a card, in every city |
| Depends on | a map release, before golf shows on the live site |
| Against main | verified on GitHub: `95a0e43`, 4 ahead, 0 behind |
| Tests | reported: 321 passed and 2 skipped (Kelowna), types and 7 bake test files passed, on the merged code. Production build not run since the merge. Boston had 3 failures before the merge and has not been run since |
| Risks | `city.json` was reformatted (338 changed lines for a change of credits), which invites conflicts. `release/living-kelowna-city-ab5d0a6311.tar` in its container is out of date and must not be published. The beaches and courts sessions asked for code it dropped: it is on `archive/recovered-work` |
| Can resume | ready for validation |
| Next action | check golf in the browser on the new map, run the production build, and put back the formatting of `city.json` |

### WS-COURTS

| Field | Value |
|---|---|
| Task | Courts, trails, docks, wineries, breweries, cideries and lake level |
| Kind | transition |
| Status | checkpointed |
| Session | "Courts, trails, docks and wineries details", `session_01VtiR9Sw7DbVfU769J7td4T`. Verified session: idle, nothing unpushed |
| Branch | `claude/confident-darwin-qfntw6` |
| Worktree | the session's own container (reported clean) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `web/src/live/courts.ts` `web/src/live/docks.ts` `web/src/live/trails.ts` `web/src/live/outdoors.ts` `web/src/engine/tiles.ts` `web/src/engine/props.ts` `web/src/live/world.ts` `web/src/main.ts` `web/src/ui/app.ts` `web/src/style.css` |
| Interfaces | `tiles.ts`: new `water()` and `moored()`; `world.ts`: a new kind of mark; `app.ts`: longer place cards and search entries; `props.ts`: boat height, in every city |
| Depends on | WS-GOLF, for the three files that conflict; a map release, for Skaha Lake's level |
| Against main | verified on GitHub: `eba64be`, 2 ahead, 0 behind |
| Tests | reported: types pass, `test_outdoors.py` 13 of 13, 310 passed and 2 skipped (Kelowna), 2 failed (Boston, on a machine that holds Kelowna's map). None yet for the new drawing code |
| Risks | lake level is not started. Trails, cards, search, winter, night and phones have not been looked at |
| Can resume | with limited coordination: its own files freely, but not `main.ts`, `style.css` or `app.ts` before GOLF is settled, nor Mission Recreation Park |
| Next action | look at trails, marks, cards and search on screen, fix what is wrong, and add client tests |

### WS-PANDOSY

| Field | Value |
|---|---|
| Task | Pandosy Village up close: building shapes, shopfronts, trees and streets |
| Kind | transition |
| Status | checkpointed, paused |
| Session | "Pandosy village details", `session_01VtiR9Q4KTqKzXcJDgEjpPY`. Verified session: idle |
| Branch | `claude/modest-ptolemy-5amail` |
| Worktree | the session's own container (not checked since the push; reported: two stashes, `3b2e61e` and `cdb6e06`, both also on `archive/recovered-work`) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/test_detail.py` `tools/bake/forms.py` `tools/bake/test_forms.py` `web/src/engine/buildings.ts` `cities/kelowna/areas.geojson` `cities/kelowna/bake.json` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/test_bake.py` `cities/kelowna/bake/roofs.py` |
| Interfaces | the `roofs` setting and `forms.py`, which KETTLE wants to use; `buildings.ts` runs in every city; downtown's streets and signals change at the next bake |
| Depends on | nothing |
| Against main | verified on GitHub: `ed83381`, one commit, 1 ahead, 0 behind; exactly the 11 files listed above |
| Tests | run on `ed83381`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: 73 bake tests, 310 passed and 2 skipped (Kelowna), types pass. No full bake or production build |
| Risks | `web/public/city` there is a mixture of maps and must not be packaged |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then the saved view, labels and credits |

### WS-NORTHEND

| Field | Value |
|---|---|
| Task | The North End and Knox Mountain: landmarks and close detail |
| Kind | transition |
| Status | checkpointed, paused |
| Session | "North end and Knox mountain development", `session_01VtiR9QKajLqiqJSjkiikDn`. Verified session: idle |
| Branch | `claude/magical-brahmagupta-rc30dv` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/codec.py` `tools/bake/finer.py` `tools/bake/test_finer.py` `web/src/engine/env.ts` `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/finer.ts` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/ground.py` `cities/kelowna/bake/cover.py` `cities/kelowna/bake/crowns.py` |
| Interfaces | no new numbers; the `ground` (heights, not cover), `cover` and `crowns` bake hooks; `height()` in the bake and the page; `fine` in `meta.json`; new `fine_*.bin` and `cover_*.bin` files |
| Depends on | nothing |
| Against main | verified on GitHub: `14072cf`, one commit, 1 ahead, 0 behind; exactly the 12 files listed above |
| Tests | run on `14072cf`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: types pass, 310 passed and 2 skipped (Kelowna), 70 bake tests, 2 failed (Boston, the same two on a clean main). The new shader has never been run |
| Risks | The canopy data is CC BY 4.0 and needs its credit before release |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then look at the second test bake |

### WS-MISSION

| Field | Value |
|---|---|
| Task | Mission Creek, the H2O Centre's park, the Regional Park and Scenic Canyon |
| Kind | transition |
| Status | checkpointed, paused |
| Session | "Mission Creek and H20 area", `session_01VtiR9RX83C1BAVAEvu38rB`. Verified session: idle |
| Branch | `claude/awesome-curie-qynmlx` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/osm_extract.py` `tools/bake/overture_layers.py` `web/src/engine/ground.ts` `web/src/engine/props.ts` `web/src/engine/water.ts` `cities/kelowna/bake.json` `cities/kelowna/detail.geojson` `cities/kelowna/bake/buildings.py` `cities/kelowna/bake/forest.py` `cities/kelowna/bake/lamps.py` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/ground.py` |
| Interfaces | ground types 48 to 50 and props 9 to 17, which clash with GOLF's and MIDTOWN's; the `GROUND` and `STANDS` hooks; another field in stream records; the water and prop shaders, in every city |
| Depends on | WS-GOLF, for the ground type numbers; WS-COURTS, for the sports fields |
| Against main | verified on GitHub: `b8a5f69`, one commit, 1 ahead, 0 behind; exactly the 14 files listed above |
| Tests | run on `b8a5f69`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. The numbers test fails, as it should: 48 to 50 and 9 to 17 are not agreed. No bake or build. The session's report: `test_detail.py` 10 of 10 and types pass, both before the last edits. `npm test` and builds not run |
| Risks | Known fault: the ground hides parts of the infields and some paths. The two map files it replaced need no saving: see "Still to be cleared up" |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then agree the ground type numbers |

### WS-MIDTOWN

| Field | Value |
|---|---|
| Task | Midtown, Harvey Avenue and Highway 97, the malls and Benvoulin |
| Kind | transition |
| Status | checkpointed, paused |
| Session | "Midtown build" (was "Living Okanagan governance checkpoint"), `session_01VtiR9T6vKYGZ4igb6RHRaY`. Verified session: idle |
| Branch | `claude/sweet-feynman-xvfl5h` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/solids.py` `web/src/engine/buildings.ts` `web/src/engine/ground.ts` `web/src/engine/props.ts` `cities/kelowna/bake.json` `cities/kelowna/bake/landmarks.py` `cities/kelowna/bake/ground.py` `cities/kelowna/bake/kit.py` `cities/kelowna/bake/midtown.py` |
| Interfaces | the `mast` prop (9, which MISSION also uses) and `store` material (19), which must match between bake and page; `corridors`, `hov` and an area for `lanes` in `bake.json`; the `ground.py` hook; new kerbs and store fronts in every city that uses `detail` |
| Depends on | nothing |
| Against main | verified on GitHub: `095e975`, one commit, 1 ahead, 0 behind; exactly the 11 files listed above |
| Tests | run on `095e975`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. The numbers test fails, as it should: prop 9 is not agreed. No bake or build. The session's report: types pass, 310 passed and 2 skipped (Kelowna), bake tests pass. None for the new code; no production build |
| Risks | The three landmark models have never been seen on the map. Its detail area reaches into MISSION's |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then bake the area again and look at the models |

### WS-BEACHES

| Field | Value |
|---|---|
| Task | Kelowna's beaches: shapes, washrooms, parks, small beaches and boat launches |
| Kind | transition |
| Status | checkpointed, paused; about a third done |
| Session | "Beaches build" (was "Living Okanagan governance transition checkpoint"), `session_01VtiR9P4Y66v3XbyYfC1pzF`. Verified session: idle, nothing unpushed |
| Branch | `claude/practical-allen-jpphmr` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/beach.py` `tools/bake/overture_layers.py` `web/src/engine/env.ts` `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/shallows.ts` `cities/kelowna/bake.json` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/waterfront.py` |
| Interfaces | no new ground types, but type 7 (beach) gets a second value; replaces `height()`; how the lake's edge is drawn, at one fixed level; a rewritten ground-drawing step in `bake.py`, for every city |
| Depends on | WS-COURTS, for docks and launches and for a level for each lake |
| Against main | verified on GitHub: `b88eac2`, one commit, 1 ahead, 0 behind; exactly the 10 files listed above |
| Tests | run on `b88eac2`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: types pass, 310 passed and 2 skipped, 64 bake tests. None for the new code |
| Risks | Known faults: a strip of water without shallows, trees in the lake, an olive lawn at Gyro |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then settle docks and launches with COURTS and fix the three faults |

### WS-KETTLE

| Field | Value |
|---|---|
| Task | Kettle Valley up close: landmarks, buildings, streets and paths |
| Kind | transition |
| Status | checkpointed, paused |
| Session | "Governance transition checkpoint" (was "Kettle Valley build"), `session_01VtiR9Pi9Wix85FfgjprS11`. Verified session: idle |
| Branch | `claude/dreamy-gates-wgleo5` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `cities/kelowna/bake.json` `cities/kelowna/bake/landmarks.py` `cities/kelowna/bake/trees.py` `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/more.py` |
| Interfaces | how `bake.py` finds the height of the ground and drapes things on it, for every city; `tiles.ts` and `shapes.py` do not match it yet |
| Depends on | WS-PANDOSY, for `forms.py` and `roofs.py`: real roof shapes wait for them, the rest does not |
| Against main | verified on GitHub: `146ac49`, one commit, 1 ahead, 0 behind; exactly the 6 files listed above |
| Tests | run on `146ac49`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: a bake of its own tiles runs. No test suite, type check or full bake |
| Risks | **The last change to `bake.py`, to `height()` and `drape()`, is half finished and cuts the ground through some streets: it must not be merged as it is**. The rest does not need it |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then finish or remove the ground-drawing change |

### WS-GOVERNANCE

| Field | Value |
|---|---|
| Task | This register, the protocol and the hooks |
| Kind | new |
| Status | ready for validation |
| Session | "Living Okanagan workstream checkpoints and branch status", `session_01VtiR9RfxMdGM7FsrU5SxHU` |
| Branch | `chore/worktree-governance` |
| Worktree | `/home/user/living-okanagan-governance`, in that session's container |
| Owner | that session |
| Owns | `CLAUDE.md` `.claude/` `docs/WORKTREE-PROTOCOL.md` `docs/SHARED-NUMBERS.md` `docs/INTEGRATION.md` `tests/worktree-hooks.test.ts` `tests/shared-numbers.test.ts` |
| Agreed shared files | none |
| Modifies | `docs/WORKTREE-REGISTER.md` `CONTRIBUTING.md` `docs/KELOWNA.md` |
| Interfaces | the layout of this file, which the hooks read |
| Tests | types; tests and builds for Boston, Kelowna and Seattle; the bake's own tests; a full Kelowna bake, not looked at on screen: all pass (24 December 2026). The hooks ran in one live Claude Code session on this branch (24 December): the start report appeared, a build was stopped, a checkpoint dry run passed. Pushing to main, an unregistered branch and a real checkpoint commit were tried only by calling the hook |
| Depends on | nothing |
| Next action | the user reviews the pull request |

### WS-RAILTRAIL

| Field | Value |
|---|---|
| Task | The Okanagan Rail Trail. Its tour, labels, cards and saved view are on main (pull request 16). Now: the piece that is not open shown as such on the trail's own line, the canal at Oyama in the baked map, the documents, and a picture |
| Status | ready for validation |
| Branch | `claude/nice-newton-yh9198` |
| Owner | the session "Rail trail living Okanagan build" |
| Owns | none |
| Interfaces | new, optional: `shut` under `trails` in a city's `outdoors.json` (the two ends of a piece that is not open), which `tools/bake/outdoors.py` writes as `x` on a trail and `web/src/live/trails.ts` draws. No numbers |
| Kind | new |
| Session | "Rail trail living Okanagan build", `session_01VtiR9QwxFUXYxbPcGDUsQT` |
| Worktree | the session's own container |
| Agreed shared files | the files under "Modifies", for this work only (the user's request of 25 December 2026). WS-NORTHEND changes `tools/bake/outdoors.py`, its test, `cities/kelowna/outdoors.json` and `cities/kelowna/static/city/outdoors.json` too, for the ball diamonds: other lines of them. WS-RELEASE changes other lines of `test_kettle.py` |
| Modifies | `web/src/live/trails.ts` `web/src/live/outdoors.ts` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `tests/outdoors.test.ts` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/city.json` `cities/kelowna/bake/more.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/static/city/tours/tours.json` `cities/kelowna/tests/railtrail.test.ts` `README.md` `docs/KELOWNA.md` `docs/NEW_CITY.md` `docs/media/` |
| Depends on | a map release, for the canal only |
| Tests | 25 December 2026, with main merged at `838fc81`: types; Kelowna 494 passed, 2 skipped; Boston 442 passed, 6 skipped; Seattle 431 passed, 5 skipped; all three builds; `test_outdoors.py` and `test_kettle.py`. The canal in a bake of nine tiles round Oyama, on this branch's ground: not with the surveyed ground of WS-RELEASE, and not in a full bake. Looked at with a software renderer: the closed piece by day, by night, in snow and at a phone's size, and the canal from four sides |
| Next action | the user decides on the draft pull request. The page needs no new map. The canal's water comes with the first map baked after this is on main: tell WS-RELEASE |

### WS-PRODUCT

| Field | Value |
|---|---|
| Task | The product vision, the backlog MAP-001 to MAP-057, its dependencies and the work queue |
| Status | ready for validation |
| Branch | `claude/relaxed-hamilton-hvi5bc` |
| Owner | the session "Living Okanagan product backlog formalisation" |
| Owns | none |
| Interfaces | the layout of `docs/PRODUCT-BACKLOG.md`, `docs/PRODUCT-DEPENDENCIES.md` and `docs/WORK-QUEUE.md`, which their test reads; the IDs in them, which are permanent |
| Kind | new |
| Session | "Living Okanagan product backlog formalisation", `session_01VtiR9SxmBNWEjm41vX1ACY` |
| Worktree | the session's own container |
| Agreed shared files | `docs/WORKTREE-REGISTER.md` `docs/SHARED-NUMBERS.md` `docs/INTEGRATION.md` (WS-GOVERNANCE, asked for by the user on 25 December 2026: the corrections of that day on `chore/worktree-governance`, and the leftovers of this register afterwards) |
| Modifies | `docs/PRODUCT-VISION.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/WORK-QUEUE.md` `tests/product-backlog.test.ts` `.github/ISSUE_TEMPLATE/config.yml` `.github/ISSUE_TEMPLATE/bug.yml` |
| Depends on | WS-GOVERNANCE, for the rules it refers to; WS-SKILL, for its part in it |
| Tests | in the handover of its branch |
| Next action | the user picks what is authorised first |

### WS-SKILL

| Field | Value |
|---|---|
| Task | The skill `/living-ok-build`: one feature from request to pushed branch, within these rules |
| Status | ready for validation |
| Branch | `claude/hopeful-planck-x7n0hj` |
| Owner | the session "Living-ok-build project skill" |
| Owns | none |
| Interfaces | reads the layout of this register, the headings of the documents its test names, and `docs/WORK-QUEUE.md` |
| Kind | new |
| Session | "Living-ok-build project skill", `session_01VtiR9SbCeViazZrh4ir2rZ`. The changes of 25 December 2026 (the work queue, the hold on WS-MISSION's numbers lifted, this entry) were made for the user by the session of WS-PRODUCT |
| Worktree | the session's own container |
| Agreed shared files | `.claude/skills/living-ok-build/` (WS-GOVERNANCE, the user's yes to these changes on 25 December 2026) |
| Modifies | `.claude/skills/living-ok-build/` `tests/living-ok-build-skill.test.ts` |
| Depends on | WS-PRODUCT, for the work queue it reads |
| Tests | in the handover of its branch |
| Next action | the first live trial, with Q001 |

### WS-RELEASE

| Field | Value |
|---|---|
| Task | Join finished branches on one branch, and build and publish the map. First round, complete: Beaches (`ad89b25`), Gyro Beach (`3332b34`) and Rutland (`c38f5e0`), live since 25 December 2026 (pull request 8, map `35b1cece0c`). Second round: North End's surveyed ground (`148bcb1`), which the user agreed to on 25 December 2026 |
| Status | ready for validation; the map is on `tiles`, and the pull request is a draft for the user to merge |
| Branch | `claude/next-release` |
| Owner | the session "Midtown build" |
| Owns | none |
| Interfaces | in `bake.py`: `LAID`, the grass and sand that stay last in `AREAS`, the hook `lots.py` (`LOTS(geo, roads, known)`), and trees of `crowns.py` moved behind the kerb. In `outdoors.json`: `vague` (words of towns that are none) and `drawn` (what of a model is a reading). `SANDS` in `waterfront.py`, `beaches` in `bake.json` and `meta.json`. `cities/kelowna/tiles.env` names the new map. Second round: `settle()` in `bake.py` lays streets on a beach's finer squares as a ground of their own; `lay.Ground` takes `but`; `beach_heights` in `bake.json`: `survey`, by the user's choice (unset means `contours`); a model with `land=True` is given the ground under it |
| Kind | new |
| Session | "Midtown build", `session_01VtiR9T6vKYGZ4igb6RHRaY` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. On 25 December 2026 the user agreed to the merge of the three branches, to the two fixes and to merging main |
| Modifies | `cities/kelowna/bake.json` `cities/kelowna/bake/beachside.py` `cities/kelowna/bake/gyro.py` `cities/kelowna/bake/heights.py` `cities/kelowna/bake/landmarks.py` `cities/kelowna/bake/lots.py` `cities/kelowna/bake/mission.py` `cities/kelowna/bake/more.py` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/roofs.py` `cities/kelowna/bake/rutland.py` `cities/kelowna/bake/terrain.py` `cities/kelowna/bake/test_bake.py` `cities/kelowna/bake/test_gyro.py` `cities/kelowna/bake/test_kettle.py` `cities/kelowna/bake/test_roofs.py` `cities/kelowna/bake/test_rutland.py` `cities/kelowna/bake/test_terrain.py` `cities/kelowna/bake/test_waterfront.py` `cities/kelowna/bake/waterfront.py` `cities/kelowna/city.json` `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `cities/kelowna/tiles.env` `tests/outdoors.test.ts` `tools/bake/bake.py` `tools/bake/beach.py` `tools/bake/detail.py` `tools/bake/lay.py` `tools/bake/outdoors.py` `tools/bake/overture_layers.py` `tools/bake/test_beach.py` `tools/bake/test_detail.py` `tools/bake/test_finer.py` `tools/bake/test_lay.py` `tools/bake/test_outdoors.py` `web/src/engine/env.ts` `web/src/engine/ground.ts` `web/src/engine/shallows.ts` `web/src/engine/tiles.ts` `web/src/live/outdoors.ts` |
| Against main | the first round is all on main. The second: the merge of `148bcb1` (`951cfee`), `df2d226`, `be53bc2`, the merge of main (`08cadcd`) and the release commit. Nothing behind |
| Depends on | nothing. The user chose the survey for the beaches and said yes to this release on 25 December 2026 |
| Tests | with main in (`08cadcd`): types; Kelowna 492 passed, 2 skipped; Boston 441, Seattle 430, Toronto 445 passed; the bake's own tests. On `be53bc2`: page builds of Kelowna and Boston. Two full bakes of the released code gave the same map (`0f9517d669`, 93.5 MB packed, 84.6 before); the second bears another version, `9c6c84167c`, because the workers finish in another order: the tile list and 36 far tiles hold the same things in another order. Streets more than 6 cm under the drawn ground: 29.0 % before, 2.3 % now. A simulated phone, slowed six times: as fast as before; not tried on a real one |
| Next action | the user merges the draft by hand; then see that the live site has the map. After it, before more neighbourhoods: the packed map nears the 100 MB that GitHub takes (gzip would make it 79 MB) |

### WS-AUTOMERGE

| Field | Value |
|---|---|
| Task | An agent on GitHub that merges pull requests to `main` once their checks pass |
| Status | ready for validation |
| Branch | `claude/magical-pasteur-4k20yh` |
| Owner | the session `session_01VtiR9SpSNbtm77HA5rQQNE` |
| Owns | none |
| Interfaces | how work reaches `main`: a pull request that is ready and passes `check` is merged without a further yes, except those the agent holds for the user |
| Kind | new |
| Session | `session_01VtiR9SpSNbtm77HA5rQQNE` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` (WS-GOVERNANCE, the user's yes on 25 December 2026 to bringing the merge rule into line, there and under the roles above) |
| Modifies | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.github/auto-merge.mjs` `.github/workflows/auto-merge.yml` `.github/workflows/check.yml` `tests/auto-merge.test.ts` `CONTRIBUTING.md` |
| Depends on | nothing |
| Tests | types; its own 16 tests; all tests for Kelowna and Boston. On GitHub it has run after `check` and found nothing to merge. It has merged nothing yet. Marking a draft ready did not start it (pull request 19): GitHub blocks `pull_request_target`, which it no longer uses |
| Next action | the user merges the correction by hand, then watches the first merge it makes reach Render |

### WS-COVERAGE

| Field | Value |
|---|---|
| Task | Q001 (MAP-010, issue 9): grade what the released map shows in each of the 111 areas and the land between them, with a script that can be run again, and rank the gaps |
| Status | complete: on main, and the user has read the report |
| Branch | `claude/coverage-audit` |
| Owner | the session started with `/living-ok-build Q001` |
| Owns | none |
| Interfaces | none: it only reads the baked map, `areas.geojson`, `bake.json`, `city.json` and the registry |
| Kind | new |
| Session | `session_01VtiR9QUXkPvzHY9bPth6QQ` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `docs/COVERAGE-AUDIT.md` `cities/kelowna/audit/` `docs/WORK-QUEUE.md` (its own row and section, and the two lines around the table that said Q001 was not authorised, which the user asked for) `docs/WORKTREE-REGISTER.md` (this entry) |
| Against main | `6168a3d` merged in, as the user asked; 0 behind |
| Depends on | nothing. Measures `living-kelowna-city-35b1cece0c.tar` |
| Tests | types; all tests for Kelowna; the page build for Kelowna; its own 11 tests; measured twice with the same result. Ten areas looked at on screen, by night and by day |
| Next action | nothing |

### WS-HEIGHTS

| Field | Value |
|---|---|
| Task | Kelowna's buildings at their surveyed heights, from the City's 2021 building survey, outside the neighbourhoods that have them already |
| Status | ready for validation: the map is on `tiles`, and the user merges the pull request by hand |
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

### WS-GEOGRAPHY

| Field | Value |
|---|---|
| Task | The geographic programme: the map's 111 areas in regional programmes, one way to assess them, a register of opportunities for each region, and their place in the backlog and the queue. Planning only. Also Q009, the list of Penticton's landmarks: a document, on this branch because its queue row is here |
| Status | active |
| Branch | `claude/geographic-programme` |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | the table of areas in `docs/GEOGRAPHIC-PROGRAMME.md` and the register in `docs/GEOGRAPHIC-OPPORTUNITIES.md`, which their test reads. What the audit (Q001) is expected to deliver |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. WS-COVERAGE is doing Q001: its state and authorisation in the queue are left as they are |
| Modifies | `docs/PRODUCT-VISION.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/WORK-QUEUE.md` `docs/WORKTREE-REGISTER.md` (this entry) `docs/GEOGRAPHIC-PROGRAMME.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/regions/` `docs/PENTICTON-LANDMARKS.md` `cities/kelowna/tests/geographic-programme.test.ts` |
| Against main | `62fd9d7` is merged in, with the audit, the map on surveyed ground, the Rail Trail and Kelowna's surveyed heights; 0 behind |
| Risks | the summed grades are the audit's, of `living-kelowna-city-35b1cece0c.tar`. The map has changed since: `0f9517d669` has surveyed ground in part of Kelowna, so REG-03 is graded too low for its ground. The outcome of Q001 in the queue was refined at the user's request while WS-COVERAGE was at work on it: the wider report is not part of what the user authorised there until they say so in that session. The user accepted its report on 25 December 2026. Q001 is complete |
| Depends on | nothing |
| Tests | passed on 25 December 2026: types; Kelowna 501 (4 skipped); Boston 441 (6 skipped); production build. The new test was seen to fail on six deliberate mistakes. All of it was run again after `2855900` was merged in: Kelowna 505, Boston 444. Nothing was looked at in the browser: nothing drawn has changed |
| Can resume | yes |
| Next action | pull request 24, which the user said on 25 December 2026 may go to main. The cards of Penticton (Q010) are WS-PENTICTON's. The user asks the First Nations themselves (PD-13) |

### WS-PENTICTON

| Field | Value |
|---|---|
| Task | Q010 (MAP-011, MAP-022): the ten landmarks of Penticton that the user agreed to, each with its card, and three views. No models |
| Status | ready for validation |
| Branch | `claude/penticton-cards`, made from `claude/geographic-programme`, whose documents it needs |
| Owner | the session "Geographic programme framework for Living Okanagan" |
| Owns | none |
| Interfaces | none: more entries in lists that exist |
| Kind | new |
| Session | "Geographic programme framework for Living Okanagan", `session_01VtiR9P6qk44DAGujBKXjsw` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another. No open branch has changed `city.json` on 25 December 2026 |
| Modifies | `cities/kelowna/city.json` `cities/kelowna/tests/penticton.test.ts` `docs/PENTICTON-LANDMARKS.md` `docs/WORK-QUEUE.md` (Q010) `docs/regions/penticton.md` `docs/WORKTREE-REGISTER.md` (this entry) |
| Depends on | WS-GEOGRAPHY, pull request 24. No map release |
| Tests | types; Kelowna and Boston; page build of Kelowna; its own 4 tests. Looked at on a simulated browser at the lowest quality: the three views by day, at night and at a phone's size, the ten marks close up by day, all ten cards opened. Not on a real phone, and not in summer |
| Next action | the user said on 25 December 2026 that they go to main, after pull request 24. Then: see the ten cards on the live site. The models of the sign, the ship and the Peach have no yes |

### WS-NAMES

| Field | Value |
|---|---|
| Task | One form for session names, and no session renames another: rules in the skill `/living-ok-build` |
| Status | ready for validation |
| Branch | `claude/session-names` |
| Owner | the session `session_01VtiR9NZNeL2NSgUn7snbKK` |
| Owns | none |
| Interfaces | the Session row of this register now also gives the session's name in the form the skill sets |
| Kind | new |
| Session | "LO · NAMES · Session naming rules", `session_01VtiR9NZNeL2NSgUn7snbKK` |
| Worktree | the session's own container |
| Agreed shared files | `.claude/skills/living-ok-build/` (WS-GOVERNANCE, asked for by the user on 25 December 2026) |
| Modifies | `.claude/skills/living-ok-build/SKILL.md` `tests/living-ok-build-skill.test.ts` `docs/WORKTREE-REGISTER.md` (this entry) |
| Depends on | nothing |
| Tests | types; all tests and the page build for Kelowna, Boston and Seattle, with main merged in; this session named itself in the new form. No live trial of the skill with these rules |
| Next action | the user decides on a pull request to main |

## Finished before the register

Their commits are all on main, and the session service says they hold nothing unpushed. Nothing here is a reason to delete a branch: that is the user's choice.

| Branch | Session | Behind main |
|---|---|---|
| `claude/adoring-newton-c7prjg` | "Kelowna landmarks and downtown details", `session_01VtiR9PEi1bvMM8nNVy1rQR` | 0 |
| `claude/serene-dirac-9kbtfc` | "IoT capabilities expansion", `session_01VtiR9NYXJVm7Q2pnuQysYP` | 4 |
| `claude/keen-cray-ei463p` | "Colonial living world expansion to Okanagan", `session_01VtiR9SNknK6Ea4UoRDPzab` | 9 |
| `claude/affectionate-sagan-6x6yd4` | "Kelowna living world map", `session_01VtiR9QEgoYvNZAyog2dgMg` | 19 |
| `kelowna` | unknown | 23 |

## Template

Copy this to the end of "Workstreams" on your own branch. The first six rows are required, and the hooks block commits, builds and bakes
until they are filled in. "Interfaces: none" is an answer. "Unknown" is not, for new work.

```
### WS-NAME

| Field | Value |
|---|---|
| Task | what was asked for |
| Status | active |
| Branch | `your/branch` |
| Owner | the session or person doing it |
| Owns | `folder/` `one/file.ts` (agreed with the user, and owned by nobody else) |
| Interfaces | settings, file formats, numbers or functions that others use and this changes |
| Kind | new |
| Session | its title and ID |
| Worktree | its path, or "the session's own container" |
| Agreed shared files | `file/owned/by/another.ts` (WS-OTHER, agreed by the user on a date) |
| Modifies | `file.ts` for each shared file changed or about to be |
| Depends on | other workstreams, or a map release |
| Tests | what was run, and what came out |
| Next action | one step |
```

Status is one of: active, interrupted, checkpointed, blocked, ready for validation, complete, unknown. A workstream that is complete, merged or
abandoned no longer holds its files.
