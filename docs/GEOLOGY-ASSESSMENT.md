# Geology and natural features: what the valley's story can rest on

Assessment for Q066, [MAP-016](PRODUCT-BACKLOG.md#map-016--geological-and-natural-features). Made on 29 December 2026. Nothing in the application was changed.

Words used here: **tested** means that the data was fetched and counted for this document. **Read** means that only its entry in a catalogue or a search result was seen. **Judgement** is marked as such.

## What to know first

1. **The rock under the valley is open data and answers today.** The Province's bedrock map has 63 areas on our map, with age, kind of rock and name, under the Open Government Licence of British Columbia.
2. **It is coarse.** It says which rock a hill is made of, not where a cliff begins. It must not be read for one lot or one slope.
3. **What the ice left has no source that is both open and tested.** The silt benches of the glacial lake are what visitors see most of (judgement). The Province's layer of young sediments is "Access Only": not to be used. A federal map of Kelowna exists; its terms were not read.
4. **Named natural features have no good open list.** The Province's register of names is "Access Only". The Freshwater Atlas gives 13 points on the lakes, one waterfall and six rapids.
5. **The page can draw the outlines of the rocks, but not fill them.** A rock map without filled areas says little. The filled areas come first, and other items need them too.

## What the user has to decide

| Question | Suggested answer |
|---|---|
| Build the rock layer now? | Not yet: after filled areas exist in the overlays (SI-03). Until then, tell it on cards |
| Begin with six places that have a card already (Knox Mountain, Mount Boucherie, Giant's Head, Pincushion Mountain, Goats Peak, Skaha Bluffs)? | Yes: one line each on the rock, from the bedrock map, with its age and its source |
| Open the federal service of geological maps to this environment, so that the Kelowna map can be read? | Yes, when the item is taken up. Without it the benches cannot be told from a source |

## Sources

| Source | What is on the map | Licence | Tested |
|---|---|---|---|
| [Bedrock geology](https://catalogue.data.gov.bc.ca/dataset/bedrock-geology), `GEOL_BEDROCK_UNIT_POLY_SVW` | 63 areas | OGL-BC | yes, all fetched: 1.7 MB as sent; thinned to 40 m 591 kB, 257 kB compressed, before cutting it at the edge of the map |
| [Faults](https://catalogue.data.gov.bc.ca/dataset/geology-faults), `GEOL_FAULT_LINE` | 79 lines | OGL-BC | yes, all fetched, 44 kB. They are lines, so the overlays can show them as they are |
| [Quaternary alluvium and cover](https://catalogue.data.gov.bc.ca/dataset/geology-quaternary-alluvium-and-cover) | – | Access Only: **not to be used** | read |
| [Terrain inventory mapping](https://catalogue.data.gov.bc.ca/dataset/terrain-inventory-mapping-tim-detailed-polygons-with-short-attribute-table-spatial-view) | 130 areas: surveys of some hillsides, not of the whole map | OGL-BC | counted only |
| Surficial geology, Kelowna, 1:50,000, S. J. Paradis, 2009, Geological Survey of Canada, Open File 6146 | Kelowna only | not read | read: its host is not open to this environment |
| Geology, Okanagan Watershed, Geological Survey of Canada, Open File 6839 | the valley | not read | read |
| [Named points of the Freshwater Atlas](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-named-point-features) | 13 points on the lakes | OGL-BC | yes |
| [Obstructions of the Freshwater Atlas](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-obstructions) | 248: 166 sinkholes, 66 dams, 7 beaver dams, 6 rapids, 1 waterfall (B.X. Falls), 1 artificial and 1 deleted | OGL-BC | yes |
| [BC Geographical Names](https://catalogue.data.gov.bc.ca/dataset/bc-geographical-names) | – | Access Only: **not to be used** | read |

"Sinkhole" in the atlas marks where a stream goes into the ground on the map sheet. It is not a hole that somebody has seen, and must not be shown as one.

**What the bedrock map says here.** More than half of the extent of volcanic rock belongs to the Penticton Group, of the Eocene. The Chilcotin Group, younger basalt of the Miocene to Pliocene, has four areas. Beside them are intrusive rocks, mostly Jurassic to Eocene, and older pieces, some
of the Permian and before.

**At six places with a card**, looked up at the point of the card:

| Place | The map says | To the next kind of rock |
|---|---|---|
| Knox Mountain, Mount Boucherie, Giant's Head, Pincushion Mountain, Goats Peak | volcanic rocks of the Penticton Group, Eocene: between 56.5 and 35.4 million years old | 285 to 966 m |
| Skaha Bluffs | granodiorite, which cooled under the ground, Cretaceous: between 145.6 and 65 million years old | 778 m |

The Province's text says "undivided" for the first: several formations drawn as one. So a card can say "volcanic", and not which lava.

## What is left out, by rule

1. **Anything on reserve land, and any story or name of the syilx people**, until the communities have been consulted (PD-13). Many rocks, springs and canyons here have such a meaning, and an outsider cannot tell which. So a feature goes on the map only when a public body already
   presents it to visitors: a park page, a sign, a card that the map has.
2. **Caves, springs, hoodoos off a trail, places with fossils, nests or dens.** People damage what they can find.
3. **Names that insult.** One of the 13 points carries a word that is a slur for Indigenous people. A name from a list is read by a person before it goes on the map.
4. **No rating of danger.** Slides, falling rock and unstable banks belong to those who are answerable for them.

## Steps, in order

Each needs a yes of its own. None needs a map release.

1. **One line on the rock for places with a card**, the six above first, from the bedrock map. A card names the map and says how coarse it is. Done when each line matches the map at that point.
2. **The faults as an overlay** of lines. Cheap, but judgement: of little use to a visitor without the rocks beside it.
3. **Filled areas in the overlays** (SI-03), then the rock map with a legend of eight or fewer colours.
4. **The benches of the glacial lake**, once the federal map and its terms were read.

**Step 1, built on 30 December 2026** (Q078): a row "Rock" on the six cards, and the map it is from in the small print, with the word that it is coarse. All six points were looked up again on that day and agree with the table above. Knox Mountain had no card of its own, only its name on the map: it has a short one now. The names "Giants Head" and "Mount Boucherie" on the map open the card of the park or the hill they stand for. **At Skaha Bluffs two sources differ**: the map has granodiorite there, and the climbing guide [Mountain Project](https://www.mountainproject.com/area/105946462/skaha-bluffs) says "The rock is Gneiss". The card tells both and names both; who is right was not settled.
