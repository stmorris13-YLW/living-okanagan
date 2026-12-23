# Data sources

Generated 2026-12-23 17:50 UTC by `npm run registry` from the registry files and a running server. Do not edit by hand; edit the registry.

**14 sources investigated.** 11 integrated with no credentials, 3 integrated but waiting for a key, 0 baked into the city, 0 verified but not integrated, 0 restricted by terms or access, 0 unavailable, 0 rejected. At generation time 10 adapters were healthy and 1 were failing.

Classes: *live*, *near-real-time*, *scheduled*, *historical*, *static*, *simulated*. "Age" is how old the newest observation was when we last heard from the source. Full fields (endpoints, limits, licenses, caveats) are in the registry files and in the app under data sources.

## Waiting for a key

| Source | What it adds | To activate |
|---|---|---|
| Birds | JSON | EBIRD_API_KEY |
| AIS Stream | AIS position and static messages over websocket | AISSTREAM_API_KEY (free at aisstream.io) |
| AISHub data exchange | Latest vessel positions JSON | AISHUB_USERNAME (run and share an AIS receiver) |

## Integrated (11)

| Source | Provider | Class | State | Age | Response | License | Known limitations |
|---|---|---|---|---|---|---|---|
| [Live aircraft positions (adsb.fi, fallback adsb.lol)](https://github.com/adsbfi/opendata) | adsb.fi / adsb.lol | live | ok | – | 2710 ms | adsb.fi: personal, non-commercial use, must cite and link a… | PIA, LADD, military, government, police, medical and unowned rotorcraft are withheld. Private aircraft carry a salted id and no registratio… |
| [Earthquakes](https://earthquake.usgs.gov/fdsnws/event/1/) | USGS | live | ok | 21 h | 501 ms | US Government work, public domain | Small events can appear hours later, after review. |
| [Wildfires and their perimeters](https://catalogue.data.gov.bc.ca/dataset/bc-wildfire-fire-locations-current) | BC Wildfire Service | near-real-time | ok | – | 998 ms | Open Government Licence – British Columbia (as reported; re… | Never a source for evacuation alerts or orders. A perimeter can be days older than the fire's status; a point is shown without one. |
| [Wildlife seen in the last 48 h](https://api.inaturalist.org/v2/docs/) | iNaturalist | near-real-time | ok | 43 h | 189 ms | per observation, mostly CC BY-NC | People excluded by taxon. Positions rounded to 100 m, obscured ones to 0.1 degree and kept obscured. No observer names; photos only when CC… |
| [Provincial highway conditions (DriveBC)](https://api.open511.gov.bc.ca/help) | BC Ministry of Transportation and Trans… | live | ok | 4 h | 513 ms | Open Government Licence – British Columbia (as reported; re… | City streets are not covered. Conditions are for a long stretch of highway; only the part on the map is drawn. |
| [Asteroid close approaches](https://ssd-api.jpl.nasa.gov/doc/cad.html) | NASA JPL CNEOS | scheduled | ok | 18 h | 301 ms | US Government work, public domain | Sizes are a range inferred from brightness. |
| [Moon, planets, meteor showers, eclipses](https://www.imo.net/) | Computed (Meeus; JPL approximate elemen… | scheduled | ok | 1 s | – | own computation | Moon 0.02 degree, planets a few arcminutes; planet magnitudes rough. |
| [Satellites overhead and ISS/Tiangong/Hubble passes](https://celestrak.org/NORAD/documentation/gp-data-formats.php) | CelesTrak + local SGP4 | live | error | – | 0.46 to 3.8 s | free, credit CelesTrak (as commonly published by the provid… | Basis is estimated. Near-Earth orbits only. Elements refreshed every 6 h (limit 1 per 2 h). Reboosts shift passes by seconds to minutes unt… |
| [BC Transit buses, Kelowna Regional](https://www.bctransit.com/open-data) | BC Transit | live | ok | 12 s | 261 ms | BC Transit Open Data Terms of Use, https://www.bctransit.co… | Buses only: the region has no rail. Served by the operator's supplier, Consat. |
| [Open Waters AIS](https://openwaters.io/api/ais/) | Open Waters | live | ok | – | 508 ms | Free personal use, beta, no SLA. Volunteer-receiver data CC… | Depends on volunteer receivers near the harbor; one station supplies most positions. Aids to navigation and base stations are dropped. Boat… |
| [Weather observed at Kelowna Airport](https://api.weather.gc.ca/) | Environment and Climate Change Canada | near-real-time | ok | 51 min | 1298 ms | Environment and Climate Change Canada Data Services End-use… | The sky and what is falling come as words, so cloud cover and rates of rain and snow are estimates. Takes the place of the engine's Open-Me… |
