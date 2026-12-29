# Shared numbers

Some things are written into the map's tiles as a number, which is only the place of a name in a list: `bake.py` writes it, the page's shaders read it. Two branches
that each add "the next one" merge without a conflict that says why, and then sand is drawn as turf. So every number is given out here first.

**The rules**

1. A number is added here before any code uses it, in a change to `main` of its own. Branches do not hand out numbers.
2. Numbers are never reused, moved or removed, because tiles already published hold them. New ones go at the end.
3. A list cannot have holes. Whoever reaches `main` first adds every agreed name up to their own, also those of others.
4. Shaders name the numbers they mean, or a range with both ends (`m>=49&&m<=51`). Never `m>=49`: it takes in whatever comes next.
5. An agreed number needs the user's yes. Until then the tables say **proposed**, and work that depends on it waits.

**What the test checks, and what it does not.** `tests/shared-numbers.test.ts` compares the first three tables below with the lists of names in the code. It fails when a list has a name that is not here, or has it at another
place. It does not read the numbers written into shaders (`m==48`), Boston's own list, data files, or street bits. So a list and a shader can disagree
while it passes: with WS-MISSION's three put after golf's five and its shader lines left as they were, golf's rough was drawn as the dirt of a ball diamond (tried on 24 December 2026). Whoever adds a number searches the shaders and the data for it.

## Ground types

`MAT` in `tools/bake/bake.py`, `PAL` in `web/src/engine/ground.ts`. A byte: 255 at most.

Boston has a bake of its own, with **its own copy of the list**: `MAT` in `cities/boston/bake/bake.py`. It holds 0 to 40, the same names in the same order (compared on 24 December 2026), and the same shader draws it. The test does not
look at it. It needs no new names while Boston draws none of them, but what it has must stay as it is here.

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
| 48 | `infield` | on main |
| 49 | `turf` | on main |
| 50 | `shingle` | on main |
| 51 | `rough` | on main |
| 52 | `fairway` | on main |
| 53 | `green` | on main |
| 54 | `tee` | on main |
| 55 | `bunker` | on main |

48 is the dirt of a ball diamond, 49 artificial grass, 50 the stones of a creek (WS-MISSION); 51 to 55 are golf's (WS-GOLF).

**Settled on 25 December 2026** by the release the user merged (pull request 3). WS-GOLF and WS-MISSION had both begun at 48. This file had proposed golf first; the release put WS-MISSION's three first and moved golf to 51 to 55, and the
published map holds them so. They are permanent now.

The branches not yet on main (WS-PANDOSY, WS-NORTHEND, WS-BEACHES, `claude/rutland`) add no ground types and no things below (read from them on 25 December 2026). WS-BEACHES gives the spare byte of
7 (beach) a meaning: 0 sand, 1 stones.

## Things that stand about

`PROP` in `tools/bake/detail.py`, `KINDS` in `web/src/engine/props.ts`. The tile code has room for 63.

**They are not only in tiles.** WS-COURTS's `cities/kelowna/static/city/outdoors.json`, which is in git, holds them for its boats at their moorings: 1 (`launch`) and 2 (`yacht`). A new bake does not renew that file:
`tools/bake/outdoors.py` makes it. Both numbers are on main and stay, so nothing there has to change.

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
| 9 | `fence` | on main |
| 10 | `backstop` | on main |
| 11 | `goal` | on main |
| 12 | `mast` | on main |
| 13 | `dugout` | on main |
| 14 | `stand` | on main |
| 15 | `railing` | on main |
| 16 | `board` | on main |
| 17 | `bed` | on main |
| 18 | `lotlamp` | on main |

9 to 17 are WS-MISSION's, 18 is WS-MIDTOWN's. **Settled on 25 December 2026** in the same release: both had a `mast`. The floodlight of a playing field kept the name, and the lamp of a car park is `lotlamp` (this file had proposed `lotmast`).

## Wall colours

`TINT` in `tools/bake/solids.py`, read in `web/src/engine/buildings.ts`. The code names only 10 and up, and the test looks only at those. **The lower ones are taken all the same**, by the shader and by Boston's
bake, as bare numbers: 0 none, 1 gilded dome, 2 mirror glass, 3 white steeple, 5 ballpark green, 6 lit sign, 9 white structure. Nothing reads 4, 7 and 8; do not use them without adding them here.
From 128 the number is a colour from the map itself, not a name. Toronto's `bake.json` holds 16 (`sandstone`) as a bare number.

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
| 19 | `store` | on main |

## Street bits

The last byte of a street's points holds flags: 1, 2, 4 and 8 together the number of lanes, 16 one way, 32 a ramp or link, 64 drawn in detail (no edge lines), 128 inside a junction (no lines), in every neighbourhood and not only those drawn in detail once a map is baked with WS-JUNCTIONS. **No bit is free.**

WS-MIDTOWN gave bit 64 a second meaning: on a highway, no shoulders. It is on main since 25 December 2026. In the map published before that, 558 corners of highway in the two downtown tiles `-1_-1` and `0_-1` carried the bit already
(checked on 24 December), so wherever the present map still carries it there, Harvey Avenue downtown is drawn with wider lanes. **Neither the present tiles nor the picture
was checked for this.**
