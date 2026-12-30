# How the valley connects

An assessment of every way of travelling in the Okanagan: what the map shows now, what is missing, and what one view of it all would need.
Item MAP-034, Q023 in the [work queue](WORK-QUEUE.md). Written on 29 December 2026. Nothing of the map or the page was changed for it.
It gathers [MAP-020](PRODUCT-BACKLOG.md#map-020--cycling-and-active-transportation), [MAP-035](PRODUCT-BACKLOG.md#map-035--transit-network-and-service-coverage) and [MAP-036](PRODUCT-BACKLOG.md#map-036--road-and-highway-infrastructure-explorer). Trip planning is not part of it.

Each statement is **measured** (by us, on that date), **read** (in the code, with its place), **published** (by a source we opened), or marked **not opened** (seen only as a search result). Judgement is called judgement.

## In short

- **The map shows vehicles, not the network.** Buses, aircraft and road conditions are live, and trails and docks are drawn. Nothing shows which places are joined, by what, or how often.
- **A first overview can be built now**, without a new map and without waiting for MAP-002, MAP-035 or MAP-036. The page already draws lines kept with the code, as it does the water mains. We tried it with highways, buses, rail trails and airports: the shape of the valley's network reads at once.
- **That trial also showed the main problem.** Everything follows Highway 97. Of route 97's line 96% lies within 300 m of a highway, of route 90's 90% and of route 70's 89%. From far off one line hides the other.
- **The buses join Vernon to Penticton on weekdays only.** On Saturday and Sunday no bus in these files runs between Peachland and Summerland, or between Kelowna and Penticton. On Sunday no route joins Penticton to any other town.
- **The bus lines in the released map are incomplete.** 26 of 101 route directions have less than 80% of their line. Of route 90 towards Kelowna, 10% is there. The cause is known. They must not be used for a view of the network as they are.
- **Intercity buses and airport shuttles are the largest gap.** They exist, but we found no data file and could not open their terms.

### What the user decided

The user agreed to all three recommendations on 29 December 2026.

| | Question | Recommendation, agreed |
|---|---|---|
| 1 | Build the overview now from data files alone (steps 1 and 2), or together with the drawing that keeps lines apart (step 4)? | together, once Q003 is settled. In the trial the buses hid Highway 97 nearly everywhere, so the quick version would mislead |
| 2 | Mend the bus lines in the next map release (step 3)? | yes. It is a small fix, live buses steer by the same lines, and route 90 to Kelowna has only 10% of its line |
| 3 | Leave intercity buses and airport shuttles as a named gap, or write to the operators for their data? Only the user can write | the named gap. No data file was found, and nothing else here waits for it |

## The modes

"Live" means seen now, "scheduled" means a timetable says so, "mapped" means it has a place on the map and no time.

| Mode | On the map today | How it is known | Source, and its age |
|---|---|---|---|
| Car and highway | All streets, painted as ground. Ambient traffic | Streets **mapped**; the cars are **simulated** | OpenStreetMap by way of Overture; map of 26 December 2026 |
| | Conditions, road work, incidents and closures on provincial highways, each along its stretch | **Live**: asked every 3 minutes; winter conditions change about twice a day | DriveBC, `api.open511.gov.bc.ca` |
| | Highway cameras | **Near-real-time**: a still picture every 2 to 16 minutes | DriveBC, `www.drivebc.ca/api/webcams/` |
| Local bus | Every bus of three systems, on its route, with where it goes | **Live**: asked every 15 seconds | BC Transit, `bct.tmix.se`; newest position seconds old |
| | Lines of the routes: kept only to steer the buses, never shown | **Mapped**, from the timetable, and incomplete | The same, as it was when the map was baked |
| | Stops and how often a bus comes | Not shown | The data is there: see below |
| Intercity bus, airport shuttle | Nothing | | No usable source found |
| Air | Aircraft within 40 nautical miles, with some kinds withheld for privacy; runways | Aircraft **live**; runways **mapped** | adsb.fi or adsb.lol; OpenStreetMap |
| | Departures, arrivals and where the airlines fly | Not shown | Not tested |
| Walking and cycling | 354 named trails, 1,321 km, with the piece of the Rail Trail that is shut. Sidewalks and bike lanes up close | **Mapped** | OpenStreetMap by way of Overture, release of 16 December 2026; what is shut, from the City of Kelowna |
| | Cycling network by type | Not shown | Kelowna publishes one: see below |
| Water | 16 marinas and clubs, docks | **Mapped**; the boats are **simulated** | OpenStreetMap by way of Overture, 16 December 2026 |
| | Ferry or water taxi | Nothing | No public ferry found on the map |
| Freight | Railway track, as ground | **Mapped** | OpenStreetMap by way of Overture |
| | Trains, truck routes | Not shown | Truck routes: Kelowna publishes them |

Read in: `cities/kelowna/adapters/roads/`, `server/src/adapters/transit/` and `air/`, `web/src/live/layers.ts`, `outdoors.ts` and `docks.ts`, `tools/bake/shapes.py`, `cities/kelowna/registry/sources.json`. Lengths and counts measured in `cities/kelowna/static/city/outdoors.json`.

### Terms

| Source | Terms | Read by us on 29 December 2026? |
|---|---|---|
| DriveBC events | "Use of the Information provided by this API is governed by the Open Government Licence – British Columbia" ([help page](https://api.open511.gov.bc.ca/help)) | Yes, that sentence. The licence itself: not opened |
| DriveBC cameras | Open Government Licence – British Columbia, by the camera programme's own terms | No. As the registry has it |
| BC Transit | Free to use and pass on; name BC Transit as the source; do not use its marks; whoever runs the site indemnifies it; it can be withdrawn | No: `www.bctransit.com` could not be reached. The registry's reading of 23 December 2026, not a quotation |
| OpenStreetMap, Overture | Open Database Licence, with credit | No. As in [DATA_LICENSES.md](../DATA_LICENSES.md) |
| adsb.fi, adsb.lol | adsb.fi: personal, non-commercial, with a link. adsb.lol: Open Database Licence | No. As in [DATA_LICENSES.md](../DATA_LICENSES.md) |
| City of Kelowna | Open Government Licence – City of Kelowna | No: the PDF answered 403. As the registry has it |

### Main nodes and what joins the communities

| Mode | Main nodes on the map | What joins the communities |
|---|---|---|
| Highway | The Bennett Bridge; the junctions of 97 with 33, 97C, 6 and 97A | 97 is the spine: Vernon, Lake Country, Kelowna, West Kelowna, Peachland, Summerland, Penticton. 6 goes to Lumby, 33 to Beaverdell, 97C west to the coast, 97A north |
| Local bus | Queensway (downtown Kelowna), Orchard Park, UBC Okanagan, Westbank, Vernon's Downtown Exchange, Cherry Lane in Penticton | Routes 90, 23, 97, 22, 70 and 30, end to end; 61 to Lumby; 10 to Naramata |
| Air | Kelowna International; Penticton Regional; Vernon Regional | Route 23 stops at Kelowna's airport both ways, and route 90 on its way to Vernon |
| Walking and cycling | The ends of the two rail trails | The Okanagan Rail Trail: Kelowna, Lake Country, Coldstream, with 2.6 km shut. The Kettle Valley Rail Trail, 163 km in nine pieces: hills above Kelowna, Naramata, Penticton, Summerland. Neither runs down the west shore from West Kelowna to Summerland |
| Water | Kelowna Yacht Club, Penticton Marina, Vernon Yacht Club, Summerland Yacht Club | Nothing scheduled was found |
| Freight | Vernon and Lumby Junction, by the Province's railway points | Highways; a railway from Vernon north and east |

Stops and roads in reserves are left out of the examples here.

## The buses, from the timetable files

**Files opened** on 29 December 2026, 02:15 UTC, each with answer 200:

| System | Address: `https://bct.tmix.se/Tmix.Cap.TdExport.WebApi/gtfs/?operatorIds=` | Routes | Stops | Dates it covers |
|---|---|---|---|---|
| Kelowna Regional | `47` | 30 | 995 | 26 December 2026 to 24 April 2027 |
| Vernon Regional, with the Shuswap | `14` | 20 | 408 | 26 December 2026 to 31 December 2027 |
| South Okanagan-Similkameen | `15` | 17 | 376 | 26 December 2026 to 3 July 2027 |

The files are made afresh, so "how old" is the first day they cover, not the date of the download.
**18 route numbers are used by more than one system** (1 to 6, 8 to 11, 16, 20 to 25 and 41). A number alone never names a route.

### How often a bus goes from one community to the next

Measured in the files for ordinary days after the holidays: Wednesday 13, Saturday 16 and Sunday 17 January 2027. A trip counts once for each pair of places it serves in that order without a change.
It is counted at its last stop in the first place. Towns are the Province's municipal outlines. "Evening" is 19:00 to the end of service, past midnight. Figures are one way / the other way.

| Between | Routes | Weekday | of these, evening | Usual wait, weekday 9:00 to 15:00 | Saturday | Sunday |
|---|---|---|---|---|---|---|
| Vernon and Kelowna | 90 | 10 / 10 | 1 / 1 | 1 hour | 8 / 8 | 5 / 5 |
| Lake Country and Kelowna | 23, 90 | 51 / 50 | 8 / 7 | 18 / 25 min | 37 / 37 | 20 / 20 |
| Kelowna and West Kelowna | 97, 70, a school trip | 73 / 72 | 17 / 17 | 15 min | 38 / 38 | 32 / 32 |
| West Kelowna and Peachland | 22, 70 | 17 / 17 | 3 / 3 | 1 hour | 12 / 12 | 9 / 9 |
| Peachland and Summerland | 70 | 2 / 2 | 0 | hours | **0** | **0** |
| Summerland and Penticton | 30, 70 | 9 / 9 | 0 | 62 / 79 min | 5 / 5 | **0** |
| Kelowna and Penticton | 70 | 4 / 4 | 0 | over 3 hours | **0** | **0** |
| Vernon and Coldstream | 1, 6, 61, 90 | 49 / 49 | 1 / 4 | 17 / 7 min | 38 / 38 | 18 / 18 |
| Vernon and Lumby | 61 | 4 / 4 | 0 | hours | **0** | **0** |
| Penticton and Naramata | 10 | 4 / 4 | 0 | hours | 3 / 3 | **0** |

The usual wait is the middle gap between two buses. Two or more routes together do not come evenly, so a short wait there is kinder than what a rider sees.

Beyond the map's edge, on that Wednesday: Vernon to Armstrong 5 each way, 4 of them to or from Enderby (route 60); Enderby to Salmon Arm 2 (route 41); Penticton to Okanagan Falls 7 (routes 20 and 40);
Penticton to Osoyoos 2 (route 40); Penticton to Princeton 1 (route 50). None of these runs on Sunday, and on Saturday only route 60, to Armstrong.

Not checked against the printed timetable: MAP-035 asks for that at ten stops, and it stays its work.
The timetable names the zone `America/Vancouver`, while the map uses `America/Fort_Nelson` (`city.json`). Read its times as they stand and do not convert them; a change of zone could put them an hour out.

### The lines in the released map are not good enough

**Measured**: `web/public/city/shapes.json` against the usual line of each route and direction in the files above. 101 route directions have a kilometre or more on the map. 26 have less than 80% of it within 30 m of a baked line.
Together 1,146 of 1,421 km are there. Of route 90 to Kelowna, 10% is; of route 97 to UBC Okanagan, 54%; of Vernon's 7 and 8 in one direction, 4%. The files are three days younger than the map, so a small part may be a changed timetable.

**Why**: `tools/bake/shapes.py` cuts each line at the map's edge. A line that crosses or touches itself then falls into pieces, and the code drops those of 80 m or less and stops after three for each direction.
We ran the same cut on route 90: 43.3 km became 13 pieces, and the one of 38.7 km came last and was lost.

The file also keys lines by number alone (`bus["1"]` holds three towns' route 1), and holds a school trip and a New Year's Eve route beside the everyday ones.

## Sources tested for what is missing

All on 29 December 2026, between 02:15 and 02:18 UTC, by our own requests, unless it says otherwise. "On the map" means inside its bounds.

| What | Address | Result | Terms |
|---|---|---|---|
| Highway events | `https://api.open511.gov.bc.ca/events` | 200. 5 active: 4 winter conditions updated on 28 December, 1 road work updated on 18 December. City streets are not in it | Quoted above |
| Highway cameras | `https://www.drivebc.ca/api/webcams/` | 200. 19 of 1,072 on the map | As the registry has it. Not a documented interface |
| The Province's inland ferries | `https://www.drivebc.ca/api/ferries/` | 200. 14 routes, **none on the map** | Not found on the answer. Not a documented interface |
| Ferry terminals; ports; coastal ferry routes | `https://openmaps.gov.bc.ca/geo/pub/ows`: `GSR_FERRY_TERMINALS_SV`, `GSR_PORTS_TERMINALS_SVW`, `CHRA_FERRY_ROUTES_SP` | 200. None on the map in any | See below |
| Digital Road Atlas, highways | the same: `DRA_DGTL_ROAD_ATLAS_MPAR_SP`, where a highway number is given | 200. 1,365 pieces with number, class and lanes. Kilometres, counting each side of a divided road: 97 has 268, 33 has 90, 6 has 47, 97C has 43, 97A has 27. The capture date is empty in every one | See below |
| Lanes and dividing of highways | the same: `MOT_HIGHWAY_PROFILES_SP` | 200. 1,897 pieces, with lanes and whether divided. For MAP-036 | See below |
| Airports | the same: `GSR_AIRPORTS_SVW` | 200. 12: 3 airports, 3 water aerodromes, 5 heliports, 1 airstrip. No date | See below |
| Rest areas | the same: `MOT_REST_AREAS_SP` | 200. 2 | See below |
| Railway tracks and stations | the same: `GBA_RAILWAY_TRACKS_SP`, `GBA_RAILWAY_STATIONS_SP` | 200. 83 tracks and 12 stations in and just beyond the map: freight north and east of Vernon, and the steam railway at Summerland. The one track record read in full is dated 2017. It calls every line "Operational"; we did not confirm that | See below |
| Kelowna's paths and bike lanes | `https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_Transportation/MapServer/0` | 200. 6,660 pieces, by type: bike lane 306 km, cycle track 17, shared path 63 paved and 43 unpaved, sidewalk 480. Some are kept for each side of a street, so this is not street length. The year built is mostly 0 | Open Government Licence – City of Kelowna, as the registry has it |
| Kelowna's truck routes | the same: `MapServer/7` | 200. 352 pieces, 123 km, in classes 1 to 3 whose meaning we did not find | The same |
| Intercity bus | Ebus, [combined schedule of 10 June 2026](https://www.myebus.ca/content/uploads/2026/06/Ebus-Combined-Schedule-June-10-2026-1.pdf) | **Not opened**, and not tried: its host is not among those this session may reach. A search says it lists Kelowna's airport, downtown Kelowna, Kamloops and Vancouver. No data file found | Not known |
| Airport shuttles | [YLW, transportation](https://ylw.kelowna.ca/transportation); [Big White shuttle](https://bigwhite.com/airport-shuttle) | **Not opened**: YLW's page was refused by this session's network, and Big White's was not tried. A search says that shuttles go to Big White, SilverStar and Vernon, among others. No data file found | Not known |
| Private bus in the South Okanagan | news reports, by search | **Not opened.** One of 2019 names an operator; nothing says that it still runs | Not known |
| Boats | news and tourism pages, by search | **Not opened.** Summer water taxis and cruises, mostly undated. No timetable for the public found | Not known |

**The terms at `openmaps.gov.bc.ca`.** Each set has its own licence in the Province's catalogue, opened on 29 December 2026. Open Government Licence: [highway profiles](https://catalogue.data.gov.bc.ca/dataset/ministry-of-transportation-mot-highway-profile), [airports](https://catalogue.data.gov.bc.ca/dataset/bc-airports), and [railway tracks](https://catalogue.data.gov.bc.ca/dataset/railway-track-line) (that of Canada). **"Access Only", so not to be copied: the [Digital Road Atlas](https://catalogue.data.gov.bc.ca/dataset/digital-road-atlas-dra-master-partially-attributed-roads).** An overview has to draw its highways from the highway profiles or from OpenStreetMap. Not looked up: ferry terminals, ports, rest areas, railway stations.

## The gaps, by name

1. **Intercity buses**: no data file, terms not known.
2. **Airport and resort shuttles**: the same. They matter most in the ski season, when Big White and SilverStar are not in any bus file we opened.
3. **Flights as a network**: aircraft are live, but nothing says where the airlines go or how often. No source tested.
4. **City streets**: closures and works are not in DriveBC, and no source is known.
5. **Cycling outside Kelowna**: only what OpenStreetMap has. Other municipalities not tested.
6. **The west shore on foot or by bicycle**, from West Kelowna to Summerland: no rail trail. Whether other paths join up was not measured.
7. **Water**: no public scheduled service found. Not proof that there is none.
8. **Freight**: no trains, no truck counts, truck routes in Kelowna only.
9. **Bus service at weekends**, between the places in the table: a real gap in the service, not in the data. The view should show it, without a judgement.
10. **Taxis, ride-hailing, shared cars, bicycles and scooters**: not tested.

## One view of the whole valley

### What we tried

We made four files in the form that `web/src/live/overlays.ts` reads, and had a browser hand them to the unchanged page: highways from the Road Atlas (97 kB), the ten main routes between towns from the timetable files (56 kB), the two rail trails (22 kB), and three airports. Nothing was saved in the project.
Three pictures, 1,100 by 720, evening, winter, drawn without a graphics card at the lowest quality:

- **The whole valley, the page's own view.** The network reads at once: a spine, arms to Lumby, Beaverdell and the coast, and the Kettle Valley line in its loop. But the buses lie over Highway 97 and hide it nearly everywhere. It looks as if there were no Highway 97.
- **From above.** The same files, and now the highway hides the buses. All overlays have one place in the drawing order, so which one wins is chance.
- **Kelowna and West Kelowna.** The bridge, the bus and the Rail Trail are clear. The marks have no names and there is no key.

Not looked at: daylight, summer, a phone, a real graphics card.

### The form we suggest

This is judgement, from those pictures.

- **One line for each corridor, side by side.** Where a bus and a highway share a road, draw the bus beside it, a few pixels off, not over it. Same order everywhere: highway, then bus, then path.
- **Say how it is known by the line, not only by colour**: whole for mapped, dashed for scheduled. "Live" is what moves on it: the buses, the aircraft, and a stretch of highway with a report. The shared words and signs are [MAP-051](PRODUCT-BACKLOG.md#map-051--observed-versus-estimated-visual-language)'s to settle.
- **Few lines from far off.** Only the routes that join communities. The rest come when one looks closer, and belong to MAP-035.
- **Thickness for how often**: three steps, such as every half hour or better, every two hours or better, and less. A line that does not run today is faint. This one thing shows the weekend gap.
- **About ten named nodes**: three airports, the main exchanges, the bridge. Nothing more at valley scale.
- **A short key with the gaps in it**, such as "Intercity buses and shuttles: not shown, no open data".

### What can be built without waiting

| Part | Now | Better with |
|---|---|---|
| Lines and nodes for highways, buses between towns, rail trails and airports | Yes: data files only | |
| Each mode alone or together | Yes: each file is a switch in the present layer list | MAP-002, for grouping them |
| "Live", "scheduled" or "mapped" on every line | Yes: in the layer's note, in words | MAP-051, for one sign everywhere |
| One press for the whole view | Yes: a tour stop can switch layers on and set the view | MAP-002 |
| Side by side, dashed, named nodes, a key | Built, 30 December 2026: step 4 | |
| Selecting a line | Built, 30 December 2026, with how many buses a day; times of departure are not told | MAP-035 |
| Lanes, bridges and works on a road | No | MAP-036, which waits for MAP-003 |
| Bike lanes by type | No | MAP-020 |

## Steps, in order

**Each needs a yes of its own.** Sizes are judgement: S is small, M is middling. The shared interfaces (SI) are in the [dependencies](PRODUCT-DEPENDENCIES.md#shared-interfaces).

1. **The network as data (M).** A script that makes the overlay files: highways, buses between towns with their trips by weekday, Saturday and Sunday, rail trails, airports. Each with its note, such as "scheduled, timetable from 26 December 2026".
   Files: new `cities/kelowna/bake/network.mjs`; `cities/kelowna/static/city/o/`; `cities/kelowna/registry/`; the credits in `city.json`. Interfaces: SI-03 (its data, no code), SI-08, SI-11. No map release.
   *Mind*: `cities/kelowna/bake/pipes.mjs` writes the whole of `o/meta.json` and would wipe out the new layers, so it has to learn to keep them. `cities/kelowna/tests/eyes.test.ts` expects exactly three overlays with over 1,000 lines each. Highways come from the highway profiles, not from the Road Atlas, which is "Access Only".
   Buses must come from the timetable files, not from `shapes.json`, with the three systems apart. The lines age with the timetable: Kelowna's ends on 24 April 2027.
2. **One way in (S).** A short tour, "How the valley connects": the valley view, then the airport, the bridge and the weekend gap, each switching on its layers. The last stop names what is not shown.
   Files: `cities/kelowna/static/city/tours/tours.json`, `cities/kelowna/tests/eyes.test.ts` (it counts the tours). Interface: SI-12. No code. After step 1.
3. **Mend the bus lines (S, and a map release).** *Written and tested on 29 December 2026, on the branch `claude/sharp-fermat-eyaz83` (`tools/bake/cut.py`): with the same timetable files, all 101 directions are whole, 1,421 km of 1,421. Visitors see it after the next map release. The three systems still share numbers in the file.* Join the pieces of a line again after the cut, and keep the three systems apart.
   Files: `tools/bake/shapes.py` with a test, `web/src/live/fleet.ts`, which looks lines up by number. Interface: SI-06; Boston and the other cities use the same code. By the release's owner. Can be done at any time, and does not hold up steps 1 and 2.
4. **Make it legible (M).** *Built by [WS-CLARITY](workstreams/WS-CLARITY.md) on 30 December 2026.* Side by side, dashes, thickness, a fixed order, names, a key. Files: `web/src/live/overlays.ts`, `web/src/ui/keys.ts`, `cities/kelowna/bake/network.mjs`. Interface: SI-03.
   Each layer has a place of its own beside the road, `slot` in `o/meta.json`: the highway on it, Kelowna's buses and the South Okanagan's to one side, Vernon's to the other. The script turns all lines the same way, so that "beside" is the same side for all that share a road.
   Thick from 56 buses a day, about one each half hour in each direction; middling from 14, about one each two hours; faint where none goes on that day. The day is the map's own, so on a Sunday the lines that stop are faint.
   The nodes are the four exchanges of the Kelowna area where these routes stop, Vernon's downtown exchange and the bridge; the three airports have a layer of their own. An exchange on a reserve would be left out.
   Each line opens a card with its routes and their buses on a weekday, a Saturday and a Sunday.
5. **Highway reports on the network (S).** Colour the stretch that has a DriveBC report, with its age. Agree it with MAP-036 first. Interface: SI-03.
6. **Fill in the modes**, as their own items: stops and frequency (MAP-035), types of cycle route from Kelowna's data (MAP-020), lanes and bridges (MAP-036).
7. **Intercity buses, shuttles and flights.** Only if the user wants to ask the operators. Until then they are a line in the key.

## Not done

- The terms of BC Transit, of the Province's data sets, of the City of Kelowna, of Ebus and of the shuttles were not opened. What stands here about them is the registry's, or "not known".
- The timetable figures were not compared with a printed timetable, and only three days were counted.
- Live aircraft were not asked for. Live buses were, once: 50 on the map at 02:17 UTC, the newest seconds old.
- No other municipality's cycling data was tested, nor any source for flights, taxis or shared vehicles.
