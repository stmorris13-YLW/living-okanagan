# I want to add a layer

Which way to take, which files to change, and what to leave alone. Written on 29 December 2026 from the code as it was then. Why it is so, and what each way has cost so far, is in
[LAYER-ARCHITECTURE.md](LAYER-ARCHITECTURE.md). There is no common framework for layers, on purpose: the ways below exist, and a new layer takes one of them.

## Do you need one?

- **One place with something to say** is a landmark with a card: `cities/<id>/places/<part>.json`. No layer.
- **More of a kind that is there**, such as another winery or campground, belongs in the file that has the others. No layer.
- **A story told from stop to stop** is a tour: [NEW_CITY.md](NEW_CITY.md#9-layers-beside-the-tiles-optional).

## Which way

Take the first that fits.

| What you have | Way | Click, card, search, name on the map |
|---|---|---|
| Something that changes, from an address that can be asked again and again | [A feed](#a-feed) | click, card and search by themselves; instruments also get their reading written beside them |
| Places to go, or trails | [The outdoors file](#a-kind-of-place) | all four |
| Lines or dots that nobody needs to click | [An overlay](#lines-or-dots) | none, only a row in the list with a note |
| Areas, such as parks or zones | **not possible yet**: an overlay cannot fill an area. It is step 6 of [the steps](LAYER-ARCHITECTURE.md#the-steps), to be built once, with the first item that needs it | |
| A drawing of its own that none of these can make | [A class of its own](#a-class-of-its-own) | whatever you build |

Whichever it is, **record the source and its licence first**, in `cities/<id>/registry/` (or `registry/` for a feed of the engine), then make the list again with `npm run registry`. A source that has to be named on the page also goes into the credits in `city.json`.

### A feed

| File | What |
|---|---|
| `cities/<id>/adapters/<domain>/<name>.ts`, or `server/src/adapters/` for one that works in any city | the feed, found by itself: [ADAPTERS.md](ADAPTERS.md) |
| the registry | its record |
| `web/src/live/layers.ts` | **only if no row fits.** A row takes things by `kinds`, events by `events`, and may name its feeds with `sources` or leave some out with `notSources` |
| `web/src/live/world.ts`, `ICONS` | only for a new icon |

The **first row in the table that fits gets the thing**. So a row for certain feeds stands before the general one: "Weather stations" before "Weather & environment sensors". The table is shared by all cities, so a new row appears in each of them; where
nothing fills it, it is folded away under "with nothing to show now". If only the name is wrong for your city, change no code: `text.layers` and `text.layerNotes` in `city.json` rename a row, one that is added after start too.

Examples: `cities/kelowna/adapters/env/water.ts` for "Lakes, rivers & creeks", and `server/src/adapters/science/sky.ts` for satellites, which needed no page file at all.

### A kind of place

For courts, trails, docks, makers of drink and places to go. The page reads one file, `cities/<id>/static/city/outdoors.json`, which `tools/bake/outdoors.py` makes from Overture Maps and from what the city knows.

| File | What |
|---|---|
| `cities/<id>/outdoors.json` | what the city knows and the map does not: names, places, closures, which listings to leave out. For another place of a kind that exists, this is all |
| `tools/bake/outdoors.py`, `visits()` | how a new kind is recognised |
| `cities/<id>/static/city/outdoors.json` | **made, never edited or merged by hand**: run the script again. It needs no new tiles |
| `web/src/live/outdoors.ts` | a line in `VISIT` (its layer, what it is called, how far off its name is written, what is not known of it), and a line `add(…)` in `load()`, which makes the row when the file has at least one |
| `web/src/live/world.ts`, `ICONS` | a new icon |

Marks, cards, search and names follow by themselves. Nothing in `main.ts`, `app.ts`, `style.css` or `layers.ts`. Example: the commit `cc60e5d`, six layers for 18 lines in `outdoors.ts` and three of icons.
All of this is one file for each city, so two people should not work on it at the same time.

### Lines or dots

| File | What |
|---|---|
| `cities/<id>/bake/<name>.mjs` | a script that fetches the data and thins it |
| `cities/<id>/static/city/o/<id>.json` | `{ lines: [[x, n, x, n, …], …], points: [x, n, …] }`, whole metres east and north of the city's centre |
| `cities/<id>/static/city/o/meta.json` | a new `v`, and in `overlays` its `id`, `name`, `color`, and if you like `group` and `note` |

No code. The page adds the row, off at first, with the id `o:<id>`, and fetches the lines when somebody switches it on. Change `v` whenever a file changes, or visitors keep the old one. `cities/kelowna/bake/pipes.mjs` is the example;
its `put()`, from `cities/kelowna/bake/overlays.mjs`, writes the files, keeps the entries of the others and makes the new `v`: use it. The note is the only place where the page says what the lines are and how old: use it.

### A class of its own

Seldom: golf, skiing and burned land have one, and nothing in the backlog clearly needs another. Ask before you begin, since it changes shared files. Then:

- Give it the shape `Outdoors` has (`web/src/live/outdoors.ts`): `load()`, `update()`, and as needed `spots()`, `names()`, `poi()`, `replaces()`, `card(id)`. [The shape written out](LAYER-ARCHITECTURE.md#if-a-layer-does-need-a-class).
- Its row is added with `addLayer()` when its file has something, as `burned` does in `main.ts`. Set `drawn: true`, or a count `n`, or the panel takes the layer for empty.
- It asks for its layer with `layer('id')?.on`: the row may not be there yet, or never.
- Heights are coarse at first on a large map. What is placed on the ground waits for `city.whenExact()` or is placed again then.
- `radar()` in `main.ts` lets only one picture lie on the land at a time. Another picture has to join it there.

## The row

| Field | Say |
|---|---|
| `id` | short, lower case, for good: see below |
| `name` | what a visitor would call it |
| `group` | one of those in `layers.ts`; for an overlay also one the city names itself. See [the panel](#the-panel) |
| `on` | on at first only if a newcomer should see it. Overlays and pictures on the land are off |
| `far` | up to how many metres a pixel its marks are drawn: 1.5 is a few streets, 99 is always |
| `note` | how it is known, if it is not observed: "simulated", "estimate", "timetable", "historical" |

In a city that names no groups, its place in the table is its place in the panel. Rows added after start go before "Internet & radio", in the order their files arrive, so that order can differ between two visits. A city with groups has its own order, always the same.

**Its source, basis and age do not go in the row**: the table is shared, and the same layer has another source in each city. They stand with each live thing, and in the source record.

## The panel

`web/src/ui/layers-panel.ts` knows no layer by name, and **a new layer needs no change there**. What it needs, so that it is found and says what it is:

| For | Do |
|---|---|
| source, basis and age under its name | a source record that names the layer's id in `shows`, with `basis`, and `asOf` or `fresh` or `asked`: [ADAPTERS.md](ADAPTERS.md#what-a-record-says-for-the-map). Without one the panel says "not known", and in Kelowna a test fails |
| its place | its id in one of the `groups` under `layers` in `city.json`. Forgotten, it stands in the group its row names, at the end: nothing is lost |
| not counting as empty | `drawn: true` for what the page draws itself, or a count `n`. Otherwise it is folded away until a feed fills it |
| a preset, if it belongs in one | its id in `on` of one of the `presets` there. A preset switches off all it does not name, but for those in `keep` |

`layers` in `city.json` (its type is in `shared/city.ts`) is what turns this panel on. Boston, Seattle and Toronto have none and keep the plain list; so does a new city until it sets it.

**`hide`** is for rows of the table that a feed would fill and the city has no feed for, such as a subway. A hidden row is off and in no list, link or preset, and what a visitor saved for it is left as it was.
**When you add a feed that fills a hidden layer, take its id out of `hide` and put it in a group**: until then its things are not drawn. In Kelowna a test says so. What is only empty today is not hidden but folded away.

To switch many layers at once, use `chooseLayers()` in `layers.ts`: it saves through `saveLayers()`, keeps a shared link's layers apart from the visitor's own, and gives back a function that undoes it.

## What a click opens

Decide whether its things can be pressed. `web/src/ui/pick.ts` holds the order and the layers that open nothing, with why, and [ARCHITECTURE.md](../ARCHITECTURE.md#what-a-click-selects) says it in words; `tests/pick.test.ts` fails until a new layer is in one or the other.
What opens a card uses the shared one and builds none of its own. A place gives its layer in `layers` on its `Poi`, so that the card can say basis, date and source from the records; a feed's things need nothing.

## Ids are never changed

An id is in the saved choices of every visitor, in tours, in `city.json` and in tests; links and source records are to name it too. A renamed id switches a layer back to its first state for whoever had changed it, and breaks the rest without a word.
Change the `name` instead. If a layer is split, the old id has to be read once more, as `layers.ts` does for `rail`. A layer that goes takes its id with it: do not use it for something else.

The number in a mark's id, such as `maker:12`, is not such a name. It is the place in the file and changes with the next bake, so it must not be saved or put into a link.

## What not to touch

- The engine (`web/src/engine/`): it knows no data and no city.
- How the finished layers are drawn, and `World` beyond its icons.
- `radar()` in `main.ts`, and the order in which a click looks for things, in passing.
- Rows that nothing fills in your city: other cities need them.
- `web/src/main.ts`, `web/src/ui/app.ts`, `web/src/style.css`, `web/src/ui/place.ts` and `web/src/live/layers.ts` have [one holder at a time](WORK-QUEUE.md#who-holds-the-shared-files): look there first, even for one row.
- What concerns one city stays in `cities/<id>/`.

## Before you hand over

1. **The list.** `npx vitest run tests/layers.test.ts` holds the ids, names, groups, order, first state and hidden rows in every city, in `cities/<id>/tests/layers.txt`. `tests/layer-list.test.ts` sees that `city.json` names only layers that exist. It fails for your new layer, as it should. Then
   `npx vitest run tests/layers.test.ts -u` writes the lists again. **Read what git shows**: only your own lines should have changed. If you called `addLayer()` in another file, the test says so; add it there.
2. **What the page has.** Build, start your copy, and compare it with the numbers from before your change:

   ```sh
   CITY=kelowna npm run build
   CITY=kelowna NODE_ENV=production PORT=8787 npm start
   node tools/dev/layers.mjs http://localhost:8787 --with cities/kelowna/tests/page-layers.json
   ```

   It lists every layer, mark, name and search entry that came or went. The feeds are off, so a layer of a feed has its row but no marks. Do it again with a file missing: `--fail places.json`, `--fail outdoors.json`, `--fail golf.json`.
   A file that fails should cost only what it brings itself. When the differences are the ones you meant, keep the new numbers with `--save` in place of `--with`, once for each. They belong to one map: after a new map, take them again.
3. **Look at it**, from near and far, by day and by night, and on a phone's width. `tools/dev/look.mjs` takes pictures.
4. The city's own tests know some numbers too, such as how many overlays there are (`cities/kelowna/tests/eyes.test.ts`).
5. The checks in [CLAUDE.md](../CLAUDE.md#checks), Boston's as well if you touched a shared file.
