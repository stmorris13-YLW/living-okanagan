# Farmland: what grows where, and who says so

Assessment for Q092, [MAP-024](PRODUCT-BACKLOG.md#map-024--agriculture-orchards-and-vineyards). Made on 30 December 2026. Nothing in the application was changed for it.

Words used here: **tested** means that the data was fetched and counted for this document. **Read** means that only the page, report or record about it was opened. **Judgement** is marked as such.

## What to know first

1. **No open source tells the crop of each field here.** The Province has surveyed it, field by field, but does not publish that data openly. The federal crop map is open by its record, but its pictures could not be opened from here.
2. **OpenStreetMap says what grows on 234 of 2,177 fields**, about 6% of the area. 216 of the 234 say grapes. 18 say anything else.
3. **The map very likely draws orchards as vineyards in Kelowna.** It has 2,016 ha of vineyard there. The Province counted 350 ha of grapes and 1,578 ha of tree fruit in 2014. Only 56 of the 2,016 ha are marked as grapes. Outside Kelowna and Lake Country the vineyards look sound. The laser survey bears it out: see [Kelowna's vineyards, measured](#kelownas-vineyards-measured).
4. **New data is on its way.** The Province surveyed the North Okanagan and the Okanagan-Similkameen in June and July 2026. The Central Okanagan is not among the surveys it lists.
5. **The seasons have a good source.** The Province gives usual blossom and harvest times for six fruits, by part of the valley. It has none for grapes.
6. **Farm gates have a good source in Kelowna, and none elsewhere.** The City's open list of business licences has 51 of the kind "Farm Retail".
7. **The crop of one field can point at one farmer.** The Province holds such figures back itself. The map should do the same, but for farms that sell to the public.

## What the owner has to decide

| | Question | Recommendation |
|---|---|---|
| 1 | May the map say what grows on a single field? | Only where the farm sells to the public and says so itself. Otherwise say it for a whole community or region |
| 2 | Which step first? | The farm gates of Kelowna: they need no map release, and are places one can go to |
| 3 | Which licences become marks? | Those that sell from a stand, shop or farm gate. Not those under a person's name, nor those that only sell to a distributor |
| 4 | Ask the Province for its survey data? It "may be available with certain restrictions through a terms of use agreement" | Not needed now. The user asked on 30 December 2026 why a letter at all, and the measuring below does most of what it was for. It cannot tell apples from cherries, nor what was replanted since 2018; only for that would the owner's own letter still be of use |
| 5 | What to do about Kelowna's vineyards? | Measured, all 593 between 0.3 and 12 ha. Draw those with tall plants as orchards at the next map release (237 by the first count, 215 by the one the map uses). The rest stay as they are, and no card, search result or sum may call them vineyards |
| 6 | Show the Agricultural Land Reserve? | Yes, as a layer that starts off, without the parts on First Nations' reserves until the communities were asked (PD-13) |
| 7 | Allow `agriculture.canada.ca` for this environment? | Yes. It decides whether the federal crop map is of use here |

## The sources of crops

The box of the map is 49.42 to 50.41 north and 118.83 to 119.80 west.

| Source | Date | In the box | Says the crop | Licence | Tested |
|---|---|---|---|---|---|
| Province, [Agricultural Land Use Inventory](https://www2.gov.bc.ca/gov/content/industry/agriculture-seafood/agricultural-land-and-environment/agricultural-land-use-inventories) | see below | Kelowna, North Okanagan, Okanagan watershed | yes, by field; published only as totals | none open: "may be available with certain restrictions" | reports read, data not to be had |
| Province, [tree fruit](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/crop-production/2025_tree_fruit_acreage_and_production_report.pdf) and [grape](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/crop-production/2025-grape-acreage-and-production-report.pdf) acreage reports | July 2026 | all, by region | yes, by region | the Province's copyright: facts only, with a link | read |
| Canada, [Annual Crop Inventory](https://open.canada.ca/data/en/dataset/ba2645d5-4458-414d-b196-6303ac06c1c9) | yearly, 2009 to 2025; British Columbia from 2011 | not counted | by squares of 30 m | OGL-Canada | record only |
| OpenStreetMap, by way of Overture | release of 16 December 2026, the one the map is made from | 454 orchards, 1,063 vineyards, 660 fields | on 234 | ODbL | yes, all fetched |
| Province, [Agricultural Land Reserve](https://catalogue.data.gov.bc.ca/dataset/alc-agricultural-land-reserve-polygons), `OATS_ALR_POLYS` | renewed four times a year | 179 areas | no | OGL-BC | yes, all fetched |
| City of Kelowna, [Agricultural Land Reserve](https://opendata.kelowna.ca/) and zoning (A1, A2) | updated by the City | 17 areas; Kelowna only | no | OGL-Kelowna, as its feed says | counted |
| Regional District of Central Okanagan, `www.rdcogis.com` | – | land reserve, zoning, future land use | no | none stated | list of layers read |
| Province, [Agriculture Capability](https://catalogue.data.gov.bc.ca/dataset/agriculture-capability-mapping) | maps of the 1960s to 1990s | not counted | no: what the soil could bear | OGL-BC | record only |

### The Province's inventory

Surveyors map the fields from pictures and check them from the road. For each field it holds the crop, how it is watered, and the farm's animals and sales.

| Area | Year | What is published |
|---|---|---|
| Okanagan watershed | 2006 to 2007 | nothing linked |
| [City of Kelowna](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/strengthening-farming/land-use-inventories/kelowna2014_aluireport.pdf) | 2014 | a report of 51 pages, with totals. Also maps of 2001 |
| [North Okanagan](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/strengthening-farming/land-use-inventories/rdno2014_aluireport.pdf) | 2013 to 2014 | a report with totals, and maps of animals and size of lots, not of crops |
| North Okanagan | fieldwork 15 to 26 June 2026 | a [public notice](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/strengthening-farming/land-use-inventories/media-releases/rdno_2026ali_publicnotice.pdf) |
| Okanagan-Similkameen, with Penticton, Summerland and Naramata | fieldwork 6 to 17 July 2026 | a [public notice](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/strengthening-farming/land-use-inventories/media-releases/rdos_2026ali_publicnotice.pdf) |

- **Not in the open.** Eleven searches of the Province's catalogue found no such record for the Okanagan. The map service lists no such layer.
- **The nearest relatives are locked.** Three records of farm use by lot, for Abbotsford, Surrey and Langley, are "Access Only", and their class is "Protected B".
- **The maps of 2001** colour single lots in Kelowna with grapes and cherries. They carry no licence and are 25 years old. They are not to be traced.
- A web search says that inventory data can be downloaded from the Province's map site. The page it quoted no longer exists, and that map site was not opened.

**Kelowna in 2014**, in hectares: apples 1,045, cherries 395, pears 95, peaches 23, other fruit about 20; grapes 350. There were 645 fields of tree fruit, half of them under 1.6 ha.

**It ages quickly.** In 2014 Kelowna had more than twice as much apple as cherry. For the insured farms of the whole Central Okanagan in 2026 it is the other way round: 4,045 acres of cherries and 2,447 of apples. A crop from 2014 must not be shown as today's.

### The federal crop map

- The record gives the Open Government Licence - Canada, squares of 30 m, and a target of at least 85% right. That is for the whole country. For orchards here it is not known.
- Half of Kelowna's fruit fields are under 1.6 ha. That is 18 such squares or fewer, many of them on an edge. Judgement: good for a sum by community, weak for a field.
- **Not known:** whether it tells apples from cherries. The list of its classes is on the host that was refused.

### OpenStreetMap, as the map uses it

`tools/bake/overture_layers.py` takes the class "orchard" or "vineyard". **It does not read the tags `crop`, `trees` or `produce`.** They are lost before the map is drawn. Fields of other kinds are drawn as grass.

| | Areas | Hectares | Crop known | Share of the area |
|---|---|---|---|---|
| Vineyard | 1,063 | 3,207 | 214, all grapes | 22% |
| Orchard | 454 | 1,560 | 13: apples 6, cherries 3, both 1, plums, hops and sea buckthorn 1 each | 3% |
| Farmland | 660 | 9,942 | 7: grapes 2, haskap, maize 2, grass, vegetables | 1% |

| Community | Orchard, ha | Vineyard, ha | of it marked as grapes |
|---|---|---|---|
| Kelowna | 257 | 2,016 | 56 |
| Lake Country | 524 | 398 | 100 |
| West Kelowna | 10 | 217 | 209 |
| Penticton | 135 | 218 | 214 |
| Summerland | 119 | 107 | 107 |
| Coldstream | 170 | 0 | – |
| Vernon | 114 | 5 | 0 |

**The doubt about Kelowna.**

- Orchard and vineyard together are 2,273 ha here, and tree fruit and grapes were 1,928 ha in 2014. The sum fits roughly. The split does not.
- Vineyards in Kelowna have not grown sixfold. The Province's grape report says that "all areas except Kelowna and Oliver have more insured acres than a decade ago".
- 652 of Kelowna's 662 vineyards were last edited in 2026.
- Judgement: most of the unmarked ones are orchards, drawn with rows of vines where trees should stand. Measured since: see below.

### Kelowna's vineyards, measured

Tested on 30 December 2026. The federal laser survey that the map uses already, flown in 2018 in this part of the valley, gives the height of what stands on each square metre. For every field of 0.3 to 12 ha, less 4 m at its edge, the share of ground with plants over 2.6 m was counted. Vines are kept lower than that; most fruit trees are not.

| Fields | Number | Tall plants on a tenth of the field or more |
|---|---|---|
| Grapes by their tag, outside Kelowna | 146 | 5% |
| Grapes by their tag, Kelowna | 19 | 21%, which is 4 fields |
| Orchards, Kelowna | 111 | 75% |
| Orchards, elsewhere | 264 | 46% |
| **"Vineyards" of Kelowna without a crop** | **593** | **40%: 237 fields, 689 of 1,591 ha** |

- **The 237 were most likely orchards in 2018.** Of fields known to grow grapes about one in twenty passes the same test, so a few of the 237 will be wrong.
- **The other 356 are open.** 170 (399 ha) had next to nothing over 1 m. 186 (503 ha) had low plants, which may be vines or young trees: a quarter of Kelowna's own orchards had few tall plants either.
- **It tells trees from vines, not one fruit from another**, and says nothing of what was replanted since 2018.
- No field was looked at in a picture or on the spot.
- **Counted again the same day, for the map: 215 fields, not 237** (631 of 1,560 ha, in 590 fields). The program of the first count was not kept. The new one, `cities/kelowna/bake/orchards.py`, gives the same for the fields whose crop is known (146 fields, 5%;
  19 fields, 4 of them; Kelowna's orchards 76%), so the test is the same. Where the other 22 went is not known. The map uses the 215. None lies on a reserve or within 60 m of one.

### The Agricultural Land Reserve

179 areas, 69,500 ha on the map, 9% of it. 8,900 ha of that lie on First Nations' reserves. Of the orchards and vineyards 96% or more is inside. Fields of the record: a number, the status "ALR", area and length. No owner, no crop. It says where farming is protected, not that anything is farmed.

## Does the crop of one field identify a farmer?

**Yes, often enough to matter.** A field is a fixed place, the lots are public, and neighbours know who farms them. What the crop adds is what somebody lives from.

- **The Province holds back.** Its tree fruit report says that data is "suppressed to protect the confidentiality of insured growers", where "a grower may be identified" by a rare crop, variety or area.
- **Rare crops stand out.** 13 of the 234 known fields are the only one of their crop in their community. One hop yard or one field of haskap is one person.
- **A few tags already name somebody.** Eight farm areas carry an operator and 21 a name; some are public bodies, others farms. The bake keeps the name of an area. Before any field gets a card, those have to be looked at.
- **Vineyards are half an exception.** 99 of the 216 fields marked as grapes have a winery's mark within 300 m. But near is not the same as belonging to it.

**Recommendation**

1. A field has no card and no crop by itself.
2. A crop is told for a community or region, and only from a source that gives it so, with its year.
3. A crop by field is told only for a farm that sells to the public and says on its own page what it grows. The mark stands at the stand or shop, not on the field.
4. Never: operators' names from tags, telephone numbers, licence numbers, yields, a map of rare crops, or a crop from a survey laid over a lot.
5. A farm that asks to be left out is left out. A closed one is taken off, as with the makers of wine.

## Seasons

**Blossom and harvest.** From the Province's [Tree Fruit Blossom & Harvest Schedule](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/crop-production/tree_fruit_blossom_and_harvest_schedule.pdf), a file of 2015. These are averages, and it says that they "may vary from year to year".

| Fruit | Central Okanagan: blossom | harvest | North Okanagan: blossom | harvest |
|---|---|---|---|---|
| Apricots | mid April | late July to early August | the same | the same |
| Peaches | late April | late July to August | the same | the same |
| Cherries | late April | early July to early August | the same | the same |
| Pears | late April | mid August to mid September | late April to early May | the same |
| Apples | late April to early May | September to late October | mid May | September to late October |

- Plums are given only for Osoyoos and Creston, which are off the map. **Penticton, Summerland and Naramata have no row**: they lie between the rows for Osoyoos and the Central Okanagan. Do not fill the gap by guessing.
- **Grapes:** no dates in the five Province documents that were searched for them. A web search quotes one estate that began on 4 September in a year not named. That is no source for a usual season.
- **Whether it blossoms today** has no open feed. The page can say "usually", never "now".

**What the map does already** (read in the code, not looked at on screen):

- `web/src/engine/sky.ts` moves leaf, autumn and spring by the day of the year, tuned on Boston. Its spring rises from 14 to 28 April and fades from 5 to 28 May. That fits the table for Kelowna.
- Rows of vines and fruit trees turn green and gold in `ground.ts`. They have no blossom.
- Orchard trees are baked as the kind "flowering". But `trees.ts` gives pink crowns to one tree in ten of every broadleaf kind, and mostly hides them while the tree is still bare. So an orchard does not blossom as one, though its trees are marked for it. No new bake is needed for that.

## Farm gates and markets

| Source | What it has | Licence | Tested |
|---|---|---|---|
| City of Kelowna, business licences, `OpenData_Planning_and_other`, layer 5 | 51 of the kind "Farm Retail", all with a place and a few words such as "fruit stand"; 13,203 licences in all. Changed July 2025 by its feed | OGL-Kelowna, as its feed says; the licence itself could not be opened | yes, all 51 read |
| Province, "Sites Registry (Open Government Licence)", HelloBC | 227 attractions, of them about 6 farms or orchards by their names, not counting makers of wine | OGL-BC | yes, by name |
| Overture places | 166 farms, 71 with a web page; 39 farmers markets; 51 shops for produce | CDLA-Permissive, a few Apache | counted |
| The map itself | 7 farmers markets, one with its days; 176 makers of wine, beer, cider and spirits; cards for Davison Orchards and the Gellatly Nut Farm | – | counted |

- **About 40 of the 51 would do** (judgement). At least four licences are in a person's name. One sells only to a distributor. Others are nurseries, hay and feed.
- **Overture's farms are not to be used as they are.** "Farm" there can be a home, a stable or an office. 95 have no web page. It can help to find a page for a farm that another source names.
- Outside Kelowna each farm needs its own page as source, read by a person. The few of HelloBC are the place to begin.
- The lists of the farmers market association and of the tourism offices were not opened.

## Steps, in order

Each needs a yes of its own. **Steps 1 to 4 were built on 30 December 2026** ([Q107](WORK-QUEUE.md#q107), [Q108](WORK-QUEUE.md#q108), [Q111](WORK-QUEUE.md#q111), [Q109](WORK-QUEUE.md#q109)), under other names than the table has:
`cities/kelowna/farms.json` by hand, `bake/farms.py` and `bake/farmland.py` in `cities/kelowna`, `web/src/live/farms.ts`. 40 farms are marks. Those under a person's name or a number were left out, and so were six that are no place to go to. The usual
seasons stand on the cards of fruit stands and markets in the north and the centre of the valley only: the Province's table has no row for Summerland, Penticton and Naramata. The edge of the farmland is simplified and stays 60 m off reserves, so it
is open there. Step 6 waits for the user.

| | Step | Files | Map release | Size |
|---|---|---|---|---|
| 1 | **Farm gates of Kelowna** as marks with a card: name, what it sells in the licence's words, "licensed as farm retail, as the City listed it on (date)", and "its season and hours are not known here" | `cities/kelowna/bake/listed.py`, `listed.json`, `tools/bake/outdoors.py`, `web/src/live/outdoors.ts`, `static/city/outdoors.json`, `registry/sources.json` | no | about 6 kB |
| 2 | **The usual seasons** as one line on the cards of farm gates that name their fruit, and of markets: "Cherries: usually early July to early August". From a table in a file of its own | new `cities/kelowna/static/farm.json`, `web/src/live/outdoors.ts` | no | 1 to 2 kB |
| 3 | **Blossom**: orchard trees bloom together, before their leaves, in spring. The card or the legend says that the look is representative | `web/src/engine/trees.ts` (SI-10) | no | under 1 kB |
| 4 | **The Agricultural Land Reserve** as an overlay of lines, started by hand like the watersheds, reserves cut out | new `cities/kelowna/bake/farmland.mjs`, `static/city/o/`, `registry/sources.json` | no | 103 kB, 43 kB compressed, kept to within 20 m |
| 5 | **Kelowna's vineyards measured**: done on 30 December 2026, see above | none in the application | no | – |
| 6 | **Orchards drawn as orchards** where step 5 says so: built by [WS-SKAHA](workstreams/WS-SKAHA.md), live with its map release. `crop` and `trees` are not read yet | `tools/bake/woods.py`, `tools/bake/bake.py`, `cities/kelowna/orchards.json` | **yes** | a few hundred bytes a tile, by the note in `woods.py`; not measured |
| 7 | **What grows here, by community**, from the Province's totals once the surveys of 2026 are out | a table beside `farm.json`, a card | no | about 1 kB |

- Step 1 is done when each mark was read by a person, none carries a person's name, and none stands on a reserve.
- Step 3 is done when one orchard was looked at in spring, summer, autumn and winter, near and far, on a phone and a computer. Harvest has no look of its own: say it in words, or it is one more thing drawn without a source. The same for a vineyard.
- Correcting OpenStreetMap itself would help everybody, but it is publishing. It is the owner's to do, field by field, with what they have seen.

## What was not opened, and why

| Address | What happened | What is missing for it |
|---|---|---|
| `agriculture.canada.ca`, `www.agr.gc.ca` | refused by this environment's network rules | the crop map itself, its classes, its accuracy for British Columbia, a tested sample |
| `www150.statcan.gc.ca` | refused | hectares by crop in the Census of Agriculture of 2021, which its record puts under OGL-Canada |
| `www.alc.gov.bc.ca` | refused | the commission's own page on the land reserve |
| `maps.gov.bc.ca`, `www.arcgis.com` | refused | the Province's map site, where inventory data may be |
| `bcfarmersmarket.org`, `www.tourismkelowna.com` | refused, or not found from here | lists of markets and farms, a second table of blossom |
| `overpass-api.de` | refused | OpenStreetMap at first hand; Overture's copy of 16 December 2026 served instead |
| `apps.kelowna.ca` | not tried again: 403 on 29 December | the text of the City's licence |
| `rdco.com`, `rdos.bc.ca`, `rdno.ca`, and the open data pages of the other towns | not tried: not allowed from here on 29 December | the regional farm plans; one search result quotes the Central Okanagan's of 2022 |
| The growers' guides `www.bctfpg.ca` and `bpg.bcwgc.org` | not tried | stages of growth of fruit trees and vines |

## How it was counted

- Fetched on 30 December 2026. The Province's layers came from `openmaps.gov.bc.ca/geo/pub/wfs`, OpenStreetMap from Overture's `base/land_use`, the City's from `geoportal.kelowna.ca`.
- Areas are in BC Albers, whole shapes that touch the box, but for the land reserve, which was cut at its edge. By community they are cut at the municipal border. The Province's copy of borders and reserves was used.
- [DISCOVERY-DATA.md](DISCOVERY-DATA.md) has 60,600 ha of land reserve: it leaves out reserve land. With that the two agree. Its "about 2% of orchard and field area" with a known crop agrees too; the 6% here counts vineyards as well.
- The 2014 inventory covers the land reserve in Kelowna, and lots outside it that had farm status, a water licence for farming or signs of farming. The map's figures are for the whole city.
- Insured acres are booked where a farm has its main office, and leave out 10 to 15% of fruit land and 10 to 14% of grapes. They show the trend, not the map.
- The scripts were not kept in the repository.
