# Watersheds: what an explorer can rest on

Assessment for Q046, [MAP-028](PRODUCT-BACKLOG.md#map-028--watershed-and-drainage-explorer). Made on 29 December 2026. Nothing in the application was changed.

Words used here: **tested** means that the data was fetched and counted for this document. **Read** means that only the page or the record about it was opened. **Judgement** is marked as such.

## What to know first

1. **There is one good source, and it is open.** The Province's Freshwater Atlas has the boundaries, the streams and the lakes of the whole map, under the Open Government Licence of British Columbia. It answers without a key.
2. **The path of water can be followed along the streams, without computing it from the ground.** Each stream carries a code that names the stream it runs into. A test script followed twelve points down to where they leave the map, through the right lakes, in about a second for all.
3. **The first stretch is an estimate.** From a point on a hillside to the nearest stream, the atlas says nothing. Half of 3,000 points taken at random are within 195 m of a stream, nine in ten within 566 m.
4. **Not all water reaches Okanagan Lake.** Lumby's goes north to the Shuswap River and the Fraser. Big White's goes to the Kettle River. This is the most telling thing that the explorer could show.
5. **The outlines need no change in the page.** The format of the overlays holds lines, and an outline is a line. Filled areas would need it extended.
6. **Water in pipes is not in the atlas.** In town, rain runs into storm drains. On Knox Mountain the nearest stream ends in the ground. An answer there must say so.

## What the user has to decide

| Question | Suggested answer |
|---|---|
| Outlines first, or the path of water first? | Outlines: they need one script and no change to the page |
| Which outlines? The atlas has 401 named watersheds that touch the map, one inside the other | The 68 whose creek runs straight into the Okanagan River or its lakes, without the Similkameen, which is far larger than the map. Then the Shuswap and the Kettle as two more |
| Show the watersheds that supply drinking water? 36 of them touch the map | Later, and with their date: they were set up in 1995 and 1996, and some communities have changed their source since |
| In town, where drains carry the water: say "not known", or follow the City's drains? | Say that drains carry it. The City's drains could be followed in Kelowna alone, and that is an item of its own |

## Sources

All come from the Province's map service, `openmaps.gov.bc.ca/geo/pub/wfs`, for the box of the map (49.42 to 50.41 north, 118.8 to 119.8 west). The licence is the one that the Province's catalogue gives.

| Source | Layer | In the box | Licence | Tested |
|---|---|---|---|---|
| [Named watersheds](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-named-watersheds) | `FWA_NAMED_WATERSHEDS_POLY` | 401, of which 239 wholly inside | OGL-BC | yes, all fetched |
| [Stream network](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-stream-network) | `FWA_STREAM_NETWORKS_SP` | 27,753 stretches of 10,019 streams | OGL-BC | yes, all fetched, and followed |
| [Lakes](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-lakes) | `FWA_LAKES_POLY` | 1,788 | OGL-BC | yes, for their names |
| [Assessment watersheds](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-assessment-watersheds) | `FWA_ASSESSMENT_WATERSHEDS_POLY` | 234 pieces that do not overlap | OGL-BC | fetched, not used |
| [Watershed groups](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-watershed-groups) | `FWA_WATERSHED_GROUPS_POLY` | 6: Okanagan, Kettle, Upper Shuswap, Similkameen, South Thompson, Nicola | OGL-BC | yes |
| [Community watersheds](https://catalogue.data.gov.bc.ca/dataset/community-watersheds-current) | `WLS_COMMUNITY_WS_PUB_SVW` | 36 | OGL-BC | yes |
| [Dams](https://catalogue.data.gov.bc.ca/dataset/bc-dams) | `WRIS_DAMS_PUBLIC_SVW` | 219 | OGL-BC | counted only |
| [Obstructions](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-obstructions) such as falls | `FWA_OBSTRUCTIONS_SP` | 250 | OGL-BC | counted only |
| [Flood plains, historical](https://catalogue.data.gov.bc.ca/dataset/mapped-floodplains-in-bc-historical) | `CWB_FLOODPLAINS_BC_AREA_SVW` | 4 | OGL-BC | counted only. It belongs to MAP-038, not here |
| [Water licences](https://catalogue.data.gov.bc.ca/dataset/water-rights-licences-public) | – | – | Access Only: **not to be used** | read |

The service was asked for 10,000 streams at a time, sorted by their number: three requests. It is to be asked by hand, about once a year.

**Largest watersheds** of those that run into the Okanagan River or its lakes, in square kilometres: Mission Creek 845, Vernon Creek 753, Trout Creek 746, Shingle Creek 299, Trépanier Creek 260, Lambly Creek 244, Mill Creek 224, Deep Creek 219, Equesis Creek 204, Whiteman Creek 203.

## The path of water, tried out

How it goes: take the nearest stream; go down it to its mouth; there, find the stream of the shorter code, and go on. The streams are drawn from mouth to source: 6,261 joins were compared, and none was the other way round.

| Point | To the nearest stream | Then | Leaves the map |
|---|---|---|---|
| Joe Rich | 487 m | Mission Creek, Okanagan Lake, Skaha Lake | south |
| McCulloch | 46 m | Hydraulic Creek and Mission Creek, Okanagan Lake, Skaha Lake | south |
| Rose Valley | 59 m | Rose Valley Lake, Faulkner Creek, Keefe Creek, Okanagan Lake, Skaha Lake | south |
| Ellison Lake | 346 m | Ellison, Wood, Kalamalka, Okanagan and Skaha Lakes | south |
| Oyama | 358 m | Kalamalka, Okanagan and Skaha Lakes | south |
| Polson Park, Vernon | 109 m | Vernon Creek, Okanagan and Skaha Lakes | south |
| Silver Star | 289 m | B.X. Creek, Swan, Okanagan and Skaha Lakes | south |
| Trout Creek above Summerland | 286 m | Okanagan and Skaha Lakes | south |
| Bench above Naramata | 395 m | Naramata Creek, Okanagan and Skaha Lakes | south |
| Lumby | 394 m | a creek that runs to the Shuswap River | **north** |
| Big White village | 300 m | Trapping Creek and the West Kettle River | south, **not by the Okanagan** |
| Knox Mountain | 240 m | a short stream that ends in the ground | does not |

Of 3,000 points at random, 2,492 left by the south, 334 by the north, 17 by a side, and 157 ended in a stream that joins no other. That is one point in nineteen: the page must have words for it.

The lakes and the creeks are the atlas's own names, found by its numbers and codes.

**What this does not tell.** The atlas has no pipes, ditches or canals of irrigation, though water is moved between creeks here. It says where a stream runs, not whether there is water in it: many are dry in summer. It says nothing of time or floods.

## How large it would be

| What | Kept to within | Size | Compressed |
|---|---|---|---|
| 68 outlines, as built | 20 m | 89 kB | 39 kB |
| All 401 | 30 m | 1,332 kB | 576 kB |
| All streams | 15 m | 1,577 kB | 600 kB |

All streams are too many for a phone that only wants one path. Judgement: the server should follow the path and send that alone, or the file should be cut by watershed.

## Steps, in order

Each needs a yes of its own. None needs a map release.

1. **Outlines as an overlay.** A script `cities/kelowna/bake/watersheds.mjs`, a file `cities/kelowna/static/city/o/watersheds.json`, a line in `o/meta.json` and a source record. Done when the outlines lie on the ridges of the drawn ground at ten places.
   **Built on 29 December 2026 ([Q051](WORK-QUEUE.md#q051))**, as two layers: the watersheds of 68 creeks, and the divides between 6 groups of rivers. 63% of the length of the creeks' outlines, and 72% of the divides, lies higher
   than the drawn ground 250 m to both sides; with the same lines moved 400 m aside, far less does. At the ten longest outlines, eight lie on a crest, one on a valley floor where the divide is flat, and one on a slope.
2. **"Where does this water go?"** A table of streams with what each runs into, baked by the same script; an answer on the card of a point, with the path drawn. It touches `web/src/live/overlays.ts` or a new file beside it, and the server if the path is followed there. The stretch to the first stream is marked estimated. Done when the twelve points above end as they do here.
   **Built in part on 29 December 2026 ([Q065](WORK-QUEUE.md#q065))**, for creeks and not yet for any point of the ground: a layer of 266 named creeks, each with a card that says which lakes it runs through, where its water goes and how much land
   drains into it. `cities/kelowna/bake/creeks.py` follows the streams as described here, and writes nothing unless ten places of the map still end where they should. Left out: 69 whose mouth is off the map or that end in the ground, 11 with
   more than a fifth of their length on reserves, 36 whose mark would stand on a reserve or at the edge, and 11 that seem to be named in nsyilxcən or run into such a creek (Equesis, Naswhito, Quilpituk, Skulaow, Isintok): those wait for a word with the communities. An answer for any point needs the streams themselves, about 600 kB.
3. **Names of the watershed on a creek's or a gauge's card**: which creek it belongs to, and how large its watershed is. It touches `web/src/live/water.ts` or its neighbour.
4. **Filled areas**, if the outlines alone do not read well. It extends the format of the overlays (SI-03), which other items need too.

## How it was counted

The layers were fetched on 29 December 2026 and read by a script that was not kept in the repository. The method above is complete enough to write it again. Distances are straight lines on the ground. Areas are the atlas's own.

**Step 3, built on 30 December 2026** (Q080): the card of each of the 24 gauges on a creek or river has a row "Watershed". It names the creek and the size of its watershed from the atlas, and the part above the gauge from the Water Survey's own list. Two sources stand against each other here, and they
agree: no part above a gauge is larger than its watershed by more than 0.1 km², and where a gauge stands at the mouth the two differ by under 3%. Only the survey's part is given at three gauges: Two Forty and Two Forty-One Creek, which have no area of their own in the atlas, and the Okanagan River, which goes on over
the border (how much of that the atlas counts was not looked into). The survey gives no area for B.X. Creek at the ranch park, so its card says that the part above the gauge is not known. Lakes have none. `node cities/kelowna/bake/gauges.mjs` makes the list again.
