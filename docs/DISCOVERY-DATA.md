# What data there is for discovery: parks, beaches, trails, cycling, facilities, places, camping, farms, tourism

This is the report of [Q008](WORK-QUEUE.md). It covers nine items of the [backlog](PRODUCT-BACKLOG.md), MAP-017 to MAP-025. It builds nothing and authorises nothing.

Sources were tested on 29 December 2026. The map data is the copy in the repository on that day (commit `686c5af`), made from Overture release 2026-12-16.0.

## What to know first

1. **The provincial parks are already right.** All 25 inside the map are drawn, and named. Their outlines agree with the Province's. What they lack is who manages them, a link and a card. OPP-003 says the official outlines are missing: for provincial parks that is no longer so.
2. **One source nobody had tested answers most of parks and beaches.** The Province keeps a list of local and regional parks, collected from the municipalities. 791 of its areas count here. It gives a name, a kind, the municipality and usually a web page. 120 of them are places where the public reaches the water.
3. **Cycling is well recorded in Kelowna only.** The City's list tells painted lanes, separated lanes and shared paths apart. For the other towns no usable list could be opened.
4. **Trails are the hardest item**, but for the regional parks of the Central Okanagan, where the district publishes names and lengths. The Province's trail lines are mostly permits, some of them for snowmobiles or motorcycles, and nearly half are retired. They cannot simply be drawn as trails.
5. **There is no usable record of what grows in each field**, and no event listing whose terms were found.

## The nine answers

"Build" means the data is good enough. It does not mean permission: each item still needs its own yes.

| Item | Answer | Why, in one line |
|---|---|---|
| MAP-017 parks | **Build, first** | an official list with links covers the eight larger towns; Lumby and most rural areas are thin |
| MAP-018 beaches | **Build, after MAP-017** | public access to the water is listed for every lakeside community, thinly for Vernon |
| MAP-019 trails | **Ready for the regional parks of the Central Okanagan, wait elsewhere** | the district publishes 57 named trails with their length; elsewhere it needs a rule for unofficial trails |
| MAP-020 cycling | **Build for Kelowna; wait elsewhere** (since then Penticton's lanes and Vernon's paths have been built: [CYCLING-SOURCES.md](CYCLING-SOURCES.md)) | one good city list; other towns' painted lanes are unknown |
| MAP-021 facilities | **Build, small** | the Province's open lists name what is missing |
| MAP-022 points of interest | **Build as names and links; stories wait** | Peachland, Summerland and Lumby have no card; stories need decision PD-09 |
| MAP-023 camping | **Build, small** | 78 campgrounds are marked; an open official list adds pitches, closures and more sites |
| MAP-024 farms | **Wait** | crops are recorded for about 2% of orchard and field area |
| MAP-025 tourism | **Wait** | it needs the cards of the other items first, and no event listing is cleared |

None is to be dropped. A list of beaches by community is under MAP-018.

## Decisions for the user

| | Question | Recommendation |
|---|---|---|
| 1 | Which unofficial trails may the map name (MAP-019)? | only trails that a park, town or district lists or links to. The rest stay plain paths, as now: a name reads as an invitation |
| 2 | Which businesses count as places to discover (MAP-022, MAP-025)? | places one can visit, such as museums, galleries and gardens. Not services one books: tours, spas, rentals |
| 3 | Which item is built first? | MAP-017: a manager and a link for the parks, in Lake Country and Coldstream first. The map names 14 of their 82 there |

**The user agreed to all three on 29 December 2026**, and with the third gave the yes to build MAP-017 for Lake Country and Coldstream. The licence of the parks list, which was open when this was first written, is settled [below](#the-licences-behind-the-answers). Stories on cards stay with PD-09.

## How this was counted

- **Measured** means counted for this report. **Published** means a source says so. **Judgement** is mine. Unmarked numbers are measured.
- A place belongs to the municipality its point lies in, by the Province's boundaries. The rest is rural: *north* (North Okanagan), *centre* (Central Okanagan), *south* (Okanagan-Similkameen) and *east* (Kootenay Boundary, with Big White and Beaverdell). SilverStar is rural north, Naramata rural south.
- Reserve land is outside this report, so totals can be lower than in other documents. A strip of Spallumcheen with one or two records is left out of the tables.
- "Named on the map" for parks means a shared word in a name within 120 m. A few matches will be wrong either way.

### What the map has now, by community

| Community | Parks named | Beaches named | Named trails, km | Places to camp | Makers | Courts | Cards | Saved views |
|---|---|---|---|---|---|---|---|---|
| Kelowna | 183 | 2 | 134 | 10 | 43 | 154 | 138 | 27 |
| West Kelowna | 126 | 0 | 125 | 1 | 21 | 48 | 19 | 10 |
| Lake Country | 11 | 2 | 42 | 7 | 10 | 26 | 1 | 2 |
| Peachland | 6 | 1 | 7 | 1 | 1 | 6 | 0 | 1 |
| Summerland | 12 | 2 | 61 | 3 | 28 | 38 | 0 | 1 |
| Penticton | 18 | 2 | 53 | 3 | 44 | 69 | 10 | 5 |
| Vernon | 36 | 5 | 57 | 1 | 5 | 85 | 13 | 4 |
| Coldstream | 5 | 1 | 6 | 1 | 1 | 31 | 4 | 0 |
| Lumby | 2 | 0 | 1 | 1 | 0 | 5 | 0 | 1 |
| Rural north | 21 | 0 | 120 | 16 | 2 | 9 | 3 | 5 |
| Rural centre | 22 | 0 | 373 | 19 | 1 | 10 | 1 | 7 |
| Rural south | 6 | 0 | 229 | 5 | 18 | 9 | 0 | 1 |
| Rural east | 12 | 0 | 103 | 10 | 0 | 1 | 0 | 3 |

From `static/city/outdoors.json`, `static/city/places.json` and `cities/kelowna/city.json`. "Beaches named" counts names on the base map. Kelowna's beaches also have 16 cards, washrooms and courts among them.

### The licences behind the answers

- **Open Government Licence - British Columbia.** Deciding sentence: "The Information Provider grants you a worldwide, royalty-free, perpetual, non-exclusive licence to use the Information, including for commercial purposes, subject to the terms below." It also says that it "only applies to records in the B.C. Data Catalogue that specify it", and that it gives no right to "third party rights the Information Provider is not authorized to licence". Read on [the Province's page](https://www2.gov.bc.ca/gov/content/data/policy-standards/open-data/open-government-licence-bc).
- **Because it applies record by record, each record was opened** in the Province's catalogue on 29 December 2026, after the user had allowed that address. "Access Only" means that "reproduction is not permitted without written permission" ([the Province's copyright page](https://www2.gov.bc.ca/gov/content?id=1AAACC9C65754E4D89A118B875E0FBDA)).

| Set | Licence in its record | What follows |
|---|---|---|
| [Local and regional greenspaces](https://catalogue.data.gov.bc.ca/dataset/local-and-regional-greenspaces) | Open Government Licence - British Columbia | names, kinds, links and outlines may be used, for all 791 areas |
| [BC Parks, ecological reserves](https://catalogue.data.gov.bc.ca/dataset/bc-parks-ecological-reserves-and-protected-areas) | the same | may be used |
| [Land of conservation groups](https://catalogue.data.gov.bc.ca/dataset/ngo-conservation-areas-fee-simple) | Public Domain Dedication (Open Data Commons) | may be used |
| [Recreation lines](https://catalogue.data.gov.bc.ca/dataset/recreation-line), [recreation polygons](https://catalogue.data.gov.bc.ca/dataset/recreation-polygons), [historic trails](https://catalogue.data.gov.bc.ca/dataset/historic-trails-of-british-columbia) | Open Government Licence - British Columbia | may be used |
| [Recreation sites subset](https://catalogue.data.gov.bc.ca/dataset/recreation-sites-subset-information-purposes-only), `FTEN_REC_SITE_POINTS_SVW` | the same | **the set to use for camping**: 86 sites in the box, with number of pitches and closure notes. It also holds names and telephone numbers of operators: leave those out |
| [Agricultural land reserve](https://catalogue.data.gov.bc.ca/dataset/alc-agricultural-land-reserve-polygons), [schools](https://catalogue.data.gov.bc.ca/dataset/bc-schools-k-12-with-francophone-indicators), [libraries](https://catalogue.data.gov.bc.ca/dataset/bc-public-libraries-systems-branches-and-locations), [civic facilities](https://catalogue.data.gov.bc.ca/dataset/civic-facilities), ["Sites Registry"](https://catalogue.data.gov.bc.ca/dataset/sites-registry-open-government-licence-) | the same | may be used |
| HelloBC [activities](https://catalogue.data.gov.bc.ca/dataset/hellobc-activities-and-attractions-listing), [accommodation](https://catalogue.data.gov.bc.ca/dataset/hellobc-accommodations-listing), [visitor centres](https://catalogue.data.gov.bc.ca/dataset/hellobc-visitor-centres-listing) | Open Government Licence - Destination BC, [a licence of its own](https://www.destinationbc.ca/content/uploads/2019/04/OGL-DestinationBC.pdf). Not opened then; read on 30 December 2026: any lawful use, with its credit line | used for places to stay |
| [Points of protected lands](https://catalogue.data.gov.bc.ca/dataset/protected-lands-access-restrictions-points), `PA_PRTCTD_LND_FACILITIES_SP` | **Access Only** | not to be used. A park's own page can be linked to by hand |
| [Recreation sites, status](https://catalogue.data.gov.bc.ca/dataset/recreation-sites-and-trails-rstbc-status), `RST_RESOURCE_POINT_PA_SV` | **Access Only** | not to be used; the subset above takes its place |
| [Historic places](https://catalogue.data.gov.bc.ca/dataset/historic_places_public_view), `HIST_HISTORIC_ENVIRONMNT_PA_SV` | **Access Only** | not to be used. Kelowna's own heritage register is open; elsewhere each place needs its own source |

- **Open Government Licence - City of Kelowna.** The City's [data feed](https://opendata.kelowna.ca/api/feed/dcat-us/1.1.json) names this licence for each City layer used here. The licence itself (a PDF at `apps.kelowna.ca`) answered 403, so its words were not read. The map already uses and credits it.
- **OpenStreetMap, through Overture**: Open Database Licence, in use and credited.

Every layer of the Province below was asked at `https://openmaps.gov.bc.ca/geo/pub/wfs`, for the map's box (49.42 to 50.41 north, 119.80 to 118.83 west). The City's are at `https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline`.

## MAP-017 — Regional parks and conservation

**On the map now.** 462 names of parks and 56 of nature reserves. Of the 25 provincial parks and reserves in the map, one has a card, Rattlesnake Point in Kalamalka Lake Park.

**Built since** (WS-DISCOVERY, 29 December 2026, Q043 to Q045, after the counts here): cards of 99 parks in Peachland (20), Summerland (18), Penticton (26) and Vernon (35), and of 15 regional parks. Each says who looks after it and links to that body. Names, places and sizes come from the Province's list of local parks; what a park has comes from the towns' and the Regional District's own pages, read through a search engine because the sites could not be opened. The Regional District's pages were read on 29 December 2026. The pages of Peachland, Summerland, Penticton and Vernon were read the same day, and names and facts follow them. Vernon's page on Mission Hill Park and the site of Lumby answer a program with a check for robots: those cards rest on what a web search showed. A size with "about" is mostly that of the Province's outline, and is given only for small parks: for Giant's Head and Conkle Mountain the outline is much larger than what the District publishes, so the cards of large parks give the owner's figure or none.

What was left out of the four towns, and why:

| What | Which | Why |
|---|---|---|
| Green space, road ends, trails, water access without a name people use | among them Burdekin Lane, Nixon Road, Thornber, Landry, Horse Beach, Coursier Park, Mt Grady Park, Wiltse Nature Park | land kept free, or a way to the water; the list says no more of it than its outline |
| Schools, cemeteries, golf, halls, museums, the events centre | all of them | no parks; many have a mark of their own kind |
| On reserve land, or touching it | Airport Beach, Sudbury Beach, Penticton Rose Garden, Summerland Rodeo Grounds, Ellis Creek Pathway | decision PD-13 |
| Beaches of Penticton, and dog beaches | Okanagan Beach, Skaha Lake Beach, Marina Way, Three Mile and others | Q038 of WS-TEN |
| Already on the map with a card or a mark | the dog beach at Peach Orchard, Polson Park, Ikeda Japanese Garden, SS Sicamous Park, Leir House, FB Jacques Park, Nanaimo Square, BMX Ranger | nothing is there twice |
| Not the town's to show | DND Army Camp, Truman D. Locheed Park (provincial) | military; Q037 of WS-TEN |
| Not clear enough | Campbell Mountain (who manages it), BX Trail (which stretch is the City's, and whether dogs must be on a leash there), Star Park, Airport Lands, S. Vernon STP, Skaha Lake Middle, Greenwood Drive Parklet, Rotary Point, BX Park | no page of the owner that tells what it is, or where |

Vernon's own site names a few parks that the Province's list lacks, Civic Memorial Park and Creekside Park among them. They have no card, for want of an outline.

**Sources tested**

| Source | Records | What it gives | Terms |
|---|---|---|---|
| Province, `WHSE_TANTALIS.TA_PARK_ECORES_PA_SVW` | 30 in the box, 25 in the map | official outlines. Ours cover 80 to 100% of the same ground | OGL-BC |
| Province, `WHSE_PARKS.PA_PRTCTD_LND_FACILITIES_SP` | 30, of which 25 | a BC Parks web page for every park | **Access Only**: not to be used |
| Province, `WHSE_BASEMAPPING.GBA_LOCAL_REG_GREENSPACES_SP` | 796, of which 791 count | name, kind, municipality; a web page for 779 | OGL-BC |
| City of Kelowna, `OpenData_Planning_and_other/14` | 192 | class, rules for dogs, web page | OGL Kelowna |
| Province, layer of land held by conservation groups | 35, of which 32 | owner, and a note to ask the owner about access | public domain |
| OpenStreetMap | 705 park areas, 555 with a name | only 22 say who runs them | ODbL |

The guide describes the local list like this: its boundaries "were sourced from municipal and regional district web sites, which in some cases provide datasets under Open Government Licence, and in other cases, publicize parks and greenspaces on web maps or pdf maps". Of the 791, 505 also carry a licence note from their municipality; the record's own licence covers all. 672 areas were updated in 2026 and 117 in 2017.

**How complete, by community.** Parks, sports grounds, playgrounds, water access and all regional parks in the local list, against the map. Trails and unnamed green strips are left out.

| Community | In the list | Named on the map | More than half inside a park we draw |
|---|---|---|---|
| Kelowna | 135 | 124 | 121 |
| West Kelowna | 103 | 93 | 90 |
| Lake Country | 52 | 11 | 9 |
| Peachland | 21 | 5 | 8 |
| Summerland | 26 | 10 | 11 |
| Penticton | 45 | 25 | 24 |
| Vernon | 45 | 18 | 28 |
| Coldstream | 30 | 3 | 10 |
| Lumby | 0 | – | – |
| Rural north | 2 | 0 | 0 |
| Rural centre | 27 | 3 | 1 |
| Rural south | 9 | 4 | 4 |
| Rural east | 0 | – | – |

**Gaps.** The list has nothing for Lumby and Big White, and two areas for rural North Okanagan. It includes parks not yet made: one is called "future".

**Answer: build, first.** The largest gain is outside Kelowna, above all in Lake Country, Coldstream, Peachland and the rural centre.

**Built on 29 December 2026 ([Q025](WORK-QUEUE.md#q025)): Lake Country and Coldstream, 44 parks.** The web addresses in the Province's list lead to a district's general page. Lake Country has a page for almost every park, which its cards use; Coldstream has one page for all. Pixton Beach Park was left out, because the two sources put it 650 m apart. So was Memorial Park in Lake Country: a card for a park of that name elsewhere is there already, and the map calls this one War Monument Park. For the other towns, look for such pages first: they say more than the list does.

**Built on 29 December 2026 ([Q037](WORK-QUEUE.md#q037)): 22 of the 25 provincial parks, reserves and protected areas.** Kind, area and year come from the Province's open list, which BC Parks publishes. BC Parks' own pages could not be opened from here: the links were found by a web search, and the cards give no rules. Names are those the map had already. **Three have no card until the user has spoken with the Okanagan Indian Band (their decision, 29 December 2026; PD-13)**: Ellison Park, held back [since the list for Vernon](VERNON-LANDMARKS.md#land-that-was-a-reserve), and Kekuli Bay Park and the Campbell-Brown reserve, which lie in the same strip between the two lakes. Whether that history touches them was not found out.

**Before it can be ready:** a list of what stays off (private and future areas), and the links to provincial parks taken from BC Parks' own pages.

## MAP-018 — Beaches and waterfront discovery

**On the map now.** Kelowna's beaches were done by WS-BEACHES: 16 cards, washrooms, courts and two saved views. They stay as they are. Outside Kelowna only Kal Beach had a card before Penticton's (below). The base map draws about 146 beaches and names 15.

**Sources tested**

| Source | Records | What it gives | Terms |
|---|---|---|---|
| The Province's local list (as above), kind "Water Access" | 120 | name, municipality, a web page for 118 | as above |
| OpenStreetMap beaches | 146 areas | outline; surface for 51, dogs for 4, lifeguards for 4; 5 marked private | ODbL |
| OpenStreetMap toilets, drinking water | 150 and 28 | position | ODbL |
| Overture business and place listings, "beach" | 73, only 11 of high confidence | names, some plainly wrong | not good enough as the source of a beach |

About half of the drawn beaches (77) touch a park or access in the local list. For the rest, whether the public may go there is **not known**. They must not be shown as public.

**Public access to the water, by community.** Areas the Province's list files as water access or names as a beach. A beach inside a larger park may be filed under the park instead. The list says who manages a place, not that swimming is allowed or safe.

| Community | Areas | Names (published by the source) |
|---|---|---|
| Kelowna | 33 | Boyce-Gyro, Rotary, Sarsons and Strathcona beach parks; Cook Road and Water Street boat launches; 22 beach accesses at the ends of streets; others. Two more are marked private |
| West Kelowna | 23 | Casa Loma Beach, Casa Rio Waterfront Park, CNR Wharf, Dupuis Boat Launch, Gellatly Bay corridor, Gellatly Dog Beach, Marina Park, Paddlewheeler Park, Pebble Beach, Rotary Beach, Willow Beach and others. One more is private |
| Lake Country | 33 | Coral Beach, Fourth St, Gable, Oyama, Pebble and Pixton beach parks; Wood Lake Boat Launch; about 20 accesses along the roads. One more is private, one "future" |
| Peachland | 6 | Swim Bay, Cove Beach, two boat launches, 13th Street Viewpoint, Burdekin Lane |
| Summerland | 12 | Peach Orchard, Powell, Crescent (two), Gordon Beggs Rotary, Thornber, Dog and Horse beaches; two boat accesses; others |
| Penticton | 7 | Okanagan, Skaha Lake, Marina Way and Three Mile beaches, two dog beaches, a lookout |
| Vernon | 2 | Kin Beach, Lakeshore Drive. **Thin:** OpenStreetMap also names Paddlewheel, Lakeshore, Foster Road and Sandy (Pet) Beach |
| Coldstream | 12 | Kalamalka, Kalavista, Kirkland, Lisheen, Long Lake and Pumphouse beaches; three boat launches; others |
| Rural centre | 6 | Antlers Beach, Killiney Beach, two accesses at Fintry, Pine Point, Lakeshore Road |
| Rural south | 1 | Naramata Centre Beach. Sun-Oka Beach is a provincial park and is not in this list |
| Rural north, Lumby, rural east | 0 | no record. The west shore towards Vernon: **not known** |

**Gaps.** Facilities, lifeguards, dog rules and season for every town but Kelowna. They have to be read page by page. No official list of boat launches was found.

**Answer: build, after MAP-017,** one shore at a time in the form of WS-BEACHES. Coldstream or Penticton first (judgement: short lists, much visited).

**Built on 29 December 2026 ([Q038](WORK-QUEUE.md#q038)): Penticton, 6 beaches**, in `cities/kelowna/places/pentictonbeaches.json`: Okanagan, Marina Way, Three Mile and Skaha Lake beaches, and the dog beaches at Three Mile and on Lakeside Road. Each card says whose the beach is, by the Province's list, and its surface, by OpenStreetMap, with the dates. `www.penticton.ca` could still not be opened, so washrooms, lifeguards, boats and hours are "not known" on every card. The addresses of the City's two pages come from the results of a search.

Left out:

- **Airport Beach**: the list calls it private.
- **Sudbury Beach**: the list calls it local, but its area does not agree with the Province's other outlines (PD-13). **No card**, the user decided on 29 December 2026, until the community has been consulted.
- **Marina Way Lookout**: water access, but no beach.
- **The sand and the fenced dog beach in Okanagan Lake Park**: drawn on the map, but the list names only the park.

**Built on 30 December 2026 ([Q099](WORK-QUEUE.md#q099)): West Kelowna, 17 beaches and 2 boat launches**, in `cities/kelowna/places/westbeaches.json`. Where each is comes from the Province's list; what is there comes from the City's own page of that beach, read the same day: sand or stones, washrooms, dogs, a place for a kayak. The City lists 25 places as beaches. The other six:

- **Rotary Beach**: its outline lies 5 m from a reserve, so it waits with the others of PD-13. The dog beach beside it (78 m) has no page of its own and waits too.
- **Aberdeen Park**: the City calls it a waterfront park, the Province's list calls it private. No card until one of them is put right.
- **Gellatly Landing Park, Powers Point Park and Sunnyside Beach Access**: no outline that reaches the water was found.
- **CNR Wharf**: it has a card already.

Not known for any of them: hours and lifeguards.

**Built on 30 December 2026 ([Q100](WORK-QUEUE.md#q100)): Vernon and Coldstream, 10 beaches and 3 boat launches**, in `cities/kelowna/places/northbeaches.json`. Vernon: Foster Road and Delcliffe Road. Coldstream: Kalavista, Kirkland, Long Lake, Lisheen and Pumphouse beaches, and the launches at Kalavista Drive, Kinloch Drive and Westkal Road. In Kalamalka Lake Park, which BC Parks looks after: Juniper, Jade and Cosens bays. Kal Beach, Kin Beach, Paddlewheel Park and Lakeshore Park had a card before.

What is there comes from the City of Vernon's list of beaches, which covers both places and says little: a beach, a place to swim, a playground, washrooms. Coldstream's pages say where dogs may go and when the launches are open; BC Parks' data service tells of the three bays, sand and all. The three marks stand where the Province's list of names puts the bay, which is in the water.

Left out:

- **Sandy (Pet) Beach**, as the base map names it: it is in Ellison Provincial Park, which keeps its plain mark (PD-13).
- **Named by a road or an address only, and not placed by guess**: Tronson Road Boat Launch, Kennedy Lane, Rocky, Travistock, Beachcomber Bay, Peters Road, White Point Road and Lakeshore Road in and near Vernon; Westkal Beach (on Coldstream's page on dogs), Shady, Jameson, Mint and the Railway beaches on Westkal Road; Cave and Cliff beaches and the pet beach at Rattlesnake Point in the park; Hurlburt Park. The Province's list has three outlines called West Kal Lake Access that may be three of these: neither list says which. An address service of the Province would settle most of them (`geocoder.api.gov.bc.ca`, not open to this work).

**Before it can be ready:** MAP-017's list in place, and for each town a reading of its beach pages with the date.

## MAP-019 — Hiking and walking network

**On the map now** (before the district's, below). 354 named trails, 1,321 km (table above), and 13 markers on the rail trail in Kelowna. The base data holds many more paths: 2,654 km of path, of which about half have a name.

**Sources tested**

| Source | Records | What came back | Terms |
|---|---|---|---|
| Province, `WHSE_FOREST_TENURE.FTEN_RECREATION_LINES_SVW` | 2,732 | 1,294 are retired. The active ones form 52 named projects, 2,306 km, with snowmobile, motorcycle and ski routes among them | OGL-BC |
| Province, trail heads | 13 | too few to matter | Access Only |
| Province, historic trails | 20 | lines | OGL-BC |
| OpenStreetMap | in use | | ODbL |

Only 25% of the length of the Province's active projects lies near a trail we name. 67% lies near some way in the base data.

**Lengths.** Ten trails were compared with the Province's project of the same name. Four agree within 5%: Swalwell-Postill, Wallaston, Grizzly Swamp, and Christie Falls just at the edge. The other six differ by 14 to 72%. A project is often a whole network, or only a part of the trail. So this list **cannot** serve as the official length that the item's test asks for.

**By community.** Kelowna and West Kelowna have most of the trails inside towns, 56 each. Lumby has one, Coldstream four, Peachland six. How complete that is could not be measured: no other town's trail list could be opened.

**Official lengths, found on 29 December 2026 ([Q056](WORK-QUEUE.md#q056)).** The Regional District of Central Okanagan publishes its trails as open map data: `Designated Trails`, layer 15 of
`https://www.rdcogis.com/arcgis/rest/services/DataDownload/RDCO_Parks_Data_Download/MapServer`. 117 pieces, 94 km, in 19 parks and greenways. Most have a name, a length, a difficulty and the colour of their marks, and all
say whether they are open. The user accepted the district's terms on 25 December 2026.

- **The lengths hold.** The district's own lines are within 5% of its stated length for 50 of the 70 pieces that have both a name and a length. The rest are mostly short: a few metres are then more than 5%.
- **65 trails and service roads have a name there, 57 of them with a length. We name 15**, and they are the long ones: 38 of the 89 km.
- **We name other things on the same ground.** In Rose Valley the district has Bitterroot Loop, Forest Loop and Yellow Bell Loop. The map has "Grant's Grind", "WooHoo" and "Swamp Donkey" on much of the same land: riders'
  names from OpenStreetMap. That is decision 1 in a real place.

Trails of the same name, ours against the district's:

| Trail | On the map | The district says | Apart |
|---|---|---|---|
| Ephemeral Pond, Black Mountain | 1,937 m | 1,935 m | 0% |
| Flume Trail, Black Mountain | 1,487 m | 1,500 m | 1% |
| Coyote Trail, Black Mountain | 1,968 m | 1,945 m | 1% |
| Big Sagebrush, Goats Peak | 1,272 m | 1,300 m, its longer piece | 2% |
| Mountain Goat, Goats Peak | 1,397 m | 1,360 m | 3% |
| Grassland Trail, Black Mountain | 2,727 m | 2,650 m | 3% |
| Mission Creek Greenway | 18,200 m | 16,847 m, three parts | 8% |
| Sutherland Hills | 1,440 m | 1,318 m | 9% |
| Trepanier Creek Greenway | 4,430 m | 3,857 m | 15% |
| Ridge Trail, Black Mountain | 1,225 m | 990 m | 24% |

**Six of ten agree within 5%.** MAP-019 asks for all ten. The other four are not measured wrongly: our line runs further than the part the district looks after. So a card should give the district's length for the district's
trail, and not a length measured on ours.

**BC Parks** publishes no list of trails. The descriptions of its parks (its open data service, read the same day) name a length for some, each in a sentence: Trepanier Park 11 km, Brent Mountain about 5 km and Shatford Creek
about 10 km, the railway through Myra-Bellevue 12 km. They must be read by a person, one by one.

**Not found:** lists of the North Okanagan and Okanagan-Similkameen districts and of the towns. The first two have sites that this work could not reach.

**Answer: ready for the regional parks of the Central Okanagan. Wait elsewhere.** The first step is small and needs no map release: the district's named trails with length, difficulty, marks and whether they are open, in place of
our own lines and names inside those parks. It must be read again in spring, as trails close. One trail's name there, and half of one park's, are in nsyilxcən and stay out until the user says otherwise (PD-13). It changes
`outdoors.json` and `tools/bake/outdoors.py` (SI-07).

**Built on 29 December 2026** ([Q063](WORK-QUEUE.md#q063)): nine trails of the map say the length, the difficulty and the marks that the district gives, and 16 trails that the map had not are put in with the district's own line, from
`cities/kelowna/bake/district.py`. Left out: what is closed (three), on reserve land (one), named in nsyilxcən (one), shorter than 400 m, and the trails of Rose Valley and others on whose ground the map has riders' names, which wait for
decision 1. The map has 370 named trails now.

**How much a trail climbs, built on 30 December 2026** ([Q103](WORK-QUEUE.md#q103)). The card of a trail says how far it goes up and down and shows the ground along it, marked as estimated. It is reckoned on the page, from the
ground of the map (`web/src/live/climb.ts`): a height every 10 m of the way, evened out over 100 m, and a turn counts once it comes to 10 m. Pieces of a trail that touch are joined first.
Where a trail is still in pieces it is told of one stretch without a break, and the card says so: 54 of 370. 20 are nearly level. Nothing is rated.

Beside what the bodies in charge publish:

| Trail | Reckoned here | Published | By |
|---|---|---|---|
| Mountain Goat Trail | 550 m over 4.6 km | 540 m over 4.6 km | BC Parks |
| Goode's Basin Trail | 285 m over 2.4 km | 270 m over 2.3 km | BC Parks |
| CN Trail | 223 m over 2.0 km | 183 m over 1.9 km | BC Parks |
| Divide Lake Trail | 983 m over 9.8 km | 1,070 m over 11 km | BC Parks |
| Lochview Trail | 110 m over 1.5 km | about 95 m of difference over 1.5 km | City of Kelowna |
| Boulder Trail | 176 m over one stretch, 3.7 km | 383 m over 4.9 km | BC Parks |

Of the five that can be compared, four are within 16% of those figures and the CN Trail is 22% over: a comparison with extracts, not a proof. The Boulder Trail cannot be compared: the map has it in two pieces. The figures of BC Parks are from its trail report for Okanagan Mountain Park, and
the City's from its page on the Lochview Road beach access. **Neither page could be opened from here: the figures were read in a search engine's extracts on 30 December 2026** and have to be checked against the pages. BC Parks' open data service,
which could be opened, gives no climbs, and other lengths under some of the same names: 6 km for "Good's Basin Trail", 3 km for "Old C.N. Trail", 5 km to Divide Lake by the Mountain Goat Trail. It measures from car park or junction to junction. The figures in the table are used only for this comparison and its test (`cities/kelowna/tests/climb.test.ts`), and are not shown on the map.

What it cannot see: the ground has a height every 31 m, so a trestle reads as a dip, and a railway cut into a steep side wavers. The Okanagan Rail Trail's longest stretch comes out at 97 m up and 61 m down over 29 km, which is
more than its bed can really have. The card says that bridges, cuttings and steps are not in it.

**Before the rest can be ready:** decision 1, and the lists of the other districts and towns.

## MAP-020 — Cycling and active transportation

**On the map now.** 21 of the 354 named trails are cycleways. The rail trail has its own tour and cards, which stay the only ones. Kinds of cycling route are not told apart.

**Built since** (Q042): the City of Kelowna's existing network as three layers: 967 lines of painted lane, 115 of separated lane and 278 of shared path, made by `cities/kelowna/bake/cycling.mjs`. **Kelowna only**; elsewhere the map does not tell the kinds apart. Nothing says whether a route is safe or easy.

**And since then** (Q114, 30 December 2026): each line says its street, where the City names one (81 of the 1,421 lines on the map have no name in its list, 28 km, nearly all of them paths), the year it was built, where the City has it (398 of 1,955 records), and whether it is of the City's "primary network". Unpaved paths are a layer apart. 17.4 km of the City's paved paths lie within 25 m of the map's line of the Okanagan Rail Trail and are left to that, so that it is drawn once. That goes by place, not by name: 2.1 km of them are Airport Way in the City's list, where OpenStreetMap has the trail. The path over the William R. Bennett Bridge is not in the City's list, so the network stops at the lake.

**Sources tested**

| Source | Records | What it gives | Terms |
|---|---|---|---|
| City of Kelowna, `OpenData_Transportation/0`, existing network | 6,660 lines | kind, year built, side of the road | OGL Kelowna |
| OpenStreetMap, through Overture | 178 km of cycleway | lines only. Painted lanes on roads do not come through | ODbL |

Kelowna's list: 306.0 km of painted lane, 16.7 of separated lane, 63.1 of paved and 43.4 of unpaved shared path. Each side of a road is its own line, so 306 km of lane is not 306 km of road.

**How complete, by community.** Kilometres of cycleway in OpenStreetMap: Kelowna 39.1, Rural south 30.0, Penticton 28.2, Summerland 21.0, Vernon 20.3, Rural north 18.2, West Kelowna 9.2, Lake Country 7.2, Coldstream 3.5, Peachland 1.7, Rural centre 0.9, Lumby 0. For Kelowna that shows 89% of the separated lanes, 12 to 17% of the shared paths and 2% of the painted lanes. The other towns are probably no better (judgement).

**Published, not opened:** a search result quotes Penticton with about 22 km of painted lanes. Statistics Canada has a cycling network of 75 municipalities under an open licence: Kelowna, Vernon's paths and Penticton are in it, West Kelowna is not ([CYCLING-SOURCES.md](CYCLING-SOURCES.md)).

**The three towns were looked into on 31 December 2026**: [CYCLING-SOURCES.md](CYCLING-SOURCES.md). What follows is older.

**Leads for the three towns** (Q115 to Q117), from a web search on 30 December 2026. None was opened: their hosts were out of reach. Their terms have to be read first.

| Town | Where to look |
|---|---|
| Vernon | the City's [Open Data Catalogue](https://www.vernon.ca/node/205), its Community Bike Map, and the bike network in its [Transportation Plan](https://www.vernon.ca/sites/default/files/2025-12/251211_Transportation%20Plan.pdf) of December 2025 |
| Penticton | the Open Penticton Data Hub, said to be under an open government licence; the [Canadian Cycling Network Database](https://www150.statcan.gc.ca/n1/en/catalogue/23260004), which a search result says has Penticton; the City's page on [cycling](https://www.penticton.ca/cycling) |
| West Kelowna | the City's [open data](https://www.westkelownacity.ca/building-business-development/maps-and-gis/open-data/), as shapefiles and at `gis.westkelownacity.ca`; its [Pedestrian and Bicycle Plan](https://www.westkelownacity.ca/media/dbtp0yhv/pedestrian-and-bicycle-plan.pdf) |

**Answer: build for Kelowna; wait elsewhere.** Outside Kelowna the layer must say "separate paths only", or it will look as if there were no lanes.

**Before it can be ready:** how a line of a trail and of a cycle route is stored, agreed once for MAP-019 and MAP-020. The network between communities is not checked, so that part of the item's test cannot be met yet.

## MAP-021 — Community amenities and facilities

**On the map now.** WS-COURTS marked arenas (13), curling (6), skateparks (11), dog parks (19), markets (7), BMX tracks (5), disc golf (4), courts and marinas. The base map names 10 libraries and 69 schools. These lists do not repeat them.

**Built since** (Q041): marks and cards for 12 libraries, 9 community halls and the 100 schools of the Province's lists (80 public, 20 independent), made by `cities/kelowna/bake/listed.py` into `cities/kelowna/listed.json`. What was left out stands in that file, each with its reason: 52 entries of all four lists.

How complete it is, by municipal boundary:

| | Libraries | Halls | Public schools | Independent |
|---|---|---|---|---|
| Kelowna | 4 | 2 | 29 | 10 |
| West Kelowna | 1 | 1 | 11 | 1 |
| Lake Country | 1 | 2 | 5 | 0 |
| Peachland | 1 | 1 | 1 | 0 |
| Summerland | 1 | 0 | 3 | 2 |
| Penticton | 1 | 0 | 8 | 2 |
| Vernon | 1 | 0 | 11 | 2 |
| Coldstream | 0 | 0 | 4 | 0 |
| Lumby | 1 | 1 | 2 | 0 |
| Rural | 1 | 2 | 6 | 3 |

Libraries and schools are complete as far as the lists go. **Halls are not**: the Province's list lacks many, such as East Kelowna, Rutland and Lakeview Heights. A town with none here may well have one.

**Sources tested** (Province; all but the last two are in its "Sites Registry (Open Government Licence)" layer)

| List | Counted | By community | Named on the map |
|---|---|---|---|
| Public libraries | 13 | Kelowna 4, Lake Country 2, one each in West Kelowna, Peachland, Summerland, Penticton, Vernon, Lumby, Rural south | 10. Missing: Naramata, Peachland, Westbank |
| Schools | 100 | Kelowna 39, Vernon 13, West Kelowna 12, Penticton 10, Lake Country 5, Summerland 5, Coldstream 4, Rural north 3, Lumby 2, Rural south 2, Rural east 2, Peachland 1, Rural centre 1 | 65 |
| Community halls | 11 | Kelowna 2, Lake Country 2, Rural centre 2, one each in West Kelowna, Peachland, Penticton, Vernon, Lumby | 4 |
| Recreation centres | 26 | Vernon 13, Kelowna 4, Penticton 4, West Kelowna 3, Lake Country 1, Summerland 1 | not measured |
| Hospitals | 3 | | 3 |
| Urgent care, walk-in clinics | 5 and 10 | | not measured |
| Visitor centres | 8 | one in or near each of the towns but Coldstream | not measured. Licence of Destination BC, not opened then; read on 30 December 2026: see above |
| Playgrounds (OpenStreetMap) | 199 | Kelowna 57, Vernon 44, Penticton 27, West Kelowna 20, Summerland 13, Lake Country 9, Rural north 8, Coldstream 7, Rural south 7, Rural centre 4, Peachland 2, Lumby 1 | drawn, not marked. ODbL |

At least 11 of the 26 "recreation centres" are fields of the military camp in Vernon, so this list needs reading by hand.

**Gaps.** Opening hours: no source was found with a date. Halls in Summerland and Coldstream: none listed. Clinics close and move, and a wrong one does harm, so they should wait.

**Answer: build, small.** Libraries, halls and missing schools first.

**Before it can be ready:** a kept list of closed places, in the form `outdoors.json` already has.

## MAP-022 — Regional points of interest

**On the map now.** 189 cards; 166 have a text and 108 a link. Kelowna has 138 of them. **Peachland, Summerland, Lumby, Rural south and Rural east have none**, Lake Country has one. The [coverage audit](COVERAGE-AUDIT.md) found names for 408 of the 831 sights it looked at.

**Built since** (Q048, Q049): 24 cards of places: Peachland 4, Summerland 7, Naramata 7, Lumby 6, beside the parks above. A hall, a library or a park that people ask about has its own mark, so it is not told again. Positions come from the base map, the Province's open lists or a published waymark; facts from the page each card links to, or from the town's museum. Not carded, for want of an official source: Lumby's murals, Monashee Family Park, Naramata's Spirit Park.

**Sources tested**

| Source | Records | By community | Terms |
|---|---|---|---|
| Province, historic places, `HIST_HISTORIC_ENVIRONMNT_PA_SV` | 396 | Kelowna 205, Vernon 118, Penticton 57, Rural centre 4, West Kelowna 3, Summerland 3, Coldstream 2, Lake Country 1, Peachland 1 | **Access Only**: not to be used |
| City of Kelowna, heritage register | 215 | Kelowna | OGL Kelowna |
| Province, HelloBC attractions and activities | 227, of which 224 | see MAP-025 | in the open "Sites Registry" layer |
| OpenStreetMap | 294 viewpoints, 36 artworks | many without a name | ODbL |

Most historic places are private houses. Only 12 are recognised by the Province rather than a town. The list itself may not be copied. A place on it can still have a card, from its own published source.

**Answer: build as names, a short fact and an official link.** Begin where there is no card: Peachland, Summerland, Lumby, Naramata. Longer stories wait for PD-09.

**Before it can be ready:** decision 2 as a written rule of inclusion, and a list of about ten places for each community, checked one by one.

## MAP-023 — Camping and outdoor recreation

**On the map now.** 78 campgrounds, all named. 67 have a web page, 35 of these on the Province's own sites. Only 6 say how many pitches they have. None says when it opens. Camps for members and mobile home parks were left out on purpose.

**Built since** (Q040): 105 places to camp, 57 of them recreation sites with their number of pitches, from the open list (`FTEN_REC_SITE_POINTS_SVW`). A closure is told with the day it was read. Fire bans are linked to and never stated. By area: Kelowna 12, West Kelowna 1, Lake Country 7, Peachland 1, Summerland 3, Penticton 3, Vernon 1, Coldstream 1, Lumby 1, rural north 26, rural centre 25, rural south 7, rural east 15, Thompson-Nicola 2.

**Sources tested**

| Source | Records | What it gives | Terms |
|---|---|---|---|
| Province, `RST_RESOURCE_POINT_PA_SV` | 99, of which 82 | 69 recreation sites, 57 with pitches (491 in all); a description; whether closed, and why | **Access Only**: used here to count, not to be used on the map |
| Province, `FTEN_REC_SITE_POINTS_SVW` | 86 in the box | sites with number of pitches, closure notes, kind of access. Found after the counts below, which rest on the first list | OGL-BC |
| BC Parks (as MAP-017) | 25 parks | a page for each | **Access Only**; link by hand |
| HelloBC accommodation, camping only | 20 | name, web page | in the open "Sites Registry" layer |

The closure note works: one site was marked "Site closed for the 2026/2027 winter season" on the day of the test.

**How complete, by community.** 38 of the 57 sites with pitches lie within 1 km of a campground we mark; 19 do not. Two of the 19 stand at the edge of the four districts, and some may be campgrounds we have under another name. Most are small: one to three pitches at lakes in the hills, Rural north 7, Rural centre 5, Rural east 5, Rural south 0. The towns have no such sites. Five campgrounds link to BC Parks.

**Gaps.** Season and operator for private campgrounds. No official list of boat launches.

**Answer: build, small.** Add pitches, operator and closures to what is there, then the missing sites. Link to the fire ban page; never state a ban.

**Before it can be ready:** the counts above made again with the open list; a yes to a closure feed, or a decision to show a link only.

## MAP-024 — Agriculture, orchards and vineyards

**On the map now.** Vineyard rows and orchard ground, and 174 makers of wine, beer, cider and spirits: Penticton 44, Kelowna 43, Summerland 28, West Kelowna 21, Rural south 18, Lake Country 10.

**Sources tested**

| Source | Records | What it gives | Terms |
|---|---|---|---|
| Province, Agricultural Land Reserve, `OATS_ALR_POLYS` | 179 | where farmland is protected, about 60,600 ha | OGL-BC |
| OpenStreetMap | 454 orchards, 1,063 vineyards, 660 fields | 13 orchards and 7 fields say what grows | ODbL |
| HelloBC wineries | 75 | 17 not matched by name with ours, most of them tours or renamed | in the open "Sites Registry" layer |

**By community, in hectares**

| Community | Land reserve | Orchard | Vineyard |
|---|---|---|---|
| Kelowna | 8,456 | 257 | 2,014 |
| West Kelowna | 1,119 | 10 | 217 |
| Lake Country | 4,786 | 525 | 400 |
| Peachland | 125 | 1 | 2 |
| Summerland | 2,757 | 119 | 106 |
| Penticton | 819 | 134 | 216 |
| Vernon | 2,437 | 115 | 5 |
| Coldstream | 3,722 | 171 | 0 |
| Lumby | 50 | 0 | 0 |
| Rural north | 15,418 | 170 | 0 |
| Rural centre | 9,547 | 59 | 166 |
| Rural south | 3,082 | 3 | 75 |
| Rural east | 4,770 | 0 | 0 |

**A warning.** The vineyard figure for Kelowna looks far too high. A search result quotes a provincial report (not opened) with 1,265 acres, about 510 ha, of wine grapes from Kelowna to Peachland in 2020. OpenStreetMap has about 2,400 ha there. Many of these areas were edited in 2026. Some orchards may be marked as vineyards. Nobody should write "vineyard" on a field on this evidence.

**Not opened:** the Province's farmland inventories, which record crops field by field, and Canada's yearly crop map (30 m squares; a search result names an open licence).

**Answer: wait.** A field with no known crop would have to say "not known", and almost all would.

**Before it can be ready:** the inventory and its terms read; the vineyard areas checked against it. Seasonal looks also need the shared ground drawing (SI-05, SI-10) and are a separate matter.

## MAP-025 — Tourism and destination discovery

**On the map now.** Search, 189 cards, 67 saved views and the tours. Nothing suggests what to do by season.

**Sources tested**

| Source | Records | Terms |
|---|---|---|
| Province, HelloBC attractions and activities, updated 21 December 2026 | 224 | in the open "Sites Registry" layer |
| Province, HelloBC accommodation | 193 | the same |
| Event listings | none tested. A search found calendars, but no terms that allow reuse | not found |

**How complete, by community.** HelloBC places that match a name on the map within 400 m: Kelowna 30 of 68, Penticton 32 of 45, West Kelowna 12 of 23, Summerland 13 of 19, Rural south 14 of 18, Vernon 9 of 17, Lake Country 8 of 14, Rural north 2 of 8, Rural centre 1 of 5, Peachland 1 of 3, Coldstream 1 of 2, Lumby 0 of 1. The ones without a match are mostly tours, rentals, spas and shops. Being listed is a business's choice, so this is no measure of what is worth seeing.

**Answer: wait** for MAP-017, MAP-018, MAP-022 and MAP-023. Every suggestion has to open a card, and outside Kelowna the cards are not there yet. When they are, a short list chosen by hand, with its rule written on it, needs no new source.

**Before it can be ready:** those cards, and decision 2. Events stay out until a listing's terms are read.

## What could not be opened

| Address | What happened |
|---|---|
| `download.geofabrik.de` | the connection was cut on three tries, so the size could not be checked. Overture's copy, in use already, served instead |
| `apps.kelowna.ca` (licence PDF) | 403 |
| `catalogue.data.gov.bc.ca`, `www2.gov.bc.ca` | opened later the same day for the licences. Farmland inventories by field: a search of the catalogue found none for the Okanagan. The grape report was not looked for again |
| `rdco.com`, `rdos.bc.ca`, `rdno.ca` | not opened: not allowed from here. Trails, regional parks, terms |
| Open data pages of West Kelowna, Vernon, Penticton, Summerland and Lake Country | not opened. A search shows that West Kelowna and Vernon offer map data, and that Vernon has its own terms |
| Statistics Canada cycling network; Canada's crop map | not opened |

## Suggested order

MAP-017 comes first because its list also carries MAP-018. Each step is small and **needs a yes of its own**. The shared interfaces (SI-..) are described in [PRODUCT-DEPENDENCIES.md](PRODUCT-DEPENDENCIES.md).

| Step | What | Files | Shared |
|---|---|---|---|
| 1 | Read the catalogue pages and write the terms down. **Done on 29 December 2026**, but for Destination BC's licence, read a day later | this file | none |
| 2 | MAP-017: manager and link for the 25 provincial parks | one new file in `cities/kelowna/places/` | SI-08; SI-11 for the source |
| 3 | MAP-017: names and links of local parks, Lake Country and Coldstream first | the same folder | SI-08, SI-02 if the card needs a line for the manager |
| 4 | MAP-023: pitches, operator and the missing recreation sites | `cities/kelowna/outdoors.json`, `tools/bake/outdoors.py` | SI-07 |
| 5 | MAP-018: one shore outside Kelowna, in the form of `places/beaches.json` | one new file in `cities/kelowna/places/` | SI-08 |
| 6 | MAP-021: missing libraries, halls and schools | `cities/kelowna/outdoors.json`, `tools/bake/outdoors.py`, `web/src/live/outdoors.ts` | SI-07, SI-03 |
| 7 | MAP-022: ten places each for Peachland, Summerland, Lumby and Naramata | one file for each in `cities/kelowna/places/` | SI-08 |
| 8 | MAP-020: Kelowna's network by kind | `tools/bake/outdoors.py`, `web/src/live/outdoors.ts` | SI-07, SI-03 |
| 9 | MAP-019, MAP-024, MAP-025: look again when their conditions are met | none | none |

Steps 2 to 8 do not wait for the layer list (MAP-002): courts and golf work without it. Steps 4, 6 and 8 change the same files and must follow one another.
