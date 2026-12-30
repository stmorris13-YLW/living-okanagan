# The shore at Kinsmen Park (30 December 2026)

For the next release of the map; nothing changes on the site before that.

- **The lawn of Kinsmen Park stays dry when the lake is full.** The ground behind a wall sagged to the lake, because the map's squares of 31 m have a corner in the
  water. Kinsmen Park now has finer squares there, with the heights of the laser survey of 2018. A park gets this by its name in `WALLS` in `cities/kelowna/bake/waterfront.py`.
- **No sand is left lying before the wall of Kinsmen Park when the lake is low.** The bed of the next beach was drawn on past its end. It now goes down within some
  14 m of the beach's sand.
- **Walls by the water end at the ground as it is drawn.** Along Knox Mountain water showed in gaps metres high between the hillside and its wall, and in smaller slits
  elsewhere by the lake. The walls are now built last, when the streets have shaped the ground, and take their upper edge from it.
- **Walls by Okanagan Lake go down below the water,** also under a high bank, and a bank of more than 4 m is bare stone. Kalamalka and Wood Lake had this already.
- **Engine, for any city:** all of it only where `bake.json` asks for `"beaches"`, which only Kelowna does. Boston, Seattle and Toronto are baked as before.
