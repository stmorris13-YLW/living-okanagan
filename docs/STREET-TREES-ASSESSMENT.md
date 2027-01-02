# Street trees and canopy: what can be told

Assessment for Q093, [MAP-040](PRODUCT-BACKLOG.md#map-040--urban-tree-and-canopy-intelligence). Made on 30 December 2026. Nothing in the application was changed for it.

Words used here: **tested** means that the data was fetched and counted for this document. **Read** means that only its entry in a catalogue or a search result was seen. **Not opened** means that this environment's network, or the site itself, refused. **Judgement** is marked as such.

## The answer

1. **A press on a City tree can tell what it is.** 24,544 of the 24,564 trees on the City's list are drawn within 10 cm of where the list has them. The index is 118 kB compressed, to be fetched in pieces when asked for. No map release is needed.
2. **A canopy figure by neighbourhood can be made, and only roughly.** The trial gives 14% for Downtown and 26% for Wilden, as in 2018. For the areas together the error is about 5 points either way; for one alone it may be more.
3. **It must not be read as exact, nor as today's.** The best survey is from 2018. No source here can tell change.
4. **Outside Kelowna one list of trees is known, Penticton's.** It could not be opened today. *(Opened on 2 January 2027 and built, on the map since `b09792fd81`: Q133.)*

## The City of Kelowna's list

[Tree Inventory](https://opendata.kelowna.ca/), layer 17 of `OpenData_Environment`, the one `trees.py` reads. All of it was fetched on 30 December 2026: **tested**.

| | |
|---|---|
| Records | 24,605. 41 are empty planting sites ("No Tree"), so **24,564 trees**. Every one has the status "Active" and a place |
| What the City says it is | "Inventory of trees maintained by the City of Kelowna" |
| Date | the newest inventory date is 6 August 2026. Its entry in the catalogue was last changed on 31 March 2025 |
| Licence | the entry links to the City's Open Government Licence, the one the map already credits. The licence's own page was not opened: the City's site refused |

| Field | Filled in, of the 24,564 trees | What it is good for |
|---|---|---|
| Common name | 99.7% | the name on a card |
| Genus | 96.5% | |
| Species | 57.1% with a true species; 31.8% say only "spp.", which means not known; 11.1% are empty | shown only where it is a true species |
| Cultivar or variety | 15.8% | shown where given |
| Trunk diameter, in cm | 99.6%, middle value 20 cm | shown as recorded. 276 say 150 cm or more, and some of those must be mistakes (judgement) |
| Height, crown width | **no such field** | the map's own height is an estimate from the trunk |
| Planting date, age | **no such field** | cannot be told |
| Inventory date | 40.3%, all from 2024 to 2026 | how old the record is; "not known" for the rest |
| Last watering | 23.8% | not wanted on a map |
| Number of the site | 87.0% | the City's own number |

**The most common**, by common name: thornless honeylocust 2,695, Norway maple 2,138, green ash 2,071, London plane 2,038, red maple 1,304. By genus: maples 21%, ashes 13%, honeylocusts 12%, pines 9%, planes 8%.

**Where they stand**: 55% along streets, that is on no lot; 32% in the City's parks; 13% on other lots. By neighbourhood of the map: Rutland 3,148, Downtown 2,113, Glenmore 1,847, Kettle Valley 1,159, Guisachan 1,108, Pandosy Village 1,058, Wilden 390, Black Mountain 255. 6,813 lie in no neighbourhood of the map.

**What is not in it**: trees in private gardens, orchards, most of the woods on the hills, and trees of the Province, of schools and of the university unless the City looks after them (judgement, from the City's description). So a street without a listed tree is not a street without trees, and the list gives no canopy.

## Other towns

| Town | What was looked at | Found |
|---|---|---|
| Penticton | the layer of city-owned trees that `leads.py` names; the web | **Not opened today.** The [coverage audit](COVERAGE-AUDIT.md#sources-suggested) tested it on 25 December 2026: 9,678 trees with kind and height. Its open data is said to be under an Open Government Licence: read, by a search |
| Central Okanagan, Regional District | its public map server, all 979 layers, by name | **Tested: not found.** Only "Wildlife Tree" and plants along the shore |
| West Kelowna | its open data site; its open data page, by a search | The site: not opened. The page names neighbourhoods, hydrants and land use, no trees |
| Lake Country | its open data site; its map page, by a search | The site: not opened. No trees named |
| Vernon | its open data site; two searches; the audit's search | The site: not opened. **Not found** |
| Summerland | its [list of public map layers](https://www.summerland.ca/docs/default-source/gis/publicmaplayers.pdf), by a search | Read: two old layers, "Tree Inventory – Powell Beach 2005" and "Trees – SHIM 2008". No list of the whole town. It has an open licence of its own |
| Peachland | a search | Not found |
| North Okanagan with Coldstream; Okanagan-Similkameen | a search | Not found |

The catalogues of the Province and of Canada were asked as well: neither has a list of trees for any town of the valley. "Not found" does not mean that a town has no list. It may keep one that it does not publish.

## Canopy: which sources could give a figure

Canopy is the share of the ground that lies under trees, seen from above.

| Source | Year | How fine | Licence | Fit for a neighbourhood |
|---|---|---|---|---|
| [Laser survey, HRDEM Mosaic](https://open.canada.ca/data/en/dataset/0fe65119-e96e-4a57-8bfe-9d9245fba06b), Canada: tested | 2018 | 1 m, measured height | OGL-Canada | **The best of the three.** It sees anything tall, so buildings must be taken out with outlines. Flown at 108 of the map's 112 neighbourhoods; not at Big White, Beaverdell, Carmi or Lumby |
| [Canopy Height Maps v2](https://registry.opendata.aws/dataforgood-fb-forestsv2/), used at Knox Mountain: tested | pictures of 4 May or 27 July 2020 in the ten trial areas; part of Kettle Valley not looked up | 1.2 m, a machine's estimate | CC BY 4.0 | **As a second opinion.** The totals are near the laser's, but only about half of the laser's canopy is canopy here too, place for place |
| [ESA WorldCover](https://esa-worldcover.org/): tested | 2021 (the map uses 2020) | 10 m, a cell is all tree or none | CC BY 4.0 | **No.** It calls gardens woods: 52% for Wilden, twice the laser's figure |
| The City's own canopy survey | 2024 strategy | not known | not found as open data | Read, by a search. See below |

## The trial

**Method.** From the laser survey, a square metre counts as canopy where something stands 2.5 m or more above the ground. Taken out: the City's building outlines and 1 m round them, spots under 4 square metres, and the lake. What is left is divided by the area's land.
The canopy height map is taken from 3 m up, and WorldCover's class of trees as it is, both without taking anything out. The outlines of the areas are those of `areas.geojson`.

| Area | Land, km² | **Laser, 2018** | Canopy height map, 2020 | WorldCover, 2021 |
|---|---|---|---|---|
| Downtown Kelowna | 1.3 | **14%** | 12% | 13% |
| Capri Landmark | 1.0 | **16%** | 14% | 15% |
| Pandosy Village | 1.6 | **18%** | 16% | 17% |
| North End | 2.9 | **16%** | 12% | 22% |
| Rutland | 11.3 | **16%** | 14% | 24% |
| Glenmore | 4.1 | **15%** | 15% | 26% |
| Lower Mission | 3.4 | **22%** | 19% | 38% |
| Kettle Valley | 2.9 | **14%** | 10% | 33% |
| Black Mountain | 3.7 | **19%** | 15% | 32% |
| Wilden | 2.9 | **26%** | 21% | 52% |

**The error, tested three ways:**

- **By eye.** 180 points in six of the areas were looked at on the Regional District's air photographs of 2018, without knowing what the laser had said. The photographs were read once, by the agent that wrote this. By eye 19% of the ground is under trees, give or take 5. The laser says 17%.
  Of 60 points the laser called canopy, 44 were trees. The others were mostly edges of roofs and things on them. Of 120 it called open, 10 were trees. The two faults nearly cancel. 24 points were hard to tell: with all of them counted against or for, the figure by eye runs from 14% to 24%.
- **By the rule chosen.** From 2 m up instead of 2.5 the figures rise by 2 to 3 points; from 3 m up they fall by 2 to 3. With 2 m taken off round buildings instead of 1, they fall by about 1.
- **By the second source.** It runs from the same to 5 points lower.

So: **about 5 points either way for the areas together.** For one area alone it was not tested well enough: 30 points each are too few. In Glenmore they gave 29% against the laser's 15%, because 4 of 20 open points were trees, two of them 2.2 m tall; in Downtown 11% against 14%. One area may be further off than 5 points. The order of the areas is surer than the numbers. Lower Mission and Wilden are the greenest of the ten in both sources.

**What else pulls it off:** the low land was flown in about April 2018, says `terrain.py`, before the leaves were out, so the laser may miss thin crowns (judgement). Orchards count as canopy where they are tall enough; vines do not. Trees felled, burned or planted since 2018 are not in it.

**Beside the City's own figures.** Newspapers quote the City's urban forest strategy of 2024: 12% in the Urban Centres, 10% in the Gateway, 22% for the city without the Agricultural Land Reserve; about 78% of the trees stand on private land. **Read, by a search**: the strategy itself was not opened.
The trial's method, on the City's own outlines of those districts, gives 15% for the Urban Centres, 14% for the Gateway and 17% for the Core Area. That is 3 and 4 points above the City, within the error, and on the high side.

## Can a press on a tree tell its kind?

**Yes, for the City's trees.** Trees are drawn in bulk and the drawing does not know which is which. But the list and the map share their places, so the place is the key.

- **How to match.** Tested on the map release that is installed: 24,544 of the 24,564 listed trees (99.9%) have a drawn tree within 10 cm. Why the 20 others are missing was not looked into; the bake leaves out trees that would grow through a landmark's model. *(On the map `b09792fd81` 88 are missing: since then it also leaves out trees in the water or more than a metre inside a building. They have no card.)* No drawn tree that is not on the list stands within 3 m of one that is.
- **Trees close together.** 2% have another listed tree within 1 m. The nearest is taken. In 17 pairs closer than 50 cm the two have different names: there the card names both.
- **What the press hits.** A crown is metres wide and stands above the ground, so the point on the ground behind it may lie far from the trunk. The line of sight has to be held against the listed trees near it, each a post as tall as it is drawn.
- **Where it stands in the order.** After marks and vehicles, and against a building by which is nearer, as a planned building is. Only close up, and only with the Trees layer on.

**The size**, written as a trial file with each tree's place to 10 cm, kind, trunk and year of inventory, and a table of 504 kinds:

| Way | Largest file, compressed | All together |
|---|---|---|
| One file | 118 kB | 118 kB (381 kB unpacked) |
| Squares of 8 km | 42 kB | 118 kB in 10 files |
| **Squares of 4 km** | **24 kB** | **122 kB in 19 files** |
| Squares of 1 km, as the map's | 5 kB | 135 kB in 140 files |

The table of kinds is 4 kB more, once, in the ways with squares. One file breaks the limit of 70 kB for what is fetched on request (`weight.test.ts`). Squares of 4 km keep it well.

**How to say it:**

| | Words |
|---|---|
| Kind, species recorded | "Norway maple, *Acer platanoides*. Recorded by the City of Kelowna" |
| Kind, only the genus | "Pine. The City does not record the species" |
| Trunk | "Trunk 34 cm across, recorded in 2024", or "date not known" |
| Height | "About 11 m, **estimated** from the trunk" |
| Age, health | nothing |
| A tree that is not on the list | no card. Its place and kind are our estimate, and a card would lend it a certainty it has not |

## Building it

Each step stands alone. None but the last needs a map release. **Steps 1 to 3 were built on 30 December 2026** ([Q104](WORK-QUEUE.md#q104)).

| | Step | Files | Release |
|---|---|---|---|
| 1 | **The index.** A script writes the 19 squares and the table of kinds; a test counts them and holds each to its limit | new `cities/kelowna/bake/treelist.py`, `cities/kelowna/static/city/trees/`, `cities/kelowna/tests/weight.test.ts` (it does not look in that folder yet), `registry/sources.json` | no |
| 2 | **The card**, fetched at the first press on a tree, as the bus stops do it | new `web/src/live/citytrees.ts` with a test | no |
| 3 | **The press.** A tree takes its place in the order | `web/src/ui/pick.ts`, `web/src/main.ts`, `tests/pick.test.ts`, `ARCHITECTURE.md`: shared, so Boston's checks as well | no |
| 4 | **The canopy figures.** The trial's method as a script, for Kelowna's neighbourhoods, with 200 points by eye in each, which should give an error of 4 to 5 points. Each area shows the error of its own check; where that is more than 5 points, or the laser lies outside it, the area stays blank | new `cities/kelowna/bake/canopy.py`, `cities/kelowna/static/city/canopy.json`, the registry | no |
| 5 | **Showing them**: one line where a neighbourhood is opened: "About 16% under trees in 2018, give or take 5 points" (the error is the area's own), with its method behind it | `web/src/ui/app.ts` | no |
| 6 | **Penticton's trees** on the map | `cities/kelowna/bake/trees.py`, the registry | **yes** |

**Blank, not zero.** An area has no figure, and says "not known", where the laser was not flown, where no outlines of buildings good enough to take out are at hand, and where the check by eye was not done. That is every area outside Kelowna at first. Reserve land gets no figure until its community has been asked (PD-13).

**To look at**: Bernard Avenue and a street in Wilden, in summer and in winter, on a phone and a desktop.

## What the user has to decide

| Question | Recommendation |
|---|---|
| Build the press on a tree (steps 1 to 3)? | **Yes, first.** The data is open, the match is nearly whole, and it needs no release |
| Should trees that are not on the list answer a press? | **No.** Only recorded trees have a card |
| Show a canopy figure of our own (steps 4 and 5)? | **Yes, but after steps 1 to 3 and the check in each area.** In whole numbers, with the year and the error, never as a coloured map: colours would make 14% and 16% look different, and they are not |
| Ask the City whether its own canopy survey can be had as open data? | **Yes, by the user.** It is newer or better checked than ours may ever be. If it comes, it takes the place of step 4 |
| Open `services1.arcgis.com` and Penticton's open data site to this environment? | **Yes**, for Penticton's trees and their terms. Step 6 waits for both |

## What was not done

- The City's strategy and its licence page, and the open data sites of Penticton, Vernon, West Kelowna and Lake Country, were not opened.
- No tree was visited or compared with a photograph to see whether the City's name for it is right.
- The trial was made for ten areas and three districts of Kelowna, for none of the other towns.
- Change over the years was not tried. The two canopy sources differ by more than two years of growth would.
- The terms of the Regional District's air photographs were not read. They were looked at to check the trial, and nothing of them is kept or shown.
