# Instruments: the ones on the map, your own, and the open data

## What is on the map

Anything with `readings` is an instrument: weather stations, water gauges, air monitors, snow stations. Each stands where it
really is, with what it reads written beside it. Press **I** for all of them side by side. In the Okanagan they are public ones, run by
Environment Canada, the Province and their partners; [DATA_SOURCES.md](../cities/kelowna/DATA_SOURCES.md) says whose each is.

They also draw the scene:

- **Wind over the ground** runs between the stations that measure wind. A sensor lower than 10 m is allowed for. It fades with distance, to
  nothing 13 km from the nearest station, and on ground well above it, because nobody measures it there. It is off until you switch it on,
  in Layers.
- **Air temperature on the land** is worked out by height and distance from the stations. It is off until you switch it on, in Layers or
  under **I**.
- **The weather where you look** is that of the nearest station, not one for the whole city.

Between instruments all of this is an estimate and is marked so in Layers.

## Present conditions, and places side by side

A city with `conditions` in its `city.json` has these under **I** in place of the plain list. It asks for nothing new: the figures are those of the feeds the page has already.

- **The valley**: what may be going on, a few instruments at a glance, then every station. Each figure has its basis, age and source, and leads to its instrument. What has stopped, by the limits of its source record, gives no figure anywhere in the panel: it is named, with when it was last read. So it is after hours without a connection too. A sensor that fell silent beside others that speak is told by its own time: a reading may have a `t` (epoch ms) where it is older than its instrument's newest.
- **Places side by side**: a figure comes from the nearest station, if one is near enough. The limits, with the reason for each, are `LIMITS` (and for estimates `SURE`, `STEADY`, `WIND_REACH` and `SNOW_REACH`) in `web/src/live/conditions.ts`, and the panel tells them to the visitor. Where none is near enough, temperature, wind and snow are estimated between stations if these allow it, and look different; the air quality index never is. A wind is estimated only from two stations or more, at about that height, that blow much the same way. No snow is told for open water. Where a feed gives the place of an instrument only roughly, `props.place.rough` says how roughly in metres, and its distance is "about". What search marks as a reserve, is named after one or stands in one is not offered.
- While the map shows another time, the panel gives no figures, only the way back to now.

An instrument that its feed had dropped before the page was opened is known only if `glance` names it. One that measures something else than these has a group under the name of its layer, or "Other instruments".

## Add your own

A sensor of yours, or your town's, needs no code: only an https address that answers with JSON. Two edits in `cities/<id>/`, then restart the
server.

**1. `city.json`**, at the top level:

```json
"devices": [
  {
    "id": "library-roof",
    "name": "Library roof",
    "lat": 49.89, "lon": -119.49,
    "url": "https://example.org/roof.json",
    "time": "observed",
    "every": 10,
    "by": "The library",
    "windHeightM": 14,
    "readings": [
      { "name": "Air", "path": "outside.temp", "unit": "°C", "as": "air" },
      { "name": "Wind", "path": "outside.wind", "unit": "km/h", "as": "wind" },
      { "name": "Wind from", "path": "outside.dir", "unit": "°", "as": "windFrom" }
    ]
  }
]
```

| | |
|---|---|
| `path`, `time` | Where in the answer the number, or the time it was measured, is. `feeds.0.field1` is `field1` of the first of `feeds` |
| `every` | Minutes between readings, 1 to 1440. 5 when left out |
| `times`, `plus` | For a raw number: it is multiplied by `times`, then `plus` is added |
| `as` | Lets the map use it: `air` (`°C` or `°F`), `wind` (`m/s`, `km/h`, `mph` or `kn`) and `windFrom` (degrees the wind comes from) |
| `windHeightM` | How high above the ground the wind is measured. 10 when left out |
| `by` | Who runs it, for its card |
| `key` | The name of a secret in `.env`, sent as `Authorization: Bearer …`. Never the secret itself |

**2. `registry/sources.json`**, a record that says what they are, as every source has:

```json
{
  "id": "devices", "name": "Our own instruments", "provider": "Who runs them", "category": "weather",
  "docs": "https://example.org", "endpoint": "https://example.org/roof.json", "auth": "none", "pricing": "free",
  "dataType": "JSON", "coverage": "1 weather station", "rateLimit": "ours", "updateFrequency": "every 10 min", "observedLatency": null,
  "license": "ours to share", "class": "near-real-time", "status": "integrated",
  "tested": { "at": "2026-12-23", "result": "what it answered" },
  "limitations": "Not calibrated.", "adapter": "server/src/adapters/env/devices.ts"
}
```

`CITY=<id> npm run probe -- '^devices$'` asks each once and prints what it made of the answer, or why it made nothing.

### Where the address comes from

- **ThingSpeak**, a public channel: `https://api.thingspeak.com/channels/<number>/feeds/last.json`, with `"time": "created_at"` and
  `"path": "field1"`. Numbers sent as text are read.
- **Home Assistant**: `https://<your address>/api/states/<entity>`, with `"key": "HOME_ASSISTANT_TOKEN"`, `"path": "state"` and `"time": "last_reported"`.
  Leave `time` out if your version does not give that. `last_updated` does not do: it stands still while a value does, and the
  reading would be taken as old. One address gives one entity, so a station of several sensors is easiest as one template sensor with the rest as
  attributes: `attributes.wind_speed`. It has to be reachable from the internet, and that token can do whatever its user can, so give it a user of its own
  without administrator rights.
- **ESPHome, Arduino, LoRaWAN**: the device itself is seldom reachable. Have it write to one of the above, or to any small file on the web.

The server asks the device. Nothing can be sent in to it, so there is no way in to guard. A device that gives no answer is logged once and
leaves the map when its last reading is an hour old, or four times `every` if that is longer.

### Before you put one on a public map

- **Round the position of a home** to two decimals, about 1 km. Everyone sees it.
- **Only what is outside.** A temperature or a door inside a house says when nobody is in it.
- The address is not sent to visitors, but `city.json` is in your repository: if that is public, so is the address. The secret goes in `.env` or the
  host's settings.

## Use the readings in your own things

`/api/sensors` gives every instrument with its newest readings as JSON, with no key, to any web page or program:

```sh
curl --compressed https://living-okanagan.onrender.com/api/sensors
curl --compressed 'https://living-okanagan.onrender.com/api/sensors?source=river-gauges'
curl --compressed 'https://living-okanagan.onrender.com/api/sensors?id=river-gauges:08NM083'    # and its last day, hour by hour
```

In Home Assistant, the level of Okanagan Lake as a sensor:

```yaml
rest:
  - resource: https://living-okanagan.onrender.com/api/sensors?id=river-gauges:08NM083
    scan_interval: 1800
    sensor:
      - name: Okanagan Lake level
        unit_of_measurement: m
        value_template: "{{ value_json.sensors[0].readings[0].value }}"
```

- Readings change every ten minutes at most, so asking more often gives nothing new. On the free host the first answer can take a
  minute.
- `sources` in the answer says whose the data is and on what terms: keep to them and name them. Some of the weather stations'
  readings are marked "all rights reserved" by who runs the station.
- Not for safety: nothing here is checked, and any of it can be late, wrong or missing.
