# Change log

**Closed on 30 December 2026: add nothing here.** Each change has a file of its own in [docs/changes/](docs/changes), so that pull requests do not meet at one spot.

## Living Okanagan

Called Living Kelowna until 23 December 2026. The old address, living-kelowna.onrender.com, sends visitors on to the new one.

### Ten more: found, read and reached (30 December 2026)

- **Bus stops and creeks are in the search**, a stop by its name or its number, and a shared link opens their cards again. Stops on the roads through reserves are not in it, until the communities have been asked.
- **Near a bus**: the card of a place says which stop is nearest, how far it is in a straight line, and how often a bus comes there by the timetable.
- **How the water of five lakes has done**: the cards of Okanagan, Skaha, Kalamalka, Wood and Ellison Lakes tell how far down one could see and how much phosphorus there was, each spring and late summer, some since 1970. They are the Province's samples
  and say nothing of today. Those of Okanagan, Kalamalka and Wood Lakes agree with the yearly reports on them; for Skaha and Ellison Lakes no report was found. A press on a lake's name opens its card.
- **River gauges name their creek and the size of its watershed.** Six hills name their rock, by the Province's bedrock map; Knox Mountain has a card for it.
- **Road works**: the map says that it shows highways only, and links to the page of each of eight towns.
- **With a keyboard or a screen reader**: the first notice keeps the keyboard until it is answered; panels take it when they open and give it back when they close; buttons say whether their panel is open; the search shows where the keyboard is. The keyboard shortcuts can
  be switched off in Settings, and who asks for less motion is no longer flown about.
- **Faint text can be read** by day, by night and over snow.
- **On a phone**: the text of a tour can be had back after it is closed, saving a view stands first in Places, the heights on the chart of the air are whole, and About says "Tap".
- **Engine, for any city:** `sampled` with `static/city/lakes.json`, `layers.elsewhere`, `rocks`, and a landmark's `rock` in `city.json`. The keyboard, the faint text and the phone's faults are mended for every city.

### Hairlines across roads (30 December 2026, with the map `ec19c44a2e`)

- **Thin lines no longer cut across roads on slopes.** Where one piece of a road was cut to follow the ground and the piece beside it was not, the two came
  apart along their edge, by up to a metre in the hills, and the pavement or the grass below showed through. They share the same corners now.
- **Engine, for any city** with `lay` or `ease` in its `bake.json`. For Kelowna it adds about 0.3% to the map.

### Play parks (29 December 2026)

- **Play parks**: a layer with 38 playgrounds of Kelowna. 15 have a list of what stands in them, with its sources; the others say that none was found. Each tells how much shade there is on a July day, how level it is, and how far water, street, toilets and parking are,
  as far as that is known.
- **Look round the playground**: for 13 of them the pieces are drawn, from the tractor of Rutland Centennial Park to the Ogopogo of Parkinson, and the camera comes down among them, piece by piece, by the light of a July day or of now. Where each stands and what it looks like is
  our own reading, and the page says so.
- **Engine, for any city:** `static/city/play.json`. Without it a city looks as before. The camera can come closer than it did, where it is asked to.

### Sources for landmarks in four more areas (29 December 2026)

- **38 landmarks of the beaches, Pandosy, the Mission and Kettle Valley name a source.**
- **Four cards are put right by them**: the first phase of the Mission Creek Greenway was completed in 1998, not 1997; Bertram Creek's beaches are pebbly; Gyro Beach has a second zipline, over the water; and Kinsmen Park has a retaining wall and no sandy beach. The map still draws sand there: that takes a map release. At Tugboat Bay the washrooms and the concession have a card each, on the right buildings.

### Sources for landmarks downtown (29 December 2026)

- **Ten landmarks downtown and on its waterfront name a source.** For four parks it is the City's open data. Then so did the playground, the water park and the beach of City Park, the Kelowna Curling Club, and the playgrounds and the water park of Rutland.
- **UBCO Downtown's card says that its 11 floors are our own estimate**, and that 43 storeys are planned.

### A steadier wildfire feed (29 December 2026)

- **The wildfire feed gets over a refusal.** The Province's map server turns a good question down now and then. It is asked again within seconds, not
  after 2 to 15 minutes, and fires are shown even when their perimeters do not come.
- **Engine, for any city:** when a source answers with an error page, Data sources and the log say its reason, without the markup.

### Cards that say what is not known, and a keyboard that keeps its place (29 December 2026)

- **A snow station's card gives the age of each reading** that is older than the newest one, not one age for all.
- **A landmark whose card names no page says that its source is not known.** It used to say "one or more of 7 sources", most of which had nothing to do with it.
- **After a press on the map, Tab goes on from the card that opened**, or from where the keyboard was, and no longer from the top of the page.

### Land acknowledgement (29 December 2026)

- **About has a land acknowledgement near its top**: the valley is the traditional, ancestral, unceded territory of the syilx/Okanagan people.
- **Engine, for any city:** `text.land` in `city.json`. Without it a city looks as before.

### Two campgrounds with their plain mark again (29 December 2026)

- **Ellison and Kekuli Bay** no longer show season, sites with booking and the booking link. They wait until the Okanagan Indian Band has been spoken with, as their parks do.
- **What a first visit may weigh is settled**: [the limits](docs/PERFORMANCE.md#limits), 10.5 MB in all.

### Campgrounds, pools and watersheds (29 December 2026)

- **Provincial campgrounds say when they open**, how many sites there are, what is there, and lead to where one books. From BC Parks, with the day it was read.
- **Six recreation centres and public pools have a card**, in Vernon, Lavington, Summerland and Penticton. Each links to its owner's page.
- **Watersheds**: a layer with the land that drains into each of 68 creeks, and one with the divides between the rivers.
- **Wrong or doubled names of some parks and fields** are put right.
- **Three studies**: [how often the buses come, and for how many homes](docs/BUS-SERVICE.md), [who cannot use the map by keyboard or screen reader](docs/ACCESSIBILITY-AUDIT.md), and which lengths of trails are published
  ([MAP-019](docs/DISCOVERY-DATA.md)). The [coverage audit](docs/COVERAGE-AUDIT.md) was measured again, with SilverStar.
- **The usual and the record of each day** since about 1900, for four towns, as data only: nothing shows it yet.

### Bus stops, park notices and creeks (29 December 2026)

- **Bus stops**: a layer of 1,548 stops of the three bus systems. A card says which routes leave there, how often or how long the longest wait is, and when the first and the last bus goes. The mark is larger where more buses come.
- **Notices of BC Parks** for the provincial parks on the map, read every half hour: closures, access and works, each with its date and a link to the park's page. Fire bans, parking and standing rules stay on the official page.
- **Trails of the Central Okanagan**: nine say the length, difficulty and marks that the regional district gives, and 16 trails are new.
- **Creeks, and where they go**: a layer of 266 creeks. A card says which lakes the creek runs through and where its water goes, down to the Columbia or the Fraser. Beyond the edge of the map only rivers are named.
- **This day in other years**, in Conditions: the usual high and low of the day and its records since about 1900, in four towns, beside the air now.
- **Four studies**: which sources there are for [the rocks](docs/GEOLOGY-ASSESSMENT.md), for [street works](docs/STREET-WORKS-ASSESSMENT.md) and for [the water of the lakes](docs/WATER-QUALITY-ASSESSMENT.md), and
  [what a visit weighs](docs/PERFORMANCE.md#what-a-visit-weighs), with proposed limits and a test that holds the city's own lists to them.

### Where am I (29 December 2026)

- **Press the target beside the compass** to see where you are, how exactly that is known, and the eight nearest places with their distance in a
  straight line. Press it again to come back to yourself after looking elsewhere, and once more to switch it off.
- **Your position stays in the page.** Nothing is asked before you press. It is not stored, sent, or put in the page's address or a link you share.
- **Engine, for any city:** `locate` in `city.json` turns it on. Without it the page may not ask for a position at all.

### Where it comes from, conditions now, and links that remember (29 December 2026)

- **Layers says where each layer comes from**, how it is known and how old it is. It has a filter, presets with Undo, and groups of the valley's own.
  Layers the Okanagan does not have are no longer listed.
- **Everything you click opens the same card**, which says under its name how it is known, how old it is and who it comes from, and says so when
  a source is late or not answering. Press that line for every source, its link and its licence.
- **Conditions now** (key `I`) shows what is going on in the valley and what the instruments say, each figure with its age and source, and two or three
  places side by side, with the station that speaks for each and how far away it is.
- **Share** copies a link that opens what you see: the view, what is open, the layers, the time of day and the season. Old links still work.
- **A compass, a scale and Back**, and the named views in groups. Press the compass for north.
- **How the valley connects**: highways, the buses between towns, where they run on a Sunday, rail trails and airports as layers, and a tour of six stops.
- **22 provincial parks and reserves and six beaches of Penticton have a card**, with who looks after them and what is not known.
- **The list of sources is fuller**: every layer has its record, with the time it describes.
- **Engine, for any city:** `share`, `compass`, `layers`, `cards` and `conditions` in `city.json` turn these on. Without them a city looks as before.

### Parks, camping, libraries and cycling routes (29 December 2026)

- **114 more parks have a card**: those of Peachland, Summerland, Penticton and Vernon, and the regional parks of the Central Okanagan. Each says what is there where its owner publishes it, who looks after it, and links to them.
- **Peachland, Summerland, Naramata and Lumby can be explored**: 24 cards of museums, old buildings, a steam railway, gardens, galleries and trails.
- **105 places to camp**, 22 more than before. Cards tell the number of pitches, and a closure with the day it was listed. A button leads to the fire bans of the day; the map itself never says whether fires are allowed.
- **Libraries, community halls and schools** have marks of their own, each kind with its own sign, to be switched on under Layers.
- **Kelowna's cycling routes by kind**: painted lanes, separated lanes and shared paths are three layers, from the City's list. Other towns publish none that can be used.
- **Two studies**: which [records of watersheds and streams](docs/WATERSHEDS-ASSESSMENT.md) and of [the climate since 1899](docs/CLIMATE-ASSESSMENT.md) are open, and what could be built from them.
- **Engine, for any city:** `listed.json` gives the map places from lists of your own ([how](docs/NEW_CITY.md)).

### Roads in the hills (29 December 2026, with the map `70b27e68ab`)

- **Roads outside Kelowna lie on the hillside, not under it.** Their corners were not on the ground as the map draws it, and about 7% of the road there lay
  more than 66 cm under it. The corners are on it now, and what is still deeper than 60 cm is cut to follow it: in the 485 squares measured, none is left.
- **Engine, for any city:** `ease` in `bake.json`. Without it a map is made as before.

### Streets that sank into the hillside (29 December 2026)

- **Streets, pavements and lawns are whole on slopes.** They take their height at their corners only, and between them the ground folded up through:
  as pale triangles on a street in Glenmore, and over whole stretches of steep road outside Kelowna, where about 30% of the road lay more than 5 cm under it.
  The page now holds them against the ground as if they lay a little higher: some 70 cm at the closest zoom, 2 m from 700 m away and more. Nothing moves on screen, and hills hide what is behind them as before.
- **Still under the ground** in a close view: what lies deeper than that, about 3% of the road outside Kelowna and next to none in it. That needs the map itself to be cut finer there.
- **Engine, for any city:** no new map is needed. What stands on the ground has to be drawn after the streets: planned buildings, and overhead wires with their poles, now are.

### Streets where they meet (29 December 2026)

- **Lamp light runs on through a junction at night.** Each street had pools of light of its own, which broke off at hard edges where two streets cross.
  The pools now belong to the place. Crossings and stop lines are lit too; they were darker than the road.
- **No pavement lies across a road any more** at the edges of the map's squares. The page draws the streets of every square after the pavements of all of them.
- **Lines stop where streets meet, in every neighbourhood** and not only in those drawn in detail. This shows with the map `70b27e68ab`.
- **Engine, for any city:** the first two need no new map. The third is for a map whose streets are split where they meet, as Overture's are; OpenStreetMap's mostly run through.

### Kalamalka and Wood Lakes (29 December 2026, with the map `0358e5ae8e`)

- **Kalamalka and Wood Lakes lie at one level**, 391.6 m, as the laser survey of 2018 found them. They are one water, joined by the canal at Oyama, and stood 2.1 m apart.
  The ground at Oyama, Woodsdale and most of Winfield comes from the survey too, where it was up to 4 m too high.
- **The banks of both lakes reach the water**, also under cliffs, where water used to show beneath and above them. High banks are bare stone.
- **The canal at Oyama opens fully into Wood Lake**: a wall no longer stands across half of its mouth.
- **Engine, for any city:** `lakes` in `city.json` gives a lake its level, with the source it was read in. `around` in `lidar_land` takes in the land round a lake.

### A quicker first visit (29 December 2026)

- **The map is there in half the time or less.** It begins on coarse heights and takes the full ones once the first view is there. On a slow
  connection (1.6 Mbit/s) the first view comes after 15 seconds instead of 47. Until the full heights are in, hills are shaded softer, trails and
  lifts are not drawn, and cards leave out heights above the sea.

### Search, parks and feeds that fail (29 December 2026)

- **Search finds everything on the map that has a name**: lakes, creeks and guided tours too, and things by kind, such as "wineries". It
  understands misspellings, short forms such as "Hwy", and a town after a name: "main street penticton". UBCO, KGH, VJH, PRH and RCA lead to what they stand for.
- **44 parks of Lake Country and Coldstream have a card**, with what is there, its hours where they are published, who looks after it, and a
  link to the district.
- **Old readings go by themselves.** The weather, the radar, lightning and the highway cameras are taken off when no newer ones come. An error
  sent in place of the road closures or the aircraft no longer wipes them.
- **The weather line says how old it is** once its reading is over an hour and a half old, and the page says so when weather warnings cannot be
  reached, with a link to Environment Canada. An empty map no longer looks like "no warnings" then.
- **Your choice of layers is kept** when you change one before all have loaded, and one file that fails to load no longer takes the wineries,
  courts and marinas with it.
- **A neighbourhood you pick says who drew its outline**: this map did, from where the houses stand. It is not an official boundary.
- **On a phone, panels leave the map in sight.** Layers, Places, About and the rest take half the screen at most and close with a cross or a tap on the map. A
  place is seen beside its card, never under it, also in a tour and when you follow a bus. Everything you press has room for a finger, on tablets too, and a phone on its side has its panels at the right.
- **The line on the loading picture moves** as the land comes, instead of standing still.
- **Settings shows its list of keys and gestures again.** It had been thrown across the map, and was missing on phones.
- **Bus lines** are no longer cut into pieces at the edge of the map. This shows from the next map release on.
- **Engine, for any city:** `ctx.env` takes a time at which a value ends; `text.outline` in `city.json` is the sentence about outlines.

### The North End up close (29 December 2026)

- **Kelowna's North End is drawn up close**, as downtown is: its streets from kerb to kerb with lamps, parking and crossings, its buildings at the
  heights the City surveyed, with roofs shaped from the laser survey, and the trees where they stand there and on Knox Mountain.
- **Ball diamonds face the right way.** Home plate is in its own corner on 26 more fields of the valley and at Elks Stadium.
- **The lines that live buses steer by are whole.** 20 of the 40 routes had lost part of theirs, route 90 half of it.

### The ground round Vernon (29 December 2026)

- **Vernon stands on surveyed ground**: 243 square kilometres from Ellison Landing to Lavington and Kedleston come from the federal laser survey of
  2018. They lay 5 to 8 m too high beside lakes that did not, so beaches ended in a wall and docks ran downhill. The usual error is now under a metre.
  Kalamalka Lake lies half a metre lower, near the level the survey found, Kal Beach has its whole pier, and no dock climbs the cliffs any more. The ground of the reserves is as it was.
- **Engine, for any city:** `docks` in `bake.json` names smaller lakes whose docks lie level over the water, whatever the shore beside them.

### SilverStar (26 December 2026)

- **The map reaches 9 km further north, to SilverStar**: its village, the runs by difficulty, the lifts with moving cabins and chairs on their
  own towers, the runs that are lit at night, the forest and the snow, with a card and three views, as Big White has. The whole of Swan Lake is
  on the map too.
- **Each hill keeps its own days and hours.** SilverStar's lifts begin half an hour earlier from February, and the Silver Queen turns until 20:30 on
  Fridays, Saturdays and some days of the holidays. The chairs are simulated from the published hours, as at Big White.
- **Engine, for any city:** `ski` in `city.json` can be a list of hills, with a change of hours in the season and with night skiing; the picture of
  the lakes' depth grows coarser on a very tall map instead of passing what older phones can draw; the packed map is about 15% smaller.

### Vernon's landmarks (26 December 2026)

- **Fifteen places in and round Vernon have a card**: the Courthouse, Polson Park, the train station, St. James Church, Rattlesnake Point over
  Kalamalka Lake, Kal Beach, Davison Orchards, the Okanagan Landing Station House and more, each with its source.
- **Three new views**: Downtown Vernon, Rattlesnake Point and Okanagan Landing.

### Satellites (26 December 2026)

- **Passes of the International Space Station, Tiangong and Hubble** are listed again. Search "space station" for the next two days' worth; a good
  one is in City activity from three hours before. The site's host cannot reach CelesTrak, so GitHub fetches the orbits every six hours and
  the site reads that copy.
- **Engine, for any city:** `SATELLITES_URL` names a copy of CelesTrak's lists to read instead. Without it nothing changes.

### Wind off at first (26 December 2026)

- **Wind over the ground** is off until you switch it on, in Layers. Browsers that had it on from before start with it off once; after that
  your choice is kept. The wind written beside each weather station stays.

### West Kelowna's landmarks (25 December 2026)

- **Twenty places in West Kelowna have a card**, from Mount Boucherie to Telemark, each with the page it was read on, and seven new views lead to them.
- **Five are modelled** at the size a laser survey or the City gives them: the M.V. Pendozi, the CNR Wharf, Mission Hill's bell tower, Telemark's
  chalet, and the playground Julia's Junction. Windows, rails and colours are our own reading.
- **Drawn close up**: the middle of Westbank, Boucherie Road with its wineries, Gellatly Bay, and the foot of the Telemark trails, where the
  forest now opens round the chalet and the range. The Gellatly Nut Farm has its orchard, and 138 buildings
  have the height the survey found. These need the next map release.

### Sharper on phones (25 December 2026)

- **Phones draw more of their screen's pixels** from the start: two a point each way, where it was one and a half.
- **Engine, for any city:** a display held at 30 frames a second, as a phone saving power does, no longer counts as a slow machine, so the
  picture is not made coarser there for nothing.
- **Smoother on phones.** A phone keeps to the phone's quality, where it was moved up to a computer's effects after twelve smooth seconds and
  then stuttered. When it misses frames it draws a little coarser sooner. Any quality can still be chosen under Rendering.

### Golf courses (23 December 2026)

- **Golf courses**, from Vernon to Penticton. Fairways, greens, tees and bunkers are drawn as what they are, with mown stripes and raked
  sand, and the trees stand between the holes instead of on them. In the season flags stand on the greens, and by day golfers and carts go round
  (simulated). Click a course for its holes, par, length, designer and season; "Fly the course" goes low over it hole by hole, and
  "See it in summer" shows it out of season. All of them are listed under Places, and searching "golf" finds them.
- **Fairways from space.** Ten courses, Gallagher's Canyon among them, have no fairways in OpenStreetMap. Theirs were traced from
  Sentinel-2 pictures of summer 2026.
- **Previews of spring, summer and autumn** show a fair day, where they kept today's snowfall and temperature.
- **Engine, for any city:** the layer appears where the map has golf courses. `static/courses.json` in the city's folder has the facts for the
  cards, `fairways.geojson` the fairways OpenStreetMap lacks. New ground: rough, fairway, green, tee and bunker.

### Downtown up close (23 December 2026)

- **Landmarks**, modelled by hand: the Sails, Ogopogo, Bear, the W.A.C. Bennett clock tower, the Rhapsody dolphins, the Island Stage, Prospera
  Place, and City Park's water park and playground. 23 places downtown have labels, and four have saved views.
- **Stuart Park's ice rink**, with skaters (simulated) in its season and hours.
- **Streets as they are:** kerb to kerb from the City's parking map, with crossings, stop bars, signals, sidewalks, parking lots with
  their stalls, parked cars, benches, bus shelters and the City's two kinds of lamp post. The marinas have boats in them, fewer in winter,
  floating where the lake's gauge has it.
- **Buildings:** surveyed heights for about 770 of them, shopfronts and awnings, parapets, rooftop units, balconies, and roofs of gravel and membrane.
- **Corrected:** UBCO Downtown was shown finished at 149 m and is now a frame of 11 floors with a crane. Four towers that were missing stand:
  Eli, the second Water Street by the Park tower, and both at One Water Street.
- **The lake no longer covers low shores** in some views: it was drawn as two triangles 260 km long, too coarse for some machines to place.
- **Colours as from the air** for the ground, trees and buildings everywhere on the map. Bare trees have branches in winter.
- **Engine, for any city:** `detail`, `podiums` and `lanes` in `bake.json`, `bake/buildings.py` and `bake/kerbs.py`; `look`, `landmarks` and `rinks` in
  `city.json`. Other cities look as they did.

### Eyes, weather and memory (23 December 2026)

- **Highway cameras**, 18 of them at 11 places, each with its newest picture. **Look the same way** puts you where the camera stands, looking
  where it looks.
- **Weather radar that moves**: the last hour, as a loop with a slider, laid over the hills. **Lightning** flashes where it was counted.
- **A century of wildfire**: 631 fires since 1919, on the land they burned, with a slider and a Play button.
- **Under the streets**: Kelowna's water mains, sewers and storm drains.
- **Two tours**: "The valley, right now", whose stops show what an instrument or a camera there says at that moment, and "A century of wildfire".
- **Engine, for any city:** `frames` in the `radar` record, `views` for cameras, `burned.json`, tours written by hand with live stops, and small city files
  kept with the code in `static/city/`. The radar slot, overlays, tours and the lightning reader are Living Boston's, taken further.

### The valley's instruments (23 December 2026)

- **More than 50 public instruments on the map**, with what each reads beside it: 25 weather stations, 25 gauges on lakes, rivers and
  creeks, two air quality areas and the mountain snow stations. A card shows the last day as a line, and for water the range that is usual for the month.
- **Instruments panel** (press **I**): temperature by height, wind, water against its usual, air quality and snow, side by side.
- **Wind runs over the ground** between the stations, and **air temperature can be laid over the land**. Both are estimates, and
  fade out where nobody measures.
- **The weather is that of where you look**: the nearest stations, and the sky over Kelowna or Penticton.
- **Okanagan Lake follows its gauge.** On 23 December it stood at 341.26 m, 39 cm under its usual range for December.
- **City activity has something to say**: inversions, wind, new snow, creeks rising or icing, the lake, the air.
- **Weather alerts** from Environment Canada.
- **`/api/sensors`**: every reading as open data. [docs/IOT.md](docs/IOT.md) says how to use it.
- **Engine, for any city:** `devices` in `city.json` puts your own sensors on the map with no code; `met`, `trace`, `usual` and `chip` in a
  sensor's props; the `skies` record. Layers with nothing in them are folded away.

### The whole valley, and up to the snow (23 December 2026)

- **A bigger map**, 100 km by 70: north to Vernon, Coldstream and Lumby; south to Peachland, Summerland, Naramata, Penticton and Skaha
  Lake; east to Joe Rich, Myra Canyon, Little White Mountain and Big White. 111 neighbourhoods and communities, 32 saved places, and the names of
  36 peaks and 29 lakes.
- **Neighbourhood names are where the places are.** McKinley Landing stood on the west side of Okanagan Lake, Lumby 2.5 km outside the
  village, and a few others claimed houses across the water. A name now stands at the place itself, and never crosses a lake.
  Added: West Bench, Wiltse and Poplar Grove at Penticton; Crescent Beach, Garnet Valley and Faulder at Summerland; Trépanier; Killiney
  Beach, Ewings Landing and Wilson Landing on the west side; Lakestone; Joe Rich; and in Kelowna McKinley Beach, Tower Ranch, Kirschner
  Mountain, Gallagher's Canyon, The Ponds, Guisachan, Benvoulin and East Kelowna. Search finds names without their accents.
- **Buses in three systems:** BC Transit's in Vernon and the South Okanagan as well as Kelowna's.
- **Snow lies by height**, from nine of the Province's automated snow weather stations: on the ground, roofs, trees and roads. Small lakes
  freeze by the cold so far. Looking at high ground, the header gives the temperature and snow there. The six stations on the
  map can be clicked for their readings.
- **Big White:** lifts with moving chairs and cabins (simulated, by the resort's season and hours), runs in the colours of the trail map,
  and light on the runs that are open at night.
- **Forests** follow the Province's ecosystem map. Orchards and vineyards have rows.
- **Engine, for any city:** `ski` and `labels.peaks` in `city.json`, `called` in `bake.json`, `bake/forest.py`, land cover for unmapped ground, and the `snow`
  record a feed can publish. Woods are a grid the page plants instead of a list of trees, so the new map packs into 77 MB for 7,000 km²
  where the old one was 56 MB for 1,300 km².

### The first version

Built on 23 December 2026 from Living Toronto's `toronto` branch, whose own log follows. How it is looked after is in
[docs/KELOWNA.md](docs/KELOWNA.md).

- **Kelowna, as a city folder**, `cities/kelowna/`: the valley from Peachland to Lake Country, 43 neighbourhoods, BC Transit's
  buses, DriveBC, BC wildfires, Environment Canada's weather at the airport, and the city's own trees and street lights.
- **Engine, for any city through a setting:**
  - `lake` in `city.json`: a city on a lake above sea level.
  - Hills are taken into account by the camera, the shadows and the choice of tiles to draw.
  - Bridges seen from far away are solid decks, so they no longer vanish over water.
  - `"osm": "overture"` in `bake.json`: a map baked from Overture alone. `"lit"`: neighbourhoods given estimated street lights.
    A `bake/lamps.py` in the city's folder supplies real ones.
  - `text.notice` in `city.json`: a notice visitors agree to before using the map.
- **Online on Render**, set up by `render.yaml`.

---

# Living Toronto: change log

Living Toronto is built on [Living Boston](https://github.com/RealMithrandir/living-boston), from its `main` at `a0ba8ba`
(13 December 2026), with thanks to Matt Grant, whose
[Living Vancouver](https://github.com/mattsname/living-vancouver) code and ideas (the floating legend among them) were
shared along the way. Everything below was added on the `toronto` branch on 18 and 19 December 2026.

Live at **https://living-toronto.verto.ca** (a personal, non-commercial project).

Changes to the engine are generic: another city gets them through a setting in its own `cities/<id>/` folder, and Boston
and Seattle are unchanged unless noted.

## The city

- **Toronto, as a city folder**, `cities/toronto/`. It uses metric units and a 24-hour clock, covers Pearson's five
  runways, and runs from **Burlington to Oshawa**, taking in Brampton, Mississauga, Oakville and Whitby
  (43.29–43.97 N, 79.97–78.77 W).
- **Words for Toronto**: Streetcar rather than Trolley, and separate Subway, Streetcars, Buses and "GO trains &
  UP Express" layers. Cities may now rename vehicle kinds (`text.kinds`) and add a note beside a layer (`text.layerNotes`).

## Transit

- **TTC buses and streetcars**, live from the TTC's GTFS-realtime feed. The engine now accepts timetables larger
  than 30 MB (the TTC's is 52 MB); before that, every vehicle was drawn as a bus.
- **Streetcars on their own rails:**
  - **Track network.** All 216 km of OpenStreetMap tram track is baked into a network (`tracks.json`). The streetcar
    routes are traced over it, one line per direction.
  - **Placement.** Each streetcar is snapped to the rail for its direction of travel. It is replayed about 90 s behind
    the present, moving only between its real reports along the track, through loops and diversions alike. It eases
    in and out of stops, and nothing about its position is guessed.
  - **Model.** A TTC Flexity Outlook in five modules of their own lengths: tapered nose, pillared windows, doors on
    the right only, bellows, roof pods, and a pantograph raised to the overhead wire, with wire and poles along the
    track up close.
  - **Street track.** Drawn as two steel rails set in the pavement, with no sleepers.
  - **Replacement buses.** Buses running on streetcar routes are drawn as buses, told apart by fleet number.
  - **Settings.** A city opts in with `transit[].rails` and `bake.json` `"tram_tracks"`.
- **GO trains and UP Express:**
  - **Lines.** Drawn from Metrolinx's GO and UP timetables.
  - **Models.** An MP40 locomotive with BiLevel coaches and a cab car, and a 3-car UP Express DMU, in their line
    colours. Cities choose these with `transit[].consists`.
  - **Until the Metrolinx key arrives,** trains are placed from the timetable. They are marked *scheduled*, and the
    layer and legend say so. They step aside by themselves once `METROLINX_KEY` is set.
  - **Engine support.** A feed may now take an access key (`transit[].key`), several timetables (`gtfs` as a list),
    a timetable fallback (`schedule`, `note`) and a trip-updates feed (`trips`).
- **The subway, simulated.** The TTC publishes no live subway positions: its GTFS-realtime vehicle and trip feeds
  carry buses and streetcars only (checked 19 December 2026). Lines 1, 2 and 4 are therefore simulated from typical
  service:
  - `cities/toronto/bake/subway.py` boils the TTC timetable down to a 42 kB file: each line's way and stations, its
    average speed (31–38 km/h, stops included) and how many trains leave each terminal in each hour of a weekday, a
    Saturday and a Sunday.
  - The server runs trains from it, spread evenly through each hour, waiting 25 s at each station, with no service
    overnight and Sunday service on Christmas and New Year's Day.
  - They are marked *simulated* on the layer, their cards and the floating legend.
  - Buses and streetcars stay live only.
- **Lines 5 Eglinton and 6 Finch West**, the new light rail lines. The TTC's live feeds don't report them either, so
  they're simulated from the timetable in the same way, as light rail on the Streetcars & LRT layer:
  - **Line 5:** two coupled Flexity Freedoms (about 20 m each), 24 stations, about 25 km/h.
  - **Line 6:** one Citadis Spirit (about 30 m), 18 stations, about 17 km/h.
  - **Track:** their route lines now come from OpenStreetMap's mapped light rail track. Every numbered line
    ("Line 5 ...") is moved onto the track named for it within 60 m. That also pulls the subway lines onto their
    track: Line 1 was a median 14 m off, and up to 55 m off at stations. Line 5 runs underground through its central
    tunnel.
- **The TTC's own trains.** Lines 1 and 4 run Toronto Rockets (six cars and four) and Line 2 runs T1s (six), each
  with a cab car at either end. Rockets are stainless with a red band and a red cab; T1s are stainless with a red
  stripe round a flatter cab. Neither takes the line colour. Set with `transit[].consists`, which now applies to a
  feed's subway trains and its simulated subway as well as its commuter trains.
- **Subway in its tunnels** (all cities on the shared bake). Rail routes take their tunnels and bridges from
  OpenStreetMap (`tools/bake/levels.py`): each point takes the tags of the nearest track named for its own line
  within 60 m, else any track of its kind within 22 m.
  - **Tunnels:** 12 m below ground, drawn as the underground marker.
  - **Bridges:** level between their ends, so trains cross the Prince Edward Viaduct instead of dipping into the Don
    Valley.
  - **Portals:** trains ramp down into tunnels.
  - **Result:** Lines 1, 2 and 4 are now 79 %, 80 % and 96 % underground, and at the surface only on the Allen Road,
    the open cuts at Davisville and Rosedale, the Prince Edward Viaduct, and the Kipling and Warden–Kennedy stretches.
- **Destinations and next stops.** These are named from the timetable only where a feed's trip and stop ids really
  are the timetable's. The TTC's live ids are not (vehicles were a median 13 km from the stop their id named), so
  TTC vehicles show neither rather than show a wrong one.

## Following things

- **A floating legend** hangs above the vehicle you follow. It shows route and car, destination, next stop, motion,
  crowding, the model it is drawn as, and the age of the report. For aircraft it shows flight, type, route, altitude
  and runway; for ships, type, destination, speed and length.
- **Follow from the Layers panel.** The count beside a layer is a button: the first click follows a random one, each
  further click the next. A crosshair shows on hover.
- **Aircraft.** Following one starts at its height rather than at the ground under it, and comes close enough to see
  it. The camera's limits were Boston's, hard-coded. They are now the city's own, and widen to 100 km while
  following, so planes on approach far outside the map can be followed.
- **Smooth aircraft** (all cities):
  - **Queue and delay.** Each aircraft keeps a queue of its last 16 reports and is drawn 30 s behind the present, so
    several real reports always lie on each side of the moment drawn.
  - **Path and orientation.** It moves on a curve through them. How fast it goes at each report comes from the
    reports before and after it (the way it actually flew). Where it points balances that way against the heading
    the report gives: within 15° of each other, it points halfway between; further apart, the reported heading is
    taken to be wrong and the way is used. Each report is pulled halfway to the line between its neighbours, which
    evens out reports whose timing wobbles.
  - **Steady clock.** Aircraft run on a clock that follows real time frame by frame and drifts at most 5 % toward the
    server's time, so network jitter never makes one jump, even on a slow device.
  - **Outages.** If the feed stalls or drops, an aircraft flies on through its queued reports, then carries on along
    its course at its speed and climb, any turn easing out, for up to 60 s. The floating legend then says "No report
    for … s: carrying on along its course".

## Aircraft models

- **Fifteen classes** (all cities), chosen by ICAO type designator, falling back on the size class the transponder
  sends (`web/src/live/aircraft.ts`):

  | Class | Engines | Represents |
  |---|---|---|
  | A380 | 4 | A380, with a full double deck |
  | 747 | 4 | 747, with the upper-deck hump |
  | Four-engine widebody | 4 | A340, Il-96 |
  | Large twin | 2 | 777 |
  | Twin widebody | 2 | 787, A350, A330, 767 |
  | Trijet | 3 | MD-11, DC-10, with the third engine at the foot of the fin |
  | Long narrowbody | 2 | 757, A321, 737-9 |
  | Narrowbody | 2 | A320 family, 737, A220-300 |
  | Regional jet | 2 | E-jets, A220-100 |
  | Rear-engined jet | 2 | CRJ, ERJ-145, MD-80, Fokker 100, with a T-tail |
  | Regional turboprop | 2 | Q400, ATR: high wing, six-bladed propellers, T-tail |
  | Small turboprop | 2 | King Air, Beech 1900, PC-12, Caravan |
  | Business jet | 2 | |
  | Light aircraft | 1 | |
  | Helicopter | – | |
- **One builder for all of them.** Each class is built to the published dimensions of a typical member: length,
  span, fuselage width and height, wing sweep, chord and taper, wingtips (winglets or raked), engine size and where
  the engines hang, propellers, and a low or T tail.
- **Unknown types:** the floating legend says what an aircraft of unknown type is drawn as.

## Buildings and landmarks

- **Real heights.** The world bake clipped every building at 120 m. Towers now stand at their real height, and the
  height byte reaches 420 m.
- **Buildings from their OpenStreetMap parts** (`bake.json` `"parts"`):
  - Each part is drawn at its own height with its roof (flat, skillion, pyramidal, dome) and material.
  - A building uses its parts only when they cover most of it; each part has one owner.
  - Heights can be corrected by name (`"heights"`).
  - This gives the ROM's Crystal, the AGO's titanium, Royal Bank Plaza's gold glass and the TD towers' dark glass.
- **Built by hand** (`cities/toronto/bake/landmarks.py`, from published dimensions):
  - the **CN Tower** at 553 m: Y-shaped shaft, main pod with two glass bands, SkyPod, antenna;
  - the **Rogers Centre**, with a ribbed wall, a dome and roof-panel seams;
  - **Pearson Terminals 1 and 3**: floors, vault roof, piers, jet bridges, and a canopy over the departures curb;
  - **Roy Thomson Hall**, a mirrored glass bowl;
  - **One Bloor East**, with balcony bands that bulge in and out floor by floor;
  - lit, colour-changing **screens around Sankofa Square**.

  A model replaces only what it covers and leaves its neighbours standing.
- **The Legislature** in pink-brown sandstone.
- **New materials:** gold and dark glass, titanium, bright metal, concrete, sandstone, and lit screens.
- **Aircraft obstruction lights** on tall towers are blinking points, not a red band (all cities).

## The edge of the map

- **Land past the edge** (all cities). Past the baked area, the engine drew open water everywhere, which suits a coast
  but put Toronto's north, east and west edges in a lake. Now the land carries on at the edge's own height, and the
  water outside stands at the lowest point of the edge: Lake Ontario's surface, not the sea (`web/src/engine/beyond.ts`).
  The ring of land starts at the city's bounds, where the ground is clipped, so no strip of water is left.
- **No labels past the edge.** Places outside the bounds are no longer labelled. A "Northglen" in north Oshawa had been
  floating on that water just past Whitby (Oshawa is now on the map).

## Roads and airports

- **Bridges at their tagged level**: 6 m per OpenStreetMap layer, easing at most 6 % to the roads they meet, with
  joined ends at one shared height. Pearson's departures roadway rises to its third level, and the Gardiner and the
  401/427 interchanges are stacked (all cities on the shared bake).
- **Road restrictions (RODARS):** the City's live closures and significant lane restrictions, drawn along the
  stretch of road each covers, with cause, contractor, impact and today's hours.

## Water and ships

- **Ships float on the lake.** They were placed at sea level, 75 m under Lake Ontario's surface; they now float on
  the water wherever it stands (all cities).
- **Ship models.** A Great Lakes bulk carrier joins the ship models, and cities choose a model per kind of ship
  (`ships`). Toronto's cargo ships are lakers.

## Trees

- **Toronto's street tree inventory**: 663,411 trees with species and trunk diameter.
  - Each is drawn in its kind's shape and size: broad, oak, airy, columnar, spruce, pine or flowering.
  - Height comes from trunk diameter, and autumn colours follow the kind.
  - Cities can supply their own inventory with `cities/<id>/bake/trees.py`.
- **A Trees layer** under Nature in the Layers panel switches the trees off and on (all cities). The street lamps,
  which share the trees' tiles, stay lit, and the choice is kept for the next visit.

## Running it

- **Deployment** as Living Boston is deployed:
  - a 2 GB DigitalOcean Droplet in Toronto, with the Docker image behind a Cloudflare Tunnel and no open ports;
  - a Worker on `workers.dev` (`deploy/worker/`) that reaches the server privately through a Workers VPC service.
- **The address** `living-toronto.verto.ca` is a small Worker in the account that holds `verto.ca` (`deploy/forward/`).
  It passes each request to the `workers.dev` Worker with a shared key and the visitor's address. The `workers.dev`
  address sends anyone else on to `living-toronto.verto.ca`.
- **Updates:** `sh deploy/push.sh <server> tunnel`.
- **Access keys** are blanked in error text.

## Credit

- **A credit line on the map at all times**, in every screenshot: OpenStreetMap, Overture, the City of Toronto (Open
  Government Licence – Toronto), the TTC, Metrolinx, adsb.fi and Open-Meteo, then "Built on Living Boston" and "Part of
  Living World", with thanks to Matt Grant for Living Vancouver. It is also on the fallback page shown to browsers without a graphics card, and it wraps on phones.
  Cities opt in with `text.attribution`.
- **"by Michael Millar · Part of Living World"** under the title, and a "Who made this" section in About with the
  source on GitHub.
- **Every data provider** named in About, with its licence. The disclaimer now names the TTC, Metrolinx and the City of
  Toronto as not affiliated.

## Reviews and tests

Every change was built test-first and checked in a real browser. Three whole-branch reviews found 16 serious
issues, all of them fixed. Tests: 194 in Vitest, plus the bake's own Python suites (geometry, track, tunnel levels,
landmarks and trees).

## Known and left for later

- Live GO and UP data waits on the Metrolinx key, after which the "timetable" layer note can be removed.
- **Not connected yet:**
  - Brampton Transit, MiWay and Durham Region Transit buses;
  - the City's 3D massing data;
  - rail bridges at their tagged level.
- **Boston's own bake** still writes the old height format.
- **Terms to read** before any promotion: the TTC and Metrolinx data terms, and the street tree inventory's licence.
