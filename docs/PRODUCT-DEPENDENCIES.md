# Product dependencies

What the items of the [product backlog](PRODUCT-BACKLOG.md) wait for. This file is where a dependency is decided; the backlog repeats it in short, and `tests/product-backlog.test.ts` compares the two.

| Kind | Meaning |
|---|---|
| **Hard** | work cannot safely proceed without it. The item is not `ready` until the other is `complete` |
| **Soft** | work can proceed, but is better after it. Starting before it is a choice to write down, not a fault |
| **Shared** | the work touches something another workstream is changing. Settle it as `docs/WORKTREE-PROTOCOL.md` says, before editing |
| **Data** | a source has to be found, its licence read and its quality checked |
| **Decision** | only the user can answer it |

Hard is used sparingly: for what would mislead visitors, or have to be built twice, if the order were reversed. An item that begins with an assessment may be **assessed** before its hard dependencies are complete; it may not be built.

## In short

1. **Trust comes first.** MAP-049 (sources) and MAP-051 (observed or estimated) stand under the layer panel, the information panels and everything that shows history, floods or scenarios. MAP-050 (freshness) stands under the dashboard.
2. **Then one pattern for layers.** MAP-057 stands under MAP-002 and MAP-003.
3. **Discovery does not have to wait.** MAP-017 to MAP-025 are better on the layer panel, but WS-GOLF and WS-COURTS have shown that they work without it.
4. **The audit informs, it does not block.** MAP-010 gives MAP-011 its order. Neighbourhoods under way carry on.
5. **The way is clear for the shared files, for now.** Search, the layer list, the place card and the app shell came together on main on 25 December 2026, and no open branch changes them. Whichever of Q004, Q005 and Q006 is in progress holds them (PD-03), so only one of the three runs at a time.

## The matrix

An empty cell means none is known.

| Item | Hard | Soft | Shared | Decisions |
|---|---|---|---|---|
| MAP-001 |  | MAP-003, MAP-057 | SI-01, SI-02 |  |
| MAP-002 | MAP-049, MAP-051, MAP-057 | MAP-050 | SI-01, SI-03 |  |
| MAP-003 | MAP-049, MAP-051, MAP-057 | MAP-050 | SI-01, SI-02 |  |
| MAP-004 |  | MAP-010 | SI-01, SI-08 |  |
| MAP-005 |  | MAP-001, MAP-007 | SI-01 |  |
| MAP-006 |  | MAP-051 | SI-01, SI-04 |  |
| MAP-007 | MAP-001 | MAP-002 | SI-01 |  |
| MAP-008 |  | MAP-002, MAP-003 | SI-01 |  |
| MAP-009 |  | MAP-002, MAP-004 | SI-01, SI-12 |  |
| MAP-010 |  | MAP-049 |  |  |
| MAP-011 |  | MAP-010, MAP-053, MAP-057 | SI-05, SI-06, SI-08 |  |
| MAP-012 |  | MAP-002, MAP-006 | SI-03, SI-04, SI-10 |  |
| MAP-013 | MAP-003, MAP-049 | MAP-051 | SI-02, SI-06 |  |
| MAP-014 |  | MAP-010 | SI-04, SI-05, SI-09 |  |
| MAP-015 | MAP-054 | MAP-010 | SI-05, SI-06, SI-10 |  |
| MAP-016 |  | MAP-003, MAP-049 | SI-02, SI-03, SI-05 | PD-09 |
| MAP-017 |  | MAP-002, MAP-003, MAP-010 | SI-02, SI-03, SI-08 |  |
| MAP-018 |  | MAP-002, MAP-003, MAP-010, MAP-029, MAP-051 | SI-02, SI-07, SI-08, SI-09 |  |
| MAP-019 |  | MAP-002, MAP-010, MAP-012 | SI-04, SI-07, SI-12 |  |
| MAP-020 |  | MAP-002, MAP-010, MAP-019 | SI-03, SI-07, SI-12 |  |
| MAP-021 |  | MAP-002, MAP-003, MAP-010 | SI-02, SI-07 |  |
| MAP-022 |  | MAP-002, MAP-003, MAP-010 | SI-02, SI-08 | PD-09 |
| MAP-023 |  | MAP-002, MAP-010, MAP-017 | SI-02, SI-07 |  |
| MAP-024 |  | MAP-002, MAP-010, MAP-051 | SI-02, SI-05, SI-07, SI-10 |  |
| MAP-025 |  | MAP-002, MAP-009, MAP-022 | SI-02 |  |
| MAP-026 | MAP-003, MAP-050 | MAP-002, MAP-051 | SI-01 |  |
| MAP-027 | MAP-026, MAP-051 | MAP-052 | SI-01 |  |
| MAP-028 |  | MAP-003, MAP-012 | SI-03, SI-04, SI-09 |  |
| MAP-029 | MAP-050 | MAP-014, MAP-028 | SI-09 |  |
| MAP-030 |  | MAP-026, MAP-051 |  |  |
| MAP-031 | MAP-051 | MAP-015 | SI-06, SI-10 | PD-09 |
| MAP-032 | MAP-050, MAP-051 | MAP-026, MAP-030 |  |  |
| MAP-033 | MAP-051, MAP-053 | MAP-015, MAP-042 | SI-05, SI-06, SI-10 |  |
| MAP-034 |  | MAP-002, MAP-020, MAP-035, MAP-036 | SI-03 |  |
| MAP-035 |  | MAP-002, MAP-051 | SI-03 |  |
| MAP-036 | MAP-003 | MAP-002 | SI-03 |  |
| MAP-037 | MAP-049 | MAP-002, MAP-052 | SI-03 | PD-05 |
| MAP-038 | MAP-049, MAP-051 | MAP-012, MAP-028 | SI-03, SI-04, SI-09 | PD-06 |
| MAP-039 | MAP-049, MAP-050 | MAP-013 |  | PD-07 |
| MAP-040 |  | MAP-003, MAP-015, MAP-052 | SI-02, SI-06, SI-10 |  |
| MAP-041 | MAP-049, MAP-051 | MAP-026, MAP-050 |  | PD-09, PD-10 |
| MAP-042 |  | MAP-004, MAP-051 | SI-01 |  |
| MAP-043 | MAP-041 | MAP-014 |  |  |
| MAP-044 |  | MAP-004, MAP-011, MAP-053 | SI-01, SI-12 |  |
| MAP-045 | MAP-006 | MAP-012, MAP-014 | SI-04 |  |
| MAP-046 | MAP-053 | MAP-011, MAP-013 | SI-10 | PD-08 |
| MAP-047 |  | MAP-009, MAP-041, MAP-049 | SI-08, SI-12 | PD-09 |
| MAP-048 | MAP-049, MAP-051 | MAP-030, MAP-038, MAP-042 |  | PD-06 |
| MAP-049 |  |  | SI-08, SI-11 |  |
| MAP-050 |  | MAP-049 | SI-11 |  |
| MAP-051 |  | MAP-049 | SI-02, SI-11 |  |
| MAP-052 | MAP-049, MAP-051 | MAP-010, MAP-050 | SI-03, SI-11 |  |
| MAP-053 |  | MAP-054, MAP-057 | SI-10 | PD-10 |
| MAP-054 |  |  |  |  |
| MAP-055 |  | MAP-050, MAP-054 |  |  |
| MAP-056 |  | MAP-001, MAP-002, MAP-003 | SI-01, SI-02 |  |
| MAP-057 |  | MAP-049 | SI-01, SI-03 |  |
| MAP-058 |  | MAP-010, MAP-053 | SI-04, SI-06 |  |
| MAP-059 |  | MAP-010, MAP-049 | SI-06, SI-08 | PD-13 |
| MAP-060 |  | MAP-003, MAP-022, MAP-049 | SI-02, SI-08 |  |
| MAP-061 |  | MAP-001, MAP-008 | SI-01 |  |
| MAP-062 |  | MAP-002, MAP-003, MAP-022 | SI-02, SI-07 |  |
| MAP-063 |  | MAP-007, MAP-042 | SI-01 |  |
| MAP-064 |  | MAP-049, MAP-051 | SI-08 |  |
| MAP-065 |  | MAP-053, MAP-060 | SI-05, SI-06, SI-08, SI-10 |  |
| MAP-066 |  | MAP-042, MAP-051, MAP-058 | SI-01, SI-02, SI-04 |  |
| MAP-067 |  | MAP-025, MAP-051 | SI-02, SI-03 |  |
| MAP-068 |  | MAP-026, MAP-051, MAP-054 | SI-01, SI-03 |  |
| MAP-069 |  | MAP-018, MAP-026, MAP-051 | SI-01, SI-02 |  |
| MAP-070 |  | MAP-059, MAP-061 | SI-01 |  |
| MAP-071 | MAP-014, MAP-051 | MAP-042, MAP-058 | SI-04, SI-09 | PD-06 |
| MAP-072 |  | MAP-003, MAP-051 |  |  |
| MAP-073 | MAP-051 | MAP-016, MAP-047 | SI-09 |  |
| MAP-074 | MAP-068, MAP-069 | MAP-026, MAP-051 | SI-01 |  |

## Hard dependencies, drawn

An arrow leads from what has to come first. Items that are not here have no hard dependency on another item.

```mermaid
flowchart LR
  M001["MAP-001 Universal map search"]
  M002["MAP-002 Central layer management interface"]
  M003["MAP-003 Universal identify and information panels"]
  M006["MAP-006 Distance, area and elevation measurement"]
  M007["MAP-007 Shareable map views and deep links"]
  M013["MAP-013 Regional building intelligence"]
  M014["MAP-014 Shoreline and lake geography improvements"]
  M015["MAP-015 Forest and vegetation detail"]
  M026["MAP-026 Environmental conditions dashboard"]
  M027["MAP-027 Location-based environmental comparison"]
  M029["MAP-029 Lake ecosystem and water quality"]
  M031["MAP-031 Wildfire landscape recovery"]
  M032["MAP-032 Environmental anomaly detection"]
  M033["MAP-033 Seasonal landscape simulation"]
  M036["MAP-036 Road and highway infrastructure explorer"]
  M037["MAP-037 Regional utility infrastructure"]
  M038["MAP-038 Floodplain and stormwater geography"]
  M039["MAP-039 Development and construction tracker"]
  M041["MAP-041 Historical map time machine"]
  M043["MAP-043 Historical geographic comparison"]
  M045["MAP-045 Interactive terrain cross-sections"]
  M046["MAP-046 Immersive street-level exploration"]
  M048["MAP-048 Scenario-based environmental visualisation"]
  M049["MAP-049 Unified data provenance framework"]
  M050["MAP-050 Data freshness and health indicators"]
  M051["MAP-051 Observed versus estimated visual language"]
  M052["MAP-052 Data coverage and confidence indicators"]
  M053["MAP-053 Layer loading and rendering optimisation"]
  M054["MAP-054 Map performance monitoring"]
  M057["MAP-057 Reusable regional layer architecture"]
  M068["MAP-068 Above the cloud"]
  M069["MAP-069 Beaches by wind and sun"]
  M071["MAP-071 The lake at other levels"]
  M073["MAP-073 The ice-age lake"]
  M074["MAP-074 Where is it nice right now"]
  M049 --> M002
  M051 --> M002
  M057 --> M002
  M049 --> M003
  M051 --> M003
  M057 --> M003
  M001 --> M007
  M003 --> M013
  M049 --> M013
  M054 --> M015
  M003 --> M026
  M050 --> M026
  M026 --> M027
  M051 --> M027
  M050 --> M029
  M051 --> M031
  M050 --> M032
  M051 --> M032
  M051 --> M033
  M053 --> M033
  M003 --> M036
  M049 --> M037
  M049 --> M038
  M051 --> M038
  M049 --> M039
  M050 --> M039
  M049 --> M041
  M051 --> M041
  M041 --> M043
  M006 --> M045
  M053 --> M046
  M049 --> M048
  M051 --> M048
  M049 --> M052
  M051 --> M052
  M014 --> M071
  M051 --> M071
  M051 --> M073
  M068 --> M074
  M069 --> M074
```

## Why

| Item | Kind | Depends on | Because |
|---|---|---|---|
| MAP-001 | soft | MAP-057 | search entries are best declared with the layer |
| MAP-001 | soft | MAP-003 | a result opens a panel; the present cards will do until then |
| MAP-002 | hard | MAP-049 | a layer cannot state its source until layers are linked to source records |
| MAP-002 | hard | MAP-051 | the panel shows how each layer is known, in the agreed words |
| MAP-002 | hard | MAP-057 | the panel is built on the way layers declare themselves |
| MAP-002 | soft | MAP-050 | freshness can be added to the panel later, as "not known" until then |
| MAP-003 | hard | MAP-049 | a panel cannot name a source that is not linked to the feature |
| MAP-003 | hard | MAP-051 | every panel shows the basis, in the agreed words |
| MAP-003 | hard | MAP-057 | picking and panels are part of how a layer declares itself |
| MAP-003 | soft | MAP-050 | age is shown for feeds already; baked data can follow |
| MAP-004 | soft | MAP-010 | the audit shows which communities lack a view |
| MAP-005 | soft | MAP-001 | a saved place uses the same identifier; saved views do not need it |
| MAP-005 | soft | MAP-007 | export and links can share one format |
| MAP-006 | soft | MAP-051 | a result says how sure it is |
| MAP-007 | hard | MAP-001 | a link to a thing needs the lasting identifier that search gives it |
| MAP-007 | soft | MAP-002 | layers in a link follow the final layer names |
| MAP-008 | soft | MAP-002 | the layer panel is one of the main things to fit on a phone |
| MAP-008 | soft | MAP-003 | so is the information panel |
| MAP-009 | soft | MAP-004 | starting points are presets |
| MAP-009 | soft | MAP-002 | an introduction should show the final tools |
| MAP-010 | soft | MAP-049 | grades use source records; the present registry will do |
| MAP-011 | soft | MAP-010 | the audit informs the order; work under way does not wait |
| MAP-011 | soft | MAP-057 | landmarks and layers are simpler to add on the agreed pattern |
| MAP-011 | soft | MAP-053 | each detailed area adds drawing cost |
| MAP-012 | soft | MAP-006 | both answer "how high" |
| MAP-012 | soft | MAP-002 | it is a layer with a legend |
| MAP-013 | hard | MAP-049 | no building record ships without a source and licence for each field |
| MAP-013 | hard | MAP-003 | facts are shown in the shared panel |
| MAP-013 | soft | MAP-051 | height is measured, recorded or estimated |
| MAP-014 | soft | MAP-010 | the audit lists shores and lakes that are wrong |
| MAP-015 | hard | MAP-054 | trees are the costliest addition: measure before adding |
| MAP-015 | soft | MAP-010 | the audit grades vegetation by area |
| MAP-016 | soft | MAP-003 | features are explained in the shared panel |
| MAP-016 | soft | MAP-049 | geology comes from sources not yet recorded |
| MAP-017 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-017 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-017 | soft | MAP-003 | cards take the shared form |
| MAP-018 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-018 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-018 | soft | MAP-003 | cards take the shared form |
| MAP-018 | soft | MAP-051 | facilities and shore type are sourced or representative |
| MAP-018 | soft | MAP-029 | water quality, where it exists, belongs on a beach card |
| MAP-019 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-019 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-019 | soft | MAP-012 | climb and profile use the same heights |
| MAP-020 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-020 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-020 | soft | MAP-019 | one line format for trails and cycle routes |
| MAP-021 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-021 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-021 | soft | MAP-003 | cards take the shared form |
| MAP-022 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-022 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-022 | soft | MAP-003 | cards take the shared form |
| MAP-023 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-023 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-023 | soft | MAP-017 | many campgrounds are in parks |
| MAP-024 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-024 | soft | MAP-010 | the audit shows where coverage is thin |
| MAP-024 | soft | MAP-051 | crops are stated or representative |
| MAP-025 | soft | MAP-002 | the layer panel is the foundation for discovery layers; what exists already runs without it |
| MAP-025 | soft | MAP-022 | suggestions are lists of places |
| MAP-025 | soft | MAP-009 | both decide what a newcomer sees first |
| MAP-026 | hard | MAP-003 | each figure leads to an information panel, and a second kind of panel must not be made |
| MAP-026 | hard | MAP-050 | a summary of conditions without ages would mislead |
| MAP-026 | soft | MAP-002 | the dashboard switches layers; the present switches will do |
| MAP-026 | soft | MAP-051 | some figures are estimates |
| MAP-027 | hard | MAP-026 | it compares the figures the dashboard defines |
| MAP-027 | hard | MAP-051 | measured and estimated figures stand side by side |
| MAP-027 | soft | MAP-052 | distance to the nearest station is a kind of confidence |
| MAP-028 | soft | MAP-012 | paths of water use slope |
| MAP-028 | soft | MAP-003 | a watershed is identified by a click |
| MAP-029 | hard | MAP-050 | samples are old by nature and must show it |
| MAP-029 | soft | MAP-028 | a sample belongs to a watershed and a lake |
| MAP-029 | soft | MAP-014 | values are shown by lake |
| MAP-030 | soft | MAP-026 | both show weather by station |
| MAP-030 | soft | MAP-051 | normals are historical, not observed now |
| MAP-031 | hard | MAP-051 | measured and illustrated recovery must be told apart |
| MAP-031 | soft | MAP-015 | recovery is a change in the vegetation drawn |
| MAP-032 | hard | MAP-050 | a stopped sensor must not look like an anomaly |
| MAP-032 | hard | MAP-051 | notices state their certainty |
| MAP-032 | soft | MAP-030 | normals for weather come from there |
| MAP-032 | soft | MAP-026 | notices lead to the dashboard |
| MAP-033 | hard | MAP-051 | a simulated season must not look like the present |
| MAP-033 | hard | MAP-053 | it is the most demanding view of the whole map |
| MAP-033 | soft | MAP-015 | vegetation must exist to change |
| MAP-033 | soft | MAP-042 | it extends the season controls |
| MAP-034 | soft | MAP-002 | modes are layers |
| MAP-034 | soft | MAP-035 | transit is one of the modes |
| MAP-034 | soft | MAP-036 | roads are another |
| MAP-034 | soft | MAP-020 | so are cycle routes |
| MAP-035 | soft | MAP-002 | routes and stops are layers |
| MAP-035 | soft | MAP-051 | timetables are scheduled, not observed |
| MAP-036 | hard | MAP-003 | roads must be selectable |
| MAP-036 | soft | MAP-002 | road class is a layer |
| MAP-037 | hard | MAP-049 | terms differ by utility and must be recorded |
| MAP-037 | soft | MAP-002 | networks are layers |
| MAP-037 | soft | MAP-052 | coverage by community must be visible |
| MAP-038 | hard | MAP-049 | each flood map needs its author, year and purpose |
| MAP-038 | hard | MAP-051 | modelled water must not look like observed water |
| MAP-038 | soft | MAP-028 | floodplains belong to watersheds |
| MAP-038 | soft | MAP-012 | terrain explains them |
| MAP-039 | hard | MAP-049 | each project needs an official source |
| MAP-039 | hard | MAP-050 | status goes out of date quickly |
| MAP-039 | soft | MAP-013 | projects replace or join buildings |
| MAP-040 | soft | MAP-003 | a tree is identified by a click |
| MAP-040 | soft | MAP-015 | both draw trees |
| MAP-040 | soft | MAP-052 | areas without data must be blank |
| MAP-041 | hard | MAP-049 | each map needs its maker and terms |
| MAP-041 | hard | MAP-051 | a historical map must not look like the present |
| MAP-041 | soft | MAP-050 | the year shown uses the same form as other dates |
| MAP-041 | soft | MAP-026 | layers of conditions are hidden while the past is shown |
| MAP-042 | soft | MAP-051 | a preview is marked as such |
| MAP-042 | soft | MAP-004 | views worth seeing at dusk are presets |
| MAP-043 | hard | MAP-041 | it compares what the time machine provides |
| MAP-043 | soft | MAP-014 | old shorelines are compared with the present one |
| MAP-044 | soft | MAP-011 | flights are best over detailed areas |
| MAP-044 | soft | MAP-004 | flights join presets |
| MAP-044 | soft | MAP-053 | loading has to keep up |
| MAP-045 | hard | MAP-006 | it uses the tool for drawing a line |
| MAP-045 | soft | MAP-012 | and the same heights |
| MAP-045 | soft | MAP-014 | lake bed, where depth is known |
| MAP-046 | hard | MAP-053 | near views need limits and savings first |
| MAP-046 | soft | MAP-011 | only detailed areas hold up at walking height |
| MAP-046 | soft | MAP-013 | buildings are met face to face |
| MAP-047 | soft | MAP-009 | stories are one way to explore |
| MAP-047 | soft | MAP-041 | old maps illustrate them |
| MAP-047 | soft | MAP-049 | texts and pictures need recorded rights |
| MAP-048 | hard | MAP-049 | each scenario cites a study |
| MAP-048 | hard | MAP-051 | a scenario must never look like the present |
| MAP-048 | soft | MAP-038 | flood scenarios build on flood maps |
| MAP-048 | soft | MAP-030 | climate scenarios build on the record |
| MAP-048 | soft | MAP-042 | uses the same controls for light and season |
| MAP-050 | soft | MAP-049 | the age of baked data belongs in its source record |
| MAP-051 | soft | MAP-049 | terms are applied source by source |
| MAP-052 | hard | MAP-049 | confidence rests on the source |
| MAP-052 | hard | MAP-051 | confidence uses the agreed words |
| MAP-052 | soft | MAP-050 | age is one reason for low confidence |
| MAP-052 | soft | MAP-010 | the audit supplies the grades |
| MAP-053 | soft | MAP-054 | measure before improving |
| MAP-053 | soft | MAP-057 | savings are simpler on one pattern |
| MAP-055 | soft | MAP-050 | failures are shown in the freshness form |
| MAP-055 | soft | MAP-054 | failures should be noticed |
| MAP-056 | soft | MAP-001, MAP-002, MAP-003 | the audit is best done on the final form; fixes to what exists need not wait |
| MAP-057 | soft | MAP-049 | a layer declares its source |
| MAP-058 | soft | MAP-010 | the audit says where the ground is furthest out |
| MAP-058 | soft | MAP-053 | finer ground makes larger tiles |
| MAP-059 | soft | MAP-010 | the audit shows which outlines mislead |
| MAP-059 | soft | MAP-049 | a boundary needs its source beside it |
| MAP-060 | soft | MAP-003 | the picture has one place on the shared card |
| MAP-060 | soft | MAP-022 | more places with cards, more to show; those that have one need not wait |
| MAP-060 | soft | MAP-049 | each picture has a maker and a licence to record; the credit on the card will do until then |
| MAP-061 | soft | MAP-001 | what is near comes from the things that search knows |
| MAP-061 | soft | MAP-008 | it is used on a phone, outdoors, above all |
| MAP-062 | soft | MAP-002 | places to eat and stay are layers |
| MAP-062 | soft | MAP-003 | cards take the shared form |
| MAP-062 | soft | MAP-022 | both need a written rule of what is included |
| MAP-063 | soft | MAP-007 | the picture and the link to its view belong together |
| MAP-063 | soft | MAP-042 | the light and season chosen make the picture |
| MAP-064 | soft | MAP-049 | the record of the pages named on cards is there, and each new page falls under it |
| MAP-064 | soft | MAP-051 | the card says in the same words how a thing is known |
| MAP-065 | soft | MAP-053 | each model and each colour adds drawing cost |
| MAP-065 | soft | MAP-060 | the pictures whose licences were read there can show the colours |
| MAP-066 | soft | MAP-042 | it sets the light of the map with the same controls |
| MAP-066 | soft | MAP-051 | a time that is worked out must not look measured |
| MAP-066 | soft | MAP-058 | the better the ground, the better the time |
| MAP-067 | soft | MAP-025 | both make lists by season, and should make one |
| MAP-067 | soft | MAP-051 | "usually" is one of the ways a thing is known |
| MAP-068 | soft | MAP-026 | the line belongs with the other conditions |
| MAP-068 | soft | MAP-051 | a height worked out must not look measured |
| MAP-068 | soft | MAP-054 | a large see-through sheet costs drawing time: measure before and after |
| MAP-069 | soft | MAP-018 | finding and comparing beaches by their facilities is there; this adds the hour |
| MAP-069 | soft | MAP-026 | the wind of the hour is one of its figures |
| MAP-069 | soft | MAP-051 | shelter is worked out, not measured |
| MAP-070 | soft | MAP-059 | official names and their places are its list |
| MAP-070 | soft | MAP-061 | it gives the position, and the rule that it stays in the page |
| MAP-071 | hard | MAP-014 | at the level of 2017 the present shore puts dry land under water, above all in Penticton |
| MAP-071 | hard | MAP-051 | a lake at another level must not look like the lake today |
| MAP-071 | soft | MAP-042 | one way to choose another time, and to come back |
| MAP-071 | soft | MAP-058 | what floods on the map depends on the ground beside the lake |
| MAP-072 | soft | MAP-003 | the aircraft card is part of the one card |
| MAP-072 | soft | MAP-051 | "may be filling up" is worked out, not observed |
| MAP-073 | hard | MAP-051 | a valley under water must not look like the present, nor like a flood |
| MAP-073 | soft | MAP-016 | the benches and what made them are its subject |
| MAP-073 | soft | MAP-047 | it could be a stop of a told story |
| MAP-074 | hard | MAP-068 | without it a winter day has no answer: the button would send people into the cloud |
| MAP-074 | hard | MAP-069 | wind and sun by place are worked out there, and should not be built twice |
| MAP-074 | soft | MAP-026 | the figures and their ages are its own |
| MAP-074 | soft | MAP-051 | every reason says whether it is measured or worked out |

## Shared interfaces

Read from the branches on 25 December 2026, 05:10 UTC. "On" means that the workstream has changed it, not that it owns it: the register gives none of the feature workstreams a file.

| ID | Interface | Where | Workstreams on it | Items |
|---|---|---|---|---|
| SI-01 | App shell and search | `web/src/main.ts`, `web/src/ui/app.ts`, `web/src/style.css` | none open. WS-GOLF and WS-COURTS are on main | MAP-001, MAP-002, MAP-003, MAP-004, MAP-005, MAP-006, MAP-007, MAP-008, MAP-009, MAP-026, MAP-027, MAP-042, MAP-044, MAP-056, MAP-057, MAP-061, MAP-063, MAP-066, MAP-068, MAP-069, MAP-070, MAP-074 |
| SI-02 | Place card | `web/src/ui/place.ts` | none open. WS-GOLF wrote it, WS-COURTS's places use it, both on main | MAP-001, MAP-003, MAP-013, MAP-016, MAP-017, MAP-018, MAP-021, MAP-022, MAP-023, MAP-024, MAP-025, MAP-040, MAP-051, MAP-056, MAP-060, MAP-062, MAP-066, MAP-067, MAP-069 |
| SI-03 | Layer list and overlays | `web/src/live/layers.ts`, `web/src/live/overlays.ts`, `web/src/live/world.ts` | none open. WS-GOLF and WS-COURTS are on main | MAP-002, MAP-012, MAP-016, MAP-017, MAP-020, MAP-028, MAP-034, MAP-035, MAP-036, MAP-037, MAP-038, MAP-052, MAP-057, MAP-067, MAP-068 |
| SI-04 | Height of the ground | `height()` and `drape()` in `tools/bake/bake.py`, `web/src/engine/tiles.ts`, `web/src/engine/finer.ts`, `cities/kelowna/bake/terrain.py` | WS-NORTHEND, WS-BEACHES. WS-KETTLE's unfinished change was left out of main | MAP-006, MAP-012, MAP-014, MAP-019, MAP-028, MAP-038, MAP-045, MAP-058, MAP-066, MAP-071 |
| SI-05 | Shared numbers | Ground types, prop kinds, wall colours, street bits | none open. Settled by the release of 25 December; a new number goes into `SHARED-NUMBERS.md` first | MAP-011, MAP-014, MAP-015, MAP-016, MAP-024, MAP-033, MAP-065 |
| SI-06 | Bake settings and hooks | `tools/bake/bake.py`, `tools/bake/detail.py`, `cities/kelowna/bake.json`, `cities/kelowna/bake/opendata.py` | WS-NORTHEND, WS-BEACHES, WS-PANDOSY, `claude/rutland` | MAP-011, MAP-013, MAP-015, MAP-031, MAP-033, MAP-040, MAP-058, MAP-059, MAP-065 |
| SI-07 | Outdoors data | `cities/kelowna/static/city/outdoors.json`, `tools/bake/outdoors.py`, `web/src/live/outdoors.ts` | none open. WS-COURTS made it, on main | MAP-018, MAP-019, MAP-020, MAP-021, MAP-023, MAP-024, MAP-062 |
| SI-08 | The city's own lists | `cities/kelowna/places/`: views and landmarks, a file for each neighbourhood; `cities/kelowna/city.json`: credits, labels | WS-BEACHES, WS-PANDOSY, `claude/rutland` | MAP-004, MAP-011, MAP-017, MAP-018, MAP-022, MAP-047, MAP-049, MAP-059, MAP-060, MAP-064, MAP-065 |
| SI-09 | Water and lake level | `web/src/engine/water.ts`, `web/src/live/docks.ts`, `tools/bake/beach.py` | WS-BEACHES. WS-COURTS and WS-MISSION are on main | MAP-014, MAP-018, MAP-028, MAP-029, MAP-038, MAP-071, MAP-073 |
| SI-10 | Drawing of ground, trees and buildings | `web/src/engine/ground.ts`, `props.ts`, `buildings.ts`, `trees.ts` | WS-BEACHES (`ground.ts`). The others are on main | MAP-012, MAP-015, MAP-024, MAP-031, MAP-033, MAP-040, MAP-046, MAP-053, MAP-065 |
| SI-11 | Source records | `shared/model.ts`, `cities/kelowna/registry/sources.json` | the Rail Trail branch adds a file beside it. WS-GOLF is on main | MAP-049, MAP-050, MAP-051, MAP-052 |
| SI-12 | Tours | `web/src/live/tours.ts`, `cities/kelowna/static/city/tours/tours.json` | `claude/nice-newton-yh9198` (Rail Trail) | MAP-009, MAP-019, MAP-020, MAP-044, MAP-047 |

## Data that has to be found or cleared

"Not tested" means that nobody has read the terms or fetched anything for this purpose. These are questions, not sources. What is missing in one place, and what was found there, is in the [register of opportunities](GEOGRAPHIC-OPPORTUNITIES.md).

| Item | What is missing |
|---|---|
| MAP-011 | Open data of municipalities other than Kelowna: not established |
| MAP-012 | The laser survey was tested on 25 December 2026: it covers 68% of the map and 107 of the 111 areas (OPP-001). A source for Lumby, Beaverdell, Carmi and Big White: not tested (OPP-805) |
| MAP-013 | Building records: no source verified; reuse terms unknown |
| MAP-014 | Lake depths: only scanned maps, open but not opened yet ([LAKES-ASSESSMENT.md](LAKES-ASSESSMENT.md#sources-tested)) |
| MAP-015 | Forest inventory beyond what is in use: not tested |
| MAP-016 | Bedrock and faults: tested, open. Young sediments: none that is open and tested |
| MAP-017 | Names and managers: the Province's open list, terms read ([DISCOVERY-DATA.md](DISCOVERY-DATA.md)). Outlines of protected areas: see there (OPP-003) |
| MAP-018 | Beach facts outside Kelowna: not collected |
| MAP-019 | Official trail data: not tested |
| MAP-020 | Kelowna's cycling network: in use since Q042. Penticton's lanes and Vernon's paths: tested, and built by Q116 and Q115. Vernon's lanes: found, their terms not settled. West Kelowna (Q117): no list found |
| MAP-021 | Libraries, halls and schools: the Province's open lists, in use since Q041. Municipal lists: not tested |
| MAP-022 | Rights to descriptions |
| MAP-023 | The Province's recreation sites: open, in use since Q040. Provincial campgrounds: not tested (OPP-004) |
| MAP-024 | Crops by field: not tested |
| MAP-025 | Event listings: no feed verified |
| MAP-028 | Watershed boundaries and streams: tested, open ([WATERSHEDS-ASSESSMENT.md](WATERSHEDS-ASSESSMENT.md#sources)) |
| MAP-029 | Water quality: the Province's places tested, open; the results not fetched |
| MAP-030 | Climate archive: tested, terms already in use ([CLIMATE-ASSESSMENT.md](CLIMATE-ASSESSMENT.md#sources)) |
| MAP-031 | Satellite measures of regrowth: not tested |
| MAP-033 | Dates of blossom, leaf and snow by height: no source verified |
| MAP-034 | Intercity services: no source verified |
| MAP-036 | City street works: no town publishes them as open data |
| MAP-037 | Utilities other than Kelowna's water and drains: not tested, some likely withheld |
| MAP-038 | Floodplain maps: age, licence and coverage unknown |
| MAP-039 | Permits and projects: no source verified |
| MAP-040 | Trees of other communities: not tested |
| MAP-041 | Historical maps and photographs: archives and terms unknown |
| MAP-043 | As MAP-041 |
| MAP-047 | Rights to texts and pictures |
| MAP-048 | Published regional studies: none reviewed |
| MAP-059 | The Province's boundaries and names answered on 25 December 2026; terms not read. Municipal neighbourhood outlines: not tested (OPP-002, OPP-402) |
| MAP-060 | Photographs with an open licence: found by a search on Wikimedia Commons, licences not read file by file |
| MAP-062 | Places to eat and stay: not counted, and not checked for places that have closed. HelloBC accommodation: open, 193 records, quality not tested |
| MAP-065 | The colours of buildings: photographs with an open licence, as a reference only. Which buildings have one: not counted |
| MAP-067 | Birds by week: iNaturalist and GBIF, not opened. Kokanee on the shore: tested, open, until 2018; in the creeks: not looked for |
| MAP-068 | Height of the base and top of low cloud: no source opened |
| MAP-069 | Water temperature of the lakes: a lead, not opened |
| MAP-071 | What the high water of 2017 reached: not looked for |
| MAP-072 | Whether firefighting aircraft are in the feed: not known before a fire season |
| MAP-073 | Level, age and extent of the glacial lake: no source opened |

## Decisions for the user

| ID | Question | Why it matters | Holds up |
|---|---|---|---|
| PD-01 | Which ground and prop numbers stand? | **Answered on 25 December 2026** by the release the user merged: those on main. They cannot change any more | nothing now. A new number needs an entry in `SHARED-NUMBERS.md` |
| PD-02 | How do the finished workstreams reach main, and do the skill and this backlog follow? | **Answered on 25 December 2026**: gathered on `claude/next-release` with their map, by a pull request the user merges. The rules, the skill and this backlog are on main | nothing now. Each release needs its own yes |
| PD-03 | Who writes and answers for each shared file, above all search, the layer list and the place card? | **Answered by the user on 25 December 2026**: whichever of Q004, Q005 and Q006 is in progress owns them while it lasts, and gives them back when it ends. How is in the [work queue](WORK-QUEUE.md#who-holds-the-shared-files) | nothing now |
| PD-04 | Switch GitHub Issues on for this repository? | **Answered by the user on 25 December 2026**: yes. They are on, with six first tasks. See the [work queue](WORK-QUEUE.md#github-issues) | nothing now |
| PD-05 | Which utilities may be shown, and in how much detail? | Safety of infrastructure, and owners' wishes | MAP-037 |
| PD-06 | Should flood maps and "what if" scenarios be shown to the public, and in what words? | People may act on them | MAP-038, MAP-048, MAP-071 |
| PD-07 | Which development projects are shown, and how current must they be? | Out-of-date status misleads; applicants are people | MAP-039 |
| PD-08 | What should street level be? | Several very different and costly answers | MAP-046 |
| PD-09 | Which stories are told, by whom, and with whose permission? | Includes syilx Okanagan history and names, and the people who lost homes to fire | MAP-047, and texts in MAP-016, MAP-022, MAP-031 and MAP-041 |
| PD-10 | What limits are set for speed, first load and hosting cost? | **Answered in part by the user on 29 December 2026**: the [limits for a first visit](PERFORMANCE.md#limits) hold, 10.5 MB in all. Speed and hosting cost are open: the host includes 5 GB of traffic a month | MAP-041, MAP-053 and every item that adds much data |
| PD-11 | May visits be measured, and how, to judge success? | The page can report to a tag manager; whether this site does so was not checked | The measures in the product vision |
| PD-12 | Do the eight regions stand as proposed? | **Answered by the user on 25 December 2026**: yes, with their names. The doubtful places and the evidence are in the [programme](GEOGRAPHIC-PROGRAMME.md#what-did-not-fit-and-what-was-decided) | nothing now |
| PD-13 | Are First Nations consulted before the map shows more of their communities, places and names? Who asks, and how? | **Answered in part by the user on 25 December 2026**: they are consulted, for certain. Until a community has answered, what is there stays and nothing is added: see [the rule](GEOGRAPHIC-PROGRAMME.md#first-nations). **The user approaches them**, and is finding out whom to ask about what. No agent writes to anyone | OPP-015, the reserves in MAP-059, and cards for places on reserve land |
| PD-14 | After what is under way: depth in Kelowna's next neighbourhoods, or first landmarks in the communities that have none? | **Answered by the user on 25 December 2026**: the other communities first, with Penticton as the pilot, in the [agreed order](GEOGRAPHIC-OPPORTUNITIES.md#recommended-sequence). Each step still needs its own yes | nothing now. OPP-301, OPP-302 and OPP-303 come after the first of them |
| PD-15 | Do surveyed ground for the whole region, and places with their official boundaries, become items? | **Answered by the user on 25 December 2026**: yes. They are MAP-058 and MAP-059, both proposed | nothing now |

## Changing this file

A dependency is added, dropped or moved between hard and soft with its reason, in the same commit as the "Depends on" row of the backlog. Hard dependencies may not form a circle, and no item may have a hard dependency on one of
lower priority: raise the other, or make it soft. The test checks both. On 25 December 2026 neither happens.
