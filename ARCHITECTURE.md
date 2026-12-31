# Architecture

```
 public sources ──► adapters ──► store ──► SSE (1 Hz deltas) ──► browser
                       │           ├──► intelligence rules ──► observations
                       │           └──► SQLite: frames, events, env, health
 OSM · I3S · LiDAR ──► bake ──► 200 MB of compressed tiles ──► browser
```

## Engine and cities

The engine names no place. Everything about one city is in `cities/<id>/`, and `CITY` picks the folder (boston when unset).

```
 shared/ server/ web/ tools/     the engine
 registry/                       source records of the engine's own feeds
 cities/boston/
   city.json                     centre, bounds, time zone, airport, opening view, labels, words
   places/                       views and landmarks of its parts, a file for each (optional; Kelowna has them)
   adapters/  registry/          the city's feeds and their source records
   rules.ts                      what the city notices across its sources
   bake.sh  bake/                its own bake recipe (a city without one is built from worldwide data)
   tiles.env                     the published tiles: file name, checksum, address
   boot.svg  static/  tests/     loading-screen skyline, pictures, and what must stay true of the city
```

`shared/city.ts` reads `city.json`, with what is in `places/`, once: the server from disk, the browser from a copy Vite inlines at build time. The loader
reads the city's feeds first and then the engine's, so a city can replace a worldwide feed with a better local one of the same
name. Starting a city: [docs/NEW_CITY.md](docs/NEW_CITY.md).

## Choices

| Question | Choice | Why |
|---|---|---|
| Renderer | Three.js, WebGL 2, hand-written shaders | The look is the product. MapLibre and deck.gl assume a map; we wanted one lighting model over everything. WebGPU would narrow reach for no visible gain here. |
| City data | Baked binary tiles, not vector tiles | Official building meshes, LiDAR heights and draped roads need offline work. PMTiles would still need a tessellator in the client. |
| Transport | Server-Sent Events | One-way, proxies well, reconnects simply. |
| Server | Plain Node HTTP, `better-sqlite3`, `ws` | Three runtime dependencies besides Three.js and tsx. |
| UI | No framework | About 400 lines of DOM. Every feed string goes through `textContent`. |

## Bake (`tools/bake` and `cities/boston/bake`, Python)

There are two recipes. Any place can be built from worldwide data (`tools/bake/world.sh`: OpenStreetMap, Overture, open elevation
tiles). Boston has its own (`cities/boston/bake.sh`), described here, which adds the City's 3D model and LiDAR.

1. `osm_extract` reads the OSM extract. `i3s_split` decodes Boston's official scene layer, welds, drops bottoms and duplicates.
2. `rasters` and `fill_dtm` mosaic LiDAR height-above-ground (2 m) and ground (10 m), filling gaps with Terrarium.
3. `bake` emits tiles, 18 processes, 5 minutes:
   - `g` ground 1 km: land cut to the true coast and terrain grid, land use, sidewalks, roads, rail; bridges follow LiDAR deck heights
   - `b` buildings, full meshes with names; `m` simplified; `l` 4 km far; `f` 4 km far ground; `t` trees (LiDAR canopy maxima) and street lamps
4. `shore` (distance to land) and `shapes` (rail and bus lines with tunnels and viaducts).
5. `codec` rewrites every section as per-component deltas, zigzag and byte planes before gzip. That cuts the city by more than half,
   losslessly, and decodes in a worker in about 0.2 ms a tile.

Local frame: metres east and south of the city's centre (42.3554 N, 71.0605 W for Boston), y up. `shared/geo.ts` and `tools/bake/geo.py`
both take it from `cities/<id>/city.json`.
Vertices are `SNORM16×4` + `UNORM8×4`, 12 bytes. Normalized formats matter: non-normalized ones are converted on the CPU by D3D and
Metal drivers and cost a factor of ten. Normals come from screen-space derivatives.


**Overlays.** A city may also bake lines and dots that are neither buildings nor feeds (an old shoreline, a flood line, power
lines): `o/meta.json` and one `o/<id>.json` each. Every one becomes a layer, off until switched on, drawn over the city
(`web/src/live/overlays.ts`). Boston's are made by `cities/boston/bake/overlays.py`.

**Wikipedia.** A record may name a Wikidata item (`wk`), and `r/wiki.json` lists the ones the records name. For those and no others
the server fetches an article's opening words and its picture's credit (`/city/wiki/<id>.json`) or the picture (`/city/wiki/<id>.jpg`)
when a card is opened. Boston's list comes from `cities/boston/bake/fetch_wiki.py`.

**Tours.** A city may bake a list of guided tours, `tours/tours.json`: stops with a place, text, and the addresses of a recording
and a picture, which the server relays (`/city/tours/audio/...`, `/city/tours/img/...`). The places panel lists them and a bar at the
foot of the screen runs one (`web/src/live/tours.ts`). Boston's come from `cities/boston/bake/tours.py`, which needs a free National
Park Service key at bake time only. Someone new is offered the first tour, or is asked where to begin (`first` in `city.json`, `web/src/ui/first.ts`).

**Links.** The address bar shows the camera (`#x,z,dist,az,tilt`). The Share button makes a longer address that also has the layers that
differ from the map's own choice, the light, the season or weather preview, and the lasting name of what is open (`idOf` in
`web/src/ui/search.ts`). `web/src/ui/link.ts` writes and reads it, strictly, since anyone can write one; `web/src/ui/share.ts` opens one.
A link's layers stand for the visit and are never saved as the visitor's own (`lendLayers` in `web/src/live/layers.ts`). What moves on, such
as a bus, is not put in a link, and the page says so. Every city opens links; the button shows where `city.json` has `"share": true`.

**Where am I.** With `"locate": true` in `city.json` a button stands by the compass (`web/src/ui/locate.ts`). Only pressing it asks the browser for
the visitor's position; without the key the server's header forbids the page to ask at all (`permissions` in `shared/city.ts`). The position
is held in that one file. It is never stored or put in a request, and what is near is worked out in the page. The camera flies there, though,
so for the rest of the visit no view whose middle is within about a kilometre of where the visitor was shown goes into the address, even one
that was there before, and a shared link has the last view elsewhere, the opening view, or the place that is open. A view saved there is
marked, and told no more on another day. Whoever changes what the address or a link holds goes through `Kept.told`. The pieces of map around it are fetched as for any view, so the server can tell the area looked at,
as it always could. A position older than three minutes goes, and nothing is asked while the page is out of sight.

**Tools on the map.** Each has a switch in `city.json`, and a city without it stays as it was. None sends anything to the server.
- `"measure": {...}`: a distance, an area or the height of the ground (`web/src/ui/measure.ts`). While it is on it takes the presses on the map
  before `main.ts` sees them. The object says where the ground was surveyed and how far off a height may be there and elsewhere. Under a distance stands
  the shape of the ground along it (`web/src/ui/profile.ts`), from the same heights the map is drawn with; the bed of a lake is left blank.
- `"hours": true`: the light by name, such as dawn or golden hour (`web/src/ui/hours.ts`), and a season shown by the sun of its middle. `Clock.now()`
  stays the real time, so what is live is never of the hour previewed; the bar at the foot says so.
- `"flights": true`: flights over the region from `/city/flights.json` (`web/src/live/flights.ts`), fetched when Places is first opened. A flight is a
  list of views with one smooth curve through them. Whatever moves the map ends its hold, and the camera stays where it is.
- `"postcard": true`: a picture of the view to save or hand on (`web/src/ui/postcard.ts`). The page keeps no frame, so `Engine.still()` draws one more
  at the size needed and puts the map back, also when it fails. A view that would tell where the visitor is makes no postcard. The address on it is the city's `home`, or without one that of the page.

**Lists that come late.** What only some visitors look for is fetched when something first needs it: a layer switched on, a word typed in the search, a link. `Late` in
`web/src/live/late.ts` does that, also for parts of the program (`Part`: how courts and playgrounds are drawn), and `Outdoors.later` (`web/src/live/outdoors.ts`) says when for the places to stay (`stay`), the farm stands (a layer `farms`) and others. What the cards of the city's landmarks say is put aside by the build in `/city/landmarks.json` (`setAside` in
`shared/city.ts`) and comes with the first of those cards. Photographs (`"photos": true`) come
with the first card, and what the map knows of an area (`"coverage": true`, `web/src/live/coverage.ts`) with the first area picked under Places. That file is made by a script that compares the
map with other surveys, and has to be made again with every map: a test of the city says so.

`App.tool()` puts a tool's button by the compass, and `App.footed()` lets the page make room for its bar. **Saved views** (`web/src/ui/saved.ts`) are kept
in the browser as `lb.views`: a name, a view, and perhaps the lasting id of a place. The visitor can save the list as a file and add it elsewhere.

**The city in a year.** A city may bake, for each vertex of its building tiles, the year its building was built: `years/meta.json`
and `years/<kind>/<tx>_<ty>.bin` (runs of count and year). The building shader throws away a vertex whose year is later than the
one shown (`uYear`), in the picture and in the shadows alike; a tile without years always shows. The tiles are not changed, and
nothing is fetched until the slider is used. Boston's come from `cities/boston/bake/years.ts`, which works out which building each
connected piece of a tile's mesh belongs to.

**The city to come.** A city may bake the buildings that are approved or rising as one mesh, `future/meta.json` and
`future/mesh.bin`. A switch in the time panel shows them, lit like the rest and marked with floor lines
(`web/src/live/future.ts`). Boston's come from `cities/boston/bake/future.py`.

**The ground in the past.** A city may list maps and air photographs of earlier years in `past/maps.json` (where each covers, its zoom
levels, its tile address, who to credit). Nothing else is copied: the server relays a tile on request (`/city/past/<id>/<z>/<x>/<y>`)
and lets it be cached for a month, and the page lays the tiles in view on the ground (`web/src/live/pastmaps.ts`).
Boston's list is made by `cities/boston/bake/pastmaps.py`.

**Building records.** A city may bake a second, small layer beside its tiles: `r/meta.json` and one `r/<tx>_<ty>.json` per building
tile, giving each building (by its place in the tile) the public record of the lot it stands on. The tiles are not changed, and the
layer has its own version, so it can be rebuilt and deployed alone. The card loads one file on a click (`web/src/live/records.ts`).
Boston's are made by `cities/boston/bake/fetch_records.py` and `records.py`, the last two steps of its bake; either can be run alone.

## Renderer (`web/src/engine`)

- **tiles**: distance-based LOD. Far 4 km tiles stay until near tiles have loaded; a per-tile 16-bit mask discards covered cells
  (integer bit tests, since floating-point powers of two are not exact on every GPU). All far terrain and skyline is fetched in the background after the first
  view, so no flight outruns the ground. Mid and far building tiles carry the real, vertex-clustered form of every tower, so the
  skyline never collapses to boxes. LRU eviction under a byte budget.
- **ground**: one shader for all surfaces. Overlays use painter's order with no depth writes. Lane markings, a hierarchy of street
  light (arterials bright, side streets dim, park paths dark) are procedural.
- **traffic**: simulated cars in the lanes of the baked streets, near the ground only. `engine/lanes.ts` reads the middle lines out of a ground
  tile, `live/roadnet.ts` joins them into lanes, junctions, roundabouts and sets of lights, `live/drivers.ts` drives (it follows, stops at red, at
  stop signs and before crossings, and gives way), and `live/traffic.ts` draws it and keeps the number near the hour's. The signal posts in the tiles
  show the light the drivers obey. A city may bring its signals and stop signs in `static/city/signals.json`; without it the posts in its tiles are used.
  The shapes, moving and parked, are in `engine/vehicles.ts`, one table that the shader looks corners up in. Buses are observed: they keep to
  their lane and the others keep clear of them, but they go where they were reported, whatever a simulated light shows.
- **buildings**: facades, windows and occupancy by hour are procedural; the form is measured. Beyond window range a facade still
  shows its floors as bands, lit floor by floor at night. Named landmarks from the City's model get their known material
  (the gilded State House dome, the Hancock's mirror glass, white steeples, the CITGO sign).
- **water**: drawn after the land, so hidden water costs nothing. The city is rendered a second time, mirrored about the waterline
  at half resolution on alternate frames, and the water reflects it: once as a wave-broken mirror, and again as long columns that
  only true light sources throw toward the viewer. No shader features that depend on `flat` interpolation: Direct3D emulates them
  with geometry shaders.
- **sky**: solar and lunar ephemeris drive light; observed cloud, visibility, precipitation, snow depth, wind and tide bend it.
  City lights come up through sunset.
- **post**: HDR scene → AO → bloom → grade (AgX) at an internal resolution, then a contrast-adaptive sharpening pass resamples to
  the display's full resolution. The canvas always matches the display; a pixel budget per tier decides the internal size.
- **device**: four tiers set reach, density and the pixel budget. The frame loop sheds internal resolution in small steps before
  it ever drops a tier, and climbs back after a calm spell. Software rendering, missing WebGL 2 and repeated context loss get a film.
- The shadow map is fixed in the world and redrawn only when the view, the sun or the loaded city changes.

## Live client (`web/src/live`)

- **fleet**: each fix is projected onto its route; the displayed position chases the latest fix over one reporting interval, so motion is
  smooth and lags by about that much. Aircraft and vessels dead-reckon from reported velocity for at most 25 s.
  Nothing is extrapolated along a route beyond the last report. Underground trains are drawn translucent.
- **world**: glyphs with zoom thresholds and screen-space de-collision; venue light when an event is on.
- **ski, golf**: what the tiles have of them (`ski.json`, `golf.json`), and what goes round on them by the season and the hour. Nobody publishes
  who rides or plays, so chairs, golfers and carts are simulated and marked so. Both draw through `props.ts`: a few boxes, instanced, kept a few pixels wide.
- **Exaggeration:** models grow as you zoom out so they stay legible. Aircraft altitude is compressed above 250 m.

## What a click selects

Where things lie over one another, a click opens the first of these that is there. The order is a list in `web/src/ui/pick.ts`, and `tests/pick.test.ts` holds it and this page together.

1. **A mark** (`mark`): a thing or an event from a feed, or a place such as a winery or a court. The nearest one whose circle, a third larger than drawn, holds the pointer.
2. **A vehicle** (`vehicle`): a bus, train, plane or boat within 18 pixels, the nearest first.
3. **A line of an overlay** (`line`), or a dot of one, within 6 pixels, or 13 for a finger, the nearest first, with its layer on. They are drawn over the city, so they come before what lies under them. Only a layer whose list says what its card is: highways, buses between towns, rail trails, airports, cycling routes and watersheds.
4. **A planned building** (`planned`), if it stands before the one that is there today. Buildings are asked about closer than 5 m a pixel.
5. **A building** (`building`), the first the eye meets. If a place with a card has its name, that card opens.
6. **A tree** (`tree`) of the city's own inventory, if it stands before the building behind it: closer than 0.8 m a pixel, with the Trees layer on. Only a city with `treelist` has them, and a tree that is not on the list opens nothing: its place and kind are the map's estimate.
7. **A written name** (`name`) of a place that has a card, within 5 pixels, or 15 for a finger. So a landmark without a building opens by its name.
8. **A golf course** (`course`), pressed on anywhere inside its outline: the smallest there, closer than 14 m a pixel, with its layer on.
9. **A trail** (`trail`), within 9 pixels, closer than 60 m a pixel, with its layer on.

Nothing there closes the card that is open. On a phone a press beside an open panel puts the panel away, and then opens only a mark or a vehicle. A double click follows a vehicle, or else moves closer.

**Drawn, but not selectable:**

- an overlay, that is a layer whose id begins with `o:`, whose list in `o/meta.json` gives it no `card`. In Kelowna those are the pipes: what may be told of them is an open question for the user (PD-05), so only the Layers panel speaks of them; and the edge of the farmland, whose name in that panel says all there is to say;
- pictures on the land: `radar`, `wind`, `warmth`, `burned`;
- ski `lifts` and `runs`: search opens their cards;
- `traffic`, which is simulated, and `clouds`;
- the lines and areas that belong to an event, such as a closed road: its mark opens it;
- the ground itself, streets, water, lamps, and the outlines of neighbourhoods. Streets and lakes have cards by search.

**One card.** Whatever is opened has its parts in one order, `laid()` in `web/src/ui/place.ts`: what it is, its name, how it is known with its age and source, a picture, what to say, what can be done, the facts, what is near, the small print.
A city turns this on with `cards` in its `city.json`; without it live things, events and buildings keep the cards they had. The line of basis, age and source is made in `web/src/live/thing-trust.ts`: a live thing answers with its own basis and time,
and its source record says when that is late; a place answers with the records of its layers, cut down to the sources its card names. What no record says is "not known".

**Conditions now.** `web/src/live/conditions.ts` chooses the station that speaks for a place and is free of the page; `web/src/ui/conditions.ts` draws the panel. It is made anew every five seconds, and `settle()` in `web/src/ui/settle.ts` carries only the differences into what stands, so that focus, typing and a held press are left alone.

## Server (`server/src`)

- **Adapter** = `{ id, intervalMs, poll | stream }`, discovered from the file system. It gets a context, never the store.
- **Runner** schedules with jitter, backs off exponentially from at most a minute, honours `Retry-After`, uses conditional requests,
  tracks latency and newest observation, and marks quiet sources stale. A failing adapter cannot affect another.
- Sources slower than five minutes keep their last good result in SQLite, so a restart neither blanks the city nor re-polls everyone.
- **Streams**: each delta is deflated once with a full flush and the same bytes go to every viewer, so cost barely grows with the audience.
- **Guard**: per-visitor token buckets (IPv6 by /64), stream caps, a small gate around history and image work, body caches, header and
  request timeouts. History is served in aligned five-minute blocks that a CDN can cache. A watchdog thread restarts a stalled process.
- **Store** holds the normalized entity, event, env and observation maps, a grid spatial index, and coalesced per-field patches.
- **History**: a gzipped frame of every moving thing each 15 s (about 100 MB a day), events, env, observations. Limits in `.env`.
- **Intelligence** (`intel/engine.ts`, with each city's own `rules.ts`): rules run every 20 s and emit short sentences marked *observed*, *correlation* or *inferred*, with
  evidence ids. Baselines are running means kept in SQLite. No LLM is involved.
- **On demand**: departures for one station and camera or radar images are fetched through a shared cache. The image relay serves only
  URLs that live data currently references.

## What is not observed

Cars on streets and the timing of traffic lights (labeled simulated), window lights, street-lamp pools outside Boston, tree species, roof pitch of small houses outside
Boston, and lane counts where OSM has none. These are representative and never presented as data.

## Failure behaviour

Provider down: last good data stays, marked stale, then expires. Server down: the city keeps rendering, the status line says so, and the client reconnects
with backoff to a fresh snapshot. Slow client: dropped and resynchronized. SQLite unavailable: live view continues without history.
