# Living Kelowna

**A miniature Okanagan Valley, from Vernon through Kelowna to Penticton, that runs on the real valley's data.** Buses and
aircraft move where they really are, over the valley's real hills, and the light follows the real sun.

![Both shores of Okanagan Lake, joined by the William R. Bennett Bridge](docs/media/kelowna-both-shores.jpg)

**See it: [living-kelowna.onrender.com](https://living-kelowna.onrender.com)** (it sleeps when nobody is looking, so the first load can
take a minute). Built on [Living Boston](https://github.com/RealMithrandir/living-boston)
by Philip Anderson, by way of [Living Toronto](https://github.com/mmillar/living-toronto) by Michael Millar, with code and
ideas shared from [Living Vancouver](https://github.com/mattsname/living-vancouver) by Matt Grant. Part of
[Living World](https://world.pja.fyi). A personal, non-commercial project.

## What is in it

- **The valley**, 100 km of it: Vernon, Coldstream and Kalamalka Lake in the north; Lake Country, Kelowna, West Kelowna and
  Peachland in the middle; Summerland, Naramata and Penticton, down to Skaha Lake, in the south.
- **Live:** BC Transit buses in Kelowna, Vernon and the South Okanagan, aircraft, highway conditions from DriveBC, wildfires from the BC Wildfire Service, and the weather
  at Kelowna Airport from Environment Canada.
- **The City of Kelowna's own trees and street lights:** about 24,600 trees, drawn by species, and 16,800 lights.
- **Estimated:** street lights outside the City of Kelowna, most neighbourhood outlines, and the height of any building whose
  height is not recorded. Cars on the streets are simulated.

![West Kelowna, Highway 97 and Mount Boucherie](docs/media/kelowna-west.jpg)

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
