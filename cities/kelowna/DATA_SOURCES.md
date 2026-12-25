# Data sources

Generated 2026-12-23 23:33 UTC by `npm run registry` from the registry files and a running server. Do not edit by hand; edit the registry.

**35 sources investigated.** 21 integrated with no credentials, 3 integrated but waiting for a key, 8 baked into the city, 3 verified but not integrated, 0 restricted by terms or access, 0 unavailable, 0 rejected. At generation time 15 adapters were healthy and 6 were failing.

Classes: *live*, *near-real-time*, *scheduled*, *historical*, *static*, *simulated*. "Age" is how old the newest observation was when we last heard from the source. Full fields (endpoints, limits, licenses, caveats) are in the registry files and in the app under data sources.

## Waiting for a key

| Source | What it adds | To activate |
|---|---|---|
| Birds | JSON | EBIRD_API_KEY |
| AIS Stream | AIS position and static messages over websocket | AISSTREAM_API_KEY (free at aisstream.io) |
| AISHub data exchange | Latest vessel positions JSON | AISHUB_USERNAME (run and share an AIS receiver) |

## Integrated (21)

| Source | Provider | Class | State | Age | Response | License | Known limitations |
|---|---|---|---|---|---|---|---|
| [Live aircraft positions (adsb.fi, fallback adsb.lol)](https://github.com/adsbfi/opendata) | adsb.fi / adsb.lol | live | ok | 1 s | 250 ms | adsb.fi: personal, non-commercial use, must cite and link a… | PIA, LADD, military, government, police, medical and unowned rotorcraft are withheld. Private aircraft carry a salted id and no registratio… |
| [Earthquakes](https://earthquake.usgs.gov/fdsnws/event/1/) | USGS | live | error | – | 0.29 s | US Government work, public domain | Small events can appear hours later, after review. |
| [Wildfires and their perimeters](https://catalogue.data.gov.bc.ca/dataset/bc-wildfire-fire-locations-current) | BC Wildfire Service | near-real-time | ok | – | – | Open Government Licence – British Columbia (as reported; re… | Never a source for evacuation alerts or orders. A perimeter can be days older than the fire's status; a point is shown without one. |
| [Wildlife seen in the last 48 h](https://api.inaturalist.org/v2/docs/) | iNaturalist | near-real-time | error | – | 0.69 to 1.2 s | per observation, mostly CC BY-NC | People excluded by taxon. Positions rounded to 100 m, obscured ones to 0.1 degree and kept obscured. No observer names; photos only when CC… |
| [Highway cameras](https://catalogue.data.gov.bc.ca/dataset/bc-highwaycams) | Province of British Columbia, DriveBC | near-real-time | ok | 2 min | 523 ms | Open Government Licence - British Columbia, https://www2.go… | A camera marked stale, switched off or silent for three hours is left out. The bridge cameras are run with AtkinsRéalis and credited to the… |
| [Provincial highway conditions (DriveBC)](https://api.open511.gov.bc.ca/help) | BC Ministry of Transportation and Trans… | live | ok | 31 min | 326 ms | Open Government Licence – British Columbia (as reported; re… | City streets are not covered. Conditions are for a long stretch of highway; only the part on the map is drawn. |
| [Asteroid close approaches](https://ssd-api.jpl.nasa.gov/doc/cad.html) | NASA JPL CNEOS | scheduled | error | – | 0.36 to 0.64 s | US Government work, public domain | Sizes are a range inferred from brightness. |
| [Moon, planets, meteor showers, eclipses](https://www.imo.net/) | Computed (Meeus; JPL approximate elemen… | scheduled | ok | 0 s | – | own computation | Moon 0.02 degree, planets a few arcminutes; planet magnitudes rough. |
| [Satellites overhead and ISS/Tiangong/Hubble passes](https://celestrak.org/NORAD/documentation/gp-data-formats.php) | CelesTrak + local SGP4 | live | error | – | 0.46 to 3.8 s | free, credit CelesTrak (as commonly published by the provid… | Basis is estimated. Near-Earth orbits only. Elements refreshed every 6 h (limit 1 per 2 h). Reboosts shift passes by seconds to minutes unt… |
| [BC Transit buses, Kelowna Regional](https://www.bctransit.com/open-data) | BC Transit | live | ok | 13 s | 39 ms | BC Transit Open Data Terms of Use, https://www.bctransit.co… | Buses only: the region has no rail. Served by the operator's supplier, Consat. |
| [BC Transit buses, South Okanagan-Similkameen](https://www.bctransit.com/open-data) | BC Transit | live | ok | 8 s | 157 ms | BC Transit Open Data Terms of Use, https://www.bctransit.co… | Buses only. Served by the operator's supplier, Consat. |
| [BC Transit buses, Vernon Regional](https://www.bctransit.com/open-data) | BC Transit | live | ok | 9 s | 39 ms | BC Transit Open Data Terms of Use, https://www.bctransit.co… | Buses only. The feed also carries the Shuswap system, whose buses are left out where they are off the map. Served by the operator's supplie… |
| [Open Waters AIS](https://openwaters.io/api/ais/) | Open Waters | live | error | – | median 40 s, 90% under … | Free personal use, beta, no SLA. Volunteer-receiver data CC… | Depends on volunteer receivers near the harbor; one station supplies most positions. Aids to navigation and base stations are dropped. Boat… |
| [Air Quality Health Index](https://api.weather.gc.ca/collections/aqhi-observations-realtime) | Environment and Climate Change Canada, … | near-real-time | ok | 34 min | 4161 ms | Environment and Climate Change Canada Data Services End-use… | One number for each of two wide areas, shown where Environment Canada places it. There is none for the South Okanagan inside the map. |
| [Lake, river and creek gauges](https://api.weather.gc.ca/collections/hydrometric-realtime) | Water Survey of Canada (Environment and… | near-real-time | ok | 14 min | 4413 ms | Environment and Climate Change Canada Data Services End-use… | As they arrive, before anyone has checked them: ice lifts winter readings, and a gauge being worked on can jump. Heights above the sea are … |
| [Lightning](https://geo.weather.gc.ca/geomet?service=WMS&version=1.3.0&request=GetCapabilities&layer=Lightning_2.5km_Density) | Environment and Climate Change Canada, … | near-real-time | ok | 13 min | 1038 ms | Environment and Climate Change Canada Data Services End-use… | The place is a grid square, not a strike. Not a warning: it is ten to twenty minutes behind the sky. |
| [Snow on the hills (automated snow weather stations)](https://open.canada.ca/data/en/dataset/3a34bdd1-61b2-4687-8b55-c5db5e13ff50) | Province of British Columbia (River For… | near-real-time | error | – | 150 ms | Open Government Licence – British Columbia (linked from the… | Provisional readings, not yet checked. Between stations the depth is estimated by height alone. When lakes freeze is estimated from the col… |
| [Weather alerts](https://api.weather.gc.ca/collections/weather-alerts) | Environment and Climate Change Canada | near-real-time | ok | 5 h | 170 ms | Environment and Climate Change Canada Data Services End-use… | Minutes can pass between an alert and this. Never a source for safety decisions: each links to the official page. |
| [Weather observed at Kelowna Airport](https://api.weather.gc.ca/) | Environment and Climate Change Canada | near-real-time | ok | 3 min | – | Environment and Climate Change Canada Data Services End-use… | One observation stands for the wind, warmth and snow given beside the date; elsewhere the scene uses the nearest of the valley's stations (… |
| [Weather radar](https://geo.weather.gc.ca/geomet?service=WMS&version=1.3.0&request=GetCapabilities&layer=RADAR_1KM_RSNO) | Environment and Climate Change Canada | near-real-time | ok | 3 min | 829 ms | Environment and Climate Change Canada Data Services End-use… | The same echoes are published twice, read as snow and as rain; which is shown follows the temperature on the valley floor, so snow on the h… |
| [Weather stations of the Okanagan](https://api.weather.gc.ca/collections/swob-realtime) | Environment and Climate Change Canada, … | near-real-time | ok | 7 min | 3800 ms | Environment and Climate Change Canada Data Services End-use… | 19 of the 25 are the Ministry of Agriculture's: their wind is measured 1.5 m above the ground, where it is lighter than at the usual 10 m, … |

## Baked into the city (8)

| Source | Provider | License | Result | Limitations |
|---|---|---|---|---|
| [Forest zones (Biogeoclimatic Ecosystem Classification)](https://open.canada.ca/data/en/dataset/f358a53b-ffde-4830-a325-a5a03ff672c3) | BC Ministry of Forests | Open Government Licence – British Columbia | zones from ponderosa pine by the lake to Engelmann spruce and subalpine fir at Big White | Gives the kind of forest, not the trees: how many stand in a zone, how tall and of what kind is an estimate. |
| [Golf fairways seen from space (Copernicus Sentinel-2, summer 2026)](https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2) | European Union, Copernicus programme; C… | free, full and open; credit "Contains modified Co… | on courses that are mapped, and were left out of the learning, 68% of the ground it called fairway was fairway, and it found 71% … | Outlines are approximate, neighbouring fairways can run together, and greens, tees and bunkers are too small to see. A course tha… |
| [Land cover (ESA WorldCover 2020, by way of Overture Maps)](https://esa-worldcover.org/) | ESA WorldCover consortium | CC BY 4.0 | read for the bounds of the map | As the ground was in 2020: logging and fires since then are missing, the 2023 McDougall Creek fire among them. |
| [Rail corridor and the kilometre markers of the Okanagan Rail Trail](https://opendata.kelowna.ca/) | City of Kelowna | Open Government Licence - Kelowna, https://apps.k… | HTTP 200: one line of 22 km and 13 markers; the trail's line in OpenStreetMap passes within 7 m of each | The corridor is the railway's, and does not say where the trail is open. That comes from what the City announced in August 2026: … |
| [Trees, street lights, building outlines, zoning, street parking and urban centres](https://opendata.kelowna.ca/) | City of Kelowna | Open Government Licence – City of Kelowna | about 24,600 trees, 16,800 lights, and 767 building outlines matched downtown | Buildings finished since the 2021 survey have no surveyed height. The parking lines say where a kerb is, not which stalls are ful… |
| [Water mains, sewers and storm drains](https://opendata.kelowna.ca/) | City of Kelowna | Open Government Licence - Kelowna, https://apps.k… | HTTP 200: 5,839 + 11,175 + 10,072 mains, active ones kept | Mains in service only, to about a metre: no private connections, valves or hydrants. Not for digging: call before you dig. West K… |
| [Where the PENTICTON sign lies, seen from space (Copernicus Sentinel-2, summers of 2025 and 2026)](https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2) | European Union, Copernicus programme; C… | free, full and open; credit "Contains modified Co… | one white bar 93 m long, where the published width of the sign is 94 m | A point of the picture is 10 m: it shows where the sign lies and which way it runs, not its letters, whose forms are our own read… |
| [Wildfire perimeters since 1919](https://catalogue.data.gov.bc.ca/dataset/fire-perimeters-historical) | BC Wildfire Service | Open Government Licence - British Columbia, https… | HTTP 200: 656 outlines of past years and those of 2026, 42 kB once thinned and packed | Outlines before about 1940 were drawn by hand and hold mostly the larger fires, so the early years look emptier than they were. A… |

## Verified, not integrated (3)

| Source | Provider | Tested | Why |
|---|---|---|---|
| [PurpleAir smoke sensors](https://api.purpleair.com/) | PurpleAir and the people who own the se… | 2026-12-23: HTTP 403 ApiKeyMissingError: answers, but only with a key | Sensors stand at private homes, so their places would need to be blurred. |
| [Sensor.Community](https://sensor.community/en/) | Sensor.Community volunteers | 2026-12-23: HTTP 200 and an empty list for the valley | Nothing to show until somebody here puts one up. |
| [Smart Citizen kits](https://developer.smartcitizen.me/) | Fab Lab Barcelona and volunteers | 2026-12-23: HTTP 200: no kit within 200 km | Nothing to show until somebody here puts one up. |
