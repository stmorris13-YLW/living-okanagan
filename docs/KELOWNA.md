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
| The city | [`cities/kelowna/`](../cities/kelowna): words and credits in `city.json`, each neighbourhood's views and landmark cards in `places/`, feeds in `adapters/`, map scripts in `bake/` |
| The loading screen | `cities/kelowna/boot.svg` |
| Tours, past wildfires and city pipes | `cities/kelowna/static/city/`, small files that are served beside the map and change with a commit |
| Play parks | what stands in each is kept by hand, with its sources, in `cities/kelowna/play.json`. After a change run `python3 cities/kelowna/bake/play.py`, which measures shade, slope and distances and writes `static/city/play.json`. It needs no new tiles |
| The baked map | one file on the `tiles` branch, 94 MB until its packing was changed and about 83 MB with SilverStar,, named with its checksum in `cities/kelowna/tiles.env`. GitHub takes no file over 100 MB |

`npm run build`, `npm test` and `npm run registry` work on Boston unless `CITY=kelowna` is in front of them.

## The host

- The free plan sleeps after 15 minutes without visitors, and the next one waits up to a minute. The US$7 a month plan
  (`0.5c-512mb`) stays awake.
- It includes 5 GB of traffic a month (as of December 2026). After that Render charges US$0.15 a GB, or suspends the site when
  there is no payment method. A visitor's browser fetches about 9 MB to begin with (4 MB when the map was Kelowna
  alone), and more as they look around.
- `TRUST_PROXY` has to be `cloudflare`. Render sits behind Cloudflare, and with `proxy` the limits count Render's own machines
  instead of visitors.
- `AIRCRAFT_PROVIDER` is `adsb.lol` because adsb.fi is for personal use, not public sites.
- CelesTrak, which publishes the orbits of the satellites, does not answer Render (December 2026). The workflow
  [`satellites`](../.github/workflows/satellites.yml) fetches them on GitHub about every 6 hours and keeps them on the branch `satellites`, where
  the server reads them (`SATELLITES_URL`). CelesTrak does not answer every one of GitHub's machines either: a run that gets nothing says so in a warning, the next one
  is 2 hours later, and it fails, with a mail from GitHub, only once the copy is over 2 days old. GitHub switches such workflows off when a public repository has been quiet for 60 days. Then the satellites
  go missing after about five days, until it is switched on again under Actions.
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

A release goes in this order, because the build downloads the file that `tiles.env` names and stops if it is not there:

1. Package the map (above).
2. Put the file on the `tiles` branch, beside the older ones.
3. Check that it downloads and that its checksum matches.
4. Commit `tiles.env`.
5. Check that `CITY=kelowna npm run build` works.
6. Ask for the merge to `main`, which puts it live.

With every release the coverage audit is run again, and the words made from it (`measure.py`, `grade.py`, `known.py`: [COVERAGE-AUDIT.md](COVERAGE-AUDIT.md#run-it-again)). Until then `cities/kelowna/tests/coverage.test.ts` fails, since the page would
tell what was true of the map before.

Only the map-release owner does this: see [Map release](WORKTREE-PROTOCOL.md#map-release) for the commands and the reasons. When several branches change the map,
merge them first and bake once.

After changing `bounds`, empty `.geo/kelowna` first: everything in it was cut to the old ones.

Older phones draw no picture over 4,096 pixels. The one of the lake's depth (`shore.bin`) has 25 m to a pixel as long as that
fits, and more on a map over 102 km from north to south: 28 m for this one, which reaches from Penticton to SilverStar. The ground's own grid
(`height.bin`, 3,553 rows) passes the limit at 128 km, and there the map ends.

## Choices worth knowing

- **Snow on the hills** comes from nine of the Province's automated snow weather stations, six of them on the map
  (`adapters/env/mountain.ts`). A tenth, Beaverdell, can be clicked but is left out of the estimates (`alone`): cold air settles
  on its valley floor, and it would chill every slope at its height. Between stations depth is estimated by height alone, so one side of the valley is taken to have
  as much as the other. The numbers are the Province's raw ones: a station that goes wrong shows on the map until it is fixed, or
  until its line in `STATIONS` is taken out.
- **Measured heights** are good where the federal laser survey of 2018 was baked in, and rough elsewhere. Checked on 30 December 2026 at 468 points
  drawn by chance, against the survey's own 1 m model, on the map `ec19c44a2e`. Surveyed and level: 9 of 10 within 0.6 m. Surveyed slopes: within 1.5 m in
  Vernon and 4.4 m in Kelowna, from few points. Elsewhere: level ground within 3.3 m, slopes within 6 m, the worst 11 m off. Peaks come out low, Dilworth
  Mountain by 8 m. What the tool says it is good to stands in `measure` in `city.json` (`right`). When an area gets surveyed ground, add it to `surveyed` there.
- **The five flights** are in `static/city/flights.json`: for each view its middle, how far off, which way and how steep. On the map `ec19c44a2e` the camera
  is never less than 760 m above the ground, far above any building. After changing one, look at the whole flight.
- **Penticton's trees** come from the City of Penticton's own list (`bake/trees.py`, which says what is left out and why). A press on one does not tell its kind yet.
- **City trees** can be pressed on where the City of Kelowna lists them: `bake/treelist.py` joins the trees that are drawn to its inventory, in squares under `static/city/trees/`. Run it again with every map release, with the new map installed: a tree that the map does not draw gets no card.
- **Places to stay** come from `bake/stay.py`. What was decided by hand, such as a place that closed or a wrong name, stands in `stay.json`. The page a visitor reports to, the rule on every card and the name of the second list are `stay` in `city.json`. Look through what came and went before keeping a new run.
- **Farm stands** come from the City's licences by `bake/farms.py`, but only those named in `farms.json`, which somebody read one by one. A farm that asks to be left out goes to `leave` there. The licence does not say when a farm is open, and the card says so.
- **The usual seasons of fruit** are the Province's, for the centre and the north of the valley. They are what is usual: never "now".
- **Farmland** is the outline of the Agricultural Land Reserve (`bake/farmland.py`), a provincial zone and not a First Nations reserve. Nothing of it is drawn on or along a reserve, and the outline is open there. Not for legal use.
- **Photographs** lie in `static/city/photos/`, with their makers and licences in `index.json`. Each was looked at by eye before it was taken. To take one out, delete its line and its file.
- **Orchards bloom** between the days in `blossom` in `city.json`: a look, by the usual weeks of cherry to apple, and no report of this year.
- **When a lake freezes** is an estimate from the cold since 1 October, its height and its size. Rivers and the big lakes stay open.
  Never use it to judge ice.
- **Ski lifts** are where OpenStreetMap has them. Nobody publishes which are running, so the chairs go round by the season and
  hours in `ski` in `city.json`, one entry for Big White and one for SilverStar, and are marked simulated. **Change both every autumn**, with
  SilverStar's change of hours (`then`) and its extra nights (`nights`): as it is, both stop on 4 April 2027.
- **Downtown is drawn up close** (`detail` in `bake.json`), the first neighbourhood to be. The kerbs come from the City's street parking
  map and the heights of about 770 buildings from its survey of outlines. The parked cars, boats, rooftop units, awnings and balconies are
  representative. To do another neighbourhood, add its name from `areas.geojson` to `detail`, look at what comes out, and put its
  views and landmark cards in a file of its own in `places/`, and its models in a module of its own in `bake/` with `def models(Kit, _m)`: `bake/landmarks.py` finds it.
  Nothing goes in `landmarks.py`, `city.json` or another neighbourhood's file, so two that are worked on at once do not clash. `detail` is still one list for all.
- **Heights of buildings elsewhere in Kelowna** come from the same City survey of 2021 (`bake/measured.py`), wherever Overture has none: about 28,500 buildings that had a default
  height before. The survey has one height for an outline, that of its highest part, so for large buildings over 12 m the 2018 laser survey says which part is a tower. Records that give
  a roof's height above the sea are left out. The rest of the valley still has defaults and estimates: see [COVERAGE-AUDIT.md](COVERAGE-AUDIT.md).
- **The ground round Vernon** comes from the federal laser survey of 2018 (`lidar_land` in `bake.json`, read by `bake/terrain.py`), as one piece of 384 square kilometres from Woodsdale and Ellison Landing to Lavington and Kedleston, with the shores of Kalamalka and Wood Lakes (`around`):
  the elevation tiles lay 5 to 8 m too high there. It eases into the tiles' ground over 250 m. Reserves keep the ground they had, with 60 m round them, and so does Goose Lake, half of which lies on one by OpenStreetMap's outlines:
  their communities have not been asked yet. `reserves` there has a point in each reserve beside the piece, and the bake stops if the outlines lack one. To take in more areas, add their names there; one that lies apart gets an entry of its own in the list. A lake's level follows its shore, so look at the docks and add the lake to `docks` if they sink or climb the shore.
- **Likely orchards.** OpenStreetMap has about 590 fields in Kelowna as vineyards without a crop, far more than there are. `orchards.json` lists 215 of them by a point in each: those where a tenth of the ground or more had plants
  over 2.6 m in the laser survey of 2018. The bake draws them as orchards. `bake/orchards.py` makes the list, in under a minute; run it again after a new release of the map's data. The bake stops if a tenth of the points no longer lie in a field.
  The page says that this is estimated, and no card names a field's crop.
- **Kalamalka and Wood Lakes** are one water, joined by the canal at Oyama, and have one level: 391.6 m in `lakes` of `city.json`, the surface that the laser survey of 2018 found on both. The real
  level rises and falls by a metre or two in a year (gauge 08NM143), but the height of that gauge's zero is not published where we looked, so the map does not follow it.
- **The landmarks** that `bake/landmarks.py` gathers are our own models, made from written descriptions and published sizes, not from
  photographs or anyone's drawings. The sculptures are their artists' work: keep the shapes simple and the credits on the cards.
- **UBCO Downtown is still going up.** The map data has it finished at 149 m. It is drawn with 11 floors, our estimate for the start of December
  2026 (the university's page gives no count): change `floors` in `ubco()` as it rises, and take the model out when it is done.
- **Stuart Park's rink** has ice and simulated skaters by `rinks` in `city.json`. **Change `season` every autumn**: as it is, the ice goes on
  28 February 2027.
- **The City's aerial photographs** would show exactly what is on every roof and lawn, but no licence is stated for them, so they
  are not used here, not even to trace. The City would have to agree first. It does offer them for download, the newest from 2023 at 10 cm
  (its "Ortho download App", looked up 23 December 2026), so it is worth asking. Its 3D mesh of the city, from Nearmap, is marked for internal use.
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
- **The weather where you look**: temperature and wind come from the nearest stations (`adapters/env/stations.ts`), the sky from Kelowna's or
  Penticton's airport, whichever is nearer. Vernon's sky is Kelowna's: its own station does not report one. From far out the
  whole valley has Kelowna Airport's, and in the past its temperature and wind.
- **The orchard stations' wind** is measured at 1.5 m, where it is lighter. The numbers shown are as measured. For drawing the wind they are raised to
  10 m by the usual formula for open farmland, and only stations at 10 m are compared in City activity.
- **The lake** follows its gauge at Kelowna (`adapters/env/water.ts`), and stands at 342 m when the gauge is silent. How far
  each lake is out, and what to do: [LAKES-ASSESSMENT.md](LAKES-ASSESSMENT.md).
- **Skaha Lake** has a level of its own, 337.8 m: the surface the laser survey of 2018 found, less what the survey reads too high on Okanagan Lake. It does not follow its gauge, whose zero is not
  published where we looked. South of the box's edge (`sheet` in `city.json`, 43 km south of the centre) everything is counted from it. The ground of Penticton round it comes from the survey, as a second piece
  of `lidar_land`, because the elevation tiles' ground had been lifted to keep it dry beside the higher lake. The river between the lakes falls from one to the other (`rivers` in `bake.json`: a point on a river that has no
  name in the map's data, and the lake it runs to). **The ground of the reserves is not surveyed**, nor the 60 m round it:
  the west bank of the river and part of the lake's west shore lie on Penticton 1 and keep the heights of the elevation tiles. The bake had raised that low ground by up to
  4.2 m to stand clear of the old level, and that alone came off, by the user's decision of 30 December 2026: about 140 ha, 24 ha of it within 400 m of the lake and the rest on the flat by the river. Left as it was, a bank would stand along 3.3 km of the lake.
- **The creek and the watershed of a gauge** come from `bake/gauges.mjs`, run by hand when a gauge is added; **the samples of the lakes' water** from `bake/lakes.py --fresh`, about once a year (2 GB, of which 6 kB are kept).
- **What is usual for water** is the middle half of each month's averages over the last 30 years, for the 19 gauges with at least ten years of
  them, in `adapters/env/_usual.json`. `node cities/kelowna/bake/usual.mjs` makes it again; once every few years is enough.
- **City activity** is written by `rules.ts`. In the cold, a creek that reads more is said to be perhaps icing over, not rising.
- **Buses of three transit systems share route numbers.** Each bus follows the nearest line of its number within 42 m, and the
  systems are far enough apart that this is always its own.
- **Highway cameras** (`adapters/roads/cams.ts`): cameras on one pole are one mark. A picture is fetched only when somebody opens its card. A camera
  that is switched off, marked stale or silent for three hours is left out.
- **Radar** (`adapters/env/radar.ts`) is Environment Canada's, an hour of it. The same echoes are published as snow and as rain: at 1 °C or less
  on the valley floor the snow picture is used, so on a mild day snow on the hills is drawn as rain. Clouds are hidden while it plays.
- **Lightning** is counted on a 2.5 km grid. The square is known, not the spot. None had struck in Canada when this was written,
  so the feed has only ever been seen empty: look at it in the first storm of the summer.
- **Past wildfires**: `CITY=kelowna npx tsx cities/kelowna/bake/burned.mjs` reads the Province's outlines again. **Run it every autumn**, when the
  season is over. The outlines carry numbers, not names: ours are in `NAMES` in that file. Some of the oldest are only circles about a rough place,
  and a few of those reach over a lake, where they are not drawn.
- **Pipes**: `CITY=kelowna npx tsx cities/kelowna/bake/pipes.mjs` reads the city's water mains, sewers and storm drains again. Only the City of
  Kelowna's: there are no water mains in it for Rutland or Black Mountain and few for Glenmore, where other utilities supply the water.
- **The tours** are in `static/city/tours/tours.json`. The figures in the wildfire tour have to match `burned.json`: `npm test` checks. The
  text leaves out the homes that were lost, by choice. The Rail Trail's flies along a line of its own, which `bake/railtrail.py` makes.
- **The four tours for visitors** (`first-look`, `wine-country`, `ale-trail`, `january`) are written from the pages of the visitor offices, which each stop names. Read those
  pages again before each season, and change `read`. They describe routes and pick out no business, copy nothing, and give no hours, prices or directions; those for
  wine and ale ask for a ride without drinking and driving and give the age, 19. `tests/visitors.test.ts` holds them to it. Which tours someone new is offered is `first` in `city.json`.
  `january` names no dated event and says nothing that ends with one winter; `tests/winter.test.ts` holds it and its four places to that.
- **The piece of the Rail Trail that is not open**, 2.6 km south from Beaver Lake Road, was still so in August 2026. When it opens, take it out in
  three places and run both scripts again: `"shut"` in `outdoors.json` (`tools/bake/outdoors.py`), the gap in `bake/railtrail.py`, and what the
  tour and the cards in `places/railtrail.json` say of it.
- **The canal at Oyama** is only a line in Overture Maps. Its banks are in `bake/more.py`, read by eye from the laser survey of 2018, within about 2 m.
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
- **NAV CANADA and the Ministry of Agriculture and Food** mark their stations' readings "all rights reserved", though Environment Canada publishes
  them as open data. They are named on every card, in About and in `/api/sensors`. If either objects, leave its stations out in `stations.ts` (`OWNER`
  has their names).
- **The highway cameras** are used under the Open Government Licence, by the [camera programme's own terms](https://images.drivebc.ca/bchighwaycam/pub/html/www/terms.html)
  and the [data catalogue](https://catalogue.data.gov.bc.ca/dataset/bc-highwaycams). Taking out `cams.ts` takes the cameras off.
- **Some sources are for non-commercial use only.** Check DATA_SOURCES.md before adding advertising or taking money.

## Still to do

- **The other neighbourhoods up close**, one at a time, as downtown is: see `detail` above.
- **Ogopogo's new place.** The City planned to refurbish the statue and move it about 20 m north, beside the Sails. When that is done, move it in
  `bake/downtown.py` and `places/downtown.json`.
- **Weather balloons.** Living Boston shows them from SondeHub, and Kelowna is one of the places that sends them up twice a day. Its feed
  (`cities/boston/adapters/science/earth.ts`) would have to move into the engine. Its host could not be reached when the rest was built.
- **Smoke sensors.** PurpleAir needs a key, and its sensors stand at private homes, so their places would have to be blurred.

- **West Kelowna's own neighbourhood outlines.** Its open data server (gis.westkelownacity.ca) refused every connection in December
  2026. When it answers, use its outlines in `bake/areas.py` and bake again. Its terms, which include an indemnity, have to be
  accepted, and the city credited.
- **Greens, tees and bunkers for the ten courses without them.** The way to get them is to map them in OpenStreetMap, then bake again.
- **Vernon's and Penticton's own data**: street lights and neighbourhood outlines, and Vernon's street trees, if the cities publish them. Until
  then their lights and outlines are estimates, and Vernon has only the trees OpenStreetMap has.
- **A name for the whole valley**, now that the map is more than Kelowna.
- **The globe.** Ask for the listing on [Living World](https://github.com/RealMithrandir/living-world/issues/new?template=city.yml).
