# What happens when a data feed fails

Queue item Q020, backlog MAP-055. Written 29 December 2026. Boston's own feeds were gone through on 30 December ([Q122](WORK-QUEUE.md#q122)): [every source of Boston](#every-source-of-boston).

**In short.** The design holds up. Each feed runs by itself, waits longer after each failure, keeps its last good result, and drops it
when it is too old. One broken feed does not touch the others. The review found faults at the edges, and those in the server and the
feeds are put right, each with a test that failed first. Boston's feeds had more of them than Kelowna's: 87 of 155 took something for an answer that was
none, or left a thing standing for ever. What the page itself should do better is listed under
[The page](#the-page): nothing in `web/` was changed.

**Decided by the user on 29 December 2026**

- The weather is withdrawn when its reading is three hours old, as built. The airport reports every hour, so that is three reports missed.
- **Built** ([Q027](WORK-QUEUE.md#q027)): when the weather warnings have been out of reach for two hours, or could not be reached at all since the server started, the page
  says "Weather warnings can't be reached", with the time of the last answer and a link to Environment Canada.
- **Built** (Q027): the weather line says how old it is once that is over 90 minutes (number 1 under [The page](#the-page)). Up on the hills it gives no figure for
  snow or warmth once the newest snow station is over 12 hours old (number 2).
- The light at the foot of the page turns amber as soon as one feed that a visible layer needs has stopped, and names it (numbers 4 and 5). Building it needs a yes
  of its own.

**How this was found.** *Tried*: run in a test or on a server of its own, with answers made to fail. *Read*: from the code, at the line
given. Real answers of nine of Kelowna's sources were saved once, on 29 December 2026, and shortened. Boston's good answers are made up, in the form its feeds read
(`cities/boston/tests/_answers.ts`). No provider is asked in any test.

## The rules every feed follows

| What | Rule | Where |
|---|---|---|
| Time allowed | 20 seconds for the whole answer, body included, unless the feed says otherwise. Over 30 MB is refused | `server/src/core/http.ts:23`, `:31` |
| After a failure | It asks again after about 2 minutes, then twice as long each time, up to 15 minutes, or up to the feed's own interval if that is longer (at most 3 hours). A feed quicker than a minute starts at twice its own interval. Up to a fifth is added or taken away at random | `server/src/core/runtime.ts:86` |
| "Come back later" | A source's own waiting time is kept if it is longer, up to one day | `runtime.ts:87` |
| Last good result | Stays on the map until each thing's own end (`expires`). Looked at every 10 seconds | `server/src/core/store.ts:116`, `server/src/main.ts:48` |
| After a restart | Feeds of 5 minutes and slower come back from the database if at most a day old, with their old times; what has ended stays out | `runtime.ts:58`, `:80` |
| What it is called | `stale` after a failure while the last success is recent (the column "called stale after"), then `error`. A feed that goes quiet without failing turns `stale` too | `runtime.ts:84`, `:98` |
| A web page or half an answer in place of data | Not readable, so a failure like any other | `http.ts:46` |

What the visitor sees in every case: the thing stays on the map; its card gives its age and adds "source not responding"
(`web/src/ui/app.ts:151`); Data sources lists the failing ones first, with the reason (`app.ts:397`). When it ends, it goes.

## Every source of Kelowna

`K` is `cities/kelowna/adapters`, `E` is `server/src/adapters`. "Kept" is how long a thing stays after the feed stops. Every feed here was
*tried* with eight bad answers (no connection, silence, an answer that never ends, "busy", a web page, an error sent as a success, nothing at all,
half an answer), except the timetable and the satellites, tried with no connection or "busy" and an empty list, and the sun and moon, which ask nobody.

| Source | Asked every | Time allowed | Called stale after | Kept | Then the visitor sees |
|---|---|---|---|---|---|
| City buses: Kelowna, Vernon, South Okanagan (`E/transit/gtfs-rt.ts:38`) | 15 s | 12 s | 2 min | 90 s (`:63`) | no buses. Positions over 10 minutes old are left out, and if that is all there is and the feed itself is as old, it is a failure, asked again within a minute. A feed with no bus in it is taken for a quiet night, however old its hour, and old positions in a feed written now for parked buses |
| Bus timetable, for names (`gtfs-rt.ts:46`) | 24 h | 60 s | – | yesterday's; tried again in an hour | without one, buses carry their number only |
| Road events, DriveBC (`K/roads/drivebc.ts`) | 3 min | 20 s | 20 min | 30 min from the last answer (`:42`) | no closures or works |
| Highway cameras (`K/roads/cams.ts`) | 5 min | 20 s | 60 min | 3 h from the newest picture (`:31`) | no cameras. Fewer than 100 in the list counts as wrong (`:42`) |
| Wildfires (`K/env/wildfires.ts`) | 15 min | 40 s for each try, up to three when it is refused | 2 h | 6 h from the last answer | no fires. Without the list of perimeters the fires are shown with the last outlines known, and the feed still counts as failing |
| Weather and sky (`K/env/weather.ts`) | 10 min | 20 s | 2.5 h | 3 h from the observation (`:16`) | no figure in the top line, a plain sky |
| Weather stations (`K/env/stations.ts`) | 10 min | 60 s | 2.5 h | 3 h from the reading (`:58`) | no stations; the temperature colours and wind go with them |
| Weather warnings (`K/env/alerts.ts`) | 5 min | 20 s | 30 min | 2 h from the last answer, or the warning's own end if sooner (`:39`) | no warning, which looks the same as "none in force": see step 4 |
| Notices of BC Parks (`K/env/parks.ts`) | 30 min | 20 s | 2 h | 6 h from the last answer | no notices, which looks the same as "none"; the card of a park links to its page |
| Air quality (`K/env/air.ts`) | 15 min | 20 s | 3 h | 4 h from the reading (`:26`) | no index |
| Rivers and lake levels (`K/env/water.ts`) | 10 min | 60 s | 2 h | 8 h from the reading (`:60`) | no gauges. The drawn lake keeps its last level: no figure is shown with it |
| Mountain snow (`K/env/mountain.ts`) | 30 min | 60 s; 20 s for the valley's cold | 5 h | 6 h from the last answer, at most 12 h from the reading (`:53`) | no stations. The snow drawn on the hills stays: see below |
| Rain and snow radar (`K/env/radar.ts`) | 6 min | 20 s | 45 min | 90 min from the picture | no radar. Its key gives the time and the age while it is on |
| Lightning (`radar.ts:63`) | 5 min | 20 s | 45 min | flashes 30 min (`:60`), storm in the sky 60 min | no lightning |
| Aircraft (`E/air/aircraft.ts`) | 5 s; the live site about every 3 min | 8 s, then 25 s for the second provider | 60 s | 60 s, or 200 s from the second (`:93`) | no aircraft. If the first provider fails the second is asked |
| Satellites (`E/science/sky.ts:24`) | orbits every 6 h, places every 30 s | 40 s | 5 min | on the orbits held, up to 5 days old (`:48`); a new list is tried each hour | nothing changes for days, then no satellites |
| Sun, moon, planets (`sky.ts:117`) | 2 min | worked out here, no source | – | – | cannot fail in this way |
| Close asteroids (`sky.ts:169`) | 6 h | 20 s | 24 h | 12 h after the passing (`:177`) | nothing |
| Earthquakes (`E/science/earth.ts`) | 5 min | 20 s | 20 min | 14 days near, 3 days far (`:22`) | the ones known, with their dates. When only the list of large ones far away fails, those known stay, the near ones go on, and the feed counts as failing |
| Wildlife, iNaturalist (`E/science/wildlife.ts:13`) | 15 min | 40 s for each of two | 60 min | 50 h from the sighting (`:24`) | the ones known, with their dates |
| Boats, Open Waters (`E/sea/ais.ts:81`) | 20 s | 20 s | 80 s | 12 min moving, 60 min lying still, from the position (`E/sea/_ais.ts:72`) | no boats |

Three more are there but asleep, because each needs a key: birds (eBird), and boats from AISHub and from aisstream. The last one keeps a
line open; after 5 minutes of silence it hangs up and connects again. All three were tried with a made-up key and made-up answers.

**Two values have no end, on purpose.** The snow on the hills (`snow`): without it the mountains would turn green in January because a
table did not arrive. The level the lake is drawn at (`tide`). Both shape the picture. The snow also feeds a figure, which is a fault of the page
(number 2 below).

## Every source of Boston

`B` is `cities/boston/adapters`. All 155 feeds were *tried* on 30 December 2026 with the same eight bad answers; `cities/boston/tests/feed-failures.test.ts` does it again on every run. Feeds alike stand in one row,
and where a row gives several figures they are in the order of its feeds. "Gives up after" is how long a whole round took when nobody answered at all. The list of venues is our own, and asks nobody. Those that need a key were tried with a made-up one.
Aircraft, satellites and the other feeds of the engine are in Kelowna's table above.

| Source | Asked every | Gives up after | Called stale after | Kept | Then the visitor sees |
|---|---|---|---|---|---|
| Trains, buses and boats: `mbta-vehicles` (`B/transit/mbta-vehicles.ts`) | 5 s | 20 s | 1 min | 5 min from the last answer | no vehicles |
| Service alerts: `mbta-alerts` (`B/transit/mbta-service.ts`) | 1 min | 20 s | 4 min | 10 min from the last answer | no alerts, which looks the same as "none" |
| Stations: `mbta-stations` (`B/transit/mbta-service.ts`) | 3 h | 20 s | 12 h | for good; the list is asked for once a day, and yesterday's goes on | the same stations |
| Slow stretches of track: `transit-slow-zones` (`B/transit/slow-zones.ts`) | 6 h | 20 s | 24 h | 7 days from the day they are for | no slow stretches |
| Amtrak trains: `amtrak` (`B/transit/amtrak.ts`; needs a yes to its terms) | 1 min | 20 s | 4 min | 10 min from the last answer | no trains |
| Bikes to hire: `bluebikes` (`B/transit/bluebikes.ts`) | 1 min | 20 s | 4 min | 15 min from the last answer | no stations |
| Shuttles: `passio-shuttles` (`B/transit/passio-shuttles.ts`) | 15 s | 12 s | 1.5 min | 2 min from the last answer. An empty answer is a failure | no shuttles |
| Ferries, reckoned from the timetable: `harbor-ferry-schedules` (`B/sea/port.ts`) | 30 s | 1 min | 2 min | 2 min; the timetable is asked for once a day, and yesterday's goes on | no ferries |
| Delays at Logan: `faa-nas` (`B/air/faa.ts`) | 1 min | 20 s | 4 min | 15 min from the last answer | no delay, which looks the same as "none" |
| Logan's own broadcast: `faa-atis` (`B/air/faa.ts`) | 2 min | 20 s | 8 min | 3 h from the observation | no runways from it |
| Closed airspace: `faa-tfr` (`B/air/faa.ts`) | 10 min | 20 s | 40 min | 24 h from the last answer | no closed airspace |
| Reports of pilots: `pireps` (`B/air/faa.ts`) | 5 min | 20 s | 20 min | 2 h from the report. An empty answer is how this source says "none" | no reports |
| Usual waits at security: `tsa-waits` (`B/air/tsa-waits.ts`) | 12 h | 20 s | 48 h | a pattern of past weeks: for good | the same pattern |
| Weather and sky: `weather-now` (`B/env/weather.ts`) | 5 min | 20 s | 40 min | 3 h from the observation | no figure in the top line, a plain sky |
| Forecast: `weather-forecast` (`B/env/weather.ts`) | 30 min | 20 s | 2 h | 12 h from the last answer | no forecast |
| What is usual for the day: `climate-normals` (`B/env/weather.ts`) | 1 h | 40 s | 4 h | the day it is for | no comparison |
| Air quality, sun strength: `air-quality` (`B/env/weather.ts`) | 20 min | 20 s | 80 min | 4 h from the reading | no index |
| Rain and snow radar: `radar` (`B/env/weather.ts`) | 4 min | 30 s | 25 min | 45 min from the picture | no radar |
| Lightning: `nowcoast-lightning` (`B/science/lightning.ts`) | 5 min | 20 s | 45 min | flashes 45 min, storm in the sky 60 min | no lightning |
| Weather warnings: `nws-alerts` (`B/env/alerts.ts`) | 1 min | 20 s | 10 min | the warning's own end | no warning, which looks the same as "none in force" |
| Damage by storms: `storm-reports` (`B/env/alerts.ts`) | 10 min | 40 s | 40 min | 24 h from the report | the ones known, with their dates |
| Weather at airports: `asos` (`B/env/sensors.ts`) | 10 min | 20 s | 40 min | 3 h from the reading | no stations |
| Rain gauges read by hand: `cocorahs` (`B/env/sensors.ts`) | 1 h | 40 s | 4 h | 48 h from the reading | no gauges |
| Air sensors: `sensor-community`, `purpleair`, `openaq`, `airnow-sites` (`B/env/sensors.ts`; all but the first need a key) | 5 min, 20 min, 30 min | 30 s, 20 s | 20 min, 80 min, 2 h | 1 h, 1.5 h, 12 h, 6 h from the reading | no sensors |
| Radiation: `epa-radnet` (`B/env/sensors.ts`) | 1 h | 45 s | 4 h | 72 h from the reading | no value |
| Cameras that watch trees: `phenocam` (`B/env/sensors.ts`) | 30 min | 2 min | 2 h | the place of a camera: for good | the same places |
| Tide: `tide-boston` (`B/env/water.ts`) | 6 min | 20 s | 45 min | 2 h from the reading: it moves three metres in six hours | no gauge; the water is drawn at mean sea level |
| Currents and buoys: `harbor-currents`, `ndbc`, `neracoos` (`B/env/water.ts`) | 12 min, 10 min, 30 min | 20 s, 40 s | 48 min, 40 min, 2 h | 3 h, 4 h (the sea off the harbour 3 h), 8 h from the reading | no buoys |
| Rivers: `usgs-water`, `nwps` (`B/env/water.ts`) | 15 min, 20 min | 45 s, 40 s | 1 h, 80 min | 12 h, 6 h from the reading | no gauges |
| Sewer overflows: `mwra-cso` (`B/env/water.ts`) | 30 min | 20 s | 2 h | 5 days from their end | the ones known, with their dates |
| Reservoirs and wells: `mwra-reservoirs`, `groundwater` (`B/env/water.ts`, `B/env/groundwater.ts`) | 24 h, 12 h | 20 s, 1 min | 4 days, 45 days | read by the month or less: for good | the last reading, with its date |
| Electricity, price of petrol: `eia-grid`, `isone-grid`, `eia-gasoline` (`B/env/grid.ts`; `isone-grid` needs a key) | 1 h, 5 min, 12 h | 100 s, 20 s | 4 h, 20 min, 48 h | 72 h, 3 h from the reading; the weekly price for good, with its week | no value; the last price |
| Road works: `boston-work-zones`, `massdot-work-zones` (`B/roads/boston.ts`, `B/roads/traffic.ts`; `massdot-work-zones` needs a key) | 3 h, 5 min | 45 s, 40 s | 12 h, 20 min | 12 h, 1 h from the last answer, or their own end | no works |
| Traffic advisories, alerts of Brookline: `boston-traffic-advisories`, `brookline-alerts` (`B/roads/boston.ts`, `B/roads/cambridge.ts`) | 2 h, 20 min | 20 s | 8 h, 80 min | 8 h, 2 h from the last answer | none |
| City services, snow emergency: `boston-city-status` (`B/roads/boston.ts`) | 15 min | 20 s | 1 h | 1 h from the last answer | no services, no emergency |
| Street sweeping: `boston-street-sweeping`, `cambridge-street-sweeping` (`B/roads/boston.ts`, `B/roads/cambridge.ts`) | 6 h, 12 h | 45 s, 40 s | 24 h, 48 h | the day it is for | none |
| Crashes: `boston-crash-records`, `cambridge-crash-log` (`B/roads/boston.ts`, `B/roads/cambridge.ts`) | 24 h, 12 h | 45 s, 40 s | 96 h, 48 h | 2 days from the last answer | none |
| Counts of a day: `boston-bike-counts`, `cambridge-traffic-counts` (`B/roads/boston.ts`, `B/roads/cambridge.ts`) | 24 h, 3 h | 45 s, 40 s | 96 h, 12 h | for good, with their date | the last count |
| Streets in use, Cambridge: `cambridge-street-permits`, `cambridge-street-events` (`B/roads/cambridge.ts`) | 6 h | 40 s, 80 s | 24 h | 24 h from the last answer | none |
| Chargers: `afdc-ev`, `open-charge-map` (`B/roads/ev.ts`; `open-charge-map` needs a key) | 6 h, 12 h | 1 min | 24 h, 48 h | the place of a charger: for good | the same places |
| Traffic of TomTom and HERE: `tomtom-flow`, `tomtom-incidents`, `here-flow`, `here-incidents` (`B/roads/traffic.ts`; needs a key) | 6 min, 20 min, 30 min | 7 min, 20 s, 40 s | 24 min, 80 min, 2 h | 25 min, 1 h, 1 h, 2 h from the last answer | no traffic |
| Cameras of the harbour: `nps-webcams` (`B/sea/cams.ts`) | 10 min | 3 min | 40 min | 45 min from the last answer | no cameras |
| Flag on the Charles: `charles-river-flag` (`B/sea/port.ts`) | 15 min | 20 s | 1 h | 1 h from the last answer | no flag |
| Ships in port by the week: `portwatch-boston` (`B/sea/port.ts`) | 1 h | 70 s | 4 h | for good, with its week | the last week |
| Notices to sailors, lights that are out, slow zones for whales: `uscg-msi`, `uscg-aton-faults`, `right-whale-slow-zones` (`B/sea/notices.ts`) | 1 h, 6 h | 2 min, 20 s | 4 h, 24 h | 8 h, 36 h, 6 h from the last answer | none, which looks the same as "none in force" |
| Requests to the city: `boston-311`, `cambridge-311`, `somerville-311` (`B/civic/boston-311.ts`) | 3 min, 1 h, 6 h | 20 s, 40 s | 12 min, 4 h, 24 h | 26 h, 60 h from the request; Somerville's count of a day for good, with its date | the ones known, with their dates |
| Permits for a day, food trucks: `boston-special-events`, `boston-one-time-entertainment`, `boston-food-trucks` (`B/civic/licences.ts`) | 6 h, 12 h, 3 h | 45 s | 24 h, 48 h, 12 h | a day after the last day; an hour after the hours | the ones known, with their dates |
| Licences, permits, projects: `boston-new-businesses`, `boston-building-permits`, `boston-article80`, `cambridge-development-log`, `cambridge-building-permits`, `somerville-permits` (`B/civic/licences.ts`, `B/civic/permits.ts`) | 12 h, 6 h | 45 s, 40 s | 48 h, 24 h | for good, with their date | the ones known, with their dates |
| Counts of police and fire brigade: `boston-police-reports`, `boston-fire-incidents`, `cambridge-police-log`, `somerville-police-reports` (`B/civic/public-safety.ts`) | 6 h, 12 h | 45 s, 40 s | 24 h, 48 h | for good, with their week | the last count |
| Warnings to the public, and those of the past: `nws-civil-alerts`, `fema-ipaws-archive` (`B/civic/public-safety.ts`) | 2 min, 6 h | 20 s, 40 s | 8 min, 24 h | their own end; the past ones for good, with their date | no warning, which looks the same as "none in force" |
| Power cuts: `odin-power-outages` (`B/civic/utilities.ts`) | 15 min | 20 s | 1 h | 6 h from the count | no cuts, which looks the same as "none" |
| Notices of the water works: `bwsc-news` (`B/civic/utilities.ts`) | 30 min | 20 s | 2 h | 21 days, urgent ones 2 days | the ones known, with their dates |
| Meetings: `boston-public-notices`, `boston-legistar`, `somerville-legistar`, `arlington-meetings`, `boston-zba` (`B/civic/meetings.ts`) | 1 h, 3 h, 6 h | 20 s, 45 s | 4 h, 12 h, 24 h | 4 h after the start; Arlington's a day | the ones known, with their dates |
| News of the cities: `boston-gov-news`, `somerville-news` (`B/civic/meetings.ts`) | 30 min | 20 s | 2 h | 10 days, urgent ones 3 days | the ones known, with their dates |
| News: `universal-hub`, `wbur-news`, `cambridge-day`, `streetsblog-mass`, `boston-restaurant-talk` (`B/culture/news.ts`) | 20 min, 30 min, 1 h | 20 s | 80 min, 2 h, 4 h | 11 days from the day it was written | the ones known, with their dates |
| Works of art: `cambridge-public-art` (`B/culture/art.ts`) | 12 h | 20 s | 48 h | for good | the same works |
| Calendars: `mit-events`, `northeastern-events`, `bc-events`, `bentley-events`, `harvard-gazette-events`, `tufts-events`, `harvard-square-events`, `arboretum-events`, `aquarium-events`, `longy-events`, `boston-lyric-opera`, `mount-auburn-events`, `paul-revere-house-events`, `downtown-boston-events`, `kendall-square-events`, `sowa-events`, `everett-events`, `bpl-events`, `boston-gov-events`, `greenway-events`, `malden-events`, `brookline-events`, `nps-events` (`B/culture/calendars.ts`; needs a key) | 3 h, 4 h, 6 h, 1 h, 12 h | 40 s, 1 min, 20 s | 12 h, 16 h, 24 h, 4 h, 48 h | 6 h after the end | the ones known, with their dates |
| Tickets: `ticketmaster`, `seatgeek`, `predicthq` (`B/culture/ticketing.ts`; needs a key) | 1 h, 6 h | 20 s | 4 h, 24 h | 6 h after the end | the ones known, with their dates |
| Games of the leagues: `mlb-statsapi`, `nhl-web` (`B/culture/sports-leagues.ts`; needs a yes to its terms) | 30 s | 20 s | 4 h | 12 h after the start | the ones known, with their dates |
| Games of the universities: `sports-bu`, `sports-bc`, `sports-harvard`, `sports-northeastern`, `sports-mit`, `sports-tufts`, `sports-umb` (`B/culture/sports-local.ts`) | 3 h | 40 s | 12 h | 12 h after the start. A calendar without its last line is asked for again, up to four times | the ones known, with their dates |
| Shows: `td-garden-events`, `boch-center-events`, `sinclair-events` (`B/culture/sports-local.ts`) | 3 h, 6 h | 20 s | 12 h, 24 h | 6 h after the end; the Sinclair's 28 h after the start | the ones known, with their dates |
| Tsunami messages: `tsunami` (`B/science/earth.ts`) | 5 min | 20 s | 20 min | 24 h from the message; "none active" 2 h from the last answer | no message, which looks the same as "none" |
| Weather balloons: `radiosondes` (`B/science/earth.ts`) | 2 min | 20 s | 8 min | 3 h from the last position | no balloons |
| Seismographs, internet exchanges: `seismographs`, `peeringdb` (`B/science/earth.ts`, `B/science/network.ts`) | 24 h | 20 s | 96 h | the place of a thing: for good | the same places |
| The internet: `ripe-atlas`, `ioda`, `cloudflare-radar`, `ripestat-bgp` (`B/science/network.ts`; `cloudflare-radar` needs a key) | 10 min, 15 min, 1 h | 20 s, 40 s, 45 s | 40 min, 1 h, 4 h | 2 h; 6 h after the outage; 7 days after it; 24 h, for this source is up to 12 h behind | no value |
| Radio amateurs: `wspr` (`B/science/network.ts`) | 10 min | 20 s | 40 min | 3 h from the last hour heard | no value |
| Edits of OpenStreetMap and Wikipedia: `osm-changesets`, `wikipedia-edits` (`B/science/network.ts`) | 10 min, 1 min | 20 s | 40 min, 1 h | 12 h from the edit | the ones known, with their dates |
| Floats, gliders, warmth of the sea: `argo-floats`, `ocean-gliders`, `mur-sst` (`B/science/ocean.ts`) | 6 h, 2 h | 1 min | 24 h, 8 h | 15 days, 4 days, 7 days from the reading | none |
| Northern lights: `space-weather` (`B/science/sky.ts`) | 10 min | 20 s | 40 min | 9 h from the reading | no value |
| Rocket launches: `launch-library` (`B/science/sky.ts`) | 2 h | 40 s | 8 h | 3 h after the launch | the ones known, with their dates |
| Whales heard, plants in leaf: `robots4whales`, `usa-npn` (`B/science/wildlife.ts`) | 1 h, 12 h | 40 s, 1 min | 4 h, 48 h | 4 days from the hearing; sightings of plants for good, with their date | the ones known, with their dates |

Unlike the level of Kelowna's lake, Boston's tide has an end: an old one is wrong within the hour, and it is told in words too. The water is then drawn at mean sea level until the gauge answers.

## What is fetched when a visitor asks

| Request | Time allowed | Kept here | On failure |
|---|---|---|---|
| Camera and radar pictures, `/api/img` (`main.ts:263`) | 15 s | 1 min | 502; the card shows no picture. Only addresses named by live data are fetched. *Read*, and the refusal *tried* |
| Old maps (`main.ts:196`), a tour's sound and pictures (`:217`) | 15 s, 30 s | no | 502, not to be kept; only "there is none" is kept |
| Words from Wikipedia (`main.ts:237`) | 15 s for each | 1 day, whole answers only | 502; the card stands without them |

Kelowna uses only the first today; its installed map has no old maps, tours or Wikipedia list. The others matter to Boston. At most 4 run at once and 24
wait. The timetable at a stop (`/api/predictions`) is empty in Kelowna.

## Faults found and put right

Each was shown by a test that failed before the change. `KT` is `cities/kelowna/tests/feed-failures.test.ts`, `ET` is `tests/feed-failures.test.ts`,
`OT` is `tests/on-demand.test.ts`.

| Fault | Now | Test |
|---|---|---|
| The weather, sky, radar and lightning never ended: a day-old temperature would have stood at the top of the page with no age | each ends at the age at which its feed would refuse it; the page is told | KT "takes what it had off the map", "tells every page"; ET "withdraws a value" |
| Cameras never ended | 3 h | KT "takes what it had off the map" |
| Stations, air and water gauges counted their end from the last question, not from the reading, so a reading could stand twice as long; snow stations could stand 18 h or more | counted from the reading | KT the same; "shows no depth of snow" |
| DriveBC: an error sent as a success wiped all road closures, and the feed was called live | a failure, the closures stay | KT "an error in place of the data" |
| Buses: an empty answer, or one that repeats itself for 20 minutes, was called live | a failure, with the reason | KT "nothing at all", "does not call a bus feed live" |
| Snow: when only the temperature table failed, the ice on the lakes vanished | the last cold is kept | KT "keeps the ice" |
| Wildfire of unknown size: "0 hectares" or "NaN hectares" | "Size not given" | KT "says nothing of the size" |
| Wildfires: the Province's map server refuses a good question now and then (HTTP 400; 25 December, 20:04 to 21:11 UTC, and 29 December, 20:12 to 20:42 UTC, by the site's log). One refusal, even of the perimeters alone, lost the whole poll, and the next came 2 to 15 minutes later. Why it refuses is not known: the log had cut the reason off | asked again after 2 and 6 seconds, with the reason in the log each time ("asked again"); fires are shown without the perimeters | `cities/kelowna/tests/wildfires.test.ts` |
| An error page was cut after 160 characters, which for a map server is all XML heading | the health of a feed and the log have the reason, without markup (`server/src/core/adapter.ts`). This holds for every city | the same, "leaves out the markup" |
| With every source silent, a page opened 18 minutes after the server's last news set its clock 18 minutes slow, and so showed every age 18 minutes too young. Seen on the page with all feeds off | the time is never more than 5 seconds old (`server/src/core/stream.ts:20`) | ET "gives the time of the moment" |
| City activity said "10s" beside a lake level read almost 4 hours before. Seen on the page with the gauges broken | a remark that rests on instruments alone dates from their newest reading (`server/src/intel/engine.ts`). This holds for every city | ET "does not say just now" |
| Aircraft: an error sent as a success emptied the sky and kept the second provider from being asked; old positions hung in the air | a failure, then the second provider | ET "aircraft" |
| Satellites: one failed download threw away orbits that were good for days; an empty list was kept 6 hours | kept; not kept | ET "satellites" |
| Asteroids: an error sent as a success wiped the list | a failure | ET "jpl-close-approaches" |
| Earthquake without a magnitude yet: "Magnitude 0.0" | left out until it has one | ET "gives no magnitude" |
| "Come back in a month" made the server ask again at once, without a pause | a day at most | ET "waits as long as a source asks" |
| A broken answer could be confirmed as unchanged and so stay broken | asked for afresh | ET "does not ask only if it changed" |
| A line that stays open (aisstream) went on being shown as failing after it had recovered | told at once | ET "says that a stream is live again" |
| Old maps, tours, Wikipedia: "busy" was remembered as "there is none" for hours, half an article for a day | a failure, not kept | OT |
| Large earthquakes far away: when their list failed, those known vanished and nobody was told | they stay until their own end, the feed counts as failing, the near ones go on, asked for every quarter of an hour in place of every 5 minutes while that lasts. This holds for every city | ET "keeps the large earthquakes" |
| Logan's runway in use, worked out from the aircraft, never ended | 45 minutes after the last landing or start | BT "says no longer which runway" |

### Boston's

`BT` is `cities/boston/tests/feed-failures.test.ts`. "The eight answers" are its tests "keeps what it had on …", "its end" is "takes what it had off the map".

| Fault | Where | Now | Test |
|---|---|---|---|
| A web page, an error, nothing or half a list was taken for "no news": the list was wiped, and the feed called live | news (5), notices and news of the cities (5), calendars (5), shows (3), OpenStreetMap, TomTom's roads | a failure, the list stays. One reader for all of them, `feedItems` in `server/src/core/adapter.ts` | BT the eight answers |
| The same with the tables of the sea | buoys, floats, gliders | a failure | BT the same |
| An error sent as a success wiped the list | weather warnings, storm damage, road advisories, traffic (3), tickets (3), calendars (12), leagues (2), notices to sailors, Amtrak, balloons, launches, rain gauges, buoys of NERACOOS, outages of the internet (2) | a failure, the list stays: `listOf` in the same file | BT the same |
| Power cuts: an error wiped them before it was reported | `civic/utilities.ts` | they stay, 6 h at most | BT the same |
| Half an answer read as "no delays", "no overflow", "no message", "no alerts" | delays at Logan, sewer overflows, tsunami, Brookline | a failure | BT the same |
| Shuttles: an empty answer was "no shuttle on the road" | `transit/passio-shuttles.ts` | a failure | BT "nothing at all" |
| Values and instruments without an end: weather, forecast, air, radar, tide, currents, buoys, rivers, sensors, grid, radiation, Logan, northern lights, storm in the sky, the internet, slow stretches, floats and gliders | 37 feeds | each has an end, counted from the reading where it has a time | BT its end |
| Notices to sailors: when one kind failed, its notices went | `sea/notices.ts` | each kind stands by itself, and the feed counts as failing | BT "keeps the notices of one kind" |
| A snow emergency ended because the list of emergencies was an error | `roads/boston.ts` | it stays, the feed counts as failing | BT "does not end a snow emergency" |
| Buoys: with one of the two tables gone the feed was called live; without the names it kept for a week that there are none | `env/water.ts` | the other table is read and the feed counts as failing; names are kept only when there are some | BT "does not call the buoys live", "does not remember for a week" |
| Air without an index was called "Hazardous", or "Good" | `env/weather.ts` | no word for it | BT "has no word for the air" |
| A trace of rain ("T") was left out of the mean, so the mean came out too high | `env/sensors.ts`, `env/weather.ts` | counted as none | BT "takes a trace of rain" |
| "NaN changes", "Lasted 0 minutes so far", a usual time that was not given | OpenStreetMap, IODA, slow stretches | left out | BT "leaves out a count", "tells of an outage" |

**What did not need changing:** every other feed, in both cities, kept its result through all eight bad answers, said that it had failed, and came back by
itself.

## The page

Written before anything was changed in the page. Numbers 1 and 2, and what is said of the weather warnings, are built since (Q027), number 4 by Q094, number 5 by the line under each layer (Q004), and numbers 3, 6 and 7 by Q102. Seen on 29 December 2026 at 960 by 600, in the evening:

- **All feeds off.** The map, its places and the tour's offer work. "Nothing notable right now", "0 sources live", no weather line. The clock was 18 minutes slow (put right, see above).
- **Gauges and weather broken**, on a server of its own whose clock was set to 21:59, with other feeds answering. Many more were cut off there too, as nothing was asked of a provider: 5 live, 16 failing.
  The lake's card said "4 h ago" and "source not responding". The top line said "2° · Mostly Cloudy", from 19:00, without a word about it. At 22:00 it went, on the open page, as it should. The gauge stayed.
- These looks were made before the last two fixes (the clock and the remark). Those are shown by tests, and the clock by asking the server.

| | What is seen | File | Proposed |
|---|---|---|---|
| 1 | The weather line at the top gives a temperature without its age. It can be up to 3 hours old | `web/src/ui/app.ts:64` | add "2 h ago" once the reading is over 90 minutes old, from the time the value carries |
| 2 | Up on the hills the line says "About −5° and about 40 cm of snow at 1,800 m". This comes from the value without an end, so it can be days old | `web/src/main.ts:163`, `app.ts:64` | leave the figure out when the newest snow station is over 12 h old (each station in `snow` carries `at`) |
| 3 | The small figures on the map and the rows of the instruments panel give no age; the card does | `web/src/ui/chips.ts`, `web/src/ui/readings.ts` | fade a figure whose reading is over 2 hours old, and say the age in the row |
| 4 | The dot at the foot turns only when more than a quarter of the sources fail, and does not say which. With no source at all it is green beside "0 sources live" | `app.ts:79` | name them: "road events not responding", when one that is on shows nothing |
| 5 | A layer with nothing in it looks the same whether nothing is there or the source is down. For warnings, closures and fires that matters most | `app.ts` (`renderLayers`) | "source not responding" at the layer |
| 6 | Data sources reckons "14 min" ago by the visitor's own clock, everything else by the server's. A wrong clock at home gives wrong ages there | `app.ts:398` | use `this.clock` or `live.now()` as the cards do |
| 7 | A radar picture that fails to load is tried again only when the feed speaks next, up to 6 minutes later | `web/src/live/radar.ts:38` | try once more after 20 seconds |

"No failure leaves an old figure without its age" is met by the server and by the page since Q102 (30 December 2026). A figure on the map whose reading is over 2 hours old is faint and says "3 h ago"; the rows of Conditions now and of the instruments panel say it too. Where one reading of an instrument has a time of its own, that one counts.

## Left as it is

- One malformed entry can make a whole list a failure (a camera without a caption, for one). The last good list stays, so it is safe, only strict.
- While satellites go on with old orbits the source is called live; only the server's log says that a download failed.
- Boston: weather, air quality and the aurora go on without a word when one of the sources behind them fails and another answers. What is shown says which it came from.
- Boston: the cameras of the harbour are asked one after another, so a poll can last three minutes when none answers. A camera that alone does not answer goes at once; the feed fails only when none answers.
- Boston: the MBTA's stations and the ferries' timetable are asked for once a day. When that fails, yesterday's go on, and only the server's log says so. A feed that never had one says that it failed.
- Boston: an answer cut off in its last lines can pass for a whole one in feeds that are plain tables without a last line: buoys, radiation, reservoirs, instruments that do not move, floats, gliders, sea temperature, whale buoys. Then the last rows are missing until the next poll.

## Next steps

Each is small, and each needs a yes of its own.

1. **Built (Q027).** Page, numbers 1 and 2: the age in the weather line. Files `web/src/ui/app.ts`, `web/src/main.ts`. Shared interface: none by number; it reads `EnvReading`.
2. **Built (Q094 and Q004).** Page, numbers 4 and 5: say which source is down. File `web/src/ui/app.ts`. Belongs with MAP-050, which sets how freshness is shown.
3. **Built (Q102).** Page, numbers 3, 6 and 7. Files `web/src/ui/chips.ts`, `web/src/ui/readings.ts`, `web/src/ui/app.ts`, `web/src/live/radar.ts`.
4. **Built (Q027).** Decide what the map says when the weather warnings have been unreachable for 2 hours. An empty map then looks like "no warnings". Files `K/env/alerts.ts`, `web/src/ui/app.ts`.
5. **Built (Q102).** The model weather of other cities ends 3 hours after the hour it is for, and the `air` rule says nothing of a reading over 3 hours old. Files `server/src/adapters/env/weather.ts`, `cities/kelowna/rules.ts`.
6. **Built.** `docs/ADAPTERS.md` says that `ctx.env` takes an end, and that an end is counted from the reading.
7. **Built ([Q122](WORK-QUEUE.md#q122)).** Go through Boston's feeds in the same way. Files `cities/boston/adapters/`, `cities/boston/tests/feed-failures.test.ts`.

## Trying it yourself

`CITY=kelowna npx vitest run cities/kelowna/tests/feed-failures.test.ts tests/feed-failures.test.ts tests/on-demand.test.ts`. A new feed is added
to the list `CASES` with one good answer; the eight bad ones follow by themselves. The saved answers are in
`cities/kelowna/tests/answers/`.

For Boston: `npx vitest run cities/boston/tests/feed-failures.test.ts`. Its list `CASES` is in `cities/boston/tests/_answers.ts`, and a test there fails when a feed of the
city has no case.
