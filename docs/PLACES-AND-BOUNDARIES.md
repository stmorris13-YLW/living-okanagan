# Places and their official boundaries

The result of [Q024](WORK-QUEUE.md#q024) ([MAP-059](PRODUCT-BACKLOG.md#map-059--places-and-their-official-boundaries)), an assessment that the user authorised on 29 December 2026. It changes nothing on the map. Every step at the end needs a yes of its own.

**Outside this item**: everything that [PD-13](PRODUCT-DEPENDENCIES.md#decisions-for-the-user) and [the rule](GEOGRAPHIC-PROGRAMME.md#first-nations) hold back. The map's list of areas and the Province's names also hold what is outside this item. It was left out before anything was looked at, and is not listed or counted here. Where a border touches it, this document says "left to PD-13" and stops.

## In short

- **The Province publishes legal borders** for every municipality, regional district and electoral area on the map, and an official name for 42 of the 108 areas below. For the other 66 no official name was found. They may still be the right names: a developer's, a city's or simply those in use.
- **Only four outlines on the map are official**: Downtown Kelowna, Pandosy Village, Capri Landmark and Midtown. They still agree with what the City of Kelowna publishes, to 5 m.
- **The other areas below are worked out from where houses stand, and some mislead.** Of the 86 areas that are named as part of a municipality and leave nothing to PD-13, 23 have more than 2% of their outline outside it, and seven have more than half outside. More than half of "Lumby" is not in the Village of Lumby.
- **Official outlines should stand beside the worked-out ones, not replace them.** The two answer different questions: "whose land is this" and "where are the houses". Lights, close-up detail, surveyed ground and the audit need the second.
- **That is also the cheap way.** A line kept in a file of its own needs no map release. Changing an outline in `areas.geojson` does, and a new audit as well.
- **No city's own neighbourhood outlines are ready to use.** Kelowna's catalogue has none. West Kelowna offers a set; its terms, by a search result, include an indemnity. Vernon's and Penticton's sites could not be opened.
- **The terms are not quite settled.** The Province's licence allows this use, with a credit. But it counts only for data sets whose record names it, and those records could not be opened from here.

### What the user has to decide

| | Question | Suggested |
|---|---|---|
| 1 | Are the Province's terms accepted for borders and names? The records were opened later on 29 December 2026: see [below](#the-terms) | **yes, said the user on 29 December 2026** |
| 2 | Should the map show official borders at all, and which: municipalities only, or electoral areas as well? | **the user, 29 December 2026: the ten municipalities, in a layer that starts off**; not before the First Nations concerned have been consulted, where a border touches a reserve |
| 3 | Should a neighbourhood's outline say in words that this map worked it out? | **yes, said the user on 29 December 2026**: "Drawn by this map from where the houses stand. Not an official boundary." Built the same day, in the list of places and under City activity. It is left out for the four urban centres whose outlines are the City of Kelowna's own, where it would be untrue, and nothing is said about the reserves (PD-13) |
| 4 | May seven outlines that lie mostly outside the municipality they seem to belong to stay as they are? | **yes for now, said the user on 29 December 2026**. Lumby and the airport are worth mending in the next map release |
| 5 | Does the user accept West Kelowna's terms, indemnity included? | **no, not for now, said the user on 29 December 2026**: its data is not used |

## The places

One row for each area of `cities/kelowna/areas.geojson` that is within this item.

- **Official name**: the name, kind and number of the entry in BC Geographical Names (`WHSE_BASEMAPPING.GNS_GEOGRAPHICAL_NAMES_SP` at `openmaps.gov.bc.ca`), fetched on 29 December 2026. "None found" means no settlement of that name within 3.5 km of the outline. A bay, hill or creek of the same name is mentioned, and is not the place.
- **Kind**: where the Province calls the place a city, a village or a district municipality, that. Otherwise as in [the programme's table](GEOGRAPHIC-PROGRAMME.md#the-areas): "neighbourhood" for a named part of a town, "locality" for a settlement outside every municipality. The Province calls most of both "Community". No "town" was found: Peachland and Summerland are district municipalities.
- **Whose**: the municipality or electoral area the outline lies in, computed on 29 December 2026 from the Province's legal borders of the same day. Shares under 2% are left out. A name with a letter or with East or West is an electoral area of that regional district. The dates of the borders are [in the next section](#municipalities-and-electoral-areas).

| Area | Official name | Kind | Whose |
|---|---|---|---|
| **REG-01, North Okanagan** | | | |
| Adventure Bay | none found; the bay has the name (7557) | neighbourhood | Vernon |
| Alexis Park | none found | neighbourhood | Vernon 94%, North Okanagan B 6% |
| Amblands | none found | neighbourhood | Vernon |
| BX Creek Estates | none found | neighbourhood | Vernon |
| Beachcomber Bay | Beachcomber Bay: Community, 19536 | neighbourhood | Vernon |
| Bella Vista | none found | neighbourhood | Vernon |
| Bella Vista West | none found | neighbourhood | Vernon; its edge: left to PD-13 |
| Blue Jay | none found | neighbourhood | North Okanagan B 77%, Vernon 22% |
| Coldstream | Coldstream: District Municipality, 18063 | district municipality, its middle | Coldstream |
| Downtown Vernon | none found | neighbourhood | Vernon |
| East Hill | none found | neighbourhood | North Okanagan C 60%, Vernon 40% |
| Ellison Landing | none found | neighbourhood | Vernon |
| Foothills | none found | neighbourhood | North Okanagan C 53%, North Okanagan B 29%, Vernon 18% |
| Harwood | none found | neighbourhood | Vernon 59%, North Okanagan C 41% |
| Kedleston | Kedleston: Locality, 11403 | locality | North Okanagan C 97%, North Okanagan B 2%, Vernon 2% |
| Lavington | Lavington: Community, 6007 | neighbourhood | Coldstream 94%, North Okanagan D 6% |
| Lumby | Lumby: Village, 18676 | village, its middle | North Okanagan D 54%, Lumby 46% |
| Middleton Mountain | none found; the hill is Mount Middleton | neighbourhood | Coldstream 64%, Vernon 26%, North Okanagan C 10% |
| Mission Hill | none found | neighbourhood | Vernon |
| North Vernon | none found | neighbourhood | North Okanagan B 53%, North Okanagan C 35%, Vernon 13% |
| Okanagan Landing | Okanagan Landing: Community, 6226 | neighbourhood | Vernon; its edge: left to PD-13 |
| Parker Cove | none found | locality | left to PD-13 |
| Polson | none found | neighbourhood | Vernon 92%, North Okanagan C 8% |
| Predator Ridge | none found; a ridge 3.1 km away has the name (39657) | neighbourhood | Vernon |
| Roxborough by the Creek | none found | neighbourhood | North Okanagan B 66%, Vernon 34% |
| The Cliffs | none found | neighbourhood | Vernon 89%, Coldstream 11% |
| The Commonage | none found | neighbourhood | Vernon 95%, North Okanagan B 5% |
| The Terraces | none found | neighbourhood | Vernon |
| West Vernon | none found | neighbourhood | Vernon |
| **REG-02, Lake Country** | | | |
| Carr's Landing | Carrs: Community, 5926 | neighbourhood | Lake Country |
| Lakestone | none found | neighbourhood | Lake Country 86%, Kelowna 14% |
| Okanagan Centre | Okanagan Centre: Community, 6224 | neighbourhood | Lake Country |
| Oyama | Oyama: Community, 6097 | neighbourhood | Lake Country |
| Winfield | Winfield: Community, 6521 | neighbourhood | Lake Country and Kelowna; its edge: left to PD-13 |
| Woodsdale | Woodsdale: Community, 6549 | neighbourhood | Lake Country |
| **REG-03, Central Kelowna** | | | |
| Benvoulin | Benvoulin: Community, 12340 | neighbourhood | Kelowna |
| Black Mountain | none found | neighbourhood | Kelowna |
| Braeloch | Braeloch: Locality, 37201 | neighbourhood | Kelowna |
| Capri Landmark | none found; the City's plan says the same | neighbourhood (urban centre) | Kelowna |
| Crawford | none found | neighbourhood | Kelowna |
| Dilworth Mountain | none found; the hill is Mount Dilworth | neighbourhood | Kelowna |
| Downtown Kelowna | none found; the City's plan says Downtown | neighbourhood (urban centre) | Kelowna |
| East Kelowna | East Kelowna: Community, 5464 | neighbourhood | Kelowna |
| Ellison | Ellison: Community, 16911 | locality | Central Okanagan East 95%, Kelowna 5% |
| Gallagher's Canyon | none found | neighbourhood | Kelowna 90%, Central Okanagan East 10% |
| Glenmore | none found | neighbourhood | Kelowna |
| Guisachan | none found | neighbourhood | Kelowna |
| Kelowna Airport | none found | airport | Central Okanagan East 75%, Kelowna 25% |
| Kettle Valley | none found | neighbourhood | Kelowna 97%, Central Okanagan East 3% |
| Kirschner Mountain | none found | neighbourhood | Kelowna |
| Lower Mission | none found | neighbourhood | Kelowna |
| Magic Estates | none found | neighbourhood | Kelowna |
| McKinley Beach | none found | neighbourhood | Kelowna |
| McKinley Landing | McKinley Landing: Community, 37196 | neighbourhood | Kelowna |
| Midtown | none found; the City's plan says the same | neighbourhood (urban centre) | Kelowna |
| North End | none found | neighbourhood | Kelowna |
| North Kelowna | none found | neighbourhood | Kelowna |
| Okanagan Mission | Okanagan Mission: Community, 6227 | neighbourhood | Kelowna |
| Pandosy Village | none found; the City's plan says Pandosy | neighbourhood (urban centre) | Kelowna |
| Quail Ridge | none found | neighbourhood | Kelowna |
| Rutland | Rutland: Community, 6506 | neighbourhood | Kelowna |
| Southeast Kelowna | none found | neighbourhood | Kelowna |
| Southridge | none found | neighbourhood | Kelowna |
| The Ponds | none found | neighbourhood | Kelowna |
| Tower Ranch | none found | neighbourhood | Kelowna 93%, Central Okanagan East 7% |
| UBC Okanagan | none found | neighbourhood | Kelowna |
| Upper Mission | none found | neighbourhood | Kelowna |
| Wilden | none found | neighbourhood | Kelowna |
| **REG-04, Westside** | | | |
| Boucherie Centre | none found | neighbourhood | West Kelowna |
| Casa Loma | none found | neighbourhood | West Kelowna |
| Ewings Landing | Ewing: Landing, 18527 | locality | Central Okanagan West |
| Fintry | Fintry: Locality, 5995 | locality | Central Okanagan West |
| Gellatly | Gellatly: Community, 13875 | neighbourhood | West Kelowna |
| Glenrosa | Glenrosa: Community, 10464 | neighbourhood | West Kelowna |
| Green Bay | none found; the bay has the name (37200) | neighbourhood | West Kelowna |
| Killiney Beach | Killiney Beach: Community, 7304 | locality | Central Okanagan West |
| La Casa | none found | locality | Central Okanagan West |
| Lakeview Heights | Lakeview Heights: Community, 15056 | neighbourhood | West Kelowna |
| Shannon Lake | none found; the lake has the name (22043) | neighbourhood | West Kelowna |
| Smith Creek | none found; the creek has the name (27344) | neighbourhood | West Kelowna |
| South Boucherie | none found | neighbourhood | West Kelowna |
| Traders Cove | Traders Cove: Community, 27585 | locality | Central Okanagan West 74%, West Kelowna 26% |
| West Kelowna Estates / Rose Valley | none found | neighbourhood | West Kelowna |
| Westbank Centre | none found; Westbank (Community, 6356) stands 0.6 km outside | neighbourhood | West Kelowna |
| Wilson Landing | Wilson Landing: Locality, 6518 | locality | Central Okanagan West |
| **REG-05, Peachland** | | | |
| Peachland | Peachland: District Municipality, 7277 | district municipality, its middle | Peachland |
| Trépanier | Trépanier: Community, 6471 | neighbourhood | Peachland 88%, Central Okanagan West 12% |
| **REG-06, Summerland** | | | |
| Crescent Beach | Crescent Beach: Community, 12877 | neighbourhood | Summerland |
| Faulder | Faulder: Railway Point, 18971 | locality | Okanagan-Similkameen F |
| Garnet Valley | Garnet Valley: Community, 39613 | neighbourhood | Summerland 93%, Okanagan-Similkameen F 7% |
| Prairie Valley | Prairie Valley: Community, 22766 | neighbourhood | Summerland |
| Summerland | Summerland: District Municipality, 20267 | district municipality, its middle | Summerland |
| Trout Creek | Trout Creek: Community, 28473 | neighbourhood | Summerland |
| **REG-07, Penticton and South Okanagan** | | | |
| Naramata | Naramata: Community, 6372 | locality | Okanagan-Similkameen E |
| Penticton | Penticton: City, 7276 | city, its middle | Penticton |
| Penticton Airport | none found | airport | Penticton; its edge: left to PD-13 |
| Poplar Grove | Poplar Grove: Community, 23992 | neighbourhood | Penticton 89%, Okanagan-Similkameen E 11% |
| Redlands | none found | neighbourhood | Penticton 98%, Okanagan-Similkameen D 2% |
| Skaha Hills | none found | locality | left to PD-13 |
| South Penticton | none found | neighbourhood | Penticton |
| Uplands | none found | neighbourhood | Penticton |
| West Bench | West Bench: Community, 26052 | locality | Okanagan-Similkameen F; its edge: left to PD-13 |
| Wiltse | none found | neighbourhood | Penticton 88%, Okanagan-Similkameen D 11% |
| **REG-08, Mountains and rural landscapes** | | | |
| Beaverdell | Beaverdell: Community, 7217 | locality | Kootenay Boundary E |
| Big White | Big White: Recreational Community, 46504 | resort | Kootenay Boundary E |
| Carmi | Carmi: Locality, 7289 | locality | Kootenay Boundary E |
| Joe Rich | none found; the creek is Joe Rich Creek | locality | Central Okanagan East |
| SilverStar | Silver Star: Recreational Community, 46525 | resort | North Okanagan C |

### Municipalities and electoral areas

The Province's sets, fetched on 29 December 2026. "Updated" is the set's own field; "order" is the order in council or of the minister that it names. An empty date is empty there.

| Official name | Kind | Order | Updated | On the map as an area |
|---|---|---|---|---|
| City of Kelowna | city | 051/2026 | 17 March 2026 | only by its neighbourhoods |
| City of West Kelowna | city | 051/2026 | 17 March 2026 | only by its neighbourhoods |
| District of Lake Country | district municipality | 051/2026 | 17 March 2026 | only by its neighbourhoods |
| The Corporation of the District of Peachland | district municipality | 154/2020 | 1 April 2020 | Peachland, a quarter of it |
| The Corporation of the City of Vernon | city | 422/2021 | 24 September 2024 | only by its neighbourhoods |
| The Corporation of the District of Coldstream | district municipality | 1709/2000 | none | Coldstream, an eighth of it |
| The Corporation of the Village of Lumby | village | 732/2008 | none | Lumby, a third of it |
| The Corporation of the Township of Spallumcheen | district municipality in the names, township by its own | 1098/2004 | none | no; its south is on the map |
| The Corporation of the District of Summerland | district municipality | 144/2005 | 4 September 2013 | Summerland, a ninth of it |
| The Corporation of the City of Penticton | city | 335/2018 | 4 September 2013 | Penticton, a fourteenth of it |

| Regional district | Electoral areas that lie on the map |
|---|---|
| Regional District of North Okanagan | B (updated 24 September 2024), C (22 November 2021), D (no date) |
| Regional District of Central Okanagan | Central Okanagan East (24 August 2022), Central Okanagan West (13 January 2013) |
| Regional District of Okanagan-Similkameen | D (13 May 2026), E (4 September 2013), F (4 September 2013), I (25 April 2019) |
| Regional District of Kootenay Boundary | E, West Boundary (28 August 2013) |

Thompson-Nicola (areas L and M) and Columbia Shuswap (area D) reach the map's edges too, with 209 and 2 km² of hills and no area of ours. Three municipal borders were updated as late as March 2026, so a copy of this set needs a date beside it and a look once a year.

**Named by the Province, on the map, and with no area**: Blue Springs, McCulloch, Myra, Chute Lake, Greata, Nahun and Caesars were known. New since the map grew north, or not noted before: **Trinity Valley** (Community, 28443), and the railway points Larkin, O'Keefe, Kalamalka, Postill and Lumby Junction. Westside stands 0.2 km from West Kelowna Estates / Rose Valley; Cedar Grove and Pixie Beach lie inside other areas. None of them has to become an area.

## The published outlines

| Set | Publisher | What came back on 29 December 2026 | Fit for use |
|---|---|---|---|
| Municipalities, `WHSE_LEGAL_ADMIN_BOUNDARIES.ABMS_MUNICIPALITIES_SP` | Province of BC | ten on the map | yes: open licence |
| Regional districts, `ABMS_REGIONAL_DISTRICTS_SP` | the same | four with areas of ours, two at the edges | the same |
| Electoral areas, `ABMS_ELECTORAL_AREAS_SP` | the same | ten with areas of ours, three at the edges | the same |
| Geographical names, `GNS_GEOGRAPHICAL_NAMES_SP` | the same | names with **a point each, no outline** | **no: "Access Only"**. The same names are in the BC Gazetteer, under the open licence |
| City Boundary, `OpenData_Planning_and_other/MapServer/6` | City of Kelowna | one outline | not needed: the Province's is newer |
| 2040 OCP Urban Centre, `OpenData_2040OCP/MapServer/2` | City of Kelowna | five centres | four are in use |
| 2040 OCP Village Centres, layer 19 there | City of Kelowna | seven small centres, 3 to 40 hectares each | no: they are not neighbourhoods |
| 2040 OCP Districts, layer 12 there | City of Kelowna | Core Area, Gateway, Rural, Suburban, Urban Centres | no: kinds of growth, not names of places |
| Neighbourhoods or sectors | City of Kelowna | none among the 281 entries of its catalogue, or in the two services looked at | does not exist there |
| Neighbourhoods | City of West Kelowna | not opened. A search shows a "Neighbourhoods (.zip)" on its open data page, and a neighbourhood layer revised on 11 April 2025 | not known |
| Neighbourhoods | City of Vernon | not opened. A search finds an open data catalogue; whether it holds neighbourhoods was not seen | not known |
| Neighbourhoods | City of Penticton | not opened. A search finds an open data hub and no neighbourhoods in it | not known |

### The terms

**Province of BC: Open Government Licence - British Columbia, version 2.0.** [Its page](https://www2.gov.bc.ca/gov/content/data/policy-standards/open-data/open-government-licence-bc) says "Last updated on April 11, 2025"; opened on 29 December 2026, once the user had let this session reach it. The sentences that decide:

> The Information Provider grants you a worldwide, royalty-free, perpetual, non-exclusive licence to use the Information, including for commercial purposes, subject to the terms below.

> Note: as per B.C. Government Copyright, the following licence only applies to records in the B.C. Data Catalogue that specify it.

> This licence does not grant you any right to use the Information in a way that suggests any official status or that the Information Provider endorses you or your use of the Information.

It asks for the credit "Contains information licensed under the Open Government Licence – British Columbia" and, where possible, a link. The map's credits have both already (`cities/kelowna/city.json`). The third sentence bears on this item: the map may say "the Province's border", and may not look like an official map of borders.

**Whether each set's record names that licence** decides. The Province's [copyright page](https://www2.gov.bc.ca/gov/content?id=1AAACC9C65754E4D89A118B875E0FBDA) says of everything in its catalogue: "either a license agreement (as specified in the BC Data Catalogue) will apply or the materials are 'access only' and reproduction is not permitted without written permission". All records were opened on 29 December 2026:

| Set | Its record | Licence it names |
|---|---|---|
| Municipalities | [catalogue](https://catalogue.data.gov.bc.ca/dataset/municipalities-legally-defined-administrative-areas-of-bc) | Open Government Licence - British Columbia |
| Regional districts | [catalogue](https://catalogue.data.gov.bc.ca/dataset/regional-districts-legally-defined-administrative-areas-of-bc) | the same |
| Electoral areas | [catalogue](https://catalogue.data.gov.bc.ca/dataset/electoral-areas-legally-defined-administrative-areas-of-bc) | the same |
| BC Geographical Names, the set used for the table above | [catalogue](https://catalogue.data.gov.bc.ca/dataset/bc-geographical-names) | **"Access Only"** |
| BC Gazetteer, a table of the same names made from the same database | [catalogue](https://catalogue.data.gov.bc.ca/dataset/bc-gazetteer), file of 12 August 2026 | Open Government Licence - British Columbia |

**So names come from the Gazetteer, never from the map service.** All 42 official names above are in it, with the same kind (compared by a script, 29 December 2026). It has no numbers for the entries, so the numbers above stay in this document and do not go into the map.
The map credited "BC Geographical Names" for its peaks and lakes under the open licence, which was the wrong set. **Put right on 29 December 2026, with the user's yes**: the credit names the Gazetteer (`cities/kelowna/city.json`). Of the 77 names under `labels` there, 75 are in it, inside the map, two of them as Mount Knox and Mount Middleton. Blair Pond is the name of a City park beside it, and Kathleen Lake that of a trail; both are in the map's OpenStreetMap data, which is credited.

The record of the electoral areas says, by the search, that a border is drawn from its written description in the letters patent, and that where the two differ "the metes and bounds description will prevail". So even the official line is a drawing, and the layer should say so.

**City of Kelowna: Open Government Licence - Kelowna.** The City's catalogue names it for the City Boundary ([its feed](https://opendata.kelowna.ca/api/feed/dcat-us/1.1.json), opened 29 December 2026). The text, `apps.kelowna.ca/images/opendata/opengovernmentlicence.pdf`, was **not opened**: the City's site answered "Sorry, you have been blocked" (403). No sentence of it can be quoted here.
One thing to look into: **Urban Centre and Village Centres are not in that catalogue**. They are in a public service of the City whose keywords say "Public,Open Data", but no licence was found beside them. The map has used four urban centres since December 2026.

**West Kelowna, Vernon, Penticton**: not opened, the network refuses all three. What a search showed on 29 December 2026, to be checked by whoever opens the pages:

- West Kelowna, `gis.westkelownacity.ca/GISFiles/disclaimer.pdf`: data "free of any restrictive licences", and the user has to "indemnify and hold harmless" the City.
- Vernon, `vernon.ca/government-services/maps-gis/open-data-catalogue`: "supplied on an as is, where is basis", also with an indemnity. Whether copies may be passed on was not seen.
- Penticton, `open.penticton.ca`: "subject to the terms and conditions of our Open Government Licence".

## How far apart the outlines are

Computed on 29 December 2026 in the map's own metres, with `areas.geojson` as on main. "Beyond" is the farthest that our outline reaches past the official one.

**The four official ones** against the City's layer of today:

| Area | Ours | The City's | In common | Beyond |
|---|---|---|---|---|
| Downtown Kelowna | 1.271 km² | 1.272 km² | 99.6% | 0.5 m |
| Pandosy Village | 1.619 km² | 1.620 km² | 99.8% | 0.5 m |
| Midtown | 1.008 km² | 1.010 km² | 99.5% | 0.6 m |
| Capri Landmark | 0.981 km² | 0.978 km² | 99.4% | 0.3 m |

The City's lines reach up to 5 m past ours, because `areas.py` thins an outline to 5 m. Nothing has moved. **Rutland** is the other way round: the City's urban centre is 1.26 km², ours is the whole community with 11.39 km², on purpose (`bake/areas.py`).

**The five that carry a municipality's name:**

| Area | Ours | The municipality | Ours inside it | Of it, covered by ours | Beyond |
|---|---|---|---|---|---|
| Coldstream | 8.1 km² | 68.8 km² | 99.2% | 12% | 51 m |
| Lumby | 4.4 km² | 6.1 km² | **45.9%** | 33% | **2.3 km** |
| Peachland | 4.8 km² | 18.1 km² | 99.4% | 26% | 56 m |
| Summerland | 8.2 km² | 76.3 km² | 100% | 11% | 0 m |
| Penticton | 3.3 km² | 47.0 km² | 99.7% | 7% | 40 m |

These are the middles of towns under the towns' names. None can be shown as the town's border.

**Neighbourhoods across a municipal line.** No official outline exists to compare them with, only the border they cross. The shares here were measured before the script of the table of areas was written, and may differ from it by a point or two. More than half outside:

| Area | Outside | Of which municipality | Beyond the line |
|---|---|---|---|
| North Vernon | 88% | Vernon | 1.5 km |
| Foothills | 82% | Vernon | 1.8 km |
| Blue Jay | 77% | Vernon | 3.0 km |
| Kelowna Airport | 76% | Kelowna | 2.2 km |
| Roxborough by the Creek | 66% | Vernon | 1.2 km |
| East Hill | 60% | Vernon | 2.0 km |
| Lumby | 54% | Lumby | 2.3 km |

Then Harwood 41%, Middleton Mountain 36%, Lakestone 13%, Trépanier 11%, Wiltse and Poplar Grove 11%, The Cliffs and Gallagher's Canyon 10%, and eight more under 8%. Lakestone's 13% lies in Kelowna. For the airport it is the outline that is wide: it follows buildings round about, not the airfield.

**Names against their official points.** The 42 names above, and Westbank for Westbank Centre, each have a point. 28 of the 43 labels stand within 500 m of it. Okanagan Landing's stands 3.3 km away, though the point is inside its outline. Two outlines miss their point by far: **Benvoulin** (2.3 km; the point lies 1.4 km outside our outline; `areas.py` knows it and trusts the streets) and **Braeloch** (2.0 km and 1.5 km; nothing in the code explains it). Lakeview Heights' and Westbank's points lie 0.7 and 0.6 km outside the outlines.

**The City's line and the Province's** for Kelowna: 264.82 and 264.90 km², 99.9% in common, up to 0.16 km apart in places. The Province's was updated in March 2026, the City's entry in March 2025.

**The kind of place is wrong in one case, as the data has it.** The map takes the word for a settlement from the places in Overture Maps (`once()` in `web/src/ui/place.ts`). Coldstream, a district municipality of 69 km², is a "hamlet" there. Peachland and Summerland are "town", which is how people speak. Not looked at on screen.

## Keeping official and worked-out apart

**Today nothing tells them apart.** An area in `areas.geojson` has a `name` and, for most, an `at`. The bake passes on name, point, size and one ring (`meta.json`, `tools/bake/bake.py:1367`). When a visitor picks a neighbourhood, the app flies there and draws that ring as a clean golden line (`drawHood`, `web/src/main.ts:87`), and no word says who drew it. The ring is only the largest piece of the outline: for Joe Rich that leaves out 65%, and 66 of the 108 areas have more than one piece.

**In the data: three files with one job each**

| File | Holds | Read by |
|---|---|---|
| `areas.geojson`, as now | where the houses of a name stand. Never called official | the bake, the audit |
| `cities/kelowna/static/city/gazetteer.json` | for each area: official name or null, kind, whose, `outline`: `worked out` or `official`, source, date | the app, a test |
| new, `cities/kelowna/static/city/borders.json` | the Province's borders, thinned, with publisher, date and address | the app, as a layer |

- Extra fields in `areas.geojson` would be lost: `bake/areas.py` writes the whole file again with `name` and `at` alone (line 108).
- The gazetteer must not go into `cities/kelowna/places/`: every `.json` there is read as a list of views and landmarks (`shared/city.ts:222`).
- A test holds the two together: every entry names an area that exists, and none says `official` without a source and a date. An area may have no entry, and the test does not ask why.
- `borders.json` follows `burned.json`, which is also fetched from the Province by a script and kept with the code. Measured: municipalities and electoral areas cut to the map and thinned to 10 m are 94 kB, 32 kB packed. Kelowna's area changes by 0.06% through the thinning.

**On the map**

| | Worked out | Official |
|---|---|---|
| Line | broken and soft, as "about here" | thin and unbroken |
| Shown | when a neighbourhood is picked | as a layer, off until chosen |
| Words beside it | "Drawn by this map from where the houses stand. Not an official boundary" | "Municipal boundary, Province of BC, as of (date). Redrawn and simplified, not for legal use" |
| Name on a card | the name in use, and "Official name: Carrs" where it differs | the municipality's |

The words matter more than the line: nobody knows what a broken line means until it is said. Never show both in one style, and never cut a worked-out outline at a border and then call it official. Where such a border meets what PD-13 covers: left to PD-13, and to be settled before a border layer is drawn.

## What changing an outline costs

**Without a map release**: the gazetteer, the borders layer, cards, search, the words and look of the line.

**With one**: any change to a shape, name or `at` in `areas.geojson`, because names, lights and streets are baked into the tiles.

| Reads the outlines | For |
|---|---|
| `tools/bake/bake.py:661` to `697`, `732`, `856`, `1196`, `1367` | names on the map, close-up areas, street lamps (`lit`), walls and assumed heights of buildings in a town (`dense`) |
| `bake/terrain.py:50`, `85` | where the ground is surveyed (`lidar`, `lidar_ground`, `lidar_along`) |
| `bake/crowns.py:55`, `lots.py:15`, `measured.py:75` | trees of the North End, car parks of Rutland, heights outside the close-up areas |
| `cities/kelowna/bake.json` | names areas in nine settings. A renamed area stops the bake (`bake.py:681`) or, in `lit` and `dense`, loses its lamps or its town look without a word from the bake; `test_bake.py` notices |
| `cities/kelowna/audit/measure.py:60` | every measure of every area |
| the app, through `meta.json` | search, the list of neighbourhoods, the feed of a neighbourhood, "in Rutland" on a building's card |
| `test_bake.py:45`, `test_terrain.py:10`, `test_rutland.py:25`, `geographic-programme.test.ts` | places inside their areas, **no two areas overlapping by more than 2 hectares**, a fixed number of areas, each in one region and in its region's file |

So a change of one outline means: `areas.geojson` and perhaps `areas.py` and `bake.json`; a full bake; a release by the map-release owner (`tiles.env`, the `tiles` branch); then the audit again: `measures.json`, `grades.csv`, the tables in [COVERAGE-AUDIT.md](COVERAGE-AUDIT.md) and the sums in the region's file. Grades move without anything having been improved, because they are shares of what is inside the line. And the audit has to be fed from Overture's release `2026-12-16.0`, which is withdrawn after some weeks: later, old and new grades no longer compare like with like.

**Putting the whole municipality into `areas.geojson` does not work.** Summerland's would lie over Prairie Valley, Trout Creek, Garnet Valley and Crescent Beach, and Penticton's over at least five areas, against the rule of 2 hectares. All five are in `lit`, so their country roads would get street lamps as well.

## Small steps, in order

Each needs a yes of its own. None is begun.

| | Step | Files and shared interfaces | Release | The user decides |
|---|---|---|---|---|
| 1 | **Settle the terms**: done for the Province on 29 December 2026. Still open: the City of Kelowna's licence text, and whether Urban Centre is under it. The credit for names is put right | `registry/sources.json` (SI-11). Meets MAP-049 | no | nothing. An agent writes to nobody |
| 2 | **The gazetteer**: the table above as data, with its test. *Built on 30 December 2026, [WS-CLARITY](workstreams/WS-CLARITY.md)*: `bake/gazetteer.mjs` makes it from the Gazetteer and the Province's borders, and the test holds it to the table. It is in `static/city/`, where the page can fetch it | new `cities/kelowna/static/city/gazetteer.json`, new test (beside SI-08) | no | the yes |
| 3 | **Say it in words** (*built on 30 December 2026, WS-CLARITY*): the picked neighbourhood says that its outline is worked out, with official name, kind and municipality; the line becomes broken; Coldstream is no hamlet | `web/src/main.ts`, `web/src/ui/app.ts` (SI-01), `web/src/ui/place.ts` (SI-02), `shared/city.ts` | no | question 3 and the wording |
| 4 | **Municipal borders as a layer**, off until chosen, with date and credit | new `bake/borders.mjs`, new `static/city/borders.json`; `web/src/live/layers.ts`, `overlays.ts` (SI-03); `sources.json` (SI-11); `city.json` credits (SI-08) | no | question 2, after step 1 and with what is left to PD-13 settled |
| 5 | **Look at the odd ones**: Braeloch, Lumby and the airport, against a map and the streets. A short document, or three changed outlines | `bake/areas.py`, `areas.geojson` (SI-06), `test_bake.py` | yes, with the next one due anyway | question 4 |
| 6 | **West Kelowna's own neighbourhoods**, then Vernon's and Penticton's: read the terms, compare, only then decide | nothing at first; later as step 5 | later | question 5. [OPP-402](regions/westside.md#opp-402--west-kelownas-own-neighbourhoods-and-city-data) |

Steps 2 and 3 are worth doing even if no border is ever drawn. They end the one real risk today: that somebody takes our line for the city's. Steps 5 and 6 are best saved for a release that is happening for another reason, with one new audit after it.

## What was not done

- Not opened: the City of Kelowna's licence, any site of West Kelowna, Vernon or Penticton, and the regional districts' own pages.
- Not looked at on screen: how names and outlines look today. What is said about the page was read in the code.
- Not compared: the shapes of single neighbourhoods with the cities' own, since none could be had.
- Not computed: how many lamps, streets or grades a changed outline would move. That needs a bake.
- The scripts and the downloaded sets were working files and are not in the repository.
