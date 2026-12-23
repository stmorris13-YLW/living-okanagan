# Looking after Living Kelowna

What someone needs to know to keep it running or change it. How a city is put together in general is in
[NEW_CITY.md](NEW_CITY.md); where each feed comes from, with its terms, is in
[DATA_SOURCES.md](../cities/kelowna/DATA_SOURCES.md).

## Where things are

| | |
|---|---|
| The site | [living-kelowna.onrender.com](https://living-kelowna.onrender.com), a web service on [Render](https://render.com) |
| Its settings | [`render.yaml`](../render.yaml), if Render was set up as a Blueprint; otherwise the service's Environment page |
| The code | the `main` branch: Render rebuilds the site whenever it changes |
| The city | [`cities/kelowna/`](../cities/kelowna): words, places and credits in `city.json`, feeds in `adapters/`, map scripts in `bake/` |
| The loading screen | `cities/kelowna/boot.svg` |
| The baked map | one 41 MB file on the `tiles` branch, named with its checksum in `cities/kelowna/tiles.env` |

`npm run build`, `npm test` and `npm run registry` work on Boston unless `CITY=kelowna` is in front of them.

## The host

- The free plan sleeps after 15 minutes without visitors, and the next one waits up to a minute. The US$7 a month plan
  (`0.5c-512mb`) stays awake.
- It includes 5 GB of traffic a month (as of December 2026). After that Render charges US$0.15 a GB, or suspends the site when
  there is no payment method.
- `TRUST_PROXY` has to be `cloudflare`. Render sits behind Cloudflare, and with `proxy` the limits count Render's own machines
  instead of visitors.
- `AIRCRAFT_PROVIDER` is `adsb.lol` because adsb.fi is for personal use, not public sites.
- If the address changes, change `PUBLIC_URL` as well.
- `/api/health` says whether the site is well, and `/api/sources` how each feed is doing.

## Updating the map

```sh
rm -f .geo/kelowna/osm/layers.pkl     # only to read the map data again
CITY=kelowna npm run bake
CITY=kelowna sh tools/pack-city.sh    # makes the file in release/ and updates tiles.env
```

Put the new file on the `tiles` branch **before** pushing `tiles.env` to `main`: the build downloads the file that `tiles.env`
names and stops if it is not there.

## Choices worth knowing

- **Snow on the hills** comes from eight of the Province's automated snow weather stations, four of them on the map
  (`adapters/env/mountain.ts`). Between stations depth is estimated by height alone, so one side of the valley is taken to have
  as much as the other. The numbers are the Province's raw ones: a station that goes wrong shows on the map until it is fixed, or
  until its line in `STATIONS` is taken out.
- **When a lake freezes** is an estimate from the cold since 1 October, its height and its size. Rivers and the big lakes stay open.
  Never use it to judge ice.
- **Ski lifts** are where OpenStreetMap has them. Nobody publishes which are running, so the chairs go round by the season and
  hours in `ski` in `city.json` and are marked simulated. **Change `season` every autumn**: as it is, they stop on 4 April 2027.
- **Forests** follow the Province's ecosystem map. How many trees stand in each zone, how tall and of what kind is an estimate,
  in `bake/forest.py`.
- **Weather** in the valley is Environment Canada's hourly observation at Kelowna Airport, with snow depth from its UBC Okanagan station.
  The engine's Open-Meteo feed was over its free daily limit on Render. The station gives the sky in words, so
  cloud cover and rates of rain and snow are estimates.
- **Okanagan Lake** is drawn at a fixed 342 m, not from the live gauge.
- **The time zone** is `America/Fort_Nelson`: UTC-7 all year.
- **Neighbourhood outlines** are approximate, except those of four urban centres (City of Kelowna) and the reserves
  (OpenStreetMap). `bake/areas.py` makes them.
- **The notice** visitors agree to is `text.notice` in `city.json`. When its words change, everyone is asked again.

## Terms to keep to

- **BC Transit** has to be named as the source. Its marks may not be used, it can withdraw the data, and whoever runs the site
  indemnifies it ([terms](https://www.bctransit.com/open-data/terms-of-use)). To turn the buses off, take the `bct` entry out of
  `transit` in `city.json`.
- **The credits** in About and the line on the map are required by OpenStreetMap, the City of Kelowna, the Province and
  Environment Canada.
- **Some sources are for non-commercial use only.** Check DATA_SOURCES.md before adding advertising or taking money.

## Still to do

- **West Kelowna's own neighbourhood outlines.** Its open data server (gis.westkelownacity.ca) refused every connection in December
  2026. When it answers, use its outlines in `bake/areas.py` and bake again. Its terms, which include an indemnity, have to be
  accepted, and the city credited.
- **Satellites.** CelesTrak could not be reached from Render in December 2026.
- **The globe.** Ask for the listing on [Living World](https://github.com/RealMithrandir/living-world/issues/new?template=city.yml).
