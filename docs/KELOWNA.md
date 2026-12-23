# Looking after Living Okanagan

What someone needs to know to keep it running or change it. How a city is put together in general is in
[NEW_CITY.md](NEW_CITY.md); where each feed comes from, with its terms, is in
[DATA_SOURCES.md](../cities/kelowna/DATA_SOURCES.md).

## Where things are

| | |
|---|---|
| The site | [living-okanagan.onrender.com](https://living-okanagan.onrender.com), a web service on [Render](https://render.com) |
| The old address | living-kelowna.onrender.com, a second service that only runs [`tools/forward.mjs`](../tools/forward.mjs): it sends visitors on to the same page at the new one |
| Their settings | [`render.yaml`](../render.yaml): Render reads it again whenever `main` changes |
| The code | the `main` branch: Render rebuilds the site whenever it changes |
| The city | [`cities/kelowna/`](../cities/kelowna): words, places and credits in `city.json`, feeds in `adapters/`, map scripts in `bake/` |
| The loading screen | `cities/kelowna/boot.svg` |
| The baked map | one 77 MB file on the `tiles` branch, named with its checksum in `cities/kelowna/tiles.env`. GitHub takes no file over 100 MB |

`npm run build`, `npm test` and `npm run registry` work on Boston unless `CITY=kelowna` is in front of them.

## The host

- The free plan sleeps after 15 minutes without visitors, and the next one waits up to a minute. The US$7 a month plan
  (`0.5c-512mb`) stays awake.
- It includes 5 GB of traffic a month (as of December 2026). After that Render charges US$0.15 a GB, or suspends the site when
  there is no payment method. A visitor's browser fetches about 8 MB to begin with (4 MB when the map was Kelowna
  alone), and more as they look around.
- `TRUST_PROXY` has to be `cloudflare`. Render sits behind Cloudflare, and with `proxy` the limits count Render's own machines
  instead of visitors.
- `AIRCRAFT_PROVIDER` is `adsb.lol` because adsb.fi is for personal use, not public sites.
- If the address changes, change `PUBLIC_URL` as well, and `FORWARD_TO` for the old address.
- The site was called Living Kelowna until 23 December 2026. The folder `cities/kelowna` and `CITY=kelowna` keep that name. A changed
  `name` in `render.yaml` makes another site with another address, and leaves the old one as it was.
- Run one full copy of the site at a time. Two on Render ask DriveBC from the same address, and it turns the second away.
- `/api/health` says whether the site is well, and `/api/sources` how each feed is doing.

## Updating the map

```sh
rm -f .geo/kelowna/osm/layers.pkl     # only to read the map data again
CITY=kelowna npm run bake
CITY=kelowna sh tools/pack-city.sh    # makes the file in release/ and updates tiles.env
```

Put the new file on the `tiles` branch **before** pushing `tiles.env` to `main`: the build downloads the file that `tiles.env`
names and stops if it is not there. After changing `bounds`, empty `.geo/kelowna` first: everything in it was cut to the old ones.

The city's `bounds` are as tall as they can be: past 102 km from north to south, the picture of the lake's depth (`shore.bin`)
is over the 4,096 pixels that older phones can draw.

## Choices worth knowing

- **Snow on the hills** comes from nine of the Province's automated snow weather stations, five of them on the map
  (`adapters/env/mountain.ts`). A tenth, Beaverdell, can be clicked but is left out of the estimates (`alone`): cold air settles
  on its valley floor, and it would chill every slope at its height. Between stations depth is estimated by height alone, so one side of the valley is taken to have
  as much as the other. The numbers are the Province's raw ones: a station that goes wrong shows on the map until it is fixed, or
  until its line in `STATIONS` is taken out.
- **When a lake freezes** is an estimate from the cold since 1 October, its height and its size. Rivers and the big lakes stay open.
  Never use it to judge ice.
- **Ski lifts** are where OpenStreetMap has them. Nobody publishes which are running, so the chairs go round by the season and
  hours in `ski` in `city.json` and are marked simulated. **Change `season` every autumn**: as it is, they stop on 4 April 2027.
- **Golf courses** are drawn from OpenStreetMap where somebody has mapped their holes. Ten had only an outline or little more (Gallagher's Canyon and the
  Pinnacle, Black Mountain, Kelowna Springs, Mission Creek, Michaelbrook, Vernon, Hillview, The Rise, Wow). Their fairways come from
  Sentinel-2 pictures of summer 2026 (`bake/fairways.py`, saved in `fairways.geojson`): about two thirds right when tried on
  courses that are mapped. Their greens, tees and bunkers are not drawn, and their cards say so. Once somebody maps three or more
  fairways of a course in OpenStreetMap, the next bake uses those instead.
- **Golfers** are simulated, and so is the order of the holes: the map does not say which tee belongs to which green, so
  `tools/bake/golf.py` works it out.
- **Facts about the courses** are in `static/courses.json`, each with the page it was read on. They came from listings and news
  pages in December 2026, not from the clubs. Where listings disagreed the number was left out or both are given. A change there needs no bake.
  The season (mid-March to the end of October, Predator Ridge early April to mid-October) is a usual one: the weather decides each year.
  Look again at Kelowna Springs, which is changing hands, and Lake Okanagan Resort, marked closed since the fire of 2023.
- **Forests** follow the Province's ecosystem map. How many trees stand in each zone, how tall and of what kind is an estimate,
  in `bake/forest.py`.
- **Weather** in the valley is Environment Canada's hourly observation at Kelowna Airport, with snow depth from its UBC Okanagan station.
  The engine's Open-Meteo feed was over its free daily limit on Render. The station gives the sky in words, so
  cloud cover and rates of rain and snow are estimates.
- **One weather for the whole valley**, Kelowna Airport's. Vernon and Penticton can be a few degrees and a cloud apart from it.
- **The lake** is drawn at a fixed 342 m, not from the live gauge. Skaha Lake is really 4 m lower; it is drawn as part of the same
  lake, because the engine has one lake level and lower ground would be under it.
- **Buses of three transit systems share route numbers.** Each bus follows the nearest line of its number within 42 m, and the
  systems are far enough apart that this is always its own.
- **The time zone** is `America/Fort_Nelson`: UTC-7 all year.
- **Neighbourhood outlines** are approximate, except those of four urban centres (City of Kelowna) and the Westbank First Nation
  reserves (OpenStreetMap). `bake/areas.py` makes them: each house takes the name of the nearest place, going round the lakes and not
  across them. A name stands at the place's own point. Places the map leaves out, with where each point comes from, are in `MORE`
  there: add one, run it, and bake again. `called` in `bake.json` has our names for places the map calls something else.
- **The notice** visitors agree to is `text.notice` in `city.json`. When its words change, everyone is asked again.

## Terms to keep to

- **BC Transit** has to be named as the source. Its marks may not be used, it can withdraw the data, and whoever runs the site
  indemnifies it ([terms](https://www.bctransit.com/open-data/terms-of-use)). To turn the buses off, take the `bct` entries out of
  `transit` in `city.json`.
- **The credits** in About and the line on the map are required by OpenStreetMap, the City of Kelowna, the Province and
  Environment Canada.
- **Some sources are for non-commercial use only.** Check DATA_SOURCES.md before adding advertising or taking money.

## Still to do

- **West Kelowna's own neighbourhood outlines.** Its open data server (gis.westkelownacity.ca) refused every connection in December
  2026. When it answers, use its outlines in `bake/areas.py` and bake again. Its terms, which include an indemnity, have to be
  accepted, and the city credited.
- **Greens, tees and bunkers for the ten courses without them.** The way to get them is to map them in OpenStreetMap, then bake again.
- **Vernon's and Penticton's own data**: street trees, street lights and neighbourhood outlines, if the cities publish them. Until
  then their lights and outlines are estimates and they have only the trees OpenStreetMap has.
- **Weather by place**: Environment Canada also observes Vernon (`bc-27`), Penticton (`bc-84`) and Summerland (`bc-54`), but the engine
  has one weather at a time.
- **A name for the whole valley**, now that the map is more than Kelowna.
- **Satellites.** CelesTrak could not be reached from Render in December 2026.
- **The globe.** Ask for the listing on [Living World](https://github.com/RealMithrandir/living-world/issues/new?template=city.yml).
