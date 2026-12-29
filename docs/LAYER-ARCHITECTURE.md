# How layers are made, and whether that should change

An assessment for Q003 in the [work queue](WORK-QUEUE.md#q003), item [MAP-057](PRODUCT-BACKLOG.md#map-057--reusable-regional-layer-architecture). Made on 29 December 2026 on main at `d8f419b`. It changes nothing: every step below needs a yes of its own.

How each statement is known: **counted** means from git, from GitHub's record of the commits, or by a script on the page; **code** names a file and line; **tried** means done in a browser against this worktree, with the live feeds off; **judgement** is mine.

## In short

- **No new architecture is needed.** The page has 65 layers. 55 of them come by one of three ways that already work well: a feed, a file of lines, or the outdoors file. A new layer that fits one of them costs from nothing to a line or two in the page's
  shared files. The last time it was done, six new layers took three lines of icons and no shared page file at all.
- **The backlog's reason for this item is out of date.** It says that branches conflict in `main.ts`. In the whole history of main, 116 merges, that file conflicted three times, all between 23 and 25 December, and not since. The
  files that conflicted most were the city's settings and the register, and splitting those into a file for each owner has ended it.
- **What costs is a layer with a class of its own**, such as golf or skiing: 38 lines or so in four shared files, in six places of `main.ts`. No item now in the backlog clearly needs another one.
- **Two faults turned up**, both tried: a visitor's choice of layers can be lost, and if one file of names fails to load, all 504 marks of wineries, courts and marinas vanish with it. Both are small to mend.
- **One piece is truly missing**: an overlay can be lines or dots, but not an area. Four items in the backlog wait for that (MAP-016, MAP-017, MAP-028 and MAP-038).
- **Recommended**: write the ways down, mend the two faults, take one special case out of the Layers list (steps 1 to 4, all small). Everything else waits until something needs it. [What you have to decide](#what-you-have-to-decide) is six questions.

## The ways a layer comes to be

Counted on the page in Kelowna: 63 layers with the feeds off, and wind and air temperature when stations report. How many feeds have something here comes from the assessment for Q002, which looked at the live site.

| | Way | Layers | What it is made of | Drawn by | Click | Card | Search | Name on the map |
|---|---|---|---|---|---|---|---|---|
| A | **Feed** | 39, of which 15 are ever filled here | an adapter, a source record, a row in `layers.ts` | shared: `world.ts` for marks, `fleet.ts` for what moves | yes | yes, with source, basis and age | yes, by itself | beside instruments |
| B | **Overlay** | 3: the pipes | `o/meta.json` and a file for each | shared: `overlays.ts` | **no** | **no** | **no** | no |
| C | **Outdoors** | 13: courts, trails, docks, wineries, markets, camps… | one file, `outdoors.json`, read by one class | marks shared; courts, trails and docks by files of their own | yes | shared card | yes | yes |
| D | **A class of its own** | 4: lifts, runs, golf, burned land | a baked file, a class, and wiring by hand in `main.ts` | itself | golf only | golf only | golf, lifts and runs | golf, lifts and runs |
| E | **Laid over or built in** | 6: clouds, trees, traffic, radar, wind, air temperature | the engine or a class, switched by hand in `main.ts` | the engine | no | no | no | no |

Not counted as layers: past maps, buildings to come and tours, which live in other drawers, and everything baked into the ground, such as the turf of a golf course.

**C is the pattern to copy.** `Outdoors` already offers the page everything in one shape: `load()`, `spots()`, `names()`, `poi()`, `replaces()`, `card(id)`, `trailAt()` and `update()` ([outdoors.ts](../web/src/live/outdoors.ts), lines 51 to 123). It
adds its own rows to the list. Golf has half of that shape, and `main.ts` holds the other half (lines 92, 93 and 131 to 136). Skiing has only `load()` and `update()`.

## What each really cost

Lines added, from GitHub's record of each commit. "Shared page files" are the five of the [rule](WORK-QUEUE.md#who-holds-the-shared-files): `main.ts`, `app.ts`, `style.css`, `place.ts`, `layers.ts`.

| What was added | Commit | Files | Way | `main` | `app` | `style` | `layers` | `world` | Its own files |
|---|---|---|---|---|---|---|---|---|---|
| Golf | `b432b66` | 31 | D | 15 | 18 | 3 | 2 | 1 | 197 |
| Courts, docks, trails, makers of drink: 7 layers | `eba64be`, after `889da98` for the data | 10 and 4 | C, made then | 9 | 8 | 1 | 0 | 10 | 368 |
| **Places to go: 6 layers, 8 kinds of place** | `cc60e5d` | 7 | C | **0** | **0** | **0** | **0** | 3 | 18 in `outdoors.ts` |
| Skiing, with snow by height, forests and frozen lakes | `770cf5f` | 32 | D | 28 | 4 | 1 | 6 | 2 | 119, and 39 for the snow |
| **A second ski hill, SilverStar** | `a493af2` | 24, mostly the map and documents | D | **0** | **0** | **0** | **0** | 0 | 31 in `ski.ts` |
| Instruments: feeds for stations, water, air and alerts, 3 layers for them; wind, warmth, their panel | `2f319da` | 42 | A and E | 33 | 28 | 10 | 5 | 1 | 275 |
| Burned land, radar as a loop, cameras, pipes, two tours | `0098d15` | 34 | A, B, D, E | 14 | 73 | 6 | 1 | 1 | 156 |
| The overlays themselves (Boston) | `ba689f6` | 15 | B, made then | 3 | 2 | 0 | 4 | 0 | 46 |
| **Satellites** | `a299863` to `56b42cf` | 8 | A | **0** | **0** | **0** | **0** | 0 | one line changed in a feed |
| A switch for the trees | `4a69a5e` | 6 | E | 2 | 0 | 0 | 1 | 1 | 2 in `tiles.ts` |
| A switch for the clouds | `db5c871` | 3 | E | 3 | 1 | 0 | 1 | 0 | none |

Read it with care:

- **Lines here are long.** 17 lines of `main.ts` and 54 of `app.ts` have more than 400 characters. Golf's 33 lines in those two were some 3,900 characters net. So the counts compare well with each other, and badly with other projects.
- **The first of a kind pays for the pattern, the next one does not.** Courts paid for marks and cards; places to go came a day later for nothing. The first ski hill cost `main.ts` 28 lines, the second none.
- **Satellites cost the page nothing because it was a feed.** The kinds, rows and cards were there since Boston. The work was in reaching the source.
- **The dear thing was a shape nobody had agreed on, not the list of layers.** Golf and Courts each invented a card for a place, on the same evening in two branches. Bringing them to one took three more commits (`8b318b1`, `4332f44`, `acdf00c`): 282 lines added
  and 94 taken out. That card is now `place.ts`, and the problem is solved.

### Where branches really conflict

Counted: 116 merges are in main's history. This clone holds 88 of them. 85 were merged again from scratch, each in a scratch folder; for the other three the shared page files were fetched from GitHub and merged again.

| File | Merges with a conflict, of the 85 |
|---|---|
| `docs/WORKTREE-REGISTER.md` | 11 |
| `cities/kelowna/city.json` | 9 |
| `cities/kelowna/bake.json` | 7 |
| `tools/bake/bake.py` | 7 |
| `cities/kelowna/bake/landmarks.py` | 6 |
| `main.ts`, `app.ts` | 2 each, and 1 more each among the other three |
| `layers.ts` | 0, and 1 among the other three |

- In the whole history GitHub lists four merges that had to combine `main.ts` from two sides, and five for `app.ts`. Three of each conflicted: `090e4fe`, `95a0e43` and `90fd54d`.
- Those three merges have seven conflicts in `main.ts`. Six are neighbours: two branches each added a line at the same spot. Two of those are the last line, a list of names for debugging. One needed thought: the line that decides what a click selects.
- After the landmarks and the register were split into a file for each owner (`b15496f`, 25 December), 24 merges followed. Only `CHANGELOG.md`, the queue and the merges that brought the split itself conflicted. No page file did.

The lesson is about ownership, not about architecture: **a file for each owner ends conflicts; a cleverer shared file does not.**

## Where one thing is said in several places

| What a layer has to say | Where it is said today | Trouble |
|---|---|---|
| That it exists | a row in `layers.ts`; or `addLayer()` from `main.ts`, `outdoors.ts` or `overlays.ts`; or a row that `without()` takes away again | three ways for one thing. Harmless |
| On or off | five ways: `world.ts` reads the row when it rebuilds; `fleet.ts` asks for each vehicle; `radar()` in `main.ts` sets six; ski, golf, outdoors and traffic ask at every frame; `overlays.sync()` | `layerChange()` and `stage()` in `app.ts` (272, 329) each keep a list of whom to tell |
| Whether it counts as empty | a list of four names inside `renderLayers()` (`app.ts` 270) beside the fields `n`, `drawn` and `overlay` | the only reason why a new layer could need a change to the panel |
| What a click selects | one line of 1,562 characters (`main.ts` 187): mark, vehicle, building to come or building, a written name, golf course, trail | the order is nowhere written down and has no test |
| Names and search | golf's and skiing's in `main.ts`, outdoors' in its own file | all of it waits for `places.json`: [fault 2](#two-faults-found-on-the-way) |
| A key to its colours | three made by hand in `app.ts` (66 to 78) | fine for three |
| Source, basis, age | feeds: with each thing. Others: a note, a sentence on a card, or nothing | the subject of Q002 |

**Layer ids are an interface, though nobody has said so.** They are in the visitor's saved choices, in the tours, in each city's own names for layers and in several tests. Q002 wants to put them in the source records too. They must not be renamed.

### Two faults found on the way

Both on main, neither from an open branch, and neither mended here.

1. **A saved choice can be lost.** `saveLayers()` writes only the layers that are in the list at that moment (`layers.ts`). Outdoors and the pipes join it when their files arrive, and wind and warmth when stations report. Tried: with "wineries off, sewers on"
   saved and those two files held back for 25 seconds, changing one layer early wiped both choices, and wineries came back on and sewers off. In an ordinary visit it takes a change in the first seconds, a file that fails, or a day without
   stations. MAP-002 asks that saved choices survive.
2. **One failed file takes the others down.** Marks, names and search entries of outdoors, golf and skiing are added inside the loading of `places.json` (`main.ts` 108 to 138). Tried: with that one file answering 500, marks fell from 504 to 0 and
   things to search from 2,298 to 189, while the Layers list still said "Wineries 118".

## Changing nothing, taken seriously

**For it.** The last six layers cost no shared page file. Page files have not conflicted since 25 December and have hardly changed: one commit each to `main.ts`, `app.ts` and `layers.ts` after noon that day (UTC), against 20 commits to each of the first two in
the two and a half days before. Nothing here slows the map down. Every rebuild of working code risks the thing it is meant to protect, and golf, skiing, courts and docks were looked at on screen with care that would have to be spent again.

**Against it.** The faults would stay. The next session would have to find out by reading, as I did, that a new kind of place belongs in outdoors and not in `main.ts`. Q004 and Q005 would each begin by untangling the special cases they meet. And the first of the four
items that need areas would invent them for itself, which is just how there came to be two cards.

**Verdict.** For the drawing, the engine, the feeds and the finished layers: **change nothing**. For the rest: four small steps, of which one is a page of text and two are repairs. A common framework for all layers is **not** recommended. It would touch every city to
save about 30 lines for each layer with a class of its own, and I found no item that needs one. If you would rather do nothing at all, mend the first fault anyway before Q004.

How the open items would come in, by reading their entries in the backlog (judgement):

| Way | Items |
|---|---|
| C, the outdoors file: another kind, or more about a kind it has | MAP-018, MAP-019, MAP-020, MAP-021, MAP-023, part of MAP-024 |
| The city's own lists | MAP-022, MAP-025 |
| B as it is, or nearly: lines and dots | MAP-035, MAP-037 |
| B **with areas** | MAP-016, MAP-017, MAP-028, MAP-038; perhaps MAP-052 |
| What exists, combined | MAP-034, MAP-039 |
| The ground shader or the bake, whatever the layer list looks like | MAP-012, MAP-024 for the seasons |
| Something to select that cannot be selected now | MAP-036, MAP-040 |

## Boundaries

**Share, because it already is or because it is a rule and not a drawing:**

- the row in the list, and the id in it
- marks, cards, search entries: one shape each, `Spot`, `PlaceCard` and `Poi`
- the order of a click, as a tested list
- the overlay format, areas included once somebody needs them
- when a new layer needs a class of its own: the shape `Outdoors` has, [below](#if-a-layer-does-need-a-class)

**Leave alone:**

| What | Why |
|---|---|
| The engine: `engine.ts`, `tiles.ts`, `ground.ts`, `water.ts` | "Knows nothing about data", as its own comment says (`engine.ts` 12). It names no place, and other cities use it |
| How courts, docks, trails, chairlifts and golfers are drawn | five drawings with nothing in common but `props.ts`, which they already share where it helps |
| `world.ts`: its drawing and the thinning out of marks | works for every feed in every city |
| The adapter contract and [ADAPTERS.md](ADAPTERS.md) | the best of the patterns: one file, found by itself, no page file |
| The wiring of golf and skiing in `main.ts` | finished, and a second hill has shown that it does not get in the way. Moving it is only worth it together with a third |
| `radar()`: only one picture on the land at a time, the last one switched on | subtle, right, and with no test. Nobody should tidy it in passing |
| The ids, and the rows that other cities need | see above. That 24 rows are never filled here is a question of what the panel shows, not of structure |

## How a layer should say things, once

No new framework: this is where each thing belongs.

| What | Where |
|---|---|
| Id, name, group, icon, colour, on at first, from how far | its row: in `layers.ts` for a feed, by `addLayer()` for a file. A city's own word for it stays in `city.json` |
| Its data | a feed: the adapter. Otherwise one file beside the tiles, and the row is added only when the file has something |
| **Source, basis, age** | **not in the row.** For a live thing, on the thing itself, as now. For everything else in the source record, which names the ids of the layers it feeds. `layers.ts` is shared by all cities, and the same layer has another source in each. That is what [DATA-TRUST.md](DATA-TRUST.md) proposes; the words, the fields and the function that answers for a layer are that document's. From this side one thing is needed: ids that stay, held by a test |
| Drawing | its own business |
| What a click finds | a mark (`spots()`), or an answer to "what is at this point" |
| Card | one `PlaceCard` for a thing, found by its id, whichever way it is opened |
| Search | below |
| Key to colours | by hand as long as there are three or four |

### Search entries: a proposal

Q006 is building search now. I read its draft on 29 December, before it was finished, and it fits. The page turns every entry into one `Thing`, gives it an identifier made of its sort, its name and its place, and has one call, `arrived()`, for "more has come". What a layer should
do for it:

1. **Hand over a list of `Poi`** from a `poi()` of its own: name, kind in words, place, weight, other words to find it by. No layer writes to `app.poi`, and no layer knows how search ranks.
2. **Say its own sort.** In the draft, lifts and runs do, and a trail is recognised by its id beginning with "trail:". A field on the entry would spare the search from knowing the layers.
3. **Give no number of its own as a lasting name.** `maker:12` is the twelfth in the file and will be another winery after the next bake. The draft rightly does not use it. The mark needs it only while the page is open. MAP-007 must not put it into a link.
4. **Say which entries of the base map it replaces**, as `replaces()` does for outdoors. Golf does it today by taking out everything called "Golf course".
5. **Or say why it has none.** MAP-001 asks for that list. Today: pipes, burned land, wind, warmth, radar, clouds, trees and traffic have nothing with a name, and small courts behind houses are left out on purpose.

### If a layer does need a class

The shape is the one `Outdoors` has. Everything but the first two may be missing. Not to be built before something needs it.

```ts
export interface LayerSet {
  load(): Promise<boolean>;                              // reads its file, adds its rows
  update(dt: number, selected: string | null): void;     // draws what is switched on
  spots?(): Spot[]; names?(): Place[];                   // marks and names on the map
  poi?(): Poi[]; replaces?(p: Poi): boolean;             // for search
  card?(id: string): Poi | null;                         // for a mark that is pressed
  at?(x: number, z: number, near: number): Poi | null;   // for a click on the ground
}
```

`main.ts` would then hold a list of them and one loop, and a new one would be one word in it instead of six places.

## The steps

Each is a change of its own, leaves every city as it was unless it says otherwise, and **needs a yes of its own**. S is a day's work or less for one session, by the size of the change.

| | Step | Files | Shared | Risk | Do it |
|---|---|---|---|---|---|
| 1 | **Write it down.** "I want to add a layer": which way to take, which files, what not to touch. Ids are not renamed | `docs/ADAPTERS.md`, or a new page beside it | none | none | now. S |
| 2 | **A test and a script that hold what is there.** The test: ids, names, groups, order and first state of all rows, for each city. The script: what the page has when all is loaded, to compare before and after | new `tests/layers.test.ts`, new `tools/dev/layers.mjs` | none | none for the page | before 3, 4 and 5. S |
| 3 | **Mend the two faults.** Saving keeps the choices of layers that are not there yet. The names of the base map become one source among others, so that a failure costs only itself | `web/src/live/layers.ts`, `web/src/main.ts` | SI-01, SI-03 | low for the first. Medium for the second: the order in which things arrive decides what replaces what | after Q006, before Q004. S |
| 4 | **Done (Q004).** **The panel knows no layer by name.** Traffic, clouds, radar and trees get the field `drawn`, which wind already has, and the list of four goes | `web/src/live/layers.ts`, `web/src/ui/app.ts` | SI-01, SI-03 | low: `drawn` is read in one place only | first step of Q004. S |
| 5 | **Done (Q005), in `web/src/ui/pick.ts`.** **The order of a click, in a file with a test.** The same six questions in the same order, no longer in one line of `main.ts` | `web/src/main.ts`, new `web/src/ui/picks.ts`, new `tests/picks.test.ts` | SI-01 | medium: every click goes through it | first step of Q005. S |
| 6 | **Areas in overlays, and what an overlay says when it is clicked.** One extension of the format, made once | `web/src/live/overlays.ts`, `docs/NEW_CITY.md`, and the click of step 5 | SI-03 | medium: transparent areas over the land can hide it, and cost time to draw on a phone | with the first of MAP-016, MAP-017, MAP-028 and MAP-038. M |
| 7 | **`LayerSet`**, with golf and skiing moved to it | `web/src/main.ts`, `golf.ts`, `ski.ts`, `outdoors.ts` | SI-01, SI-07 | medium, and nothing to see for it | **not now.** Only with a new layer that needs a class |

Steps 1 and 2 touch nothing that Q006 holds and can be done beside it. None of the seven needs a map release.

### How to show that nothing changed

1. **Numbers first.** Before and after, with the feeds off: the rows of the list in their order, how many marks, how many entries for search, how many of those have a card. I used such a script for this document. On main it gives 63 layers, 504 marks, 2,298 entries
   and 554 cards for Kelowna. Q006 will change the last three, so take them again.
2. **The same again with a file missing**: `places.json`, `outdoors.json` and `golf.json` each made to fail.
3. **The same clicks at the same places**: one for each of the six answers, and one where two overlap, such as a name over a golf course.
4. **Pictures from the same saved views** before and after, opened and compared. They will never match dot for dot: water, cars and golfers move. The engine can draw single frames for a recorder (`manual` in `engine.ts`); whether that gives equal pictures was not tried.
5. **The tests that read code as text.** `tests/wind-layer.test.ts` looks for the line in `main.ts` that adds the wind layer. A step that moves the line has to take the test along, and say so.
6. **The other cities**: tests and types for Boston, Seattle and Toronto as well as Kelowna. Only Kelowna's map is installed as a rule, so the others can be tested but not looked at.
7. **An old visitor**: a browser with choices saved before the change keeps them.

## Who holds which file

**Does the rule fit?** One of Q004, Q005 and Q006 at a time: **yes, and it should stay for now.** The three work in different parts of `app.ts`, but its lines are so long that two people in one line are in conflict about everything in it. The panel is one such line, and so is a click.

Three things about it could be better:

- **Two files are missing from it.** Q005 will need `world.ts`, where marks are picked, and probably `overlays.ts`.
- **It should not stop a layer that needs almost nothing.** Read strictly, a new feed cannot get its row in `layers.ts` while Q006 is open. Adding a row, or an icon in `world.ts`, could be allowed with a word to the holder.
- **It can end by itself.** Settings, instruments, keys and the place card have left `app.ts` for files of their own, and Q006 is taking the search out the same way. If Q004 puts the panel in a new file and Q005 the cards of live things and events, the
  three no longer meet, and each file has its own owner.

| File | Needs an owner | Who |
|---|---|---|
| `web/src/main.ts`, `web/src/ui/app.ts`, `web/src/style.css` (SI-01) | yes | whichever of Q006, Q004, Q005 is in progress. Steps 5 and 6 of [DATA-TRUST.md](DATA-TRUST.md) and step 3 here stand in the same line |
| `web/src/ui/place.ts` (SI-02) | yes | the same; in the end Q005 |
| `web/src/live/layers.ts` (SI-03) | yes, but for added rows | the same; in the end Q004 |
| `web/src/live/world.ts` (SI-03) | only while its picking or drawing changes | Q005 |
| `web/src/live/overlays.ts` (SI-03) | only for step 6 | the item that brings areas |
| `web/src/live/outdoors.ts`, `tools/bake/outdoors.py`, both `outdoors.json` (SI-07) | **yes, from the first discovery item on** | one item at a time |
| `web/src/live/golf.ts`, `ski.ts`, `courts.ts`, `docks.ts`, `burned.ts` | no | whoever has a task there, by the ordinary rules |
| `web/src/engine/` (SI-04, SI-09, SI-10) | as now | not a matter of layers |

**The next place for conflicts is outdoors, not `main.ts`** (judgement). Six discovery items would all go through one code file, one bake script and one made file of 386 KB. That made file has already been changed by eight commits, all in its first three days.
If two such items are ever wanted at the same time, split the city's hand-written `outdoors.json` by owner first, as the landmarks were, and never merge the made file by hand: make it again.

## What you have to decide

**Answered by the user on 29 December 2026.** Step 3, the two faults, is built and live ([Q028](WORK-QUEUE.md#q028)): with the file of names answering 500, all 504 marks now stay. After search comes Q004 (L6). Each city may name its own groups (L4), and layers the city says it does not have are hidden (L5): both are rules for Q004, which needs a yes of its own before it is built. L1 to L3 were not put to the user yet.

| | Question | Recommended |
|---|---|---|
| L1 | No common framework: the ways that exist are written down, and only steps 1 to 4 are planned? | Yes |
| L2 | Does MAP-057 count as done for Q004 and Q005 once steps 1 to 3 are on main? Today both wait for "Q003 with what it leads to" | Yes. Step 4 opens Q004, step 5 opens Q005, and 6 and 7 belong to whatever needs them |
| L3 | The rule for the shared files: keep it, add `world.ts` and `overlays.ts` for Q005, and allow an added row or icon with a word to the holder? | Yes to all three |
| L4 | May each city name and arrange the groups of the Layers list? They are Boston's now: "Harbor & sky", "Under the city" | Yes, in `city.json`, as it already does for the names of layers. The groups in the code stay for the others. Needed before Q004 is designed |
| L5 | The 24 layers that nothing here ever fills: keep them folded away as "with nothing to show now", or hide them in this city? | Hide those the city says it does not have, such as a subway; keep folded what is only empty today. Needed before Q004 |
| L6 | After Q006: Q004 or Q005 first? | Q004. It is the smaller of the two, and it tells you whether the words of Q002 work, before every card uses them |

Not a question, but worth knowing: "ready" for Q004 also needs steps 1, 2 and 4 of [DATA-TRUST.md](DATA-TRUST.md). They touch none of the files above.

## How the criteria are met

| Criterion of MAP-057 | Where |
|---|---|
| Compares the existing patterns, with their costs | [the ways](#the-ways-a-layer-comes-to-be), [what each cost](#what-each-really-cost) |
| Recommends boundaries, and says what not to touch | [boundaries](#boundaries) |
| A migration in steps, each safe by itself | [the steps](#the-steps) |
| Names the owner needed for each shared file | [who holds which file](#who-holds-which-file) |
| No application code changes | this file is the only change |

## What was not done

- Nothing proposed here was built or tried, including the repairs of the two faults.
- The costs are lines and files, not hours: nobody recorded those. Skiing cannot be told apart from the snow and forests it came with, nor pipes and burned land from the cameras and radar of the same commit.
- 28 of the 116 merges are not in this clone and were not merged again. For `main.ts` and `app.ts` GitHub's list covers them; for the city's files the counts are of the 85.
- The page was tried in one browser size, without a graphics card and with the feeds off. Phones, speed and the other cities' pages were not looked at.
- The drafts of Q002 and Q006 were read while they were being written. If they changed after that, they are right and this is not.
