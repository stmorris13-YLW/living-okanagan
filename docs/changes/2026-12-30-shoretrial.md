# The shore at Kinsmen Park (30 December 2026)

For the next release of the map; nothing changes on the site before that.

- **The lawn of Kinsmen Park stays dry when the lake is full.** The ground behind a wall sagged to the lake, because the map's squares of 31 m have a corner in the
  water. Kinsmen Park now has finer squares there, with the heights of the laser survey of 2018. A park gets this by its name in `WALLS` in `cities/kelowna/bake/waterfront.py`.
- **Walls by the big lake follow the ground.** They ran straight from corner to corner, and where the ground bent, water showed through the slit.
  Not yet so along Knox Mountain and part of the North End, where the ground is drawn finer still: there the walls are as they were.
- **Engine, for any city:** both only where `bake.json` asks for `"beaches"`, which only Kelowna does. Boston, Seattle and Toronto are baked as before.
