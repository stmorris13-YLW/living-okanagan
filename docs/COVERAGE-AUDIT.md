# What the map knows, and what it makes up

An audit of the released map, area by area: all 111 areas and the land between them. Item MAP-010, Q001 in the [work queue](WORK-QUEUE.md).
Measured on 25 December 2026. Nothing of the map or the page was changed for it.

**Map measured**: `living-kelowna-city-35b1cece0c.tar`, sha256 `68ccb170de852f8d77d02a3303f5799ee37b77744b26f60847d3fd4808f4d0aa`, baked on 25 December 2026.

## In short

- **Streets are sound.** Of 3,990 km of street in the Province's road atlas, 98% are drawn. 106 of the 111 areas get an A or a B.
- **Most building heights are not known.** 57% are a default for the building's size and kind, and are usually 2.5 m off. Another 35% are a machine's estimate from pictures, usually 1.8 m off. Only the
  neighbourhoods drawn up close have surveyed heights, usually right to 0.4 m.
- **That can be mended for Kelowna from one source.** The City's survey of building outlines has a height for 32,727 of the 34,527 buildings in Kelowna's areas that have none now, usually right to 0.5 m. It was
  downloaded whole and tested. The map reads it today only for the detailed neighbourhoods.
- **Streets and gardens have half their trees.** Around houses, the laser survey saw about 273,000 treetops; the map draws about 140,000. Penticton is the barest of the towns: 4,500 of 15,100.
- **The ground around Vernon lies too high**, by 5 to 8 m in 17 areas from Ewings Landing to Lavington. The lakes beside it are at the right height, so the shores and hillsides are too steep there.
- **Creeks are hardly drawn outside the detailed neighbourhoods**: 111 of 977 km.
- **Half of the places visitors look for have no name on the map**: 408 of 831 were found.

## What to close first

Work under way on other branches is left out (see below). The score is how far an area falls short of a B, times its share of all the homes (or of all the sights), times a weight for the thing itself, added up over
a town. **The weights are a judgement**, written in `ASPECTS` in [grade.py](../cities/kelowna/audit/grade.py). <!-- steady -->
With every weight set to one, 8 of the first ten for residents and 6 of the first ten for visitors stay in the first ten.
<!-- end steady -->

### For residents

<!-- residents -->
|  | Gap | Score | Areas | Homes |
|---|---|---|---|---|
| 1 | Kelowna: close-up | 106.5 | 23 | 22,689 |
| 2 | Outside the towns: close-up | 86.1 | 28 | 15,839 |
| 3 | Kelowna: heights | 81.2 | 24 | 22,962 |
| 4 | Penticton: close-up | 61.4 | 7 | 11,297 |
| 5 | West Kelowna: close-up | 61.0 | 11 | 11,208 |
| 6 | Kelowna: trees | 57.0 | 19 | 21,662 |
| 7 | Vernon: close-up | 55.2 | 18 | 10,142 |
| 8 | Kelowna: places | 52.8 | 13 | 19,528 |
| 9 | Outside the towns: heights | 44.0 | 28 | 15,839 |
| 10 | Penticton: heights | 41.0 | 7 | 11,297 |
| 11 | Outside the towns: trees | 37.4 | 24 | 14,283 |
| 12 | Penticton: trees | 37.1 | 7 | 11,297 |
| 13 | Kelowna: instruments | 35.7 | 17 | 13,165 |
| 14 | Outside the towns: instruments | 33.4 | 25 | 13,139 |
| 15 | Vernon: heights | 32.9 | 18 | 10,142 |
<!-- end residents -->

### For visitors

<!-- visitors -->
|  | Gap | Score | Areas | Sights |
|---|---|---|---|---|
| 1 | Penticton: close-up | 134.3 | 7 | 124 |
| 2 | Kelowna: places | 85.9 | 13 | 147 |
| 3 | Outside the towns: close-up | 85.6 | 28 | 79 |
| 4 | Kelowna: close-up | 79.8 | 23 | 93 |
| 5 | West Kelowna: close-up | 65.0 | 11 | 60 |
| 6 | Vernon: close-up | 62.8 | 18 | 58 |
| 7 | Penticton: water | 52.7 | 5 | 89 |
| 8 | Summerland: close-up | 49.8 | 5 | 46 |
| 9 | Penticton: trees | 48.9 | 7 | 124 |
| 10 | Penticton: places | 45.1 | 4 | 89 |
| 11 | Penticton: heights | 44.8 | 7 | 124 |
| 12 | Kelowna: heights | 41.3 | 24 | 144 |
| 13 | Lake Country: close-up | 39.0 | 6 | 42 |
| 14 | Vernon: places | 37.5 | 4 | 49 |
| 15 | Kelowna: trees | 36.3 | 19 | 105 |
<!-- end visitors -->

"Outside the towns" is many small places added together, and "close-up" (parked cars, awnings, street furniture, landmarks) takes work in each neighbourhood. So the ranking says where the lack is greatest, not what is
cheapest to mend. These would close the most for the least, each from one source:

1. **Heights in Kelowna** from the City's survey. Tested, whole city.
2. **Heights and trees everywhere else** from the laser survey. It covers 107 of the 111 areas, and 111,043 of the buildings drawn could be measured in it. Tested. Flown in 2018, so newer buildings need another source.
   For the trees in Penticton, the City's own list is better: tested.
3. **The ground around Vernon** from the same survey. Tested.
4. **Creeks** from the Freshwater Atlas, tested, and perhaps the City's own creek survey in Kelowna, tested in part.
5. **Names of places** for visitors, from the list already used to check them. The list has mistakes of its own, so somebody must look it through.

## Sources suggested

| Source | For | Tested | What the test showed |
|---|---|---|---|
| City of Kelowna, building outlines | heights and outlines in Kelowna | **yes** | 46,477 outlines, 44,691 with a height. Has 35,259 of the 37,587 buildings drawn in Kelowna's areas. Against the laser survey, for 5,879 buildings: usually 0.5 m off, one in ten by more than 1.9 m. Fewest found in McKinley Beach (68%) and Downtown (79%), perhaps because much there is new |
| Natural Resources Canada, HRDEM laser survey, 1 m | ground, heights and trees | **yes** | read for 1,177 square kilometres. Not flown at Big White, Beaverdell, Carmi or Lumby |
| Freshwater Atlas of BC | creeks and lakes | **yes** | 977 km of larger creeks and 346 lakes compared with the map |
| Digital Road Atlas of BC | back roads | **yes** | 11,794 km of back road, of which 2,978 km are drawn. Nearly all of the rest is outside the 111 areas, mostly in the hills |
| City of Kelowna, creeks and creek banks | creeks in Kelowna | **in part** | it answers: 489 creek lines, 249 of banks. Not compared with the map |
| City of Kelowna, contours at 1 m | ground in Kelowna | **in part** | it answers: 99,362 lines. Used today only at Knox Mountain. The laser survey is simpler to use |
| City of Penticton, city-owned trees | trees in Penticton | **yes** | 9,678 trees, each with its kind and height; 5,047 are within 25 m of a house. By the audit's own rule it would take the area Penticton from E to A, and Redlands, Uplands, South Penticton and Penticton Airport to B. The laser survey saw something over 2 m at 6,054 of them; the rest may be young, or planted since 2018 |
| Regional District of Central Okanagan, buildings | heights in the country areas | **yes** | 12,613 outlines, all with a height, usually 0.7 m off for 2,216 buildings checked. Good for Ellison, Kelowna Airport, Fintry, La Casa, Killiney Beach, Ewings Landing and Joe Rich. Has none in West Kelowna or Lake Country, and 44 in Peachland |
| Regional District of Central Okanagan, roads | streets | **yes** | 2,275 km, of which 71 km are not in the Province's atlas. Not needed: the streets are already sound |
| City of West Kelowna, map server | West Kelowna | **no** | it drops the connection |
| City of Vernon | trees, buildings | **no** | a search of the public catalogue found nothing |

Kelowna's server gave errors early on 25 December and worked an hour later, so a fetch from it should be ready to try again. Check each licence before anything is drawn from a source that is new to the map.

## Under way, so not counted as gaps

`WS-NORTHEND`, on `claude/magical-brahmagupta-rc30dv` at `1847d27`, is not on `main`. It has close detail, roofs and trees for the North End, and laser-surveyed ground for Downtown Kelowna, Pandosy Village, Capri Landmark,
Midtown, Rutland and Lower Mission. These grades carry a star. The register says that `WS-RELEASE` is to join the surveyed ground (`148bcb1`) next. No other branch had map work that is not on `main`.

## The grades

A to E. `?` could not be graded, `-` means there is none of it there, `*` is being worked on.

<!-- grades -->
| Town | Area | Homes | Outlines | Heights | Streets | Lights | Trees | Ground | Water | Places | Instruments | Close-up |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Coldstream | Coldstream | 1,745 | C | C | B | C | C | D | E | - | C | E |
| Coldstream | Lavington | 1,124 | B | D | B | C | C | E | E | - | D | E |
| Coldstream | Middleton Mountain | 2,299 | C | C | B | C | D | E | E | C | B | D |
| Kelowna | Benvoulin | 631 | B | B | A | A | C | B | B | B | A | B |
| Kelowna | Black Mountain | 1,413 | B | D | B | A | D | D | - | D | A | E |
| Kelowna | Braeloch | 484 | B | D | B | A | D | C | B | - | E | E |
| Kelowna | Capri Landmark | 261 | B | B | A | A | D | B* | B | C | A | A |
| Kelowna | Crawford | 713 | B | D | B | A | D | B | - | - | D | E |
| Kelowna | Dilworth Mountain | 2,109 | B | D | B | A | D | C | E | E | B | D |
| Kelowna | Downtown Kelowna | 273 | B | C | A | A | A | B* | B | C | A | A |
| Kelowna | East Kelowna | 703 | B | D | B | C | D | C | B | C | B | E |
| Kelowna | Gallagher's Canyon | 1,398 | B | D | B | C | C | D | - | B | C | E |
| Kelowna | Glenmore | 2,119 | B | D | B | A | B | B | - | B | A | E |
| Kelowna | Guisachan | 2,824 | B | D | B | A | B | B | E | D | A | D |
| Kelowna | Kettle Valley | 1,361 | B | B | A | A | B | B | B | A | E | A |
| Kelowna | Kirschner Mountain | 655 | B | D | B | A | D | D | - | - | E | E |
| Kelowna | Lower Mission | 1,504 | B | D | B | A | D | B* | B | D | C | C |
| Kelowna | Magic Estates | 1,028 | B | D | B | A | A | A | B | - | B | E |
| Kelowna | McKinley Beach | 477 | B | D | B | A | D | D | B | - | E | E |
| Kelowna | McKinley Landing | 301 | B | C | B | A | D | D | B | - | D | E |
| Kelowna | Midtown | 64 | B | B | B | A | B | B* | - | D | A | B |
| Kelowna | North End | 1,457 | B* | D* | B | A | A* | A* | B | B | A | C* |
| Kelowna | North Kelowna | 332 | B | C | B | A | D | C | - | - | E | E |
| Kelowna | Okanagan Mission | 1,554 | B | D | B | A | D | C | E | D | D | E |
| Kelowna | Pandosy Village | 549 | A | A | A | A | A | B* | B | B | A | A |
| Kelowna | Quail Ridge | 222 | B | C | B | A | D | D | - | D | D | E |
| Kelowna | Rutland | 6,791 | B | B | A | A | D | C* | - | D | A | A |
| Kelowna | Southeast Kelowna | 817 | B | D | B | C | D | C | - | A | D | E |
| Kelowna | Southridge | 289 | B | D | B | A | B | E | - | - | D | E |
| Kelowna | The Ponds | 409 | B | D | B | A | A | C | E | - | D | E |
| Kelowna | Tower Ranch | 608 | B | D | B | A | E | D | - | - | E | E |
| Kelowna | UBC Okanagan | 689 | B | D | B | A | D | C | E | D | B | C |
| Kelowna | Upper Mission | 920 | B | D | B | A | B | C | - | A | D | E |
| Kelowna | Wilden | 1,121 | B | D | B | A | B | D | B | C | C | E |
| Lake Country | Carr's Landing | 325 | C | C | B | C | C | C | B | - | E | E |
| Lake Country | Lakestone | 139 | C | C | B | C | D | C | B | - | E | E |
| Lake Country | Okanagan Centre | 813 | C | C | B | C | C | D | B | B | C | E |
| Lake Country | Oyama | 793 | C | C | B | C | C | C | - | C | E | D |
| Lake Country | Winfield | 1,974 | C | D | B | C | C | C | E | B | C | D |
| Lake Country | Woodsdale | 2,010 | C | C | B | C | C | D | E | C | B | E |
| Peachland | Peachland | 1,170 | C | C | B | C | C | C | E | C | E | E |
| Peachland | Trépanier | 983 | C | C | B | C | D | D | E | D | D | E |
| Penticton | Penticton | 2,177 | B | D | B | C | E | B | E | C | C | E |
| Penticton | Penticton Airport | 902 | B | D | B | C | E | C | C | - | C | E |
| Penticton | Poplar Grove | 398 | B | D | B | C | C | C | B | A | D | E |
| Penticton | Redlands | 3,091 | B | D | B | C | D | C | E | C | C | E |
| Penticton | South Penticton | 1,648 | B | D | B | C | D | C | C | D | C | E |
| Penticton | Uplands | 547 | B | D | B | C | C | C | B | B | C | E |
| Penticton | Wiltse | 2,534 | B | D | B | C | E | B | E | E | C | E |
| Summerland | Crescent Beach | 558 | B | D | B | C | D | C | B | B | D | E |
| Summerland | Garnet Valley | 189 | B | D | B | ? | D | C | B | - | D | E |
| Summerland | Prairie Valley | 834 | B | D | B | C | D | C | - | B | E | E |
| Summerland | Summerland | 3,146 | B | D | B | C | D | C | B | C | D | E |
| Summerland | Trout Creek | 1,048 | B | D | B | C | D | C | E | A | D | E |
| Vernon | Adventure Bay | 151 | B | D | B | C | C | E | B | - | E | E |
| Vernon | Alexis Park | 693 | B | D | B | C | E | D | E | D | B | E |
| Vernon | Amblands | 174 | B | D | B | C | E | C | - | E | B | E |
| Vernon | BX Creek Estates | 60 | C | D | B | C | D | D | - | - | B | E |
| Vernon | Beachcomber Bay | 261 | C | C | B | C | C | E | B | - | C | E |
| Vernon | Bella Vista | 634 | B | D | B | C | C | D | - | - | C | E |
| Vernon | Bella Vista West | 248 | B | D | B | C | C | D | B | - | E | E |
| Vernon | Downtown Vernon | 949 | B | D | B | C | E | C | E | D | B | E |
| Vernon | Ellison Landing | 168 | C | D | B | C | C | D | B | - | E | E |
| Vernon | Harwood | 1,461 | C | C | B | C | D | D | - | - | C | E |
| Vernon | Mission Hill | 952 | B | D | B | C | E | D | E | - | A | E |
| Vernon | Okanagan Landing | 1,929 | C | D | B | C | D | D | E | D | B | E |
| Vernon | Polson | 647 | B | D | B | C | E | D | C | - | B | E |
| Vernon | Predator Ridge | 407 | C | C | B | C | C | D | B | - | E | E |
| Vernon | The Cliffs | 406 | B | D | B | C | D | D | E | - | B | E |
| Vernon | The Commonage | 155 | B | D | B | C | C | C | - | - | E | E |
| Vernon | The Terraces | 244 | B | D | B | C | E | D | E | - | B | E |
| Vernon | West Vernon | 603 | B | D | B | C | E | D | - | - | C | E |
| West Kelowna | Boucherie Centre | 925 | C | D | B | C | E | C | E | C | C | E |
| West Kelowna | Casa Loma | 512 | B | C | B | C | D | C | B | - | C | E |
| West Kelowna | Gellatly | 279 | C | C | B | C | D | C | E | B | D | E |
| West Kelowna | Glenrosa | 1,971 | C | C | B | C | C | C | E | D | C | E |
| West Kelowna | Green Bay | 380 | C | C | B | C | D | B | B | C | C | E |
| West Kelowna | Lakeview Heights | 1,008 | C | C | B | C | D | C | B | A | C | E |
| West Kelowna | Shannon Lake | 1,606 | B | C | B | C | D | C | - | C | C | E |
| West Kelowna | Smith Creek | 953 | B | C | B | C | D | C | - | B | D | E |
| West Kelowna | South Boucherie | 975 | C | C | B | C | D | C | B | C | C | E |
| West Kelowna | West Kelowna Estates / Rose Valley | 1,608 | C | C | B | C | D | D | - | - | B | E |
| West Kelowna | Westbank Centre | 991 | C | C | B | C | E | C | E | B | C | E |
| Outside the towns | Beaverdell | 69 | C | D | C | C | ? | ? | E | - | E | E |
| Outside the towns | Big White | 338 | B | D | B | C | ? | ? | - | E | E | E |
| Outside the towns | Blue Jay | 318 | C | C | B | C | C | C | - | - | C | E |
| Outside the towns | Carmi | 71 | C | D | C | ? | ? | ? | B | - | E | E |
| Outside the towns | East Hill | 1,729 | C | D | B | C | D | D | - | - | B | E |
| Outside the towns | Ellison | 908 | C | C | B | ? | D | D | - | - | E | E |
| Outside the towns | Ewings Landing | 63 | C | C | B | C | C | D | B | - | E | E |
| Outside the towns | Faulder | 141 | C | C | B | ? | C | C | E | - | E | E |
| Outside the towns | Fintry | 155 | C | C | B | C | C | E | B | - | E | E |
| Outside the towns | Foothills | 1,548 | C | C | B | C | C | D | - | B | C | E |
| Outside the towns | Joe Rich | 33 | C | C | D | - | D | B | E | - | E | E |
| Outside the towns | Kedleston | 506 | C | C | B | C | C | E | - | - | E | E |
| Outside the towns | Kelowna Airport | 530 | C | C | B | ? | D | D | - | - | E | E |
| Outside the towns | Killiney Beach | 199 | C | C | B | ? | C | D | B | - | E | E |
| Outside the towns | La Casa | 62 | C | C | B | C | D | D | B | - | E | E |
| Outside the towns | Lumby | 1,078 | C | C | B | C | ? | ? | E | A | C | E |
| Outside the towns | Naramata | 1,222 | B | D | B | C | D | C | B | C | C | E |
| Outside the towns | North Vernon | 599 | C | C | B | C | C | D | - | - | C | E |
| Outside the towns | Okanagan 1 | 382 | C | C | B | C | C | D | E | - | E | E |
| Outside the towns | Parker Cove | 554 | C | C | D | C | C | D | E | - | E | E |
| Outside the towns | Penticton 1 | 609 | C | D | B | C | E | C | E | - | C | E |
| Outside the towns | Roxborough by the Creek | 206 | C | C | B | C | D | B | - | - | B | E |
| Outside the towns | Skaha Hills | 211 | C | D | C | C | E | B | C | C | D | E |
| Outside the towns | Traders Cove | 123 | C | C | B | C | C | C | B | - | E | E |
| Outside the towns | Tsinstikeptum 10 | 765 | B | D | B | C | D | C | B | C | B | E |
| Outside the towns | Tsinstikeptum 9 | 2,725 | B | D | B | C | E | C | E | E | D | E |
| Outside the towns | West Bench | 595 | C | D | B | C | D | C | B | D | C | E |
| Outside the towns | Wilson Landing | 100 | B | D | B | ? | D | E | B | - | E | E |
|  | Between: north | 1,932 | C | C | B | ? | C | E | D | D | - | - |
|  | Between: middle | 5,775 | B | D | B | C | B | D | C | C | - | - |
|  | Between: south | 542 | C | D | B | ? | ? | D | C | C | - | - |
|  | Between: hills | 361 | C | D | B | ? | ? | E | C | D | - | - |
<!-- end grades -->

How many of the 111 areas have each grade:

<!-- spread -->
|  | A | B | C | D | E | ? | - |
|---|---|---|---|---|---|---|---|
| Outlines | 1 | 63 | 47 | 0 | 0 | 0 | 0 |
| Heights | 1 | 5 | 43 | 62 | 0 | 0 | 0 |
| Streets | 6 | 100 | 3 | 2 | 0 | 0 | 0 |
| Lights | 28 | 0 | 75 | 0 | 0 | 7 | 1 |
| Trees | 5 | 7 | 31 | 48 | 16 | 4 | 0 |
| Ground | 2 | 16 | 45 | 36 | 8 | 4 | 0 |
| Water | 0 | 40 | 4 | 0 | 34 | 0 | 33 |
| Places | 7 | 14 | 18 | 15 | 5 | 0 | 52 |
| Instruments | 11 | 18 | 31 | 19 | 32 | 0 | 0 |
| Close-up | 5 | 2 | 3 | 5 | 96 | 0 | 0 |
<!-- end spread -->

### Where building heights come from

<!-- heights -->
| Where the height comes from | Buildings | Share | Usual error | One in ten is off by more than | Leans |
|---|---|---|---|---|---|
| City survey, in the neighbourhoods drawn up close | 9,064 | 7.1% | 0.4 m | 1.5 m | neither way |
| a mapper's own figure in OpenStreetMap | 405 | 0.3% | 1.0 m | 3.4 m | 0.5 m too high |
| floors counted | 261 | 0.2% | 1.4 m | 4.2 m | 0.5 m too high |
| estimated by machine from pictures (Microsoft) | 44,699 | 35.1% | 1.8 m | 4.0 m | 1.7 m too low |
| a default for its size and kind: nothing is known | 72,888 | 57.2% | 2.5 m | 4.5 m | 2.2 m too high |
| set by a rule for one building, or a model | 192 | 0.2% | 0.6 m | 3.4 m | neither way |
<!-- end heights -->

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
| Water | share of lakes and larger creeks drawn. Never an A: depth and banks are estimates. Skaha Lake is drawn about 4 m high, so its shore gets a C at best | | 75% | 50% | 25% | less |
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
- Why the ground around Vernon lies high was not looked into. The laser survey puts the shore of Kalamalka Lake at 391.8 m and the map draws the lake at 392.6 m, so the fault is in the map's ground and not in the survey.

## Ten areas compared on screen

Looked at on 25 December 2026 at night and with the light set to 13:00, from 650 and 1,100 m, on a desktop-sized window in a container without a graphics card. That shows what is there, not how fine it is.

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
| Parker Cove | cabins in woods all over, some trees in the road | C trees, D streets |
| Big White | village, lifts, runs named and by difficulty; buildings plain | D heights, E close-up. The runs and lifts are good, and no grade here counts them |

The first look changed the audit. Glenrosa had its C for trees from woods away from the houses. Trees are now counted only within 25 m of a house, which lowered the grade of more areas than it raised.

Not looked at: a phone's size, and summer.

## Run it again

    npm install
    CITY=kelowna sh tools/get-city.sh                                            # the released map
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/measure.py fetch   # once: the laser survey, a minute or two
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/measure.py         # about a minute: measures.json
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/leads.py           # tests the City's survey: leads.json
    python3 cities/kelowna/audit/grade.py                                        # grades.csv, and the tables in this file
    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/test_audit.py

`grade.py` alone needs no download: it makes every grade and both rankings from `measures.json`, and `--check` says whether this file still agrees. `measure.py` also needs what the bake reads, in `.geo/kelowna`
(see [KELOWNA.md](KELOWNA.md)), from the same Overture release as the map, `2026-12-16.0`. Overture takes old releases away after some weeks. After that a new map can be measured, but this one only from `measures.json`.
`instruments.json` is a copy of the live list from 25 December 2026, and `UNDER_WAY` in `grade.py` is written by hand: bring both up to date first.

All figures for every area are in [grades.csv](../cities/kelowna/audit/grades.csv).
