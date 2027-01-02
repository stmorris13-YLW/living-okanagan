# Product backlog

The 74 enhancements that could take Living Okanagan toward the [product vision](PRODUCT-VISION.md), in seven permanent epics.

**An entry here is not permission to build it.** Work starts only when its row in the [work queue](WORK-QUEUE.md) says `authorised`. The numbers `MAP-001` to `MAP-057` and the epics are permanent: they
are never reused, renumbered or given another meaning. A new item takes the next number, with the user's yes. MAP-058 and MAP-059 came that way on 25 December 2026, MAP-060 to MAP-064 on 29 December,
MAP-068 to MAP-074 on 30 December. MAP-065 to MAP-067 were proposed the same day by the agent `world-scout`, from [what other cities have built](OTHER-CITIES.md).

## What is written where

| Question | Document |
|---|---|
| Why, and for whom | [PRODUCT-VISION.md](PRODUCT-VISION.md) |
| What an item is, its priority, and when it is done | this file |
| What it waits for, and why | [PRODUCT-DEPENDENCIES.md](PRODUCT-DEPENDENCIES.md). The "Depends on" row here repeats it in short |
| **Where** it is needed: regions, areas, how a place is assessed | [GEOGRAPHIC-PROGRAMME.md](GEOGRAPHIC-PROGRAMME.md), and compared with each other in [GEOGRAPHIC-OPPORTUNITIES.md](GEOGRAPHIC-OPPORTUNITIES.md) |
| What comes next, whether it is ready, and whether it is allowed | [WORK-QUEUE.md](WORK-QUEUE.md) |
| Who is working on what, and which files are theirs | `docs/workstreams/`, a file for each workstream, and `docs/WORKTREE-REGISTER.md` for the roles |
| The task itself, once there is one | a GitHub issue, made when it is about to be needed: see the [work queue](WORK-QUEUE.md#github-issues) |

`tests/product-backlog.test.ts` fails when an ID is missing or doubled, when a dependency or queue row names something that does not exist, or when these documents disagree.

Two older lists stay as they are. `ROADMAP.md` came with the engine and is about Boston. "Still to do" in [KELOWNA.md](KELOWNA.md) is the upkeep of the site; its neighbourhoods belong to MAP-011, its outlines, trees and lights to MAP-010.

## How to read it

**Priority**

- **P0, foundational**: needed to enable or safely support other capabilities.
- **P1, high value**: core improvements to the experience or its usefulness.
- **P2, significant expansion**: valuable capabilities that build on the foundations.
- **P3, advanced**: longer-term or more experimental.

**Effort**: S, M, L or XL. A rough size for planning, not a promise of time.

**Suitability**

- **autonomous**: an agent can build it from what is written here, once it is authorised and its hard dependencies are complete.
- **assessment first**: a written assessment comes before any code, and the user reads it.
- **human decision**: a question only the user can answer comes first. It is named under "Depends on".

**Status**: how far the **item** is: `proposed`, `in_progress`, `complete`, `deferred`, `rejected` or `superseded`, with the meanings of the [work queue](WORK-QUEUE.md#states). The stages in between, readiness and permission are
kept in the queue only. An item stays `proposed` while it is only being assessed, and is `complete` when all of its criteria are met. The index below has each item's status.

**What exists today** describes `main` at `ea37126`, which is the live site, unless it names a branch. It was read from the code and from what the workstreams wrote, on 25 December 2026, not looked at on screen. Look again before relying on it.

**Leads** under Data are kinds of source worth looking for. Nobody has tested them or read their terms unless the entry says so.

**For every item**, beside its own criteria: the checks in the protocol pass; other cities look and behave as before; new data has its source and licence recorded first; what is estimated or simulated says so; a failed
source leaves the rest working; and pictures by day and night, in summer and winter, and on a phone have been looked at, where anything drawn has changed.

## Regional delivery

How the items are divided over the eight [regions](GEOGRAPHIC-PROGRAMME.md#the-eight-regions). An item stays one item with one number. Where it is delivered in parts, each part is a **work package**: one capability in one region, with its own queue
row and its own yes, as the [programme](GEOGRAPHIC-PROGRAMME.md#how-regional-work-runs) says. This table says how an item is divided, not that anything is to be done.

| Items | Applies to | Delivered as |
|---|---|---|
| MAP-001 to MAP-003, MAP-005 to MAP-009, MAP-049 to MAP-051, MAP-053 to MAP-057 | the whole map | once. Tried out in a region outside Kelowna too, before it counts as done |
| MAP-004, MAP-044 | all regions | the capability once; then views and one flight for each region, when there is something to see (OPP-009) |
| MAP-010 | all 111 areas and the land between | one audit, reported by region. It is not divided |
| MAP-011 | REG-01 to REG-07; Big White in REG-08 | one community or neighbourhood at a time |
| MAP-012, MAP-045 | all regions | the capability once. The ground beneath it is better in some places than in others (OPP-001, OPP-805) |
| MAP-013 | Kelowna first, the others as records are found | one publisher at a time |
| MAP-014 | the lakes: REG-01 to REG-07 | one lake at a time, after one function for all levels. Skaha Lake first (OPP-701) |
| MAP-015 | all; REG-08 most | the method once, on a trial area |
| MAP-016 | all; REG-04, REG-06, REG-07 and REG-08 have the best-known features | one region's features at a time |
| MAP-017, MAP-019, MAP-021, MAP-023 | all regions | one source for all regions first, then what only one municipality has |
| MAP-020 | Kelowna first, then Vernon (REG-01), Penticton (REG-07) and West Kelowna (REG-04) | one town at a time, from what that town publishes |
| MAP-018 | REG-01 to REG-07 | one region's shore at a time, in the form of WS-BEACHES (OPP-007) |
| MAP-022, MAP-047 | all regions; those without a card first | one community at a time |
| MAP-024, MAP-025 | REG-01 to REG-07 | one source for all; then a bench or a road at a time |
| MAP-026, MAP-027, MAP-030, MAP-032, MAP-033, MAP-042, MAP-052 | all regions | once. Where a region has few or no instruments, it says so |
| MAP-028, MAP-029 | by watershed and by lake, not by region | one watershed or lake at a time |
| MAP-031 | where fires were: REG-03, REG-04, REG-07 and REG-08 above all | one fire at a time (OPP-403) |
| MAP-034, MAP-035, MAP-036 | all regions; three bus systems | once |
| MAP-037, MAP-038, MAP-039 | where an owner publishes; Kelowna's water and drains are there | one publisher at a time, after the user's decision |
| MAP-040 | Kelowna today; the others as data is found | one municipality at a time (OPP-012) |
| MAP-041, MAP-043 | all, as archives allow | one map or one place at a time |
| MAP-046, MAP-048 | to be decided with the item | one trial area |
| MAP-058 | every community the laser survey covers: 107 of the 111 areas | one region's communities at a time (OPP-001) |
| MAP-059 | all regions | one list for the whole map; then one publisher's outlines at a time (OPP-002) |
| MAP-060 | all regions | the capability once, with about 30 of the best-known places of all regions; then one region's places at a time |
| MAP-061, MAP-063 | the whole map | once |
| MAP-064 | Kelowna, where the landmarks without a source are | one neighbourhood at a time, downtown and its waterfront first |
| MAP-062 | all regions | one source and one rule for all; then one region at a time |
| MAP-065 | Kelowna first, where the towers and the City's survey are; then the other towns | the palette once; then about ten buildings at a time, downtown first |
| MAP-066 | the whole map | once |
| MAP-067 | all regions; kokanee where the Province counted them | the panel once, with one source at a time |
| MAP-068 | the whole valley, where stations stand at several heights | once |
| MAP-069 | REG-01 to REG-07 | the rule once, tried on one shore; then all beaches that have a card |
| MAP-070 | the whole map | once |
| MAP-071 | REG-01 to REG-07, along Okanagan Lake | once, for the whole lake |
| MAP-072 | all regions | once |
| MAP-073 | REG-01 to REG-07, first where a source gives the level | once |
| MAP-074 | all regions | once, after MAP-068 and MAP-069 |

## Index

### E01 — Map experience

Search, navigation, layer management, identification, saved locations, measurement, sharing, mobile interaction and guided exploration.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-001](#map-001--universal-map-search) | Universal map search | P0 | L | autonomous | in_progress |
| [MAP-002](#map-002--central-layer-management-interface) | Central layer management interface | P0 | L | assessment first | complete |
| [MAP-003](#map-003--universal-identify-and-information-panels) | Universal identify and information panels | P0 | L | assessment first | complete |
| [MAP-004](#map-004--camera-presets-and-navigation) | Camera presets and navigation | P1 | M | autonomous | in_progress |
| [MAP-005](#map-005--saved-locations-and-bookmarks) | Saved locations and bookmarks | P2 | M | autonomous | in_progress |
| [MAP-006](#map-006--distance-area-and-elevation-measurement) | Distance, area and elevation measurement | P2 | M | autonomous | in_progress |
| [MAP-007](#map-007--shareable-map-views-and-deep-links) | Shareable map views and deep links | P1 | M | autonomous | in_progress |
| [MAP-008](#map-008--mobile-interaction-improvements) | Mobile interaction improvements | P1 | L | assessment first | in_progress |
| [MAP-009](#map-009--guided-map-exploration) | Guided map exploration | P2 | M | assessment first | in_progress |

### E02 — Geographic completeness

Regional coverage, neighbourhood detail, terrain, buildings, shorelines, vegetation and geological features.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-010](#map-010--regional-geographic-coverage-audit) | Regional geographic coverage audit | P0 | M | autonomous | complete |
| [MAP-011](#map-011--neighbourhood-detail-expansion) | Neighbourhood detail expansion | P1 | XL | assessment first | in_progress |
| [MAP-012](#map-012--terrain-and-elevation-explorer) | Terrain and elevation explorer | P2 | L | assessment first | proposed |
| [MAP-013](#map-013--regional-building-intelligence) | Regional building intelligence | P2 | XL | assessment first | proposed |
| [MAP-014](#map-014--shoreline-and-lake-geography-improvements) | Shoreline and lake geography improvements | P1 | L | assessment first | in_progress |
| [MAP-015](#map-015--forest-and-vegetation-detail) | Forest and vegetation detail | P2 | L | assessment first | proposed |
| [MAP-016](#map-016--geological-and-natural-features) | Geological and natural features | P3 | L | assessment first | in_progress |

### E03 — Regional discovery

Parks, beaches, trails, cycling, community amenities, points of interest, camping, agriculture and tourism destinations.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-017](#map-017--regional-parks-and-conservation) | Regional parks and conservation | P1 | M | assessment first | in_progress |
| [MAP-018](#map-018--beaches-and-waterfront-discovery) | Beaches and waterfront discovery | P1 | M | assessment first | in_progress |
| [MAP-019](#map-019--hiking-and-walking-network) | Hiking and walking network | P1 | L | assessment first | in_progress |
| [MAP-020](#map-020--cycling-and-active-transportation) | Cycling and active transportation | P1 | L | assessment first | in_progress |
| [MAP-021](#map-021--community-amenities-and-facilities) | Community amenities and facilities | P1 | M | assessment first | in_progress |
| [MAP-022](#map-022--regional-points-of-interest) | Regional points of interest | P2 | M | assessment first | in_progress |
| [MAP-023](#map-023--camping-and-outdoor-recreation) | Camping and outdoor recreation | P2 | M | assessment first | in_progress |
| [MAP-024](#map-024--agriculture-orchards-and-vineyards) | Agriculture, orchards and vineyards | P2 | L | assessment first | in_progress |
| [MAP-025](#map-025--tourism-and-destination-discovery) | Tourism and destination discovery | P2 | L | assessment first | proposed |

### E04 — Environmental intelligence

Environmental conditions, location comparisons, watersheds, lake ecosystems, water quality, climate history, wildfire recovery, anomaly detection and seasonal simulation.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-026](#map-026--environmental-conditions-dashboard) | Environmental conditions dashboard | P1 | M | autonomous | in_progress |
| [MAP-027](#map-027--location-based-environmental-comparison) | Location-based environmental comparison | P1 | M | autonomous | in_progress |
| [MAP-028](#map-028--watershed-and-drainage-explorer) | Watershed and drainage explorer | P2 | L | assessment first | in_progress |
| [MAP-029](#map-029--lake-ecosystem-and-water-quality) | Lake ecosystem and water quality | P2 | L | assessment first | in_progress |
| [MAP-030](#map-030--historical-climate-explorer) | Historical climate explorer | P2 | L | assessment first | in_progress |
| [MAP-031](#map-031--wildfire-landscape-recovery) | Wildfire landscape recovery | P2 | L | assessment first | proposed |
| [MAP-032](#map-032--environmental-anomaly-detection) | Environmental anomaly detection | P2 | L | assessment first | proposed |
| [MAP-033](#map-033--seasonal-landscape-simulation) | Seasonal landscape simulation | P3 | XL | assessment first | proposed |

### E05 — Infrastructure and mobility

Transport, transit, roads, utilities, floodplains, stormwater, development activity and urban tree canopy.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-034](#map-034--regional-transport-network-explorer) | Regional transport network explorer | P1 | L | assessment first | in_progress |
| [MAP-035](#map-035--transit-network-and-service-coverage) | Transit network and service coverage | P2 | L | autonomous | in_progress |
| [MAP-036](#map-036--road-and-highway-infrastructure-explorer) | Road and highway infrastructure explorer | P2 | L | assessment first | in_progress |
| [MAP-037](#map-037--regional-utility-infrastructure) | Regional utility infrastructure | P2 | XL | human decision | proposed |
| [MAP-038](#map-038--floodplain-and-stormwater-geography) | Floodplain and stormwater geography | P2 | L | human decision | proposed |
| [MAP-039](#map-039--development-and-construction-tracker) | Development and construction tracker | P3 | XL | human decision | proposed |
| [MAP-040](#map-040--urban-tree-and-canopy-intelligence) | Urban tree and canopy intelligence | P2 | L | assessment first | in_progress |

### E06 — Digital twin experiences

Historical maps, seasonal and day/night experiences, geographic comparisons, automated flyovers, terrain cross-sections, street-level exploration, storytelling and scenario visualisation.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-041](#map-041--historical-map-time-machine) | Historical map time machine | P2 | XL | assessment first | proposed |
| [MAP-042](#map-042--daynight-and-seasonal-experiences) | Day/night and seasonal experiences | P2 | L | autonomous | in_progress |
| [MAP-043](#map-043--historical-geographic-comparison) | Historical geographic comparison | P2 | L | assessment first | proposed |
| [MAP-044](#map-044--automated-regional-flyovers) | Automated regional flyovers | P2 | M | autonomous | in_progress |
| [MAP-045](#map-045--interactive-terrain-cross-sections) | Interactive terrain cross-sections | P3 | L | autonomous | in_progress |
| [MAP-046](#map-046--immersive-street-level-exploration) | Immersive street-level exploration | P3 | XL | human decision | proposed |
| [MAP-047](#map-047--guided-regional-storytelling) | Guided regional storytelling | P2 | L | human decision | in_progress |
| [MAP-048](#map-048--scenario-based-environmental-visualisation) | Scenario-based environmental visualisation | P3 | XL | human decision | proposed |

### E07 — Data and platform foundations

Data provenance, freshness, confidence, coverage, reusable layer architecture, performance, monitoring, resilience and accessibility.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-049](#map-049--unified-data-provenance-framework) | Unified data provenance framework | P0 | M | assessment first | complete |
| [MAP-050](#map-050--data-freshness-and-health-indicators) | Data freshness and health indicators | P0 | M | autonomous | complete |
| [MAP-051](#map-051--observed-versus-estimated-visual-language) | Observed versus estimated visual language | P0 | M | assessment first | in_progress |
| [MAP-052](#map-052--data-coverage-and-confidence-indicators) | Data coverage and confidence indicators | P1 | L | assessment first | in_progress |
| [MAP-053](#map-053--layer-loading-and-rendering-optimisation) | Layer loading and rendering optimisation | P1 | L | assessment first | proposed |
| [MAP-054](#map-054--map-performance-monitoring) | Map performance monitoring | P1 | M | autonomous | in_progress |
| [MAP-055](#map-055--graceful-external-data-failure-handling) | Graceful external data failure handling | P1 | M | autonomous | in_progress |
| [MAP-056](#map-056--accessibility-and-keyboard-navigation) | Accessibility and keyboard navigation | P2 | L | assessment first | in_progress |
| [MAP-057](#map-057--reusable-regional-layer-architecture) | Reusable regional layer architecture | P0 | L | assessment first | complete |

### Added on 25 December 2026

Both belong to E02 — Geographic completeness. They stand here so that the numbers stay in order.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-058](#map-058--surveyed-ground-for-the-whole-region) | Surveyed ground for the whole region | P1 | L | assessment first | in_progress |
| [MAP-059](#map-059--places-and-their-official-boundaries) | Places and their official boundaries | P1 | M | assessment first | in_progress |

### Added on 29 December 2026

MAP-060 and MAP-062 belong to E03 — Regional discovery, MAP-061 to E01 — Map experience, MAP-063 to E06 — Digital twin experiences, MAP-064 to E07 — Data and platform foundations.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-060](#map-060--photographs-of-places) | Photographs of places | P1 | M | assessment first | in_progress |
| [MAP-061](#map-061--where-am-i) | Where am I | P1 | M | autonomous | in_progress |
| [MAP-062](#map-062--places-to-eat-and-stay) | Places to eat and stay | P1 | L | assessment first | in_progress |
| [MAP-063](#map-063--postcard-of-a-view) | Postcard of a view | P2 | M | autonomous | in_progress |
| [MAP-064](#map-064--a-source-for-every-landmark) | A source for every landmark | P2 | M | autonomous | in_progress |

### Added on 30 December 2026

Proposed by the agent `world-scout`. MAP-065 belongs to E02 — Geographic completeness, MAP-066 to E06 — Digital twin experiences, MAP-067 to E04 — Environmental intelligence.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-065](#map-065--recognisable-buildings) | Recognisable buildings | P1 | L | assessment first | proposed |
| [MAP-066](#map-066--when-the-sun-reaches-a-place) | When the sun reaches a place | P2 | M | autonomous | proposed |
| [MAP-067](#map-067--what-the-season-usually-brings) | What the season usually brings | P2 | M | assessment first | proposed |

### Added on 30 December 2026, from the user's session on local ideas

MAP-068 belongs to E04 — Environmental intelligence, MAP-069 and MAP-074 to E03 — Regional discovery, MAP-070 to E01 — Map experience, MAP-071 and MAP-073 to E06 — Digital twin experiences, MAP-072 to E05 — Infrastructure and mobility.
Two more ideas of that day, when the sun reaches a place and when the kokanee run, stand in MAP-066 and MAP-067 and are not repeated here.

| ID | Enhancement | Priority | Effort | Suitability | Status |
|---|---|---|---|---|---|
| [MAP-068](#map-068--above-the-cloud) | Above the cloud | P2 | L | assessment first | proposed |
| [MAP-069](#map-069--beaches-by-wind-and-sun) | Beaches by wind and sun | P2 | L | assessment first | proposed |
| [MAP-070](#map-070--what-am-i-looking-at) | What am I looking at | P2 | M | autonomous | proposed |
| [MAP-071](#map-071--the-lake-at-other-levels) | The lake at other levels | P2 | L | human decision | proposed |
| [MAP-072](#map-072--firefighting-aircraft) | Firefighting aircraft | P3 | M | assessment first | proposed |
| [MAP-073](#map-073--the-ice-age-lake) | The ice-age lake | P3 | L | assessment first | proposed |
| [MAP-074](#map-074--where-is-it-nice-right-now) | Where is it nice right now | P2 | M | assessment first | proposed |

## Items

### MAP-001 — Universal map search

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P0, L |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | Anyone can type what they are looking for and get there. One search finds places, streets, facilities, instruments, cameras and events, and says what each result is. |
| Scope | One index for everything that can be found; results grouped or labelled by kind; ranking that puts well-known and nearby things first; a sensible answer when nothing is found; the same behaviour by keyboard and touch. |
| Not included | Address-level geocoding, routing and directions, free-form questions, and sending what people type to an outside service. |
| What exists today | Search (key `/`) finds everything on the map that has a name: places, streets, areas, water, trails, runs and lifts, tours, live vehicles and events; also by kind ("wineries"), with a misspelling, or with a town after the name. [What it finds, and what it leaves out](SEARCH-QUERIES.md). Built by [WS-BATCH](workstreams/WS-BATCH.md), live since 29 December 2026. |
| Depends on | Hard: none. Soft: MAP-003, MAP-057. Shared: SI-01, SI-02 |
| Data | Uses what the map already holds. No new source. Closed or renamed places need a list that somebody keeps. |
| Technical | Extend `renderSearch()` in `web/src/ui/app.ts` and the `Poi` shape; no second index. Each result needs an identifier that stays the same between map releases, which MAP-007 relies on. |
| Existing work | Q006. WS-COURTS and WS-GOLF both changed search before it; the two are together on main. |
| To look at | Results list on a phone and a desktop; a query with no result; two places with one name; selecting a result flies there and opens its card. |

Accepted when:

- Every layer that holds named things is either found by search or listed as left out, with the reason
- A set of at least 30 typical queries, agreed beforehand, finds the right thing among the first three results
- Each result shows its kind, and its area where two share a name
- Works by keyboard alone and on a phone
- Boston and Seattle search as before

### MAP-002 — Central layer management interface

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P0, L |
| Status | complete |
| Suitability | assessment first |
| Value and outcome | People can see what the map can show, switch it on or off, and understand what each layer is, how it is known and how fresh it is. |
| Scope | One panel for all layers: groups that suit this region, a filter, presets for common purposes, a line on source, basis and freshness for each, and the remembered choice. |
| Not included | New data layers themselves; uploading one's own layers; editing data; a layer-ordering tool. |
| What exists today | The Layers panel (key `L`) says under each layer where it comes from, how it is known and how old it is, with every source, its link and licence a press away. It has a filter, presets with Undo, and groups that the city names itself; layers a city does not have can be hidden. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. In Kelowna so far; the other cities keep their list. Accepted by the user on 30 December 2026, after [the check of each criterion](TOP-PRIORITY-CHECK.md). |
| Depends on | Hard: MAP-049, MAP-051, MAP-057. Soft: MAP-050. Shared: SI-01, SI-03 |
| Data | Needs each layer's source record and health, which `registry/` and `/api/sources` already hold for feeds. |
| Technical | Extend `LAYERS` in `web/src/live/layers.ts` within the boundaries Q003 recommends. `LAYERS` is shared by every city: names and groups for this one belong in `city.json`. |
| Existing work | WS-GOLF added a layer in `layers.ts`; WS-COURTS draws marks for trails, courts and places to go that are not in the layer list. Both are on main. |
| To look at | Panel with all layers off, a few on and all on; phone and desktop; day and night backgrounds behind the panel. |

Accepted when:

- Every layer on the map can be found and switched in one place
- Each layer states its source and its basis, and its freshness or "not known"
- Saved choices of returning visitors survive the change
- A new layer can be added without editing the panel
- Other cities keep the layers and names they have

### MAP-003 — Universal identify and information panels

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P0, L |
| Status | complete |
| Suitability | assessment first |
| Value and outcome | Click anything and get the same kind of answer: what it is, what is known, how it is known, how old that is and who says so. |
| Scope | One panel shape for every kind of feature; a stated order for what a click selects when things overlap; basis, source and age in the same place on each; related actions; what is near. |
| Not included | New facts about features; editing; comments or reviews by visitors. |
| What exists today | In Kelowna everything one clicks opens the same card, with one line under the name for how it is known, how old that is and who says so; pressed, it lists every source. What a click selects, and in which order, is in [ARCHITECTURE.md](../ARCHITECTURE.md) and has a test. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. Highways, buses between towns, rail trails, airports, cycling routes and watersheds open the same card where they are pressed: built by [WS-CLARITY](workstreams/WS-CLARITY.md), live. The pipes do not, until PD-05 is decided. The other cities keep their cards. Accepted by the user on 30 December 2026, after [the check of each criterion](TOP-PRIORITY-CHECK.md). |
| Depends on | Hard: MAP-049, MAP-051, MAP-057. Soft: MAP-050. Shared: SI-01, SI-02 |
| Data | Needs source and basis for baked features, which today are described for the map as a whole and not for each feature. |
| Technical | **Start from `web/src/ui/place.ts`; do not write another card.** What remains is to bring live things, buildings and overlays to the same structure, and to state the picking order. Text from feeds goes through `textContent`, as now. |
| Existing work | WS-GOLF wrote the shared card; WS-COURTS's places use it. This item takes over from there and repeats none of it. |
| To look at | One panel of each kind side by side; overlapping features; a phone with the short and the opened form. |

Accepted when:

- Every selectable feature opens a panel with the same structure
- Basis and source are shown on each, or "not known"
- The picking order is written down and tested
- Overlay lines and areas that are drawn can be identified, or are listed as not selectable
- Keyboard focus enters and leaves the panel predictably

### MAP-004 — Camera presets and navigation

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | People reach a good view quickly and never feel lost. |
| Scope | Presets by region and theme, north and tilt controls that can be seen, a way back to the last view, a sense of scale and direction. |
| Not included | Free-flight or first-person modes (MAP-046); recorded flights (MAP-044). |
| What exists today | Named views in groups by region, a compass that is pressed for north, a scale that follows height and tilt, and Back to the view before a flight. Before that: smooth flights, key `N`, "Look the same way" at highway cameras, ambient mode. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. In Kelowna so far. |
| Depends on | Hard: none. Soft: MAP-010. Shared: SI-01, SI-08 |
| Data | None beyond the list of views. |
| Technical | Views live in `city.json`; controls in `web/src/engine/camera.ts` and the tool rail. The number of views is growing with each neighbourhood, so they need grouping. |
| Existing work | Every neighbourhood workstream adds views to `city.json`. Regroup them after those are merged, not during. |
| To look at | Each preset, day and night; compass and scale at three zoom levels. |

Accepted when:

- Presets are grouped and usable on a phone
- Compass and scale are visible and correct at every tilt
- "Back" returns to the previous view after a flight
- Every preset points at what its name says, checked on the released map

### MAP-005 — Saved locations and bookmarks

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | Residents keep the places they care about and return to them. |
| Scope | Save a place or a view with a name of one's own; rename, order and remove; export and import as a file. |
| Not included | Accounts, cloud sync, sharing of personal lists on the server. |
| What exists today | Views can be saved, renamed, put in order and removed (up to 100, kept in the browser). A card has a Save button: such an entry opens the place by its lasting id, or the view it was saved with once the place is gone. The list can be saved as a file and added on another device. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. |
| Depends on | Hard: none. Soft: MAP-001, MAP-007. Shared: SI-01 |
| Data | Only the visitor's own browser storage. Nothing personal leaves the device. |
| Technical | Extends `renderViews()`. Existing saved views must keep working. Saved places need the stable identifiers of MAP-001. |
| Existing work | Q006 gives each thing that search finds a name that lasts (`idOf`, `byId` and `lasts` in `web/src/ui/search.ts`). |
| To look at | Empty list, long list, and the list on a phone. |

Accepted when:

- A place or view can be saved, renamed and removed
- Lists saved before the change still open
- A saved place still resolves after a map release, or says that it is gone
- Nothing is sent to the server

### MAP-006 — Distance, area and elevation measurement

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | People can answer "how far, how big, how high" on the map. |
| Scope | Measure along a line, around an area, and the height at a point; metric first; copy the result. |
| Not included | Survey-grade measurement, legal boundaries, routing distance along roads. |
| What exists today | Building cards give height and ground elevation. The ruler by the compass measures a distance, an area or the height of the ground, and says how far off that may be; how the limits were checked is in [KELOWNA.md](KELOWNA.md#choices-worth-knowing). Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. |
| Depends on | Hard: none. Soft: MAP-051. Shared: SI-01, SI-04 |
| Data | The heights the map is built from. Their accuracy differs by place (about 10 m grid in most of the valley, finer where a laser survey is used), and this has to be said with the result. |
| Technical | Uses `en.city.height()` and `en.city.ground()` in the page. Where there is finer ground these answer from it, so test inside and outside such an area. |
| Existing work | Reads the ground height that WS-NORTHEND, WS-BEACHES and WS-KETTLE are changing. |
| To look at | Lines over hills and across the lake; labels readable by day, by night and on snow. |

Accepted when:

- Known distances between five checked pairs of points agree within 1%
- Elevation says which ground it was read from and its likely error
- Works by touch, and can be cancelled at any time
- Never presented as fit for navigation or building

### MAP-007 — Shareable map views and deep links

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | A link opens what the sender saw: the place, the view, the layers. |
| Scope | Links that carry view, selected feature, layers, time of day and season preview; a Share button; a good preview title. |
| Not included | A server-side link shortener; images made for each link. |
| What exists today | The address carries the view, what is open, the layers, the time of day and the season, and a Share button copies it. Old links still open. Who opens a link sees the sender's layers for that visit and can go back to their own. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. In Kelowna so far. |
| Depends on | Hard: MAP-001. Soft: MAP-002. Shared: SI-01 |
| Data | None. |
| Technical | The present form of the address must keep working. Features need identifiers that survive a map release (MAP-001, MAP-057). |
| Existing work | Q006 gives each thing that search finds a name that lasts, which a link can carry: `idOf` and `byId` in `web/src/ui/search.ts`. Touches `main.ts`. |
| To look at | Open shared links on a phone and a desktop. |

Accepted when:

- Old links still open the same view
- A new link restores view, selection and layers in another browser
- A link to something that no longer exists opens the view and says so
- No personal information is in the address

### MAP-008 — Mobile interaction improvements

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | The map is as useful on a phone, where many people will meet it, as on a desktop. |
| Scope | Touch targets, panels that leave the map visible, gestures, reading in sunlight, data use on a mobile connection. |
| Not included | A native app; offline maps. |
| What exists today | The page works on phones: a phone opening view, lighter quality tiers, panels at the foot. A card is short and opens, and the tour bar stays together. No systematic test on real devices has been recorded. |
| Depends on | Hard: none. Soft: MAP-002, MAP-003. Shared: SI-01 |
| Data | None. Needs real devices, or a person who has them. |
| Technical | The [list of faults](PHONE-FAULTS.md) is of emulated phones, with steps in order; the user tried the live map on their own phone on 29 December 2026, and it works. 9.0 MB was fetched before anything was shown, 7.0 MB of it the heights of the land; since 29 December 2026 those come after the first view (Q032). |
| Existing work | WS-GOLF changed the phone layout of cards and the tour bar in `style.css`. |
| To look at | Real iOS and Android phones where possible; otherwise emulation, and say so. |

Accepted when:

- A written list of faults by device, each fixed or put off with a reason
- Touch targets are at least 44 px
- The main tasks (search, layers, card, tour) can be done with one hand
- First view on a typical mobile connection is measured before and after

### MAP-009 — Guided map exploration

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | A first-time visitor learns what the map can do and finds something worth seeing within a minute. |
| Scope | A short introduction to the controls, suggested starting points for residents and for visitors, and hints that can be dismissed for good. |
| Not included | Narrated stories (MAP-047); recorded flights (MAP-044). |
| What exists today | A welcome message, a notice to accept, tours, and the ambient mode. No introduction to the tools. On `claude/intelligent-heisenberg-dmeyx9`, not live: someone new is asked where to begin, as a visitor, as a resident or alone, and after dark is offered the light of day (Q124). Hints about the tools are not part of it. |
| Depends on | Hard: none. Soft: MAP-002, MAP-004. Shared: SI-01, SI-12 |
| Data | None beyond existing views and tours. |
| Technical | Reuses the tour bar in `web/src/live/tours.ts`. Must not stand in the way of a visitor who arrives by a link. |
| Existing work | The Rail Trail branch changes `tours.ts`, which this would reuse. |
| To look at | First visit on a phone and a desktop. |

Accepted when:

- Can be skipped at once, and does not return
- Someone new can search, switch a layer and open a card after it
- Never appears over a shared link
- Works by keyboard and with a screen reader

### MAP-010 — Regional geographic coverage audit

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P0, M |
| Status | complete |
| Suitability | autonomous |
| Value and outcome | A factual baseline of what the map shows, where, and how well, so that later work goes where it is needed most. |
| Scope | For each of the 111 areas and the land between them: buildings and their heights, streets, trees, ground, water, places, instruments and close-up detail, each graded by source and method. A ranked list of gaps. |
| Expected output | A grade for each area and each of the seven [dimensions](GEOGRAPHIC-PROGRAMME.md#how-a-place-is-assessed), with what could not be measured as "unknown"; the areas by [region](GEOGRAPHIC-PROGRAMME.md#the-areas); the gaps ranked by region, each with its opportunity if there is one; which workstream's work each area has; a recommended order; missing and uncertain data; sources tested apart from leads. Made by a script that only reads, for one named map release and its checksum. |
| Not included | Closing the gaps; judging a neighbourhood workstream's finished work; new data. |
| What exists today | [The coverage audit](COVERAGE-AUDIT.md) grades 106 of the 112 areas and the four parts of the land between them, for ten kinds of thing, and ranks the gaps for residents and for visitors. Six areas that are reserves, or lie on one by a quarter or more, are left out, and so is reserve land in the others: their communities have not been asked yet ([the rule](GEOGRAPHIC-PROGRAMME.md#first-nations)). Measured on 2 January 2027 on the map `b09792fd81`. A script makes every grade again from the measures kept with it. |
| Depends on | Hard: none. Soft: MAP-049 |
| Data | The released map, `areas.geojson`, `bake.json`, the registry. Read-only checks of whether better public data exists count as leads until tested. |
| Technical | A script that only reads, and a report in `docs/`. The result depends on which map is measured: name the release and its checksum, and say which branches will change it. |
| Existing work | It measured areas that eight workstreams and Rutland were changing at the time, and marks such work as "under way" and not as a gap. On 29 December 2026 there was none to mark. |
| To look at | Look at a sample of ten areas on the map and compare with their grades. |

Accepted when:

- All 111 areas are covered, and none is guessed
- Every grade can be made again by running the script
- Gaps are ranked by effect on residents and on visitors
- Each suggested source is marked tested or not tested
- No application file changes

### MAP-011 — Neighbourhood detail expansion

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P1, XL |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Each community becomes recognisable to the people who live there: its landmarks, streets, buildings and paths. |
| By region | Three communities in three regions are suggested first: OPP-702, OPP-401 and OPP-101. Kelowna's next neighbourhoods are OPP-302. The communities outside Kelowna come first, Penticton before the others: the user's answer to PD-14 |
| Scope | Neighbourhoods **not yet taken by a workstream**, one at a time, in two streams: landmarks, and closer detail of buildings, streets and paths. Order set by MAP-010 and the user. |
| Not included | Areas that already have a workstream; photographic textures; private yards and interiors. |
| What exists today | Downtown and Pandosy Village are released. Seven further areas are built on branches: North End and Knox, Mission Creek, Midtown and Benvoulin, Kettle Valley, the beaches, Rutland, and golf courses across the valley. |
| Depends on | Hard: none. Soft: MAP-010, MAP-053, MAP-057. Shared: SI-05, SI-06, SI-08. Data: open data of municipalities other than Kelowna: not established |
| Data | City of Kelowna open data for Kelowna. Outside it, what each municipality publishes, and on what terms, is not established. The City's aerial photographs have no stated licence and are not used, not even to trace. Lead, 30 December 2026: Living Kansas City gives every house a roof form from a laser survey, with how well it fits ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Follows the pattern in `docs/KELOWNA.md` (`detail` in `bake.json`, `bake/landmarks.py`, `landmarks` in `city.json`). Each neighbourhood is its own workstream and its own register entry. |
| Existing work | **Largest overlap.** WS-PANDOSY, WS-NORTHEND, WS-MISSION, WS-MIDTOWN, WS-BEACHES, WS-KETTLE and `claude/rutland` deliver parts of it already. This item is only for what comes after them. |
| To look at | Day, night, summer, winter and a phone, beside the neighbouring area. |

Accepted when:

- One register entry for each neighbourhood, with its files
- Landmarks are modelled from published descriptions, and cards say what is representative
- Neighbouring areas and other cities bake as before
- Streets, trees and buildings do not overlap wrongly at the edges
- Every source is recorded with its licence before release

### MAP-012 — Terrain and elevation explorer

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | People can read the shape of the valley: how high, how steep, which way a slope faces. |
| Scope | Elevation, slope and aspect as optional layers with a legend; contours; height at the pointer. |
| Not included | Avalanche or landslide ratings; cross-sections (MAP-045). |
| What exists today | Real terrain for the whole map, cards with ground height, temperature and snow by height. No slope, aspect or contour layer. |
| Depends on | Hard: none. Soft: MAP-002, MAP-006. Shared: SI-03, SI-04, SI-10. Data: the laser survey covers 107 of the 111 areas; a source for the other four: not tested |
| Data | Terrain already in use. The federal laser survey (HRDEM, Open Government Licence - Canada) is read by WS-KETTLE for its area; tested on 25 December 2026, it covers 68% of the map and all areas but Lumby, Beaverdell, Carmi and Big White. |
| Technical | A shading mode in the ground shader or a draped picture. Both touch parts that several workstreams are changing. |
| Existing work | Ground height and its drawing are being changed by WS-NORTHEND, WS-BEACHES, WS-KETTLE and WS-MISSION. |
| To look at | Summits, benches, canyon walls and the lake shore; legible with snow on the ground. |

Accepted when:

- Elevation agrees with at least ten published heights, within a stated error
- Legend with units
- Accuracy is stated where the ground is coarse
- No measurable cost while switched off

### MAP-013 — Regional building intelligence

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P2, XL |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | Click a building and learn when it was built, what it is for and what is notable about it, where that is public. |
| Scope | Public facts for each building: use, storeys, year, heritage status, notable history. Height with its basis. |
| Not included | Owners' names, assessed values and anything about residents; interiors. |
| What exists today | Building cards give height, ground height and neighbourhood. The engine can show public records for each building (Boston does); this map has no such file. |
| Depends on | Hard: MAP-003, MAP-049. Soft: MAP-051. Shared: SI-02, SI-06. Data: building records: no source verified; reuse terms unknown |
| Data | No source of building records for the Okanagan has been verified. Whether BC assessment data may be reused at all has to be established first. Of the heritage registers, only Kelowna's was opened. Lead, 30 December 2026: "Hus för hus" in Stockholm says of each building where its year comes from, and gives only the decade for private houses; Kelowna's open heritage registry has 215 names and outlines, but no years ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Uses the engine's record layer (`r/meta.json`, `web/src/live/records.ts`). Fields of Boston's that show owners or values must stay unused. |
| Existing work | WS-PANDOSY and WS-MIDTOWN change how buildings are shaped; WS-GOLF changed how a building's card joins a place's. |
| To look at | Cards for a house, a tower, a heritage building and one with no record. |

Accepted when:

- Licence confirmed in writing in the registry before any data ships
- Height says measured, recorded or estimated for each building
- No personal information
- Where there is no record the card says so

### MAP-014 — Shoreline and lake geography improvements

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | The lakes, which the region is known for, look and behave as they do. |
| Scope | Shores of all lakes in the map, each at its own level; depth where it is published; shoreline types; islands, points and creek mouths. |
| Not included | Beaches, washrooms and launches (WS-BEACHES); docks and marinas (WS-COURTS); swimming advice. |
| What exists today | Okanagan Lake follows its gauge. Skaha Lake has a level, a shore and a river of its own since the map release of [WS-SKAHA](workstreams/WS-SKAHA.md). Wood and Kalamalka Lakes, one water, are drawn 1.5 m apart, and of 150 lakes surveyed by laser 113 are more than 1 m out: [the assessment](LAKES-ASSESSMENT.md). Depth is only an estimate from the distance to shore, and the page says so. A card tells a height above the lake the place is near, by its name, and none in the hills (Q101). Built by [WS-CLARITY](workstreams/WS-CLARITY.md) on 30 December 2026, live. |
| Depends on | Hard: none. Soft: MAP-010. Shared: SI-04, SI-05, SI-09. Data: lake depths: no source verified |
| Data | Lake level from the Water Survey of Canada, in use. Levels of 158 waters: the federal laser survey. Depth: scanned maps under the open licence of the Province, not opened yet ([sources](LAKES-ASSESSMENT.md#sources-tested)). |
| Technical | One lake level for the whole engine today. WS-COURTS and WS-BEACHES each need a level for each lake; that has to be one function, agreed before this starts. |
| Existing work | WS-BEACHES (shores, shallows), WS-COURTS (docks, lake level) and WS-MISSION (creek mouths, streams) are all at work here. **Assessment only until they are merged.** |
| To look at | Low, usual and high water; Skaha, Kalamalka and Wood lakes; winter ice on small lakes. |

Accepted when:

- Each named lake stands at its own level, with its source or "estimated"
- No water over dry land and no dry gaps at the shore, at the lowest and highest gauge readings of record
- Depths are shown only where a source gives them, otherwise marked as estimated
- Boston's sea is unchanged

### MAP-015 — Forest and vegetation detail

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | The change from sagebrush and pine to spruce and fir can be seen and understood. |
| Scope | Vegetation by zone and stand across the valley, sagebrush grassland, riparian woods, and a card or layer that explains the zones. |
| Not included | Street and park trees (MAP-040); burned areas (MAP-031). |
| What exists today | Forests follow the Province's ecosystem zones; number, height and species of trees are estimates. Knox Mountain has cover and individual crowns, and Mission Creek its woodland. |
| Depends on | Hard: MAP-054. Soft: MAP-010. Shared: SI-05, SI-06, SI-10. Data: forest inventory beyond what is in use: not tested |
| Data | Provincial ecosystem zones and ESA land cover (2020), both in use. Canopy height data used by WS-NORTHEND is CC BY 4.0 and needs its credit. Better forest inventory data is a lead, not tested. |
| Technical | More trees cost frame time and download. Measure first (MAP-054). |
| Existing work | WS-NORTHEND (`cover.py`, `crowns.py`), WS-MISSION (`forest.py`) and WS-KETTLE (`trees.py`). |
| To look at | Lake shore to summit, in four seasons. |

Accepted when:

- Zones can be told apart and are explained
- What is surveyed and what is estimated is said
- Frame rate and download stay within the limits MAP-053 sets
- Logged and burned land is not shown as standing forest without a note

### MAP-016 — Geological and natural features

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P3, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | The valley's origin becomes visible: glacial lake benches, volcanic hills, canyons and springs. |
| Scope | Named natural features with short explanations; an optional geology layer. |
| Not included | Mineral claims, hazard ratings, locations of sensitive or sacred sites. |
| What exists today | Names of 36 peaks and 29 lakes. No geology. |
| Depends on | Hard: none. Soft: MAP-003, MAP-049. Shared: SI-02, SI-03, SI-05. Data: bedrock geology: tested, open. Decisions: PD-09 |
| Data | The Province's bedrock map (63 areas) and faults (79 lines) are open and tested. What the ice left has no source that is both open and tested. [The assessment](GEOLOGY-ASSESSMENT.md). |
| Technical | Fits the overlay format (`o/<id>.json`) if areas are supported; today it holds lines and dots. |
| Existing work | WS-NORTHEND describes Knox Mountain; WS-MISSION describes Scenic Canyon. |
| To look at | Layer with its legend over terrain; five feature cards. |

Accepted when:

- Every explanation names its source
- Features are placed from a source, not from memory
- Sensitive sites are left out by a stated rule

### MAP-017 — Regional parks and conservation

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Residents and visitors see which land is protected, by whom, and what can be done there. |
| Scope | City, regional and provincial parks, protected and conservation areas across the valley, with manager, rules in brief and an official link. |
| Not included | Trail detail (MAP-019), camping (MAP-023), live closures unless a feed is verified. |
| What exists today | Parks are drawn and named from OpenStreetMap. Neighbourhood workstreams give cards to parks in their areas. 44 parks of Lake Country and Coldstream have a card that names who looks after them (Q025, by [WS-BATCH](workstreams/WS-BATCH.md), live). 22 of the 25 provincial parks, ecological reserves and protected areas on the map have one that names BC Parks (built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026); Ellison, Kekuli Bay and Campbell-Brown wait for the user. The cards of Bear Creek and Fintry parks, Fintry Protected Area, Raymer Bay and Traders Cove say what is there ([the list](WESTSHORE-PLACES.md), Q121), built on 30 December 2026, live. No layer of protected areas. |
| Depends on | Hard: none. Soft: MAP-002, MAP-003, MAP-010. Shared: SI-02, SI-03, SI-08. Data: official park boundaries: the Province's answered, terms not read; others not tested |
| Data | [The report of Q008](DISCOVERY-DATA.md): the Province's open list of local and regional parks covers the region, and names who manages each. Park boundaries in OpenStreetMap and Overture, in use. |
| Technical | A layer on the MAP-002 foundation and cards in the shared form. One park has one card, whichever workstream wrote it. |
| Existing work | WS-MISSION (regional park), WS-NORTHEND (Knox Mountain), WS-BEACHES (beach parks), WS-PANDOSY (Gyro). Cards made there are kept. |
| To look at | Valley view with all parks; a card for each kind. |

Accepted when:

- Each park shows its manager and a link, or "not known"
- Boundaries name their source
- No park has two cards or two names
- Rules are quoted from an official page with the date read

### MAP-018 — Beaches and waterfront discovery

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People find a beach that suits them: sand or stones, washrooms, dogs, boat launch. |
| Scope | Finding and comparing public beaches and waterfront access along all lakes in the map, using shapes and facts that exist. |
| Not included | Drawing Kelowna's beaches, washrooms and launches, which WS-BEACHES does; lifeguard or water-safety advice. |
| What exists today | Six public beaches of Penticton have a card, each saying what is not known, such as lifeguards and washrooms. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. Sudbury Beach waits for the user. In Kelowna 11 beaches and shores and 10 washrooms have a card (WS-BEACHES, on main). West Kelowna's 17 public beaches and 2 boat launches have a card each, from the City's own page of each (Q099). Vernon, Coldstream and Kalamalka Lake Park have 10 beaches and 3 launches with a card (Q100). Built by [WS-CLARITY](workstreams/WS-CLARITY.md) on 30 December 2026, live. The west shore from Bear Creek to Killiney Beach has 4 beaches and 2 boat launches with a card ([the list](WESTSHORE-PLACES.md), Q121), built on 30 December 2026, live. |
| Depends on | Hard: none. Soft: MAP-002, MAP-003, MAP-010, MAP-029, MAP-051. Shared: SI-02, SI-07, SI-08, SI-09. Data: beach facts outside Kelowna: not collected |
| Data | Facts for beaches outside Kelowna are not collected. Water quality for swimming: see MAP-029. |
| Technical | A view over facts held by WS-BEACHES; agree on their format with it before starting. |
| Existing work | **WS-BEACHES owns the subject in Kelowna.** This item adds finding and comparing across the region, after it is merged. |
| To look at | List and map together on a phone. |

Accepted when:

- Beaches in every lakeside community in the map are listed, or the gap is stated
- Facilities shown are sourced and dated
- Private shore is never shown as public
- No beach is drawn or described twice

### MAP-019 — Hiking and walking network

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People choose a walk by length, climb and surface, and see where it goes. |
| Scope | A connected network of hiking and walking trails, with length, climb, surface and managing body, and a profile for each. |
| Not included | Turn-by-turn navigation, conditions reports by visitors, difficulty ratings of our own making. |
| What exists today | Paths are drawn, and 370 named trails have marks and cards. 24 say the length that their owner gives, all of the Central Okanagan district; [elsewhere it waits](DISCOVERY-DATA.md). Each card shows the climb and the heights along the trail, reckoned from the ground of the map and marked as estimated (Q103, by [WS-CLARITY](workstreams/WS-CLARITY.md), 30 December 2026, live). |
| Depends on | Hard: none. Soft: MAP-002, MAP-010, MAP-012. Shared: SI-04, SI-07, SI-12. Data: official trail data: not tested |
| Data | OpenStreetMap by way of Overture, in use. Official trail data of the authorities: leads, not tested. Unofficial trails exist in the map data and need a rule. |
| Technical | Starts from `outdoors.json` and `web/src/live/trails.ts`. Length and climb are computed from the ground heights. |
| Existing work | **WS-COURTS drew the trails.** The line and tour of the Okanagan Rail Trail are on `claude/nice-newton-yh9198`. WS-NORTHEND keeps Knox Mountain's trails on the slope, and WS-MISSION has the Greenway. |
| To look at | A long trail over hills; labels at three zoom levels; snow cover. |

Accepted when:

- Trails join where they join on the ground
- Length agrees with official figures for ten trails, within 5%
- Climb is marked as estimated
- Trails on private or closed land follow a written rule

### MAP-020 — Cycling and active transportation

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Residents see where they can ride safely; visitors find the well-known routes. |
| Scope | Protected lanes, painted lanes, shared paths and rail trails as one layer, by type, with gaps visible. |
| Not included | Route planning; live counts unless a source is verified; mountain-bike ratings. |
| What exists today | **Kelowna**: four layers from the City's list, by kind, with a card for each line that names its street where the City does, a key on the map and a press "By bicycle" that shows them with the rail trails (Q042, Q114). **Penticton**: the City's lanes on streets, with their names, and a fifth layer for streets shared with cars; no paths, as its list has none (Q116). **Vernon**: shared paths and one short lane apart from traffic, from Statistics Canada; not its lanes on streets (Q115). The last two are by [WS-AUDIT](workstreams/WS-AUDIT.md), on main since 31 December 2026 (UTC, pull request 118). **Elsewhere**: only paths and named trails as OpenStreetMap has them, with no kinds and no painted lanes. Skateparks and bike tracks have marks. |
| Still to do | **Vernon's lanes on streets** (Q115), once the user has seen whether the City's catalogue has them and has accepted its terms; **Penticton's paths**, for which no list with kinds was found; **West Kelowna** (Q117), which needs its own yes and a source. |
| Depends on | Hard: none. Soft: MAP-002, MAP-010, MAP-019. Shared: SI-03, SI-07, SI-12. Data: municipal cycling networks: tested, [CYCLING-SOURCES.md](CYCLING-SOURCES.md) |
| Data | Kelowna's and Penticton's open lists and Statistics Canada's paths of Vernon, in use. What was found for the three towns, with terms and counts: [CYCLING-SOURCES.md](CYCLING-SOURCES.md) |
| Technical | Uses the same line format as MAP-019; do not make a second. |
| Existing work | The Okanagan Rail Trail is on main: its line, checked against the City's kilometre markers, and a tour of nine stops. WS-COURTS and Rutland hold bike tracks, on main too. |
| To look at | City, valley and a corridor view. |

Accepted when:

- Types are told apart without relying on colour alone
- Each stretch has a type or is marked unknown
- The network can be followed from one community to the next
- Rail trails appear once, from their workstream

### MAP-021 — Community amenities and facilities

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | New and existing residents find libraries, schools, clinics, arenas and public washrooms. |
| Scope | Public facilities across the region by kind, with name, operator and link. |
| Not included | Private businesses in general, reviews, live availability, emergency directions. |
| What exists today | Many are searchable from the map data. Marks show courts, arenas, markets, skateparks and dog parks. Libraries, community halls and schools have marks since Q041, and six recreation centres and public pools have cards. |
| Depends on | Hard: none. Soft: MAP-002, MAP-003, MAP-010. Shared: SI-02, SI-07. Data: municipal facility lists: not tested |
| Data | OpenStreetMap and Overture, in use; quality by community not measured. Municipal facility lists: leads, not tested. Lead, 30 December 2026: Living Kansas City marks fire halls and police stations; the Province's open list First Responders has 60 records within the map ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Extends the outdoors data and its marks. Kinds are data, not code. |
| Existing work | WS-COURTS (`outdoors.json`: courts, arenas, markets) and WS-MIDTOWN, WS-MISSION (recreation centres). |
| To look at | Dense downtown and a small community. |

Accepted when:

- Each kind says how complete it is by community
- Closed facilities are left out by a kept list
- Hours are shown only with a source and date
- Symbols are told apart by shape

### MAP-022 — Regional points of interest

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | The things people ask about are on the map, once each and with something worth reading. |
| Scope | Museums, viewpoints, public art, heritage places and attractions across the valley, with rules for what is included. |
| Not included | Paid placement, reviews, general shops; places to eat and stay (MAP-062). |
| What exists today | 87 landmarks with cards, nearly all in Kelowna. Others are names only. Bear Creek's canyon and Fintry's manor house, octagonal barn and waterfall have a card ([the list](WESTSHORE-PLACES.md), Q121), built on 30 December 2026, live. |
| Depends on | Hard: none. Soft: MAP-002, MAP-003, MAP-010. Shared: SI-02, SI-08. Data: rights to descriptions. Decisions: PD-09 |
| Data | Published descriptions, credited. Wikipedia text is supported by the engine. |
| Technical | Landmarks live in `city.json`. That file is growing quickly and every workstream edits it; assess whether they should have a file of their own. |
| Existing work | Every neighbourhood workstream adds landmarks. |
| To look at | Labels do not crowd at any zoom level. |

Accepted when:

- Written rules for inclusion
- Every community in the map has at least its main points of interest, or the gap is stated
- No duplicates between landmarks, map data and marks
- Credits on every text

### MAP-023 — Camping and outdoor recreation

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Visitors and residents find where to camp, launch, fish and ski. |
| Scope | Campgrounds, recreation sites, launches and ski areas with operator, season and booking link. |
| Not included | Booking, availability, fishing regulations beyond a link. |
| What exists today | Big White is drawn with lifts and runs. Campgrounds from the map data have marks, with private member camps left out. Four of the six provincial campgrounds say when they open, what is there and where to book; Ellison and Kekuli Bay have a plain mark until the user has spoken with the Okanagan Indian Band. |
| Depends on | Hard: none. Soft: MAP-002, MAP-010, MAP-017. Shared: SI-02, SI-07. Data: provincial recreation sites: answered, terms not read; campgrounds: not tested |
| Data | OpenStreetMap and Overture, in use. The Province's recreation sites were fetched on 25 December 2026 (137 outlines on the map); their terms were not read. Provincial campgrounds: a lead, not tested. |
| Technical | Another kind in the outdoors data. |
| Existing work | WS-COURTS marks campgrounds. WS-BEACHES has boat launches on hold. |
| To look at | Valley view and a campground card. |

Accepted when:

- Operator and season for each, or "not known"
- Links go to the official booking page
- Private and closed sites are left out
- Fire bans are linked to the official page and never stated by us

### MAP-024 — Agriculture, orchards and vineyards

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | The working landscape is legible: what grows where, and when. |
| Scope | Crops by field where known, the seasons of an orchard and a vineyard, farm gates and markets. |
| Not included | Yields, farm finances, anything that identifies a private operator who does not sell to the public. |
| What exists today | Orchards and vineyards have their own ground and rows. 181 makers of wine, beer, cider and spirits have marks, and so have farmers markets. 40 farm stands of Kelowna, from the City's licences, are a layer; the usual harvest of five fruits stands on their cards and those of markets; the edge of the land kept for farming is a layer; orchards blossom in spring. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. The crop of a field is still not known. 215 fields that the laser survey makes likely orchards are drawn as such by [WS-SKAHA](workstreams/WS-SKAHA.md) (Q119), with its map release. |
| Depends on | Hard: none. Soft: MAP-002, MAP-010, MAP-051. Shared: SI-02, SI-05, SI-07, SI-10. Data: crops by field: not tested |
| Data | Orchard and vineyard outlines from OpenStreetMap, in use. Crop data by field: leads, not tested. [The assessment](FARMLAND-ASSESSMENT.md) of 30 December 2026: no open source gives the crop of a field, and many orchards of Kelowna are very likely drawn as vineyards; farm gates come first. |
| Technical | Seasonal looks need the ground shader, shared with five workstreams. |
| Existing work | WS-COURTS holds the makers of wine and drink. |
| To look at | One orchard and one vineyard in four seasons. |

Accepted when:

- Crop is stated only where a source gives it
- Blossom, leaf, harvest and winter are recognisable, and marked representative
- Closed makers are kept off

### MAP-025 — Tourism and destination discovery

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | Visitors plan a day: what to see, in which season, near what. |
| Scope | Themes and seasonal suggestions built from places already on the map. |
| Not included | Advertising, booking, sponsored ranking, accommodation prices. |
| What exists today | Views, landmarks and tours. Three tours for visitors by theme, and one by season, January in the valley (8 stops, Q144), on `claude/bold-turing-e3ksdi`, 1 January 2027, not live. |
| Depends on | Hard: none. Soft: MAP-002, MAP-009, MAP-022. Shared: SI-02. Data: event listings: no feed verified |
| Data | Places from MAP-017 to MAP-024. Event listings: no feed verified for this region. Lead, 30 December 2026: Living Windsor-Essex reads its tourism board's calendar, and Living Eindhoven, whose calendars forbid that, shows permits and entries checked by hand; no feed with terms was found here ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Lists in data over existing places; no new kind of place. |
| Existing work | Builds on WS-COURTS and WS-GOLF. Overlaps none. |
| To look at | Summer and winter lists on a phone. |

Accepted when:

- Every suggestion opens an existing place card
- Seasonal suggestions disappear out of season
- How suggestions are chosen is stated
- No paid content; some of the map's sources forbid commercial use

### MAP-026 — Environmental conditions dashboard

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | One look answers "what is it like out there": weather, air, lakes, snow, fire and roads. |
| Scope | A summary of present conditions for the valley, with each figure linked to its instrument on the map and its age shown. |
| Not included | Forecasts of our own, health or safety advice, replacing official warnings. |
| What exists today | In Kelowna the Instruments panel (key `I`) is "Conditions now": alerts, wildfires, lightning and highways with their official pages, then what the instruments say, each figure with its age and source; what is late or silent says so. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. The other cities keep the Instruments panel. |
| Depends on | Hard: MAP-003, MAP-050. Soft: MAP-002, MAP-051. Shared: SI-01 |
| Data | Feeds already in use: Environment Canada, Water Survey of Canada, provincial snow stations, BC Wildfire Service, DriveBC. |
| Technical | Extend `web/src/ui/readings.ts`; no second panel. Figures say observed or estimated in the MAP-051 form. |
| Existing work | None active. The instruments work is finished and on main. |
| To look at | A normal day, a day with alerts (from saved data) and a failed feed. |

Accepted when:

- Every figure shows its age and source
- A silent feed shows as such, not as an old number without a note
- Each figure leads to its place on the map
- Alerts link to the official page
- Fits a phone without sideways scrolling

### MAP-027 — Location-based environmental comparison

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | People compare two places: is it warmer in Penticton, clearer in Vernon, snowier at Big White? |
| Scope | Two or three chosen places side by side: temperature, wind, air, snow, height. |
| Not included | Property or liveability scores, rankings of communities. |
| What exists today | Two or three places side by side in the same panel: temperature, wind, air, snow and height, each with the station that speaks for it and how far away that is, or a word that none is near enough. How near is near enough stands in `web/src/live/conditions.ts`. Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. In Kelowna so far. |
| Depends on | Hard: MAP-026, MAP-051. Soft: MAP-052. Shared: SI-01 |
| Data | Same feeds as MAP-026. Distance to the nearest station varies and decides how far a figure can be trusted. |
| Technical | Uses `web/src/live/field.ts`, which already leaves blank what nobody measures. |
| Existing work | None known. |
| To look at | Valley floor against mountain; two places that share a station. |

Accepted when:

- Each figure names its station and how far away it is
- Where no station is near enough it says so
- Estimated and observed figures look different
- Units follow the city's setting

### MAP-028 — Watershed and drainage explorer

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People see where the water of a place comes from and where it goes. |
| Scope | Watershed boundaries, the creeks in each, and the path of water from a chosen point to the lake. |
| Not included | Flood prediction (MAP-038), water licences. |
| What exists today | Creeks and 25 gauges are on the map. Two layers show the watersheds of 68 creeks and the divides between the rivers, and 266 creeks have a card that says where their water goes. [The assessment](WATERSHEDS-ASSESSMENT.md) has the next steps. |
| Depends on | Hard: none. Soft: MAP-003, MAP-012. Shared: SI-03, SI-04, SI-09. Data: watershed boundaries: tested, open |
| Data | The Province's Freshwater Atlas: 401 named watersheds and 27,753 stretches of stream touch the map, under its open licence ([the assessment](WATERSHEDS-ASSESSMENT.md)). Lead, 30 December 2026: Living Phoenix draws a river with more streaks when its gauge reports more water, and grey when the gauge is silent ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Outlines fit the overlays as they are; filled areas need an extension of the format. The path of water can be followed along the atlas's streams: only the stretch to the first stream is an estimate. |
| Existing work | WS-MISSION and WS-NORTHEND are changing creek beds and creek water. |
| To look at | Whole valley and one creek from source to mouth. |

Accepted when:

- Boundaries come from an official source
- A traced path ends in the right lake for ten test points
- Paths computed from terrain are marked estimated

### MAP-029 — Lake ecosystem and water quality

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People understand the health of the lakes from measurements, not impressions. |
| Scope | Published water quality and temperature by place and date, invasive species information, and what each measure means. |
| Not included | Advice on whether to swim or drink; our own quality index. |
| What exists today | Lake level and gauges only. |
| Depends on | Hard: MAP-050. Soft: MAP-014, MAP-028. Shared: SI-09. Data: water quality: places tested, open; results not tested |
| Data | The Province publishes its samples under its open licence: 143 places in lakes and ponds were counted, eight with long records. The results were not fetched, as their host is not open here. [The assessment](WATER-QUALITY-ASSESSMENT.md). Lead, 30 December 2026: Living Monterey Bay and a Living Sydney show the official samples of each beach ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Samples are occasional. They must be shown with their date and never as "now". |
| Existing work | WS-BEACHES for beach cards. |
| To look at | Card with an old and a recent sample. |

Accepted when:

- Source and licence are recorded first
- Each value shows date, place and unit
- Beach advisories link to the health authority
- If no usable source exists the item is deferred, with the finding written down

### MAP-030 — Historical climate explorer

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People see how this year compares with the past, here. |
| Scope | Long records of temperature, precipitation and snow at stations in the valley, against normal. |
| Not included | Projections of future climate (MAP-048), attribution of single events. |
| What exists today | Water gauges have a usual range from 30 years. The panel Conditions gives the usual and the record of the day for four towns, beside the air now, and unfolded the mean temperature of every year from between 1902 and 1909 to 2020. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. [The assessment](CLIMATE-ASSESSMENT.md). |
| Depends on | Hard: none. Soft: MAP-026, MAP-051. Data: climate archive: tested, terms already in use |
| Data | Environment Canada's climate archive has daily records of Kelowna, Vernon, Penticton and Summerland since 1899 to 1907, each joined from three to five stations; a homogenised series ends in 2020 ([the assessment](CLIMATE-ASSESSMENT.md)). |
| Technical | Baked files made by a script like `usual.mjs`; no large tables in the page. |
| Existing work | None known. |
| To look at | A long and a short record; phone. |

Accepted when:

- Record length and gaps are shown
- "Normal" states its years
- Values match the source for ten checked dates

### MAP-031 — Wildfire landscape recovery

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | People see how burned land recovers over the years. |
| Scope | Vegetation change since major fires, by fire and year, beside the existing fire history. |
| Not included | Lists or maps of lost homes; risk to properties; live fire information. |
| What exists today | A century of fires by year on the land, and a tour about them. Forest is drawn from land cover of 2020, so the 2023 fire area still looks forested. |
| Depends on | Hard: MAP-051. Soft: MAP-015. Shared: SI-06, SI-10. Data: satellite measures of regrowth: not tested. Decisions: PD-09 |
| Data | Fire outlines from the BC Wildfire Service, in use. Satellite measures of regrowth: possible, not tested. |
| Technical | Extends `burned.json` and `burned.ts`; needs vegetation to know about fires. |
| Existing work | WS-NORTHEND's and WS-MISSION's tree changes touch the same step of the bake. |
| To look at | One old and one recent fire, in summer and winter. |

Accepted when:

- Burned areas since 2020 no longer look like standing forest
- Measured and illustrated recovery are told apart
- Text respects people who lost homes: the present tour leaves this out by choice, and so does this item

### MAP-032 — Environmental anomaly detection

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | The map notices what is unusual for the time of year and says so carefully. |
| Scope | Rules that compare readings with their usual range and post a sentence with evidence. |
| Not included | Warnings, predictions, unexplained machine-learning scores. |
| What exists today | `rules.ts` already writes about inversions, wind, new snow, creeks, the lake and air, marked observed, correlation or inferred. The usual range exists for water only. |
| Depends on | Hard: MAP-050, MAP-051. Soft: MAP-026, MAP-030 |
| Data | Needs a usual range for each measure, which MAP-030 would give for weather. |
| Technical | Extend the rules engine; no language model is involved, and that stays. |
| Existing work | None known. |
| To look at | Feed with several notices; the instrument each one points to. |

Accepted when:

- Each notice shows its evidence and its basis
- A faulty sensor does not produce a notice in tests
- False notices over a month of recorded data are counted and reported
- Never worded as a warning

### MAP-033 — Seasonal landscape simulation

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P3, XL |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | The valley changes convincingly through the year, from blossom to snow. |
| Scope | A continuous year for vegetation, snow line, lake level and crops, driven by typical or recorded conditions. |
| Not included | Forecasting; the simple season switch (MAP-042). |
| What exists today | Leaves and grass follow the calendar, snow lies by measured height, and there are previews of spring, summer, autumn and snow. |
| Depends on | Hard: MAP-051, MAP-053. Soft: MAP-015, MAP-042. Shared: SI-05, SI-06, SI-10. Data: dates of blossom, leaf and snow by height: no source verified |
| Data | Typical dates of blossom, leaf and snow by height: no source verified. |
| Technical | Shaders of ground, trees and water together. High cost and high risk of conflict. |
| Existing work | Ground, tree and water shaders are shared with most workstreams. |
| To look at | Twelve months at three heights. |

Accepted when:

- Any day of the year can be shown
- Clearly marked as simulated, with the actual state one press away
- Frame rate within the MAP-053 limits

### MAP-034 — Regional transport network explorer

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People understand how the region connects: roads, buses, airports, paths and water. |
| Scope | One view of all modes with their main nodes and connections between communities. |
| Not included | Trip planning; live detail that belongs to MAP-035 and MAP-036. |
| What exists today | Highways, buses between towns in three systems, where a bus runs on a Sunday, rail trails and airports as layers, each with its source and date, and a tour of six stops, "valley-connects". Built by [WS-TEN](workstreams/WS-TEN.md), live since 29 December 2026. Beside them the live buses, aircraft and highway conditions there were. They lie side by side where they share a road, a bus line broken and thicker the more often one goes, with six named nodes and a key that names what is missing: built by [WS-CLARITY](workstreams/WS-CLARITY.md), live. |
| Depends on | Hard: none. Soft: MAP-002, MAP-020, MAP-035, MAP-036. Shared: SI-03. Data: intercity services: no source verified |
| Data | BC Transit, DriveBC and OpenStreetMap, in use. Intercity buses: no usable source, and [the assessment](TRANSPORT-NETWORK.md) says why. The user decided on 29 December 2026 to leave them as a gap that is named. Lead, 30 December 2026: Living Vancouver shows shared scooters and Living Boston charging points for cars; a public list of feeds names one for Lime in Kelowna, which could not be opened ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | A combination of layers that exist, on the MAP-002 foundation. |
| Existing work | Q023: [what can be shown together](TRANSPORT-NETWORK.md). It found bus lines cut off at the edge of the map; put right by [WS-BATCH](workstreams/WS-BATCH.md), on the map only with a release. |
| To look at | Valley view with all modes; legible at a glance. |

Accepted when:

- Each mode can be shown alone or together
- Every line says whether it is live, scheduled or simply mapped
- Gaps in the data are named

### MAP-035 — Transit network and service coverage

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | Residents see where buses go, how often, and which areas they do not serve. |
| Scope | Routes, stops and frequency from the published timetable; walking distance to stops. |
| Not included | Trip planning; judging the operator's performance. |
| What exists today | Buses are live on their routes. A layer shows 1,548 stops, with what leaves from each on a weekday, a Friday, a Saturday and a Sunday. [How often the buses come, and for how many homes](BUS-SERVICE.md), is measured. |
| Depends on | Hard: none. Soft: MAP-002, MAP-051. Shared: SI-03 |
| Data | BC Transit timetable files, in use for route lines. The operator must be named, and its marks not used. |
| Technical | Frequency worked out when baking. Three systems share route numbers and must be kept apart. |
| Existing work | None known. |
| To look at | Coverage by weekday, evening and Sunday. |

Accepted when:

- Frequencies match the published timetable for ten stops
- Date of the timetable is shown
- Distances are marked as straight-line or along paths
- The three systems are told apart

### MAP-036 — Road and highway infrastructure explorer

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People see how the road network is built and what is happening on it. |
| Scope | Road class, lanes, bridges, intersections, planned works and cameras as something to explore. |
| Not included | Navigation, live speeds without a source, collision data on individuals. |
| What exists today | Roads with lanes, DriveBC events, 18 highway cameras. No road information on click. |
| Depends on | Hard: MAP-003. Soft: MAP-002. Shared: SI-03. Data: city street works: none open |
| Data | OpenStreetMap and DriveBC, in use. City street works: DriveBC does not cover them, and no town publishes them as open data. [The assessment](STREET-WORKS-ASSESSMENT.md). |
| Technical | Roads are painted ground and cannot be selected today; needs the picking work of MAP-003. |
| Existing work | WS-MIDTOWN (highway lanes, medians) and WS-PANDOSY (junctions). |
| To look at | A highway interchange and a residential street. |

Accepted when:

- A road can be selected and says its class, lanes and source
- Events show their age
- City streets without event data say so

### MAP-037 — Regional utility infrastructure

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P2, XL |
| Status | proposed |
| Suitability | human decision |
| Value and outcome | People understand what keeps a community running: water, sewer, power, communications. |
| Scope | General location and explanation of public utility networks, at a level of detail the user approves. |
| Not included | Valves, controls, vulnerabilities, private connections, anything the owner restricts; use for digging. |
| What exists today | Kelowna's water mains, sewers and storm drains can be switched on, from City open data. No other community, no power or communications. |
| Depends on | Hard: MAP-049. Soft: MAP-002, MAP-052. Shared: SI-03. Data: utilities other than Kelowna's water and drains: not tested, some likely withheld. Decisions: PD-05 |
| Data | City of Kelowna open data, in use. Others: not tested. Several utilities are likely to withhold theirs, and that is to be respected. |
| Technical | Overlay files grow quickly; three already come from the City. |
| Existing work | None known. |
| To look at | Overlay above and below ground, by day and night. |

Accepted when:

- Only data its owner publishes for reuse
- A written rule on what is too sensitive to show, approved by the user
- "Not for digging: call before you dig" stays visible
- Coverage by community is stated

### MAP-038 — Floodplain and stormwater geography

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | human decision |
| Value and outcome | People see where water has gone and may go, and where storm drains lead. |
| Scope | Published floodplain maps, storm drains and creeks together, with their dates and limits. |
| Not included | Flood forecasts, insurance or property advice, evacuation information. |
| What exists today | Storm drains (Kelowna), creeks and gauges. No floodplain. |
| Depends on | Hard: MAP-049, MAP-051. Soft: MAP-012, MAP-028. Shared: SI-03, SI-04, SI-09. Data: floodplain maps: age, licence and coverage unknown. Decisions: PD-06 |
| Data | Published floodplain mapping: age, licence and coverage not established. Old maps may mislead. |
| Technical | Areas as overlays; a prominent statement of what the map does not say. |
| Existing work | WS-MISSION and WS-NORTHEND change creek levels. |
| To look at | Overlay with creeks at high and usual water. |

Accepted when:

- Each map shows its year, author and purpose
- The user has approved the wording and the disclaimer
- Official flood information is linked
- No address-level answer is given

### MAP-039 — Development and construction tracker

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P3, XL |
| Status | proposed |
| Suitability | human decision |
| Value and outcome | Residents see what is planned and rising around them. |
| Scope | Larger approved and active projects with status, source and date. |
| Not included | Applicants' personal details, small residential permits, opinion. |
| What exists today | The engine can show future buildings and development events (Boston does). This map has neither. A few buildings under construction are modelled by hand. |
| Depends on | Hard: MAP-049, MAP-050. Soft: MAP-013. Data: permits and projects: no source verified. Decisions: PD-07 |
| Data | No permit or development feed is verified for the region. Status goes out of date quickly. Lead, 30 December 2026: Living Halifax adds buildings newer than its laser survey from building permits, with the height approved, and Living Eindhoven those that have a permit; Kelowna's open data has no permits ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Uses the engine's `future/` layer and `development` events. |
| Existing work | WS-MIDTOWN models the new Parkinson centre as a frame; UBCO Downtown is on main. |
| To look at | A street with existing, rising and proposed buildings. |

Accepted when:

- Every project has an official source and the date it was checked
- Out-of-date projects are flagged by themselves
- Proposed, approved and under construction look different

### MAP-040 — Urban tree and canopy intelligence

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Residents see how green their street is, and which trees stand there. |
| Scope | Species and size on click where known, canopy cover by neighbourhood, and change if data allows. |
| Not included | Trees on private lots as individuals, health of single trees. |
| What exists today | About 24,600 City of Kelowna trees are drawn by species. A press on one opens a card with its kind, its trunk and the year of the record. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. About 8,200 trees of Penticton, from that City's list, are on the map since `b09792fd81`, without cards (Q133, by [WS-BRIDGE](workstreams/WS-BRIDGE.md)). There is no canopy figure. |
| Depends on | Hard: none. Soft: MAP-003, MAP-015, MAP-052. Shared: SI-02, SI-06, SI-10. Data: Penticton's trees, in use; of the other communities no list is known |
| Data | City of Kelowna trees, in use. City of Penticton trees, in use. Canopy heights used by WS-NORTHEND are CC BY 4.0. No other community's list is known. [The assessment](STREET-TREES-ASSESSMENT.md) of 30 December 2026: 24,544 of the trees drawn can be joined to the City’s list, without a new map; a trial gives ten neighbourhoods 14% to 26% canopy. |
| Technical | Trees are drawn in bulk; selecting one needs an index beside the tiles. |
| Existing work | WS-NORTHEND (`crowns.py`), WS-KETTLE (`trees.py`). |
| To look at | A leafy street and a new subdivision, in summer and winter. |

Accepted when:

- Species shown only where recorded
- Canopy figure states method, year and error
- Areas without data are blank, not zero

### MAP-041 — Historical map time machine

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, XL |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | People move through time and see the valley as it was mapped and photographed. |
| Scope | Georeferenced historical maps and air photographs on the terrain, by year, with credit. |
| Not included | Rebuilding lost buildings in 3D; text recognition of maps. |
| What exists today | The engine has the chooser and the layer for this (Boston uses it), and a slider for buildings by year. This map has no historical maps and no building dates. |
| Depends on | Hard: MAP-049, MAP-051. Soft: MAP-026, MAP-050. Data: historical maps and photographs: archives and terms unknown. Decisions: PD-09, PD-10 |
| Data | **The deciding question**: which archives hold maps of the Okanagan, and on what terms. None has been contacted or tested. Lead, 30 December 2026: Living Belgium shows air photographs of earlier years without copying them, a tile at a time from their owner; and West Kelowna's open data list has the City's air photographs of six years from 2015 to 2025, whose terms ask the user to indemnify the City ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Uses `past/maps.json` and `pastmaps.ts`. Images are relayed or hosted, which counts against the traffic limit of the host. |
| Existing work | None known. |
| To look at | Three periods at one place, on a phone and a desktop. |

Accepted when:

- Written permission or licence for each map
- Position checked at five points for each, with the error stated
- Year and maker always visible
- Back to today in one press

### MAP-042 — Day/night and seasonal experiences

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | The change of light and season is a pleasure in itself, and easy to reach. |
| Scope | Better presentation of light and season controls, golden-hour and night views, seasonal suggestions. |
| Not included | A full simulated year (MAP-033). |
| What exists today | Light by name (dawn, noon, golden hour, dusk, night) and by the hour; seasons and weather, each season under the sun of its middle; pairs of both. Orchards bloom from mid April to mid May. A bar says that it is a preview and gives one press back to now. Real sun and moon, night lighting. Golf opens by daylight. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. |
| Depends on | Hard: none. Soft: MAP-004, MAP-051. Shared: SI-01 |
| Data | Computed sun and moon, in use. |
| Technical | Mainly interface and data; the shaders exist. |
| Existing work | WS-GOLF changed how a season preview treats weather and light. |
| To look at | Dawn, noon, dusk and night in each season, at the lake and at Big White. |

Accepted when:

- Light and season are reachable in two presses
- It is always plain when the view is a preview
- One press returns to now
- Live data is never shown as if it belonged to the previewed time

### MAP-043 — Historical geographic comparison

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | People see what changed between two dates at one place. |
| Scope | Two dates side by side or under a slider, for maps, photographs, burned land and shoreline. |
| Not included | Computed statistics of change, unless a source supports them. |
| What exists today | One historical layer at a time in the engine; none for this region. |
| Depends on | Hard: MAP-041. Soft: MAP-014. Data: as MAP-041 |
| Data | Same as MAP-041. |
| Technical | Two ground pictures at once is new for the renderer. |
| Existing work | None known. |
| To look at | One place at two dates, with the slider at three positions. |

Accepted when:

- Both dates and sources are visible throughout
- Works by touch and keyboard
- Dates of unequal quality say so

### MAP-044 — Automated regional flyovers

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | A visitor sits back and sees the valley. |
| Scope | Authored flights along the lake, the hills and themes; pause, skip and resume; respect for reduced motion. |
| Not included | Video export; narration (MAP-047). |
| What exists today | Ambient mode moves between views. A golf course can be flown over hole by hole. Five authored flights stand in Places: down the lake, Kelowna’s shore, the hills, farmland, the ski hills. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. |
| Depends on | Hard: none. Soft: MAP-004, MAP-011, MAP-053. Shared: SI-01, SI-12 |
| Data | None beyond existing views. |
| Technical | Reuses the camera flight and the tour bar. The path must clear the terrain. |
| Existing work | WS-GOLF's course flight is the pattern to follow. The Rail Trail branch lets a tour follow a real path; join with that. |
| To look at | Whole flights recorded by day and dusk. |

Accepted when:

- Never passes through the ground or a building
- Can be stopped at any moment, and leaves the camera there
- Does not start by itself for visitors who ask for less motion
- Loading keeps up on a medium device

### MAP-045 — Interactive terrain cross-sections

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P3, L |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | People draw a line and see the shape of the land beneath it. |
| Scope | A profile along a drawn line with heights, lake surface and named features. |
| Not included | Geology below ground, unless MAP-016 provides it. |
| What exists today | A line that is measured shows the ground under it: heights, lakes, and how much taller it is drawn than it is. A point on it is a point on the map. Named places along the line are not shown. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. |
| Depends on | Hard: MAP-006. Soft: MAP-012, MAP-014. Shared: SI-04 |
| Data | The heights the map is built from; lake depth only where MAP-014 finds a source. |
| Technical | Shares the line tool of MAP-006 and the heights of MAP-012. |
| Existing work | Reads the shared ground height. |
| To look at | Across the valley and along a trail. |

Accepted when:

- Heights match the map at ten points
- Vertical exaggeration is shown
- Lake bed is left blank where depth is unknown
- Profile and map highlight the same point

### MAP-046 — Immersive street-level exploration

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P3, XL |
| Status | proposed |
| Suitability | human decision |
| Value and outcome | People stand in a street and look around. |
| Scope | A walking-height view where detail allows, with clear limits elsewhere. |
| Not included | Street photographs, faces, number plates, interiors, virtual-reality headsets. |
| What exists today | The camera can go low, and ride along with a bus. Detail holds up only in areas drawn close up. |
| Depends on | Hard: MAP-053. Soft: MAP-011, MAP-013. Shared: SI-10. Decisions: PD-08 |
| Data | No imagery. Relies on MAP-011. Lead, 30 December 2026: Living Toronto lets a visitor ride in the driver's seat of a live bus or aircraft ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | The renderer is tuned for a miniature seen from above; near views need finer textures, collision and more memory. |
| Existing work | Depends on the quality of every neighbourhood workstream. |
| To look at | A walk through each detailed neighbourhood. |

Accepted when:

- The user has decided what the experience should be
- Offered only where detail is good enough, by a stated measure
- Holds the frame rate MAP-053 sets on a medium device

### MAP-047 — Guided regional storytelling

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | human decision |
| Value and outcome | The region's stories are told where they happened. |
| Scope | Tours with text, places, live readings and pictures, on themes the user picks. |
| Not included | Automatically written stories, stories of living people without consent, Indigenous stories without permission. |
| What exists today | Two written tours: the valley now (8 stops) and a century of wildfire (9 stops). A third, along the Okanagan Rail Trail (9 stops), is on `claude/nice-newton-yh9198` and not live. On `claude/intelligent-heisenberg-dmeyx9`, not live: three for visitors, from the pages of the visitor offices: a first look (8 stops), wine country route by route (7) and the ale trail (4). The user approved their text on 30 December 2026 (Q123). |
| Depends on | Hard: none. Soft: MAP-009, MAP-041, MAP-049. Shared: SI-08, SI-12. Data: rights to texts and pictures. Decisions: PD-09 |
| Data | Sources and rights for each text and picture. Lead, 30 December 2026: Living Belgium says on a street's card whom it is named after, from OpenStreetMap and Wikidata, and Living Eindhoven gives monuments and works of art on a building's card ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Tours are data (`tours.json`); little new code. The work is editorial. |
| Existing work | The Rail Trail branch adds a tour and lets tours follow a real path. This item is for the stories after it. |
| To look at | Each stop on a phone and a desktop. |

Accepted when:

- Every statement has a source on file
- The user has read and approved the text
- Permission recorded where a story belongs to someone
- Figures in a story that come from data are tested, as the fire tour's are

### MAP-048 — Scenario-based environmental visualisation

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P3, XL |
| Status | proposed |
| Suitability | human decision |
| Value and outcome | People explore "what if": a higher lake, a smoky week, less snow. |
| Scope | A few carefully explained scenarios based on published studies. |
| Not included | Predictions, property-level results, scenarios of our own invention. |
| What exists today | Weather previews only. |
| Depends on | Hard: MAP-049, MAP-051. Soft: MAP-030, MAP-038, MAP-042. Data: published regional studies: none reviewed. Decisions: PD-06 |
| Data | Published regional studies: none selected or reviewed. |
| Technical | Must never be mistaken for live conditions. |
| Existing work | None known. |
| To look at | Each scenario beside the present. |

Accepted when:

- Each scenario cites a study and its assumptions
- A permanent mark says "scenario" while one is shown
- The user has approved each scenario and its wording
- Leaving the page always ends it

### MAP-049 — Unified data provenance framework

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P0, M |
| Status | complete |
| Suitability | assessment first |
| Value and outcome | For anything on the map, anyone can find out where it comes from and on what terms. |
| Scope | One way to link every layer, baked feature and overlay to its source record, with rules for new work and a check that fails when a source is missing. |
| Not included | New sources; rewriting the existing registry. |
| What exists today | Every layer, overlay and drawn part of the ground names its source record, and a test fails when one does not; credits are checked against the records. [How a record is filled in](ADAPTERS.md#what-a-record-says-for-the-map). Built by [WS-TEN](workstreams/WS-TEN.md) on 29 December 2026, and on main by pull request 61. About names a building's sources for all buildings together, not for each. |
| Depends on | Hard: none. Soft: none. Shared: SI-08, SI-11 |
| Data | The registry, `DATA_SOURCES.md`, `city.json` credits. |
| Technical | Extend `SourceRecord` in `shared/model.ts` and the registry; no second catalogue. `DATA_SOURCES.md` is generated and not edited by hand. |
| Existing work | Q002: [the assessment](DATA-TRUST.md), with the order of building. WS-GOLF and others add records to `sources.json`. Card sources (`From` in `place.ts`) are WS-GOLF's form for the same idea: join them. |
| To look at | The source shown for one feed, one baked layer and one overlay. |

Accepted when:

- Every layer and overlay names at least one source record
- A test fails when one does not
- Required credits are produced from the registry or checked against it
- Written guidance for workstreams that add data
- Other cities pass without changes to their data

### MAP-050 — Data freshness and health indicators

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P0, M |
| Status | complete |
| Suitability | autonomous |
| Value and outcome | People can tell at a glance whether what they see is current. |
| Scope | The age of each layer and figure, with limits for "current", "late" and "stopped" by source; a summary for the whole map. |
| Not included | Alerting staff (MAP-054); fixing feeds. |
| What exists today | Each baked record says what time it describes, or that it is not known; each live one has limits after which it is late or stopped. Shown under each layer and on each card in Kelowna. Built by [WS-TEN](workstreams/WS-TEN.md) on 29 December 2026. The line at the foot of the page names what has stopped (D5): built by [WS-CLARITY](workstreams/WS-CLARITY.md), live. The limits are to be looked at again at the end of January 2027 (D4). Accepted by the user on 30 December 2026, after [the check of each criterion](TOP-PRIORITY-CHECK.md). |
| Depends on | Hard: none. Soft: MAP-049. Shared: SI-11 |
| Data | `/api/sources`; dates of baked sources need to be collected. |
| Technical | Extends the status line and cards. A baked date belongs in the source record. |
| Existing work | Q002: [the assessment](DATA-TRUST.md). Q020 lets the values of a feed end by themselves. The user decided on 29 December 2026 that the status light turns amber as soon as one feed that a visible layer needs has stopped, and names it. |
| To look at | A healthy map and one with two failed feeds. |

Accepted when:

- Every layer shows an age or "not known"
- Baked data shows the year it describes
- Limits for "late" are written for each source
- A stopped feed is visible without opening a card

### MAP-051 — Observed versus estimated visual language

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P0, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Nobody mistakes a guess for a measurement. |
| Scope | One vocabulary and one look for observed, estimated, scheduled, historical, simulated and representative, on cards, layers, legends and the map itself. |
| Not included | New data; changing what is estimated. |
| What exists today | Six words for how a thing is known, with a sign each, in `shared/known.ts`: observed, recorded, estimated, scheduled, historical, simulated. They stand on cards, layers and keys, not on the map's surface (D3). Built by [WS-TEN](workstreams/WS-TEN.md) on 29 December 2026. About, every key, and the texts of landmarks speak in them too: built by [WS-CLARITY](workstreams/WS-CLARITY.md), live. Not done: the test with visitors, step 8 of [the assessment](DATA-TRUST.md#the-steps), which is the user's to hold (D8). |
| Depends on | Hard: none. Soft: MAP-049. Shared: SI-02, SI-11 |
| Data | None. |
| Technical | Join two vocabularies: `Basis` in `shared/model.ts` and `shape` in `place.ts`. The certainty of notices (observed, correlation, inferred) is a third. |
| Existing work | Q002: [the assessment](DATA-TRUST.md). The user chose the words on 29 December 2026: observed, recorded, estimated, scheduled, historical, simulated. WS-GOLF wrote the "representative" marks, and a test that holds every landmark to them. |
| To look at | All kinds side by side, day and night, on a phone. |

Accepted when:

- One written list of terms with their meaning
- Every layer and card uses it
- Told apart without colour alone
- A new visitor can say which of ten examples are measured, in a small test
- Works in every city

### MAP-052 — Data coverage and confidence indicators

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People see where the map knows a lot and where it knows little. |
| Scope | Coverage and confidence by area and layer, on demand; reasons for low confidence. |
| Not included | A single score for the whole map. |
| What exists today | Estimates of wind and temperature fade out where nobody measures. For 102 areas the page tells in words, under Places, how much the map knows of six things and how sure it is, with the reason, and of the weather by the stations of the moment. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. Nothing says so by layer. |
| Depends on | Hard: MAP-049, MAP-051. Soft: MAP-010, MAP-050. Shared: SI-03, SI-11 |
| Data | The results of MAP-010. [The assessment](COVERAGE-CONFIDENCE-ASSESSMENT.md) of 30 December 2026: a rule with two answers, how much is known and how sure, tried on 106 of 112 areas. |
| Technical | A layer in the shape of an area shade or hatching; rules for confidence have to be simple enough to explain. |
| Existing work | None known. |
| To look at | Kelowna beside a rural area. |

Accepted when:

- Confidence is computed by a written rule
- Each low rating has a reason
- Off by default and cheap when off

### MAP-053 — Layer loading and rendering optimisation

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P1, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | The map stays smooth and quick to open as it grows. |
| Scope | Limits for frame time, memory, first load and traffic by device class; the work needed to keep to them. |
| Not included | Changing the renderer; lower quality for everyone. |
| What exists today | Four quality tiers that adapt, tiles by distance, a worker for decoding, tools that measure frame time. The released map is one file of 77 MB, and a visit begins with 9.7 to 10.1 MB, of which 7.0 are the full heights. [What a visit weighs](PERFORMANCE.md#limits) has the limits that the user agreed to on 29 December 2026, and a test holds the city's own lists to them, and since 31 December 2026 the page's program, styles and letters (Q142). |
| Depends on | Hard: none. Soft: MAP-054, MAP-057. Shared: SI-10. Decisions: PD-10 |
| Data | Measurements from MAP-054, on the released map. Lead, 30 December 2026: Living Kansas City keeps a new layer out of sight until the graphics driver is ready for it, so that the page does not stand still ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | Measure first how the release of 25 December changed things: it added ground, trees, courts and cards at once, and its own notes put opening the map and flying downtown on a phone at about 10.5 MB instead of 9.2. |
| Existing work | WS-NORTHEND's finer ground, WS-COURTS's courts and WS-GOLF's turf all add drawing cost. |
| To look at | Paired pictures, and a slow flight across the valley. |

Accepted when:

- Written limits, approved by the user
- Each improvement is shown by a measurement before and after
- No visible loss at the same tier, in paired pictures
- Other cities do not get slower

### MAP-054 — Map performance monitoring

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | Slowdowns and failures are noticed before visitors complain. |
| Scope | A repeatable performance run on fixed views, results kept over time, and a simple check that the live site and its feeds are well. |
| Not included | Tracking individual visitors; paid monitoring services without the user's yes. |
| What exists today | Ten fixed views measured and compared by one command, results kept in git, and a check of a site and its feeds: [how heavy the map is](PERFORMANCE.md), built by [WS-BATCH](workstreams/WS-BATCH.md). The views are run by hand, the check twice a day by GitHub. Smoothness has not been measured: that needs a computer with a graphics card. GitHub's checks measure no speed, but they open the map: [does the map open?](PERFORMANCE.md#does-the-map-open) (Q128). |
| Depends on | Hard: none. Soft: none |
| Data | None. |
| Technical | Runs without a graphics card measure loading and draw calls, not real frame rate; say which. |
| Existing work | None known. |
| To look at | Not visual. Check that the ten views show what they should. |

Accepted when:

- Ten fixed views measured by one command
- Results are kept in a form that can be compared
- A run says what kind of machine it was
- A change for the worse beyond a set limit is flagged

### MAP-055 — Graceful external data failure handling

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | When a source fails, the rest of the map works and the visitor knows. |
| Scope | A review of every feed and on-demand request for failure, delay and bad data; the message shown; tests with saved failures. |
| Not included | New sources; paid fallbacks. |
| What exists today | Feeds are isolated, back off, keep the last good result and expire, counted from the reading. Every feed was tried with eight kinds of bad answer: [what happens when a feed fails](FEED-FAILURES.md). Built by [WS-BATCH](workstreams/WS-BATCH.md), live since 29 December 2026. A figure on the map over two hours old is faint and says its age, and a radar picture that fails is asked for once more (Q102). Built by [WS-CLARITY](workstreams/WS-CLARITY.md) on 30 December 2026, live. |
| Depends on | Hard: none. Soft: MAP-050, MAP-054 |
| Data | Saved responses, including broken ones. |
| Technical | Adapter tests in the style of `cities/kelowna/tests/`. No contact with providers in tests. |
| Existing work | Q020. What the page should do is listed under [The page](FEED-FAILURES.md#the-page). |
| To look at | Map with all feeds off, and with one broken. |

Accepted when:

- A table of every source and what happens when it fails
- A test for no answer, slow answer and wrong answer for each kind of feed
- No failure leaves an old figure without its age
- The page works with all feeds off

### MAP-056 — Accessibility and keyboard navigation

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P2, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | People who cannot use a mouse, or cannot see the map well, can still use it. |
| Scope | An audit, then fixes: keyboard reach, focus, names for controls, contrast, reduced motion, and a list form of what the map shows. |
| Not included | Formal certification. |
| What exists today | Buttons have names, panels can be opened by keyboard, reduced motion is respected in the interface. The scene has no text alternative. [The audit](ACCESSIBILITY-AUDIT.md) has eleven findings, in order. |
| Depends on | Hard: none. Soft: MAP-001, MAP-002, MAP-003. Shared: SI-01, SI-02 |
| Data | None. Lead, 30 December 2026: Living Belgium has a plain page for one place, without the map, for screen readers and old phones ([OTHER-CITIES.md](OTHER-CITIES.md)). |
| Technical | The list form can use `/api/near`. Name the standard to aim for in the audit (WCAG 2.2 AA is suggested, not decided). |
| Existing work | WS-GOLF changed focus handling and text contrast on cards. |
| To look at | Keyboard-only and screen-reader runs, recorded. |

Accepted when:

- Audit written, with each finding rated
- Search, layers, cards and tours work by keyboard and screen reader
- Text contrast meets the chosen standard over bright snow and at night
- What is in view can be read as a list

### MAP-057 — Reusable regional layer architecture

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P0, L |
| Status | complete |
| Suitability | assessment first |
| Value and outcome | New layers are added quickly, look and behave alike, and do not cause conflicts between workstreams. |
| Scope | **Assessment first (Q003).** How a layer declares its data, source, basis, drawing, picking, card, search entries and legend, once. Then only the changes the user approves. |
| Not included | A rewrite; changing the renderer; moving finished workstreams onto a new pattern without need. |
| What exists today | [How to add a layer](ADDING-A-LAYER.md), and a test and a script that hold the present list; steps 1 to 5 of [the assessment](LAYER-ARCHITECTURE.md#the-steps) are done. Built by [WS-TEN](workstreams/WS-TEN.md) on 29 December 2026, and on main by pull request 61. No common framework, as decided (L1). |
| Depends on | Hard: none. Soft: MAP-049. Shared: SI-01, SI-03 |
| Data | None. |
| Technical | The engine names no place, and other cities use it. Any change has to be possible in small steps, each leaving every city as it was. |
| Existing work | Q003, and Q028 for two faults it found, built by [WS-BATCH](workstreams/WS-BATCH.md) and live. |
| To look at | None for the assessment. Later: identical pictures before and after each step. |

Accepted when:

- The assessment compares the existing patterns, with their costs
- It recommends boundaries, and says what not to touch
- It gives a migration in steps, each safe by itself
- It names the owner needed for each shared file
- No application code changes in the assessment

### MAP-058 — Surveyed ground for the whole region

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Shores, banks and hillside streets have their true shape in every community, and not only in Kelowna. Everything else stands on the ground, so everything else looks right. |
| Scope | The ground of the communities the laser survey covers, one region at a time: heights from the survey, streets, buildings, trees and shores laid on it again, and the year and error written down. |
| Not included | The mountains between, except where a community needs them; lake levels (MAP-014); building heights (MAP-011); slope and height as layers to read (MAP-012); another source for Lumby, Beaverdell, Carmi and Big White until one is found (OPP-805). |
| What exists today | Elevation tiles of about 10 m for the whole map. Surveyed ground in Kettle Valley and six more neighbourhoods of Kelowna, on main. The reader and the settings for it exist. |
| Depends on | Hard: none. Soft: MAP-010, MAP-053. Shared: SI-04, SI-06. Data: none missing for 107 of the 111 areas |
| Data | HRDEM, the federal laser survey (Open Government Licence - Canada), in use. Tested on 25 December 2026: it covers 68% of the map and 107 of the 111 areas. |
| Technical | One agreed function for the height of the ground. Finer ground makes larger tiles, and GitHub takes 100 MB for one file: with the packing of Q016 the map has 83 of them, was 93.5. The size and the drawing cost have to be measured on a trial region. It needs a map release. |
| Existing work | WS-NORTHEND wrote it for Kelowna, and WS-RELEASE brought it to the released map. This item is only for what comes after them, and extends their method. |
| To look at | Shores, creek banks, bridges, streets on a slope and the edge where surveyed ground ends, by day and in snow. |

Accepted when:

- In each region done, the error against the survey is given before and after, at places named beforehand
- Streets, buildings, trees, docks and water stand on the ground, without gaps or steps at the edges
- The year of the survey is recorded, and what has been built since is named as a limit
- Tile sizes and frame times are within what the user accepts
- Other regions and other cities bake as before

### MAP-059 — Places and their official boundaries

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | A place is called what it is called, lies where it lies, and nobody mistakes an outline we drew for an official one. |
| Scope | One list of the valley's places: official name and its source, kind of place, whose it is, and its official outline where one is published. The outlines worked out by the map are kept apart and marked. Municipal neighbourhood outlines where their terms allow. |
| Not included | Drawing a border nobody publishes; property lines; the borders of First Nations' territories; anything about reserves before their communities have been consulted (PD-13). |
| What exists today | 112 areas in `areas.geojson`: four outlines from the City of Kelowna, two from OpenStreetMap, the rest worked out from where houses stand. Their municipality, kind and official name were looked up for [the table of areas](GEOGRAPHIC-PROGRAMME.md#the-areas). 106 areas have an entry with official name, kind and municipality, made by a script from the Province's open Gazetteer and legal borders; the picked neighbourhood says it, search finds the official name, and an outline the map drew itself is broken: built by [WS-CLARITY](workstreams/WS-CLARITY.md), live. No official border is drawn. |
| Depends on | Hard: none. Soft: MAP-010, MAP-049. Shared: SI-06, SI-08. Data: terms of the Province's boundary sets: not read; municipal neighbourhood outlines: not tested. Decisions: PD-13 |
| Data | Municipalities, regional districts and electoral areas of the Province of BC: open, [terms read on 29 December 2026](PLACES-AND-BOUNDARIES.md). BC Geographical Names itself is "Access Only"; the Gazetteer is open. West Kelowna's outlines are not to be used, the user decided. |
| Technical | `areas.geojson` feeds the bake, the lights, the close-up settings and the audit. Changing an outline needs a map release and changes the audit's grades. A new area needs its region in the same commit. |
| Existing work | Q024: [the assessment](PLACES-AND-BOUNDARIES.md). A picked neighbourhood says that this map drew its outline ([WS-BATCH](workstreams/WS-BATCH.md), live). The audit (WS-COVERAGE) measures by the present outlines. |
| To look at | Names at three heights; an outline beside its official one; a place on a border. |

Accepted when:

- Every area has its official name or "none found", its kind, and whose it is, with source and date
- Official outlines and worked-out ones cannot be confused, in the data or on the map
- The terms of every set used are recorded before release
- No reserve, name or outline of a First Nation was added or changed without that community's answer
- Search, cards, lights and the audit work with the changed outlines

### MAP-060 — Photographs of places

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | A visitor who has never been here sees what a place really looks like, and can decide whether to go. The model shows where it is; a photograph shows why. |
| Scope | One openly licensed photograph on the card of a place, with its maker, licence, year where known, and a link to its page. The best-known places of every region first: beaches, viewpoints, trails, museums, wineries. It loads only when a card is opened. |
| Not included | Photographs of streets, which the [vision](PRODUCT-VISION.md#in-scope-and-not) leaves out; visitors' own pictures; pictures in which a person can be recognised or that point at a private home; galleries; pictures from tourism or business sites without a licence; places on reserve land before their communities have answered (PD-13); the texts of cards (MAP-022); old photographs (MAP-041); pictures made for tours (MAP-047). |
| What exists today | 20 cards of places have a photograph from Wikimedia Commons, kept with the map, with its maker, licence and year. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. Until then photographs came only with live things, such as the highway cameras. The engine can already show a picture from Wikimedia Commons with its maker and licence, but only for buildings in the records of a map, and this map has no such list. Numbers 22 to 35 of the first list were asked for on 30 December 2026 and Wikimedia refused (Q125). Read from the code of `dde8f55`; four cards were opened on the live site as it was at `0fece56`. Both on 29 December 2026. |
| Depends on | Hard: none. Soft: MAP-003, MAP-022, MAP-049. Shared: SI-02, SI-08. Data: photographs: a search found them, licences not read file by file |
| Data | Wikimedia Commons, a lead: on 29 December 2026 a web search found categories for Knox Mountain Park, the Myra Canyon trestles, Mission Hill Winery, the SS Sicamous and the Kettle Valley Steam Railway. The licence differs from file to file, so each is read on its own page. How many of the places have a usable picture is not known. [The assessment](PHOTOGRAPHS-ASSESSMENT.md) of 30 December 2026 read the licences file by file: 471 usable files for 47 places, and a first list of 35, 21 of them looked at. |
| Technical | Extend `wiki()` in `server/src/main.ts`, which fetches a picture 640 px wide and its credit, and the card in `web/src/ui/place.ts`; no second card. The list of files belongs with the places, so that no map release is needed. The server must fetch only what is on that list. Measure what a picture adds to the 5 GB of traffic a month that the host includes. |
| Existing work | None. It builds on the one card of [WS-TEN](workstreams/WS-TEN.md), on main since 29 December 2026. |
| To look at | A card with an upright, a wide and a missing picture; on a phone, where the picture must not push the name and the buttons out of sight; a winter day with a summer picture. |

Accepted when:

- The user has seen the first list of about 30 places with their pictures, and agreed it
- Every picture shows its maker and licence, links to its page, and has a description for those who cannot see it
- Each picture was checked by eye to show the place it stands for, and its year is given or "not known"
- Nothing is fetched before a card is opened, and a picture that fails leaves the card whole
- A place without a usable picture has the card it has today
- Every region has pictures, or the gap is stated

### MAP-061 — Where am I

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P1, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | Someone standing in the valley sees where they are on the map, and what is around them. |
| Scope | A button that asks for the visitor's position once it is pressed, shows it with how exact it is, flies there, and lists the nearest places with their distance in a straight line. Switched off as easily as on. |
| Not included | Routes, directions and travel times, which the [vision](PRODUCT-VISION.md#in-scope-and-not) leaves out; following in the background; keeping or sending positions; notices when something is near. |
| What exists today | The button, a dot with a ring as wide as the position is unsure, and a list of the eight nearest places. Built by [WS-VISITOR](workstreams/WS-VISITOR.md), live since 29 December 2026. In Kelowna so far. Tried by the builder with a simulated position only. The user accepted it on 30 December 2026, after trying it ([Q060](WORK-QUEUE.md#q060)); on which phones is not written there. |
| Depends on | Hard: none. Soft: MAP-001, MAP-008. Shared: SI-01 |
| Data | None beyond the position the browser gives, which stays in the page. |
| Technical | The header has to allow the page itself, and nobody else. The view is kept in the page's address and goes into a shared link, and a card asks `/api/near` with its coordinates: neither may carry the visitor's position unasked, so what is near is worked out in the page. A phone indoors can be hundreds of metres out. |
| Existing work | None. The compass and scale of WS-TEN stand where the button would go. |
| To look at | A real phone, outdoors and indoors; permission refused; a visitor outside the map; day and night. |

Accepted when:

- Nothing is asked before the button is pressed, and a refusal leaves the map as it was, with a line that says so
- The position never reaches the server, the page's address or a shared link, and a test holds that
- How exact the position is can be seen, and it goes when it is old or switched off
- Someone outside the map is told so, and is not flown away
- Tried on a real iPhone and a real Android phone
- Other cities ask for nothing unless they switch it on

### MAP-062 — Places to eat and stay

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P1, L |
| Status | in_progress |
| Suitability | assessment first |
| Value and outcome | Visitors find a meal and a bed near what they came to see, and can find the hotel they have booked. |
| Scope | Restaurants, cafés, hotels, motels, inns and hostels as marks in layers of their own, found by search by name, by kind and by town, each with a card: kind, address, and its own website. A written rule of what is included, the same for all. |
| Not included | Ratings, reviews, prices, availability, booking, menus, sponsored places or order; holiday homes and rooms in private houses, which would point at a home; general shops; opening hours without a source and date; campgrounds (MAP-023); wineries and breweries, which are there. |
| What exists today | Wineries, breweries, cideries and campgrounds have marks and cards. 118 hotels, motels, resorts, inns and hostels are a layer, off at first, and can be searched for. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026. There are no restaurants. Before, on the live site on 29 December 2026 the search "restaurant" found one thing, a stadium, and "hotel" two: a walkway and the Naramata Inn. |
| Depends on | Hard: none. Soft: MAP-002, MAP-003, MAP-022. Shared: SI-02, SI-07. Data: restaurants: not counted or checked; accommodation: an open list, quality not tested |
| Data | Overture Maps and OpenStreetMap, both in use: how many places to eat and stay they have here, and how many of those have closed, was not counted. The Province's list of HelloBC accommodation has 193 records, in its open "Sites Registry" layer ([what was found](DISCOVERY-DATA.md)); being listed there is a business's choice. [The assessment](EAT-AND-STAY-ASSESSMENT.md) of 30 December 2026: 1,978 in Overture off reserve land, 834 by a strict rule. No source marks what has closed. |
| Technical | More kinds in the outdoors data, as the makers of wine and beer are. There may be many in the towns: marks need grouping or a distance at which they appear, and search must still put sights first. Closed businesses need a list that somebody keeps. Whether a map release is needed is for the assessment. |
| Existing work | The user lifted the exclusion of restaurants from MAP-022 on 29 December 2026 by asking for this. |
| To look at | Downtown Kelowna and Penticton with the layers on, by day and night and on a phone; a village with one café. |

Accepted when:

- The user has agreed the rule of inclusion, after a count by town and a check of a sample for places that have closed
- "restaurant", "café" and "hotel", alone or with a town, find what they say
- No place is ranked, coloured or worded better than another, and the rule is written where visitors can read it
- No private home is marked
- Every card names its source and its age, and how to report a closed place
- With the layers off, the map looks and searches for sights as before

### MAP-063 — Postcard of a view

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | A visitor takes home a picture of the view they found, and whoever receives it learns that the map exists. |
| Scope | One button that makes a picture of the view without the controls, in an upright and a wide form, with the name of the place, the date and light shown, the credits, and the address of the map. Saved to the device, or handed to the phone's own share menu. |
| Not included | Keeping or sending pictures by the server; posting to social networks; printing and sale; film; pictures made for each link (MAP-007); photographs of places (MAP-060); the visitor's own position. |
| What exists today | Share copies a link to the view (MAP-007). A button by the compass makes a postcard of it, wide or upright, to save or to hand to the phone’s share menu. Built by [WS-TOOLS](workstreams/WS-TOOLS.md), live since 30 December 2026; the user agreed the design on 30 December 2026 ("The postcards look great") and accepted it that day, after trying it ([Q088](WORK-QUEUE.md#q088)); on which phones is not written there. |
| Depends on | Hard: none. Soft: MAP-007, MAP-042. Shared: SI-01 |
| Data | None new. The credits that the sources ask for, OpenStreetMap's above all, have to be on the picture itself. |
| Technical | The page does not keep its last frame, so the view is drawn once more for the picture. Labels lie over the canvas as page elements and have to be drawn in, or left out. A phone may lack the memory for a large picture: its size follows the device. |
| Existing work | `tools/dev/stills.mjs` and `tools/dev/social.mjs` make pictures for the project, not for visitors. The Share button is WS-TEN's. |
| To look at | Postcards by day, at dusk, at night and in snow, upright and wide, from a real phone and a desktop. |

Accepted when:

- The user has seen the design with four views, and agreed it
- The picture shows what was on the screen, without controls, and with readable credits
- A preview of another season or hour says so on the picture
- Made in the page: nothing is sent to the server
- Works on a real iPhone and a real Android phone, and where there is no share menu the picture is saved
- The map runs on as before when making a picture fails

### MAP-064 — A source for every landmark

| Field | Value |
|---|---|
| Epic | E07 — Data and platform foundations |
| Priority and effort | P2, M |
| Status | in_progress |
| Suitability | autonomous |
| Value and outcome | Whoever opens the card of a landmark learns where its facts come from, and can read on there. |
| Scope | For each of the 81 landmarks in the city's own list that name no page: find one that its owner, the City, a museum or another first-hand publisher keeps, open it, hold the card against it, and name it on the card. What the page contradicts is put right. Downtown and its waterfront first, then one neighbourhood at a time. |
| Not included | New landmarks and longer texts; photographs (MAP-060); new models or shapes; anything PD-13 holds back; a page nobody opened, or one that only repeats what others say, named to fill the gap. |
| What exists today | 81 of 405 landmarks in `cities/kelowna/places/` have no `link`: beaches 22, Pandosy 20, downtown 12, Mission 12, Kettle Valley 5, Rutland 5, the waterfront 4, the North End 1. 23 of them have no text either, only a name and a kind. Counted at `b5350b9` on 29 December 2026. Some, such as the Curling Club, show the sources of the base map, which knows the place too. |
| Depends on | Hard: none. Soft: MAP-049, MAP-051. Shared: SI-08 |
| Data | The pages of the City, the Regional District, the school district, Okanagan College, museums and the buildings' own. None was looked for yet. Their terms are to be read: facts only, in the map's own words. |
| Technical | One line for each landmark in its neighbourhood's file, and no code. A card names one page for the place; that a shape or a height comes from the City's survey is said in its text, as now. Some facts came from someone who knows the park, and are to stay said that way. |
| Existing work | Q070 and Q071: 13 of the 16 downtown and on its waterfront name their page, and the one in the North End; and three of the five in Rutland. Q082: 38 of the 60 in the four other areas. 27 are left, on a list ([LANDMARK-SOURCES.md](LANDMARK-SOURCES.md)). WS-LEFTOVERS has the cards say "source and date not known" in place of "one or more of 7 sources", on main. The files of beaches and Pandosy are to be settled with WS-BEACHES and WS-PANDOSY first. |
| To look at | A few of the cards on a phone and on a desktop, and every link opened by hand. |

Accepted when:

- Every one of the 81 names a page that was opened, or is on a list of those for which none was found, with where one looked
- Each card says nothing that its page contradicts, and nothing new without a source
- No page is named that was not opened, and the day it was read is recorded
- A test counts the landmarks without a source, and fails when there are more than before

### MAP-065 — Recognisable buildings

| Field | Value |
|---|---|
| Epic | E02 — Geographic completeness |
| Priority and effort | P1, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | Someone who looks for a building they know finds it, and knows it by its shape and colour. |
| Scope | A list of about 30 buildings that people know, for the user to agree, each judged: right as it is, wrong colour, or wrong shape. Colours and finishes by building. Towers whose steps come from the laser survey, and models by hand for the few that need one. Downtown Kelowna first. |
| Not included | Copies of photographs or of anybody's 3D models; interiors; private houses; buildings on reserve land before their communities have answered (PD-13); the close detail of a whole neighbourhood (MAP-011); years and facts on cards (MAP-013). |
| What exists today | More than 60 models built by hand, most of them sculptures, playgrounds, washrooms and halls. Of the towers, Landmark 6, Landmark 7 and UBCO Downtown have one. In Pandosy, `BUILT` in `cities/kelowna/bake/roofs.py` gives ten buildings newer than the survey their storeys by hand, and seven of them upper floors that stand back, among them the two terraced towers of Movala. The others are their outline drawn up to a height, some with a lower part, in a colour that follows from their kind; `landmarks` in `cities/kelowna/bake.json` gives seven buildings a material by name, Movala, Caban and Cristalina Parc among them. There is no list that says which buildings look wrong. Read from the code at `c360b07` on 30 December 2026, not looked at on screen. |
| Depends on | Hard: none. Soft: MAP-053, MAP-060. Shared: SI-05, SI-06, SI-08, SI-10. Data: colours: no source but photographs and descriptions |
| Data | The City's Building Outlines 2021 (Open Government Licence - Kelowna), in use, opened on 30 December 2026: 17 outlines of 40 m or more and 35 of 25 m or more, once seven with an impossible height are left out. The federal laser survey of 2018, in use: what is newer is not in it. For colours, openly licensed photographs as a reference only, as in [PHOTOGRAPHS-ASSESSMENT.md](PHOTOGRAPHS-ASSESSMENT.md). Models here were made so far from written descriptions and not from photographs ([KELOWNA.md](KELOWNA.md)), so this needs the user's yes. |
| Technical | Living Toronto does it without a new tile format: a building's wall colour is a number, and the numbers from 32 up are read from a palette that comes with the map. New numbers go into [SHARED-NUMBERS.md](SHARED-NUMBERS.md) first; from 128 up they have a meaning here already. It allows each model 5,000 triangles near by, 1,500 at middle distance and 200 far off, and at most 5% more time for a picture. Its code is under the MIT licence. Needs a map release. |
| Existing work | Seen in Living Toronto and Living Vancouver: where, in [OTHER-CITIES.md](OTHER-CITIES.md). Here `cities/kelowna/bake/kit.py` builds models, `roofs.py` steps towers level by level, and `measured.py` finds the tower in a large building from the laser survey. |
| To look at | Each building before and after from the same spot, by day and at night, beside a photograph; downtown from the bridge; a phone. |

Accepted when:

- The user has agreed the list before any model is made
- Each building on it has a verdict, its sources and the day they were read
- No photograph, and nothing traced from one, is in the repository or on the map
- A form that is not measured says so on its card
- The time for a picture downtown, before and after, is written down, and stays within the limit agreed

### MAP-066 — When the sun reaches a place

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, M |
| Status | proposed |
| Suitability | autonomous |
| Value and outcome | Somebody who picks a beach, a patio, a campsite or their own street learns from when to when the sun can shine there, today or on another day. |
| Scope | For a place or a spot one points at: when the sun comes over the hills and buildings around it, and when it goes, for a day one chooses. A line on the card, and the light of the map set to that hour. Says that it is worked out, and that clouds are not in it. |
| Not included | A forecast of sunshine; advice on heat or sunburn; figures for solar panels; a list of patios. |
| What exists today | The map draws the real sun and its shadows, at any hour and in any season. Playgrounds can be seen in the shade of 10 am, 1 pm and 4 pm in July (`web/src/ui/scout.ts`). Nothing says when the sun comes or goes at a place. Read from the code at `c360b07` on 30 December 2026. |
| Depends on | Hard: none. Soft: MAP-042, MAP-051, MAP-058. Shared: SI-01, SI-02, SI-04 |
| Data | None new: the ground and the buildings of the map, and the sun it works out (`web/src/engine/sky.ts`). Hills beyond the edge of the map are missing, so a place near the edge has to say so. |
| Technical | From the spot, the height of the skyline in every direction is worked out once; then each minute of any day is one comparison. Living Eindhoven does it so in the page, for buildings and trees. Here the hills come first, and they are far off: the whole map's heights are in the page already. The height of the ground is in error by several metres in places, and trees are partly estimated: a trial says how many minutes that makes. |
| Existing work | `skyline.ts` and `sun.ts` of Living Eindhoven, under the MIT licence: where, in [OTHER-CITIES.md](OTHER-CITIES.md). |
| To look at | A beach on each side of the lake, a street between towers and a place at the edge of the map, in June and in December, on a phone; and the drawn shadow at the minute named. |

Accepted when:

- For five places the time agrees with the shadow drawn on the map to within five minutes
- At two places somebody has looked outdoors, and the difference is written down
- The words say "worked out", and that clouds are left out
- Nothing is worked out before somebody asks, and the map does not stand still meanwhile

### MAP-067 — What the season usually brings

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, M |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | A visitor or a resident sees what can usually be seen in the valley at this time of year, and when to come back for the rest. |
| Scope | A short list for the present week, and for any other: fish that spawn, birds that come and go, blossom and fruit. Each with its usual weeks, the years they come from and where on the map to look, by lake or park. Kokanee first. |
| Not included | What is there today, which only a sighting can say; exact places of rare or nesting animals; fishing advice; what kokanee mean to the syilx Okanagan people, before PD-09 is answered. |
| What exists today | The usual blossom and harvest of six fruits, as "usually" and never "now"; orchards that bloom from mid April to mid May; wildlife that people reported in the last 48 hours; cards for the kokanee spawning channel on Mission Creek and its viewing deck, for Mission Creek Regional Park and for Hardy Falls, which say that kokanee spawn there, some of them in the fall. No list for fish or birds by season. Read from the backlog and the registry on 30 December 2026. |
| Depends on | Hard: none. Soft: MAP-025, MAP-051. Shared: SI-02, SI-03. Data: birds by week: no source opened |
| Data | Opened on 30 December 2026: the Province's [Kokanee Shore Spawner Data](https://catalogue.data.gov.bc.ca/dataset/kokanee-shore-spawner-data-okanagan-region) (Open Government Licence - British Columbia): 9,517 counts along the shores from 1974 to 2018, none later. On Okanagan Lake those with a date were made between 11 October and 5 November. It says when somebody counted, not when the fish came, and it leaves out the creeks. In use: iNaturalist, and the Province's table of fruit. Leads, not opened: iNaturalist's counts by week; eBird's records by way of GBIF. |
| Technical | A small file made by a script once a year. Reports of birds measure how many people look as much as how many birds there are: Living Sydney therefore shows a bird's share of a week's records against its share of the year's. |
| Existing work | `calendar.ts` of Living Sydney, under the MIT licence: where, in [OTHER-CITIES.md](OTHER-CITIES.md). The fruit is Q108. |
| To look at | The list in October, January and May, on a phone. |

Accepted when:

- Every entry names its source and the years it comes from
- "Usually" stands on every entry, and "now" on none
- No place is given more exactly than a lake, a stretch of shore or a park
- A week for which nothing is known says so

### MAP-068 — Above the cloud

| Field | Value |
|---|---|
| Epic | E04 — Environmental intelligence |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | On a grey winter day, someone in the valley sees that the hills stand in the sun, and about how high the cloud reaches. |
| Scope | When the instruments show cold air trapped under warm, and an airport reports cloud or fog: a sheet of cloud lying in the valley at an estimated height, with the hills and the ski villages standing out of it, and a line that gives the height as a range and names the instruments it comes from. Off when the instruments do not say so. |
| Not included | A forecast; a promise of sunshine at any place; advice on driving or on the roads up, which DriveBC gives; smoke, which has other sources; cloud that is not held in the valley. |
| What exists today | A rule in `cities/kelowna/rules.ts` says in words when it is warmer up high than on the valley floor, and by how much. The land can be tinted by temperature. The sky takes its cloud from the words of the airport nearer to the view, and nothing shows a cloud that ends at a height. Read from the code at `24594ae` on 30 December 2026, not looked at on screen. |
| Depends on | Hard: none. Soft: MAP-026, MAP-051, MAP-054. Shared: SI-01, SI-03. Data: height of the cloud: no source opened |
| Data | In use: the stations on the valley floor and on the mountains, the airports of Kelowna and Penticton, and 18 highway cameras to hold the picture against. The top of the cloud can be worked out from the stations between floor and summit, but those are few. Leads, opened on 30 December 2026, terms not settled ([OTHER-CITIES.md](OTHER-CITIES.md)): Environment Canada's hourly reports from Kelowna's airport give the height of the base of the cloud, each marked "provided by NAV CANADA. All rights reserved"; and NOAA's satellite GOES-West, which Living Phoenix uses, gives the height of the top of the highest cloud every five minutes. Of 61 hours in December when the airport saw a closed sheet, that top lay under 2,000 m in three: higher cloud mostly hides the low sheet. |
| Technical | `web/src/engine/weather.ts` draws sheets of cloud and `env.ts` the haze: extend those. The sheet has to meet the hills softly, and look right from below, from inside and from above. The assessment tries the rule on days that are past before anything is drawn. |
| Existing work | The temperatures between stations are `web/src/live/field.ts`; the rule is `upside-down` and `lid`. |
| To look at | From downtown, from the edge of the cloud and from the top of Big White, by day and at night, beside a camera picture of the same hour; a day without trapped air; a phone. |

Accepted when:

- The rule was tried on at least ten past days, and what it got wrong is written down
- The height is given as a range, with "estimated" and its instruments, and never as a promise of sun
- On two days somebody has looked outdoors or at the cameras, and the difference is written down
- With too few or too old readings nothing is drawn, and the line says so
- Time for a picture, before and after, is written down

### MAP-069 — Beaches by wind and sun

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | Someone who wants to go to the lake now sees which public beaches are out of the wind, and which still have sun. |
| Scope | The public beaches of the map in one list and on the map, each with how sheltered it is from the wind of this hour and whether the sun can reach it, both said to be estimated, with the station they come from. Sorted by what one asks for: calm, sun, or near. |
| Not included | Whether it is safe to swim or to go out by boat; a forecast; a score or a "best beach"; how full a beach is; private shore; water temperature, until a source is found and tested. |
| What exists today | Cards for public beaches of Kelowna, West Kelowna, Vernon, Coldstream, Lake Country, Peachland, Summerland and Penticton. The wind between the stations is worked out, and less sure with distance. It takes no account of a headland or a hill that shelters a beach. Read from the code at `24594ae` on 30 December 2026, not looked at on screen. |
| Depends on | Hard: none. Soft: MAP-018, MAP-026, MAP-051. Shared: SI-01, SI-02. Data: water temperature: no source tested |
| Data | In use: wind from the stations, the ground of the map, the sun. A lead, not opened, as its host is not open here: whether the Water Survey's lake gauges also give the temperature of the water, as a third party's page for the one at Kelowna suggests. |
| Technical | Shelter could be worked out from how far the wind has come over open water, and from the hills beside the beach: a rule to be written and tried, not a known one. When the sun reaches a place is an item of its own ([MAP-066](#map-066--when-the-sun-reaches-a-place)): use that, do not build it twice. |
| Existing work | WS-BEACHES holds the beaches of Kelowna and their facts: agree with it first. `web/src/live/field.ts` works out the wind. |
| To look at | A day of south wind and one of north wind, on both shores of the lake; the list on a phone; a beach far from any station; winter. |

Accepted when:

- The rule for shelter is written where visitors can read it
- At four beaches, on two windy days, somebody has looked outdoors, and what the rule got wrong is written down
- A beach too far from a station says "not known"
- No beach is called best, safe or fit for swimming
- Private shore is never shown as public

### MAP-070 — What am I looking at

| Field | Value |
|---|---|
| Epic | E01 — Map experience |
| Priority and effort | P2, M |
| Status | proposed |
| Suitability | autonomous |
| Value and outcome | Someone who stands at a viewpoint turns their phone and learns the names of the hills, creeks and communities before them. |
| Scope | From the visitor's own position, or from any spot they point at: the view from eye height in the direction the phone points, with the names of what can be seen, and without those that a ridge hides. On a computer, and where the phone gives no direction, one turns the view by hand. |
| Not included | The phone's camera picture with names laid over it; keeping or sending the position or the direction; routes; names of places on reserve land that are not on the map already (PD-13). |
| What exists today | "Where am I" shows the visitor's position and lists what is near, whether or not it can be seen. Names of peaks, lakes, creeks and communities are on the map. "Look the same way" stands one where a highway camera stands. Nothing reads which way a phone points. Read from the code at `24594ae` on 30 December 2026, not looked at on screen. |
| Depends on | Hard: none. Soft: MAP-059, MAP-061. Shared: SI-01 |
| Data | None new. The ground is out by several metres in places, and trees and buildings hide more than it does. Hills beyond the edge of the map are missing, and have to be said to be. |
| Technical | A name is seen if the line from the eye to its top clears the ground between: heights are in the page already. An iPhone gives its direction only after it is asked, on a press. A phone's compass can be out by many degrees near metal, so a drag sets it right. |
| Existing work | `web/src/ui/locate.ts` for the position, `web/src/ui/labels.ts` for names. |
| To look at | Knox Mountain, the bridge, Munson Mountain and Big White; a real iPhone and a real Android phone, outdoors; permission refused; at night. |

Accepted when:

- From three viewpoints somebody has held the names against what they saw, and the faults are written down
- A hill behind a ridge is not named
- Position and direction never reach the server, the page's address or a shared link, and a test holds that
- It works by hand where the phone gives no direction or the visitor says no
- Tried on a real iPhone and a real Android phone

### MAP-071 — The lake at other levels

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P2, L |
| Status | proposed |
| Suitability | human decision |
| Value and outcome | People see how much the lake rises and falls, and what the high water of 2017 meant along the shore. |
| Scope | A slider for Okanagan Lake between its lowest and its highest day of record, with marks for today, the full lake and 7 June 2017, and the level written beside it. The shore and the beaches follow. Marked as another level for as long as it is on. |
| Not included | A flood map, a forecast, or levels above the highest of record; an answer for a property or an address; insurance or evacuation; the creeks (MAP-038); studies of the future (MAP-048). |
| What exists today | Okanagan Lake stands as high as its gauge says, and nobody can move it. [The assessment](LAKES-ASSESSMENT.md) tried its levels of record: at 343.25 m the map puts 779 ha of land under water, about 440 of it by mistake at Penticton, and of 350 places tried elsewhere only 41 in 100 lie that low in the laser survey. **Shown today, it would mislead.** |
| Depends on | Hard: MAP-014, MAP-051. Soft: MAP-042, MAP-058. Shared: SI-04, SI-09. Data: pictures or outlines of the high water of 2017: not looked for. Decisions: PD-06 |
| Data | In use: the gauge at Kelowna, whose zero is known, and its records: 341.19 m on 16 April 1974 and 343.25 m on 7 June 2017. The Province gives 342.48 m as the [full lake](https://news.gov.bc.ca/factsheets/factsheet-okanagan-lake-regulation-system), read in a search extract and not opened. To hold the map against: what the water reached in 2017, a lead. |
| Technical | The level is one number, `uTide`, so moving the water is easy. The shore is the work: the map covers all ground below the level, whether or not water could get there. Skaha Lake has the same number today. |
| Existing work | Steps for the shore and for Skaha Lake are in [LAKES-ASSESSMENT.md](LAKES-ASSESSMENT.md). |
| To look at | City Park, Gellatly, the flat of Penticton and a steep shore, at the lowest, the full and the highest level; a phone. |

Accepted when:

- The user has decided whether it is shown, and in what words (PD-06)
- At 343.25 m the land under water was held against the laser survey, and what is still wrong is written down
- Land that water could not reach stays dry
- It says for as long as it is on that this is not the lake today, and official flood information is linked
- No answer is given for an address

### MAP-072 — Firefighting aircraft

| Field | Value |
|---|---|
| Epic | E05 — Infrastructure and mobility |
| Priority and effort | P3, M |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | In a fire summer people recognise the aircraft they see over the lake, and understand what it is doing. |
| Scope | Shapes of their own for the kinds that fight fires here, above all the small amphibious ones that fill up on the lake and the large tankers of Penticton's base; and a card that says what the kind is and what it carries. Where an aircraft flies low along the water, "may be filling up". |
| Not included | How a fire is being fought; where water was dropped, which no feed says; aircraft that the privacy rule hides; notices or alarms; anything that brings people or boats closer. |
| What exists today | Live aircraft, drawn by class. The small amphibious kind, the Air Tractor 802, is in none of the classes, so it is drawn by its size alone; a Dash 8 tanker is drawn as an airliner. Aircraft of governments and helicopters whose owner is not known are held back. Read from the code at `24594ae` on 30 December 2026, not looked at on screen. |
| Depends on | Hard: none. Soft: MAP-003, MAP-051. Data: whether they are heard at all: not known before the fire season |
| Data | The live aircraft feed, in use. **Not known**: whether these aircraft are in it, and whether it hears them low between the hills. The Province describes [the amphibious ones](https://news.gov.bc.ca/releases/2014FLNR0106-000909): 3,025 litres in 12 to 15 seconds. That was read in a search extract, not opened. |
| Technical | First count, over a week with fires, which of them the feed gives and how low it follows them: about June 2027 at the earliest. Only then the shapes, in `web/src/live/aircraft.ts` and `models.ts`. They would serve other cities too. |
| Existing work | Classes of aircraft in `web/src/live/aircraft.ts`; what is held back in `server/src/adapters/air/_privacy.ts`. |
| To look at | Each shape beside the airliner and the light aircraft; one low over the lake; a phone. |

Accepted when:

- A count from a week with fires shows that the feed has them, or the item is put off with that reason
- The privacy rule holds back all that it did before, and its tests pass
- Filling up is said as "may be", and a drop is never claimed
- The card links to the BC Wildfire Service, and says to keep clear

### MAP-073 — The ice-age lake

| Field | Value |
|---|---|
| Epic | E06 — Digital twin experiences |
| Priority and effort | P3, L |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | People see why the silt bluffs and the benches with their vineyards are where they are: they were the bed of a lake that stood far above this one. |
| Scope | The valley filled to a level of the lake that the melting ice left, said to be a reconstruction, with a few places to look at, such as the bluffs of Penticton and the Naramata Bench, and a short text with its sources. One press leads there and back. |
| Not included | The advance and retreat of the ice year by year; more than one or two levels; a level without a source; how the land has tilted since, unless a source gives it; what the land and the water mean to the syilx Okanagan people, before PD-09 is answered. |
| What exists today | The rock of six hills has a line on its card. Nothing tells of the ice. [The assessment](GEOLOGY-ASSESSMENT.md) found no source for what the ice left that is both open and tested. |
| Depends on | Hard: MAP-051. Soft: MAP-016, MAP-047. Shared: SI-09. Data: level, age and extent of the lake: no source opened |
| Data | **The deciding question**: a published level for the lake, with its place and age. Leads: a federal map of the young sediments of Kelowna, whose terms were not read, and studies of the glacial lake. The Province's layer is "Access Only" and not to be used. |
| Technical | The water can be lifted as for another level of the lake (MAP-071), only much higher. Ground, towns and trees would stand under it: whether they are hidden, or seen through the water, is for the assessment. The old shore was not level with today's, as the land has risen since; how much is for the source to say. |
| Existing work | None. Shares the way to move the water with MAP-071; whichever comes first builds it. |
| To look at | From above the lake, from the Naramata Bench and from the bluffs; beside today; a phone. |

Accepted when:

- Level, age and extent each name a published source that was opened
- It says "reconstruction" for as long as it is on, and cannot be taken for a flood
- The user has seen the text and the first picture, and agreed them
- Leaving it brings back the lake of today

### MAP-074 — Where is it nice right now

| Field | Value |
|---|---|
| Epic | E03 — Regional discovery |
| Priority and effort | P2, M |
| Status | proposed |
| Suitability | assessment first |
| Value and outcome | Someone with a free afternoon presses one button, and sees where in the valley it is sunny, calm or above the cloud at this hour. |
| Scope | One button that asks what one is after, such as sun, no wind or snow, and lights up the places where the conditions of the hour fit, each with its reasons and how old the readings are. In winter that may be a hill above the cloud, in summer a calm beach that still has sun. |
| Not included | Forecasts; routes, travel times and plans for a day, which the [vision](PRODUCT-VISION.md#in-scope-and-not) leaves out; a ranking or a score; sponsored places; advice on safety or on the roads. |
| What exists today | The conditions of the hour are in one panel, by instrument and not by place; two or three places can be compared. The visitor has to know which places to ask about. Read from the code at `24594ae` on 30 December 2026, not looked at on screen. |
| Depends on | Hard: MAP-068, MAP-069. Soft: MAP-026, MAP-051. Shared: SI-01 |
| Data | None new: what MAP-068 and MAP-069 work out, the snow by height, and the places that have a card. |
| Technical | A view over what the two others give, not a third way to work it out. When the sun reaches a place is an item of its own ([MAP-066](#map-066--when-the-sun-reaches-a-place)). A place too far from an instrument is left out, and the page says so. |
| Existing work | The Instruments panel, `web/src/ui/conditions.ts`. |
| To look at | A grey day in January, a windy day in July, a day when nothing fits; a phone. |

Accepted when:

- Each place that lights up gives its reasons, with source and age
- When nothing fits, or too little is known, it says so
- No place is called best, and the rule is written where visitors can read it
- On three days somebody has gone to look at two of the places, and what was wrong is written down
- It gives no route and no travel time
