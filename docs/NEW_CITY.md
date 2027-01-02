# Start a city

A city is one folder, `cities/<id>/`. The engine around it draws the place, runs the feeds and serves the page, and it does
not name any city. This guide takes you from coordinates to your own streets with live aircraft, ships and weather in an
afternoon, and then to the local feeds that make it yours.

Boston is the reference: `cities/boston/` uses every part described here. Seattle (`cities/seattle/`) is the small example,
built by following this page: 590,000 buildings, about 350 buses and trains, 50 aircraft and the ships on Puget Sound, from two
JSON files and one 25-line feed. It is an example to read, not a finished city.

## 1. Make the folder

You need Node 22.12 or newer, git, and [uv](https://docs.astral.sh/uv/) for the bake. Everything runs on Linux and macOS. On
Windows, work inside [WSL](https://learn.microsoft.com/windows/wsl/install): the bake and the start script are shell scripts.

[Fork the repository](https://github.com/RealMithrandir/living-boston/fork) on GitHub, so your city has a home of its own, then:

```sh
git clone https://github.com/YOUR-NAME/living-boston && cd living-boston
npm install
npm run new-city -- lisbon "Lisbon" 38.72 -9.14 17
```

The arguments are a folder name, the city's name, the latitude and longitude of its centre, and half the width of the area
in kilometres (14 if left out; up to 60). It writes two files:

- **`city.json`**: the place. Centre, bounds, time zone, the nearest airport with its runway ends, an opening view, and words.
- **`bake.json`**: what to build the map from, with the OpenStreetMap extract for your region already looked up.

You can rename your fork (to `living-lisbon`, say) in its settings. GitHub switches Actions off in a new fork: open its Actions
tab and enable them, and every push is checked the way this repository's are, your city included.

Then check what it guessed:

- **Bounds.** Widen them to take in the harbor, the airport or a neighbouring town. The centre must stay inside.
- **`bake.json` "osm".** The address of an OpenStreetMap extract that covers the place. The command picks the smallest one in
  [Geofabrik](https://download.geofabrik.de/)'s list that holds your centre, and says so if your bounds reach past it, as they can
  near a border. If you widen the bounds, check the extract still contains them.
- **`airport.geoidM`.** The geoid height at the airport, in metres. Left at 0, aircraft are drawn a few tens of metres too high or low.
- **`sea`.** `[south, west, north, east]` of the water you want ships on. Left out, the bounds are used.
- **`lake`.** For a city on a lake well above sea level: `{ "names": ["Okanagan Lake"], "level": 342 }`. The lake is drawn as the
  sea is elsewhere, at that height in metres, the one your elevation tiles give it. Kelowna is the example.
- **`lakes`.** Other lakes whose level you know: `{ "names": ["Wood Lake"], "level": 391.6, "basis": "surveyed", "source": "...", "date": "2018" }`, with
  `basis` one of `gauge`, `surveyed` and `estimated`. Lakes that are joined share an entry. Any other lake lies half a metre under the ground
  at its edge, so where that ground is wrong the lake is too. Beside a lake in this list the banks reach down
  into the water however steep they are, and those over 4 m high are drawn as bare stone. Bake again after changing it, and see that the ground beside it fits.
  **`sheet`** in one entry, `[west, south, east, north]` in metres from the centre, is for a second big lake, lower than the first: within that box the open water,
  the floor of the land, the beaches and the docks are counted from its level, and the lake is drawn with waves and a bed like the first. Let the box end on the land between
  the two. The page and the map have to go live together: the shore is baked for the level. Kelowna's Skaha Lake is the example (`web/src/engine/sheet.ts`, `lake_at` in `tools/bake/geo.py`).
- **`shores`.** The outlines of the lakes in `lake` and `lakes`, by name, coarse: `{ "Wood Lake": [x, n, x, n, ...] }` in metres from the centre. A
  place within 5 km is told its height above that lake, by its name; one further off only its height above the sea. Left out, every height is
  told above `lake`. Every name in `lake` has the level given there; a lake with another belongs in `lakes`. `text.depth` is what the card of a lake says of its depth.
- **`seasons`.** How leaves and grass follow the year. Left out, trees leaf in spring, turn in October and stand bare in winter, on
  a calendar tuned on Boston. `"south"` is the same calendar six months on, for a temperate city south of the equator.
  `"evergreen"` keeps trees in leaf and grass green all year, for a place without a leafless winter.
- **`look`.** `"natural"` draws the ground, trees and buildings in the colours they have from the air: asphalt, concrete, lawn, gravel roofs.
  Left out, the city keeps the engine's paler map colours.
- **`landmarks`.** Places the map's own records say little about: `{ "name": "The Sails", "kind": "Public art, 1978", "at": [-206, -98], "km": 3, "about": "...", "link": ["City", "https://..."] }`,
  `at` being metres east and north of `center`. Each gets a label out to `km` of camera distance and is found by search; the card of a building or a hand-built model of the same name shows `about`.
- **`places/`.** Optional, for a city that several people or sessions detail at once: a folder beside `city.json` with a file for each part of the city,
  `places/<part>.json`: `{ "order": 30, "places": [...], "landmarks": [...] }`, written as in `city.json`, one view or landmark to a line. They are joined to
  what `city.json` has, by `order` and then by name. A landmark's name may be in one file only. Kelowna is the example.
- **`rinks`.** Outdoor ice: `{ "name": "...", "at": [-45, 137], "size": [58, 22.5], "bearing": 7.7, "season": ["2026-12-21", "2027-02-28"], "hours": [6, 23] }`.
  There is ice for the season and simulated skaters in the hours. Change the season every year.
- **`cards`.** `true` gives everything one clicks the one card, with basis, age and source under its name ([ARCHITECTURE.md](../ARCHITECTURE.md#what-a-click-selects)). It needs source records that name their layers in `shows`, or much will say "not known".
- **`measure`, `hours`, `flights`, `postcard`.** Tools on the map: measuring, the light by name, flights over the region, and a postcard of the view
  ([ARCHITECTURE.md](../ARCHITECTURE.md), "Tools on the map"). `flights` needs a `flights.json` in the city's `static/city/`.
- **`photos`, `stay`, `treelist`, `coverage`, `blossom`.** Photographs on the cards of places, places to stay, trees that can be pressed on, words on how much the map knows of an area,
  and the days between which orchards bloom. The first four need files of the city's own, made by scripts like those in `cities/kelowna/bake/` and `cities/kelowna/audit/`. A layer `farms` needs
  a `farms.json`. Check whose data it is and what its licence asks, and leave out what somebody has not agreed to.
- **`conditions`.** Turns the Instruments panel into a summary of present conditions, with two or three places side by side ([IOT.md](IOT.md#present-conditions-and-places-side-by-side)). `watch` lists feeds of what may be going on: `{ "source": "drivebc", "name": "Highways", "none": "Nothing reported", "page": ["DriveBC", "https://www.drivebc.ca/"] }`,
  where `none` is said only while the feed answers and `page` is the official page: an event's own address is shown beside it only if it is https and on the same host. `glance` lists the instruments told of first: `{ "name": "Air, Kelowna Airport", "of": "weather-stations:1123939", "what": "c" }`; `what` is `c` or `wind` for a weather station, `snow` for a snow station, and left out for a first reading. Left out, a city keeps the plain list. Kelowna is the example.
- **`ski`.** For a place with a ski hill: `{ "season": ["2026-12-03", "2027-04-04"], "hours": [9.25, 16], "lifts": { "Lara's Gondola": [7.75, 22] } }`.
  The bake finds the lifts and runs by itself. This says when the chairs go round, since no lift company publishes which are
  running, and they are marked simulated. Left out, they stand still. `"then": ["2027-02-01", [8.5, 15.5]]` gives other hours from a day on, and
  `"nights": { "until": 20.5, "lifts": ["Silver Queen"], "days": [5, 6], "also": ["2026-12-27"] }` the lifts of night skiing, on days of the week (0 is
  Sunday) and dates besides. A place with several hills has a list, each with its middle, `"at": [31600, 53000]` in metres east and north. Kelowna is the example.
- **Golf courses** need no setting. The bake paints their fairways, greens, tees and bunkers, lists them in `golf.json`, and the map gets a
  layer with flags, and golfers in season. What a visitor reads on a course's card comes from `cities/<id>/static/courses.json`:
  `{ "season": ["03-15", "10-31"], "hours": [7, 19], "s": [pages the season was read on], "courses": [{ "n": "Harvest Golf Club", "at": [lat, lon],
  "holes": 18, "par": 72, "yards": 7109, "by": "Graham Cooke", "year": 1994, "t": "a sentence", "u": "its own site", "s": [pages the facts were read on] }] }`.
  All but `n` and `at` may be left out. Each entry goes with the nearest course within 900 m, or stands by itself. `season` in an entry is
  for a course with its own, `closed` for one that has shut, `parts` for a club with several courses, `k` for what is not a course
  ("Driving range"). Without the file every mapped course still has its name and flags. A course with an outline and no fairways can have them
  from `cities/<id>/fairways.geojson`: Kelowna makes its own from satellite pictures in `bake/fairways.py`.
- **`labels.peaks`.** Names of summits: `["Little White Mountain", x, z, height in metres]`, in metres east and south of the centre.
- **`units`.** How numbers and times are written. Left out (`"us"`): °F, mph, feet, knots and a 12-hour clock with the month
  first. `"metric"`: °C, km/h, metres and a 24-hour clock with the day first ("Thursday 10 December, 10:31"). The words stay English.

Every field is described in [`shared/city.ts`](../shared/city.ts), and the server says plainly what is wrong with the file when it starts.

## 2. Bake the map

```sh
echo "CITY=lisbon" >> .env      # or put CITY=lisbon in front of each command
npm run bake
```

This needs [uv](https://docs.astral.sh/uv/), 1 to 2 GB of disk and about 4 GB of memory, and takes 5 to 15 minutes. It builds
buildings, terrain, water, streets, trees and street lamps from OpenStreetMap, Overture Maps and open elevation tiles, into
`web/public/city/`. Where a building's height is not recorded it is estimated from the kind of building, so towers that
OpenStreetMap and Overture have no height for come out too short. Seattle's 35 by 38 km took about ten minutes, most of it
reading the state's OpenStreetMap file.

If you already have another city's tiles there (Boston's, from `tools/get-city.sh`), the bake stops and tells you. Move them, or
set `TILES_DIR` to another folder.

Optional files make the bake better. Add them when you want to, and bake again:

| File | What it adds |
|---|---|
| `bake.json` → `"gtfs": [addresses]` | Transit lines drawn on the map, from each agency's static GTFS zip. Vehicles then follow them. |
| `bake.json` → `"tram_tracks": true` | Streetcar routes traced over the OpenStreetMap tram track, one line per direction, and the track network written to `tracks.json`, so streetcars can follow the rails (see `rails` under transit in `shared/city.ts`). |
| `bake.json` → `"landmarks": [[regex, style, tint]]` | Materials for named buildings. Styles: wood, brick, brownstone, stone, concrete, glass, industrial, civic, structure, modern. |
| `areas.geojson` | Named neighborhoods as polygons with a `name`, and `at` ([lon, lat]) when the name should stand at a point of its own instead of the middle. They label the map and mark where streets are lit and built up. `bake.json` → `"dense"` can limit that to some of them. Without the file, the 2.5 km about the centre is one area named after the city. |
| `bake.json` → `"lit": [names]` | The areas whose streets get lamps spaced along them, when that is not the same list as `"dense"`. |
| `bake.json` → `"called": {"City Centre": "Downtown Vernon"}` | Your names for places the map calls something else, on labels and in search. An empty name, `""`, leaves the place's own label out. |
| `bake.json` → `"osm": "overture"` | Builds the map from Overture Maps alone, downloading only your bounds, when the OpenStreetMap extract is too big or out of reach. Lane counts, lit streets and amenities mapped as points are lost. |
| `bake/forest.py` | What grows in the woods: `FOREST(geo)` gives `(name, kind, polygons)`, a kind being how thick, how tall and which trees (`tools/bake/woods.py`). `HIGH` thins the trees above a height and `PARKS` sets them for parks and golf courses. Without it, every wood is the same mix. Kelowna's reads the Province's ecosystem map. |
| `bake.json` → `"detail": [names]` | Neighbourhoods (from `areas.geojson`) drawn up close: streets from kerb to kerb, crossings, stop bars, signals, parking stalls, parked cars, boats at the docks, benches, lines on courts, parapets, rooftop units, balconies and shopfronts. Where things stand comes from the map; which stalls and berths are full, and what is on a roof, is representative, so say that in `text.form`. Best with `"osm": "overture"`, which brings the crossings, signals, lots and stalls. It adds about 1 MB for a downtown. |
| `bake/buildings.py`, `bake/kerbs.py` | What the city knows of a detailed neighbourhood, for a box (west, south, east, north): `BUILDINGS(geo, box)` gives (outline, height in metres or `None`, use) and `KERBS(geo, box)` gives (a line along the kerb, the share of it full of parked cars). Without them the widths of streets are typical ones. Kelowna's read its open data. |
| `bake.json` → `"docks": [names]` | Smaller lakes, by name, whose docks lie 0.9 m over the water, whatever the shore beside them: a cliff would lift them, a flat beach drown them. For ground that is right to a metre; without it a dock is as high as the land beside it. |
| `static/city/signals.json` | Where traffic signals, stop signs and the crossings by them stand, for the simulated traffic: `signals`, `stops` and `walks`, each `[x, north, x, north, ...]` in whole metres. Without it only the signal posts of detailed neighbourhoods count. Kelowna's comes from `cities/kelowna/bake/signals.py`. |
| `bake.json` → `"rivers": [{"at": [x, n], "to": "Skaha Lake"}]` | Rivers that fall from one big lake to another and have no name in the map's data. `at` is a point on the water, in metres east and north of the middle of the map; `to` is a lake of `lakes` in `city.json`. Their water then follows the survey's level, and the ground beside them is not lifted to the upper lake. |
| `orchards.json` in the city's folder | Fields the map's data calls vineyards and you have reason to draw as orchards: `at`, a list of [lon, lat], each inside its field. The bake stops when more than one in ten matches no field. How Kelowna's were found: `cities/kelowna/bake/orchards.py`. |
| `bake.json` → `"lay": [0.1, [west, south, east, north]]` | Streets cut where the ground folds, so that they lie within that many metres of it, in the box (metres from the middle of the map; leave it out for everywhere) and only in tiles with a hectare of pavement. For a hilly town: it can double the size of a tile. |
| `bake.json` → `"ease": 0.6` | The same with a lighter hand for every other tile: the corners of the streets are put on the ground as it is drawn, and only what still lies deeper under it than that many metres is cut. For hill roads: the ground under them is parted where it has to be. For hill roads: it adds about 6% to the map. |
| `bake.json` → `"podiums": true` | A tower mapped only as a part of a building it does not cover is drawn, standing on the rest of the building. |
| `bake.json` → `"lanes": [[regex, lanes]]` | How many lanes a street has, by its name, where the map does not say. |
| `bake.json` → `"decks": [{"name", "line", "reach", "middle", "half", "heights", "banks"}]` | A bridge whose height somebody has measured: its two ends, how far from that line what is on it lies, how high above the water it is along the way, and the banks its roads climb on. What carries it is a model in `bake/`, as `cities/kelowna/bake/bridge.py` is. Without this a bridge gets a gentle arch, or the level the map gives it (`tools/bake/solids.py`, `Deck`). |
| `bake/landmarks.py` | Landmarks modelled by hand: `MODELS`, each with a name, a place, a radius and `pieces(x, n, ground)`. `solids.py` has the shapes and `paint("#hex")` for plain colours. Toronto's is one file; Kelowna's finds a module for each neighbourhood beside it. |
| `bake/trees.py`, `bake/lamps.py` | The city's own street trees (`TREES(geo)`: longitude, latitude, height, group) and street lights (`LAMPS(geo)`: longitude, latitude, and if known `"davit"` or `"post"`, the kind of pole drawn in a detailed neighbourhood). Leave the areas `lamps.py` covers out of `"lit"`. Kelowna's are short examples. |

**Hills and wild land.** Where nobody has mapped what covers the ground, the bake takes it from satellite land cover, by way of
Overture. Woods are not listed tree by tree: a tile says what grows in each 10 m cell and the page plants it, so a map can take in
whole mountains. Kelowna's 8,007 tiles come to 36 MB. To try a change on part of the map, pass `tools/bake/bake.py` a third argument
with the tiles wanted: `west,south,east,north`, in kilometres from the centre.

A place with an official 3D model or LiDAR can have its own recipe instead, as `cities/<id>/bake.sh`; Boston's is the example.

## 3. Run it

```sh
npm run dev          # http://localhost:5173
```

With nothing but `city.json`, these feeds are already running, because they work anywhere:

| Feed | What you see |
|---|---|
| Aircraft | Planes around the city, with routes, and runway use at your airport |
| Ships | Vessels in your sea area |
| Weather | The sky, cloud, rain and snow follow a weather model for your centre |
| Sky | Sun, Moon, planets, satellites overhead, space station passes |
| Earthquakes | Within 400 km, and large ones anywhere |
| Wildlife | iNaturalist sightings from the last two days |

History is kept in `data/`. It belongs to one city: the server refuses to start on another city's history, and tells you to set `DATA_DIR`.

## 4. Add transit

If an agency publishes GTFS-realtime vehicle positions, it needs no code. Add it to `city.json`:

```json
"transit": [
  { "id": "kcm", "name": "King County Metro",
    "vehicles": "https://s3.amazonaws.com/kcm-alerts-realtime-prod/vehiclepositions.pb",
    "gtfs": "https://metro.kingcounty.gov/GTFS/google_transit.zip" }
]
```

`vehicles` is the positions feed and `gtfs` is the agency's static GTFS zip, used for route names, colours and kinds. The feed is
named `transit-kcm`, and needs a source record of that name (next section). Put the same zip under `"gtfs"` in `bake.json` and
bake again, and trains run on their own lines. [The Mobility Database](https://mobilitydatabase.org/) lists feeds by place.

Check it against the real service before you start the server:

```sh
npm run probe -- '^transit-' 10
```

## 5. Add local feeds

Everything else that makes the place itself is a feed you write: one small file under `cities/<id>/adapters/`, picked up
automatically. [`cities/seattle/adapters/water/tide.ts`](../cities/seattle/adapters/water/tide.ts) is a whole one in 25 lines:
it reads the tide gauge on the waterfront, and the harbor in the scene rises and falls with it.

[ADAPTERS.md](ADAPTERS.md) has the contract and the rules. Three of them matter from the first day:

- **Every feed has a source record** in `cities/<id>/registry/*.json`: who publishes it, under what terms, how often, and what
  you saw when you tested it. `npm test` fails without one, and `npm run registry` writes your `DATA_SOURCES.md` from them.
- **Read the terms.** Record a source you may not use as `restricted` and move on. The default aircraft feed is for personal,
  non-commercial use, and the OpenStreetMap attribution has to stay visible.
- **Privacy is part of the design.** Nothing about a named person. No medical calls. Crime and fire only delayed and
  generalized. A feed that maps people to their homes does not belong in a living city.

**Snow by height.** One depth of snow does for a flat city. Where there are hills, a feed can publish
`ctx.env('snow', { stations: [{ id, name, lat, lon, z, depthM, tempC }], frost: [[z, degreeDays]] })`: the ground, roofs, trees and
roads whiten by their own height, small still lakes freeze by the cold so far, and the header gives the weather at the height being
looked at. [Kelowna's](../cities/kelowna/adapters/env/mountain.ts) reads nine mountain stations.

A feed in your folder with the same name as an engine feed replaces it. Boston does this for the weather, with the station at
its airport in place of the model.

## 6. What the city notices

`cities/<id>/rules.ts` exports `RULES`: small functions that read across sources and say something true, such as a gale
warning that coincides with fallen-tree reports. A city without the file runs fine and notices nothing yet.
[Boston's](../cities/boston/rules.ts) is the example, and its tests are in `cities/boston/tests/`.

**Your own sensors**, optional, are `devices` in `city.json`: a weather station on a roof or a level on a dock, read from any address that answers with JSON.
[IOT.md](IOT.md) shows how. Sensors, gauges and buoys with `readings` appear in the Instruments panel once there are three.

## 7. Words, pictures and tests

- **`city.json` → `places`, `labels`, `text`**: saved views, names on the water, the search hint, credits, and who runs it.
- **`boot.svg`**: the skyline drawn on the loading screen. Without it there is a plain horizon.
- **`static/media/`**: `poster.jpg`, `social.jpg` (1200×630, the link preview) and `preview.mp4`, shown where the 3D scene cannot run.
  `node tools/dev/social.mjs <still.png>` makes `social.jpg` from a screenshot, with your title and description on it.
- **Your own words.** `title` and `description` in `city.json` fill the page title, the search and link preview tags and the top of
  About, so write them for your place. `npm test` fails if two cities here share a description or one names another.
- **Your name and a signup**, both optional, in `city.json`:

  ```json
  "by": { "name": "Your Name", "url": "https://your.site" },
  "home": "https://your-city.example",
  "newsletter": { "action": "https://your.mail.service/subscribe", "label": "My newsletter: what it is about.", "tag": "living-your-city" }
  ```

  `by` shows as "by Your Name" under the title and in About. `newsletter` is a plain form in About and under the last stop of a
  tour: one field named `email`, a hidden `tag` if you give one, posted in a new tab. With `home` set, the form shows only at
  that address, so a copy of your folder published elsewhere does not carry your signup.
- **`text.notice`.** A notice every visitor has to agree to before using the map, on their first visit and whenever it changes, repeated in About: what your city must not be used for.
- **`text.land`.** A land acknowledgement, shown near the top of About. Use the words that the people of the place, or its local governments, publish.
- **The credit.** Every city says "Part of Living World" under its title, linked to the globe at https://world.pja.fyi, and
  About adds "Built on Living Boston". Please keep it: it is how people find the other places. `"credit": false` in `city.json`
  takes it away.
- **`tests/`**: what must stay true of your city. `npm test` runs the engine's tests and yours.

## 8. Put it online

[DEPLOY.md](DEPLOY.md) is the same for every city. Set `CITY` and `COMPOSE_PROJECT_NAME` (for example `living-seattle`) in the
server's `.env`. `tools/pack-city.sh` packs your tiles into one file and pins its checksum in `cities/<id>/tiles.env`; publish the
file (a GitHub release works) and put its address there as `CITY_URL`, so others can fetch your tiles without baking.

Then add your city to [Living World](https://world.pja.fyi): send a pull request or open an issue on
[its list](https://github.com/RealMithrandir/living-world#add-a-city). You can show your own name and link there.

## 9. Layers beside the tiles (optional)

Seven small layers can sit beside a city's tiles. The engine shows whichever exist, and none is required. Boston makes the
first six in the last steps of its bake; copy and adapt its scripts.

| Layer | Files | What the engine does | Boston's script |
|---|---|---|---|
| Building records | `r/meta.json`, `r/<tx>_<ty>.json.gz` | Shows the record on a building's card | `cities/boston/bake/records.py` |
| Overlays | `o/meta.json`, `o/<id>.json.gz` | Adds a layer for each: lines and dots drawn over the city | `cities/boston/bake/overlays.py` |
| Maps of the past | `past/maps.json` | Lists them in the time panel and relays their tiles from their makers | `cities/boston/bake/pastmaps.py` |
| The city to come | `future/meta.json`, `future/mesh.bin.gz` | Shows approved and rising buildings from a switch in the time panel | `cities/boston/bake/future.py` |
| Tours | `tours/tours.json` | Lists them in the places panel; flies stop to stop with text, picture and narration | `cities/boston/bake/tours.py` (needs a free key) |
| Land that has burned | `burned.json` | A layer of past wildfires, with a slider by year and a Play button in the time panel | `cities/kelowna/bake/burned.mjs` (the Province of BC's perimeters) |
| Years | `years/meta.json`, `years/<kind>/<tx>_<ty>.bin.gz` | A slider in the time panel shows the city as it stood in a year | `cities/boston/bake/years.ts` (needs the records) |

An overlay's lines may say what they are. In its file, `list` has the things and `who`, for each line, the numbers of its own; with a `card` in `o/meta.json` a press on one opens a card. `slot` and `dash` draw a layer beside its road and broken,
and `key` in `o/meta.json` makes a key to several that are read together. `keys` is a list of more of them; one without `often` says nothing of how often. All of it may be left out: Boston's have none.

The formats are described at the top of `web/src/live/records.ts`, `overlays.ts`, `pastmaps.ts`, `future.ts`, `burned.ts` and `tours.ts`. Each layer has its own
version, so it can be rebuilt and deployed without touching the tiles; `deploy/push.sh` sends what changed. The letters
`b f g l m t` are taken by the tiles themselves.

**Small files can live with the code instead**, in `cities/<id>/static/city/`, under the same names: `static/city/tours/tours.json` is served as
`/city/tours/tours.json` when the tiles have none. Kelowna keeps its tours, its wildfires and its pipes this way, so they change with a commit
and no new bake.

**A trail with a piece that is not open.** `cities/<id>/outdoors.json` tells `tools/bake/outdoors.py` what the map does not know of courts, trails, docks and
makers. Under `trails`, `"shut": { "<name of the trail>": { "from": [x, n], "to": [x, n] } }` gives the two ends of such a piece, in metres east and north of
the city's centre. The page draws it in short red dashes, and the trail's card says how long it is. Kelowna's Rail Trail is the example.

**A maker of drink the map lacks or has wrong.** Under `makers`, `"add": { "<name>": { "k": "brewery", "at": [x, n], "a": "<address>", "u": "<its own page>", "from": ["<the page that says so>"] } }` puts one in, in place of a
listing of the same name within 1,500 m. `python tools/bake/outdoors.py --makers` makes only the makers anew, from the release the file was made of, as long as Overture still has it or its rows are on your machine. What it computes of courts, trails and docks stays as it is.

**Places from lists of your own.** `cities/<id>/listed.json` gives `outdoors.py` places that the base map lacks or knows less of: campgrounds, libraries, halls and schools, each with its list, the day it was read,
and what was left out and why. `python tools/bake/outdoors.py --listed` puts in only those and leaves the rest of `outdoors.json` as it is. Under `former` stand names of the base map that search should not show any more: a place
that closed, or one whose card writes the name better. Kelowna makes its file with `cities/kelowna/bake/listed.py`.

**A tour can be written by hand.** A stop needs a name `n`, a place `at: [lat, lon]` and its text `t`. It can also set the view (`v: { dist, az, tilt }`),
show what a camera or an instrument says at that moment (`e`, the thing's id), go to a year of wildfires (`y`) and switch layers on while it lasts
(`l`, their ids; overlays are `o:<id>`). `"route": false` leaves out the line between stops. A tour written from other people's pages names them: `from: [[name, address], …]` at each stop, and `read`, the day
they were read, on the tour. The card then says "Recorded", the day, and lists the pages as its sources.

**The first visit.** Without a setting, the first tour in the file is offered to new visitors, once. A city can instead ask where they would like to begin, with `first` in `city.json`:

```json
"first": { "tours": [{ "says": "I’m visiting", "id": "first-look" }, { "says": "I live here", "id": "valley-now" }], "day": true }
```

Each button starts the tour with that `id`, wherever it stands in the file, and "Look around by myself" is always the last. A tour that is not there is not offered. `day` offers the light of
day after dark, as the preview of the Time drawer, and needs `hours`. The question is asked once, after the notice, and never in a visit that a link opened. The map writes its view into the address, so a page saved or sent from the address bar counts as a link too;
only a page loaded again while the question stood asks again.

## Staying up to date

If your fork only adds `cities/<id>/`, it never conflicts with the engine:

```sh
git remote add upstream https://github.com/RealMithrandir/living-boston
git pull upstream main
```

A fix to a worldwide feed, or a new feature in the renderer, reaches your city on that pull. Two things can ask something of you,
and both are announced in the release notes: a new version of `city.json` (the `"v"` field, checked at startup), and a change
to the tile format, which means baking again.

## Sending changes back

Your city stays in your fork. What every city can use is welcome here as a pull request: a fix to the engine, a feed that works
anywhere, a setting in `city.json` that saves the next city an edit. [CONTRIBUTING.md](../CONTRIBUTING.md) has the short list of
what a pull request needs.

If you find you have to edit an engine file to make your city work, that is a gap in the engine. Open an issue, or send the
change, so the next city does not have to. Keeping such edits in small commits of their own, apart from your city's, makes them
easy to send and keeps `git pull upstream main` quiet.

## If you forked before 5 December 2026

Until then Boston was written into the engine, and a fork changed those files in place. They have moved, so a plain
`git pull upstream main` conflicts in every one you touched. It is easier to start from the new layout and carry your city over:

```sh
git remote add upstream https://github.com/RealMithrandir/living-boston
git fetch upstream
git checkout -b city upstream/main            # your old work stays on main
npm run new-city -- lisbon "Lisbon" 38.72 -9.14
```

Then bring over what is yours. `git show main:<path>` prints a file as your fork had it.

| What you changed | Where it goes now |
|---|---|
| `CENTER` and `BOUNDS` in `shared/model.ts`, the same numbers in `tools/bake/geo.py` | `cities/<id>/city.json` |
| Names, opening view, places and labels in `web/index.html` and `web/src/` | `city.json` (`title`, `view`, `places`, `labels`, `text`) |
| A local feed in `server/src/adapters/` | `cities/<id>/adapters/`, in the same subfolder. Imports of `'../../core/…'` become `'../../../../server/src/core/…'` |
| Its record in `registry/` | `cities/<id>/registry/` |
| Rules in `server/src/intel/rules.ts` | `cities/<id>/rules.ts`, exporting `RULES` |
| Your own bake steps in `tools/bake.sh` | `cities/<id>/bake.sh`, or none: the worldwide bake may now do the job |
| `deploy/city.env` | `cities/<id>/tiles.env` |
| Pictures in `web/static/media/` | `cities/<id>/static/media/` |

Three more things changed:

- **Worldwide feeds need no copy.** Aircraft, ships, weather, satellites, earthquakes and wildlife read your `city.json`. If you
  only changed their coordinates, drop your version. Transit that publishes GTFS-realtime is an entry in `city.json` (step 4).
- **The time helpers were renamed.** `bostonTime`, `bostonDate` and `bostonOffsetMs` are `localTime`, `localDate` and `localOffsetMs`,
  and follow the `tz` in `city.json`.
- **Tiles now say which city they are.** Tiles baked before the split do not, and are taken for Boston's, so the server and
  the bake refuse them under another name. Bake again into an empty folder, or mark the ones you have as yours:

  ```sh
  node -e 'const fs=require("fs"),f="web/public/city/meta.json",m=JSON.parse(fs.readFileSync(f));m.city="lisbon";fs.writeFileSync(f,JSON.stringify(m))'
  ```

If you changed the engine itself (the renderer, the server core), this shows those changes since you last pulled:

```sh
git diff $(git merge-base main upstream/main) main -- web/src server/src/core shared
```

Apply the ones you still want, and send the ones every city could use as pull requests.

Check it with `CITY=<id> npm test` and `CITY=<id> npm run dev`, then make this branch your main.

**A server you already run** keeps its folder and its history if you deploy as before with two additions: `CITY=<id>` in `.env`,
and `DIR=/opt/living-boston deploy/push.sh …` (or wherever it is; the script now defaults to `/opt/living-<id>`). Leave
`COMPOSE_PROJECT_NAME` unset there, since a new name starts new containers and an empty history beside the old ones. The script
removes the files that moved.

## What is not generic yet

- **Features of your own.** A city can add feeds, rules, words and pictures, but not its own server routes or panels.
- **Country-wide feeds.** Weather alerts, tide predictions and river gauges are still inside Boston's folder, written for the United States.
- **Seasons of other kinds.** `seasons` in `city.json` gives Boston's calendar, the same six months on, or none. A place with a wet
  and a dry season, or leaves that turn at other dates, has no calendar of its own yet, and the time panel offers the Snow and
  Autumn previews everywhere.
- **English, and Boston's habits.** The interface is in English, temperatures in Fahrenheit, cars on the right.
- **Replayed transit.** Playback draws past vehicles on their lines using Boston's route names.
- **Some of Boston's vocabulary.** The model still has Silver Line and Amtrak as kinds of vehicle, and cards know the Green Line's branches.
