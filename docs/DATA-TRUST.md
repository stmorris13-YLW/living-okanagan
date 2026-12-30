# Where it comes from, how old it is, how it is known

An assessment for Q002 in the [work queue](WORK-QUEUE.md#q002): [MAP-049](PRODUCT-BACKLOG.md#map-049--unified-data-provenance-framework) (source), [MAP-050](PRODUCT-BACKLOG.md#map-050--data-freshness-and-health-indicators) (age) and
[MAP-051](PRODUCT-BACKLOG.md#map-051--observed-versus-estimated-visual-language) (how it is known). Made on 29 December 2026 on main at `d8f419b`. It changes nothing on the map: every step below needs a yes of its own.

How each statement is known: **looked at** means seen on the live site on 29 December 2026, from 02:15 UTC, in one sitting; **code** names a file; **published** is a source's own word; **proposed** is a judgement made here.

## In short

- **The page has 65 layers. 41 of them have something in the Okanagan; the other 24 belong to other cities.** Of the 41, the Layers list says how 6 are known, gives the years of one, and names a source for none (looked at).
- **Live things are in good order.** Every card of a bus, plane, gauge, camera or event says how it is known, how old it is and who says so.
- **What is baked is not.** No card or layer says that the land cover is from 2020, the laser survey from 2018 or the City's building heights from 2021. Mountains, ski runs and lifts have cards that name no source at all.
- **The words clash.** "Representative" means two things, and boats are "simulated" on their card and "representative" in About. There is no word at all for the largest part of the map: what somebody surveyed or wrote down.
- **"Live" means "it answered", not "it is recent".** A feed that answers with old readings counts as well. The status light turns amber only when 6 of the 21 feeds have failed.
- **The registry is the right place for all of it.** It needs five optional fields, about ten records for things the map uses and the registry does not have, and one test.
- **Four small steps, which change next to nothing on the page, would be enough for Q004 and Q005 to begin** ([steps 1 to 4](#the-steps)). Two credits needed mending and are mended: see [credits](#credits).

## The vocabularies in use

The backlog counts three. There are five, if the registry's own and the free notes are counted.

| | Where | Its words | About | Shown |
|---|---|---|---|---|
| 1 | `Basis` in [model.ts](../shared/model.ts) | observed, estimated, scheduled, historical, simulated | one live thing, event or reading | on every live card, and the list "How it knows" in About |
| 2 | `shape` in [place.ts](../web/src/ui/place.ts) | representative, partly | the form drawn for a place | beside its kind: "Public art, 1978 · representative shape" |
| 3 | `certainty` in [model.ts](../shared/model.ts) | observed, correlation, inferred | a sentence in "City activity" | on its card, and in the list as "Inferred" |
| 4 | `class` of a source in [model.ts](../shared/model.ts) | live, near-real-time, scheduled, historical, static, simulated | how often a source changes | only in the list of sources |
| 5 | `note` of a layer in [layers.ts](../web/src/live/layers.ts) | simulated, estimate, historical, "golfers simulated", "558 km", "1919 to 2026" | anything | in amber beside the layer's name |

Where they collide:

1. **"Representative" has two meanings.** In `model.ts` *simulated* is explained as "representative only, no individual counterpart in reality". In `place.ts` *representative* is the opposite: one real thing, such as The Sails, whose form
   we drew ourselves.
2. **One thing, two words.** Boats: "simulated" on the layer and on a marina's card, "representative" in About. Street lamps set out along a street: "simulated" in the About list, "an estimate" in the paragraph under it.
3. **No word for what is recorded.** A water main, a trail, a street tree: not observed now, not over, not estimated. The five words of `Basis` have no place for them, so their cards say nothing.
4. **"Scheduled, not confirmed" for the moon.** The card of the last quarter moon says so (looked at). It is worked out, and quite certain.
5. **A calculated value called observed.** The feed for the sky says in its own comment that cloud cover is an estimate made from the station's words, and sends it as observed ([weather.ts](../cities/kelowna/adapters/env/weather.ts)). Nothing on
   the page shows that word today.
6. **One card, several answers.** The air quality card is stamped "Observed" and has a row "Highest forecast in 24 hours".
7. **A mark read out of prose.** Of 189 landmarks, 23 count as representative and 60 as partly so. Only 9 say it in a field; for the rest the page searches the text for the word. A test holds it, but a better sentence can still lose the mark.

## The one proposed

**Two questions, kept apart.** The first always has an answer. The second is asked only where something has a form of its own.

**How is it known?** One of six words:

| Sign | Word | Meaning for a visitor | Examples here |
|---|---|---|---|
| ● full circle | **Observed** | measured by an instrument, sent by a vehicle, or reported by an authority or an eyewitness, about now | a bus, a gauge, a camera, a closure, a wildfire |
| ■ full square | **Recorded** (new) | surveyed, mapped or written down, as it was at the date given | streets, pipes, trails, lifts, listed street trees |
| ◐ half circle | **Estimated** | worked out from what was observed or recorded; also a forecast | wind between stations, most building heights, a forest's trees, satellites, the moon |
| ○ open circle | **Scheduled** | announced or in a timetable; nobody has confirmed it | a departure, a concert |
| □ open square | **Historical** | a record of something that is over | the fires since 1919, last week's earthquakes |
| ◌ dotted circle | **Simulated** | made up by a rule; there is no such single thing in reality | street cars, boats, golfers, skaters, the chairs on a lift |

**Whose form is it?** Nothing is said where the form was measured or mapped. Otherwise:

| Sign | Word | Meaning | Examples |
|---|---|---|---|
| △ triangle | **Representative**, or partly | a real thing in its real place, whose form is our own reading | The Sails, the PENTICTON sign, balconies on a real building |

The rule between the two hard cases, in one line: **is there one real thing it stands for? Yes: representative. No: simulated.** So the parked cars and boats that About calls representative become simulated, and nothing on the map changes.

Circles are about now, squares are about a written record, and full signs are surer than open ones. The sign never stands without its word, except in a list whose key is in view, so colour is never needed.

How the old words go over:

| Today | Becomes | Work |
|---|---|---|
| `Basis`, five words | the same, and `recorded` | one word more in the type; nothing stored has to change |
| `shape` in `place.ts` | the second question, as WS-GOLF wrote it | kept; the marks found in prose get a field |
| `certainty` | kept in the code, since it is about an argument and not about a thing. Observed shows as Observed. Correlation and inferred show as Estimated, each with the sentence it has today | wording and sign only |
| `class` of a source | kept, and never shown as an answer to "how is it known" | none |
| `note` of a layer | free again for lengths and counts | the notes that are a basis move to a field |

## Three ages, not one

Today "14s ago" can mean three things. They need three names:

- **Read**: when the instrument measured or the authority reported. This is the age to show for observed things.
- **Asked**: when the source last answered. For a source that may have nothing to say (alerts, wildfires, lightning, closures) this is the only honest age: "nothing reported, asked 3 min ago". A notice of road work in force shows
  "Observed · 10 d ago" today, which reads as if it were stale (looked at).
- **Describes**: the year or date a record stands for: 2021, 1919 to 2026. This is the age to show for recorded, historical and baked things. The day on which we fetched or baked it is something else, and is not to be shown in its place.

For a live source the states are **current**, **late** and **stopped**, and "not known" where nobody can say. The server has *ok*, *stale*, *error*, and judges them by *asked* alone ([runtime.ts](../server/src/core/runtime.ts)): it notes the
newest reading and does nothing with it. Q020 is changing the same file now; [step 4](#the-steps) works on the page and leaves it alone.

## Every layer

**How the list was made.** A throwaway script loaded `LAYERS` with `CITY=kelowna`, read the calls that add layers in [main.ts](../web/src/main.ts) and [outdoors.ts](../web/src/live/outdoors.ts) and the list of
[overlays](../cities/kelowna/static/city/o/meta.json), and sorted everything the live server was sending (173 things, 59 events) into its layer with the page's own code.

| | Layers |
|---|---|
| in `layers.ts` | 46 |
| added by `main.ts`: wind, air temperature, burned land | 3 |
| added by `outdoors.ts` | 13 |
| overlays: pipes | 3 |
| **all** | **65** |
| never filled in the Okanagan | 24 |
| **with something here** | **41** |

The live Layers list agrees: 39 rows, and "26 with nothing to show now", which are the 24 and two that were empty at that hour (Ferries & vessels, Weather alerts).

"Limits" are proposed: minutes or hours after which the newest reading is late, then stopped. "Asked" means that the source is judged by its answers, and the time is the one its feed already has as `staleAfterMs`.

### Live: 15 layers

| Layer | Source record | Basis | Newest at 02:15 UTC | Limits: late, stopped |
|---|---|---|---|---|
| Buses & shuttles | `transit-bct`, `-vernon`, `-south-okanagan` | observed | under 1 min | 2 min, 10 min. At night no bus is out: that is not a fault |
| Aircraft | `aircraft`. The route comes from a list with no record | observed; route scheduled | 2 min | 2 min, 10 min |
| Ferries & vessels | `openwaters` (two more wait for a key) | observed | nothing received | asked, 1.3 min today, which is short: 10 min |
| Sky & satellites | `astronomy`, `celestrak`, `jpl-close-approaches` | estimated, all three; one is sent as scheduled | orbits: 39 h old on the one card looked at | orbits: 3 d, 5 d |
| Weather alerts | `weather-alerts`, `wildfires-bc`, `eccc-lightning` | observed | nothing to report | asked: 30 min; 2 h; 45 min |
| Public webcams | `drivebc-webcams` | observed | 6 min | 30 min, 1 h |
| Closures & incidents | `drivebc` | observed | last changed 3 h ago | asked: 20 min |
| Street work & construction | `drivebc` | observed, some of it scheduled | last changed 10 d ago | asked: 20 min |
| Snow stations | `mountain-snow` | observed | 76 min | 3 h, 6 h |
| Weather stations | `weather-stations` | observed | 16 min | 90 min, 3 h |
| Lakes, rivers & creeks | `river-gauges`; the usual range has no record | observed; usual range historical | 26 min | 3 h, 8 h |
| Air quality | `air-quality-health` | observed; forecast row estimated | 76 min | 2 h, 4 h |
| Wildlife sightings | `inaturalist` | observed, by volunteers | 2.7 h | asked: 1 h |
| Weather & environment sensors | `usgs-earthquakes` | 40 of 42 historical, 2 observed | 29 h | asked: 20 min |
| Internet & radio | `celestrak` | estimated | as Sky & satellites | as Sky & satellites |

`weather-now` has no layer of its own: it drives the sky, the light and the line under the title.

### Drawn by the page: 10 layers

| Layer | Source record | Basis | What it describes |
|---|---|---|---|
| Ambient traffic | our own rule, on mapped streets; where signals and stop signs stand: `osm-signals` | simulated | now, by the hour of the day; the signs from the release of 16 December 2026 |
| Ski lifts | OpenStreetMap, **no record**; hours in `city.json` | lifts recorded, chairs simulated | the season 2026/27; age of the mapping not known |
| Ski runs | OpenStreetMap, **no record** | recorded | not known |
| Clouds | `weather-now` | estimated from the station's words | 16 min |
| Precipitation radar | `eccc-radar` | observed | 10 min; late 20 min, stopped 45 min |
| Wind over the ground | `weather-stations` | estimated between stations | as its stations |
| Air temperature on the land | `weather-stations`, `mountain-snow` | estimated between stations and by height | as its stations |
| Trees | `kelowna-open-data`, `forest-zones-bec`, `land-cover-worldcover`, `westside-laser-survey`'s survey, a canopy map with **no record** | recorded where the City lists a tree, estimated elsewhere | City list: read in December 2026; land cover 2020; laser survey 2018; City's ecosystem inventory 2009; forest zones and canopy map: not known |
| Golf courses | OpenStreetMap, **no record**; `golf-fairways-sentinel2`; pages named in `courses.json` | outline recorded, some fairways estimated, golfers simulated | fairways July and August 2026; the rest not known |
| Land that has burned | `bcws-fire-perimeters` | historical | 1919 to 2026 |

### Baked beside the map: 16 layers

| Layer | Source record | Basis | What it describes |
|---|---|---|---|
| Docks & marinas | OpenStreetMap by way of Overture, **no record** | docks recorded, boats simulated | release of 16 December 2026 |
| Wineries, Breweries, Cideries, Distilleries | Overture, **no record** | recorded | release of 16 December 2026 |
| Courts & playing fields; Walking & cycling trails | OpenStreetMap and Overture, **no record**; floodlights and one trail also from the City | recorded; nets, goals and colours representative | release of 16 December 2026 |
| Farmers markets; Arenas & curling; Skateparks & bike tracks; Campgrounds; Disc golf; Dog parks | OpenStreetMap and Overture, **no record** | recorded | release of 16 December 2026 |
| Water mains; Sewers; Storm drains | `kelowna-pipes` | recorded | as read on 23 December 2026 |

The release says when the whole collection was put together. When somebody last checked one winery in it is not known.

### Belonging to other cities: 24 layers

They are in every city's list, and in the Okanagan nothing fills them: Subway; Light rail; Commuter rail; Stations; Transit alerts; Groundwater wells; Buoys, tides & currents; Notices to mariners; Observed road speeds; Bike share docks; EV charging;
Past crashes; Counters; Games; Concerts; Museums and talks; Neighbourhood events; Venues; Public art; 311; Development & permits; Public meetings; Outages; Safety reports. Source, basis and age: none, because there is no data.

### What is drawn and has no switch

| What | Source record | Basis | What it describes |
|---|---|---|---|
| Land | Mapzen Terrain Tiles, **no record**; the federal laser survey, whose record speaks of West Kelowna's landmarks only | recorded | tiles: not known; laser survey: 2018 |
| Ground cover | OpenStreetMap, `land-cover-worldcover`, `forest-zones-bec` | recorded; estimated from satellite pictures where nobody mapped it | land cover: 2020 |
| Buildings | OpenStreetMap and Overture, **no record**; `kelowna-open-data` | outlines recorded; heights surveyed in most of Kelowna and estimated elsewhere: over the whole map 37% are a default and 36% a machine's estimate, as [the coverage audit](COVERAGE-AUDIT.md) measured on 29 December 2026 | City's heights: 2021; the rest not known |
| Streets, names, labels, neighbourhoods | OpenStreetMap, Overture, the BC Gazetteer, all **no record**; `kelowna-open-data` | recorded; outlines approximate | not known |
| Street lamps | `kelowna-open-data` in Kelowna, our own rule elsewhere | recorded; estimated elsewhere | read in December 2026 |
| Level of Okanagan Lake | `river-gauges` | observed | 56 min |
| Snow on the ground, ice on lakes | `mountain-snow`, `weather-stations` | estimated between and above stations | as its stations |
| 189 landmarks | a page each for 108; none in the list for 81 | recorded; 23 representative, 60 partly | not shown |
| Ice rink | hours in `city.json` | ice scheduled, skaters simulated | the season to 28 February 2027 |

The tiles say when they were baked (26 December 2026). They do not say from which release of Overture: only the bake prints that, as it runs.

## Every card

| Card | Basis shown | Age shown | Source shown |
|---|---|---|---|
| bus, plane, vessel, gauge, station, camera, satellite, wildlife | yes | yes | yes |
| event: closure, earthquake, moon, satellite pass | yes | yes, but see [three ages](#three-ages-not-one) | yes |
| notice in "City activity" | yes, in other words | the time | yes |
| landmark | its form only | **no** | 108 of 189 have one of their own; some others get that of the place they share |
| winery, trail, court, marina, campground | drawn parts, in a sentence | "Overture Maps (2026-12)", OpenStreetMap without a date | yes |
| golf course | drawn parts, in a sentence | **no** | yes, with the pages for the 28 of 33 that have any |
| place from the map: park, town, street | **no** | **no** | "OpenStreetMap or Overture Maps" |
| building | one sentence for all buildings | "2021" for downtown, in that sentence | in that sentence |
| **mountain, ski run, ski lift** | **no** | **no** | **no** |
| stop of a tour | **no** | **no** | who wrote the text |
| pipes, burned land, wind, air temperature | no card. Only burned land and the radar have a key with their source; the key of the air temperature does not say "estimated", and the wind has no key | burned land: the years; radar: yes | burned land and radar only |

About says "Click anything to see its source and age". That is true for live things only.

## The registry: what it does, what is missing

**It does**: 37 records for Kelowna (21 live, 10 baked, 3 waiting for a key, 3 tried and not used). Each has provider, licence, limits, how often it changes, and the last test. Tests fail when a live feed has no record or a record claims a
feed that does not exist ([city.test.ts](../tests/city.test.ts)). The page lists them all with their state, and `DATA_SOURCES.md` is made from them.

**Missing**:

1. **No link from what is drawn to the record.** A live thing carries its source's name. A layer, an overlay, a landmark and the ground do not.
2. **Records for what the map stands on**: OpenStreetMap; Overture Maps; Mapzen Terrain Tiles; the federal laser survey as ground; the canopy height map; the BC Gazetteer; the archive behind "usual for the month"; the list of airline
   routes and airports; the golf pages; and one for what we simulate ourselves. Boston's registry has the first ones already, so the form is known.
3. **The year a record describes.** It stands in prose, if anywhere: "varies by layer; the building heights are from a 2021 survey".
4. **How it is known**, for baked sources. **When a reading is late**, for live ones.
5. **The words that must be shown.** See [credits](#credits).

**Proposed**: five optional fields on `SourceRecord`. A record without them stays valid, so other cities change nothing.

```ts
/** what of the map it gives: ids of layers, or 'land', 'cover', 'buildings', 'streets', 'names', 'lamps', 'lake', 'snow', 'sky' */ shows?: string[];
/** how what it gives is known, where the thing itself does not say */ basis?: Basis;
/** the time it describes: "2021", "1919/2026", "2026-12-16"; null when it was looked for and nobody says */ asOf?: string | null;
/** minutes after which its newest reading is late, and stopped; left out where it may have nothing to say */ fresh?: { late: number; stopped: number };
/** words its terms ask to be shown, as they ask for them */ credit?: string;
```

**Why the record names the layer, and not the layer its sources.** `layers.ts` is shared by all cities, and the source of "Buses" is another in each. The registry is each city's own. This way a new source is one file to change, no shared page
file is touched, and one test can see both ends. The 24 layers that nothing fills are then simply named by no record. The price: whoever reads `layers.ts` does not see the source there.

### Credits

The credits in About are written by hand in `city.json`. Compared with the registry by script and by eye, two did not agree with what the record says the terms ask for. **Both were put right on 29 December 2026, at the user's word:**

- **Open Waters AIS** was not named. Its [licence page](https://openwaters.io/ais/faq/license/) and [terms](https://openwaters.io/terms/) were read that day. Use without earning is free, a website without advertising included; the credit has to be shown wherever its data is. The credit is now there in the words the page prescribes. No vessel had been received here.
- **Copernicus Sentinel**: the credits said "(2026)", the record of the PENTICTON sign asks for "2025-2026". They now say that.

Two things in those terms come due soon:

- **From 1 February 2027 Open Waters refuses a request that does not name the app, its version and an address** ([its rule](https://openwaters.io/terms/user-agent/)). Our server says `open-data-client/1.0` unless `USER_AGENT` is set where it runs ([http.ts](../server/src/core/http.ts)). **On the live site it is set since 29 December 2026**, at the user's word: `living-okanagan/1.0 (https://living-okanagan.onrender.com)`. It is kept on Render, not in `render.yaml`. This concerns Boston and Toronto more than the Okanagan.
- From 1 January 2027 AISHub's positions may be shown with credit but not passed on as data. aisstream.io shuts down on 31 December 2026.

Three records, `drivebc`, `wildfires-bc` and `mountain-snow`, said of their licence "re-read before going public", and the site is public. **They were looked up in the Province's catalogue on 29 December 2026: [DriveBC's events](https://catalogue.data.gov.bc.ca/dataset/open511-drivebc-api), [wildfires](https://catalogue.data.gov.bc.ca/dataset/bc-wildfire-fire-locations-current) and [snow stations](https://catalogue.data.gov.bc.ca/dataset/automated-snow-weather-station-locations) are all under the Open Government Licence - British Columbia.** The records now say so. `DATA_SOURCES.md`, which is made from them, follows with the next `npm run registry`.

## What you have to decide

D1, D2, D5, D7 and D9 were agreed by the user on 29 December 2026. That settles the rules; each step that builds one still needs a yes. For D3, D4 and D6 the recommendation stands until the step that needs it. D8 is open.

| | Question | Recommended |
|---|---|---|
| D1 | The seven words above, with "Recorded" as the new one? | Yes. "Mapped" was the other candidate; it does not fit a tree in a list or a date in a book. **Agreed** |
| D2 | Parked cars and boats are "simulated", not "representative"? | Yes: one rule, and the word a visitor misreads least. **Agreed** |
| D3 | How far do the marks go on the map itself? **(a)** in words and signs on cards, layers, keys and the status line; **(b)** also a dotted rim round marks that are not observed; **(c)** a view that colours the whole map by how it is known | (a) now. (b) would change almost nothing here, since nearly every mark is observed or recorded. (c) is worth having, and belongs to MAP-052 |
| D4 | The limits for late and stopped in the tables? | Yes, to begin with, and look at them again after a month |
| D5 | When does the status light turn amber? | As soon as one feed that a switched-on layer needs has stopped, with its name: "20 of 21 sources · buses stopped". **Agreed**, and built by Q094 in `web/src/live/feeds.ts`: "some" stands before a layer that another feed still fills, and of many the first two are named |
| D6 | Credits made from the registry, or written by hand and checked against it? | Checked. Some terms prescribe a sentence, and a paragraph made by a program reads badly |
| D7 | May Q004 and Q005 begin after steps 1 to 4, before all of MAP-051 is done? | Yes. "Every layer and card uses it" can only be met by changing the layer list and the cards, which is what those two items do. Waiting for all of it would be waiting in a circle. **Agreed** |
| D8 | Who are the new visitors for the small test, and what counts as passed? | Five people who have not seen the map, found by you. Passed when each gets 8 of 10. An agent cannot stand in for them |
| D9 | The two credits, and the note in the three records: mend them now? | **Done**, at the user's word |

## The steps

Each is a change of its own and **needs a yes of its own**. S is a day's work or less for one session, by the size of the change.

| | Step | Files | Shared | Serves | Seen on the page |
|---|---|---|---|---|---|
| 0 | **Done.** Mend the two credits and the three notes (D9) | `cities/kelowna/city.json`, `cities/kelowna/registry/sources.json` | SI-08, SI-11 | MAP-049 | About |
| 1 | **The words and the fields.** `recorded` in `Basis`, and the note on `simulated` there put right; the five fields; the list of words with meaning and sign in one new file; how to use them in the guide for whoever adds data | `shared/model.ts`, new `shared/known.ts`, `docs/ADAPTERS.md`, new `tests/known.test.ts` | SI-11 | all three | nothing |
| 2 | **The records filled in.** About ten new ones, the five fields on the 31 in use; the list of sources made again. A test fails when a layer, an overlay or a part of the ground that this city draws is named by no record, when a record names a layer that does not exist, or when a baked record has no `asOf` | `cities/kelowna/registry/sources.json`, `trails.json`, new `map.json` there; `registry/engine.json`; `cities/kelowna/DATA_SOURCES.md` and `registry/_status.json`, both by `npm run registry`; new `cities/kelowna/tests/trust.test.ts` | SI-11 | MAP-049, MAP-050 | more in the list of sources |
| 3 | **Credits checked** against `credit` in the records (D6) | `cities/kelowna/city.json`, the test of step 2 | SI-08 | MAP-049 | About, if one is missing |
| 4 | **One function that answers for a layer**: its sources, basis, what it describes, and current, late or stopped, from the records and the state the page already receives | new `web/src/live/trust.ts`, new `tests/trust.test.ts` | none | all three | nothing |
| 5 | **Done (Q004, Q007; the status line by Q094).** **Age and health in view**: a line under each layer; the status line of D5 | `web/src/ui/app.ts`, `web/src/style.css` | SI-01 | MAP-050 | yes |
| 6 | **Done (Q005; About and the keys by Q095).** The words of the keys are held to the source records by `cities/kelowna/tests/words.test.ts`. **Signs and words** on the About list, live cards, place cards, notices and the keys; a source on the cards of mountains, runs and lifts; a key for the wind | `web/src/ui/app.ts`, `place.ts`, `keys.ts`, `web/src/main.ts`, `web/src/style.css`, `tests/place.test.ts` | SI-01, SI-02 | MAP-051, MAP-049 | yes |
| 7 | **Done (Q095).** 98 landmarks said whose form is drawn in `shape` when it was built, 104 with the new beaches, and the page no longer searches their text; new ones are held by `tests/place.test.ts`. Boats and single trees were called representative and are now simulated and estimated. **The texts in the agreed words**: About's paragraph; a field instead of a search through prose for about 74 landmarks; layer notes; the moon as estimated, the clouds too | `cities/kelowna/city.json`, `cities/kelowna/places/`, `shared/city.ts`, `web/src/live/layers.ts`, `web/src/live/outdoors.ts`, `server/src/adapters/science/sky.ts`, `cities/kelowna/adapters/env/weather.ts` | SI-03, SI-08 | MAP-051 | yes |
| 8 | **The test with visitors** (D8), below | a page in `docs/` with the result | none | MAP-051 | nothing |

**Enough to unblock Q004 and Q005: steps 1, 2 and 4**, with step 3 beside them because MAP-049 is then complete. The four touch none of the files Q006 holds now, need no map release, and can be done while Q006 is open.
Step 5 is best done as part of Q004, and step 6 as part of Q005: done before, they would be written twice. If neither is started soon, do them by themselves, after Q006.

Two things to settle on the way:

- **With Q003**: whether a layer gets fields of its own for this. Nothing above needs it. If Q003 proposes a common form for a layer, `trust.ts` is what it should ask.
- **With Q020**: it is changing `shared/model.ts`, `runtime.ts` and several feeds now. Step 1 comes after it. If it brings its own words for the state of a feed, those are the ones to show.

**Left for later, on purpose**: how the height of *this* building is known. The tiles do not carry it, so the card has one sentence for all. It takes a change to the bake and a map release (SI-06), and belongs to MAP-013 or MAP-052.

### Ten examples for the visitors

Is this measured or recorded, worked out, or made up? A bus on Highway 97; a car beside it; the level of the lake; the temperature colours on a hillside; the picture of the bridge camera; a boat in a marina; a pine on a far hill; The Sails; a sewer; a
golfer. The answers, in that order: observed, simulated, observed, estimated, observed, simulated, estimated, recorded with a representative shape, recorded, simulated.

### Steps 1 to 4, as built

Built on 29 December 2026 as Q033. Nothing new is on the page but more in the list of sources, and two credits made fuller.

- **The words** are in [known.ts](../shared/known.ts). **A layer is asked after** with `trustOf` in [trust.ts](../web/src/live/trust.ts), and `ageWords` says its age. **How to fill in a record** is in [ADAPTERS.md](ADAPTERS.md#what-a-record-says-for-the-map).
- **16 new records** are in [map.json](../cities/kelowna/registry/map.json). [The test](../cities/kelowna/tests/trust.test.ts) reads the layers from the page's code and the city's own files, so a new overlay without a record fails.
- **Different from the proposal**: `basis` may be given by layer, since the weather stations are observed and the wind between them estimated. A sixth field, `asked`, holds the limit of a source that may have nothing to say;
  with `fresh` beside it, a night without buses is no fault. The part of the ground called `sky` is `weather`, since `sky` is a layer; `landmarks` and `rink` are two more parts.
- **A layer is as well as its worst source**, and names it.
- **Limits not in the tables above**: the moon and planets 8 minutes, asteroids 24 hours: what their feeds have today. The weather at the airport has those of the other hourly stations.
- **Found out since**: the pictures behind the canopy map are of 4 May 2020 where we use it, says its own list; the elevation tiles are here the federal model CDEM, put together in November 2017. When that land was measured is still not known.
- **Credits**: two were mended. The elevation tiles' terms ask for the Canadian licence to be named, and the canopy map's for its pictures (Vantor).

## How the steps meet the criteria

| Item | Criterion | Met by |
|---|---|---|
| MAP-049 | every layer and overlay names a source record; a test fails when one does not | 2 |
| | credits produced from the registry or checked against it | 3 |
| | written guidance | 1 |
| | other cities pass without changes to their data | 1 and 2: every field is optional, and the test is strict only for a city whose records use `shows` |
| MAP-050 | every layer shows an age or "not known"; a stopped feed is seen without opening a card | 4, then 5 |
| | baked data shows the year it describes | 2, then 5 and 6 |
| | limits for "late" written for each source | 2 |
| MAP-051 | one written list of terms | 1 |
| | every layer and card uses it; told apart without colour; works in every city | 5, 6, 7 |
| | the visitors' test | 8 |

## What was not done

- The licences and terms of the sources were not opened again, but for the three of the Province named under [credits](#credits).
- The age of single things in OpenStreetMap, the canopy map's pictures, the elevation tiles and the forest zones was not found out: "not known" above means not found in this repository.
- The live site was looked at by night at one size of screen, 1200 by 900, and not on a phone. Cards of a vessel, a weather alert, a wildfire, a building and a street were read in the code only, because none was there or none was hit.
- The ages are one look, at one hour. The proposed limits are a judgement from each source's published rhythm and what its feed already drops as too old.
- No sign was drawn or tried out. Whether seven signs can be told apart at 11 pixels has to be looked at in step 6.
