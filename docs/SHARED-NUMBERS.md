# Shared numbers

Some things are written into the map's tiles as a number, which is only the place of a name in a list: `bake.py` writes it, the page's shaders read it. Two branches
that each add "the next one" merge without a conflict that says why, and then sand is drawn as turf. So every number is given out here first.

**The rules**

1. A number is added here before any code uses it, in a change to `main` of its own. Branches do not hand out numbers.
2. Numbers are never reused, moved or removed, because tiles already published hold them. New ones go at the end.
3. A list cannot have holes. Whoever reaches `main` first adds every agreed name up to their own, also those of others.
4. Shaders name the numbers they mean, or a range with both ends (`m>=49&&m<=51`). Never `m>=49`: it takes in whatever comes next.
5. An agreed number needs the user's yes. Until then the tables say **proposed**, and work that depends on it waits.

`tests/shared-numbers.test.ts` compares these tables with the code, and fails when the code has a number that is not here, or one with another name.

## Ground types

`MAT` in `tools/bake/bake.py`, `PAL` in `web/src/engine/ground.ts`. A byte: 255 at most.

| Number | Name | State |
|---|---|---|
| 0 | `land` | on main |
| 1 | `park` | on main |
| 2 | `wood` | on main |
| 3 | `grass` | on main |
| 4 | `pitch` | on main |
| 5 | `cemetery` | on main |
| 6 | `golf` | on main |
| 7 | `beach` | on main |
| 8 | `wetland` | on main |
| 9 | `rock` | on main |
| 10 | `residential` | on main |
| 11 | `commercial` | on main |
| 12 | `industrial` | on main |
| 13 | `campus` | on main |
| 14 | `railyard` | on main |
| 15 | `construction` | on main |
| 16 | `parking` | on main |
| 17 | `plaza` | on main |
| 18 | `aerodrome` | on main |
| 19 | `apron` | on main |
| 20 | `pier` | on main |
| 21 | `seawall` | on main |
| 22 | `track` | on main |
| 23 | `playground` | on main |
| 24 | `scrub` | on main |
| 25 | `reserve` | on main |
| 26 | `pool` | on main |
| 27 | `sidewalk` | on main |
| 28 | `footpath` | on main |
| 29 | `service` | on main |
| 30 | `street` | on main |
| 31 | `avenue` | on main |
| 32 | `highway` | on main |
| 33 | `runway` | on main |
| 34 | `taxiway` | on main |
| 35 | `rail` | on main |
| 36 | `breakwater` | on main |
| 37 | `water` | on main |
| 38 | `deckside` | on main |
| 39 | `busway` | on main |
| 40 | `concourse` | on main |
| 41 | `piste` | on main |
| 42 | `orchard` | on main |
| 43 | `vineyard` | on main |
| 44 | `kerbside` | on main |
| 45 | `paint` | on main |
| 46 | `trail` | on main |
| 47 | `cycleway` | on main |
| 48 | `rough` | proposed, WS-GOLF |
| 49 | `fairway` | proposed, WS-GOLF |
| 50 | `green` | proposed, WS-GOLF |
| 51 | `tee` | proposed, WS-GOLF |
| 52 | `bunker` | proposed, WS-GOLF |
| 53 | `infield` | proposed, WS-MISSION (48 in its files): the dirt of a ball diamond |
| 54 | `turf` | proposed, WS-MISSION (49 in its files): artificial grass |
| 55 | `shingle` | proposed, WS-MISSION (50 in its files): the stones of a creek |

**The clash.** WS-GOLF has pushed 48 to 52 as above. WS-MISSION uses 48 to 50 for infield, turf and shingle, in files that are not saved on GitHub. The proposal moves
WS-MISSION's, because that changes three numbers and not five, not because golf is further along. If WS-GOLF moved instead, it would take 51 to 55. WS-GOLF's `m>=49` is
harmless today, because it stands inside a test for plants that ends at 51, but it breaks rule 4 and would draw mowing stripes on any later number that counts as a plant.

WS-NORTHEND, WS-MIDTOWN, WS-BEACHES, WS-PANDOSY and WS-KETTLE say they add no ground types. WS-COURTS adds none (read from its branch). WS-BEACHES gives the spare byte of
7 (beach) a meaning: 0 sand, 1 stones.

## Things that stand about

`PROP` in `tools/bake/detail.py`, `KINDS` in `web/src/engine/props.ts`. The tile code has room for 63.

| Number | Name | State |
|---|---|---|
| 0 | `car` | on main |
| 1 | `launch` | on main |
| 2 | `yacht` | on main |
| 3 | `davit` | on main |
| 4 | `post` | on main |
| 5 | `bench` | on main |
| 6 | `signal` | on main |
| 7 | `shelter` | on main |
| 8 | `table` | on main |
| 9 | `fence` | proposed, WS-MISSION |
| 10 | `backstop` | proposed, WS-MISSION |
| 11 | `goal` | proposed, WS-MISSION |
| 12 | `mast` | proposed, WS-MISSION |
| 13 | `dugout` | proposed, WS-MISSION |
| 14 | `stand` | proposed, WS-MISSION |
| 15 | `railing` | proposed, WS-MISSION |
| 16 | `board` | proposed, WS-MISSION |
| 17 | `bed` | proposed, WS-MISSION |
| 18 | `lotmast` | proposed, WS-MIDTOWN (9 and `mast` in its files): the lamps of a car park |

**The clash.** WS-MIDTOWN and WS-MISSION both start at 9, and both call one of theirs `mast`: a lamp in a car park, and a floodlight. WS-MIDTOWN has one number and
WS-MISSION nine, so moving `mast` of WS-MIDTOWN to the end, under a name of its own, changes the least. If one shape serves both, 18 is not needed.

## Wall colours

`TINT` in `tools/bake/solids.py`, read in `web/src/engine/buildings.ts`. 0 to 9 are not named there.

| Number | Name | State |
|---|---|---|
| 10 | `goldglass` | on main |
| 11 | `titanium` | on main |
| 12 | `metal` | on main |
| 13 | `darkglass` | on main |
| 14 | `concrete` | on main |
| 15 | `stadium` | on main |
| 16 | `sandstone` | on main |
| 17 | `screen` | on main |
| 18 | `shops` | on main |
| 19 | `store` | proposed, WS-MIDTOWN. Nobody else wants it |

## Street bits

The last byte of a street's points holds flags. WS-MIDTOWN gives the existing bit 64 a second meaning: on a highway, no shoulders. It has to be checked against every highway that already
carries it before that is agreed.
