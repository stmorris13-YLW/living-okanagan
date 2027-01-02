# What the map knows, and what it makes up

An audit of the released map, area by area: 106 of the 112 areas and the land between them. Item MAP-010, Q001 in the [work queue](WORK-QUEUE.md).
First measured on 25 December 2026, and again on 29 and 30 December and on 2 January 2027, each time with the map that was live then or about to be. Nothing of the map was changed for it.
The page tells some of it in words: see [What a visitor is told](#what-a-visitor-is-told).

**Since 30 December nothing here is about reserves.** Their communities have not been asked yet ([the rule](GEOGRAPHIC-PROGRAMME.md#first-nations)). Six areas that are reserves or lie on one by a quarter or more are left out, and so is the land on
a reserve in any other area and between them. So most totals are smaller than before, with nothing gone from the map. The heights of the North End and Pandosy Village, which are drawn from the City's own outlines, are compared now by those outlines.

**Map measured**: `living-kelowna-city-b09792fd81.tar.gz`, sha256 `adb20768a351b3597b33b55fc5546d9b023dcea0c939a750ea4cf1550b3272da`, baked on 2 January 2027 (UTC).

## In short

- **Streets are sound.** Of 3,853 km of street in the Province's road atlas, 98% are drawn. 102 of the 106 areas get an A or a B.
- **Kelowna's buildings have their heights now.** 29,815 of the 37,553 there have a surveyed height or, for a few, one from a model or a rule. Usually they are right to half a metre. Outside Kelowna nothing changed: most
  heights are a default for the building's size and kind, usually 2.6 m off, or a machine's estimate from pictures, usually 1.8 m off.
- **That can be mended outside Kelowna from the laser survey**, which covers 102 of the 106 areas.
- **The ground around Vernon is right.** It lay 5 to 8 m too high in 17 areas from Ewings Landing to Lavington. In all but Ewings Landing it is now within 0.6 m. Eleven areas are still more than 3 m out, most of them north of Kelowna
  and on its east side: see [below](#ground-that-is-still-more-than-3-m-out).
- **Streets and gardens have half their trees.** Around houses, the laser survey saw about 262,000 treetops; the map draws about 144,000. Summerland is the barest of the towns: 5,300 of 16,200. Penticton was, with 4,500 of 14,900, until its own list was drawn: 8,600 now.
- **Creeks are hardly drawn outside the detailed neighbourhoods**: 110 of 967 km.
- **Half of the places visitors look for have no name on the map**: 416 of 820 were found.

## What changed between 25 and 29 December

This part counts all 112 areas, as both runs did.
The map grew at the edges and took in SilverStar, so some totals are larger with nothing new drawn.

| | 25 December | 29 December |
|---|---|---|
| Kelowna's buildings with only a default height | 25,795 of 37,554 | 5,221 of 37,553 |
| Areas whose ground is more than 3 m too high or too low | 36 of 111 | 13 of 112 |
| Weather stations, gauges and cameras: areas with an A or a B | 29 of 111 | 35 of 112 |

Grades that rose: close-up in 41 areas, ground in 37, heights in 23, instruments in 14, places in 6, and trees, outlines and streets in one each. Two fell: instruments in Lumby from C to D, and trees in the middle of
the land between from B to C. The laser survey was read for more of that land this time, and no tree changed. The river gauge 3 km from Lumby was not in the live list on 29 December.

## What changed with Skaha Lake and the orchards

The second run of 30 December, on the map `bf6e420a76`. Ground: Penticton, Penticton Airport and South Penticton rose to an A, for the laser survey lies under them now (South Penticton was 2.6 m off, and is 0.5 m). Wiltse fell from B to C: a part of it got the
surveyed ground, so the whole is nearer to the survey (1.6 m off, before 1.8 m) but less even. Water: South Penticton from C to B, since Skaha Lake stands at its level: 80 places along its shore lay at 338.1 m in the survey, and the map has 337.8 m.
Trees: East Kelowna and Southeast Kelowna from D to C, Tower Ranch from E to D, by 215 fields that are drawn with fruit trees in place of vines. That these are orchards is an estimate, and the laser saw the plants of a vineyard as well: read it as a
little less sure than the grades say. Close-up: Fintry from E to D, by its new cards.

## What changed with Penticton's trees

The run of 2 January 2027, on the map `b09792fd81`. Trees: Penticton from E to A, Redlands from D to B, South Penticton from D to C and Wiltse from E to D, by the City's own list. Uplands and Penticton Airport keep their grades. Places: Crescent Beach
from B to A, by a card added since, and lights in the middle of the land between from C to A: the 34 lamps of the William R. Bennett Bridge took it over the limit. No grade fell. The ground round 97 trees by the beaches was lifted; no area's grade for ground or water changed by it.

## What to close first

The score is how far an area falls short of a B, times its share of all the homes (or of all the sights), times a weight for the thing itself, added up over
a town. **The weights are a judgement**, written in `ASPECTS` in [grade.py](../cities/kelowna/audit/grade.py). <!-- steady -->
With every weight set to one, 8 of the first ten for residents and 6 of the first ten for visitors stay in the first ten.
<!-- end steady -->

### For residents

<!-- residents -->
|  | Gap | Score | Areas | Homes |
|---|---|---|---|---|
| 1 | Kelowna: close-up | 111.6 | 23 | 22,687 |
| 2 | Kelowna: trees | 56.7 | 19 | 21,661 |
| 3 | Kelowna: places | 53.1 | 13 | 19,527 |
| 4 | West Kelowna: close-up | 51.9 | 11 | 11,206 |
| 5 | Penticton: heights | 42.7 | 7 | 11,242 |
| 6 | Outside the towns: close-up | 42.1 | 23 | 10,656 |
| 7 | Vernon: heights | 33.4 | 18 | 9,864 |
| 8 | Kelowna: instruments | 33.3 | 17 | 13,165 |
| 9 | Vernon: close-up | 30.7 | 18 | 9,864 |
| 10 | Kelowna: ground | 30.3 | 18 | 14,500 |
| 11 | West Kelowna: trees | 30.1 | 11 | 11,206 |
| 12 | Vernon: trees | 29.0 | 18 | 9,864 |
| 13 | Outside the towns: heights | 28.2 | 23 | 10,656 |
| 14 | Penticton: close-up | 27.9 | 7 | 11,242 |
| 15 | Outside the towns: instruments | 24.4 | 21 | 8,721 |
<!-- end residents -->

### For visitors

<!-- visitors -->
|  | Gap | Score | Areas | Sights |
|---|---|---|---|---|
| 1 | Kelowna: places | 85.2 | 13 | 147 |
| 2 | Kelowna: close-up | 80.9 | 23 | 93 |
| 3 | Penticton: close-up | 65.5 | 7 | 122 |
| 4 | Penticton: water | 47.6 | 4 | 65 |
| 5 | Penticton: heights | 44.6 | 7 | 122 |
| 6 | Penticton: places | 44.3 | 4 | 87 |
| 7 | West Kelowna: close-up | 44.3 | 11 | 60 |
| 8 | Outside the towns: close-up | 42.8 | 23 | 65 |
| 9 | Between: middle: ground | 35.9 | 1 | 98 |
| 10 | Between: middle: places | 35.9 | 1 | 98 |
| 11 | Kelowna: trees | 33.8 | 19 | 105 |
| 12 | Vernon: water | 32.7 | 7 | 46 |
| 13 | Vernon: close-up | 28.5 | 18 | 58 |
| 14 | Outside the towns: places | 27.4 | 4 | 45 |
| 15 | Vernon: trees | 27.1 | 18 | 58 |
<!-- end visitors -->

"Outside the towns" is many small places added together, and "close-up" (parked cars, awnings, street furniture, landmarks) takes work in each neighbourhood. So the ranking says where the lack is greatest, not what is
cheapest to mend. These would close the most for the least, each from one source:

1. **Heights and trees outside Kelowna** from the laser survey. It covers 102 of the 106 areas, and on 25 December 111,043 of the buildings then drawn could be measured in it. Tested. Flown in 2018, so newer buildings need
   another source. The trees in Penticton are done: they come from the City's own list.
2. **The ground still out of place**, eleven areas, from the same survey. Tested.
3. **Creeks** from the Freshwater Atlas, tested, and perhaps the City's own creek survey in Kelowna, tested in part.
4. **Names of places** for visitors, from the list already used to check them. The list has mistakes of its own, so somebody must look it through.

## Sources suggested

First tested on 25 December 2026. What `leads.py` asks was tested again on 2 January 2027, against the map `b09792fd81`: the Regional District, the City of Kelowna and the City of Penticton. The other rows are as they were in December. The first row has since been used, the second around Vernon, and Penticton's trees.

| Source | For | Tested | What the test showed |
|---|---|---|---|
| City of Kelowna, building outlines | heights and outlines in Kelowna | **yes** | 46,477 outlines, 44,691 with a height. Has 35,259 of the 37,587 buildings drawn in Kelowna's areas. Against the laser survey, for 5,879 buildings: usually 0.5 m off, one in ten by more than 1.9 m. Fewest found in McKinley Beach (68%) and Downtown (79%), perhaps because much there is new |
| Natural Resources Canada, HRDEM laser survey, 1 m | ground, heights and trees | **yes** | read for 1,177 square kilometres. Not flown at Big White, Beaverdell, Carmi or Lumby |
| Freshwater Atlas of BC | creeks and lakes | **yes** | 977 km of larger creeks and 346 lakes compared with the map |
| Digital Road Atlas of BC | back roads | **yes** | 11,794 km of back road, of which 2,978 km are drawn. Nearly all of the rest is outside the 111 areas, mostly in the hills |
| City of Kelowna, creeks and creek banks | creeks in Kelowna | **in part** | it answers: 489 creek lines, 249 of banks. Not compared with the map |
| City of Kelowna, contours at 1 m | ground in Kelowna | **in part** | it answers: 99,362 lines. Used today only at Knox Mountain. The laser survey is simpler to use |
| City of Penticton, city-owned trees | trees in Penticton | **yes** | 9,684 records, most with a kind and a height; 5,053 are within 25 m of a house. **On the map since `b09792fd81`**, about 8,200 of them. The laser survey saw something over 2 m at 6,057 of them; the rest may be young, or planted since 2018 |
| Regional District of Central Okanagan, buildings | heights in the country areas | **yes** | 12,613 outlines, all with a height, usually 0.7 m off for 2,074 buildings checked. Good for Ellison, Kelowna Airport, Fintry, La Casa, Killiney Beach, Ewings Landing and Joe Rich. Has none in West Kelowna or Lake Country, and 44 in Peachland |
| Regional District of Central Okanagan, roads | streets | **yes** | 2,275 km, of which 58 km are not in the Province's atlas. Not needed: the streets are already sound |
| City of West Kelowna, map server | West Kelowna | **no** | it drops the connection |
| City of Vernon | trees, buildings | **no** | a search of the public catalogue found nothing |

Kelowna's server gave errors early on 25 December and worked an hour later, so a fetch from it should be ready to try again. Check each licence before anything is drawn from a source that is new to the map.

## Under way

Nothing, on 2 January 2027. The North End's detail and the surveyed ground of the older neighbourhoods, which carried a star here on 25 December, are on the map that was measured. A star would mark such work again.

## The grades

A to E. `?` could not be graded, `-` means there is none of it there, `*` is being worked on.

<!-- grades -->
| Town | Area | Homes | Outlines | Heights | Streets | Lights | Trees | Ground | Water | Places | Instruments | Close-up |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Coldstream | Coldstream | 1,745 | C | C | B | C | C | A | E | - | B | C |
| Coldstream | Lavington | 1,124 | B | D | B | C | C | A | E | - | D | C |
| Coldstream | Middleton Mountain | 2,299 | C | C | B | C | D | B | E | B | A | C |
| Kelowna | Benvoulin | 631 | B | B | A | A | C | A | B | B | A | B |
| Kelowna | Black Mountain | 1,413 | B | B | B | A | D | D | - | D | A | E |
| Kelowna | Braeloch | 484 | B | B | B | A | D | C | B | - | E | E |
| Kelowna | Capri Landmark | 261 | B | B | A | A | D | A | B | C | A | A |
| Kelowna | Crawford | 713 | B | B | B | A | D | B | - | - | D | E |
| Kelowna | Dilworth Mountain | 2,108 | B | B | B | A | D | C | E | E | A | D |
| Kelowna | Downtown Kelowna | 273 | B | C | A | A | A | A | B | C | A | A |
| Kelowna | East Kelowna | 703 | B | B | B | C | C | C | B | C | B | E |
| Kelowna | Gallagher's Canyon | 1,398 | B | B | B | C | C | D | - | B | C | E |
| Kelowna | Glenmore | 2,119 | B | B | B | A | B | B | - | B | A | E |
| Kelowna | Guisachan | 2,824 | B | B | B | A | B | B | E | D | A | D |
| Kelowna | Kettle Valley | 1,361 | B | B | A | A | B | B | B | A | E | A |
| Kelowna | Kirschner Mountain | 655 | B | B | B | A | D | D | - | - | E | E |
| Kelowna | Lower Mission | 1,504 | B | B | B | A | D | A | B | D | C | C |
| Kelowna | Magic Estates | 1,027 | B | B | B | A | A | A | B | - | B | E |
| Kelowna | McKinley Beach | 477 | B | C | B | A | D | D | B | - | E | E |
| Kelowna | McKinley Landing | 301 | B | C | B | A | D | D | B | - | D | E |
| Kelowna | Midtown | 64 | B | B | B | A | B | A | - | D | A | B |
| Kelowna | North End | 1,458 | A | A | A | A | A | A | B | B | A | A |
| Kelowna | North Kelowna | 332 | B | C | B | A | D | C | - | - | E | E |
| Kelowna | Okanagan Mission | 1,554 | B | B | B | A | D | C | E | C | C | E |
| Kelowna | Pandosy Village | 549 | A | A | A | A | A | A | B | B | A | A |
| Kelowna | Quail Ridge | 222 | B | C | B | A | D | D | - | D | D | E |
| Kelowna | Rutland | 6,791 | B | B | A | A | D | A | - | D | A | A |
| Kelowna | Southeast Kelowna | 817 | B | B | B | C | C | C | - | A | D | E |
| Kelowna | Southridge | 289 | B | B | B | A | B | E | - | - | D | E |
| Kelowna | The Ponds | 409 | B | B | B | A | A | C | E | - | C | E |
| Kelowna | Tower Ranch | 608 | B | B | B | A | D | D | - | - | E | E |
| Kelowna | UBC Okanagan | 689 | B | B | B | A | D | C | E | D | B | C |
| Kelowna | Upper Mission | 920 | B | B | B | A | B | C | - | A | C | E |
| Kelowna | Wilden | 1,121 | B | C | B | A | B | D | B | C | C | E |
| Lake Country | Carr's Landing | 325 | C | C | B | C | C | C | B | - | E | C |
| Lake Country | Lakestone | 139 | C | C | B | C | D | C | B | - | E | E |
| Lake Country | Okanagan Centre | 813 | C | C | B | C | C | D | B | B | C | C |
| Lake Country | Oyama | 793 | C | C | B | C | C | A | - | C | E | C |
| Lake Country | Winfield | 993 | C | C | B | C | C | C | E | C | B | C |
| Lake Country | Woodsdale | 2,010 | C | C | B | C | C | A | E | C | B | C |
| Peachland | Peachland | 1,170 | C | C | B | C | C | C | E | C | E | C |
| Peachland | Trépanier | 983 | C | C | B | C | D | D | E | D | D | C |
| Penticton | Penticton | 2,177 | B | D | B | C | A | A | E | C | C | C |
| Penticton | Penticton Airport | 855 | B | D | B | C | E | A | C | - | C | D |
| Penticton | Poplar Grove | 398 | B | D | B | C | C | C | B | A | D | D |
| Penticton | Redlands | 3,091 | B | D | B | C | B | C | E | C | C | C |
| Penticton | South Penticton | 1,640 | B | D | B | C | C | A | B | D | C | D |
| Penticton | Uplands | 547 | B | D | B | C | C | C | B | B | C | D |
| Penticton | Wiltse | 2,534 | B | D | B | C | D | C | E | E | C | C |
| Summerland | Crescent Beach | 558 | B | D | B | C | D | C | B | A | D | D |
| Summerland | Garnet Valley | 189 | B | D | B | ? | D | C | B | - | D | E |
| Summerland | Prairie Valley | 834 | B | D | B | C | D | C | - | B | E | D |
| Summerland | Summerland | 3,146 | B | D | B | C | D | C | B | B | D | C |
| Summerland | Trout Creek | 1,048 | B | D | B | C | D | C | E | A | D | C |
| Vernon | Adventure Bay | 151 | B | D | B | C | C | C | B | - | E | D |
| Vernon | Alexis Park | 693 | B | D | B | C | E | B | E | C | B | C |
| Vernon | Amblands | 174 | B | D | B | C | E | A | - | E | B | E |
| Vernon | BX Creek Estates | 60 | C | D | B | C | D | A | - | - | B | D |
| Vernon | Beachcomber Bay | 261 | C | C | B | C | C | B | B | - | B | E |
| Vernon | Bella Vista | 634 | B | D | B | C | C | B | - | - | B | D |
| Vernon | Bella Vista West | 248 | B | D | B | C | C | C | B | - | E | D |
| Vernon | Downtown Vernon | 949 | B | D | B | C | E | A | E | C | B | C |
| Vernon | Ellison Landing | 168 | C | D | B | C | C | C | B | - | E | D |
| Vernon | Harwood | 1,461 | C | C | B | C | D | A | - | - | B | C |
| Vernon | Mission Hill | 952 | B | D | B | C | E | A | E | - | A | D |
| Vernon | Okanagan Landing | 1,651 | C | D | B | C | C | A | E | D | A | C |
| Vernon | Polson | 647 | B | D | B | C | E | A | C | - | B | C |
| Vernon | Predator Ridge | 407 | C | C | B | C | C | C | B | - | E | E |
| Vernon | The Cliffs | 406 | B | D | B | C | D | A | E | - | A | D |
| Vernon | The Commonage | 155 | B | D | B | C | C | C | - | - | E | E |
| Vernon | The Terraces | 244 | B | D | B | C | E | A | E | - | A | E |
| Vernon | West Vernon | 603 | B | D | B | C | E | A | - | - | B | E |
| West Kelowna | Boucherie Centre | 925 | C | D | B | C | E | C | E | C | C | E |
| West Kelowna | Casa Loma | 512 | B | C | B | C | D | C | B | - | C | C |
| West Kelowna | Gellatly | 278 | C | C | B | C | C | C | E | A | D | C |
| West Kelowna | Glenrosa | 1,971 | C | C | B | C | C | C | E | D | C | E |
| West Kelowna | Green Bay | 380 | C | C | B | C | D | B | B | C | C | C |
| West Kelowna | Lakeview Heights | 1,007 | C | C | B | C | D | C | B | A | C | D |
| West Kelowna | Shannon Lake | 1,606 | B | C | B | C | D | C | - | C | C | E |
| West Kelowna | Smith Creek | 953 | B | C | B | C | D | C | - | B | D | E |
| West Kelowna | South Boucherie | 975 | C | C | B | C | D | C | B | C | C | D |
| West Kelowna | West Kelowna Estates / Rose Valley | 1,608 | C | C | B | C | D | D | - | - | B | E |
| West Kelowna | Westbank Centre | 991 | C | C | B | C | D | C | E | B | C | C |
| Outside the towns | Beaverdell | 69 | C | D | C | C | ? | ? | E | - | E | E |
| Outside the towns | Big White | 338 | B | D | B | C | ? | ? | - | E | E | E |
| Outside the towns | Blue Jay | 318 | C | C | B | C | C | B | - | - | C | E |
| Outside the towns | Carmi | 71 | C | D | C | ? | ? | ? | B | - | E | E |
| Outside the towns | East Hill | 1,729 | C | D | B | C | D | A | - | - | B | C |
| Outside the towns | Ellison | 908 | C | C | B | ? | D | D | - | - | E | E |
| Outside the towns | Ewings Landing | 63 | C | C | B | C | C | D | B | - | E | E |
| Outside the towns | Faulder | 141 | C | C | B | ? | C | C | E | - | E | E |
| Outside the towns | Fintry | 155 | C | C | B | C | C | E | B | - | E | D |
| Outside the towns | Foothills | 1,548 | C | C | B | C | C | B | - | B | C | D |
| Outside the towns | Joe Rich | 33 | C | C | D | - | D | B | E | - | E | E |
| Outside the towns | Kedleston | 523 | C | C | B | C | C | B | - | - | E | E |
| Outside the towns | Kelowna Airport | 530 | C | C | B | ? | D | D | - | - | E | E |
| Outside the towns | Killiney Beach | 199 | C | C | B | ? | C | D | B | - | E | E |
| Outside the towns | La Casa | 62 | C | C | B | C | D | D | B | - | E | E |
| Outside the towns | Lumby | 1,078 | C | C | B | C | ? | ? | E | A | D | C |
| Outside the towns | Naramata | 1,222 | B | D | B | C | D | C | B | C | C | C |
| Outside the towns | North Vernon | 599 | C | C | B | C | C | A | - | - | C | E |
| Outside the towns | Roxborough by the Creek | 206 | C | C | B | C | D | A | - | - | B | E |
| Outside the towns | SilverStar | 48 | B | D | D | C | C | C | - | E | E | D |
| Outside the towns | Traders Cove | 123 | C | C | B | C | C | C | B | - | E | E |
| Outside the towns | West Bench | 593 | C | D | B | C | D | C | B | D | D | E |
| Outside the towns | Wilson Landing | 100 | B | D | B | ? | D | E | B | - | E | E |
|  | Between: north | 3,116 | C | C | B | ? | C | C | D | C | - | - |
|  | Between: middle | 5,769 | B | B | B | A | B | D | C | C | - | - |
|  | Between: south | 515 | C | D | B | ? | C | D | C | C | - | - |
|  | Between: hills | 638 | C | D | B | ? | ? | D | C | D | - | - |
<!-- end grades -->

How many of the 106 areas have each grade:

<!-- spread -->
|  | A | B | C | D | E | ? | - |
|---|---|---|---|---|---|---|---|
| Outlines | 2 | 61 | 43 | 0 | 0 | 0 | 0 |
| Heights | 2 | 23 | 44 | 37 | 0 | 0 | 0 |
| Streets | 7 | 95 | 2 | 2 | 0 | 0 | 0 |
| Lights | 28 | 0 | 70 | 0 | 0 | 7 | 1 |
| Trees | 6 | 8 | 35 | 44 | 9 | 4 | 0 |
| Ground | 29 | 13 | 41 | 16 | 3 | 4 | 0 |
| Water | 0 | 40 | 2 | 0 | 30 | 0 | 34 |
| Places | 9 | 13 | 18 | 12 | 5 | 0 | 49 |
| Instruments | 16 | 18 | 25 | 16 | 31 | 0 | 0 |
| Close-up | 6 | 2 | 29 | 20 | 49 | 0 | 0 |
<!-- end spread -->

### Where building heights come from

<!-- heights -->
| Where the height comes from | Buildings | Share | Usual error | One in ten is off by more than | Leans |
|---|---|---|---|---|---|
| City survey, in the neighbourhoods drawn up close | 10,613 | 8.7% | 0.4 m | 1.5 m | neither way |
| a mapper's own figure in OpenStreetMap | 407 | 0.3% | 1.0 m | 3.3 m | 0.5 m too high |
| floors counted | 217 | 0.2% | 1.4 m | 3.8 m | 0.5 m too high |
| estimated by machine from pictures (Microsoft) | 42,371 | 34.7% | 1.8 m | 4.0 m | 1.8 m too low |
| a default for its size and kind: nothing is known | 44,099 | 36.2% | 2.6 m | 4.7 m | 2.4 m too high |
| the City's survey in the rest of Kelowna, and a few models and rules for one building | 24,242 | 19.9% | 0.5 m | 2.0 m | neither way |
<!-- end heights -->

The survey outside the neighbourhoods drawn up close is counted one step lower than inside them, because the audit cannot tell it from a rule for one building. So Kelowna's heights are a little better than their B.

"Usual error" is the middle one, against the laser survey, for the buildings that stood there when it was flown.

### What the letters mean

| | Measured against | A | B | C | D | E |
|---|---|---|---|---|---|---|
| Outlines | how each was made: 4 surveyed, 3 mapped by hand, 2 by machine; the average | 3.5 | 2.75 | 2 | 1 | less |
| Heights | how each is known: 4 surveyed, 3 a mapper's figure or floors, 2 by machine, 1 a default; the average | 3.5 | 2.5 | 1.6 | 1 | less |
| Streets | share of the road atlas's streets drawn within 15 m. An A also needs real kerbs, so only detailed neighbourhoods | 98% | 95% | 90% | 75% | less |
| Lights | the City's list, 8 or more to the km: A. Set at even spaces by the map, or 3 to 8 to the km: C | | | | | |
| Trees | within 25 m of a house. A and B: trees listed one by one, as a share of the treetops the laser saw. C to E: all trees drawn against treetops | 50% | 25% | 0.5 to 1.5 | 0.25 to 3 | other |
| Ground | the usual error in its shape, against the laser. One grade less if it all lies more than 3 m high or low | 0.5 m | 1 m | 2 m | 3.5 m | more |
| Water | share of lakes and larger creeks drawn. Never an A: depth and banks are estimates. The shore of a big lake drawn more than 3 m too high or low gets a C at best: until 30 December 2026 that was Skaha Lake's | | 75% | 50% | 25% | less |
| Places | share of the sights in Overture's list whose name is on the map within 250 m, where there are three or more | 80% | 60% | 40% | 20% | less |
| Instruments | weather, river or lake gauge and camera within 5 km, air quality within 10 km, a bus route within 400 m of half the homes: how many of the five | 5 | 4 | 3 | 2 | less |
| Close-up | drawn as a detailed neighbourhood, and its landmarks: with three or more, A; detailed, B; three landmarks, C; one, or street furniture throughout, D; none, E | | | | | |

### What could not be graded

- **Trees and ground at Big White, Beaverdell, Carmi and Lumby**: no laser survey there.
- **Trees in the hills and the south of the land between**: too much of it was not flown. Of the squares with no area in them, 260 were read, chosen by a fixed draw, so the ground grade there is from a sample.
- **Lights** in Ellison, Kelowna Airport, Faulder, Carmi, Garnet Valley, Killiney Beach and Wilson Landing, and in most of the land between: hardly any are drawn, and nothing found says whether there are any.
- **The land between** has no grade for instruments or close-up, which mean little over so much of it.

### What the grades do not say

- Nothing here grades how good the map looks: roof shapes, colours, parks, paths, crops or what moves.
- A height or a tree is checked against 2018. What was built, felled or planted since counts against the map, or for it, wrongly.
- In a detailed neighbourhood a height is called surveyed when no other rule gives it. A few that match a default by chance are counted as defaults.
- "Homes" are houses and blocks of flats judged by size and kind, not a census. The sights are Overture's, with closed and doubled ones among them.

### Ground that is still more than 3 m out

Too high: McKinley Landing (3.1 m), Black Mountain (3.3), Tower Ranch (3.6), Gallagher's Canyon (3.7), Kelowna Airport (3.9), Fintry (4.2), Kirschner Mountain (4.3), Wilson Landing (4.5),
Ellison (4.7) and Ewings Landing (5.1). Too low: Southridge (3.2). The usual cause is a coarser model of the hills that still shapes the ground where no laser survey has been laid in. That was not looked into for each.

## Nine areas compared on screen

Looked at on 25 December 2026, on the map of that day, and not again since. At night and with the light set to 13:00, from 650 and 1,100 m, on a desktop-sized window in a container without a graphics card. That shows what is there, not how fine it is.

| Area | Seen | Grades it bears out |
|---|---|---|
| Pandosy Village | shaped roofs, full car parks, painted streets, street trees | A for heights, trees and close-up |
| Rutland | roof units, awnings, the park with its ball field; trees by the park and few in the gardens | A close-up, D trees |
| Wilden | houses close together, woods between; some trees along the streets | B trees, E close-up |
| Glenrosa | plain houses; no tree in the streets, woods only at the edge | C trees is kind to the streets: its trees stand behind the houses |
| Coldstream | plain houses on bare grass, an orchard in rows | C heights, E close-up |
| Downtown Vernon | plain blocks, empty car parks, hardly a tree | D heights, E trees, E close-up |
| Penticton | every street and house, hardly a tree in the streets | B streets, E trees, E close-up |
| Summerland | houses among woods and open ground whose edges cut straight across gardens | D trees, E close-up |
| Big White | village, lifts, runs named and by difficulty; buildings plain | D heights, E close-up. The runs and lifts are good, and no grade here counts them |

The first look changed the audit. Glenrosa had its C for trees from woods away from the houses. Trees are now counted only within 25 m of a house, which lowered the grade of more areas than it raised.

Not looked at: a phone's size, and summer.

## What a visitor is told

`known.py` makes words for the page from the same measures: how much of what is there has data, how sure that is, and why ([the rule](COVERAGE-CONFIDENCE-ASSESSMENT.md#the-rule)). They stand under Places when a neighbourhood is picked. Areas with
fewer than 100 buildings have none, and neither have the six left out here. The page and its file say nothing of an area without words.

## Run it again

    npm install
    CITY=kelowna sh tools/get-city.sh                                            # the released map
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/measure.py fetch   # once: the laser survey, a minute or two
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/measure.py         # about a minute: measures.json
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/leads.py           # tests the City's survey: leads.json
    python3 cities/kelowna/audit/grade.py                                        # grades.csv, and the tables in this file
    python3 cities/kelowna/audit/known.py                                        # the words on the page: static/city/coverage.json
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/test_audit.py

`grade.py` alone needs no download: it makes every grade and both rankings from `measures.json`, and `--check` says whether this file still agrees. `measure.py` also needs what the bake reads, in `.geo/kelowna`
(see [KELOWNA.md](KELOWNA.md)), from the same Overture release as the map, `2026-12-16.0`. Overture takes old releases away after some weeks. After that a new map can be measured, but this one only from `measures.json`.
`instruments.json` is a copy of the live list from 29 December 2026, and `UNDER_WAY` in `grade.py` is written by hand: bring both up to date first.

All figures for every area are in [grades.csv](../cities/kelowna/audit/grades.csv).
