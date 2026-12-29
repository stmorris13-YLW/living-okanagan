# Geographic programme

How the map is improved **place by place**. The seven epics of the [backlog](PRODUCT-BACKLOG.md) say *what* the map can learn to do; this says *where*, and compares places with each other. It stands beside the epics and replaces none of them.

**Nothing here is authorised.** Naming a region, grading it or putting it first starts no work. Only a row in the [work queue](WORK-QUEUE.md) with the user's yes does.

| Question | Document |
|---|---|
| Which regions there are, which area belongs to which, how a place is assessed, how regional work runs | this file |
| What could be done in each place, compared and put in order | [GEOGRAPHIC-OPPORTUNITIES.md](GEOGRAPHIC-OPPORTUNITIES.md) |
| What stands in one region today, and its own opportunities | one file for each region, linked [below](#the-eight-regions) |
| How each area scores, measured on a released map | the [coverage audit](COVERAGE-AUDIT.md) (Q001), accepted on 25 December 2026. Each region's file sums it up |
| How the backlog's items are divided by region | [PRODUCT-BACKLOG.md](PRODUCT-BACKLOG.md#regional-delivery) |

Written on 25 December 2026 from `main` at `6168a3d`. `cities/kelowna/tests/geographic-programme.test.ts` fails when an area is missing or stands twice, or when these files and the backlog disagree.

## Why by region

The map covers 7,676 km² since its north edge moved to 50.41° for SilverStar (Q016); the shares below are of the 7,056 km² it covered before. The 111 areas named then are 317 km² of that, 4.5%, and nearly all of them are built-up land: no mountain, lake or forest is an area. Kelowna has 137 of the 143 landmark cards and every area drawn up close. A list of capabilities does not show that; a list of places does.

What we want: every community recognisable to the people who live there, the land between them as true as data allows, and effort going where it does the most good and not where there are most people.

## The eight regions

| ID | Region | Areas | Built-up land | Share of the map's land | What it takes in |
|---|---|---|---|---|---|
| REG-01 | [North Okanagan](regions/north-okanagan.md) | 30 | 77.0 km² | 9.1% | Vernon, Coldstream, Lumby, Lavington and the communities round them, to the north edge of the map. |
| REG-02 | [Lake Country](regions/lake-country.md) | 6 | 26.6 km² | 3.0% | Winfield, Woodsdale, Oyama, Okanagan Centre, Carr's Landing and Lakestone, with Wood Lake and the south of Kalamalka Lake. |
| REG-03 | [Central Kelowna](regions/central-kelowna.md) | 33 | 98.4 km² | 6.0% | The City of Kelowna, from Kettle Valley to McKinley Beach, with Ellison and the airport beside it. |
| REG-04 | [Westside](regions/westside.md) | 19 | 44.9 km² | 5.2% | West Kelowna with Westbank, the two Tsinstikeptum reserves, and the communities along the west shore to Killiney Beach. |
| REG-05 | [Peachland](regions/peachland.md) | 2 | 8.2 km² | 1.3% | Peachland and Trépanier. |
| REG-06 | [Summerland](regions/summerland.md) | 6 | 23.1 km² | 2.6% | Summerland, Prairie Valley, Garnet Valley, Crescent Beach and Trout Creek, with Faulder. |
| REG-07 | [Penticton and South Okanagan](regions/penticton.md) | 11 | 37.1 km² | 5.2% | Penticton, Naramata, Poplar Grove, West Bench, Skaha Hills and the northern part of Skaha Lake. |
| REG-08 | [Mountains and rural landscapes](regions/mountains-and-rural.md) | 5 | 3.6 km² | 67.7% | Big White, SilverStar, Joe Rich, Beaverdell and Carmi, and all land that belongs to no other region: highlands, forests, lakes and backcountry. |

Built-up land is the size of the areas' outlines. The share counts everything by [the rule for land](#the-land-between). Regions are for planning only: nothing on the map shows them, and they are not districts of any authority.

**How they were drawn.** An area goes to the region of the municipality it lies in. Where it lies in none, it is a judgement, and the reason is given below or in the region's file. Borders were looked up in the Province's data (municipalities, regional districts, electoral areas, reserves), on 25 December 2026.

**The numbers are permanent.** If the user moves an area, its row changes and the ID stays.

### What did not fit, and what was decided

Decided by the user on 25 December 2026, as proposed (PD-12, in [the list of decisions](PRODUCT-DEPENDENCIES.md#decisions-for-the-user)). The evidence stays here, for whoever asks again.

| Case | Evidence | Decided | The alternative |
|---|---|---|---|
| The west shore north of West Kelowna: Traders Cove, Wilson Landing, La Casa, Fintry, Ewings Landing, Killiney Beach | all in the electoral area Central Okanagan West (Traders Cove 74%), none in West Kelowna but the rest of that. The four northern ones lie nearer to Vernon (19 to 24 km in a straight line) than to Westbank Centre (33 to 41) | REG-04: the regional district they belong to | make them a region of their own, or give the northern four to REG-01 |
| Parker Cove | 55% North Okanagan B, 45% Central Okanagan West, 46% on the reserve Okanagan 1 | REG-01, with the reserve it stands on | REG-04, with the shore south of it |
| Ellison and the airport | Ellison 95%, the airport's outline 76% in Central Okanagan East | REG-03: everything there turns to the city | a region beyond the city limits, which would hold two areas |
| Joe Rich | Central Okanagan East, a rural valley on Highway 33 | REG-08 | REG-03, whose regional district it shares |
| Faulder | Okanagan-Similkameen F, outside Summerland | REG-06 | REG-08 |
| Name "Central Kelowna" | the region is the whole city and Ellison | keep the user's name | "Kelowna" |
| Name "Penticton and South Okanagan" | the map ends in the middle of Skaha Lake. Okanagan Falls, Oliver and Osoyoos are not on it | keep the user's name, and say so | "Penticton and Naramata" |
| Big White and the mountains in one region | one resort beside 4,800 km² of forest and highland | REG-08 as the user drew it, with Big White as its own work package | a region for the resort |

No area stands in two regions. Two pairs of outlines overlap by less than a hectare (South Boucherie with Tsinstikeptum 9, Guisachan with Capri Landmark), which changes nothing.

### The land between

For any point that is in no area, in this order:

1. inside a municipality or reserve: that one's region;
2. within 3.5 km of an area, as `cities/kelowna/bake/areas.py` reaches: the nearest area's region;
3. anywhere else: REG-08.

The rule is for counting. Named features have a home of their own, so that nobody works on half of one:

| Feature | Home | Also concerns |
|---|---|---|
| Okanagan Lake | all of REG-01 to REG-07, each for its own shore | its level and water are one thing: MAP-014, across regions |
| Kalamalka Lake | REG-01 | REG-02, the southern shore |
| Wood Lake | REG-02 | |
| Ellison Lake | REG-03 | REG-02 |
| Swan Lake | REG-01 | all of it, since the north edge moved |
| Skaha Lake | REG-07 | more than half of it is off the map |
| Kalamalka Lake Provincial Park | REG-01 | |
| Knox Mountain, Dilworth Mountain, Mission Creek below the canyon | REG-03 | the creek's upper valley is REG-08 |
| Mount Boucherie, Rose Valley | REG-04 | |
| Fintry Protected Area | REG-04 | REG-08, its upper part |
| Giants Head | REG-06 | |
| Skaha Bluffs, the Naramata bench | REG-07 | |
| Okanagan Mountain Provincial Park | REG-08 | REG-03, REG-07 |
| Myra-Bellevue Provincial Park, Graystokes Provincial Park | REG-08 | REG-03, where one enters the first |
| Okanagan Rail Trail | WS-RAILTRAIL's, done | REG-01, REG-02, REG-03 |
| Kettle Valley Rail Trail | across regions: OPP-008 | REG-03, REG-06, REG-07, REG-08 |

## The areas

One row for each of the 112 areas in `cities/kelowna/areas.geojson`. This table is the only place that says which region an area is in; the audit and the regional files take it from here.

**Kind**

| Kind | Means | Areas |
|---|---|---|
| urban centre | one of the City of Kelowna's own, with the City's outline. **The only official outlines on the map** | 4 |
| town | the centre of the municipality of that name. Not its borders | 5 |
| neighbourhood | a part of a municipality, by its middle | 79 |
| community | a settlement outside any municipality | 16 |
| reserve | a First Nation's reserve | 4 |
| airport, resort | what they say | 2, 2 |

**Official name** is what BC Geographical Names calls a feature of that name within 3 km. "none" means that no such entry was found: the name may be a developer's, a municipality's or simply in use. It is not wrong, and not to be called official. **Lies in** is how much of the outline is in which municipality, electoral area or reserve; parts under 2% are left out.

| Area | Region | Kind | Official name | Lies in | Note |
|---|---|---|---|---|---|
| Adventure Bay | REG-01 | neighbourhood | Bay | Vernon |  |
| Alexis Park | REG-01 | neighbourhood | none | Vernon 94%, North Okanagan B 6% |  |
| Amblands | REG-01 | neighbourhood | none | Vernon |  |
| BX Creek Estates | REG-01 | neighbourhood | none | Vernon |  |
| Beachcomber Bay | REG-01 | neighbourhood | Community, Bay | Vernon |  |
| Bella Vista | REG-01 | neighbourhood | none | Vernon |  |
| Bella Vista West | REG-01 | neighbourhood | none | Vernon 98%, North Okanagan B 2%; reserve Okanagan 1 2% |  |
| Blue Jay | REG-01 | neighbourhood | none | North Okanagan B 77%, Vernon 23% |  |
| Coldstream | REG-01 | town | District Municipality | Coldstream |  |
| Downtown Vernon | REG-01 | neighbourhood | none | Vernon |  |
| East Hill | REG-01 | neighbourhood | none | North Okanagan C 60%, Vernon 40% |  |
| Ellison Landing | REG-01 | neighbourhood | none | Vernon |  |
| Foothills | REG-01 | neighbourhood | none | North Okanagan C 53%, North Okanagan B 29%, Vernon 18% | touches the edge of the map |
| Harwood | REG-01 | neighbourhood | none | Vernon 58%, North Okanagan C 42% |  |
| Kedleston | REG-01 | community | Locality | North Okanagan C 96%, Vernon 2% | a fifth of the outline runs off the map |
| Lavington | REG-01 | neighbourhood | Community | Coldstream 95%, North Okanagan D 5% |  |
| Lumby | REG-01 | town | Village | North Okanagan D 54%, Lumby 46% | more than half of the outline is outside the village |
| Middleton Mountain | REG-01 | neighbourhood | none | Coldstream 66%, Vernon 25%, North Okanagan C 9% |  |
| Mission Hill | REG-01 | neighbourhood | none | Vernon |  |
| North Vernon | REG-01 | neighbourhood | none | North Okanagan B 53%, North Okanagan C 34%, Vernon 12% |  |
| Okanagan 1 | REG-01 | reserve | Reserve | North Okanagan B; reserve Okanagan 1 96% | an eighth of the outline runs off the map; only its built-up part has an outline |
| Okanagan Landing | REG-01 | neighbourhood | Community | Vernon 94%, North Okanagan B 6%; reserve Priest's Valley 6 6% |  |
| Parker Cove | REG-01 | community | none | North Okanagan B 55%, Central Okanagan West 45%; reserve Okanagan 1 46% | on the west shore, in two regional districts: PD-12 |
| Polson | REG-01 | neighbourhood | none | Vernon 92%, North Okanagan C 8% |  |
| Predator Ridge | REG-01 | neighbourhood | none | Vernon |  |
| Roxborough by the Creek | REG-01 | neighbourhood | none | North Okanagan B 66%, Vernon 34% |  |
| The Cliffs | REG-01 | neighbourhood | none | Vernon 90%, Coldstream 10% |  |
| The Commonage | REG-01 | neighbourhood | none | Vernon 95%, North Okanagan B 5% |  |
| The Terraces | REG-01 | neighbourhood | none | Vernon |  |
| West Vernon | REG-01 | neighbourhood | none | Vernon |  |
| Carr's Landing | REG-02 | neighbourhood | Carrs: Community | Lake Country |  |
| Lakestone | REG-02 | neighbourhood | none | Lake Country 87%, Kelowna 13% |  |
| Okanagan Centre | REG-02 | neighbourhood | Community | Lake Country |  |
| Oyama | REG-02 | neighbourhood | Community | Lake Country |  |
| Winfield | REG-02 | neighbourhood | Community | Lake Country 65%, Kelowna 35%; reserve Duck Lake 7 19% | the outline takes in part of Kelowna and of a reserve |
| Woodsdale | REG-02 | neighbourhood | Community | Lake Country |  |
| Benvoulin | REG-03 | neighbourhood | Community | Kelowna |  |
| Black Mountain | REG-03 | neighbourhood | none | Kelowna |  |
| Braeloch | REG-03 | neighbourhood | Locality | Kelowna |  |
| Capri Landmark | REG-03 | urban centre | none | Kelowna |  |
| Crawford | REG-03 | neighbourhood | none | Kelowna |  |
| Dilworth Mountain | REG-03 | neighbourhood | none | Kelowna |  |
| Downtown Kelowna | REG-03 | urban centre | none | Kelowna |  |
| East Kelowna | REG-03 | neighbourhood | Community | Kelowna |  |
| Ellison | REG-03 | community | Community | Central Okanagan East 95%, Kelowna 5% | not in the City: PD-12 |
| Gallagher's Canyon | REG-03 | neighbourhood | none | Kelowna 90%, Central Okanagan East 10% |  |
| Glenmore | REG-03 | neighbourhood | none | Kelowna |  |
| Guisachan | REG-03 | neighbourhood | none | Kelowna |  |
| Kelowna Airport | REG-03 | airport | none | Central Okanagan East 76%, Kelowna 24% | the outline reaches past the city limits |
| Kettle Valley | REG-03 | neighbourhood | none | Kelowna 98%, Central Okanagan East 2% |  |
| Kirschner Mountain | REG-03 | neighbourhood | none | Kelowna |  |
| Lower Mission | REG-03 | neighbourhood | none | Kelowna |  |
| Magic Estates | REG-03 | neighbourhood | none | Kelowna |  |
| McKinley Beach | REG-03 | neighbourhood | none | Kelowna |  |
| McKinley Landing | REG-03 | neighbourhood | Community | Kelowna |  |
| Midtown | REG-03 | urban centre | none | Kelowna |  |
| North End | REG-03 | neighbourhood | none | Kelowna |  |
| North Kelowna | REG-03 | neighbourhood | none | Kelowna |  |
| Okanagan Mission | REG-03 | neighbourhood | Community | Kelowna |  |
| Pandosy Village | REG-03 | urban centre | none | Kelowna |  |
| Quail Ridge | REG-03 | neighbourhood | none | Kelowna |  |
| Rutland | REG-03 | neighbourhood | Community | Kelowna |  |
| Southeast Kelowna | REG-03 | neighbourhood | none | Kelowna |  |
| Southridge | REG-03 | neighbourhood | none | Kelowna |  |
| The Ponds | REG-03 | neighbourhood | none | Kelowna |  |
| Tower Ranch | REG-03 | neighbourhood | none | Kelowna 94%, Central Okanagan East 6% |  |
| UBC Okanagan | REG-03 | neighbourhood | none | Kelowna |  |
| Upper Mission | REG-03 | neighbourhood | none | Kelowna |  |
| Wilden | REG-03 | neighbourhood | none | Kelowna |  |
| Boucherie Centre | REG-04 | neighbourhood | none | West Kelowna |  |
| Casa Loma | REG-04 | neighbourhood | none | West Kelowna |  |
| Ewings Landing | REG-04 | community | Ewing: Landing | Central Okanagan West | nearer to Vernon than to Westbank: PD-12 |
| Fintry | REG-04 | community | Locality | Central Okanagan West | nearer to Vernon than to Westbank: PD-12 |
| Gellatly | REG-04 | neighbourhood | Community | West Kelowna |  |
| Glenrosa | REG-04 | neighbourhood | Community | West Kelowna |  |
| Green Bay | REG-04 | neighbourhood | Bay | West Kelowna |  |
| Killiney Beach | REG-04 | community | Community | Central Okanagan West | nearer to Vernon than to Westbank: PD-12 |
| La Casa | REG-04 | community | none | Central Okanagan West | nearer to Vernon than to Westbank: PD-12 |
| Lakeview Heights | REG-04 | neighbourhood | Community | West Kelowna |  |
| Shannon Lake | REG-04 | neighbourhood | Lake | West Kelowna |  |
| Smith Creek | REG-04 | neighbourhood | Creek | West Kelowna |  |
| South Boucherie | REG-04 | neighbourhood | none | West Kelowna |  |
| Traders Cove | REG-04 | community | Cove, Community | Central Okanagan West 74%, West Kelowna 26% | PD-12 |
| Tsinstikeptum 10 | REG-04 | reserve | Reserve | Central Okanagan West; reserve Tsinstikeptum 10 89% | outline from OpenStreetMap |
| Tsinstikeptum 9 | REG-04 | reserve | Reserve | Central Okanagan West; reserve Tsinstikeptum 9 92% | outline from OpenStreetMap |
| West Kelowna Estates / Rose Valley | REG-04 | neighbourhood | none | West Kelowna |  |
| Westbank Centre | REG-04 | neighbourhood | Westbank: Community | West Kelowna |  |
| Wilson Landing | REG-04 | community | Locality | Central Okanagan West | PD-12 |
| Peachland | REG-05 | town | District Municipality | Peachland |  |
| Trépanier | REG-05 | neighbourhood | Community | Peachland 89%, Central Okanagan West 11% |  |
| Crescent Beach | REG-06 | neighbourhood | Community | Summerland |  |
| Faulder | REG-06 | community | Railway Point | Okanagan-Similkameen F | outside Summerland, reached through it: PD-12 |
| Garnet Valley | REG-06 | neighbourhood | Community | Summerland 94%, Okanagan-Similkameen F 6% |  |
| Prairie Valley | REG-06 | neighbourhood | Community | Summerland |  |
| Summerland | REG-06 | town | District Municipality | Summerland |  |
| Trout Creek | REG-06 | neighbourhood | Community, Creek | Summerland |  |
| Naramata | REG-07 | community | Community | Okanagan-Similkameen E |  |
| Penticton | REG-07 | town | City | Penticton |  |
| Penticton 1 | REG-07 | reserve | Reserve | Okanagan-Similkameen I 80%, Okanagan-Similkameen F 19%; reserve Penticton 1 96% | only its built-up part has an outline |
| Penticton Airport | REG-07 | airport | none | Penticton 95%, Okanagan-Similkameen I 5%; reserve Penticton 1 5% |  |
| Poplar Grove | REG-07 | neighbourhood | Community | Penticton 89%, Okanagan-Similkameen E 11% |  |
| Redlands | REG-07 | neighbourhood | none | Penticton 98%, Okanagan-Similkameen D 2% |  |
| Skaha Hills | REG-07 | community | none | Okanagan-Similkameen I 87%, Penticton 13%; reserve Penticton 1 77% | mostly on reserve land |
| South Penticton | REG-07 | neighbourhood | none | Penticton |  |
| Uplands | REG-07 | neighbourhood | none | Penticton |  |
| West Bench | REG-07 | community | Community | Okanagan-Similkameen F 92%, Penticton 7%; reserve Penticton 1 6% |  |
| Wiltse | REG-07 | neighbourhood | none | Penticton 89%, Okanagan-Similkameen D 11% |  |
| Beaverdell | REG-08 | community | Community | Kootenay Boundary E | a tenth of the outline runs off the map |
| Big White | REG-08 | resort | Recreational Community | Kootenay Boundary E |  |
| SilverStar | REG-08 | resort | Recreational Community | North Okanagan C | named and outlined with Q016, after the audit, so it has no grade |
| Carmi | REG-08 | community | Locality | Kootenay Boundary E |  |
| Joe Rich | REG-08 | community | none | Central Okanagan East | rural, on the way to Big White: PD-12 |

### Boundaries and names to know about

- **Most outlines are worked out, not official**: the nearest built-up land to a name. They are good for lights, detail and counting, and not for telling people where they live. Correcting them is OPP-002.
- **Four outlines ran past the edge of the map**: Kedleston, Okanagan 1, Beaverdell and Foothills. Since the north edge moved it is Beaverdell alone, but the outlines of the other three still end where the old edge was. A share of buildings or trees there has to be taken of the part that is on the map.
- **Settlements the Province names that have no area**: Blue Springs, McCulloch, Myra, Chute Lake, Nahun, Caesars and Greata. Chute Lake was left out on purpose in `areas.py`; why the others have none was not looked into. Cedar Grove, Pixie Beach, Westside and Westbank lie inside an area of another name.
- **Reserves with no name on the map**: Penticton 2, Penticton 3A, Mission Creek 8, Duck Lake 7, Medicine Creek 12, Medicine Hill 11, Priest's Valley 6 and Swan Lake 4, and by the north edge Harris 3 and Otter Lake 2, which came onto the map when it moved. The communities are consulted first (PD-13). No agent adds them, or writes to anyone about it.
- **Off the map, and not to be planned for**: Armstrong and the north of Spallumcheen, Okanagan Falls and everything south. The [vision](PRODUCT-VISION.md#in-scope-and-not) keeps the map at its present size, which the user made taller for SilverStar on 26 December 2026.
- **On the map since then, without an area of its own**: the south of Spallumcheen, with Grandview. Only what SilverStar needs was added.

## How a place is assessed

Seven dimensions, the same for every region, area and stretch of land. Each subject gets one grade, a reason, and the source and method behind it.

| Grade | When |
|---|---|
| **Accurate and sufficiently complete** | compared with an independent source, and good enough for close views here |
| **Present but requiring improvement** | there, but coarse, dated, estimated or unexplained |
| **Incomplete** | some of it is there, and it is known that some is not |
| **Missing** | known to exist in the real place, and not on the map |
| **Not applicable** | the place has none, with the reason: a mountain has no beaches |
| **Unknown or not yet assessed** | nobody has looked, or nothing was found to compare with |

Rules for a grade:

- **What the data has and what the place has are two questions.** No data found is "unknown", never "not applicable" and never "missing". A place does not matter less because nobody publishes about it.
- "Not applicable" needs its reason, "accurate" its comparison.
- Measured, recorded, estimated, representative and simulated stay apart, as in the vision.
- Work on an open branch is "under way", with the branch named. It is no gap, and it is not on the map either.
- A grade belongs to a released map with its checksum. A region has no overall score.

### A — Terrain and natural geography

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Elevation and terrain fidelity | which source the ground has here, its spacing, and its error against the laser survey | MAP-012 |
| Mountain and valley features | named features against the Province's list of names | MAP-012, MAP-016 |
| Slope and aspect | can be worked out where the ground is good enough | MAP-012 |
| Shorelines and lake edges | the drawn shore and level against outline and gauge | MAP-014 |
| Rivers, creeks and wetlands | drawn length and number against the Freshwater Atlas | MAP-015, MAP-028 |
| Forests and vegetation | source of trees: surveyed, inventory, or by zone | MAP-015, MAP-040 |
| Geological and natural landmarks | which have a name, a card, a source | MAP-016 |

### B — Built environment

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Building footprints | number and age of outlines, and where they come from | MAP-011, MAP-013 |
| Building heights | share surveyed, recorded, and by rule | MAP-011, MAP-013 |
| Roof forms and detail | whether the area is drawn up close, and how | MAP-011 |
| Major landmarks | cards, models, and those the community would miss | MAP-011, MAP-022 |
| Neighbourhood density | built-up land and buildings to the hectare | MAP-011 |
| Commercial and industrial areas | land use and shopfronts | MAP-011, MAP-021 |
| Civic and community buildings | against municipal lists, where they exist | MAP-021, MAP-013 |

### C — Transport and connectivity

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Roads and streets | length and lanes against the provincial road atlas | MAP-036 |
| Bridges and crossings | whether they stand clear and meet the road | MAP-036, MAP-020 |
| Walking and cycling networks | lengths, and gaps | MAP-019, MAP-020 |
| Rail and trail | lines, stations and what is closed | MAP-019, MAP-020 |
| Transit coverage | stops and lines of the three systems | MAP-035 |
| Rural and regional connections | highways, forest roads, services between towns | MAP-034, MAP-036 |

### D — Community and destinations

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Parks and public spaces | drawn, named, with outline and manager | MAP-017 |
| Beaches and waterfront access | shape, access and facilities | MAP-018 |
| Community facilities | marks and cards by kind | MAP-021 |
| Schools and public amenities | the same | MAP-021 |
| Local landmarks | cards by community | MAP-022 |
| Points of interest | cards by kind, with source | MAP-022, MAP-025 |
| Recreation and tourism | trails, camps, golf, skiing, makers of drink | MAP-019, MAP-023, MAP-025 |

### E — Agriculture and land use

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Orchards | ground, and crop if known | MAP-024 |
| Vineyards | the same | MAP-024 |
| Agricultural land | the area protected or farmed | MAP-024 |
| Irrigation, where permitted | what the owner publishes | MAP-024, MAP-037 |
| Rural properties | as land, never as somebody's home | MAP-024 |
| Forest and natural cover | year of the source and what changed since | MAP-015 |

### F — Infrastructure

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Water and drainage | which utility is shown, which is not | MAP-037, MAP-038 |
| Public utilities, where permitted | what the owner publishes; PD-05 | MAP-037 |
| Floodplain and storm water | published maps, their year and purpose; PD-06 | MAP-038 |
| Public infrastructure and transport assets | bridges, airports, cameras, works | MAP-036, MAP-039 |

### G — Time and environmental change

| Subject | What the grade rests on | Backlog |
|---|---|---|
| Urban development | buildings newer than the data; projects | MAP-039 |
| Historical geography | old maps, railways, former shores | MAP-041, MAP-043 |
| Wildfire and recovery | outlines, and the forest as it is now | MAP-031 |
| Seasonal change | what follows the calendar or a reading, what is a preview | MAP-033, MAP-042 |
| Environmental monitoring | instruments, and the distance to the nearest | MAP-026, MAP-027, MAP-052 |

## How regional work runs

Four stages. Each needs its own yes, and none leads to the next by itself.

| Stage | Result | Changes code or map | Permission |
|---|---|---|---|
| 1. **Assess** a region or a subject | a report, and grades | no | a queue row in mode `research` or `assessment` |
| 2. **Propose** a work package | a row in the queue: region, areas, opportunity, backlog item, scope, files | no | the user's yes to the row, before stage 3 |
| 3. **Build** it | a registered workstream on its own branch, as `docs/WORKTREE-PROTOCOL.md` says | yes | `authorised`, for that package only |
| 4. **Release** it | a map, where anything baked has changed | yes | the user's yes to that release |

**A work package** is one capability in one region, or in one part of it, that can be looked at and judged by itself: "MAP-022 in REG-07: ten landmarks of Penticton with cards" and not "improve Penticton". It names its opportunity (`OPP-702`), keeps the backlog item's ID, and gets a queue ID of its own. The backlog item stays `proposed` or `in_progress` until all of it is done; the package's state is in the queue.

**Existing work comes first.** What a workstream has built or holds is not a gap and is not planned again. The [register](WORKTREE-REGISTER.md) says who holds what, and [the queue](WORK-QUEUE.md#overlap-with-existing-work) which item each meets. Every opportunity names the workstreams it follows.

**Files.** Several regions at once meet in `bake.json` (SI-06): it is best that only one package at a time changes the bake settings. Views and cards (SI-08) and hand-built models have a file for each neighbourhood, in `cities/kelowna/places/` and `cities/kelowna/bake/`: a package keeps to its own. The protocol's rules for shared files hold in any case.

### Acceptance for every regional package

Beside the criteria of its backlog item:

- The areas it covers are named from [the table](#the-areas), and every one of them is done or listed as left out, with the reason
- Each thing added has a source, its terms and a date in the records, before release
- No name or boundary is shown as official that is not; official names are spelled as the source spells them
- The grades it set out to change are given before and after, by the audit's script where it measures them
- The edge to the neighbouring area and region has been looked at, by day and night, in summer and winter, and on a phone
- The places under "Look at" in the region's file have been looked at
- Other regions and other cities are as they were
- The region's file, the opportunity and the queue row say what is now true

### First Nations

The user decided on 25 December 2026: **First Nations are consulted** before the map shows more of their communities, places, names or stories (PD-13). For every package that touches a reserve, a place name in nsyilxcən or a syilx story:

- What is on the map stays as it is, and nothing is added, until the community concerned has been asked and its answer is written down with its date.
- Public data is no substitute. That a reserve's outline or a name can be downloaded does not settle whether to show it.
- "No", "not yet" and "not like that" are answers, and are kept to.
- An agent prepares what the user asks for, and writes to nobody. Who asks, and how, is the user's.

### Checks on data

Before a source is used, or called tested:

1. Read `cities/kelowna/DATA_SOURCES.md` and the registry: it may be in use already.
2. Fetch a sample from the publisher itself. Write down the address, the date and how much of the region it covers.
3. Read the terms: may it be copied, changed and shown to the public, and what credit does it ask for? Terms that include an indemnity, or none at all, go to the user.
4. Ask whether it should be shown even if it may: private homes, restricted utilities, places a First Nation or a land manager does not want found.
5. Record it before building on it.

**Not to be used**: the City of Kelowna's aerial photographs, which state no licence, not even to trace; its 3D mesh, which is for internal use; street photographs and other companies' maps. The reasons are in [KELOWNA.md](KELOWNA.md).

## When a request names a place

An agent follows "When the task has a place" in the [work queue](WORK-QUEUE.md#when-the-task-has-a-place). In short: area, region, grades, opportunity, backlog item, who else is there, files, criteria, sources. If the user has not said yes to it, that is where it ends.

## Keeping this file

- Regions and areas change only with the user's yes. A new area in `areas.geojson` needs its row here in the same commit: the test fails without it.
- Each regional workstream edits its own region's file. Changes to this one are rare and small.
- When the audit is run again on a new map, the tables under "Assessment" in the regions' files are made again from its `grades.csv`.
