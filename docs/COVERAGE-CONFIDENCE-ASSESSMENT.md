# Where the map knows much, and where little

Assessment for [Q091](WORK-QUEUE.md#q091), [MAP-052](PRODUCT-BACKLOG.md#map-052--data-coverage-and-confidence-indicators). Made on 30 December 2026 from the figures of [the coverage audit](COVERAGE-AUDIT.md), which measured the map of 29 December. Nothing in the application was changed for it.

**Steps 1 to 4 were built the same day** ([Q113](WORK-QUEUE.md#q113)). The audit was run again on the live map, without the land on reserves and with the heights of the North End and Pandosy Village compared, so the tables here are of the run before.
With the map of Skaha Lake's own level, later the same day, South Penticton's water is no longer low, and its ground and that of Penticton Airport are high.
The rule is `cities/kelowna/audit/known.py`, and its words are for 102 areas. What came out otherwise than planned: the file is fetched when an area is picked, since the page can only then know whether there is a line to show; names of places have no
confidence, since it was "medium" everywhere; a figure is rounded before it is judged, so that the word fits the number beside it; the streets are not told, as they are compared with the Province's Digital Road Atlas, whose licence is "Access Only"; and the weather counts three readings, the air's temperature, the wind and the air quality, by the limits of the panel Conditions.

Words used here: **counted** means that a script read it from the audit's own files for this document. **Proposed** is a judgement made here. "Observed", "recorded" and "estimated" mean what [DATA-TRUST.md](DATA-TRUST.md#the-one-proposed) says.

## What to know first

1. **A rule of two answers works.** Coverage: is there data here? Confidence: how sure is it? A script ran it over 106 areas and eight groups of things. Every low answer comes with its reason in words.
2. **What is low is low for a whole town, seldom for one area.** Street lights are low in 67 areas, trees in 55, building heights in 47, the ground in 14. 46 of the 47 for buildings lie outside the City of Kelowna, because the City's survey ends there.
3. **"Not known" is seldom the answer, and it is a different one.** The four places that the laser survey did not reach have it for trees, and 11 areas have it for the weather, because no station is near.
4. **It misleads in some places.** Downtown Kelowna looks middling, a quiet shore looks good, and 24 areas stand within 20 cm of the line between medium and low for buildings. [Where it misleads](#where-it-misleads) has them all.
5. **Words first, a shade perhaps later.** Words on the place somebody picks cost nothing until asked for, then about 5 kB. A shade over the land would mostly draw the borders of the towns, and a gap in it would point at the reserves.

## What the user has to decide

| | Question | Recommended |
|---|---|---|
| D1 | The rule below, with its two sentences for visitors? | Yes |
| D2 | Words on a picked place first, or a hatched layer first? | Words. The hatching only if visitors ask where on the map it is low |
| D3 | Which areas get no words? | The six that are reserves or stand largely on one, until their communities have answered (PD-13), and with them the four that have fewer than 100 buildings (BX Creek Estates, Ewings Landing, Joe Rich, SilverStar), where a share means little. So a place without words says nothing about why |
| D4 | The audit's own document grades those six as well. Take them out when it is next run? | Yes. It is a paper for planning, but it is public |
| D5 | Where does "low" begin for building heights? | At 2 m, with the metres always beside the word. The number says more than the word where an area lies close to the line |
| D6 | Say "completeness not known" under each of the many layers that nobody has compared? | No: once, in a sentence at the foot of the Layers panel. Said fifty times it is noise |

## What is known today

### By area

The audit has 116 pieces of land: 112 areas and four stretches between them. For each it holds more than 60 figures and ten grades (`measures.json`, `grades.csv`). `grade.py --check` said on 30 December 2026 that grades and figures agree.

| Aspect in the audit | A | B | C | D | E | could not be graded | none there |
|---|---|---|---|---|---|---|---|
| Outlines | 2 | 63 | 47 | 0 | 0 | 0 | 0 |
| Heights | 2 | 23 | 46 | 41 | 0 | 0 | 0 |
| Streets | 7 | 99 | 3 | 3 | 0 | 0 | 0 |
| Lights | 28 | 0 | 76 | 0 | 0 | 7 | 1 |
| Trees | 5 | 7 | 33 | 47 | 16 | 4 | 0 |
| Ground | 25 | 17 | 45 | 18 | 3 | 4 | 0 |
| Water | 0 | 40 | 4 | 0 | 34 | 0 | 34 |
| Places | 8 | 15 | 18 | 13 | 6 | 0 | 52 |
| Instruments | 16 | 19 | 27 | 17 | 33 | 0 | 0 |
| Close-up | 6 | 2 | 25 | 20 | 59 | 0 | 0 |

These grades mix the two questions. A "D" for heights means "a guess", a "D" for places means "missing". That is right for planning work, and of no use to a visitor.

### By layer

The Layers panel can have 61 rows in this city (`cities/kelowna/tests/layers.txt`). Counted with the source records, each row by the surest way it is known:

| Surest basis | Rows | What can be said of confidence today | What can be said of coverage |
|---|---|---|---|
| Observed | 14 | the panel says whether it is current, late or stopped | how far the next instrument is, for some |
| Recorded | 33 | the source and, for most, its date. Nobody has compared most of them with a second source | **not known** for nearly all. Six say "Kelowna only" or are the City of Kelowna's pipes |
| Estimated | 5 | wind and air temperature fade away from the stations. The clouds and the two for satellites have no measure | wind and temperature only near stations; the others everywhere |
| Scheduled | 6 | timetables with their dates | whole, for the three bus systems |
| Historical | 2 | the source's own | not known |
| Simulated | 1 | none is due: nothing real stands behind it | none is due |

**The figures by area and the rows of the panel hardly meet.** Of the eight groups below, five have no row at all: ground, buildings, streets, street lights and names cannot be switched. So the panel is the wrong place for most of what the audit knows.

### Where the page already does this

- **Wind** (`trust` in `web/src/live/field.ts`): all of it within 5 km of a station, none beyond 13 km, and less with height above it. Air temperature has reaches of its own. What is drawn fades with it.
- **Places side by side** (`LIMITS` in `web/src/live/conditions.ts`): which station may speak for a place, by distance and height, with the reason for each limit. Where none may, the panel says so. An estimate is told only where it is trusted by half or more.
- **Layers and cards** (`web/src/live/trust.ts`): source, basis and age. Nothing about where on the map.

## The rule

### For a visitor

> Coverage is how much of what is really there has data on this map. Confidence is high where it was measured or a second source agrees, low where it is far off or filled in by a rule, and "not known" where nobody could check.

### In full

Asked for each area and each of eight groups, never for an area as a whole and never for the map.

**Coverage**

| Answer | When |
|---|---|
| Well covered | at least three quarters of what a list or survey says is there |
| Covered in part | a quarter to three quarters |
| Little or nothing | less than a quarter |
| Not known | no list says what is there, or it names too few to tell |
| None here | the place has none: no creek and no lake |

**Confidence**: the first line that fits.

| | Case | Answer |
|---|---|---|
| 1 | nothing of it is drawn here, or there is none | no answer: there is nothing to be sure of |
| 2 | compared here with a second source, and at least half of it was compared | by how far off it is: close is **high**, between is **medium**, far is **low**. What is estimated is never high |
| 3 | not compared, and measured by a survey or an instrument | **high** |
| 4 | not compared, and recorded: mapped or listed by somebody | **medium** |
| 5 | not compared, and estimated from something seen here, such as a picture | **not known** |
| 6 | not compared, and filled in by a rule alone | **low** |

What an area's data is made of is what more than half of it is made of. Low and not known differ so: **low** means we know that it is a guess or that it is off. **Not known** means that it may well be right.

### The eight groups

The limits are proposed. Those for trees and names follow the audit's own; those for the weather are the page's.

| Group | Coverage counts | Compared with | Close | Far |
|---|---|---|---|---|
| Ground | everywhere, always | the laser survey of 2018 | 1 m | 3 m, a storey |
| Buildings | those with a height of their own, not a default | the laser survey | 1 m | 2 m |
| Streets | share of the Province's road atlas that is drawn | the share of what is drawn that the atlas confirms | 90% | under 75% |
| Street lights | the City of Kelowna's list; 3 to 8 to the km, mapped by hand, count as in part; with fewer, both answers are not known | nothing | | |
| Trees by the houses | drawn, against the treetops the laser saw | the same count | within a quarter, and most from a list | estimated, and more than half too few or too many |
| Water | lakes and larger creeks drawn, of the Province's | lake levels, where the laser has them. Never high: depths are estimates | | 3 m |
| Names of places | sights whose name is on the map, where the list has three or more | nothing | | |
| Weather and readings | how many of five kinds are near: weather, gauge, camera, air quality, bus. Four or five is well, two or three in part | distance to the nearest weather station | 5 km | beyond 9 km **not known**, as the page tells no wind there |

Three things that the lines above need:

- **A source cannot confirm itself.** In 36 of the 106 areas the drawn ground is the laser survey. There line 3 holds, not line 2.
- **A record is not wrong for being incomplete.** Where most trees come from a list and there are too few of them, coverage falls and confidence stays at medium. An estimate that has half the trees has failed.
- **"Close-up" is left out.** The audit grades how finely an area is drawn. That is about effort, not about what is known.

## The rule, run

A script read `measures.json`, the regions in [GEOGRAPHIC-PROGRAMME.md](GEOGRAPHIC-PROGRAMME.md#the-areas) and `bake.json`. It is not kept in the repository; the tables above are all of its logic. It ran over **106 of the 112 areas**. Six were left out: [see below](#reserves).

### Coverage by region

How many areas are well covered / in part / little or nothing / not known. Where the four do not add up to the number of areas, the others have none of it.

| Region | Areas | Ground | Buildings | Streets | Street lights | Trees | Water | Names | Weather |
|---|---|---|---|---|---|---|---|---|---|
| North Okanagan | 28 | 28/0/0/0 | 7/12/9/0 | 28/0/0/0 | 0/0/28/0 | 8/12/7/1 | 5/1/10/0 | 1/5/1/21 | 17/5/6/0 |
| Lake Country | 6 | 6/0/0/0 | 5/1/0/0 | 6/0/0/0 | 0/0/6/0 | 2/4/0/0 | 3/0/2/0 | 1/3/0/2 | 2/1/3/0 |
| Central Kelowna | 33 | 33/0/0/0 | 31/2/0/0 | 33/0/0/0 | 28/3/0/2 | 7/25/1/0 | 13/0/5/0 | 3/15/3/12 | 14/11/8/0 |
| Westside | 17 | 17/0/0/0 | 13/4/0/0 | 17/0/0/0 | 0/0/15/2 | 4/11/2/0 | 10/0/4/0 | 3/6/0/8 | 1/10/6/0 |
| Peachland | 2 | 2/0/0/0 | 2/0/0/0 | 2/0/0/0 | 0/0/2/0 | 0/2/0/0 | 0/0/2/0 | 0/2/0/0 | 0/1/1/0 |
| Summerland | 6 | 6/0/0/0 | 0/1/5/0 | 6/0/0/0 | 0/0/4/2 | 0/6/0/0 | 3/0/2/0 | 1/3/0/2 | 0/4/2/0 |
| Penticton and South Okanagan | 9 | 9/0/0/0 | 0/5/4/0 | 9/0/0/0 | 0/0/9/0 | 1/5/3/0 | 5/1/3/0 | 1/6/1/1 | 0/9/0/0 |
| Mountains and rural | 5 | 5/0/0/0 | 0/3/2/0 | 5/0/0/0 | 0/0/3/2 | 2/0/0/3 | 1/0/2/0 | 0/0/2/3 | 0/0/5/0 |
| **All** | 106 | 106/0/0/0 | 58/28/20/0 | 106/0/0/0 | 28/3/67/8 | 24/65/13/4 | 40/2/30/0 | 10/40/7/49 | 34/41/31/0 |

### Confidence by region

How many areas are high / medium / low / not known. The others have none, or nothing drawn.

| Region | Areas | Ground | Buildings | Streets | Street lights | Trees | Water | Names | Weather |
|---|---|---|---|---|---|---|---|---|---|
| North Okanagan | 28 | 27/1/0/0 | 0/11/16/1 | 28/0/0/0 | 0/0/28/0 | 0/14/13/1 | 0/8/0/0 | 0/24/0/0 | 22/4/0/2 |
| Lake Country | 6 | 2/4/0/0 | 0/6/0/0 | 6/0/0/0 | 0/0/6/0 | 0/5/1/0 | 0/4/0/0 | 0/5/0/0 | 4/2/0/0 |
| Central Kelowna | 33 | 11/11/11/0 | 25/7/1/0 | 33/0/0/0 | 0/31/0/2 | 3/13/17/0 | 0/15/0/0 | 0/32/0/0 | 30/3/0/0 |
| Westside | 17 | 0/14/3/0 | 0/8/9/0 | 17/0/0/0 | 0/0/15/2 | 0/6/11/0 | 0/12/0/0 | 0/12/0/0 | 8/6/0/3 |
| Peachland | 2 | 0/2/0/0 | 0/1/1/0 | 2/0/0/0 | 0/0/2/0 | 0/1/1/0 | 0/2/0/0 | 0/2/0/0 | 0/1/0/1 |
| Summerland | 6 | 0/6/0/0 | 0/0/6/0 | 5/1/0/0 | 0/0/4/2 | 0/1/5/0 | 0/4/0/0 | 0/5/0/0 | 5/1/0/0 |
| Penticton and South Okanagan | 9 | 1/8/0/0 | 0/0/9/0 | 9/0/0/0 | 0/0/9/0 | 0/3/6/0 | 0/6/1/0 | 0/9/0/0 | 9/0/0/0 |
| Mountains and rural | 5 | 1/4/0/0 | 0/0/5/0 | 5/0/0/0 | 0/0/3/2 | 0/1/1/3 | 0/2/0/0 | 0/4/0/0 | 0/0/0/5 |
| **All** | 106 | 42/50/14/0 | 25/33/47/1 | 105/1/0/0 | 0/31/67/8 | 3/44/55/4 | 0/53/1/0 | 0/93/0/0 | 78/17/0/11 |

13 areas have no low answer at all. 26 answers are "well covered" and "low" at once, 14 of them for the ground: there is data everywhere, and some of it is wrong. That is why there are two answers.

### The lowest areas

The 28 areas with three low answers or more of eight. This is a count for planning and not a score, and is not for the page. Each has the same reason for its street lights: no list of them is known here, and the map sets them at even spaces.

| Area | Region | Buildings: heights usually off by | Trees by the houses: drawn, of those seen by the laser | Also low |
|---|---|---|---|---|
| Alexis Park | North Okanagan | 2.1 m; 17% have one of their own | 321 of 1,507 |  |
| BX Creek Estates | North Okanagan | 2.0 m; 58% have one of their own | 98 of 203 |  |
| East Hill | North Okanagan | 2.3 m; 33% have one of their own | 1,135 of 4,190 |  |
| Mission Hill | North Okanagan | 2.1 m; 16% have one of their own | 183 of 1,864 |  |
| Okanagan Landing | North Okanagan | 2.2 m; 42% have one of their own | 1,883 of 3,991 |  |
| Polson | North Okanagan | 2.1 m; 23% have one of their own | 177 of 1,576 |  |
| Roxborough by the Creek | North Okanagan | 2.1 m; 60% have one of their own | 272 of 617 |  |
| The Cliffs | North Okanagan | 2.4 m; 7% have one of their own | 139 of 462 |  |
| West Vernon | North Okanagan | 2.7 m; 12% have one of their own | 98 of 885 |  |
| Boucherie Centre | Westside | 2.7 m; 47% have one of their own | 493 of 2,301 |  |
| Casa Loma | Westside | 2.3 m; 67% have one of their own | 405 of 1,434 |  |
| La Casa | Westside | 2.0 m; 85% have one of their own | 169 of 348 |  |
| Lakeview Heights | Westside | 2.3 m; 69% have one of their own | 783 of 3,066 |  |
| Shannon Lake | Westside | 2.1 m; 77% have one of their own | 957 of 3,243 |  |
| Smith Creek | Westside | 2.1 m; 77% have one of their own | 913 of 2,464 |  |
| South Boucherie | Westside | 2.2 m; 93% have one of their own | 756 of 2,090 |  |
| West Kelowna Estates / Rose Valley | Westside | 2.3 m; 90% have one of their own | 1,969 of 4,773 |  |
| Trépanier | Peachland | 2.3 m; 81% have one of their own | 1,143 of 3,165 |  |
| Crescent Beach | Summerland | 3.1 m; 19% have one of their own | 700 of 1,975 |  |
| Prairie Valley | Summerland | 2.7 m; 17% have one of their own | 1,095 of 3,326 |  |
| Summerland | Summerland | 2.8 m; 16% have one of their own | 1,824 of 7,146 |  |
| Trout Creek | Summerland | 3.0 m; 18% have one of their own | 1,322 of 2,812 |  |
| Naramata | Penticton and South Okanagan | 2.4 m; 20% have one of their own | 1,777 of 4,456 |  |
| Penticton Airport | Penticton and South Okanagan | 2.5 m; 41% have one of their own | 32 of 905 |  |
| Redlands | Penticton and South Okanagan | 2.8 m; 23% have one of their own | 834 of 3,230 |  |
| South Penticton | Penticton and South Okanagan | 3.2 m; 21% have one of their own | 589 of 1,872 | water: Skaha Lake is drawn about 4 m too high |
| West Bench | Penticton and South Okanagan | 2.5 m; 41% have one of their own | 1,052 of 2,709 |  |
| Wiltse | Penticton and South Okanagan | 2.4 m; 33% have one of their own | 864 of 4,039 |  |

### Every low answer, with its reason

- **Ground, 14 areas**: coarse elevation tiles, usually this far off. Ewings Landing 5.1 m, Ellison 4.7 m, Wilson Landing 4.6 m, Kirschner Mountain 4.3 m, Fintry 4.2 m, Kelowna Airport 3.9 m, Gallagher's Canyon 3.8 m, Tower Ranch 3.6 m, Southridge 3.5 m, Black Mountain 3.4 m, McKinley Landing 3.3 m, Wilden 3.2 m, Quail Ridge 3.1 m, Upper Mission 3.0 m.
- **Buildings, 47 areas**: heights usually this far off, most of them defaults or a machine's estimate. South Penticton 3.2 m, Garnet Valley 3.2 m, Crescent Beach 3.1 m, Trout Creek 3.0 m, SilverStar 3.0 m, Redlands 2.8 m, Summerland 2.8 m, West Vernon 2.7 m, Prairie Valley 2.7 m, Boucherie Centre 2.7 m, Poplar Grove 2.6 m, Faulder 2.6 m, Penticton 2.6 m, Uplands 2.5 m, Penticton Airport 2.5 m, West Bench 2.5 m, Naramata 2.4 m, The Cliffs 2.4 m, McKinley Beach 2.4 m, Wiltse 2.4 m, Predator Ridge 2.3 m, West Kelowna Estates / Rose Valley 2.3 m, Blue Jay 2.3 m, East Hill 2.3 m, Trépanier 2.3 m, Casa Loma 2.3 m, Lakeview Heights 2.3 m, Lavington 2.3 m, Downtown Vernon 2.2 m, Kedleston 2.2 m, Glenrosa 2.2 m, Okanagan Landing 2.2 m, South Boucherie 2.2 m, Ellison Landing 2.2 m, Joe Rich 2.2 m, Beachcomber Bay 2.1 m, Roxborough by the Creek 2.1 m, Shannon Lake 2.1 m, Mission Hill 2.1 m, Smith Creek 2.1 m, Polson 2.1 m, Alexis Park 2.1 m, BX Creek Estates 2.0 m, La Casa 2.0 m. In Beaverdell, Big White and Carmi no survey could be compared, and more than half of the heights are defaults.
- **Trees, 55 areas**: most are estimated, and this share of the treetops by the houses is drawn. Amblands 2%, Penticton Airport 4%, Mission Hill 10%, Tower Ranch 10%, The Terraces 11%, West Vernon 11%, Polson 11%, Alexis Park 21%, Wiltse 21%, Boucherie Centre 21%, Westbank Centre 25%, Summerland 26%, Lakeview Heights 26%, Redlands 26%, UBC Okanagan 26%, East Hill 27%, Casa Loma 28%, Shannon Lake 30%, The Cliffs 30%, Middleton Mountain 31%, South Penticton 31%, East Kelowna 32%, Black Mountain 32%, Prairie Valley 33%, McKinley Beach 34%, Crescent Beach 35%, Lower Mission 36%, Trépanier 36%, South Boucherie 36%, Smith Creek 37%, Braeloch 37%, Garnet Valley 38%, Okanagan Mission 38%, Ellison 38%, Harwood 39%, West Bench 39%, Kirschner Mountain 39%, North Kelowna 40%, Naramata 40%, Green Bay 40%, West Kelowna Estates / Rose Valley 41%, Quail Ridge 42%, Crawford 43%, Kelowna Airport 44%, Roxborough by the Creek 44%, Lakestone 45%, McKinley Landing 46%, Trout Creek 47%, Okanagan Landing 47%, BX Creek Estates 48%, La Casa 49%, Dilworth Mountain 49%, Southeast Kelowna 49%, Wilson Landing 50%; and too many in Joe Rich, 179%.
- **Street lights, 67 areas**: set at even spaces by the map: all 28 in North Okanagan, all 6 in Lake Country, 15 in Westside, all 2 in Peachland, 4 in Summerland, all 9 in Penticton and South Okanagan, 3 in Mountains and rural.
- **Water, one area**: South Penticton, because Skaha Lake is drawn about 4 m too high.

### Every "not known" in confidence

- **Trees**: Beaverdell, Big White, Carmi, Lumby. No laser survey.
- **Buildings**: Lumby. Most heights are a machine's estimate, and no survey can check them.
- **Street lights**: Carmi, Ellison, Faulder, Garnet Valley, Joe Rich, Kelowna Airport, Killiney Beach, Wilson Landing. Hardly any are drawn, and nothing says whether there are any.
- **Weather and readings**: Beaverdell, Big White, Carmi, Ellison Landing, Ewings Landing, Fintry, Joe Rich, Killiney Beach, Peachland, SilverStar, The Commonage. The nearest weather station is more than 9 km away.

### The land between

The rule was tried on the audit's four stretches as well. The hills come out low for the ground (3.8 m off) and in part for water (267 of 268 lakes, 12 of 368 km of larger creek). But one answer for 5,000 km² of hills helps nobody, only some of it was compared, and there are reserves in it. **Proposed: no answer there**, only that it has not been rated.

## Does it make sense?

### Downtown Kelowna beside Joe Rich

| Coverage, **confidence** | Downtown Kelowna | Joe Rich |
|---|---|---|
| Ground | well, **high**: from the laser survey of 2018 | well, **high**: from coarse elevation tiles, usually 1.0 m off |
| Buildings | in part, **medium**: 55% have a height of their own; heights usually 1.2 m off | in part, **low**: 67% have a height of their own; heights usually 2.2 m off |
| Streets | well, **high**: 100% of the Province's streets are drawn; it confirms 100% of what is drawn | well, **high**: 82% of the Province's streets are drawn; it confirms 100% of what is drawn |
| Street lights | well, **medium**: from the City's list, not compared | not known, **not known**: under 1 km of street |
| Trees | well, **medium**: 1,293 drawn by the houses, 777 seen by the laser; most from a list | well, **low**: 364 drawn by the houses, 203 seen by the laser; most estimated |
| Water | well, **medium**: the shore of the lake drawn | little, **medium**: 0.1 of 0.8 km of larger creek drawn |
| Names | in part, **medium**: 30 of 51 sights named | not known, **medium**: 0 sights in the list, too few to say |
| Weather | well, **high**: 5 of 5 kinds near; weather station 3.8 km away | little, **not known**: 0 of 5 kinds near; weather station 16.5 km away |

The difference is right where it matters: downtown the ground is surveyed, the lamps are the City's own and instruments are near. In Joe Rich the trees and heights are guesses, and nobody measures the weather. Two answers are right only on paper:

- Joe Rich gets "high" for its ground by one centimetre: 0.99 m, and the line is at 1 m.
- Its area is 41 hectares with 39 buildings and 1.1 km of street. The valley that people call Joe Rich is far larger, and about that the answer says nothing.

### Where it misleads

1. **Downtown looks middling.** Its heights are "in part, medium": 230 of 516 buildings have a default, and high buildings are off by more. Yet it is one of the best drawn places on the map. It has 51 sights to name and Joe Rich none, so only downtown can fall short.
2. **A quiet place looks good.** Killiney Beach has no low answer, since little there can fail. Its trees are "medium" because their number fits (1,911 drawn, 1,830 seen). Not one of them stands for a real tree. Penticton, with far more data, has two low answers.
3. **The lines are sharp, the land is not.** For buildings, 24 areas lie between 1.8 and 2.2 m. With the line at 1.8 m, 57 areas are low; at 2.2 m, 33; at 2.5 m, 16. With the ground's line at 2.5 m, 24 are low and not 14. In West Kelowna, Westbank Centre (1.98 m) is medium and Smith Creek (2.11 m) low, for no reason that anybody could see.
4. **It draws the towns' borders.** If each area is given the commonest answer of its town, that is right for 92% of them for street lights and 74% for buildings. The finer picture promises more than it holds.
5. **The survey is from 2018.** In McKinley Beach 224 of 499 buildings did not stand then. The comparison is silent about them, and it can hold a new tree for a mistake.
6. **Names of places are always "medium"**, wherever the map has any. That says nothing, so only the coverage should be shown there.
7. **Streets are "high" nearly everywhere** (105 of 106). That is good news and true. It speaks of where they run, not of kerbs, lanes or names.
8. **The first run was wrong, and the rule had to change.** The North End and Pandosy Village came out low for buildings, though the City surveyed nearly all of theirs. The audit can compare only 44 of the North End's 1,650 heights there, the leftover ones. Hence "at least half of it was compared". The audit's column `height_off_m` misleads for these two in the same way.

What surprised and is right: 9 of the 14 areas with low ground are in the City of Kelowna, the city with the best data. They lie on its hills.

## How it could be shown

| | What | Off | On | For | Against |
|---|---|---|---|---|---|
| **a** | **Words on the place somebody picks**, under Places, beside the sentence on its outline: a closed line "What the map knows here", with the groups inside | about 0.7 kB of program | 4.7 kB, fetched once | says why, needs no colour, reads aloud | one place at a time |
| b | Hatching over the land for one group at a time, only where it is low | about 1.6 kB more of program | the same file; the outlines are there already | seen at a glance | points 3 and 4 above; the land carries one picture at a time, so it takes the place of the radar, the temperature or the burned land |
| c | A word under each layer in the panel | next to nothing | nothing | where people look | most layers would say "not known" |

How the sizes were found: the file for 106 areas with all its sentences is 59 kB, 4.7 kB compressed; as codes and figures, 10 kB and 3.3 kB. The sentences are worth the 1.4 kB: nothing has to be put together on the page. The program for a. was written as a trial and compressed. That for b. is the size of `burned.ts`, which paints areas on the land in the same way. The limit for what a panel may fetch is 70 kB ([PERFORMANCE.md](PERFORMANCE.md#limits)).

**Recommended: a.** Nothing is fetched until a place is picked and its line is opened. In it, for each group:

- the group, its coverage, its confidence in a word, and the reason with its figure: "Buildings: covered in part. Confidence: low. 29% have a height of their own; heights usually 2.6 m off."
- at the top the two sentences of the rule, at the foot the dates: compared on 29 December 2026 with a survey of 2018.
- no total, no stars, no colour alone, and no order of best and worst.

The **weather** does not belong in the file. Stations fall silent, and the page knows that. Its answer can be worked out on the page by the functions that serve "Places side by side", which count height as well.

**If b. is built one day**: hatch only "low". Land that is high, medium, not known or not rated stays bare, and the key says so. Then a bare place tells nothing about itself.

### Reserves

[The rule for First Nations](GEOGRAPHIC-PROGRAMME.md#first-nations) says that nothing is added about a reserve until its community has answered. It does not speak of grades. This document reads it so: **no reserve is rated, and nothing on the page shows that one was left out.** So:

- **Left out before anything was counted**: the areas whose kind is "reserve" in the programme's table, and those with a quarter or more of their outline on one. That makes six. No answer of the rule holds them. The audit's own table at the top does, since it counts all 112 areas (D4).
- **The file has no entry for them and no list of who is missing.** The page shows no line there, as for the land between and for places that are too small to rate (D3).
- **No shade by area for now.** Shading every area but these would draw their outline as a gap. Hatching only what is low, as above, leaves many places bare, and not only them.
- **Five more areas have between 2% and 19% of their outline on a reserve.** They are in the tables, and the audit cannot take that part out of their figures yet. Step 1 does that, before anything is shown. Until then they get no hatching either, since it would run over that land or stop at its border.

## Steps

Each is small and needs a yes of its own. None needs a map release. S is a day's work or less for one session.

| | Step | Files | Size | Seen |
|---|---|---|---|---|
| 1 | **Two repairs to the audit**: heights compared in the neighbourhoods drawn from the City's outlines; land on reserves left out of the figures. Then the audit is run again (D4) | `cities/kelowna/audit/measure.py`, `grade.py`, `measures.json`, `grades.csv`, `docs/COVERAGE-AUDIT.md` | S, and the survey's download | nothing |
| 2 | **The rule as a script** beside the audit, with a test: every low answer has a reason, no place that is to be left out is in the file, and the numbers agree with `measures.json` | new `cities/kelowna/audit/known.py`; `cities/kelowna/audit/test_audit.py`; made by it: `cities/kelowna/static/city/coverage.json` | S | nothing |
| 3 | **The words on a picked place** | new `web/src/live/coverage.ts` and `web/src/ui/coverage.ts`; one line each in `web/src/ui/app.ts` (`renderViews`) and `shared/city.ts`; a switch in `cities/kelowna/city.json`; a few lines in `web/src/style.css`; new `tests/coverage.test.ts` | S | yes, in Kelowna's city only |
| 4 | **The weather's answer from the stations of the moment** | `web/src/ui/coverage.ts`, with `speaks` and `LIMITS` of `web/src/live/conditions.ts` as they are | S | yes |
| 5 | **The sentence in the Layers panel** (D6), and "Kelowna only" from the source record, not from a hand-written note | `shared/model.ts` (one optional field), `cities/kelowna/registry/sources.json`, `web/src/live/trust.ts`, `web/src/ui/layers-panel.ts` | S | yes |
| 6 | **Hatching**, only if D2 says so later | new `web/src/live/hatch.ts`; `web/src/main.ts` (`radar()`), `web/src/ui/keys.ts`, `web/src/ui/pick.ts`, `cities/kelowna/city.json`, `cities/kelowna/tests/layers.txt` | M | yes, off at first |

The order counts: nothing is written for the page before step 1 is done. `app.ts`, `main.ts` and `style.css` [have one holder at a time](WORK-QUEUE.md#who-holds-the-shared-files), and another branch has changed them: look there first. After step 3, look at Downtown Kelowna, Killiney Beach and Penticton on a phone's width, and at a place that has no words.

**When a new map is released**, the audit and step 2's script have to be run again. Otherwise the words speak of the map before. The file carries the map's name, and the test should fail when it is another than the one in `tiles.env`.

## How the criteria are met

| Criterion of MAP-052 | Where |
|---|---|
| Confidence is computed by a written rule | [the rule](#the-rule), run by a script over 106 areas |
| Each low rating has a reason | [every low answer](#every-low-answer-with-its-reason) |
| Off by default and cheap when off | proposed: about 0.7 kB of program, and nothing fetched |

## What was not done

- Nothing was built, and nobody was shown the words. Whether the two sentences are understood is not tested.
- The audit was not run again. Its figures are taken as they are, and the instruments are those of one afternoon.
- The program sizes are of a trial, not of finished code.
- Of the 61 rows of the panel, only trees, buses and the instruments are answered by area. For the others somebody would have to find a second list to compare with.
- Distances to a weather station leave out height. An area on a hillside may therefore be rated better than the page's own limits would.
- For streets, the share that the atlas confirms is one length divided by another, over all kinds of road. Single streets were not matched.
