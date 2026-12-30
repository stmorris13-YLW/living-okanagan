# What search finds

Item Q006 of the [work queue](WORK-QUEUE.md#q006), MAP-001 of the [product backlog](PRODUCT-BACKLOG.md#map-001--universal-map-search). For the user to check: is each of these what a person typing it wants?

One search covers everything on the map that has a name. The code is `web/src/ui/search.ts`, and `renderSearch()` in `web/src/ui/app.ts` shows what it finds. Nothing that is typed leaves the browser.

## The searches

What each "finds" is what the page showed on 29 December 2026, looking from the opening view, with the map release of 26 December 2026. A right answer has the thing in bold among the first three. `cities/kelowna/tests/search.test.ts` reads this table and asks the same of the installed map, so a row added here is a row tested. A copy without the map, as on GitHub, skips that part.

| No. | Typed | What it tries | Should find | Finds first |
|---|---|---|---|---|
| 1 | `Prospera Place` | the whole name | **Prospera Place** · arena | 1. Prospera Place (Arena) |
| 2 | `ogopogo` | no capitals | **Ogopogo** · public art | 1. Ogopogo (Public art, 1960 · Downtown Kelowna); 2. Ogopogo (Ski run, more difficult · Big White); 3. Ogopogo Trail (Trail, 1.1 km) |
| 3 | `kelowna` | the city itself, before all that is named after it | **Kelowna** · city | 1. Kelowna (City); 2. Kelowna Airport (Neighbourhood); 3. Kelowna City Hall (City hall) |
| 4 | `rutl` | half typed | **Rutland** · neighbourhood | 1. Rutland (Neighbourhood); 2. Rutland Arena (Arena); 3. Rutland Centennial Hall (Community hall) |
| 5 | `downtown` | a word of a name | **Downtown Kelowna** · neighbourhood | 1. Downtown Kelowna (Neighbourhood); 2. Downtown Vernon (Neighbourhood); 3. Downtown Marina (Marina) |
| 6 | `kelona` | misspelt | **Kelowna** · city | *nearest to it:* 1. Kelowna (City); 2. Kelowna Airport (Neighbourhood); 3. Kelowna City Hall (City hall) |
| 7 | `naramatta` | misspelt | **Naramata** · village | *nearest to it:* 1. Naramata (Village); 2. Naramata Community Market (Farmers market); 3. Naramata Beer Run (Trail, 7.1 km) |
| 8 | `kalamulka lake` | misspelt, two words | **Kalamalka Lake** · water | *nearest to it:* 1. Kalamalka Lake (Water · near Vernon); 2. Kalamalka Lake (Lakes, rivers & creeks · Middleton Mountain); 3. Kalamalka Lake Provincial Park (Nature reserve) |
| 9 | `mision hill winery` | misspelt, with the kind after it | **Mission Hill Family Estate Winery** · winery | *nearest to it:* 1. Mission Hill Family Estate Winery (Winery with a bell tower) |
| 10 | `trepanier` | without its accent | **Trépanier** · neighbourhood | 1. Trépanier (Neighbourhood); 2. Trepanier Creek Greenway (Trail, 4.4 km); 3. Trepanier Wildlife Overpass (Bridge) |
| 11 | `pentage winery` | without its accent | **Pentâge Winery** · winery | 1. Pentâge Winery (Winery) |
| 12 | `pauls tomb` | without the apostrophe | **Paul's Tomb** · family vault | 1. Paul's Tomb (Family vault, 1910); 2. Paul's Tomb Trail (Trail, 2.4 km) |
| 13 | `Gallagher’s Canyon` | with a curly apostrophe | **Gallagher's Canyon** · golf course, neighbourhood | 1. Gallagher's Canyon (Neighbourhood); 2. Gallagher's Canyon (Golf course · near Kelowna); 3. The Pinnacle at Gallagher's Canyon (Golf course) |
| 14 | `bernard ave` | a street, cut short | **Bernard Avenue** · street | 1. Bernard Avenue (Street · near Kelowna) |
| 15 | `main street penticton` | a street of many towns, with the town | **Main Street** · street in Penticton | 1. Main Street (Street · Penticton); 2. South Main Street (Street · South Penticton) |
| 16 | `hwy 97` | a road, cut short | **Highway 97** · street | 1. Highway 97 (Street · near Vernon); 2. Highway 97 Brewing (Brewery); 3. Highway 97 at Highway 97C (Public webcams) |
| 17 | `1435 water street` | an address | **Water Street** · street; the number is not known | *the number is not known:* 1. Water Street (Street · Downtown Kelowna) |
| 18 | `lake country` | a town | **Lake Country** · town | 1. Lake Country (Town); 2. Lake Country Farmers Market (Farmers market); 3. Vernon Creek, Lake Country (Lakes, rivers & creeks) |
| 19 | `okanagan lake` | a lake | **Okanagan Lake** · water | 1. Okanagan Lake (Water); 2. Okanagan Lake at Kelowna (Lakes, rivers & creeks); 3. Okanagan Lake Provincial Park (Nature reserve · near Peachland) |
| 20 | `mission creek` | a creek | **Mission Creek** · water | 1. Mission Creek (Water); 2. Mission Creek, East Kelowna (Lakes, rivers & creeks); 3. Mission Creek Greenway (Trail, 1998 and 2005 · Benvoulin) |
| 21 | `knox mountain` | a mountain | **Knox Mountain** · mountain | 1. Knox Mountain (Mountain); 2. Knox Mountain Hill Climb (Motor race, each May); 3. Knox Mountain Disc Golf Course (Disc golf course) |
| 22 | `gyro beach` | a beach people call by half its name | **Boyce-Gyro Beach Park** · beach and park | 1. Boyce-Gyro Beach Park (Beach and park); 2. Gyro Beach zipline (Zipline); 3. Gyro Beach washrooms (Washrooms) |
| 23 | `city park` | a park | **City Park** · park | 1. City Park (Park); 2. City Park playground (Playground); 3. City Park Skatepark (Skatepark) |
| 24 | `predator ridge` | a golf course and the place it is in | **Predator Ridge: Ridge Course** · golf course | 1. Predator Ridge (Neighbourhood); 2. Predator Ridge: Ridge Course (Golf course); 3. Predator Ridge: Predator Course (Golf course) |
| 25 | `tantalus` | a winery | **Tantalus Vineyards** · winery | 1. Tantalus Vineyards (Winery) |
| 26 | `wineries` | a kind, more than one: the nearest first | **Sandhill Wines** · a winery near the opening view | 1. Indigenous World Winery (Winery); 2. Rollingdale Winery (Winery); 3. Sandhill Wines (Winery) |
| 27 | `dog park city park` | a kind and a place | **Dog park, City Park** · dog park | 1. Dog park, City Park (Dog park) |
| 28 | `bigwhite` | two words typed as one | **Big White** · neighbourhood | 1. Big White (Neighbourhood); 2. Big White Mountain (Hill); 3. Big White Mountain Ecological Reserve (Nature reserve) |
| 29 | `silver star` | one word typed as two | **SilverStar** · village, ski resort | 1. SilverStar (Village); 2. SilverStar (Ski resort · near Vernon); 3. Silver Star Mountain (Mountain) |
| 30 | `blue moon` | a ski run on each of two hills | **Blue Moon** · ski run | 1. Blue Moon (Ski run, more difficult · Big White); 2. Blue Moon (Ski run, most difficult · SilverStar) |
| 31 | `rail trail` | a trail | **Okanagan Rail Trail** · trail | 1. Okanagan Rail Trail (Trail, 2018); 2. Okanagan Rail Trail, kilometre 0 (Trailhead); 3. Okanagan Rail Trail, the missing piece (Trail, not open) |
| 32 | `ylw` | the airport by its code | **Kelowna International Airport** · airport | 1. Kelowna International Airport (Airport) |
| 33 | `kelowna general` | a hospital | **Kelowna General Hospital** · hospital | 1. Kelowna General Hospital (Hospital) |
| 34 | `mt boucherie` | cut short | **Mount Boucherie** · extinct volcano | 1. Mount Boucherie (Extinct volcano); 2. Mt. Boucherie Estate Winery (Winery); 3. Mount Boucherie Park (Park) |
| 35 | `qwertyuiop` | nonsense | nothing | *nothing, and says so* |
| 36 | `zzzz` | nonsense | nothing | *nothing, and says so* |
| 37 | `costco` | a shop: not on the map | nothing | *nothing, and says so* |
| 38 | `ubco` | what people call the university | **The University of British Columbia Okanagan** · university | 1. The University of British Columbia Okanagan (University); 2. UBCO Downtown (Under construction) |
| 39 | `kgh` | what people call the hospital | **Kelowna General Hospital** · hospital | 1. Kelowna General Hospital (Hospital) |
| 40 | `queensway exchange` | a bus exchange, by its bays | **Queensway Exchange Bay A** · bus stop | 1. Queensway Exchange Bay A (Bus stop, route 97); 2. Queensway Exchange Bay B (Bus stop, route 97); 3. Queensway Exchange Bay C (Bus stop, route 1) |
| 41 | `bernard ave at gordon` | a corner with a bus stop | **Bernard Ave at Gordon Dr** · bus stop | the three stops of that name, each with its route |
| 42 | `102861` | the number of a bus stop | **Queensway Exchange Bay C** · bus stop | 1. Queensway Exchange Bay C (Bus stop) |
| 43 | `bx creek` | a creek the map writes with full stops | **B.X. Creek** · creek | 1. B.X. Creek (Creek, to Vernon Creek); 2. BX Creek Estates (Neighbourhood) |
| 44 | `1000 dilworth drive` | a house number, where a bus stop has the same | **Dilworth Drive** · street | 1. Dilworth Drive (Street), and that house numbers are not known; then the two stops |

These need the live feeds. The page was given one reading of the live site, taken on 29 December 2026 about 02:34 UTC. What a bus or a flight search finds changes by the minute, so no test holds these.

| Typed | What it tries | Should find | Finds first |
|---|---|---|---|
| `97` | the number of a bus | 97, a bus | 1. Highway 97 Brewing (Brewery); 2. 97 to UBCO (Bus · next stop Harvey Ave at Richter Stn); 3. 97 to Westbank (Bus · next stop Queensway Exchange Bay A) |
| `bus 8` | a bus | 8, a bus | 1. 8 to College (Bus · next stop Pandosy St at Patterson Ave); 2. 8 to University - To UBCO (Bus · next stop Okanagan College Exch Bay A); 3. 8 to University - To UBCO (Bus · next stop Orchard Park Exchange Bay F) |
| `route 97` | a route | 97, a bus | 1. 97 to UBCO (Bus · next stop Harvey Ave at Richter Stn); 2. 97 to Westbank (Bus · next stop Queensway Exchange Bay A); 3. 97 to Westbank (Bus · next stop Westbank Exchange Bay A) |
| `okanagan lake at kelowna` | a gauge | the gauge of the lake | 1. Okanagan Lake at Kelowna (Lakes, rivers & creeks) |
| `bennett bridge east` | a camera | WR Bennett Bridge east end | 1. WR Bennett Bridge east end (Public webcams); 2. WR Bennett Bridge east approach at Abbott Street (Public webcams); 3. WR Bennett Bridge west end (Public webcams) |
| `webcam` | all cameras, nearest first | a camera | 1. WR Bennett Bridge mid-span (Public webcams); 2. WR Bennett Bridge west end (Public webcams); 3. WR Bennett Bridge east end (Public webcams) |
| `snow station` | a kind | a snow station | 1. McCulloch snow station (Snow stations); 2. Beaverdell snow station (Snow stations); 3. Whiterocks Mountain snow station (Snow stations) |
| `air quality` | a kind | an air quality station | 1. Air quality, Central Okanagan (Air quality); 2. Air quality, North Okanagan (Air quality) |
| `air canada` | a flight | a flight, if one is up | 1. Air Canada 297 (Aircraft) |

The short names people use are a list in `cities/kelowna/city.json` (`text.short`): UBCO, KGH, VJH, PRH and RCA. The airport's code comes with the airport.

## How it chooses

1. The whole name comes first, then names that begin with what was typed, then names with a later word that does, then the letters anywhere inside a name, then all the words in any order.
2. Well-known things (towns, neighbourhoods, landmarks, wineries, courses) weigh more than streets. A thing that is itself what was typed comes before what is only named after it: "gyro beach" gives the beach before its washrooms.
3. After the names come things of that kind: "wineries" finds wineries that do not have the word in their name.
4. A name of fewer words goes before a longer one: "Knox Mountain" before "Knox Mountain Hill Climb". Where two still fit alike, the nearer to the middle of the view is first.
5. Capitals, accents, apostrophes and full stops do not matter. "St", "Ave", "Hwy" and "Mt" are the same as the words in full.
6. When no name has all the words, the last may be the neighbourhood: "main street penticton". When that finds nothing, the nearest spellings are offered, and the page says that nothing has the name as typed.

Under each name stands what it is. A street, and anything that shares its name with something else, also says where it is. Where that would be a First Nations reserve, only streets say so, as they did before: the map shows no more of the reserves' names until [the communities have been asked](GEOGRAPHIC-PROGRAMME.md#first-nations). For the same reason a reserve is found by its name as it is written, as before, and nothing is found by way of it: not "park" or "drive" with a reserve's name, not a reserve by its kind or by a slip.

## What is found, and what is not

| On the map | Found by search |
|---|---|
| Places of the base map: parks, schools, hospitals, museums, beaches, hills, bridges, airports | yes |
| The city's own landmarks | yes |
| Streets | yes, once for each neighbourhood they pass. House numbers are not known |
| Towns, neighbourhoods and other named areas | yes, under the names the map has |
| Lakes, creeks and bays with a label | yes. Before, only bays in the base map were |
| Ski lifts and runs | yes. Eight names that both hills use are now found at both. Before, only the first was |
| Golf courses, wineries, breweries, cideries, distilleries | yes |
| Marinas, trails, courts and fields, markets, arenas, skateparks, campgrounds, disc golf, dog parks | yes |
| Guided tours | yes, by title. Their stops are left out: they are told one after another, as part of the tour |
| Buses, trains, ferries, vessels, aircraft | yes, while a feed reports them |
| Cameras, gauges, weather, snow and air stations, wildlife, satellites | yes, while a feed reports them |
| Events, closures, alerts | yes, while a feed reports them |
| Bus stops | yes, by name or by number. Each says which bus goes from it and where to, since the two sides of a street share a name. They weigh less than streets and places. The 13 on reserve land are not in the list, nor are the 68 on roads through it |
| Creeks | yes, 266 of them. Each says where its water goes first |
| Hotels, motels, resorts, inns and hostels | yes, 118 of them, by name, kind and town: `hotel vernon`, `royal anne`, `motel penticton`. A sight goes before them |
| Farm stands of Kelowna | yes, 40 of them: `fruit stand`, or by name |
| Shops and restaurants | no: the map does not have them, except where one is a landmark |
| Buildings with a name of their own | no: the names are in the map's tiles, which are loaded only where you look. The well-known ones are landmarks or places |
| Land that has burned | no: 9 of the 631 fires have a name, and the layer shows one year at a time |
| Buildings approved or rising (Boston) | no: they are drawn only when asked for, in Time |
| Water mains, sewers, storm drains | no: the lines have no names |
| Saved views and the city's views | no: they are ways to look, and are listed under Places |
| Maps and photographs of earlier years | no: they are chosen by year, under Time |
| Trees, clouds, radar, wind, warmth, simulated traffic | no: nothing there has a name |

The lists of the bus stops, the creeks, the places to stay and the farm stands (54, 6, 6 and 2 kB) are fetched when the first letter is typed, when their layer is switched on, or when a link names one of them: never on a visit that does none of these.

## Lasting identifiers

Each thing that is found has an identifier, for links (MAP-007) and bookmarks (MAP-005) to use. Shared links do. On the page it is the `data-id` of the result.

| Form | For | Example |
|---|---|---|
| `sort:name@latitude,longitude` | whatever the map itself holds. The sort is `place`, `street`, `area`, `water`, `trail`, `run`, `lift` or `creek` | `place:knox-mountain@49.916,-119.480` |
| `sort:its own number` | what a feed or a file has numbered: `live`, `event` and `tour` | `live:drivebc-webcams:149` |
| `stay:key`, `farm:key` | a place to stay, by a key of its own in the list; a farm stand, by its name in small letters | `stay:05e222f0` |
| `stop:system-number` | a bus stop: the number BC Transit gives it. Two systems share 21 stops, under one number, so the system stands before it | `stop:kelowna-102861` |

The map gives its places no numbers, and the numbers of marks inside the page (`maker:12`) change when a list does, so neither would last. A name and a place do. `byId()` looks for the same name nearest to where it was: within 2 km, or 500 m if it has become another sort of thing. So it still works when a point has moved, a kind has other words or the order has changed. If there is nothing, it says so, and a link can tell the visitor.

It does not survive a change of name. `lasts()` tells which are worth keeping: a bus or an event is not.
