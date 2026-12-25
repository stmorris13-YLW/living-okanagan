# Bringing the eight workstreams together

**A proposal of 24 December 2026, partly overtaken by events.** What has happened since is in the next section. The rest is kept as it was written, and is not approved: nobody merges, renumbers, or edits a feature file because of what stands here.
Who is working on what is in [workstreams/](workstreams), and the roles in [WORKTREE-REGISTER.md](WORKTREE-REGISTER.md); numbers are in [SHARED-NUMBERS.md](SHARED-NUMBERS.md).

Read from the eight branches on GitHub, 24 December, 13:30 UTC. What is only planned, or was seen on a screen, is as their sessions told it.

## What has happened since

On 25 December 2026 the user merged pull request 3. It gathered WS-GOLF, WS-COURTS, WS-NORTHEND, WS-MISSION, WS-MIDTOWN and WS-KETTLE on one integration branch, `claude/next-release`, and brought them to `main` together with their map. The merge commits there say what was settled by hand.

| Question below | Where it stands |
|---|---|
| 1. The height of the ground | partly settled. WS-NORTHEND's finer ground is on main; WS-KETTLE's two unfinished hunks were left out. **Open**: WS-BEACHES's shore, which replaces `height()`, and one agreed function |
| 2. Three files called `ground.py` | settled. `ground.py` has WS-MISSION's `GROUND` and WS-MIDTOWN's `UNDER`; WS-NORTHEND's heights are `heights.py`; WS-KETTLE's stay in `terrain.py` |
| 3. Numbers | settled, in another order than proposed: see [SHARED-NUMBERS.md](SHARED-NUMBERS.md) |
| 4. Cards for places | settled. One shared card, `web/src/ui/place.ts` |
| 5. Sports fields in Mission Recreation Park | settled. The page draws the games there; `live_games` in `bake.json` keeps them out of the tiles |
| 6. Water, docks and launches | **open** for WS-BEACHES. WS-COURTS's docks are on main |
| 7. Streets, shops and buildings up close | settled for what is on main: WS-PANDOSY first (pull request 2), then the six. The fault with the ends of streets at junctions is gone (read in `bake.py`, 25 December) |
| 8. Smaller ones | one `hook()` is on main. **Open**: those that name WS-BEACHES |

Not yet on main: newer work of WS-PANDOSY and WS-NORTHEND, all of WS-BEACHES, and `claude/rutland`. Who has what is in the [register](WORKTREE-REGISTER.md#where-things-stand).

## Trial merges

Of 24 December, before that release.

Each pair of pushed branches, merged without touching either. The number is how many places conflict.

| | GOLF | COURTS | PANDOSY | NORTHEND | MISSION | MIDTOWN |
|---|---|---|---|---|---|---|
| **COURTS** | `app.ts` 2, `main.ts` 2, `style.css` 1 | | | | | |
| **PANDOSY** | `bake.py` 1 | clean | | | | |
| **NORTHEND** | `bake.py` 2, `codec.py` 1, `ground.ts` 1, `tiles.ts` 1 | clean | `bake.py` 2, `opendata.py` 2 | | | |
| **MISSION** | `bake.py` 2, `ground.ts` 3 | `props.ts` 1 | `bake.py` 3, `bake.json` 1 | `bake.py` 1, `ground.py` 1 | | |
| **MIDTOWN** | clean | clean | `bake.py` 7, `detail.py` 1, `bake.json` 1 | `bake.py` 1, `ground.py` 1 | `bake.py` 5, `ground.py` 2, `props.ts` 2, `detail.py` 1, `bake.json` 1 | |
| **BEACHES** | `bake.py` 4, `ground.ts` 1, `tiles.ts` 1 | clean | `bake.py` 3, `opendata.py` 1, `bake.json` 1 | `bake.py` 7, `opendata.py` 2, `tiles.ts` 1, `env.ts` 1 | `bake.py` 2, `ground.ts` 1, `overture_layers.py` 1, `bake.json` 1 | `bake.py` 1, `bake.json` 1 |
| **KETTLE** | clean | clean | `bake.py` 1, `bake.json` 1 | `bake.py` 1 | `bake.py` 1, `bake.json` 1 | `landmarks.py` 3, `bake.py` 1, `bake.json` 1 |

KETTLE and BEACHES conflict too: `bake.py` 2, `bake.json` 1. This branch, `chore/worktree-governance`, merges cleanly with all eight. **Clean is not the same as right**: the clashes below marked semantic are not in this table.

## Where they meet

*Textual*: git reports a conflict, or would. *Behavioural*: it merges, and then does something else. *Semantic*: both sides are right by themselves and mean different things.

### 1. The height of the ground

| | |
|---|---|
| Where | `height()` and `drape()` in `tools/bake/bake.py`; `height()` in `web/src/engine/tiles.ts`; `tools/bake/shapes.py` |
| Changes | WS-KETTLE: corrects the 10 m ground from a survey, and makes each cell two flat triangles instead of a curved surface. WS-NORTHEND: asks finer patches first, in the bake and in the page. WS-BEACHES: renames `height()` to `coarse()` and puts its shore in its place; draws whole squares of `drape()` in one batch. WS-MISSION: drapes patches along creeks |
| Kind | textual, behavioural and **semantic**: three replacements for one function. The last one merged wins, without an error |
| Unfinished | WS-KETTLE's `height()` and `drape()` (at old lines 84 and 252) cut wedges out of streets near Quilchena Park. The page and `shapes.py` still use the old formula. It says that the rest of its work does not need them |
| Waiting on it | WS-KETTLE, WS-NORTHEND, WS-BEACHES, WS-MISSION. In the end everyone, since everything stands on the ground, in every city |
| To agree | one function, a base with corrections laid over it in a stated order; what happens where two overlap; the same formula in bake, page and `shapes.py` |
| Safest | WS-KETTLE's two hunks stay out of any merge. The shared function is designed once, on `main`, giving exactly today's heights when there are no corrections. Then each adds a correction, not a replacement |

### 2. Three files called `ground.py`

| | |
|---|---|
| Where | `cities/kelowna/bake/ground.py` (not on main), and three calls in `bake.py` |
| Changes | WS-MIDTOWN: `GROUND(geo, box)` gives (outline, cover), and fills only land the map leaves bare. WS-MISSION: `GROUND(geo, box)` gives (outline, class), and lays them over the map's areas. WS-NORTHEND: `GROUND(geo)` gives (tiles, **heights**): another thing entirely, which its `cover.py` and `crowns.py` import by name. WS-KETTLE has a fourth `GROUND`, of heights, in `terrain.py` |
| Kind | textual (each adds the file) and semantic |
| Waiting on it | WS-MIDTOWN, WS-MISSION, WS-NORTHEND |
| To agree | what the name means; whether a cover fills gaps or lies on top |
| Safest | `ground.py` is cover, for WS-MIDTOWN and WS-MISSION, who already agree on the call and nearly on the answer: one file, each record saying whether it fills or covers. Heights go to a hook of another name, with WS-KETTLE's, as part of 1 |

### 3. Numbers

| | |
|---|---|
| Where | `MAT` and `PAL`; `PROP` and `KINDS` |
| Changes | ground types: WS-GOLF 48 to 52, WS-MISSION 48 to 50. Props: WS-MIDTOWN 9, WS-MISSION 9 to 17, and both have a `mast` |
| Kind | textual in the lists, **semantic** in the shaders, which hold bare numbers git cannot relate to the lists |
| Waiting on it | WS-GOLF, WS-MISSION, WS-MIDTOWN |
| To agree | the tables in [SHARED-NUMBERS.md](SHARED-NUMBERS.md) |
| Safest | approve the tables, then put every agreed name on `main` in one change, before any of the three |

### 4. Cards for places

| | |
|---|---|
| Where | `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/style.css` (a trial merge conflicts in all three); `web/src/live/world.ts` (merges cleanly) |
| Changes | WS-GOLF: a place has `card(): Card`, asked again while it is open, with buttons, and search words in `also`. WS-COURTS: a place has `card(): PlaceCard`, a finished selection with a mark, a source and a web page |
| Kind | textual and **semantic**: the same field with two meanings. Keeping both sides of the conflict would not compile, or would show empty cards |
| Waiting on it | WS-GOLF, WS-COURTS, and anyone who adds cards later: WS-BEACHES and WS-PANDOSY plan to |
| To agree | one card that has both: asked again, buttons, source, page, mark |
| Safest | the user picks who writes the shared card. Neither branch needs the other for anything else |

### 5. Sports fields in Mission Recreation Park

| | |
|---|---|
| Where | WS-COURTS: `static/city/outdoors.json`, drawn by the page in `courts.ts`. WS-MISSION: `detail.py` and `bake.py`, baked into tiles |
| Changes | **the same 13 fields twice**: all of WS-COURTS's there, 6 ball diamonds and 7 soccer fields, lie inside the outlines WS-MISSION gives. WS-MISSION also has the artificial turf, Field 15 |
| Kind | semantic: nothing conflicts, and lines, goals and fences are drawn over each other |
| Waiting on it | WS-MISSION, WS-COURTS |
| To agree | who draws lines and goals, and who the ground, floodlights, stands and dugouts |
| Safest | WS-COURTS leaves out the fields inside an area drawn in detail, by a list, or WS-MISSION leaves out lines and goals. Either is small. The user picks after seeing both |

### 6. Water, docks and launches

| | |
|---|---|
| Where | `docks.ts`, `tiles.ts` and `props.ts` (WS-COURTS); `beach.py`, `shallows.ts`, `ground.ts`, `bake.py` (WS-BEACHES); `water.ts`, `osm_extract.py`, `overture_layers.py` (WS-MISSION) |
| Changes | WS-COURTS draws docks and boats at the height of whichever lake they are on, and plans a level for each. WS-BEACHES uses one level, 342 m, and one live water height for the whole map; it lifts existing piers to at least 0.9 m above that. It has written no docks, launches or washrooms. WS-MISSION gives streams a width, a fifth field in the record |
| Kind | behavioural (piers move under docks drawn elsewhere) and semantic (one level or one for each lake) |
| Waiting on it | WS-COURTS, WS-BEACHES |
| To agree | docks, marinas and boats to WS-COURTS; beaches, washrooms and ramps to WS-BEACHES, as WS-COURTS proposed; and where a lake's level comes from |
| Safest | agree that split. One function gives a lake's level, for both. Until then WS-BEACHES keeps to Okanagan Lake |

### 7. Streets, shops and buildings up close

| | |
|---|---|
| Where | `tools/bake/detail.py`; the detail part and `building_tile()` in `bake.py`; `web/src/engine/buildings.ts`; `landmarks.py`; `forms.py` and `kit.py` |
| Changes | WS-PANDOSY: junctions, signals, crossings, kerbs that mind trees, bike lanes, surveyed roofs. WS-MIDTOWN: highway kerbs, medians, store fronts, lamps. WS-MISSION: courts, fences, railings, paths. WS-MIDTOWN moves the helpers of `landmarks.py` to `kit.py`, while WS-KETTLE adds models that use them where they were |
| Kind | textual, and **behavioural**: WS-PANDOSY's changes alter downtown at the next bake |
| Note | **a fault on `main`**: `detail.junctions()` numbers the streets it was given, and `bake.py` reads those as numbers of all streets, so the ends of streets at junctions are worked out from the wrong ones. Run on 24 December 2026 with Kelowna's data: 108 junctions, and all 373 ends of streets at them name the wrong street. With WS-PANDOSY's fix, none does. The fix is not approved, and what it changes on screen has not been looked at |
| Waiting on it | WS-PANDOSY, WS-MIDTOWN, WS-MISSION; WS-KETTLE wants WS-PANDOSY's `forms.py` and `roofs.py` for its next step |
| To agree | whether the junction fix goes to `main` by itself, first; whether `forms.py` (surveyed roofs) and `kit.py` (parts for models by hand) overlap. From their descriptions they do different jobs |
| Safest | the fix by itself, looked at downtown before and after. `kit.py` before WS-KETTLE's models |

### 8. Smaller ones

| Where | Who | What | Kind | Safest |
|---|---|---|---|---|
| `hook()` in `bake.py` | KETTLE, NORTHEND, BEACHES | each moves the same function to the top | textual | move it once, on `main` |
| `shapes()` in `opendata.py` | PANDOSY, NORTHEND, MISSION, BEACHES | asks for each id once; `slack`; the box in the cache's name; `where`, `step` and more decimals | textual, and **semantic**: the cache is told apart by name and box only, so the same name with another `where` or `slack` gives the old answer | one function with all four, and everything it was asked in the cache's key |
| `bake.json` | PANDOSY, MISSION, MIDTOWN, BEACHES, KETTLE | all add lines at the same place, and names to `detail` | textual | keep every line. PANDOSY renames an area, so check that nothing uses the old name |
| areas in `detail` | MIDTOWN, MISSION | MIDTOWN's reaches into MISSION's | behavioural | draw the border between them |
| `osm_extract.py`, `overture_layers.py` | GOLF, MISSION, BEACHES | more kinds of area; a fifth stream field; a fourth area field | textual, perhaps behavioural | check every reader of the records |
| `ground.ts`, line for sand | GOLF, BEACHES | both rewrite it | textual | BEACHES's, with GOLF's grain where beaches are off |
| `ground.ts`, other lines | GOLF, NORTHEND, MIDTOWN, MISSION | open country, lane widths, new surfaces, close together | textual | by hand, one at a time, with pictures |
| `props.ts`, boat height | COURTS, MISSION | the same long line | textual | both changes |
| `env.ts` | NORTHEND, BEACHES | uniforms beside each other | textual | keep both |
| `codec.py`, `meta.json` | GOLF, NORTHEND, BEACHES | extra files and flags | textual | keep all |
| 1 m survey | PANDOSY, KETTLE | each reads the same survey for itself | repeated work | one reader, later |
| `city.json` | GOLF | reformatted: 338 changed lines | textual, for everyone after | put the formatting back first |

## Who decides what

Proposed. **The user would be integration owner and map-release owner to begin with.** There is no technical reason against it: they already approve every merge on GitHub, and
the hooks stop every session from doing either while the roles are not given to one. A session does the work and asks; the user says yes.

| Question | Answer |
|---|---|
| Shared infrastructure | each shared interface has one **steward**, a workstream that writes the shared version and answers for it. It does not own the file: others still change their parts |
| Integration decisions | the user, for each pull request |
| Map releases and `tiles.env` | the user approves each. One session is named for that release only, to bake, package and check |
| Declaring ownership | `Owns` in the workstream's own register entry, after the user agrees. Changing a file is no claim |
| Changing it | both entries, on the user's word, with the date |
| Asking for a change in a shared file | a line in one's own entry: what, why, who it touches. Those named answer in theirs. No answer is not a yes |
| When two meanings clash | whoever finds it writes it here, with both meanings. Neither side renumbers or rewrites. The user picks, with a proposal in front of them |
| Resuming after a checkpoint | fetch, read this and the register, check that the branch is as it was left, bring one's entry up to date, and take only work that no open question above touches |

**Merging, one branch at a time:** main merged into the branch, with the user's yes → checks → pull request → the user reads it → merge → the next branch merges main.

**Validation before each merge:** types; tests and builds for Kelowna, Boston and Seattle; the bake's own tests; for changes in the bake, a bake of a few tiles and pictures of them,
downtown among them, by day and night, summer and winter, and on a phone.

**Going back:** a revert commit of the merge, by pull request. Never rewritten history. For the map, `tiles.env` goes back to the file before it, which is still on `tiles`, because nothing there is ever
deleted. Page and map go back together where a change needs both.

**GitHub's part**, which only the user can switch on: protection of `main` (pull request required, no force pushes, no deletion) and `tiles` (no force pushes, no deletion), and the repository's
own checks. Neither branch is protected (looked up on 25 December 2026). `.github/workflows/check.yml` runs since 24 December, 18:22 UTC: four times, on pull requests 2 and 3 and on `main` after each, and passed each time.

## An order

By what depends on what, not by who is furthest. Within a step the order does not matter.

| Step | What | Needs |
|---|---|---|
| 0 | Every workstream saved on GitHub and checked | done, 24 December |
| 1 | These rules on `main` | the user's review |
| 2 | **Shared ground**, small changes to `main` that alter nothing on screen: agreed numbers, `hook()`, `shapes()`, names of hooks, one function for the height of the ground. The junction fix, by itself, does alter downtown | decisions 1, 2, 3 and 7 |
| 3 | WS-GOLF and WS-COURTS, either first, with one card between them | 4, and 6 for docks |
| 3 | WS-PANDOSY | 7 |
| 4 | WS-MIDTOWN | 2, 3, 7 |
| 4 | WS-MISSION | 1, 2, 3, 5, 7 |
| 4 | WS-NORTHEND | 1, 2 |
| 4 | WS-BEACHES | 1, 6 |
| 5 | WS-KETTLE | 1; WS-PANDOSY, for its roofs only |
| 6 | One bake of everything, one map release | the user, as map-release owner |

Between steps 3 and 6 the live site would show page code without the map it was made for. Either each merge is checked to look right on the present map, or the merges are gathered on one
integration branch and reach `main` with the map. The user decides which. The second keeps the site steady.

## What can go on meanwhile

Nobody has to stop altogether, once the user says development may resume:

| Workstream | Free of the open questions | Waits |
|---|---|---|
| WS-GOLF | checking on screen, production build, formatting of `city.json` | cards, numbers |
| WS-COURTS | trails, courts, lake level research, tests for its drawing code | cards, docks near beaches, Mission Recreation Park |
| WS-PANDOSY | credits, sources, saved view, tests, a bake of its own area | changes for downtown |
| WS-NORTHEND | looking at its second test bake, `cover.py`, `crowns.py`, landmarks | `height()`, the name `ground.py` |
| WS-MISSION | models, forest, labels | numbers, `ground.py`, sports fields |
| WS-MIDTOWN | models in `midtown.py`, baking and looking | `ground.py`, its prop number |
| WS-BEACHES | `beach.py` faults, washrooms, planning ramps | `height()`, docks, other lakes |
| WS-KETTLE | landmarks, trees, `more.py` | `height()` and `drape()`, roofs |
