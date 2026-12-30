# The map on a phone: what is wrong, and in which order to put it right

An assessment. Item MAP-008, Q021 in the [work queue](WORK-QUEUE.md). Measured on 29 December 2026 on main at `d8f419b`, with the released map `8b7dcfbd47`. Nothing of the map or the page was changed for it.

**No real phone was used.** Three phones were imitated in Chromium. **Safari on the iPhone was not tested**: no other browser is installed here, so the two "iPhones" below are Chromium with an iPhone's
size, touch and name. Nothing is said of smoothness, because the page was drawn here without a graphics card.

## In short

- **Every main task can be done** on all three phones: search, layers, card and tour. Four things get in the way enough that a newcomer may give up or not see what they asked for.
  1. **Layers, places and About cover the map.** Upright, 8 to 12% of the map is left. No panel of this kind has a close button, and a tap on the map does not close it.
  2. **On a small iPhone the card hides the place it tells of.** The map puts a place in the middle of the screen, and on its side the card covers the middle.
  3. **The first visit fetches 9.0 MB, and 7.0 MB of it is one file** that has to come before anything is shown: about 9 seconds at 8 Mbit/s, about 44 at 1.4 Mbit/s.
  4. **Almost nothing is big enough for a finger.** Of about 360 buttons, switches and sliders measured, rows of lists among them, about 350 are under 44 px one way or the other. The card of a place is the exception, and shows it can be done.
- **The covered map has a one-line cause.** The phone rule that keeps a panel to about half the screen is there, and an older rule for computers overrides it.
- **Built since, and live since 29 December 2026:** [most of it](#what-was-built).
- **Tried on a real phone** by the user on 29 December 2026, on the live site: "Phone works". They were asked to tap a moving bus twice, tap a building near the bottom edge and turn the phone with a card open. Which phone and browser is not written down.

## What was built

The user said yes to steps 1 to 3, the list of keys and the first half of step 7 on 29 December 2026. They are live since that day, 05:32 UTC (pull request 50). Everything below this part tells of the page as it was before.

**Mended:** faults 1, 2, 3, 10 and 15 to 27. Links inside a sentence, and the credit line, stay small on purpose.

- **Upright**, a panel takes half the screen at most. **On its side**, on every phone, panels and cards stand at the right and the bars at the left.
- **Every panel has a cross** beside its name, and a tap on the free map closes it.
- **The middle of the map moves** to what a card or a panel leaves of it, in a tour and when following a bus too. After a tap on the map itself the picture stays still, and moves only when the card came to lie over what was tapped.
- **The line on the loading picture** follows the download of the heights. On a connection of 8 Mbit/s it moved evenly for the seven seconds they took.
- **44 px** for every button, switch, row, slider and box, wherever a finger is used: tablets too. A phone under 352 px wide, of which there are few, has no room for film mode beside the others. A computer with a mouse was compared box by box, at 1280 x 800, 1000 x 760 and 1024 x 500: nothing moved, but for the list of keys, which is back.

| Map left, in per cent | Small iPhone, before | now | Android, before | now |
|---|---|---|---|---|
| layers, places, About | 12 | 44 | 9 | 44 |
| settings | 45, with the list of keys missing | 44 | 60, the same | 46 |
| a short card | 58 | 71 | 66 | 77 |
| a tour, first stop | 48 | 46 | 58 | 56 |
| on its side: layers | 10 | 54 | 61 | 62 |
| on its side: a short card | 29 | 77 | 67 | 76 |
| on its side: a tour | 31 | 51 | 63 | 58 |

Measured in Chromium with the same devices, live feeds off; the bus was a made-up one. In every case tried the place asked for was seen beside its card: a card and a
tour's stop, on the small iPhone and the Android both ways up, and on the large iPhone on its side.
A second person's check found eleven faults more in the first version, among them a double tap that lost its bus and a list of keys run into one line on phones. They are mended and were tried again. A second check found six more, among them a map thrown back to a place tapped long before, and
a double tap lost where the card opens under the finger. These are mended too, and the checker's own trials were run again. The user tried it on their own phone afterwards, and it works.

## What you have to decide

| No. | Question | Recommendation |
|---|---|---|
| 1 | Will you do the [five-minute check](#what-only-a-real-phone-can-show) on your own phone? | **Settled**: the user tried the three points that mattered most on 29 December 2026, and they work. The rest of the list is there for whenever it is wanted |
| 2 | Shall coarse heights be shown first, with the full file coming after? | **Settled: yes**, by the user on 29 December 2026, and [live since that day](#coarse-heights-first-as-built). No map release is needed: the small file is made from the whole one where the site is built |

**Checked again** on the branch `claude/sharp-fermat-eyaz83`, 29 December 2026, by someone other than the writer, on an emulated screen of 390 x 780: Layers, Places and About each leave 10% of the map and have no close button; the list of keys in Settings is
missing on a phone and thrown over the settings at 1200 x 760. The search there is already the new one, [see below](#for-the-search-work-q006).

## How it was measured

| Called here | Playwright's device | Upright | On its side |
|---|---|---|---|
| Small iPhone | iPhone SE (3rd gen) | 375 x 667 | 667 x 375 |
| Large iPhone | iPhone 17 Pro Max | 440 x 763 | 838 x 390 |
| Android | Pixel 7a | 412 x 839 | 863 x 360 |

- Sizes are in CSS pixels, the unit of the 44 px goal. Playwright gives the small iPhone its whole screen; Safari's bars take some of it, so the real one is worse than the figures.
- Everything was pressed by touch: first notice, tour offer, search for "waterfront", a card opened and closed, layers, wildfire years, time and season, saved views, a tour, About, sources, settings, film mode.
- That was done with the live feeds off. Buses, a camera, the instruments, the radar and the city activity were tried on the live site, on the small iPhone upright and the large one on its side. **Not tried**:
  playback of the past (the live server had just restarted and had no history), notifications, and a tour with narration (Kelowna has none).
- A script read the box of everything that can be pressed. "Map left" is the share of an 8 px grid on which a finger would reach the map; the title and the credit line let touches through in part.

## Faults

*Blocks* means a newcomer may fail, give up, or not see what they asked for. *Annoys* means it is done, with trouble. *Small* is the rest. Files are in `web/src`, line numbers at `d8f419b`.

### On every phone

| No. | Fault | Rated | How to see it | Behind it |
|---|---|---|---|---|
| 1 | Layers, Places, About, sources and Instruments cover the map upright: 577 of 667 px on the small iPhone, 749 of 839 on the Android. A layer cannot be seen to switch on | blocks | upright, press Layers | `style.css:18` sets `max-height:calc(100vh - 90px)` and is the stronger rule, so the `52vh` in `style.css:27` never counts |
| 2 | These panels have no close button. A tap on the map leaves them open (tried on the small iPhone and the Android). The way out is to press the lit icon again, and nothing says so | blocks | press Layers, look for the way out | `ui/app.ts:242` (`toggle`); only cards get one, `ui/app.ts:150` |
| 3 | Nearly every control is under 44 px | annoys | [the list](#every-control-under-44-px) | `style.css:12` to `49`, `86` |
| 4 | The pins on the map take a touch within 11 to 16 px of their middle: a target of 23 to 31 px. A name written on the map gets extra room for a finger, a pin does not | annoys | press a winery's pin a little off its middle | `live/world.ts:76`, sizes at `54`, `56`, `61`; the name's rule is `main.ts:185` |
| 5 | Pinching zooms about the middle of the screen, not about the fingers. Pinched 2.5 times closer at a spot 90 px off the middle, that spot slid well away from the fingers | annoys | pinch on something near an edge | `engine/camera.ts:37` changes only the distance; the mouse wheel does aim, `camera.ts:47` |
| 6 | The seven or eight icons have no words. A computer shows a name when pointed at, a phone does not | annoys | say what the film strip and the sliders do | `ui/app.ts:49` |
| 7 | Close a tour's card to look at the place, and its words cannot be had back except by Next and Back | annoys | start a tour, close the card | `ui/app.ts:305` to `321` |
| 8 | "Save this view" is 1,100 to 1,400 px down the Places panel upright, below all the ready-made views; the golf courses are further still | annoys | press Places, look for Saved | `ui/app.ts:333` |
| 9 | Grey text is faint: hints, layers that are off, group names, ages. 3.5 to 1 against the panel, where 4.5 to 1 is the usual least for small text (worked out from the colours) | annoys, more so in sun | Layers, any row that is off | `--faint` in `style.css:5` |
| 10 | The title, the date and the city activity show through a panel laid over them, so two texts are read at once | small | press Search or Instruments upright | panels are 90% solid, `--bg` in `style.css:5`; `style.css:27` hides the activity for a card, not for a panel |
| 11 | The height scale of the Instruments chart is cut: "1,500 m" reads ",500 m". Probably so on a computer too, not looked at | small | Instruments, first chart | 40 units of room at `ui/readings.ts:26` |
| 12 | The credit line is 9.5 px high, its links 11 px | small | foot of the page | `style.css:74` |
| 13 | About says "Click anything", though its own next part says "Tap" | small | About, "How it knows" | `ui/app.ts:404` |
| 14 | The first view upright is mostly lake, with the city at the right edge and "Downtown Kelowna" cut in two | small | open the page | `openPhone` in `cities/kelowna/city.json`; `main.ts:55` |
| 15 | A panel stops 20 px short of the right edge and 12 px from the left | small | any panel upright | `max-width:calc(100vw - 32px)` in `style.css:17`, lifted for cards only in `27` |

### Upright

| No. | Phone | Fault | Rated | How to see it | Behind it |
|---|---|---|---|---|---|
| 16 | small iPhone | The place asked for is under its card: with the card opened out (card from 215 px down), and at a tour's stops (from 320 or 341). The middle of the screen, where the place is put, is at 333. With a season's bar at the foot as well, the card begins 2 px below it | annoys | search "waterfront", press the first, press "Facts and sources" | `ui/app.ts:98` and `310` fly to a place as if the whole screen were free; `engine/camera.ts:55` |
| 17 | large iPhone | The same with the card opened out (from 343, middle at 381). Short cards and tours are clear of it | small | the same | the same |
| 18 | Android | The same with the card opened out (from 380, middle at 419) | small | the same | the same |
| 19 | all three | Settings ends with the heading "Controls" and nothing under it | annoys | press Settings | the list has the class `keys`, which is also the class of the map keys at the foot, and `style.css:83` hides those while a panel is open; `ui/app.ts:402` |
| 20 | small iPhone, live site; the rule is the same for all | The cards of buses and cameras did not get the finger sizes: the close button is 26 px, "Ride along" and "Stop following" 18.5 px high. A camera's card leaves 41% of the map and has no short form | annoys | press a bus | `style.css:61` to `66` speak only of `.place` |
| 21 | small iPhone, live site; the rule is the same for all | A bus that is followed is told of twice, in the card and in a floating box, and the box touches the weather line while riding along | small | press a bus, "Ride along" | `ui/legend.ts:58`, `ui/app.ts:122` |

### On its side

| No. | Phone | Fault | Rated | How to see it | Behind it |
|---|---|---|---|---|---|
| 22 | small iPhone | The card lies across the middle (132 to 337 px, middle at 187), and in a tour too (125 to 275). The place and its words are never seen together. 29 to 31% of the map is left | blocks | turn it, search "waterfront", press the first | as 16; the card is as wide as the screen, `style.css:27` |
| 23 | small iPhone | With a season on, the Time panel lies over the bar with "Back to now" | small | Time, Summer | `style.css:18` |
| 24 | large iPhone, Android | They are wider than 760 px, so they get the computer's page: a 26 px close button, "Go there" 18.5 px high, no short card. The map fares well: 61 to 68% is left and the place is in sight | annoys | turn it, open any card | every phone rule asks for `max-width:760px` and none asks about a finger, `style.css:27`, `60`, `83` |
| 25 | large iPhone, Android | A tour's bar covers a corner of its card, 64 to 76 px wide: on the Android the last words of the first stop, on the large iPhone the beginning of who wrote them | annoys | turn it, start "The valley, right now" | `style.css:48` puts the bar in the middle, `50` lifts it into the card |
| 26 | large iPhone, Android | In Settings the list of keyboard keys is thrown across the other settings, in broken words, and starts above the top of the screen. **A computer shows it too**: seen at 1280 x 800 | annoys | turn it, press Settings | as 19, `style.css:82` |
| 27 | large iPhone, live site | The floating box of a followed bus covers the Search button and the bus card's name | annoys | turn it, press a bus | `ui/legend.ts:58` keeps to no edge and minds no panel |
| 28 | all with a notch or a rounded corner | The page asks for the whole screen, notch included (`viewport-fit=cover`), and then leaves no room for it. The title starts 24 px from the left edge, where the notch is. **Read in the code; an emulated phone has no notch** | not rated | real phone, below | `web/index.html:5`; `safe-area-inset` is nowhere in `web/` |

## The main tasks, and one hand

| Task | Done on all three? | With one hand? |
|---|---|---|
| Search | yes | Hard to begin: the icons are along the very top. The results are high enough to press (45 px and more) |
| Layers | yes, but not seen working (1, 2) | No: icon at the top, rows 25.5 px high, switches 12 px high, and the only way out is at the top again |
| A card | yes, both ways up | Yes, best of all: at the foot, 44 px to close and to open out. On the small iPhone the place may be hidden (16, 22) |
| A tour | yes | Yes once it runs: Back, Next and End are at the foot, though 27 px high. Beginning one from Places is at the top |
| Moving about | drag, pinch, twist and tilt all work | Moving, yes. Zooming takes two fingers. The code has a double tap to come closer (`main.ts:188`) and nothing to go back out |

This is a judgement from where the controls are, not a trial with hands. The double tap could not be tried: two taps came 1.2 to 1.7 seconds apart on this slow machine.

## How much of the map is left

In per cent, everything else closed. "On its side" is where the small iPhone keeps the phone's page and the other two get the computer's.

| Open | Small iPhone | Android | Large iPhone | Small, side | Android, side | Large, side |
|---|---|---|---|---|---|---|
| nothing | 85 | 88 | 88 | 77 | 89 | 91 |
| the first notice | 0 | 0 | 0 | 0 | 0 | 0 |
| search with results | 25 | 41 | 36 | 10 | 61 | 62 |
| layers, places, About | 12 | 9 | 10 | 10 | 61 | 62 |
| time and season | 32 | 48 | 44 | 10 | 61 | 62 |
| settings | 45 | 60 | 58 | 20 | 61 | 62 |
| a short card | 58 | 66 | 65 | 29 | 67 | 68 |
| the card opened out | 32 | 44 | 44 | 29 | no such form | no such form |
| a card on the season's bar | 50 | 60 | 56 | 31 | 63 | 65 |
| a tour, first stop | 48 | 58 | 54 | 31 | 63 | 64 |
| wildfire by year | 70 | 76 | 74 | 60 | 75 | 78 |

The first notice is meant to cover everything until "I agree" is pressed. It fits on every phone both ways up, "I agree" in sight (70.5 x 29.2 px).

## Every control under 44 px

Width x height, on the small iPhone upright. Heights are the same on the others, and only what fills the width is wider. Everything of one kind is one row, because its size is set in one place.

| Where | Control | Size | Set at |
|---|---|---|---|
| Top | Search, Layers, Places, Instruments, Time, Ambient mode, Settings, About | 34 x 34 | `style.css:12` |
| Top | link "Living World" | 67 x 14 | `11` |
| First cards | "I agree"; "Take the tour" | 70.5 x 29.2; 111 x 29.2 | `20`, `26` |
| First cards | "Look around by myself" | 142 x 19.2 | `20` |
| Foot | "City activity" | 79 x 27 | `14` |
| Foot | the line of sources | 256 to 350 x 16.3 | `16` |
| Foot | five credit links | 65 to 136 x 11 | `74` |
| Search | the box to type in | 303 x 36.9 | `22` |
| Layers | "Clear" | 29 x 17 | `21` |
| Layers | each of 67 rows (39 of them folded away); the switch itself is 22 x 12 | 303 x 25.5 | `21` |
| Layers | "39 with nothing to show now" | 303 x 17 | `81` |
| Time | "Real time"; "Play from 1919" | 51 x 17; 79 x 17 | `21` |
| Time | light slider | 303 x 18 | `22` |
| Time | seasons and playback: Actual, Spring, Summer, Autumn, Snow, Rain, Fog, Live, 30 min ago, 2 h ago, 12 h ago, Start | 42 to 84 x 25.8 | `22` |
| Season's bar | "Back to now" | 72 x 18.5 | `23` |
| Places | three tours and every golf course | 303 x 26.5 | `20` |
| Places | every ready-made view and neighbourhood | up to 279 x 25.8 | `22` |
| Places | "Save this view" | height 17 | `21` |
| Places | a saved view; its remove button beside it | height 28.5; 24 x 28.5 | `22` |
| Tour bar | Back, Next, End | 44 to 49 x 27 | `49` |
| Bus and camera cards | close | 26 x 26 | `19` |
| Bus and camera cards | Stop following, Ride along, Go there, More | 32 to 87 x 18.5 | `20` |
| Camera card | "Look the same way" | 144 x 28.5 | `20` |
| Radar, wildfire | play, pause, close | 24 x 24 | `86` |
| Radar, wildfire | slider | 190 to 270 x 18 | `22`, `87` |
| Instruments | rows; "Show all"; "Colour the land by it" | 303 x 26.5 to 42; 61 x 23; 303 x 25.5 | `20`, `80` |
| Sources | search box; most rows | 303 x 36.9; 303 x 18.5 to 36.9 | `22` |
| Settings | Auto, High, Medium, Low, Lightest | 44 to 85 x 25.8 | `22` |
| Settings | Miniature focus, Notifications | 303 x 25.5 | `21` |
| About | "All sources and their status"; text links | 148 x 17; height 15 | `26`, `5` |

Large enough already: a place card's close (44 x 44), "Facts and sources" (351 x 44) and "Go there" (57 x 44); search results (45 to 63 high); the lines of the city activity (47 to 65 high). On the two larger phones on their side
the place card falls back to 26 and 18.5 px (fault 24). The pages of a year in the past have a 'Today' button that was not reached: this city has no such maps.

**Text.** 9.5 px the credit line; 10.5 the small print of radar and wildfire; 11 to 11.5 the notes, ages, group names and names on the map; 12 to 12.5 hints, buttons and the first notice; 13 layers and results; 14 a place card.
Titles are 16 to 25. So the text most needed for judging a fact, its age and source, is among the smallest.

## The first view on a mobile connection

Measured on the live site with a full, empty browser cache, slowed through the Chrome DevTools protocol, the page and its helpers alike. The profiles are those I know Chrome's own tools to use under these names:

- **Fast 4G**: 8.1 Mbit/s down, 1.35 up, 165 ms delay.
- **Slow 4G**: 1.44 Mbit/s down, 0.675 up, 562.5 ms delay.

| | Android, fast 4G | Android, slow 4G | Large iPhone, fast 4G, quality "low" |
|---|---|---|---|
| Fetched | 9.0 MB, 48 files | 9.0 MB, 48 files | 9.1 MB, 55 files |
| The height file has come | 8.6 s | 43.6 s | 8.5 s |
| The page's own work begins | 10.5 s | 49.6 s | 10.9 s |
| Loading picture lifts, map in sight | 17.6 s | 58.8 s | 23.6 s |
| Second visit | 0.04 MB, 9.1 s | not measured | not measured |

The last times include drawing without a graphics card, so a real phone is quicker there. The times above them are nearly all network. The helpers that fetch the map's squares were each slowed on their own, which flatters
the last half megabyte. One run of each: read them as sizes, not to the tenth of a second.

What the 9.0 MB is:

| Part | MB |
|---|---|
| `height.bin`, the height of the land every 31 m from Vernon to Penticton | 7.00 |
| finer ground, land cover and shore | 0.58 |
| the squares of the map in view | 0.53 |
| lists: places, trails, golf, ski, wildfire, tours | 0.50 |
| program, styles, letters | 0.35 |
| live data | 0.04 |

Rated: *blocks* on slow 4G, where nothing is to be seen for close to a minute; *annoys* on fast 4G.

- **The heights come alone and first.** The page fetches them, then the finer ground, then the shore, one after another (`engine/tiles.ts:60` to `80`), and nothing is shown until all have come. The line on the loading picture
  stands at 30% throughout (`main.ts:58`), so on a slow connection it looks stuck for 40 seconds. The rule that lifts the picture after 15 seconds starts counting only after that (`main.ts:179`).
- **It can be made smaller.** Tried here on the released file: the same numbers written with a better prediction take 6.2 MB; in quarter metres 4.6; every second point 1.95; every fourth, 125 m apart, 0.58. The last two could be shown first,
  with the full file following. How that looks was not tried.
- **A second visit costs next to nothing**, as long as the phone keeps the files. Whether Safari keeps a file of 7 MB is not known here.
- What moving about costs, and an hour's use, were not measured.

## The trial of coarse heights

Tried on 29 December 2026 with the released map `c71a60c715`, in pictures only: nothing of the map's files or its release was changed. The page was given the heights thinned out and filled in again, and drawn from the same five places as with the
full file: Knox Mountain, Big White, downtown with the shore, the hills south of Vernon, the whole valley.

| Heights | Size | Off by: half of them | 1 in 20 | 1 in 100 | the worst | Comes in, at 8 Mbit/s | at 1.4 Mbit/s |
|---|---|---|---|---|---|---|---|
| all, 31 m apart (today) | 6.99 MB | | | | | 7 s | 39 s |
| every second, 62 m apart | 2.16 MB | 0.3 m | 2.6 m | 5.2 m | 38 m | 2 s | 12 s |
| **every fourth, 125 m apart** | **0.63 MB** | 1.2 m | 7.4 m | 13.8 m | 77 m | 0.6 s | 3.5 s |

The times are the size divided by the speed, not measured.

- **It is hard to tell which is which.** With every fourth height the gullies on the hills are shaded a little softer. Shores, streets and buildings look the same. The land keeps its shape because that comes with the squares of the map: the height file
  only shades it, and says how high things stand.
- **What it would take:** the small file made with the map (a **map release**), and code that puts the full file in its place when it has come and sets right what was placed on the ground by then: lifts, golf flags, trails, pins. Until then some of them
  would float or sink by a metre or so, in the hills by more.
- **Packing the full file better is not enough.** It would be 6.2 MB without any loss, and 4.6 MB in quarter metres.
- **Recommendation: build it with every fourth height**, tested on the branch first, and let the small file travel with the next map release that is made anyway.

## Coarse heights first, as built

Built on 29 December 2026 (Q032), and live since that day, 06:41 UTC at the latest (pull request 51). What differs from the plan: **no map release is needed**, because the small
file is made from the map's own heights when the map is installed (`tools/get-city.sh`), or by the server when it starts, in about a second. Any other city whose map is as large gets it too.

First visit, on a window of phone size in Chromium, the whole page through one slowed line:

| Seconds until | 8 Mbit/s, before | after | 1.6 Mbit/s, before | after |
|---|---|---|---|---|
| the land is up and the page can be used | 10.8 | 3.9 | 42.9 | 10.7 |
| the first view is complete | 13.7 | 6.8 | 47.2 | 14.5 |
| the full heights are in, with trails, courts, pins and lifts | 11.6 | 15.9 | 46.4 | 52.6 |

- **Until the full heights are in**, slopes are shaded softer, small gullies are missing, and the lines of trails and lifts, the marks on courts, golf flags and rinks
  are not there yet. They would stand wrong, so they wait. Cards leave out heights above the sea. On a slow line this lasts about 40 seconds, and then the shading sharpens in one step.
- **After that the map is the same as before**: the height of every tree, trail, court, flag and mark was compared in five places, and none differed.
- **The step itself** held the page up for 23 ms at most, in a browser without a graphics card. The time a phone's own graphics chip takes to receive the heights was not measured.
- If the full file does not come, the page asks again after 5, 10, 20 seconds and so on, and the map stays usable on the coarse one.
- It costs 0.6 MB more for each first visit.

## For the search work (Q006)

These are of the old search. In the new one, live since 29 December 2026, the box is 16 px and "waterfront" gives Waterfront Park first. The keyboard still needs a real phone.

- **The box to type in is 14 px** (`style.css:22`). Safari on the iPhone enlarges the page when a box under 16 px is pressed, and does not go back. The project knows this: the signup box is set to 16 px for it (`style.css:53`). Same for the
  box in Data sources. Not tested here.
- **The keyboard hides results.** Upright on the small iPhone the results run to 516 px of 667. A keyboard takes the lower part, and the list does not scroll, because it thinks it has room. How many stay in sight needs a real phone.
- On its side the results leave 10% of the map on the small iPhone, 61 to 62% on the others.
- "waterfront" gives "Waterfront Park concession", a washroom, before "Waterfront Park".
- If Q006 builds a new results list, it should keep the 45 px rows. The box itself is 36.9 px high.

## What only a real phone can show

Five minutes on your own phone at the live site. Please note its model, and for each line what happened.

1. **On mobile data, not wifi, open the map.** Count the seconds to the first picture. Did the line seem stuck?
2. **Press the magnifying glass.** Does the whole page jump larger? Type "beach": how many results stay above the keyboard?
3. **Turn the phone on its side.** Are the title on the left and the icons on the right clear of the notch and the corners?
4. **Tap the lake twice, quickly.** Does it come closer? Tap a bus twice: does the map follow it?
5. **Open Layers and pinch the list, not the map.** Does the page itself grow, and can you get it back?
6. **Scroll Layers to its end.** Is the last row clear of the browser's bar? Can you find the way out?
7. **Hold the phone in one hand.** Does your thumb reach the icons at the top?
8. **Go outside, or to a bright window.** Can you read the grey words in Layers? The map at midday, and at night?
9. **Move and pinch for a minute.** Is it smooth? Does the phone get warm?
10. **Lock the phone for a minute and come back.** Is the map still there, or does it load again?
11. **Press the film strip.** Does it fill the screen? Can you get out?

## Steps, in order

Each needs a yes of its own. Steps 1 to 5 touch the page's shared files (SI-01), which Q006 held until it was merged. None of steps 1 to 6 needs a map release.

| Step | What | Mends | Files | Shared | Size |
|---|---|---|---|---|---|
| 1 | Let the phone's half-screen rule count, give panels a close button at the foot or beside their name, let a tap on the free map close them, hide what lies behind | 1, 2, 10, 15, 23 | `web/src/style.css`, `web/src/ui/app.ts` | SI-01 | S |
| 2 | Put a place in the middle of what is left of the map, not of the screen | 16, 17, 18, 22 | `web/src/engine/camera.ts`, `web/src/ui/app.ts` | SI-01 | M |
| 3 | 44 px for everything pressed by a finger. Ask about the finger, not only the width, so that a phone on its side gets it too | 3, 20, 24 | `web/src/style.css` | SI-01, SI-02 | M |
| 4 | Room for the notch, 16 px in every box, height counted without the browser's bars | 28, zoom on typing | `web/src/style.css` | SI-01 | S |
| 5 | The stray ends: Settings' list, the tour bar over its card, the words of a stop had back, "Click", Saved nearer the top, stronger grey, the chart's scale | 7, 8, 9, 11, 13, 19, 25, 26 | `web/src/ui/app.ts`, `web/src/style.css`, `web/src/ui/readings.ts` | SI-01 | S |
| 6 | The map under a finger: pinch about the fingers, more room round a pin, the floating box kept clear of panels | 4, 5, 21, 27 | `web/src/engine/camera.ts`, `web/src/live/world.ts`, `web/src/ui/legend.ts` | SI-03 | M |
| 7 | A moving line while the heights come (live); then coarse heights first and the full ones after ([built](#coarse-heights-first-as-built), live) | the 9 MB | `web/src/main.ts`, `web/src/engine/tiles.ts`, `server/src/core/coarse.ts` | SI-01, SI-04, SI-06 | S, then L |

Notes for whoever builds:

- **Step 1** by arithmetic brings the map left on the small iPhone from 12% to about 40%.
- **Step 3**: with the Instruments there are eight icons. At 44 px they need 352, and the small iPhone's strip has 343 inside. Seven fit. One could go, and film mode is the likeliest. Layers grows by about half its length, which belongs with MAP-002.
- **Step 7**: the line can be told how much has come, because the file's size is known beforehand. The coarse file must be tried against hills and shores before anyone promises it.
- Not in a step: names for the icons (6), the first view (14) and the credit line (12). They are matters of taste for you to settle. The credit line is owed to the map's sources and must stay in sight.
- **After each step** measure again on the same three devices, and ask for the five minutes above on a real phone. Until then "each fault fixed or put off with a reason" is not met for a real device.

**Mended on 30 December 2026** (Q079), after each was seen once more on the page as it stood:

- **7**: once a stop's card is closed, or another card lies in its place, the tour's bar says "Show the text" beside the number of the stop, and a press brings the words back. The keyboard goes there too when the card is closed from the keyboard.
- **8**: "Saved", with "Save this view", is the first thing in the Places panel. It stood 1,012 px down on an emulated phone.
- **11**: the chart makes room for its longest height. "1,500 m" is 38 units wide in the page's own letters and had 34; it has 44 now. No station above 1,000 m was on the chart on that day, so this was measured, and is held by `tests/air-chart.test.ts`, but not seen with a real reading.
- **13**: About says "Tap anything" to a finger and "Click anything" to a mouse, in both places.
