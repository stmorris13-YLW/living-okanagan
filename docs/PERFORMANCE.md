# How heavy the map is, and whether the site is well

Three checks. One measures ten fixed views and says when something got heavier than before. One [opens the map](#does-the-map-open) on each pull
request. The last asks a running site whether it and its feeds are well. None of them knows anything about visitors, and none uses a paid service.

## The ten views

Start the page (`CITY=kelowna npm run dev`), then in another window:

```sh
CITY=kelowna node tools/dev/perf.mjs views            # measure, and compare with the last kept run
CITY=kelowna node tools/dev/perf.mjs views --keep     # the same, and keep it for next time
```

It ends with **0** when nothing got worse, **1** when something did, and **2** when it could not be told: the measuring failed, or a view
that was asked for could not be compared, or the two runs are of different kinds. With `--only`, only those views are judged. The first run of a kind ends with 0, and says that there is nothing to compare it with.

More, when needed:

| Wanted | Say |
|---|---|
| Only some views, so that a slow or shared machine is not taken for long | `--only 1,2 --out run.json`, then `--only 3 --out run.json` and so on: they are joined |
| A picture of each view, to see that it shows what it should | `--pictures folder` |
| Another address or quality, or another size | `--url`, `--tier low`, `--size 1920x1080` |
| Two runs compared | `node tools/dev/perf.mjs compare before.json after.json` |
| How far runs of one and the same state differ | `node tools/dev/perf.mjs spread a.json b.json c.json` |
| Where the frame time of one view goes (needs a graphics card) | `node tools/dev/perf.mjs "x,z,dist,az,tilt"` |

The views are in `cities/<id>/perf.json`, each with its place, its hour, and a season if it needs one. A city without that file is measured on
the first ten of its saved places. Changing a view ends its history, so add no view lightly: there are always ten.

**To see what a change costs**: measure before it with `--out before.json`, after it with `--out after.json`, and compare the two. Nothing has
to be kept for that.

## What the numbers mean

| Number | What it is | Counts as worse from |
|---|---|---|
| map files, map kB | what a first visit straight to this view fetches of the map, as sent | 5 %, and 5 files or 150 kB |
| page kB | the page's own code. From the dev server this is unpacked and far more than visitors get | 5 % and 50 kB |
| draw calls, triangles | what one whole frame draws, with its shadows and reflections. A graphics card's work grows with them | 5 %, and 12 calls or 40,000 triangles |
| shapes, textures, tiles held | what the graphics card has to keep | 5 %, and 15 shapes or 2 MB; for textures 10 %, and 2 |
| memory of the page | what the page holds after tidying up | 10 % and 10 MB, in the same browser only |
| errors and failed files | anything the page stumbled on | one |
| time to the whole view | from opening the address until every tile of the view is there | 40 % and 1.5 s, with a graphics card only |
| time of a frame | the time between two pictures; 16.7 ms is 60 a second | 20 % and 1.5 ms, with a graphics card only |

A change has to pass both the share and the size, so that a small number may move without an alarm. The limits are in `LIMITS` in
`tools/dev/perf-judge.mjs`. The user approved them for now on 29 December 2026: the counted ones are well clear of the spread below, and the two times are a guess,
because nobody has run this on a machine with a graphics card yet.

So that two runs see the same, the day, the hour and the quality are fixed, and the page is told that the server is away. **Buses, aircraft,
radar and everything else from a feed are therefore not measured.** Nor is the distant land of the whole map, which the page goes on
fetching once a view is complete: it is the same for every view.

## What a machine without a graphics card can tell

A cloud container has none, and neither have GitHub's machines. The processor draws instead, and one frame takes seconds.

- **It can tell** files, sizes, draw calls, triangles, what is held, errors. These are counted, not timed, and come out the same however
  busy the machine is.
- **It cannot tell** how smooth the map is, or how fast it opens. Both times are printed with a star, kept, and never judged.
- So it misses a change that draws the same amount in a costlier way: a heavier shader, more light passes, a slow script. For that, run it
  on a computer with a screen and a graphics card.

Every run says what it was made on, and is compared only with one of the same city, map, page (built, or from the dev server), quality,
size and kind of machine. Without a card every machine is one kind. With one, the card and the processor have to be the same. After a new
map there is nothing to compare with until a run on it is kept: read the two side by side instead.

## Where results are kept

`tools/perf/kept/<city>/`, one small file for each kept run (under 4 kB), in git. A cloud session loses everything that is not pushed, and a
result is worth something only next to the commit it was made on. A file for each run, so that two branches never touch the same one. Only
whole runs are kept, and only with `--keep`: one after each map release, and one when a heavier picture has been accepted. Everything else
goes where `--out` says; `data/` is ignored by git and a good place.

A run is compared with the newest kept one of its kind. If it is also worse than the first of that kind, that is printed too, for a slow
creep that no single step gives away. It does not change the number the run ends with.

## The first results

29 December 2026, the map of 26 December (8b7dcfbd47), commit 686c5af, in a cloud container without a graphics card, from the dev server, at high
quality. The whole table is the first file in `tools/perf/kept/kelowna/`.

| View | Map, MB | Draw calls | Triangles, millions |
|---|---|---|---|
| Opening view | 14.2 | 528 | 2.1 |
| Downtown Kelowna | 14.7 | 367 | 4.0 |
| Downtown Kelowna at night | 14.7 | 332 | 2.9 |
| The Sails and the marina | 12.8 | 341 | 4.3 |
| Knox Mountain | 15.6 | 499 | 3.8 |
| Kelowna Airport | 11.4 | 319 | 1.0 |
| Big White runs in snow | 9.1 | 221 | 1.2 |
| Downtown Vernon | 10.5 | 168 | 1.1 |
| Penticton | 12.0 | 462 | 1.4 |
| Whole valley | 14.8 | 1,525 | 2.0 |

**Spread.** Two runs of the same state, with other work going on on the machine, gave the same number in every view for everything that is counted, the memory
of the page included. The two times differed by up to 23 %, which is why they are not judged there. How much more it moves on another day or in
another container is not known yet; the limits leave room for it.

**After the batch of 29 December 2026** (search, feeds, parks, weather), all ten views were measured in one go on `c6656d6`, in the same container: the same number of files, draw calls, triangles and shapes in every view, 2 % more of the
page's own code, and under 1 % more memory.

**On the new map** (`c71a60c715`, with Vernon's surveyed ground), measured on `26dd194` and kept as the run to compare with from now on: in no view is any number that is judged here more than 3 % away from the first results. The two times moved by up to 13 %.

**On the map of 30 December** (`bf6e420a76`, with Skaha Lake at its own level), measured on `26600d1` and kept as the run to compare with from now on. No view had an error. The tool does not judge it against the run before, which was
on another map. Side by side, a view fetches 5 to 10 % more of the map (0.6 MB of it are the coarse heights, which now come before the full ones), makes 0 to 16 % more draw calls, and the page holds 3 to 12 % more memory. What of this
is the map and what the day of work between them was not looked into.

**The full heights are counted again.** Since the coarse heights come first (`c4ca18c`), the tool had stopped before the full ones came, and left out 7 MB and about half of the memory. A run made between the two would look far too light; none was
kept. The time to load is still that of the view, without the full heights.

**Does it flag?** With trees drawn a third further out, on purpose, Knox Mountain came out 8 % up in files, 9 % in draw calls and 12 % in triangles, and the
run ended with 1.

## Does the map open?

```sh
CITY=kelowna npm run build && CITY=kelowna DISABLE_ADAPTERS=. npm start     # a build of your own
CITY=kelowna node tools/dev/opens.mjs                                      # in another window
```

It opens downtown Kelowna, the second of the ten views, waits until all of it is there, draws it once and ends with **0**, or with **1** and what is wrong: the page does not start or stumbles, something cannot be drawn, it is another map than the
one `tiles.env` names, a file or a tile is missing or broken, there are no streets or buildings close up, the full heights did not come, or the picture is empty. What it looks for is in `tools/dev/opens-judge.mjs`.

**GitHub does it by itself** on every pull request that is more than documents, and on `main`: the job `map` in `.github/workflows/check.yml`. It installs the released map as the host does, runs the tests that are left
out without a map, and opens the view. `passed` waits for it, so a map that does not open cannot be merged. **What it adds**: the job took 2 min 35 s in its first run (31 December 2026), of which the opening 78 s. The jobs run side by side, and the slowest of the others took 1 min 39 s, so a pull request waits about a minute longer.

**Tried on 31 December 2026**, on copies, with six maps broken on purpose: heights cut in half, no heights, a list that is not JSON, an older map, buildings that are not tiles, and streets that are missing; and with a page whose buildings
could not be drawn. Each made it end with 1 and was named. **On GitHub too**: with the tiles of one square broken for the trial, `map` failed and named the two that this view asks for, and `passed` failed with it ([the run](https://github.com/stmorris13-YLW/living-okanagan/actions/runs/52912915229)). The opening
view, tried first, let missing streets through: it is so far out that it asks for none. That is why it is downtown.

**What it does not see**: a fault in another part of the valley, how fast or smooth the map is, live feeds, and whether it looks right.

## What a visit weighs

Measured on 29 December 2026 for [Q068](WORK-QUEUE.md#q068), on commit `aa35101` with the released map `c71a60c715`: the built page and its server on one machine, a small program between the two that counted every byte as it was sent, and a new
visitor who touches nothing until all is quiet. One run of each size.

| | Computer, 1280 × 800 | Phone, 390 × 844 |
|---|---|---|
| All of it | **10.1 MB**, 65 files | **9.7 MB**, 47 files |
| the full heights of the land, `height.bin` | 6.99 | 6.99 |
| the coarse heights, which come before them so that there is something to see | 0.63 | 0.63 |
| finer ground, land cover, shore | 0.58 | 0.58 |
| the squares of the map in view | 0.95 | 0.52 |
| the city's lists: places, trails, golf, ski, fires, shapes, tours | 0.51 | 0.51 |
| program, styles, letters | 0.42 | 0.39 |
| live data | 0.05 | 0.05 |

**Layers cost nothing until they are asked for.** None of the overlays was fetched, nor the bus stops, the creeks or the day in other years. When they are switched on:

| Compressed | kB |
|---|---|
| sewers, water mains, storm drains | 63, 59, 57 |
| bus stops | 49 |
| watersheds, bike lanes, shared paths | 38, 34, 20 |
| the day in other years, creeks | 15, 6 |
| any other | under 10 |

What it does not tell: how long it takes on a real connection (that is in [the list of phone faults](PHONE-FAULTS.md)), or what an hour of moving about costs.

### Limits

The user agreed to them on 29 December 2026 (PD-10); a higher one needs the user's yes. The first four are held by a test, `cities/kelowna/tests/weight.test.ts`, set a little above what is there today, so that it speaks up when a file grows and not before.

| What | Today | Limit | Held by |
|---|---|---|---|
| the city's own lists on every visit | 196 kB | 230 kB | the test |
| any one of them | 144 kB | 160 kB | the test |
| what one layer or panel fetches when asked for | 63 kB | 70 kB | the test |
| the page, its program, styles and letters | **438 kB** on 31 December 2026, and 2 kB for its worker ([how it got there](#the-program)) | 450 kB | the test, which builds the page and counts it |
| a whole first visit, computer or phone | 10.1 MB | 10.5 MB | by hand, after each map release |
| the same, without the full heights | 3.1 MB | 3.5 MB | by hand, after each map release |

#### The program

Counted on 31 December 2026 for [Q142](WORK-QUEUE.md#q142), before and after, in Chromium with a new visitor who touches nothing; kB as the server sent them, with their headers:

| | Before | After |
|---|---|---|
| the program | 413 | 343 |
| styles | 14 | 13 |
| the page | 7 | 3 |
| letters: the text's, the headings', and the slanted ones of the lakes' names | 79 | 79 |
| all of it, a computer | **512** | **438** |
| a phone, whose opening view asks for no slanted letters | 488 | 413 |

The 487 kB of 30 December were counted before the map had drawn the names of the lakes, so without their letters.

- **Compressed once, when it is built**, as small as it gets: `web/vite.config.ts` lays an `x.js.br` beside every text file of `dist/`, and the server sends that. It used to do it itself at a middling setting, as nobody can wait for the best one. This gives every city some 32 kB.
- **What the landmarks' cards say** (those of 447 landmarks with their sources, 24 kB) is a file of its own, `/city/landmarks.json`, made by the build and asked for by the first card that is opened. So a new landmark adds its name and place to every visit, and not its text.
- **How a playground and a court are drawn** (9 and 6 kB) comes when somebody gets near one: `Part` in `web/src/live/late.ts`. The build keeps all the rest in one file, as two are more to send.
  A page that was open while the site had a new release may find them gone, if it had not fetched them yet: it says so, and offers to load itself again.

What could follow, should it grow again: the panel of conditions with its charts (some 11 kB), measuring (5), golf (4). None is as easily taken apart.

The largest saving is known: seven of the ten megabytes are the full heights. The map can be seen before they come, so they could wait until somebody comes near enough to the ground. That is work on the engine, and an item of its own.

## Is the site well?

```sh
node tools/dev/site.mjs https://living-okanagan.onrender.com
```

It asks `/api/health` and `/api/sources`, once each, and puts no load on the site. When the site was asleep it waits a good minute for the feeds to answer, and asks again.

| It says | Ends with | When |
|---|---|---|
| well | 0 | the site answers and its feeds do. A feed that waits for a key, or has only just missed a turn, is mentioned and is no fault |
| works, but look at this | 1 | a feed fails, or has been silent for more than three of its turns and more than half an hour |
| NOT WELL | 2 | no answer, no feed works, or more than a third of the feeds are silent at once |

`--json` gives the same in one line for another program. It does not see whether the page itself draws: for that, open it.

The live site sleeps after 15 minutes without visitors, and this check wakes it, which uses up the free hours of its plan. A few times a day
does no harm; every few minutes would keep it awake for good.

**By itself, twice a day.** `.github/workflows/site.yml` runs the same check, once it is on main, and fails only when the site is NOT WELL; GitHub then writes to whoever last changed its hours. To stop it: Actions,
site, the three dots, Disable workflow. The user agreed to it on 29 December 2026.

## What you have to decide

| No. | Question | Recommendation |
|---|---|---|
| 1 | Will the ten views be run once on a computer with a graphics card? | **Yes, once: what was built is live now.** Only that shows how smooth the map is |

## The other tools

`tools/dev/soak.mjs` watches one page for minutes and restarts the server on the way; it shows a leak. `tools/dev/loadtest.mjs` sends many
visitors to a server at once: **only ever to your own**, never to the live site. `tools/dev/load.mjs` times a first visit over a slow line.
The first lines of each say how to call it.
