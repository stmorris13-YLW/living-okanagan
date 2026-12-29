# Writing a data source adapter

A feed for one place goes in that city's folder. A feed that works anywhere, taking its place from `city.json` and naming none,
goes in the engine and reaches every city.

What a new layer needs on the page, step by step, and how to show that it broke nothing: [ADDING-A-LAYER.md](ADDING-A-LAYER.md).

1. Add a record to a file in `cities/<id>/registry/` (or `registry/` for an engine feed). The type is `SourceRecord` in `shared/model.ts`.
   Say in it what it shows, how that is known and how old it may be: [What a record says for the map](#what-a-record-says-for-the-map).
2. Add `cities/<id>/adapters/<domain>/<name>.ts` (or `server/src/adapters/...`) that default-exports
   `defineAdapter({ id, intervalMs, poll })` or an array of them. It is discovered automatically; no core changes. Files starting
   with `_` are helpers. A city's feed replaces an engine feed of the same name.
3. `npm run probe -- '^your-id$'` runs it once against the real endpoint and prints what it produced.
   Add `--full` for more samples. `npm run typecheck` must stay clean.

See `cities/boston/adapters/transit/mbta-vehicles.ts` for a complete example, `cities/seattle/adapters/water/tide.ts` for the smallest
one, and `server/src/core/adapter.ts` for the contract and shared helpers (`csv`, `ical`, `xmlAll`, `plain`, `redact`, `ts`, `localTime`,
`distM`, `bearing`…). `localTime` and `localDate` use the city's own time zone.

## Rules

- **Never fabricate.** No invented endpoints, positions, times or sample data. If a feed is down, throw.
- `t` is the provider's timestamp, not the fetch time (unless the provider gives none).
- Set `basis` truthfully: observed / recorded / estimated / scheduled / historical / simulated. What each means is in `shared/known.ts`.
  A published crime report is `historical`. A concert listing is `scheduled`.
- IDs are stable across polls: `${sourceId}:${nativeId}`.
- Be a polite client: poll no faster than the data changes or the limits allow. Fetchers do conditional requests for you.
- Use documented or clearly public endpoints, within their terms. No scraping behind logins, no key extraction, no bot-wall
  evasion, no spoofed browser identities. If terms prohibit it, record it as `restricted` and move on.
- Never put any personal details or contact addresses in requests. The shared generic User-Agent is enough.
- Secrets come only from `ctx.secret()`; declare them in `requires`/`optional`. Without `requires` the adapter is dormant.
- Privacy: no personal information; `redact()` any public-written free text, or better, do not publish it.
  Sensitive incidents (crime, fire, EMS) are delayed and generalized to roughly block/neighborhood level; nothing medical.
- Keep `props` small and display-ready: short keys, human-readable values. Plain text only, no HTML.
- Clip to the city's bounds (`inBounds`) unless it is sky/sea context.
- Titles are sentence case, concise, and specific: "Orange Line: delays of about 15 minutes", not "ALERT: DELAY".
- Keep each adapter's live payload bounded (hundreds of items, not tens of thousands). Aggregate or window if necessary.

## What a record says for the map

Six optional fields of a source record answer for a layer: where it comes from, how it is known, how old it is. The page asks for them with
`trustOf` in `web/src/live/trust.ts`. A record without them stays valid. In a city that fills them in, a test of its own can hold them together: see
`cities/kelowna/tests/trust.test.ts`, which fails when something the city draws is named by no record.

| Field | What to write | Example |
|---|---|---|
| `shows` | the layers it feeds, by id: those of `web/src/live/layers.ts`, `outdoors.ts` and `main.ts`, and `o:<id>` for an overlay. Or a part of the ground, by its id in `GROUND` in `shared/known.ts` | `["bus"]`, `["o:sewers"]`, `["land", "trees"]` |
| `basis` | how that is known. By layer, where it differs. A thing that carries its own `basis` keeps it | `"observed"`, `{"weatherstations": "observed", "wind": "estimated"}` |
| `asOf` | for what is written down: the time it describes, as a year, a month, a day or two of them. `null` when you looked and nobody says; never the day you fetched it in place of that, unless the source changes all the time and is a copy of that day | `"2021"`, `"1919/2026"`, `null` |
| `fresh` | for a feed that always has readings: minutes after which the newest is late, and stopped | `{"late": 90, "stopped": 180}` |
| `asked` | for a feed that may have nothing to say, such as alerts: minutes without an answer after which it has stopped. With `fresh` as well (buses, which do not run at night) it counts while nothing is out | `30` |
| `credit` | the words its terms ask to be shown, as they ask for them. They have to stand in `text.credits` in `city.json`, which is written by hand | `"© OpenStreetMap contributors"` |

**How is it known?** Observed: measured, sent by a vehicle, or reported by an authority or an eyewitness, about now. Recorded: surveyed, mapped or written down, as it
was at the date given. Estimated: worked out from those; a forecast too. Scheduled: announced, not confirmed. Historical: a record of something that
is over. Simulated: made up by a rule. **Whose form is it?** is another question: *representative* is one real thing whose form we drew ourselves. Is there one real
thing it stands for? Yes: representative. No: simulated.

For a sensor of your own that answers with JSON, no adapter is needed: [IOT.md](IOT.md).

## Records that drive the scene

`ctx.env(name, value, t, basis, expires)` publishes one, and withdraws it at `expires` unless a newer one came; count that from the reading, not from the poll: `weather` (the city's), `skies` (`[{ name, lat, lon, text, cloud, wx, rainMmH, snowMmH, visibilityM }]`, the sky over
several places: the nearest to where a visitor looks is used), `tide` (`{ levelMsl }`, how high the water stands), `snow`, and
`radar`: `{ url, bounds: { west, south, east, north }, provider, attribution }`, a transparent picture of rain in degrees (EPSG:4326). With
`frames: [{ t, url }]`, oldest first, it plays as a loop with a slider; `kind`, `units` and `scale: [[from, colour], …]` fill in its key. The
server fetches only the picture addresses this record names, and only when somebody has the layer on.

## Props the renderer understands

| kind | props |
|---|---|
| any | `color` (hex), `status`, `url`, `image` (https still image URL), `layer` (override layer grouping) |
| transit | `route`, `to`, `stop`, `occupancy`, `cars`, `dir` |
| aircraft | `callsign`, `type` (ICAO type code), `typeName`, `category` (ADS-B A1..C3), `onGround`, `vr` (m/s), `squawk`, `from`, `to` |
| vessel | `class`: cargo·container·tanker·tug·passenger·cruise·ferry·fishing·sailing·pleasure·pilot·research·other; `length`, `beam`, `dest`, `status` |
| bikeshare | `bikes`, `ebikes`, `docks`, `capacity` |
| gauge/buoy/sensor | `readings: [{ name, value, unit }]`, the most telling first: it is written beside the instrument on the map |
| | `chip`: other words to write there (`""` for none) |
| | `trace: { name, unit, t0, v }`: the last day, an hour apart, `null` where nothing was measured. Drawn as a line on the card |
| | `usual: [low, high]`: the range that is usual now, in the unit of the first reading. Shown behind the line |
| | `met: { c, mps, deg, h }`: air in °C, wind in m/s, where it comes from and the height it is measured at. Draws the wind and the warmth, and is the weather where a visitor looks |
| venue | `venue` key; events refer to it via `props.venue` |
| camera | `image`; `attribution`; an entity `heading`, which offers “Look the same way” on the card |
| | `views: [{ image, heading, t }]`: several cameras on one pole, shown as one mark with a button for each way it looks |
| roadsegment | `path: [[lat,lon],…]`, `ratio` (current ÷ free-flow), `mph` |
| event with extent | `path` or `polygon: [[lat,lon],…]` |
