# Living Okanagan

**A miniature Okanagan, from Vernon through Kelowna to Penticton and up to Big White, that runs on the real valley's data.** Buses
and aircraft move where they really are, over the valley's real hills. The light follows the real sun, and snow lies as deep as the
stations on the mountains measure it.

![Big White at dusk: the village, the gondola and the runs lit for night skiing](docs/media/big-white-dusk.jpg)

**See it: [living-okanagan.onrender.com](https://living-okanagan.onrender.com)** (it sleeps when nobody is looking, so the first load can
take a minute). Built on [Living Boston](https://github.com/RealMithrandir/living-boston)
by Philip Anderson, by way of [Living Toronto](https://github.com/mmillar/living-toronto) by Michael Millar, with code and
ideas shared from [Living Vancouver](https://github.com/mattsname/living-vancouver) by Matt Grant. Part of
[Living World](https://world.pja.fyi). A personal, non-commercial project.

## What is in it

- **The valley**, 100 km of it: Vernon, Coldstream, Lumby and Kalamalka Lake in the north; Lake Country, Kelowna, West Kelowna and
  Peachland in the middle; Summerland, Naramata and Penticton, down to Skaha Lake, in the south.
- **Big White**, up Highway 33 through Joe Rich: the village, the runs, and the lifts with their chairs going round. The runs that
  are lit for night skiing light up.
- **Golf**, more than 30 courses and places to play: fairways, greens, tees and bunkers, flags and golfers in season, and a card for each with a flight
  over its holes.
- **Snow and ice by height.** The valley can be bare while the plateau is white. The ground, roofs, trees and side roads whiten, small
  lakes freeze from the top of the hills down, and snow ghosts stand at the summit when it is deep enough.
- **Live:** BC Transit buses in Kelowna, Vernon and the South Okanagan, aircraft, highway conditions from DriveBC, wildfires from the BC Wildfire Service, weather
  alerts from Environment Canada, and the light and sky of the airport nearest to where you look.
- **More than 50 public instruments**, each where it stands with its reading beside it: 25 weather stations, 25 gauges on lakes, rivers and creeks, air
  quality, and the Province's mountain snow stations. Press **I** for all of them, with the temperature by height that shows when
  cold air is trapped in the valley. The wind they measure runs over the ground, and Okanagan Lake stands as high as its gauge says.
- **Eyes on the road:** 18 highway cameras. Open one and choose "Look the same way" to stand where it stands.
- **The last hour of weather radar**, moving over the hills, and lightning where it is counted.
- **A century of wildfire:** 631 fires since 1919, year by year, on the land they burned.
- **Eight tours:** a first look at the Okanagan, its wine routes, its ale trail and the valley in January, for visitors; the valley as it is this minute, told with its
  instruments and cameras; the fires that shaped the hills; the Okanagan Rail Trail from end to end, about 50 km flown along its own line; and how the
  towns are joined. Someone new is asked where they would like to begin.
- **Under the streets:** Kelowna's water mains, sewers and storm drains.
- **Your own sensors**, from Home Assistant, ThingSpeak or anything that answers with JSON, and every reading as open data at
  `/api/sensors`: [docs/IOT.md](docs/IOT.md).
- **Where am I:** press the target beside the compass to see where you stand, how exactly that is known, and the nearest places. Your position
  stays in the page.
- **Downtown Kelowna up close:** the Sails, Ogopogo, the Bear, the clock tower and other landmarks, the skating rink at Stuart Park,
  shopfronts, crossings, parking lots, rooftops and the marinas. It is the first neighbourhood done this way; the others follow.
- **The City of Kelowna's own trees and street lights:** about 24,600 trees, drawn by species, and 16,800 lights.
- **The forests** by zone, from the Province's ecosystem map: pine by the lake, fir above it, spruce at the top. Orchards and
  vineyards have their rows.
- **Estimated:** wind, temperature and snow between the stations, which lakes are frozen, how many trees stand in a forest, street lights outside the
  City of Kelowna, most neighbourhood outlines, and the height of any building whose height is not recorded. Cars on the streets, skaters on the rink and chairs on the lifts are simulated, and
  downtown's parked cars, boats and rooftop units are representative.

![Downtown Kelowna: Bernard Avenue, the marina and Stuart Park](docs/media/kelowna-downtown.jpg)

![Both shores of Okanagan Lake, joined by the William R. Bennett Bridge](docs/media/kelowna-both-shores.jpg)

![Big White: runs, lifts and village](docs/media/big-white.jpg)

![Lake Country, with Wood Lake to the north](docs/media/lake-country.jpg)

![The Okanagan Rail Trail by Duck Lake: the red dashes are the 2.6 km that is not open](docs/media/rail-trail.jpg)

![West Kelowna, Highway 97 and Mount Boucherie](docs/media/kelowna-west.jpg)

The pictures show the snow measured on 23 December 2026, under a clear sky chosen for them. The Rail Trail's is the preview of summer.

## Run it

You need Node 22.12 or newer, git and [uv](https://docs.astral.sh/uv/).

```sh
npm install
CITY=kelowna npm run bake     # downloads the map data and builds the valley
CITY=kelowna npm run dev      # http://localhost:5173
```

## Put it online

[`render.yaml`](render.yaml) sets it up on [Render](https://render.com): sign in with GitHub, choose New, then Blueprint, pick
this repository and press Apply. The baked valley is
one file on the `tiles` branch. After a new bake, `CITY=kelowna tools/pack-city.sh` makes a new one: put it on that branch and commit
`cities/kelowna/tiles.env`.

The city is the folder [`cities/kelowna/`](cities/kelowna); its sources are listed in
[DATA_SOURCES.md](cities/kelowna/DATA_SOURCES.md). **[docs/KELOWNA.md](docs/KELOWNA.md) is how to look after it**: updating the map,
the host, the choices made and what is still to do. [docs/NEW_CITY.md](docs/NEW_CITY.md) explains how a city is put together and
[docs/DEPLOY.md](docs/DEPLOY.md) how to put one on a server of your own.

## Disclaimer

For interest only, and provided as is, with no warranty of any kind. Positions, roads, wildfires and weather can be late, wrong or
missing. Never use it while driving, and do not rely on it for navigation, travel, wildfire, emergency or safety decisions. You use
it at your own risk: as far as the law allows, neither its maker nor the providers of its data are liable for any loss, damage or injury from using or relying on it.
Not affiliated with or endorsed by any city, First Nation, transit agency or data provider.

The code is under the [MIT license](LICENSE); data keeps its own terms.
