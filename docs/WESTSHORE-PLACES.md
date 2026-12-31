# The quiet west shore: its places

The west shore of Okanagan Lake from Bear Creek to Killiney Beach: Q121 in the [work queue](WORK-QUEUE.md), [OPP-404](regions/westside.md#opp-404--the-quiet-west-shore) in REG-04. Built on 30 December 2026, on main since that day (pull request 111). Cards and saved views only: no map release, no model, nothing on or beside a reserve, and no syilx story told.

Everything below was read on **30 December 2026**. Positions are `x`, `z` in the map's local metres, with `z` to the south. "Reserve" is the distance from the mark to the nearest reserve outline in the Province's list.

## The new cards

In `cities/kelowna/places/westshore.json`.

| | Place | Position | Reserve | What it is | Page on the card |
|---|---|---|---|---|---|
| 1 | Bear Creek Park Beach | -842, -4700 | 4.4 km | Beach | [BC Parks](https://bcparks.ca/bear-creek-park/) |
| 2 | Bear Creek Canyon | -1178, -4496 | 4.1 km | Canyon trail, closed on that day | [BC Parks](https://bcparks.ca/bear-creek-park/) |
| 3 | Fintry Access #1 | -452, -26862 | 9.8 km | Boat launch | [Regional District](https://www.rdco.com/your-government/electoral-areas/central-okanagan-west-electoral-area/) |
| 4 | Fintry Access #2 | -88, -27096 | 9.4 km | Beach access | [Regional District](https://www.rdco.com/your-government/electoral-areas/central-okanagan-west-electoral-area/) |
| 5 | Fintry Manor House | -214, -28316 | 8.3 km | Heritage house | [BC Parks](https://bcparks.ca/fintry-park/) |
| 6 | Fintry Octagonal Barn | -515, -27798 | 8.9 km | Heritage barn | [BC Parks](https://bcparks.ca/fintry-park/) |
| 7 | Fintry Falls | -722, -27829 | 9.0 km | Waterfall | [BC Parks](https://bcparks.ca/fintry-park/) |
| 8 | Fintry Park Beach | 352, -27922 | 8.5 km | Beach | [BC Parks](https://bcparks.ca/fintry-park/) |
| 9 | Fintry Park Boat Launch | 240, -28012 | 8.5 km | Boat launch | [BC Parks](https://bcparks.ca/fintry-park/) |
| 10 | Killiney Beach Community Park | -157, -33303 | 4.0 km | Beach park | [Regional District](https://www.rdcogis.com/MediaFiles/ParkPDFMaps/DA_CP_KL_P11x17_Killiney%20Beach.pdf) |

## Filled out where they stood

Five parks had a card already. Their marks have not moved, and none has a second card.

| Card | File | What came in |
|---|---|---|
| Bear Creek Provincial Park | `provincial.json` | the delta, the beach, the canyon |
| Fintry Provincial Park | `provincial.json` | the delta, the shore, the manor, the barn, the waterfall |
| Fintry Protected Area | `provincial.json` | what it protects: habitat of bighorn sheep |
| Raymer Bay Regional Park | `regional.json` | what is there; dogs; no boat launch |
| Traders Cove Regional Park | `regional.json` | the same; the first property bought for a regional park |

The three cards of BC Parks still tell no rule, as their test asks: rules stand on the cards of the beaches, with the month they were read.

## The views

Bear Creek, Traders Cove, Wilson Landing, Fintry, Fintry and Ewings Landing, Killiney Beach.

## Sources

| Source | What was taken from it |
|---|---|
| BC Parks' open data service, [protected areas](https://bcparks.api.gov.bc.ca/api/protected-areas) and [notices](https://bcparks.api.gov.bc.ca/api/public-advisories). Open Government Licence – British Columbia | every fact about the three provincial areas, and the three notices for Bear Creek |
| Regional District of Central Okanagan, [open data of its parks](https://www.rdcogis.com/arcgis/rest/services/DataDownload/RDCO_Parks_Data_Download/MapServer/9). Open Government Licence – Regional District of Central Okanagan | outlines, facilities, dogs and hours of its parks |
| Regional District, [electoral area Central Okanagan West](https://www.rdco.com/your-government/electoral-areas/central-okanagan-west-electoral-area/) | which community parks there are, and that Fintry Access #1 has the launch |
| Regional District, [directory of regional parks](https://www.rdco.com/parks-and-trails/park-and-trail-directory/) and [rules of its parks](https://www.rdco.com/parks-and-trails/park-use-and-regulations/) | hours of the regional parks; no dogs at Raymer Bay |
| Regional District, maps of [Killiney Beach](https://www.rdcogis.com/MediaFiles/ParkPDFMaps/DA_CP_KL_P11x17_Killiney%20Beach.pdf), [Traders Cove](https://www.rdcogis.com/MediaFiles/ParkPDFMaps/ND_LS11x17_Traders%20Cove.pdf) and [Raymer Bay](https://www.rdcogis.com/MediaFiles/ParkPDFMaps/ND_LS11x17_Raymer%20Bay.pdf), of 26 May 2026 | the dog beach, car parks and washrooms at Killiney Beach; the picnic shelters |
| Regional District, [historical review 1967 to 2006](https://www.rdco.com/media/wygacnc3/a-look-into-the-past-rdco-historical-review-1967-2006.pdf) | Traders Cove as the first property bought for a regional park |
| Regional District, [North Westside Fire Rescue](https://www.rdco.com/living-here/fire-protection/north-westside-fire-rescue/) | its boat at Killiney Beach |
| Province of BC: outlines of Indian reserves, of parks, and of local and regional parks (openmaps.gov.bc.ca) | distances to reserves; that each mark lies inside its park |

**Could not be opened from here**: bcparks.ca itself, so the links to it on the cards were not tested; the site of the Friends of Fintry (fintry.ca); the management plans of Fintry; the Regional District's story maps. Nothing on the cards rests on them.

## How the marks were placed

Each lies inside the official outline of its park, and on land by the federal laser survey.

- **Manor House**: named in OpenStreetMap.
- **Octagonal barn**: no map names the building. BC Parks puts it in the barn complex, and one roof there, seen in the laser survey, is as wide as it is long and rises to a point. The long roof beside it is another barn.
- **Waterfall**: where the laser survey has the creek drop steeply, by some 35 to 40 m, beside the stairs that OpenStreetMap draws.
- **Boat launch of Fintry Park**: BC Parks names no position. The mark is where a drive from the car park meets the water, beside the only dock north of the Packing House. That reading is ours.
- **Bear Creek Canyon**: the car park at the trailhead, across Westside Road from the beach and the campground.
- **Killiney Beach**: beside the washrooms on the Regional District's map.

## Left out, and why

| Place | Why |
|---|---|
| Evely Recreation Site | 46 m from the reserve Okanagan 1: beside it. It keeps the campground mark it had |
| Cinnabar Creek Waterfront Park | the Regional District's data lists swimming, its [wildfire plan of 2020](https://www.rdco.com/media/4l0p3xzv/rdco_parks_community_wildfire_protection_plan__cwpp__final_report__2020_.pdf) says "No public access". Not shown as public until that is clear |
| Pine Point | the Regional District's data lists swimming, but its wildfire plan of 2020 counts it among the undeveloped parks, and its air pictures show a steep, rocky strip beside a house with no way down to be seen |
| Star Park, Westshore Estates Community Park | not on this shore between Bear Creek and Killiney Beach: one is near Peachland, the other north of Killiney |
| Bouleau Lake | in the hills, not on this shore |
| Killiney Beach Community Hall | has its mark and card among the halls |
| Fire halls of Wilson's Landing and North Westside | no place to visit; the fire boat is told of at Killiney Beach |
| La Casa, Lake Okanagan Resort, camps and marinas | private |
| Two recreation sites on the lake (Okanagan Lake East Sun, Small Paradise) | no public description was found |
| Histories of Traders Cove, Wilson Landing, Nahun and Ewings Landing | no official page was found that tells them |
| The old trails and the finds at Fintry | they touch on syilx history, which is not ours to tell |
| Beaches and docks before private houses | private, or not known |

## Would need another look

- **Bear Creek Canyon**: BC Parks expected the rebuilding to end in mid-November 2026, and on 30 December its notices still had the trails closed. When they open, the card changes.
- The closed parts of the beach at Bear Creek, for the same reason.
- **Dogs at Traders Cove**: the Regional District's data allows them on a leash in the upper part, its map of 26 May 2026 shows a sign for no dogs. The card says both.
