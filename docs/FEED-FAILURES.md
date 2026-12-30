# What happens when a data feed fails

Queue item Q020, backlog MAP-055. Written 29 December 2026.

**In short.** The design holds up. Each feed runs by itself, waits longer after each failure, keeps its last good result, and drops it
when it is too old. One broken feed does not touch the others. The review found faults at the edges, and those in the server and the
feeds are put right, each with a test that failed first. What the page itself should do better is listed under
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
given. Real answers of nine sources were saved once, on 29 December 2026, and shortened. No provider is asked in any test.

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
| Earthquakes (`E/science/earth.ts`) | 5 min | 20 s | 20 min | 14 days near, 3 days far (`:22`) | the ones known, with their dates |
| Wildlife, iNaturalist (`E/science/wildlife.ts:13`) | 15 min | 40 s for each of two | 60 min | 50 h from the sighting (`:24`) | the ones known, with their dates |
| Boats, Open Waters (`E/sea/ais.ts:81`) | 20 s | 20 s | 80 s | 12 min moving, 60 min lying still, from the position (`E/sea/_ais.ts:72`) | no boats |

Three more are there but asleep, because each needs a key: birds (eBird), and boats from AISHub and from aisstream. The last one keeps a
line open; after 5 minutes of silence it hangs up and connects again. All three were tried with a made-up key and made-up answers.

**Two values have no end, on purpose.** The snow on the hills (`snow`): without it the mountains would turn green in January because a
table did not arrive. The level the lake is drawn at (`tide`). Both shape the picture. The snow also feeds a figure, which is a fault of the page
(number 2 below).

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

**What did not need changing:** every other feed kept its result through all eight bad answers, said that it had failed, and came back by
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
- The list of large earthquakes far away may fail without a word (`E/science/earth.ts:13`); the near ones count.
- While satellites go on with old orbits the source is called live; only the server's log says that a download failed.
- Boston's own feeds were not reviewed one by one. Some take a missing list for an empty one, as DriveBC's did.

## Next steps

Each is small, and each needs a yes of its own.

1. **Built (Q027).** Page, numbers 1 and 2: the age in the weather line. Files `web/src/ui/app.ts`, `web/src/main.ts`. Shared interface: none by number; it reads `EnvReading`.
2. **Built (Q094 and Q004).** Page, numbers 4 and 5: say which source is down. File `web/src/ui/app.ts`. Belongs with MAP-050, which sets how freshness is shown.
3. **Built (Q102).** Page, numbers 3, 6 and 7. Files `web/src/ui/chips.ts`, `web/src/ui/readings.ts`, `web/src/ui/app.ts`, `web/src/live/radar.ts`.
4. **Built (Q027).** Decide what the map says when the weather warnings have been unreachable for 2 hours. An empty map then looks like "no warnings". Files `K/env/alerts.ts`, `web/src/ui/app.ts`.
5. **Built (Q102).** The model weather of other cities ends 3 hours after the hour it is for, and the `air` rule says nothing of a reading over 3 hours old. Files `server/src/adapters/env/weather.ts`, `cities/kelowna/rules.ts`.
6. **Built.** `docs/ADAPTERS.md` says that `ctx.env` takes an end, and that an end is counted from the reading.
7. Go through Boston's feeds in the same way. Files `cities/boston/adapters/`, `cities/boston/tests/`.

## Trying it yourself

`CITY=kelowna npx vitest run cities/kelowna/tests/feed-failures.test.ts tests/feed-failures.test.ts tests/on-demand.test.ts`. A new feed is added
to the list `CASES` with one good answer; the eight bad ones follow by themselves. The saved answers are in
`cities/kelowna/tests/answers/`.
