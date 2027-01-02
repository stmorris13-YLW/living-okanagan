# Work queue

What comes next from the [product backlog](PRODUCT-BACKLOG.md), whether it is ready, and whether it is allowed. It is a view of the backlog, not a second one: what an item *is* stands there, and is not repeated here. *Where* an item is needed stands in the [geographic programme](GEOGRAPHIC-PROGRAMME.md).

**Being in this queue does not authorise anyone to do the work.** Neither does being first, being `ready`, or being `queued`. Only `authorised` does, and only the user gives it.

## The queue

**Only what the column "Authorisation" says is authorised.** Everything else is a proposal, or waits its turn.

| Queue ID | Work | Backlog | Mode | State | Authorisation | Waits for |
|---|---|---|---|---|---|---|
| Q001 | Regional map coverage audit | MAP-010 | research | complete | authorised by the user, 25 December 2026: grade all 111 areas and the land between them on the released map `living-kelowna-city-35b1cece0c.tar`, as a report and a script that can be run again; branch `claude/coverage-audit`; no application file changes | nothing |
| Q002 | Data provenance, freshness and observed/estimated framework | MAP-049, MAP-050, MAP-051 | assessment | complete | authorised by the user, 29 December 2026: the assessment of data sources, freshness and observed or estimated; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q003 | Reusable layer architecture assessment | MAP-057 | assessment | complete | authorised by the user, 29 December 2026: the assessment of the shared layer structure; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q004 | Universal layer management | MAP-002 | implementation | complete | authorised by the user, 29 December 2026: the Layers panel, with source, basis and age for each layer, a filter and presets; the city names its own groups (L4) and hides what it does not have (L5); no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q005 | Universal identify and information panels | MAP-003 | implementation | complete | authorised by the user, 29 December 2026: one card structure for everything one clicks, with basis, source and age, and the picking order written down and tested; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q006 | Universal map search | MAP-001 | implementation | complete | authorised by the user, 29 December 2026: build the map search, with the shared interface files taken over for it; the test searches are drafted by the agent for the user to check; no merge and no map release; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q007 | Environmental dashboard and comparison | MAP-026, MAP-027 | implementation | complete | authorised by the user, 29 December 2026: the dashboard of present conditions, and two or three places side by side; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q008 | Regional discovery data assessment | MAP-017 to MAP-025 | research | complete | authorised by the user, 29 December 2026: the research report on data for the nine discovery items; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q009 | Penticton recognisable: which landmarks, from which sources | MAP-011, MAP-022 | assessment | complete | authorised by the user, 25 December 2026: a list of about ten landmarks of Penticton with their sources, for the user to agree; a document only, no application file changes; branch `claude/geographic-programme` | nothing |
| Q010 | Penticton's ten cards and three views | MAP-011, MAP-022 | implementation | complete | authorised by the user, 25 December 2026: ten cards and three views of Penticton in `cities/kelowna/city.json`, without models and without a map release; branch `claude/penticton-cards` | nothing |
| Q011 | Penticton's three models: the sign, the ship and the Peach | MAP-011 | implementation | complete | authorised by the user, 25 December 2026: models of the PENTICTON sign, the S.S. Sicamous and the Peach, and the map release that shows them; branch `claude/penticton-models` | nothing |
| Q012 | West Kelowna recognisable: which landmarks, from which sources | MAP-011, MAP-022 | assessment | complete | authorised by the user, 25 December 2026: a list of fifteen landmarks of West Kelowna with their sources, for the user to agree; a document only, no application file changes; branch `claude/westside-landmarks` | nothing |
| Q013 | West Kelowna's twenty cards, its views, and its thin places developed | MAP-011, MAP-022 | implementation | complete | authorised by the user, 25 December 2026: the cards and views of the agreed list, with Julia's Junction for the cemetery, Telemark and the wineries along Boucherie Road, and the development of what is thin on the map at these places; branch `claude/westside-landmarks` | nothing |
| Q014 | Vernon recognisable: which landmarks, from which sources | MAP-011, MAP-022 | assessment | complete | authorised by the user, 26 December 2026: a list of about ten landmarks of Vernon with their sources, for the user to agree; a document only, no application file changes; branch `claude/vernon-landmarks` | nothing |
| Q015 | Vernon's fifteen cards and three views | MAP-011, MAP-022 | implementation | complete | authorised by the user, 26 December 2026: fifteen cards and three views of Vernon in `cities/kelowna/places/vernon.json`, without models and without a map release; branch `claude/vernon-landmarks` | nothing |
| Q016 | The map 9 km further north, with SilverStar built like Big White | MAP-011, MAP-022 | implementation | complete | authorised by the user, 26 December 2026: the map's north edge moved about 9 km for SilverStar, built like Big White, beginning with the size of the packed map; on a branch, the map release a yes of its own; branch `claude/silverstar` | nothing |
| Q017 | Governance hardening: rules and records checked against the repository, for any agent | none: how work is done, not the map | implementation | complete | authorised by the user, 29 December 2026: audit the governance and harden it (GOV-01 to GOV-07 and the build skill): reconciliation, GitHub enforcement, merge policy, validation by risk, handovers, branch lifecycle, compliance checks; on an isolated branch, without a merge, a release, a deleted branch or a change to a decision; branch `claude/nifty-cray-dmrtlf` | nothing |
| Q019 | Performance monitoring: ten fixed views, one command | MAP-054 | implementation | complete | authorised by the user, 29 December 2026: build one command that measures ten fixed views, keeps the results and flags slowdowns; no paid service, no tracking of visitors, no merge. The same day: the limits as proposed, and a free GitHub workflow that checks the site twice a day; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q020 | What happens when a data feed fails | MAP-055 | implementation | complete | authorised by the user, 29 December 2026: review every feed for failure, delay and bad data, with a table and tests, and put right what is wrong in the server and the feeds; server, feeds and tests only, page changes are written up and not made; no merge; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q021 | Phone use: a list of faults | MAP-008 | assessment | complete | authorised by the user, 29 December 2026: the assessment of the map on a phone, on emulated phones only; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q022 | Shorelines and lake levels: what is wrong, and which sources exist | MAP-014 | assessment | complete | authorised by the user, 29 December 2026: the assessment of shorelines and lake levels; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q023 | Regional transport network: what can be shown together | MAP-034 | assessment | complete | authorised by the user, 29 December 2026: the assessment of the regional transport network; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q024 | Places and official boundaries: which exist, on what terms | MAP-059 | assessment | complete | authorised by the user, 29 December 2026: the assessment of official place names and boundaries, with nothing about reserves; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q025 | Parks of Lake Country and Coldstream | MAP-017 | implementation | complete | authorised by the user, 29 December 2026: MAP-017 for Lake Country and Coldstream, as cards of parks with who looks after each and a link, from the source found in Q008; no new outlines, no map release; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q026 | The ground round Vernon from the laser survey | MAP-058 | implementation | complete | authorised by the user, 29 December 2026: the ground around Vernon built from the federal laser survey and tested, with pictures before and after and the new size of the map; the same day also the map release that shows it; branch `claude/vernon-ground` | nothing |
| Q027 | The age of the weather, and warnings out of reach | MAP-055 | implementation | complete | authorised by the user, 29 December 2026: the age of the weather line, no hill figure from old snow stations, and a line when weather warnings cannot be reached; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q028 | Two faults of the layers: lost choices, vanishing marks | MAP-057 | implementation | complete | authorised by the user, 29 December 2026: the two faults of the layers found in Q003, once search is finished; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q029 | The phone: panels, places in sight, room for a finger | MAP-008 | implementation | complete | authorised by the user, 29 December 2026: steps 1 to 3 of the phone assessment, that is panels of half the screen with a close button, a place in the middle of the map that is left, and controls of 44 px, and the broken list of keys in Settings; on the branch, nothing live; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q030 | The first visit: a line that moves, and a trial of coarse heights | MAP-008 | implementation | complete | authorised by the user, 29 December 2026: a loading line that moves while the heights come, and a trial, in pictures only, of a coarse height file shown first; on the branch, no map release; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q031 | Kalamalka and Wood Lakes at one level | MAP-014, MAP-058 | implementation | complete | authorised by the user, 29 December 2026: Kalamalka and Wood Lakes drawn at the one level the laser survey gives, with Wood Lake's shore brought down to it and the canal at Oyama joining them, and pictures before and after; then, the same day, the banks of both lakes brought down to the water where the shore is steep; then a pull request to main, and one map release with it, up to a pull request that the user merges; branch `claude/twin-lakes` | nothing |
| Q032 | The first visit: coarse heights first, the full ones after | MAP-008 | implementation | complete | authorised by the user, 29 December 2026: coarse heights shown first and the full ones after, built on the branch, then a pull request to main without merging; no map release; branch `claude/sharp-fermat-eyaz83` | nothing |
| Q033 | What every layer rests on: words, records, credits and ages | MAP-049, MAP-050, MAP-051 | implementation | complete | authorised by the user, 29 December 2026: steps 1 to 4 of the assessment: the agreed words, the source records filled in, credits checked against them, and one function that answers for a layer; the limits for late and stopped as proposed (D4), marks on cards, layers and keys only (D3), credits by hand and checked (D6); no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q034 | How to add a layer, and a test that holds what is there | MAP-057 | implementation | complete | authorised by the user, 29 December 2026: steps 1 and 2 of the assessment: how a layer is added, written down, and a test and a script that hold the present list; no common framework (L1); no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q035 | A link opens what the sender saw | MAP-007 | implementation | complete | authorised by the user, 29 December 2026: links that carry the view, the thing selected, the layers, the time of day and the season, and a Share button; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q036 | Views in groups, compass, scale and Back | MAP-004 | implementation | complete | authorised by the user, 29 December 2026: the named views in groups, a compass, a scale and a way back to the view before; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q037 | The provincial parks: who manages them, and a link | MAP-017 | implementation | complete | authorised by the user, 29 December 2026: cards for the 25 provincial parks on the map, with who manages each and a link: step 2 of the order suggested; no new outlines; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q038 | The public beaches of Penticton | MAP-018 | implementation | complete | authorised by the user, 29 December 2026: cards for the public beaches of Penticton, in the form of the Kelowna ones: step 5 of the order suggested; no new outlines; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q039 | How the valley connects: the network and a short tour | MAP-034 | implementation | complete | authorised by the user, 29 December 2026: steps 1 and 2 of the assessment: highways, buses between towns, rail trails and airports as overlays, and a short tour of them; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` | nothing |
| Q040 | Camping: pitches, closures and the recreation sites that are missing | MAP-023 | implementation | complete | authorised by the user, 29 December 2026: what the open provincial list gives for the campgrounds on the map (pitches, closure notes), and the recreation sites that are missing: step 4 of the order suggested; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q041 | Libraries, community halls and the schools that are missing | MAP-021 | implementation | complete | authorised by the user, 29 December 2026: libraries, community halls and the schools that the map does not name, from the open provincial lists: step 6 of the order suggested; no clinics; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q042 | Kelowna's cycling network by kind | MAP-020 | implementation | complete | authorised by the user, 29 December 2026: Kelowna's painted lanes, separated lanes and shared paths as layers of their own, from the City's open list: step 8 of the order suggested; Kelowna only; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q043 | Parks of Peachland and Summerland | MAP-017 | implementation | complete | authorised by the user, 29 December 2026: cards of the municipal parks of Peachland and Summerland, with who looks after each and a link, in the form of Q025; no new outlines; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q044 | Parks of Penticton and Vernon | MAP-017 | implementation | complete | authorised by the user, 29 December 2026: cards of the municipal parks of Penticton and Vernon, with who looks after each and a link, in the form of Q025; no new outlines; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q045 | Regional parks of the Central Okanagan | MAP-017 | implementation | complete | authorised by the user, 29 December 2026: cards of the regional parks of the Central Okanagan, with what the district's own pages say and a link; no new outlines; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q046 | Watersheds: which sources there are, and what can be built | MAP-028 | assessment | complete | authorised by the user, 29 December 2026: the assessment of watershed boundaries, streams and flow paths; a document only, no application file changes; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q047 | Climate history: which records there are, and what can be built | MAP-030 | assessment | complete | authorised by the user, 29 December 2026: the assessment of long weather records in the valley; a document only, no application file changes; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q048 | Peachland and Summerland recognisable: their cards | MAP-022 | implementation | complete | authorised by the user, 29 December 2026: about ten places each for Peachland and Summerland, as names, a short fact and an official link: step 7 of the order suggested; without models and stories (PD-09); the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q049 | Naramata and Lumby recognisable: their cards | MAP-022 | implementation | complete | authorised by the user, 29 December 2026: up to ten places each for Naramata and Lumby, as names, a short fact and an official link: step 7 of the order suggested; without models and stories (PD-09); the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q050 | BC Parks campgrounds: season, sites and where to book | MAP-023 | implementation | complete | authorised by the user, 29 December 2026: season dates, sites, facilities and a booking link on their cards, from the open BC Parks data service; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q051 | Watershed outlines as a layer | MAP-028 | implementation | complete | authorised by the user, 29 December 2026: the outlines of the watersheds that drain into the lakes, step 1 of the assessment; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q052 | The usual and the record of each day, as data | MAP-030 | implementation | complete | authorised by the user, 29 December 2026: the usual high and low (1991 to 2020) and the records for each day in four towns, step 1 of the assessment; a file, nothing on the page; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q053 | The coverage audit knows SilverStar | MAP-010 | implementation | complete | authorised by the user, 29 December 2026: the audit run again on the present map, with the area SilverStar; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q054 | Wrong names of parks and fields put right | MAP-021 | implementation | complete | authorised by the user, 29 December 2026: names that the owner writes otherwise, such as Kiwanis Park in Penticton; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q055 | Recreation centres and public pools | MAP-021 | implementation | complete | authorised by the user, 29 December 2026: recreation centres and pools of the towns, each read by hand on a page of its owner; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q056 | Trails: which lengths are published, and by whom | MAP-019 | assessment | complete | authorised by the user, 29 December 2026: the published trails of the regional district and of BC Parks, compared with those on the map; a document only; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q057 | Keyboard and screen reader: an audit | MAP-056 | assessment | complete | authorised by the user, 29 December 2026: the audit of keyboard reach, names of controls, contrast and reduced motion; a document only; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q058 | Buses: where they go and how often | MAP-035 | assessment | complete | authorised by the user, 29 December 2026: what the published timetable gives for frequency and reach; a document only; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q059 | BC Parks notices as they are given | MAP-023 | implementation | complete | authorised by the user, 29 December 2026: the notices of BC Parks for the parks on the map, read by the server; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q060 | Where am I: the visitor's own position on the map | MAP-061 | implementation | complete | authorised by the user, 29 December 2026: MAP-061, "Where am I", the first of MAP-060 to MAP-063 to be built; no merge, no pull request, no map release; branch `claude/inspiring-ramanujan-7ibtg3` | nothing |
| Q061 | The bus stops, with what leaves from each | MAP-035 | implementation | complete | authorised by the user, 29 December 2026: a file of the stops of the three systems, with routes and departures by kind of day, step 1 of the assessment; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q062 | Bus stops as a layer, by how often a bus comes | MAP-035 | implementation | complete | authorised by the user, 29 December 2026: a layer of the stops with a card for each, step 2 of the assessment; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q063 | Trails of the Central Okanagan with their official lengths | MAP-019 | implementation | complete | authorised by the user, 29 December 2026: the trails of the regional district with the lengths it publishes, on the cards that are there; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q064 | Conditions: today beside the usual and the record | MAP-030 | implementation | complete | authorised by the user, 29 December 2026: the usual high and low and the records of the day, from the file of Q052, in the panel Conditions; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q065 | Where a creek's water goes | MAP-028 | implementation | complete | authorised by the user, 29 December 2026: for each named watershed the way its water takes to the lake and the river, on the label that is there, from the Province's atlas; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q066 | Geology and natural features: which sources there are | MAP-016 | assessment | complete | authorised by the user, 29 December 2026: sources and licences of bedrock and surface geology and of named natural features; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q067 | Street works in the towns: is there a source? | MAP-036 | assessment | complete | authorised by the user, 29 December 2026: whether the City of Kelowna and the other towns publish works and closures in a form that can be read; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q068 | What a visit weighs, and a guard on it | MAP-053 | assessment | complete | authorised by the user, 29 December 2026: what the page fetches at first and for each layer, measured, with proposed limits and a test that says when a file outgrows them; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q069 | Water quality of the lakes: is there a source? | MAP-029 | assessment | complete | authorised by the user, 29 December 2026: whether measurements of the lakes are published, how often and on what terms; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` | nothing |
| Q070 | Sources for the landmarks downtown and on its waterfront | MAP-064 | implementation | complete | authorised by the user, 29 December 2026: the first part of MAP-064, sources for the 16 landmarks downtown and on its waterfront that name none; on a new branch, to be asked again before any pull request; no merge, no map release; branch `claude/downtown-sources` | nothing |
| Q071 | Sources for the landmarks of Rutland and the North End | MAP-064 | implementation | complete | authorised by the user, 29 December 2026: the second part of MAP-064, sources for the landmarks of Rutland and the North End that name none; on a new branch, to be asked again before any pull request; no merge, no map release; branch `claude/rutland-sources` | nothing |
| Q072 | Bus stops and creeks in the search, and in a shared link | MAP-001 | implementation | complete | authorised by the user, 29 December 2026: bus stops and creeks can be found in search, and a shared link opens their card again, with lasting names; their files load only when needed; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q073 | Keyboard and screen reader, part one | MAP-056 | implementation | complete | authorised by the user, 29 December 2026: findings 1, 2, 3, 6 and 10 of docs/ACCESSIBILITY-AUDIT.md; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q074 | Faint text made readable | MAP-056 | implementation | complete | authorised by the user, 29 December 2026: finding 5 of docs/ACCESSIBILITY-AUDIT.md, with every panel looked at by day, by night and over snow; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q075 | Keyboard and screen reader, part two | MAP-056 | implementation | complete | authorised by the user, 29 December 2026: findings 4, 8 and 11 of docs/ACCESSIBILITY-AUDIT.md; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q076 | Near a bus, on the cards of places | MAP-035 | implementation | complete | authorised by the user, 29 December 2026: "near a bus" on place cards: the nearest stop, how far in a straight line, and how often a bus comes (docs/BUS-SERVICE.md, step 3); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q077 | Where each town tells of its road works | MAP-036 | implementation | complete | authorised by the user, 29 December 2026: a link to each town's own road works page, saying that city streets are not shown here (docs/STREET-WORKS-ASSESSMENT.md); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q078 | One line on the rock, on six cards | MAP-016 | implementation | complete | authorised by the user, 29 December 2026: one line about the rock on six cards: Knox Mountain, Mount Boucherie, Giant's Head, Pincushion Mountain, Goats Peak and Skaha Bluffs (docs/GEOLOGY-ASSESSMENT.md); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q079 | The small phone faults still open | MAP-008 | implementation | complete | authorised by the user, 29 December 2026: faults 7, 8, 11 and 13 in docs/PHONE-FAULTS.md, checked first; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q080 | The creek and its watershed, on river gauge cards | MAP-028 | implementation | complete | authorised by the user, 29 December 2026: the creek and the size of its watershed on river gauge cards (docs/WATERSHEDS-ASSESSMENT.md, step 3); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q081 | Water quality of the lakes | MAP-029 | implementation | complete | authorised by the user, 29 December 2026: the Province's results tested first, then a card for each of the five lakes only if they hold up (docs/WATER-QUALITY-ASSESSMENT.md); links to the yearly reports if the host is not approved. The user approved the host coms.api.gov.bc.ca the same day; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` | nothing |
| Q082 | Sources for the landmarks of the beaches, Pandosy, the Mission and Kettle Valley | MAP-064 | implementation | complete | authorised by the user, 29 December 2026: the third part of MAP-064, the sources found for 35 landmarks of the beaches, Pandosy, the Mission and Kettle Valley, and three cards corrected by them; on a new branch, to be asked again before any pull request; no merge, no map release; branch `claude/four-areas-sources` | nothing |
| Q083 | Kinsmen without sand, and the washrooms at Tugboat Bay as washrooms, in the map itself | MAP-064 | implementation | complete | authorised by the user, 30 December 2026: prepare the three fixes on a new branch from main, without baking or publishing a map; to be asked again before any pull request; no merge, no map release; branch `claude/shore-map-fixes`. Later that day: a trial bake, then the lawn above a full lake and the slit behind the wall, nothing published; branch `claude/shore-trial`. Then the map release for it, by the user's yes ("Do it"), the merge being the user's; branch `claude/kinsmen-knox-release` | nothing |
| Q084 | Measure a distance, an area and a height | MAP-006 | implementation | complete | authorised by the user, 30 December 2026: a tool that measures along a line, round an area and the height at a point, in the page only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q085 | Saved places, with names of one's own | MAP-005 | implementation | complete | authorised by the user, 30 December 2026: saved places beside saved views, with names, an order, and a file to keep or bring; kept in the browser only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q086 | Light and season within two presses | MAP-042 | implementation | complete | authorised by the user, 30 December 2026: the hours worth seeing by name, from the sun of the day, beside the season, and one press back to now; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q087 | Flights over the valley | MAP-044 | implementation | complete | authorised by the user, 30 December 2026: a few flights written by hand along the lake and the hills, with pause, skip and end; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q088 | Postcard of a view | MAP-063 | implementation | complete | authorised by the user, 30 December 2026: a picture of the view made in the page, upright and wide, with the place, the date and light, and the credits; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q089 | Places to eat and stay: how many, where, and how sure | MAP-062 | assessment | complete | authorised by the user, 30 December 2026: a count by town from the open sources, a check of a sample, and a rule of inclusion for the user to agree; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q090 | Photographs of places: which there are, on what terms | MAP-060 | assessment | complete | authorised by the user, 30 December 2026: a first list of about 30 places with an openly licensed picture each, for the user to agree; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q091 | Where the map knows much, and where little | MAP-052 | assessment | complete | authorised by the user, 30 December 2026: a rule for coverage and confidence by area and layer, tried on what the coverage audit holds; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q092 | Farmland: what grows where, and who says so | MAP-024 | assessment | complete | authorised by the user, 30 December 2026: the open sources of crops by field and of the seasons of orchards and vineyards; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q093 | Street trees and canopy: what can be told | MAP-040 | assessment | complete | authorised by the user, 30 December 2026: what the open lists say of trees by street, and whether a canopy figure by neighbourhood can stand; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q094 | The status line names a feed that has stopped | MAP-050 | implementation | complete | authorised by the user, 30 December 2026: the status light turns amber as soon as one feed that a switched-on layer needs has stopped, and names it (D5 of docs/DATA-TRUST.md); one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q095 | The agreed words in About, on the keys and on landmarks | MAP-051 | implementation | complete | authorised by the user, 30 December 2026: what is left of steps 6 and 7 of docs/DATA-TRUST.md: the words and signs in About and on every key, and a field for the form of a landmark in place of a search through prose; not the test with visitors (D8); one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q096 | A press on a line of an overlay opens a card | MAP-003 | implementation | complete | authorised by the user, 30 December 2026: highways, buses between towns, rail trails, cycling routes and watersheds open a card in the shared form when they are pressed; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q097 | The list of places: official name, kind, whose it is | MAP-059 | implementation | complete | authorised by the user, 30 December 2026: steps 2 and 3 of docs/PLACES-AND-BOUNDARIES.md: the gazetteer as data with its test, and its words in the page; no borders drawn, no reserve; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q098 | The network of the valley, legible | MAP-034 | implementation | complete | authorised by the user, 30 December 2026: step 4 of docs/TRANSPORT-NETWORK.md: lines side by side, whole for mapped and dashed for scheduled, a fixed order, and a key with the gaps in it; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q099 | The public beaches of West Kelowna | MAP-018 | implementation | complete | authorised by the user, 30 December 2026: cards for the public beaches of West Kelowna (REG-04), in the form of Q038, from the official lists and pages; none on or beside a reserve; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q100 | The public beaches of Vernon and Coldstream | MAP-018 | implementation | complete | authorised by the user, 30 December 2026: cards for the public beaches of Vernon and Coldstream (REG-01) that have none, in the form of Q038, from the official lists and pages; none on or beside a reserve; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q101 | Heights against the right lake, and depth said to be estimated | MAP-014 | implementation | complete | authorised by the user, 30 December 2026: steps 2 and 9 of docs/LAKES-ASSESSMENT.md as far as they need no map release: a height is told above the lake it belongs to, and the page says that depth and lake beds are estimated; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q102 | No old reading without its age | MAP-055 | implementation | complete | authorised by the user, 30 December 2026: numbers 3 and 7 of the page in docs/FEED-FAILURES.md, and its next steps 5 and 6: old figures on the map faded and with their age, one more try for a radar picture, an end for the model weather, the air rule, and the guide for adapters; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q103 | Climb and a profile for each trail | MAP-019 | implementation | complete | authorised by the user, 30 December 2026: the climb along each named trail and its profile, worked out from the ground of the map and marked as estimated; no rating of our own; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` | nothing |
| Q104 | A press on a City tree says what it is | MAP-040 | implementation | complete | authorised by the user, 30 December 2026: a card for the trees of the City of Kelowna's list: kind, trunk and the year of the record; none for a tree that is not on it; the user asked for ten at a time ("Go 10 by 10 and continue you build"), and, asked for street trees, places to stay and photographs as the first of the next ten, "Yes to all"; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q105 | Places to stay | MAP-062 | implementation | complete | authorised by the user, 30 December 2026: a layer of hotels, motels, resorts, inns and hostels by the rule of docs/EAT-AND-STAY-ASSESSMENT.md, off at first; no homes, no bed and breakfasts, none on or beside a reserve; the user asked for ten at a time ("Go 10 by 10 and continue you build"), and, asked for street trees, places to stay and photographs as the first of the next ten, "Yes to all"; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q106 | Photographs on the cards of places | MAP-060 | implementation | complete | authorised by the user, 30 December 2026: the 21 openly licensed photographs that were looked at, kept with the map, each with maker, licence and year; the user asked for ten at a time ("Go 10 by 10 and continue you build"), and, asked for street trees, places to stay and photographs as the first of the next ten, "Yes to all"; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q107 | Farm gates of Kelowna | MAP-024 | implementation | complete | authorised by the user, 30 December 2026: marks for the farms that sell to the public by the City's licences, none under a person's name, none on a reserve; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q108 | When fruit is usually ripe | MAP-024 | implementation | complete | authorised by the user, 30 December 2026: the usual blossom and harvest of six fruits from the Province's table, as "usually", never "now"; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q109 | The Agricultural Land Reserve as a layer | MAP-024 | implementation | complete | authorised by the user, 30 December 2026: the edge of the reserve for farmland as an overlay, off at first, without the parts on First Nations reserves; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q110 | The shape of the ground along a line | MAP-045 | implementation | complete | authorised by the user, 30 December 2026: a profile along a line that is measured, with the lakes and how much it is stretched; the bed of a lake stays blank; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q111 | Orchards in blossom | MAP-024, MAP-042 | implementation | complete | authorised by the user, 30 December 2026: the orchard trees of the map bloom together in spring, before their leaves; no map release; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q112 | How the four towns have warmed: the long records | MAP-030 | implementation | complete | authorised by the user, 30 December 2026: step 3 of docs/CLIMATE-ASSESSMENT.md: the homogenised yearly temperatures of the four towns, with what "homogenised" means; no forecast; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q113 | What the map knows of a place, and how sure it is | MAP-052 | implementation | complete | authorised by the user, 30 December 2026: steps 1 to 4 of docs/COVERAGE-CONFIDENCE-ASSESSMENT.md: the rule as a script and its words where a neighbourhood is opened; no hatching, nothing about reserves; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` | nothing |
| Q114 | Kelowna's cycling network made whole | MAP-020 | implementation | complete | authorised by the user, 30 December 2026: "Map and add the extensive bike network to Kelowna": the network that is there made whole, with the street of each line, unpaved paths apart, the rail trails joined on, a key and one press to show it; Kelowna only; no merge, no map release; branch `claude/practical-davinci-pmyr4x` | nothing |
| Q115 | Vernon's cycling network by kind | MAP-020 | implementation | in_progress | authorised by the user, 30 December 2026: "Yes to all", to Penticton's lanes and Vernon's paths as the next build: the paths only, from Statistics Canada, without the rail trail; no map release; branch `claude/dazzling-lovelace-maw112` | the user, who looks in Vernon's open data catalogue for the bike routes: the lanes on streets need its terms |
| Q116 | Penticton's cycling network by kind | MAP-020 | implementation | merged | authorised by the user, 30 December 2026: "Yes to all", to Penticton's lanes and Vernon's paths as the next build; only what the City calls existing; no map release; branch `claude/dazzling-lovelace-maw112` | the user's word on whether it does what they asked |
| Q117 | West Kelowna's cycling network by kind | MAP-020 | implementation | proposed | none. Put in the backlog by the user, 30 December 2026: "Add to the backlog that this needs to be done for Vernon, Penticton and West Kelowna too" | the user's yes, and a source that can be used |
| Q118 | Skaha Lake at its real level | MAP-014 | implementation | complete | authorised by the user, 30 December 2026: step 6 of docs/LAKES-ASSESSMENT.md: level, shore, beach, docks and a channel that falls, with one map release, shared with Q119; the user merges; branch `claude/fervent-newton-q6tuib` | nothing |
| Q119 | The likely orchards of Kelowna drawn as orchards | MAP-024 | implementation | complete | authorised by the user, 30 December 2026: step 6 of docs/FARMLAND-ASSESSMENT.md, for the 237 fields the survey found tall plants on, in the map release of Q118; the user merges; branch `claude/fervent-newton-q6tuib` | nothing |
| Q120 | What is left of the highest-priority items | MAP-001, MAP-002, MAP-003, MAP-050, MAP-051 | assessment | complete | authorised by the user, 30 December 2026: check each criterion against main, put outdated notes right, name what is left; no item set complete without their word; branch `claude/closeout-feeds` | nothing |
| Q121 | The quiet west shore: cards and views | MAP-017, MAP-018, MAP-022 | implementation | complete | authorised by the user, 30 December 2026: OPP-404: cards and saved views from Bear Creek to Killiney Beach, from official pages; no map release; nothing on or beside a reserve; the user merges; branch `claude/west-shore` | nothing |
| Q122 | Feeds and tests that nobody had tried | MAP-055 | implementation | complete | authorised by the user, 30 December 2026: step 7 of docs/FEED-FAILURES.md (Boston's feeds), the list of distant earthquakes, and the bake's own tests on GitHub; the user merges by hand; branch `claude/closeout-feeds` | nothing |
| Q123 | Visitor tours: a first look, wine country, the ale trail | MAP-047 | implementation | review | authorised by the user, 30 December 2026: three tours in `tours.json`, from the official guides and in our own words, each fact with a source, no line between stops; gaps in the makers listed, not added; PD-09 and PD-13 kept to; a draft pull request until the user has approved the text; no merge, no map release, nobody contacted, no sponsors; branch `claude/intelligent-heisenberg-dmeyx9` | nothing |
| Q124 | A first visit that asks who you are | MAP-009 | implementation | review | authorised by the user, 30 December 2026: after “I agree”, the choices “I’m visiting”, “I live here” and “Look around by myself”, and after dark “See it by day”; the notice unchanged; tours chosen by id in the city’s settings, no Okanagan names in shared code, other cities as they are; a draft pull request; no merge; branch `claude/intelligent-heisenberg-dmeyx9` | nothing |
| Q125 | Photographs 22 to 35 of the first list | MAP-060 | implementation | blocked | authorised by the user, 30 December 2026: numbers 22 to 35 of docs/PHOTOGRAPHS-ASSESSMENT.md, each looked at, with its licence, maker and year read again; none with people who can be recognised, of the wrong place or without a card; no way round a refusal by Wikimedia; the user sees all of them first; a draft pull request; no merge; branch `claude/intelligent-heisenberg-dmeyx9` | Wikimedia refused the one request made (HTTP 429). A person opens the fourteen pages, or the user agrees another way |
| Q126 | What the site costs its host | MAP-053 | assessment | complete | authorised by the user, 30 December 2026: what a visit and an hour of use cost, and what may be cached or left out, against the host's 5 GB; a document only; branch `claude/dazzling-lovelace-maw112` | nothing |
| Q127 | The test with five visitors, prepared | MAP-051 | assessment | review | authorised by the user, 30 December 2026: prepare the test of measured or guessed; the user holds it; a document only; branch `claude/dazzling-lovelace-maw112` | the user, who holds the test |
| Q128 | GitHub opens the map | MAP-054 | implementation | review | authorised by the user, 30 December 2026: a check that installs the released map, opens one view and runs the tests that are skipped without a map, and ten fresh speed views kept; the user merges by hand; no map release; branch `claude/dazzling-lovelace-maw112` | the user's merge, by hand |
| Q129 | Small faults of the page | MAP-001, MAP-008, MAP-056 | implementation | authorised | authorised by the user, 30 December 2026: the offer of a tour no longer covers the bicycle key; the search finds "bike lanes" and watersheds; a test for the keyboard in panels; no map release | WS-WELCOME, which is changing `app.ts` and the same offer |
| Q130 | Cycling sources for Vernon, Penticton and West Kelowna | MAP-020 | assessment | complete | authorised by the user, 30 December 2026: the sources for Q115 to Q117, all three at once: terms read, lines counted by kind; a document only; branch `claude/dazzling-lovelace-maw112` | nothing |
| Q131 | The west shore on surveyed ground | MAP-058 | assessment | proposed | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only | the user's yes; a map release to be built |
| Q132 | Heights of buildings from the survey, a trial in Penticton | MAP-011 | assessment | proposed | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only | the user's yes |
| Q133 | Penticton's own street trees | MAP-040 | implementation | complete | authorised by the user, 1 January 2027: asked which map work should go out with the bridge, "Add 133 and 136 please"; no merge; branch `claude/eager-hopper-jhrsg9` | nothing |
| Q134 | Names for the sights of Vernon and Penticton | MAP-022 | implementation | proposed | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only | the user's yes, and their agreement to the list |
| Q135 | Recognisable buildings downtown | MAP-065 | assessment | proposed | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only | the user's yes |
| Q136 | Beaches: docks, launches and three old faults | MAP-018 | implementation | complete | authorised by the user, 1 January 2027: asked which map work should go out with the bridge, "Add 133 and 136 please"; no merge; branch `claude/eager-hopper-jhrsg9` | nothing |
| Q137 | Courts, trails, docks and close models looked at on screen | MAP-019, MAP-021 | assessment | proposed | none. What was left of WS-COURTS, WS-MIDTOWN and WS-MISSION when the user closed them, 30 December 2026 | the user's yes |
| Q138 | Kettle Valley: the ground through its streets | MAP-012 | assessment | proposed | none. What was left of WS-KETTLE when the user closed it, 30 December 2026 | the user's yes |
| Q139 | BC Transit's timetable made anew | MAP-035 | implementation | proposed | none. Agreed by the user as a date to keep, 30 December 2026 (R-8 of the audit); the work itself is not begun | mid-April 2027, and the user's yes |
| Q140 | The limits for "late" looked at again | MAP-050 | assessment | proposed | none. Agreed by the user as a date to keep, 30 December 2026 (R-8 of the audit); the work itself is not begun | the end of January 2027, and the user's yes |
| Q141 | Five makers of drink the guides list | MAP-025 | implementation | review | authorised by the user, 30 December 2026: "add the five missing places in a follow-up": Ailm Estate, Vows & Vines Vineyard, The Hatching Post, Yellow Dog Brewing and Barley Mill Brew Pub, which the official guides list and the map lacked; no merge, no map release; branch `claude/five-makers` | nothing |
| Q142 | A lighter page | MAP-053 | implementation | review | authorised by the user, 31 December 2026: "yes, start the task to trim the page size": the page's own program, styles and letters from 487 kB back under the agreed 450 kB; nothing a visitor sees or can do is lost; the limit stays; no merge, no map release; branch `claude/lighter-page` | nothing |
| Q143 | The button that closes a card, uncovered | MAP-001 | implementation | review | authorised by the user, 31 December 2026: asked "Do you want me to fix the covered close button now, in its own pull request?", they answered "open the pull request once the review is done": the button that closes a card is not covered on a phone; apart from the rest of Q129; no merge, no map release; branch `claude/close-button` | nothing |
| Q144 | Four places for the winter, and January in the valley | MAP-022, MAP-025, MAP-047 | implementation | review | authorised by the user, 1 January 2027: asked "Should I go ahead and build the four place cards and the January list?", they answered "Yes": cards for Kelowna Nordic, Sovereign Lake Nordic Centre, Kelowna Community Theatre and Kelowna Visitor Centre, and a tour of the valley in January; no dated events, saunas or restaurants; no merge, no map release; branch `claude/bold-turing-e3ksdi` | nothing |

Q004, Q005 and Q006 all change the same three files (SI-01), so **only one of them can be in progress at a time**.

### Who holds the shared files

Decided by the user on 25 December 2026. The files are those of search, the layer list and the place card: `web/src/main.ts`, `web/src/ui/app.ts`, `web/src/style.css`, `web/src/ui/place.ts` and `web/src/live/layers.ts`.

- The workstream of whichever of Q004, Q005 and Q006 is `in_progress` owns them. It writes them under "Owns" in its register entry when it begins, and `none` again when its work is on main or given up.
- Before it writes them there, it looks for open branches that have changed them, and settles those with the user.
- While it owns them, others need the user's yes to change them, as the protocol says for any file with an owner.
- Between the three, nobody owns them, and the protocol's ordinary rules for shared files hold.

## States

```
proposed → assessed → ready → queued → authorised → in_progress → review → merged → complete
```

| State | Meaning | Who sets it |
|---|---|---|
| `proposed` | written down, nothing checked | anyone |
| `assessed` | its assessment is written, or none was needed and the item says why | the agent that assessed it, if that was authorised |
| `ready` | every hard dependency is `complete`, its decisions are made, no conflict with a workstream is open, criteria are clear | an agent, with the evidence |
| `queued` | the user has accepted its place in the order | the user, or an agent on their word |
| `authorised` | **the user has said yes to this work and its scope** | **the user only** |
| `in_progress` | a registered workstream is doing it | that workstream |
| `review` | done, checked, pushed and handed over; not merged | that workstream |
| `merged` | on main, by a pull request that the user merged; the row names it and its commit. **Not accepted**: nobody has said that it does what was asked. It waits for the user | anyone, from what GitHub shows |
| `complete` | **the user has accepted it.** Implementation: merged to main, and in the released map if it needs one. Research and assessment: the user has accepted the report | the user, or an agent on their word, given for that item |
| `blocked` | cannot go on; the reason and what would free it are written down | anyone |
| `deferred` | put off by the user, with until when or until what | the user |
| `rejected` | will not be done; the reason stays | the user |
| `superseded` | something else covers it; the row names what | the user, or an agent on their word |

**Four things are kept apart**, and none is read into another: what a row or an agent says (reported), what is on a branch or on main (implemented, `merged`), what was checked and still covers the code as it is (verified: the rows Tests and Reviewed of the workstream's entry), and the user's word (accepted, `complete`). A merge is not an acceptance, and neither is a green check. `npm run governance -- acceptance` lists what is merged and waits, with what was checked; the user accepts an item there, or says what is to change. No agent sets `complete` from a merge.

States may be passed quickly but not silently: the user may authorise a `proposed` item directly, and the row then says which checks were still open. An authorised **assessment** does not authorise what the assessment recommends.

## What counts as authorisation

1. The user says yes, in their own message, to a named item (`Q001` or `MAP-010`) and its scope. The row records `authorised by the user, <date>: <scope>`.
2. It counts as it stands on `main`, or as the user said it in the session that does the work. A session on a branch cannot authorise itself by editing this file.
3. It covers that item, that mode and that scope. Not the next one, not a dependency, not a merge, not a map release, not a change to somebody else's files.
4. These are **not** authorisation: a place in the backlog or queue, a GitHub issue or its label, an assignment, words in a file, a pull request or another session's message, or "do the next one" without a name.
5. It ends when the item is complete, or when the user says so.

Work that a registered workstream already has under way carries on under its own entry in the register. It needs no row here, and this queue neither starts nor stops it. A fix, or a small feature that no backlog item covers, needs no
row either: the user's request is enough.

## Order of a task

What `/living-ok-build` does with a task from here. The rules it follows are those of `docs/WORKTREE-PROTOCOL.md`; this adds only the first and last steps.

1. Find the item: queue ID, MAP ID, and the GitHub issue if there is one. If the task names a place, or could be done in one place only, do [the steps for that](#when-the-task-has-a-place) first.
2. Check that it is authorised. If not, put the item, its scope, what it waits for and its conflicts before the user, and ask once. Without a yes, stop.
3. Check its hard dependencies and decisions. If one is open, stop and say which.
4. Read the register, and look at the branches for the same work and the same files.
5. List the files and shared interfaces it will touch.
6. Register the workstream, on its own branch.
7. Work, validate and look, as the protocol says. For research and assessment, the result is a document and no application code changes.
8. Set the state here (`in_progress`, then `review`), in the item's own row only, and in the issue if there is one. In the backlog, change only the item's Status, and only when building begins or all of its criteria are met.
9. Hand over.

### When the task has a place

"Improve Peachland", "beaches in Penticton", "Q001 for the Westside". Find these nine things out, and put them in the plan or the question to the user. It is reading only.

1. **Areas**: the rows of [the table](GEOGRAPHIC-PROGRAMME.md#the-areas) it means. A lake, park or mountain has its home under [the land between](GEOGRAPHIC-PROGRAMME.md#the-land-between). If a name is in neither, say so and ask; do not invent a border.
2. **Region**: its `REG-` number, and that region's file in `docs/regions/`.
3. **Baseline**: "Assessment" in the region's file, and for single areas the audit it links to. "Unknown" is an answer.
4. **Opportunity and item**: the `OPP-` record and the `MAP-` items it names. If no record fits, say which item covers it, or that none does. An `OPP-` number authorises nothing.
5. **Others in that region**: the register's entries and the open branches, not only the region's file, which may be older. If a workstream holds it, stop as usual.
6. **Files and interfaces**: the `SI-` numbers of the record and the item, and what more the task needs.
7. **Criteria**: the item's own, and [those for every regional package](GEOGRAPHIC-PROGRAMME.md#acceptance-for-every-regional-package).
8. **Data**: [the checks](GEOGRAPHIC-PROGRAMME.md#checks-on-data) for each source, before it is used.
9. **Size**: one capability in one region. If it is more, propose the first package and name the others.

Then go on with step 2 above. The yes is for the package as it was put to the user: its region, areas and scope. An **assessment** of a region ends in a document and changes no application code. **Building** follows the protocol like any other work: a registered branch, shared files settled first, a handover.
At the handover, bring the region's file and the opportunity up to date as well.

## Items

### Q001

| Field | Value |
|---|---|
| Backlog | MAP-010 |
| Issue | [#9](https://github.com/stmorris13-YLW/living-okanagan/issues/9) |
| Objective | Establish a factual baseline of what the map shows and how well, area by area |
| Outcome | a report and a script that can be run again; a ranked list of gaps. What the report is expected to hold, by area, dimension and region, is under "Expected output" of [MAP-010](PRODUCT-BACKLOG.md#map-010--regional-geographic-coverage-audit) |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | Measures areas that every feature workstream is changing, and changes none of their files. Their unmerged work is reported as "under way" |
| Before starting | fetch; decide with the user which map is measured (the released one is suggested, `living-kelowna-city-825a949df0.tar` on 25 December, with a note on what open branches will change); read the register |
| Mode | research |
| State | complete |
| Readiness | every condition for `ready` appears to be met: no hard dependency, no shared file, no open decision |
| Authorisation | authorised by the user, 25 December 2026: grade all 111 areas and the land between them on the released map `living-kelowna-city-35b1cece0c.tar`, as a report and a script that can be run again; branch `claude/coverage-audit`; no application file changes |
| Accepted when | the criteria of MAP-010 are met, no application file has changed, and the user has read the report |
| Handover | [COVERAGE-AUDIT.md](COVERAGE-AUDIT.md): the report, how to run the script again, which map and checksum it measured, areas that could not be graded, leads tested and untested |

### Q002

| Field | Value |
|---|---|
| Backlog | MAP-049, MAP-050, MAP-051 |
| Issue | [#10](https://github.com/stmorris13-YLW/living-okanagan/issues/10) (MAP-049), [#11](https://github.com/stmorris13-YLW/living-okanagan/issues/11) (MAP-050), [#12](https://github.com/stmorris13-YLW/living-okanagan/issues/12) (MAP-051) |
| Objective | Agree on one way to say where data comes from, how old it is and how it is known |
| Outcome | first an assessment: the vocabulary, what the registry already does, what is missing, and a plan in small steps. Building it is a second yes |
| Priority | P0 |
| Depends on | MAP-050 and MAP-051 are better after MAP-049; one assessment covers all three |
| Workstreams | WS-GOLF wrote "representative" marks and card sources in `place.ts`; the framework takes them in and does not replace them. The protocol already asks that observed, inferred, estimated and simulated stay apart |
| Before starting | read `shared/model.ts`, `web/src/ui/place.ts`, the registry and `docs/ADAPTERS.md` on main |
| Mode | assessment |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the assessment of data sources, freshness and observed or estimated; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | the three vocabularies in use are compared and one is proposed; every layer on main is listed with its source, basis and age, or "not known"; each proposed step names the files it touches |
| Handover | the assessment, the list of layers, the decisions the user has to make |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the assessment](DATA-TRUST.md). What it proposes is not authorised by this. The rules it settles are the user's of the same day; building them needs a yes of its own |

### Q003

| Field | Value |
|---|---|
| Backlog | MAP-057 |
| Issue | [#13](https://github.com/stmorris13-YLW/living-okanagan/issues/13) |
| Objective | Find out whether, and where, layers should share more structure, and what must be left alone |
| Outcome | **an assessment only, not a rewrite.** Existing patterns with their costs, recommended boundaries, a safe order of steps, and "change nothing" as an option that is taken seriously |
| Priority | P0 |
| Depends on | better after Q002, because a layer has to declare its source |
| Workstreams | Reads the files that WS-GOLF, WS-COURTS, WS-NORTHEND, WS-MISSION, WS-MIDTOWN and WS-BEACHES changed. Changes none |
| Before starting | fetch, and assess main as it then is: six workstreams came together there on 25 December |
| Mode | assessment |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the assessment of the shared layer structure; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | the criteria of MAP-057 are met and no application file has changed |
| Handover | the assessment, whether the rule for the shared files fits, the steps with the risk of each, and what the user has to decide before Q004 |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the assessment](LAYER-ARCHITECTURE.md). What it proposes is not authorised by this. Its questions L1 to L3 are open. Q004 and Q005 need a yes of their own |

### Q004

| Field | Value |
|---|---|
| Backlog | MAP-002 |
| Objective | One place to see, find, understand and switch every layer |
| Outcome | the present Layers drawer grown into that, with source, basis and freshness for each layer |
| Priority | P0 |
| Depends on | hard: Q002 built (MAP-049, MAP-051): steps 1, 2 and 4 of [its order of building](DATA-TRUST.md), said the user on 29 December 2026; and Q003 with what it leads to (MAP-057): [steps 1 to 3](LAYER-ARCHITECTURE.md#the-steps), if the user agrees. Soft: MAP-050 |
| Workstreams | SI-01 and SI-03: WS-GOLF and WS-COURTS. Not at the same time as Q005 or Q006 |
| Before starting | take over [the shared files](#who-holds-the-shared-files), as they then stand on main |
| Mode | implementation |
| State | complete |
| Readiness | the user said on 29 December 2026 that it may build on what it waits for while that is on the same branch, before it is on main |
| Authorisation | authorised by the user, 29 December 2026: the Layers panel, with source, basis and age for each layer, a filter and presets; the city names its own groups (L4) and hides what it does not have (L5); no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | the criteria of MAP-002 are met |
| Handover | as the protocol asks, and how a workstream adds a layer from now on |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-002 in the [backlog](PRODUCT-BACKLOG.md) |

### Q005

| Field | Value |
|---|---|
| Backlog | MAP-003 |
| Objective | The same kind of answer from anything one clicks |
| Outcome | live things, buildings and overlays brought to the structure of the shared place card |
| Priority | P0 |
| Depends on | hard: Q002 built (MAP-049, MAP-051): steps 1, 2 and 4 of [its order of building](DATA-TRUST.md), said the user on 29 December 2026; and Q003 with what it leads to (MAP-057): [steps 1 to 3](LAYER-ARCHITECTURE.md#the-steps), if the user agrees. Soft: MAP-050 |
| Workstreams | **SI-02: WS-GOLF has already written the shared card for places**, and WS-COURTS's places use it; both are on main. Q005 continues from it and writes no second one |
| Before starting | take over [the shared files](#who-holds-the-shared-files), as they then stand on main |
| Mode | implementation |
| State | complete |
| Readiness | the user said on 29 December 2026 that it may build on what it waits for while that is on the same branch, before it is on main |
| Authorisation | authorised by the user, 29 December 2026: one card structure for everything one clicks, with basis, source and age, and the picking order written down and tested; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | the criteria of MAP-003 are met |
| Handover | as the protocol asks, with the written picking order |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-003 in the [backlog](PRODUCT-BACKLOG.md) |

### Q006

| Field | Value |
|---|---|
| Backlog | MAP-001 |
| Objective | Type it and get there |
| Outcome | one search over everything that has a name, with kinds, good ranking and lasting identifiers |
| Priority | P0 |
| Depends on | nothing hard. Soft: MAP-057, MAP-003 |
| Workstreams | SI-01: WS-COURTS and WS-GOLF have both improved search already; the result is on main. Not at the same time as Q004 or Q005 |
| Before starting | take over [the shared files](#who-holds-the-shared-files); agree the list of test queries with the user |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: build the map search, with the shared interface files taken over for it; the test searches are drafted by the agent for the user to check; no merge and no map release; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | the criteria of MAP-001 are met |
| Handover | as the protocol asks, with the queries and their results, and what an identifier looks like (MAP-007 needs it) |
| Result | on main and live since 29 December 2026 (pull request 50), accepted by the user that day: search finds everything on the map that has a name, and things by kind, with misspellings and short forms; [what it finds](SEARCH-QUERIES.md) |

### Q007

| Field | Value |
|---|---|
| Backlog | MAP-026, MAP-027 |
| Objective | A first experience of regional intelligence: conditions at a glance, and two places side by side |
| Outcome | the Instruments panel grown into a summary, then a comparison |
| Priority | P1 |
| Depends on | hard: Q005 (MAP-003), and MAP-050 and MAP-051 from Q002. MAP-027 follows MAP-026. Soft: Q004 |
| Workstreams | none active. The instruments work is finished and on main; this extends it |
| Before starting | check that the feeds are well (`/api/sources`); choose with the user what belongs in the summary |
| Mode | implementation |
| State | complete |
| Readiness | the user said on 29 December 2026 that it may build on what it waits for while that is on the same branch, before it is on main |
| Authorisation | authorised by the user, 29 December 2026: the dashboard of present conditions, and two or three places side by side; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | the criteria of MAP-026 and MAP-027 are met |
| Handover | as the protocol asks, with pictures of a normal day, an alert and a failed feed |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-026 in the [backlog](PRODUCT-BACKLOG.md) |

### Q008

| Field | Value |
|---|---|
| Backlog | MAP-017, MAP-018, MAP-019, MAP-020, MAP-021, MAP-022, MAP-023, MAP-024, MAP-025 |
| Issue | [#14](https://github.com/stmorris13-YLW/living-okanagan/issues/14), one for all nine |
| Objective | Know, for the nine discovery items, which data exists, on what terms, how complete it is, and what is already built |
| Outcome | one report: for each item what WS-COURTS, WS-GOLF, WS-BEACHES and the others already provide, what is missing, sources tested, and a suggested order |
| Priority | P1 |
| Depends on | nothing hard. Soft: Q001 |
| Workstreams | **the largest overlap in the queue**: courts, trails, docks, makers of drink, camps and markets (WS-COURTS), beaches (WS-BEACHES), golf (WS-GOLF), the Rail Trail. This is a report about data. It builds nothing and proposes no second version |
| Before starting | read `outdoors.json` and its commit messages; read `cities/kelowna/registry/trails.json` on the Rail Trail branch |
| Mode | research |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the research report on data for the nine discovery items; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | every item has: existing work, sources tested with their terms and the date, coverage by community, gaps, and an answer to "build, wait or drop". No application file has changed |
| Handover | the report, sources tested and not reachable, and what each item needs before it can be `ready` |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the report](DISCOVERY-DATA.md). What it proposes is not authorised by this |

### Q009

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | Choose what would make Penticton recognisable to the people who live there: the pilot for the communities without a card (OPP-702, in REG-07) |
| Outcome | a list of about ten landmarks for the user to agree: for each its place, why it is chosen, the facts a card would state with their sources and terms, whether a card is enough or a model is needed, and two or three views. Building them is a second yes, as a row of its own |
| Priority | P1 |
| Depends on | nothing hard. Soft: Q001, whose report grades Penticton |
| Workstreams | none in the region. WS-COURTS has marks for courts, marinas and makers of drink there: they are not chosen again |
| Before starting | fetch; follow [the steps for a task with a place](#when-the-task-has-a-place); read the [region's file](regions/penticton.md) and the audit's report |
| Mode | assessment |
| State | complete |
| Readiness | the user accepted its place in the order on 25 December 2026 (PD-14). No open condition for the list. Places on reserve land, and stories of the syilx people, are left out until the communities have been consulted (PD-13) |
| Authorisation | authorised by the user, 25 December 2026: a list of about ten landmarks of Penticton with their sources, for the user to agree; a document only, no application file changes; branch `claude/geographic-programme` |
| Accepted when | every landmark has a source that somebody opened, with the date; none is on reserve land or tells a story that needs a permission not given; the user has agreed the list; no application file has changed |
| Handover | the list, what was left out and why, and which entries need a map release |
| Result | [the list](PENTICTON-LANDMARKS.md): ten landmarks, all ten able to have a card without a map release, three of them worth a model. **The user agreed to it on 25 December 2026**, as it stood. The cards and views are Q010 |

### Q010

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | Put the [ten landmarks the user agreed to](PENTICTON-LANDMARKS.md) on the map, each with its card, and three views that lead to them |
| Outcome | ten entries in `landmarks` and three in `places` of `cities/kelowna/city.json`. **No map release.** Not included: the models of the sign, the S.S. Sicamous and the Peach, which need a map release and a row of their own |
| Priority | P1 |
| Depends on | nothing hard. Q009, whose list is agreed |
| Workstreams | none in the region. `city.json` is shared (SI-08): look at the open branches before starting |
| Before starting | fetch; register the workstream on a branch of its own; follow [the steps for a task with a place](#when-the-task-has-a-place); look up what the Peach sells now, whether Leir House is still for the arts and whether Ellis School stands |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 25 December 2026: ten cards and three views of Penticton in `cities/kelowna/city.json`, without models and without a map release; branch `claude/penticton-cards` |
| Accepted when | each card says only what its sources say, and links to one that opens; each stands at its place, by day and at night, on a computer and a phone; the three views show what they name; none is on reserve land; the tests and the build pass |
| Handover | pictures of the views, what was looked up again and what it changed, and what the models still need |
| Result | ten cards and three views, on `claude/penticton-cards`. What was looked up and changed is in [the list](PENTICTON-LANDMARKS.md). **The user approved it on 25 December 2026** |

### Q011

| Field | Value |
|---|---|
| Backlog | MAP-011 |
| Objective | Give the PENTICTON sign, the S.S. Sicamous and the Peach their own shapes, as [the list](PENTICTON-LANDMARKS.md) proposes |
| Outcome | three hand-built models in `cities/kelowna/bake/penticton.py`; the three cards put right; a map release |
| Priority | P1 |
| Depends on | Q010, which is complete |
| Workstreams | WS-HEIGHTS, whose map release is on main: this one starts from it. |
| Before starting | find the place and direction of the letters, and the heights of the ship and the Peach, in sources with an open licence. No photograph of the City of Kelowna's, and no 3D mesh |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 25 December 2026: models of the PENTICTON sign, the S.S. Sicamous and the Peach, and the map release that shows them; branch `claude/penticton-models` |
| Accepted when | each model stands at its place and at its published or surveyed size, and its card says what is our own reading; each is looked at by day, at night, in winter and at a phone's size; nothing else on the map has changed; the packed map is under 100 MB; the tests and the build pass; the user merges the release by hand |
| Handover | pictures of the three, what each size rests on, and the size of the packed map |
| Result | three models and the map `8031b8fa79`, 93.7 MB packed, live since 25 December 2026 (pull request 33). Letters 16.5 by 94 m; the ship's published size, with roofs from the laser survey; the Peach 4 m high, from the same survey. White letters are hard to read under snow. **The user approved it on 25 December 2026** |

### Q012

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | Choose what would make West Kelowna recognisable to the people who live there: the step after the pilot in Penticton (OPP-401, in REG-04) |
| Outcome | a list of fifteen landmarks for the user to agree: for each its place, why it is chosen, and what a card would say with its sources and terms; and three views. Building them is a second yes, as a row of its own |
| Priority | P1 |
| Depends on | nothing hard. Q009, whose form it follows |
| Workstreams | none in the region. WS-COURTS has marks there for courts, wineries and marinas: they are not chosen again |
| Before starting | fetch; follow [the steps for a task with a place](#when-the-task-has-a-place); read the [region's file](regions/westside.md) |
| Mode | assessment |
| State | complete |
| Readiness | no open condition for the list. Places on reserve land, and stories of the syilx people, are left out until the communities have been consulted (PD-13) |
| Authorisation | authorised by the user, 25 December 2026: a list of fifteen landmarks of West Kelowna with their sources, for the user to agree; a document only, no application file changes; branch `claude/westside-landmarks` |
| Accepted when | every landmark has a source that somebody opened, with the date; none is on reserve land or tells a story that needs a permission not given; the user has agreed the list; no application file has changed |
| Handover | the list, what was left out and why, and the terms the user has to decide on |
| Result | [the list](WESTSIDE-LANDMARKS.md): fifteen landmarks. The user agreed to it on 25 December 2026 with changes, which makes twenty: Q013 |

### Q013

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | Build what the user agreed to in Q012, and develop what is thin on the map at those places |
| Outcome | twenty cards and seven views in `cities/kelowna/places/west.json`; five models and the ground of the nut farm and Telemark in `cities/kelowna/bake/westside.py`; five places drawn close up in `cities/kelowna/detail.geojson` |
| Priority | P1 |
| Depends on | Q012, which the user agreed to. The models and the ground need a map release |
| Workstreams | WS-COURTS has marks for the wineries and marinas: a card of the same name takes the mark's place. WS-PENTICTON has the map-release role. WS-NORTHEND waits for a release too: merge first, bake once |
| Before starting | measure in an open source; keep off reserve land |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 25 December 2026: the cards and views of the agreed list, with Julia's Junction for the cemetery, Telemark and the wineries along Boucherie Road, and the development of what is thin on the map at these places; branch `claude/westside-landmarks` |
| Accepted when | every card has a source that somebody opened; each model has its surveyed or published size, and its card says what is our own reading; nothing is added on reserve land; each is looked at by day, at night, in winter and at a phone's size; the packed map stays under 100 MB; the tests and the build pass |
| Handover | pictures, what each size rests on, and how much larger the map gets |
| Result | twenty cards, seven views, five models, the nut farm's orchard, Telemark's clearings and five places drawn close up, live since 26 December 2026 with the map `8b7dcfbd47` (pull request 42, which contained 37). The user accepted it that day. What each rests on, and the known gap: [the list](WESTSIDE-LANDMARKS.md) |

### Q014

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | Choose what would make Vernon recognisable to the people who live there, in the same form as Penticton (Q009): OPP-101, in REG-01, which covers Vernon and Coldstream |
| Outcome | a list of about ten landmarks for the user to agree: for each its place, why it is chosen, the facts a card would state with their sources and terms, whether a card is enough or a model is needed, and two or three views. Building them is a second yes, as a row of its own |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | none in the region. West Kelowna's list is another session's, on `claude/westside-landmarks`. WS-COURTS, WS-GOLF and WS-RAILTRAIL have marks and cards there: they are not chosen again |
| Before starting | fetch; follow [the steps for a task with a place](#when-the-task-has-a-place); read the [region's file](regions/north-okanagan.md) and the audit's report |
| Mode | assessment |
| State | complete |
| Readiness | the user accepted its place in the order on 25 December 2026 (PD-14). No open condition for the list. Places on reserve land, and stories of the syilx people, are left out until the communities have been consulted (PD-13) |
| Authorisation | authorised by the user, 26 December 2026: a list of about ten landmarks of Vernon with their sources, for the user to agree; a document only, no application file changes; branch `claude/vernon-landmarks` |
| Accepted when | every landmark has a source that somebody opened, with the date; none is on reserve land or tells a story that needs a permission not given; the user has agreed the list; no application file has changed |
| Handover | the list, what was left out and why, and which entries need a map release |
| Result | [the list](VERNON-LANDMARKS.md): fifteen landmarks after a second check that the user asked for, and four that the user added on 26 December 2026: Kal Beach, O'Keefe Ranch, SilverStar and Davison Orchards. Fifteen are ready for a card. Two wait for the user's word on the former Commonage reserve. SilverStar and O'Keefe Ranch are beyond the map's edge (Q016), and O'Keefe Ranch is passing to the Okanagan Indian Band, so its card waits for them. **The user accepted it on 26 December 2026** and asked for the building to begin |

### Q015

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | Put what the user chose in Q014 on the map: OPP-101, in REG-01 |
| Outcome | cards for landmarks 1 to 13, 16 and 19 of [the list](VERNON-LANDMARKS.md), and views of Downtown Vernon, Kalamalka Lake and Okanagan Landing, in `cities/kelowna/places/vernon.json` |
| Priority | P1 |
| Depends on | Q014 |
| Workstreams | WS-VERNON. WS-COURTS, WS-GOLF and WS-RAILTRAIL have marks and cards there, which stay as they are |
| Before starting | fetch; settle which viewpoint of Rattlesnake Point has the platform; where the floral clock stands |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 26 December 2026: fifteen cards and three views of Vernon in `cities/kelowna/places/vernon.json`, without models and without a map release; branch `claude/vernon-landmarks` |
| Accepted when | every card says what its sources say and names one; each opens from search and from a press on the map, by day and at a phone's size; nothing else on the map has changed; no map release; the tests and the build pass |
| Handover | pictures of the cards and the three views |
| Result | fifteen cards and three views, live since 26 December 2026 (pull request 42) and accepted by the user that day; looked at by day, and some of them at night and at a phone's size. Rattlesnake Point stands at the eastern viewpoint, the highest ground there by the federal laser survey. Heights on five cards are the map's own estimates and too low for the Courthouse, the station and St. James: they need measured heights or models, and so a map release. Where the floral clock stands is still open: the card stands in the middle of the park. |

### Q016

| Field | Value |
|---|---|
| Backlog | MAP-011, MAP-022 |
| Objective | The user asked on 26 December 2026 for SilverStar, "same build spec as big white", and for O'Keefe Ranch. Both lie north of the map's edge |
| Outcome | the map's north edge at 50.41°; SilverStar with its village, runs, lifts with moving chairs, lit runs, forest, snow and three views, as [set out](VERNON-LANDMARKS.md#built-like-big-white); its card |
| Priority | P2 |
| Depends on | a map release, which the user approved on 26 December 2026 together with Q013 and Q015. The packing is settled: 83.2 MB with all three |
| Workstreams | WS-SILVERSTAR, which has the map-release role for this release. Any session that bakes meanwhile has to know that the edge moves |
| Before starting | nothing more. The user decided on the larger map, which [the vision](PRODUCT-VISION.md#in-scope-and-not) had left to them; the vision, the programme and the region's file change with it |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 26 December 2026: the map's north edge moved about 9 km for SilverStar, built like Big White, beginning with the size of the packed map; on a branch, the map release a yes of its own; branch `claude/silverstar` |
| Accepted when | SilverStar has everything that Big White has, and is looked at by day, at night, in winter and at a phone's size; Big White's lifts keep their own season and hours; the lake's shores look right in Kelowna and Penticton; no reserve gains a name or a card; the packed map is under 100 MB; the tests and the build pass, Boston's too; the user merges the release by hand |
| Handover | pictures of SilverStar beside the same of Big White, and the size of the packed map |
| Result | [what came of it](VERNON-LANDMARKS.md#a-taller-map-for-silverstar-and-okeefe-ranch): the map `8b7dcfbd47`, 83.2 MB packed, baked from `f1a080e` with West Kelowna's models and ground (Q013), live since 26 December 2026 (pull request 42) and accepted by the user that day. SilverStar has its village, 10 lifts with moving chairs, the runs by difficulty and lit at night, forest and snow, three views and a card. Harris 3 and Otter Lake 2 lie inside the new edge too, besides the two reserves that were known; none has a name or a card there |

### Q017

| Field | Value |
|---|---|
| Backlog | none: how work is done, not the map |
| Objective | Make the governance that exists reliable, enforceable and the same for every agent, without a second system beside it |
| Outcome | `npm run governance`: an audit of the records against the repository and GitHub, a class for every branch, a check on every pull request, a handover that a program can read; one merge policy in the documents, the workflow and the build skill; GitHub's protection ready for the owner to switch on |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-HARDENING. WS-GOVERNANCE owns the protocol and the hooks, WS-AUTOMERGE made the merging, WS-SKILL the skill, WS-REGISTER the register's files: each is extended in place, and their entries are left to them |
| Before starting | fetch; look at the open branches: none changes these files |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: audit the governance and harden it (GOV-01 to GOV-07 and the build skill): reconciliation, GitHub enforcement, merge policy, validation by risk, handovers, branch lifecycle, compliance checks; on an isolated branch, without a merge, a release, a deleted branch or a change to a decision; branch `claude/nifty-cray-dmrtlf` |
| Accepted when | the audit can be repeated and finds what is really wrong; documents, workflows and skill state one merge policy; what GitHub does not enforce is fixed or set out for the owner; validation goes by risk; another agent can go on from a handover; every branch has a class or a question; all checks pass; no workstream, backlog item or product feature is changed |
| Result | on main since 29 December 2026 (pull request 44), which the user merged. The user imported both rulesets that day: `main` and `tiles` are protected |
| Handover | the entry of WS-HARDENING, or `npm run governance -- handover claude/nifty-cray-dmrtlf` |

### Q019

| Field | Value |
|---|---|
| Backlog | MAP-054 |
| Objective | Slowdowns and failures are noticed before visitors complain |
| Outcome | a repeatable run on ten fixed views, results kept over time, a limit that flags a change for the worse, and a simple check that a site and its feeds are well |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | none known. `tools/dev/perf.mjs`, `soak.mjs` and `loadtest.mjs` exist and are extended, not doubled |
| Before starting | read the tools in `tools/dev/` |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: build one command that measures ten fixed views, keeps the results and flags slowdowns; no paid service, no tracking of visitors, no merge. The same day: the limits as proposed, and a free GitHub workflow that checks the site twice a day; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | the criteria of MAP-054 are met |
| Handover | [PERFORMANCE.md](PERFORMANCE.md): how to run it, what the machine it ran on can and cannot measure, the first results |
| Result | on main and live since 29 December 2026 (pull request 50), accepted by the user that day: ten fixed views measured by one command, and a check of the running site twice a day; [what was measured](PERFORMANCE.md). Not measured on a graphics card yet |

### Q020

| Field | Value |
|---|---|
| Backlog | MAP-055 |
| Objective | When a source fails, the rest of the map works and the visitor knows |
| Outcome | a table of every source and what happens when it fails, tests with saved failures, faults in the server and the adapters put right |
| Priority | P1 |
| Depends on | soft: MAP-050, MAP-054 |
| Workstreams | Q006 holds the page's shared files meanwhile, so changes to the page are proposed only |
| Before starting | read `docs/ADAPTERS.md` and `server/src/` |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: review every feed for failure, delay and bad data, with a table and tests, and put right what is wrong in the server and the feeds; server, feeds and tests only, page changes are written up and not made; no merge; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | the criteria of MAP-055 are met, but for what needs a change to the page, which is listed |
| Handover | the table, the tests, and the changes to the page that are proposed |
| Result | on main and live since 29 December 2026 (pull request 50), accepted by the user that day: every feed tried with eight kinds of bad answer, and the faults put right; [the table](FEED-FAILURES.md) |

### Q021

| Field | Value |
|---|---|
| Backlog | MAP-008 |
| Objective | Know what is wrong on a phone, and in which order to put it right |
| Outcome | a list of faults by device, rated, with the size and time of the first view on a mobile connection and a plan in small steps |
| Priority | P1 |
| Depends on | soft: MAP-002, MAP-003 |
| Workstreams | Q006 is changing the search on the page meanwhile: the assessment is of main at `d8f419b` |
| Before starting | fetch; the released map |
| Mode | assessment |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the assessment of the map on a phone, on emulated phones only; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | every main task is tried on emulated phones and the faults are listed with pictures or measurements; what only a real device can show is named; no application file has changed |
| Handover | [PHONE-FAULTS.md](PHONE-FAULTS.md): the list, the measurements, the steps proposed with the files each touches |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the assessment](PHONE-FAULTS.md). What it proposes is not authorised by this. Q029, Q030 and Q032 built part of it, and the user tried that on their own phone the same day |

### Q022

| Field | Value |
|---|---|
| Backlog | MAP-014 |
| Objective | Know how each lake is drawn now, how it should stand, and what sources say |
| Outcome | each named lake with its drawn and its published level, places where water and shore do not meet, sources for depth with their terms, and a plan |
| Priority | P1 |
| Depends on | soft: MAP-010 |
| Workstreams | WS-VERNONGROUND is changing the ground round Vernon, and WS-NORTHEND has four commits outside main: read, not changed |
| Before starting | fetch; read `web/src/engine/water.ts`, `web/src/live/docks.ts`, `tools/bake/beach.py` |
| Mode | assessment |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the assessment of shorelines and lake levels; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | every named lake has its drawn level, a published one or "not found", with source, terms and date; no application file has changed |
| Handover | the table of lakes, sources tested, steps with the shared interfaces each needs |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the assessment](LAKES-ASSESSMENT.md). What it proposes is not authorised by this |

### Q023

| Field | Value |
|---|---|
| Backlog | MAP-034 |
| Objective | Know what one view of all ways of travelling would need |
| Outcome | each mode with what the map has now, its source and terms, what is missing, and a plan that says what waits for MAP-002, MAP-035 and MAP-036 |
| Priority | P1 |
| Depends on | soft: MAP-002, MAP-020, MAP-035, MAP-036 |
| Workstreams | none known |
| Before starting | fetch; the sources in the registries |
| Mode | assessment |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the assessment of the regional transport network; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | each mode says whether it is live, scheduled or mapped, with its source, terms and gaps; no application file has changed |
| Handover | the table of modes, sources tested, steps |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the assessment](TRANSPORT-NETWORK.md). What it proposes is not authorised by this. Its mended bus lines are on main, and on the map from the next release |

### Q024

| Field | Value |
|---|---|
| Backlog | MAP-059 |
| Objective | Know which places have an official name and outline, and which of them may be used |
| Outcome | the areas with their official name, kind and whose they are; the published outlines with their terms read; a proposal for keeping official and worked-out outlines apart |
| Priority | P1 |
| Depends on | soft: MAP-010, MAP-049. Decision: PD-13 |
| Workstreams | WS-GEOGRAPHY has the table of areas, WS-COVERAGE measures by the outlines: read, not changed |
| Before starting | fetch; read PD-13 and [the rule](GEOGRAPHIC-PROGRAMME.md#first-nations) |
| Mode | assessment |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the assessment of official place names and boundaries, with nothing about reserves; a document only, no application file changes; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | every area but reserves has its official name or "none found"; the terms of each set were read and quoted, with the date; nothing is said or proposed about reserves; no application file has changed |
| Handover | the table, the terms, the steps |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 50): [the assessment](PLACES-AND-BOUNDARIES.md). What it proposes is not authorised by this. The ten municipal borders wait for the First Nations concerned (PD-13) |

### Q025

| Field | Value |
|---|---|
| Backlog | MAP-017, a part of it: two of the towns with the most parks missing |
| Objective | Find the parks of Lake Country and Coldstream by name, and read who looks after them |
| Outcome | a card for each park the districts themselves name, with what is there, its hours and a link to the district's page |
| Priority | P1 |
| Depends on | soft: Q008, which found the source and its terms. Decision: none |
| Workstreams | WS-VERNONGROUND changes the ground at Coldstream, not the cards |
| Before starting | fetch; read [the source and its terms](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: MAP-017 for Lake Country and Coldstream, as cards of parks with who looks after each and a link, from the source found in Q008; no new outlines, no map release; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | every card names who looks after the park and links to a page that opens; no private, future or undeveloped area has one; no park is marked twice; the credits name the source |
| Handover | the cards, what was left out and why, the rest of MAP-017 |
| Result | on main and live since 29 December 2026 (pull request 50), accepted by the user that day: 44 cards, in `cities/kelowna/places/lakecountry.json` and `coldstream.json`. The rest of MAP-017 is not begun |

### Q026

| Field | Value |
|---|---|
| Backlog | MAP-058 |
| Objective | The audit found the ground round Vernon 5 to 8 m too high, so that shores and hillsides are too steep: OPP-001, begun in REG-01, where it is furthest out |
| Outcome | the neighbourhoods round Vernon that the survey covers, and the land between them, standing on ground from the federal laser survey, with streets, buildings, trees and lakes laid on it again |
| Priority | P1 |
| Depends on | nothing for the branch. A map release for the site |
| Workstreams | WS-VERNONGROUND. `terrain.py` is WS-RELEASE's and WS-NORTHEND's work, which is finished or paused, and is extended, not changed |
| Before starting | fetch; read `cities/kelowna/bake/terrain.py`; measure how far out the ground is, and where that ends |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met. Lumby has no survey. The ground of the reserves stays as it is until their communities have been consulted (PD-13) |
| Authorisation | authorised by the user, 29 December 2026: the ground around Vernon built from the federal laser survey and tested, with pictures before and after and the new size of the map; the same day also the map release that shows it; branch `claude/vernon-ground` |
| Accepted when | the error against the survey is given before and after at places named beforehand; streets, buildings, trees and water stand on the ground without gaps or steps at the edges; nothing changes away from it; the size of the packed map is known and under 100 MB; the tests and the build pass; the user has seen the pictures |
| Handover | pictures before and after, the errors, the size |
| Result | the map `c71a60c715`, live since 29 December 2026 (pull request 47) and accepted by the user that day: 83,120,997 bytes packed (the one before has 83,171,705). At points 40 m apart, the drawn ground against the survey smoothed over 40 m, mean distance before and after (an independent check against the 10 m survey found 0.1 to 0.8 m more, with the same picture): Downtown Vernon 6.2 and 0.2 m, East Hill 7.1 and 0.3, Coldstream 7.4 and 0.4, Polson 7.3 and 0.4, Middleton Mountain 6.9 and 0.6, Bella Vista 7.8 and 0.7, Lavington 6.2 and 0.3, Kedleston 6.4 and 0.6, Predator Ridge 2.7 and 0.9, Adventure Bay 5.6 and 1.0, Okanagan Landing 7.1 and 1.4. Okanagan Landing's is the ground beside Priest's Valley 6, which was left as it was: up to about 10 m of difference there. Streets more than 25 cm under the ground, worked out along their centre lines: 2.6% before, 1.4% after; in Adventure Bay more, 11% and 17%. Read from the tiles by the surface of the streets, it is 11.3% and 9.6%, and a little more than before in Adventure Bay, Predator Ridge and The Terraces. No ground of a reserve changed: none of 277,650 grid points by the Province's outlines. Only the coarse ground seen from far away moves along their edges, by 0.15 m at most. The 119 docks on Kalamalka Lake lie 0.9 m over it, where 38 hung more than 2 m up and 17 dipped under. Away from the piece, a comparison of every tile found only Kalamalka Lake, 0.56 m lower, with its docks and bed, and one pond. Not taken in: Lumby (no survey), the reserve Okanagan 1 and Parker Cove, half of which lies on it, and the land outside the piece, where the old ground is still too high. Pictures shown to the user on 29 December 2026 |

### Q027

| Field | Value |
|---|---|
| Backlog | MAP-055, the first part of [what the page should do](FEED-FAILURES.md#the-page) |
| Objective | No old weather figure without its age, and no empty map that looks like "no warnings" |
| Outcome | the weather line gives its age after 90 minutes; no figure from snow stations silent for 12 hours; a line with a link when warnings have been out of reach for two hours |
| Priority | P1 |
| Depends on | Q006, which held the page's files, and Q020. Decision: none |
| Workstreams | none other |
| Before starting | Q006 and Q020 are on the branch |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the age of the weather line, no hill figure from old snow stations, and a line when weather warnings cannot be reached; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | each of the three was seen on the page, at desktop and phone size, and goes away when the feed is back; other cities look as before |
| Handover | the tests, the pictures |
| Result | on main and live since 29 December 2026 (pull request 50), accepted by the user that day: the weather line says how old it is, and the page says when the warnings cannot be reached |

### Q028

| Field | Value |
|---|---|
| Backlog | MAP-057, step 3 of [its assessment](LAYER-ARCHITECTURE.md#the-steps) |
| Objective | A visitor's choice of layers is never lost, and one file that fails costs only what is in it |
| Outcome | saving keeps the choices of layers that have not arrived yet; the marks, names and search entries of the other layers come even when the file of place names fails |
| Priority | P1 |
| Depends on | Q006, which holds `main.ts` and `layers.ts`. Decision: none |
| Workstreams | none other |
| Before starting | Q006 is on the branch; read [the two faults](LAYER-ARCHITECTURE.md#two-faults-found-on-the-way) |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: the two faults of the layers found in Q003, once search is finished; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | a test for each fault failed before and passes after; with every file loading, the marks, the names and what can be searched are the same as before |
| Handover | the tests, what was compared |
| Result | on main and live since 29 December 2026 (pull request 50), accepted by the user that day: a visitor's choice of layers is kept, and marks stay when the file of names does not come |

It was number 26 until that number reached main with the ground round Vernon; the commit messages of 29 December 2026 still call it that.

### Q029

| Field | Value |
|---|---|
| Backlog | MAP-008, steps 1 to 3 of [the phone assessment](PHONE-FAULTS.md#steps-in-order) |
| Objective | On a phone a panel leaves the map in sight, a card never hides its place, and everything can be pressed with a finger |
| Outcome | panels of about half the screen with a close button; a place in the middle of the map that is left, also in tours and when following a bus; controls of 44 px; the list of keys in Settings where it belongs |
| Priority | P1 |
| Depends on | Q021, and Q006, which holds the page's files. Decision: none |
| Workstreams | WS-COURTS has changed `app.ts`, `main.ts` and `style.css` on its branch |
| Before starting | Q006 is on the same branch |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: steps 1 to 3 of the phone assessment, that is panels of half the screen with a close button, a place in the middle of the map that is left, and controls of 44 px, and the broken list of keys in Settings; on the branch, nothing live; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | the three emulated phones are measured again both ways up: a panel upright takes no more than half the screen, the place is in sight beside its card, no control but links in text is under 44 px; a computer looks as before |
| Handover | the measurements before and after, the pictures |
| Result | on main and live since 29 December 2026 (pull request 50). The user tried it on their own phone and accepted it that day: [what was built](PHONE-FAULTS.md#what-was-built) |

### Q030

| Field | Value |
|---|---|
| Backlog | MAP-008, step 7 of [the phone assessment](PHONE-FAULTS.md#steps-in-order) |
| Objective | A first visit on a slow connection does not look stuck, and it is known whether it can be made shorter |
| Outcome | the line on the loading picture follows the download; pictures of the map with coarse heights beside the full ones, with sizes and times |
| Priority | P1 |
| Depends on | Q021. Decision: whether the coarse file is worth a map release, after the pictures |
| Workstreams | none other |
| Before starting | read `web/src/engine/tiles.ts` |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: a loading line that moves while the heights come, and a trial, in pictures only, of a coarse height file shown first; on the branch, no map release; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | on a slowed connection the line moves as the file comes; hills, shores and towns are compared in pictures; nothing of the map file, its format or its release has changed |
| Handover | the pictures, the sizes, a recommendation |
| Result | on main and live since 29 December 2026 (pull request 50): the line moves with the download, and [the trial](PHONE-FAULTS.md#the-trial-of-coarse-heights) led to Q032. The user tried it on their own phone and accepted it that day |

### Q031

| Field | Value |
|---|---|
| Backlog | MAP-014, MAP-058 |
| Objective | The two lakes are one water, joined by the canal at Oyama, and the map draws them 2.1 m apart. The ground round Wood Lake is several metres too high (OPP-001, OPP-202) |
| Outcome | both lakes and the canal at 391.6 m, and the ground round them from the federal laser survey, with streets, buildings, trees and docks laid on it again |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TWINLAKES. The plan is that of [the assessment of the lakes](LAKES-ASSESSMENT.md) (Q022), its steps 1 and 4. WS-NORTHEND has the next map release |
| Before starting | fetch; read that assessment, `water_level()` in `tools/bake/bake.py` and `cities/kelowna/bake/terrain.py`; measure both lakes in the survey |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met. The nearest reserve to either lake is 3 km away; reserves beside the new ground are left as they are, as in Q026 |
| Authorisation | authorised by the user, 29 December 2026: Kalamalka and Wood Lakes drawn at the one level the laser survey gives, with Wood Lake's shore brought down to it and the canal at Oyama joining them, and pictures before and after; then, the same day, the banks of both lakes brought down to the water where the shore is steep; then a pull request to main, and one map release with it, up to a pull request that the user merges; branch `claude/twin-lakes` |
| Accepted when | the two lakes and the canal have one level, with its source; no water lies over dry land and no gap shows at their shores that was not there before; the error of the ground is given before and after; nothing changes away from it; the size of the packed map is known; the tests and the build pass; the user has seen the pictures |
| Handover | pictures before and after, the errors, the size |
| Result | the map `0358e5ae8e`, live since 29 December 2026 (pull request 57) and accepted by the user that day: 83,613,979 bytes packed (the North End's before it, `7036c27004`, has 83,597,088). Both lakes and the canal lie at 391.6 m. Usual distance of the ground from the survey, before and after: Woodsdale 4.4 and 0.7 m, Oyama 2.2 and 0.8, Winfield 3.8 and 1.2, Okanagan Centre 4.4 and 2.9 (only part of it is in the piece). Water lies over no land. The foot of the banks hung over the water on 10.5 km of Kalamalka's shore and 3.6 of Wood Lake's, and now does nowhere. Nothing else changed, and no reserve |

### Q032

| Field | Value |
|---|---|
| Backlog | MAP-008, the second half of step 7 of [the phone assessment](PHONE-FAULTS.md#steps-in-order) |
| Objective | On a slow connection the map is there about half a minute sooner |
| Outcome | the page starts on every fourth height, and takes the full heights once the first view is there; trees, trails, lifts, pins and marks then stand exactly where they stood before |
| Priority | P1 |
| Depends on | Q030, whose trial it follows. Decision: none |
| Workstreams | WS-COURTS has changed `web/src/engine/tiles.ts` and `web/src/main.ts` on its branch, WS-BEACHES the first |
| Before starting | read `web/src/engine/tiles.ts`, and everything that asks it for a height |
| Mode | implementation |
| State | complete |
| Readiness | every condition is met |
| Authorisation | authorised by the user, 29 December 2026: coarse heights shown first and the full ones after, built on the branch, then a pull request to main without merging; no map release; branch `claude/sharp-fermat-eyaz83` |
| Accepted when | on a slowed connection the first view comes measurably sooner; once the full heights are in, every view and every placed thing is the same as without this; no card tells a height before the full ones are in; a city or a host without the small file works as before |
| Handover | [as built](PHONE-FAULTS.md#coarse-heights-first-as-built): the times before and after, and what is different until the full heights are in |
| Result | on main and live since 29 December 2026 (pull request 51): on a phone-sized window the first view comes after 6.6 seconds instead of 13.7 at 8 Mbit/s, and 14.3 instead of 47.2 at 1.6. The user tried it on their own phone and accepted it that day |

### Q033

| Field | Value |
|---|---|
| Backlog | MAP-049, MAP-050, MAP-051 |
| Objective | Anyone can find out where a layer comes from, how it is known and how old it is |
| Outcome | the words in one file, the records with their new fields, a test that fails when a layer has no source, and `web/src/live/trust.ts`. Showing it is Q004 and Q005: steps 1 to 4 of [the assessment](DATA-TRUST.md): the agreed words, the source records filled in, credits checked against them, and one function that answers for a layer; the limits for late and stopped as proposed (D4), marks on cards, layers and keys only (D3), credits by hand and checked (D6) |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: steps 1 to 4 of the assessment: the agreed words, the source records filled in, credits checked against them, and one function that answers for a layer; the limits for late and stopped as proposed (D4), marks on cards, layers and keys only (D3), credits by hand and checked (D6); no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | every layer, overlay and drawn part of the ground names a record, and a test fails when one does not; each baked record says what year it describes; credits are checked; other cities pass without changes to their data |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-049 in the [backlog](PRODUCT-BACKLOG.md) |

### Q034

| Field | Value |
|---|---|
| Backlog | MAP-057 |
| Objective | A new layer is added the way that exists, and a change to the list is noticed |
| Outcome | a guide, a test of ids, names, groups, order and first state for each city, and a script that counts what the page has: steps 1 and 2 of [the assessment](LAYER-ARCHITECTURE.md#the-steps): how a layer is added, written down, and a test and a script that hold the present list; no common framework (L1) |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: steps 1 and 2 of the assessment: how a layer is added, written down, and a test and a script that hold the present list; no common framework (L1); no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | the guide names the files for each way and what not to touch; the test fails when a layer is renamed, moved or lost; nothing on the page has changed |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-057 in the [backlog](PRODUCT-BACKLOG.md) |

### Q035

| Field | Value |
|---|---|
| Backlog | MAP-007 |
| Objective | A link opens what the sender saw: the place, the view, the layers |
| Outcome | a longer form of the address that leaves the old one working, and a Share button: links that carry the view, the thing selected, the layers, the time of day and the season, and a Share button |
| Priority | P1 |
| Depends on | Q006 |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: links that carry the view, the thing selected, the layers, the time of day and the season, and a Share button; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | the criteria of MAP-007 are met |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-007 in the [backlog](PRODUCT-BACKLOG.md) |

### Q036

| Field | Value |
|---|---|
| Backlog | MAP-004 |
| Objective | People reach a good view quickly and never feel lost |
| Outcome | views grouped by region, a compass and a scale that are right at every tilt, and Back after a flight: the named views in groups, a compass, a scale and a way back to the view before |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the named views in groups, a compass, a scale and a way back to the view before; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | the criteria of MAP-004 are met |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-004 in the [backlog](PRODUCT-BACKLOG.md) |

### Q037

| Field | Value |
|---|---|
| Backlog | MAP-017 |
| Objective | Each provincial park says who looks after it and where its rules are |
| Outcome | a card for each, in one new file in `cities/kelowna/places/`: cards for the 25 provincial parks on the map, with who manages each and a link: step 2 of [the order suggested](DISCOVERY-DATA.md#suggested-order); no new outlines |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: cards for the 25 provincial parks on the map, with who manages each and a link: step 2 of the order suggested; no new outlines; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | every card names the manager and an official link, or says "not known"; no park has two cards; nothing is said of First Nations land, names or stories that has not been permitted (PD-13) |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-017 in the [backlog](PRODUCT-BACKLOG.md) |

### Q038

| Field | Value |
|---|---|
| Backlog | MAP-018 |
| Objective | People find a beach in Penticton that suits them |
| Outcome | a card for each public beach that the sources name, with facilities only where an official page states them: cards for the public beaches of Penticton, in the form of the Kelowna ones: step 5 of [the order suggested](DISCOVERY-DATA.md#suggested-order); no new outlines |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: cards for the public beaches of Penticton, in the form of the Kelowna ones: step 5 of the order suggested; no new outlines; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | every facility has a source and a date; private shore is never shown as public; no beach is described twice; what could not be found out is said |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-018 in the [backlog](PRODUCT-BACKLOG.md) |

### Q039

| Field | Value |
|---|---|
| Backlog | MAP-034 |
| Objective | One can see how the communities are joined, and what is missing |
| Outcome | overlay files made by a script, each with whether it is live, scheduled or mapped, and a tour that switches them on: steps 1 and 2 of [the assessment](TRANSPORT-NETWORK.md#steps-in-order): highways, buses between towns, rail trails and airports as overlays, and a short tour of them |
| Priority | P1 |
| Depends on | Q023 |
| Workstreams | WS-TEN, with nine others beside it. WS-NORTHEND and WS-TWINLAKES have open branches; their files are left alone |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: steps 1 and 2 of the assessment: highways, buses between towns, rail trails and airports as overlays, and a short tour of them; no merge, no pull request, no map release; branch `claude/determined-johnson-ipa6h7` |
| Accepted when | each mode says how it is known, with source and date; the three bus systems are told apart; what is not shown is named; the script for pipes keeps the new layers |
| Handover | the entry of WS-TEN |
| Result | on main and live since 29 December 2026 (pull request 61), accepted by the user that day; what it brought is under MAP-034 in the [backlog](PRODUCT-BACKLOG.md) |

### Q040

| Field | Value |
|---|---|
| Backlog | MAP-023 |
| Objective | People find where they may camp, how large it is and whether it was closed |
| Outcome | pitches and closure notes on the cards, and the missing sites, in `cities/kelowna/static/city/outdoors.json`, made by a script |
| Priority | P2 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: what the open provincial list gives for the campgrounds on the map (pitches, closure notes), and the recreation sites that are missing: step 4 of the order suggested; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | no operator's name or telephone number of a person is taken; every site names its source and date; fire bans are linked to and never stated; nothing is there twice |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q041

| Field | Value |
|---|---|
| Backlog | MAP-021 |
| Objective | New and present residents find public facilities |
| Outcome | a mark and a card for each, by kind |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: libraries, community halls and the schools that the map does not name, from the open provincial lists: step 6 of the order suggested; no clinics; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each kind says how complete it is by community; closed places are left out by a kept list; no hours without a source; symbols differ by shape |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q042

| Field | Value |
|---|---|
| Backlog | MAP-020 |
| Objective | Residents see where they can ride apart from traffic |
| Outcome | a layer for each kind, off until asked for |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: Kelowna's painted lanes, separated lanes and shared paths as layers of their own, from the City's open list: step 8 of the order suggested; Kelowna only; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each kind can be shown alone; the layers say that they cover Kelowna only; the rail trail keeps its own cards and tour |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q043

| Field | Value |
|---|---|
| Backlog | MAP-017 |
| Objective | Each park says who looks after it |
| Outcome | one file for each community in `cities/kelowna/places/` |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: cards of the municipal parks of Peachland and Summerland, with who looks after each and a link, in the form of Q025; no new outlines; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each card names the manager and a link; no park has two cards; what was left out is listed with the reason |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q044

| Field | Value |
|---|---|
| Backlog | MAP-017 |
| Objective | Each park says who looks after it |
| Outcome | one file for each community in `cities/kelowna/places/` |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: cards of the municipal parks of Penticton and Vernon, with who looks after each and a link, in the form of Q025; no new outlines; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each card names the manager and a link; no park has two cards; what was left out is listed with the reason |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q045

| Field | Value |
|---|---|
| Backlog | MAP-017 |
| Objective | The regional parks can be found and understood |
| Outcome | one new file in `cities/kelowna/places/` |
| Priority | P1 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: cards of the regional parks of the Central Okanagan, with what the district's own pages say and a link; no new outlines; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each fact comes from the district's page, with the date it was read; no park has two cards; nothing is said of First Nations land, names or stories (PD-13) |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q046

| Field | Value |
|---|---|
| Backlog | MAP-028 |
| Objective | It is known what a watershed explorer can rest on |
| Outcome | a report with sources tested, their terms, and steps in order |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the assessment of watershed boundaries, streams and flow paths; a document only, no application file changes; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each source is marked tested or not, with its terms; the steps name their files; no application file changes |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 58): [the assessment](WATERSHEDS-ASSESSMENT.md). What it proposes is not authorised by this |

### Q047

| Field | Value |
|---|---|
| Backlog | MAP-030 |
| Objective | It is known how far back the valley's weather can be shown |
| Outcome | a report with each station's years, gaps and terms, and steps in order |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the assessment of long weather records in the valley; a document only, no application file changes; the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | length and gaps of each record are measured; terms are read; no application file changes |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 29 December 2026, on main since that day (pull request 58): [the assessment](CLIMATE-ASSESSMENT.md). What it proposes is not authorised by this |

### Q048

| Field | Value |
|---|---|
| Backlog | MAP-022 |
| Objective | The two towns have the places people ask about |
| Outcome | cards in `cities/kelowna/places/` |
| Priority | P2 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: about ten places each for Peachland and Summerland, as names, a short fact and an official link: step 7 of the order suggested; without models and stories (PD-09); the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each place is one to visit; each fact has a source that is named; each stands where a source puts it; none is on the map twice |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q049

| Field | Value |
|---|---|
| Backlog | MAP-022 |
| Objective | The two villages have the places people ask about |
| Outcome | cards in `cities/kelowna/places/` |
| Priority | P2 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files, WS-NORTHEND and WS-TWINLAKES on the ground: their files are left alone |
| Before starting | fetch; read [what Q008 found](DISCOVERY-DATA.md) |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: up to ten places each for Naramata and Lumby, as names, a short fact and an official link: step 7 of the order suggested; without models and stories (PD-09); the user left the choice of the ten to the agent, past the ten of WS-TEN; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each place is one to visit; each fact has a source that is named; each stands where a source puts it; none is on the map twice |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 58), accepted by the user that day. What was left out, and why, is in [DISCOVERY-DATA.md](DISCOVERY-DATA.md) |

### Q050

| Field | Value |
|---|---|
| Backlog | MAP-023 |
| Objective | The six provincial campgrounds tell when they open and where to book |
| Outcome | `cities/kelowna/listed.json` and the card of a campground |
| Priority | P2 |
| Depends on | Q040 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: season dates, sites, facilities and a booking link on their cards, from the open BC Parks data service; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | season and sites match BC Parks for all six; the card says which season comes next; the booking link opens the page of BC Parks; fires are never stated |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 64), accepted by the user on 30 December 2026 |

### Q051

| Field | Value |
|---|---|
| Backlog | MAP-028 |
| Objective | People see which land drains into which creek |
| Outcome | `cities/kelowna/static/city/o/watersheds.json` |
| Priority | P2 |
| Depends on | Q046 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the outlines of the watersheds that drain into the lakes, step 1 of the assessment; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | the outlines lie on the ridges of the drawn ground at ten places |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 64), accepted by the user on 30 December 2026 |

### Q052

| Field | Value |
|---|---|
| Backlog | MAP-030 |
| Objective | What this day is usually like can be told |
| Outcome | one file of the city, and the script that makes it |
| Priority | P2 |
| Depends on | Q047 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the usual high and low (1991 to 2020) and the records for each day in four towns, step 1 of the assessment; a file, nothing on the page; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | ten dates match the source |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 64), accepted by the user on 30 December 2026 |

### Q053

| Field | Value |
|---|---|
| Backlog | MAP-010 |
| Objective | The audit and its test hold for the map as it is |
| Outcome | `cities/kelowna/audit/` and the report |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the audit run again on the present map, with the area SilverStar; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | its test passes; what changed since the last run is told |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 64), accepted by the user on 30 December 2026 |

### Q054

| Field | Value |
|---|---|
| Backlog | MAP-021 |
| Objective | No place is called by a slip of the pen |
| Outcome | `cities/kelowna/static/city/outdoors.json` |
| Priority | P2 |
| Depends on | Q044 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: names that the owner writes otherwise, such as Kiwanis Park in Penticton; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each name changed has a page of the owner; no other name changes |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 64), accepted by the user on 30 December 2026 |

### Q055

| Field | Value |
|---|---|
| Backlog | MAP-021 |
| Objective | Where to swim and exercise is on the map |
| Outcome | `cities/kelowna/places/pools.json`: cards, since each was read by hand |
| Priority | P2 |
| Depends on | Q041 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: recreation centres and pools of the towns, each read by hand on a page of its owner; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each is open to the public by its owner's page; none is on the map twice |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 64), accepted by the user on 30 December 2026 |

### Q056

| Field | Value |
|---|---|
| Backlog | MAP-019 |
| Objective | It is known which trails can be told with an official length |
| Outcome | `docs/DISCOVERY-DATA.md` |
| Priority | P2 |
| Depends on | Q008 |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the published trails of the regional district and of BC Parks, compared with those on the map; a document only; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | ten trails are compared with a published length |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 64): [the report](DISCOVERY-DATA.md). What it proposes is not authorised by this |

### Q057

| Field | Value |
|---|---|
| Backlog | MAP-056 |
| Objective | It is known who cannot use the map, and what to mend first |
| Outcome | [docs/ACCESSIBILITY-AUDIT.md](ACCESSIBILITY-AUDIT.md) |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the audit of keyboard reach, names of controls, contrast and reduced motion; a document only; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each fault has the way to see it again, and an order to mend them in |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 64): [the report](ACCESSIBILITY-AUDIT.md). What it proposes is not authorised by this |

### Q058

| Field | Value |
|---|---|
| Backlog | MAP-035 |
| Objective | It is known what the timetable can tell |
| Outcome | [docs/BUS-SERVICE.md](BUS-SERVICE.md) |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: what the published timetable gives for frequency and reach; a document only; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | the figures for ten stops match the timetable |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 64): [the report](BUS-SERVICE.md). What it proposes is not authorised by this |

### Q059

| Field | Value |
|---|---|
| Backlog | MAP-023 |
| Objective | A closed trail or a boil water notice shows on the day |
| Outcome | an adapter and a layer |
| Priority | P2 |
| Depends on | Q050, and WS-TEN on main |
| Workstreams | WS-DISCOVERY, with nine others. WS-TEN is at work on the page's shared files: they are left alone |
| Before starting | fetch; look at the branch of WS-TEN |
| Mode | implementation |
| State | complete |
| Readiness | ready: WS-TEN is on main |
| Authorisation | authorised by the user, 29 December 2026: the notices of BC Parks for the parks on the map, read by the server; the user asked for ten at a time and, on the BC Parks campgrounds, said yes to putting them in the next ten; the choice of the other nine was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each notice links to its park; an ended one goes away |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 72), accepted by the user on 30 December 2026 |

### Q060

| Field | Value |
|---|---|
| Backlog | MAP-061 |
| Objective | Someone standing in the valley sees where they are on the map, and what is around them |
| Outcome | a button that shows the visitor's own position, how exact it is, and the nearest places; the position stays in the page |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-VISITOR. WS-PLAY and WS-DISCOVERY have open branches, in other files or other lines |
| Before starting | fetch; read what it builds on |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: MAP-061, "Where am I", the first of MAP-060 to MAP-063 to be built; no merge, no pull request, no map release; branch `claude/inspiring-ramanujan-7ibtg3` |
| Accepted when | the criteria of MAP-061 are met. The trial on a real iPhone and a real Android phone needs the user |
| Handover | the entry of WS-VISITOR |
| Result | on main and live since 29 December 2026 (pull request 65), accepted by the user on 30 December 2026, after trying it: "60 and 88 work fine" |

### Q061

| Field | Value |
|---|---|
| Backlog | MAP-035 |
| Objective | How often a bus comes can be asked of any stop |
| Outcome | a file made by a script, and its test |
| Priority | P2 |
| Depends on | Q058 |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | implementation |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: a file of the stops of the three systems, with routes and departures by kind of day, step 1 of the assessment; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | the ten stops of the assessment agree; the date of the timetable is in the file |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 72), accepted by the user on 30 December 2026 |

### Q062

| Field | Value |
|---|---|
| Backlog | MAP-035 |
| Objective | Residents see how often a bus comes near them |
| Outcome | a layer and cards |
| Priority | P2 |
| Depends on | Q061 |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | implementation |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: a layer of the stops with a card for each, step 2 of the assessment; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | the three systems are told apart; the card says which day it speaks of; off until asked for |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 72), accepted by the user on 30 December 2026 |

### Q063

| Field | Value |
|---|---|
| Backlog | MAP-019 |
| Objective | A walk says how long its owner says it is |
| Outcome | lengths on cards |
| Priority | P2 |
| Depends on | Q056 |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | implementation |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: the trails of the regional district with the lengths it publishes, on the cards that are there; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each length is the district's own and says so; nothing on reserve land |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 72), accepted by the user on 30 December 2026 |

### Q064

| Field | Value |
|---|---|
| Backlog | MAP-030 |
| Objective | People see whether a day is out of the ordinary |
| Outcome | a few lines in the panel |
| Priority | P2 |
| Depends on | Q052 |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | implementation |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: the usual high and low and the records of the day, from the file of Q052, in the panel Conditions; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | the years of the usual are said; ten dates agree with the source |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 72), accepted by the user on 30 December 2026 |

### Q065

| Field | Value |
|---|---|
| Backlog | MAP-028 |
| Objective | People see where the water of a place goes |
| Outcome | a line on each watershed |
| Priority | P2 |
| Depends on | Q051 |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | implementation |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: for each named watershed the way its water takes to the lake and the river, on the label that is there, from the Province's atlas; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | ten test points end in the right lake; it comes from the atlas, not from a guess |
| Handover | the entry of WS-DISCOVERY |
| Result | on main and live since 29 December 2026 (pull request 72), accepted by the user on 30 December 2026 |

### Q066

| Field | Value |
|---|---|
| Backlog | MAP-016 |
| Objective | It is known what can be told of how the valley was made |
| Outcome | a document |
| Priority | P3 |
| Depends on | none |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | assessment |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: sources and licences of bedrock and surface geology and of named natural features; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each source tested and its licence read; a rule for leaving out sensitive places |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 72): [the report](GEOLOGY-ASSESSMENT.md). What it proposes is not authorised by this |

### Q067

| Field | Value |
|---|---|
| Backlog | MAP-036 |
| Objective | City streets either have notices or say that they have none |
| Outcome | a document |
| Priority | P2 |
| Depends on | none |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | assessment |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: whether the City of Kelowna and the other towns publish works and closures in a form that can be read; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each town looked at, with the day; terms read; a recommendation |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 72): [the report](STREET-WORKS-ASSESSMENT.md). What it proposes is not authorised by this |

### Q068

| Field | Value |
|---|---|
| Backlog | MAP-053 |
| Objective | The map stays quick to open as it grows |
| Outcome | a document and a test |
| Priority | P1 |
| Depends on | none |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | assessment |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: what the page fetches at first and for each layer, measured, with proposed limits and a test that says when a file outgrows them; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | each number was measured here and says how; the limits are proposals until the user approves them |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 72): [the report](PERFORMANCE.md). What it proposes is not authorised by this |

### Q069

| Field | Value |
|---|---|
| Backlog | MAP-029 |
| Objective | People could judge the lakes by measurements |
| Outcome | a document |
| Priority | P2 |
| Depends on | none |
| Workstreams | WS-DISCOVERY. WS-LOCATE, WS-PLAY, WS-SLOPES and WS-LEFTOVERS are at work on shared files of the page: those are left alone |
| Before starting | fetch; look at the branches of those four |
| Mode | assessment |
| State | complete |
| Readiness | ready |
| Authorisation | authorised by the user, 29 December 2026: whether measurements of the lakes are published, how often and on what terms; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/keen-heisenberg-age7ve` |
| Accepted when | source and licence recorded first; if there is none, that is written down |
| Handover | the entry of WS-DISCOVERY |
| Result | accepted by the user on 30 December 2026, on main since 29 December 2026 (pull request 72): [the report](WATER-QUALITY-ASSESSMENT.md). What it proposes is not authorised by this |

### Q070

| Field | Value |
|---|---|
| Backlog | MAP-064 |
| Objective | Whoever opens the card of a landmark downtown learns where its facts come from |
| Outcome | a page named on each card for which one was opened, and a list of the others with where to look |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-DOWNTOWNSOURCES. WS-DISCOVERY has Q061 to Q069 |
| Before starting | fetch; look at the branches that change `cities/kelowna/places/` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the first part of MAP-064, sources for the 16 landmarks downtown and on its waterfront that name none; on a new branch, to be asked again before any pull request; no merge, no map release; branch `claude/downtown-sources` |
| Accepted when | the criteria of MAP-064 are met for the 16 downtown and on its waterfront: named, or on the list of those not found |
| Handover | the entry of WS-DOWNTOWNSOURCES, and [LANDMARK-SOURCES.md](LANDMARK-SOURCES.md) |
| Result | on main and live since 29 December 2026 (pull request 71), accepted by the user on 30 December 2026 |

### Q071

| Field | Value |
|---|---|
| Backlog | MAP-064 |
| Objective | Whoever opens the card of a landmark in Rutland or the North End learns where its facts come from |
| Outcome | a page named on each card for which one was opened, and a list of the others with where to look; the same for three left over from Q070 |
| Priority | P2 |
| Depends on | Q070 |
| Workstreams | WS-RUTLANDSOURCES, then WS-RUTLANDPLAYSOURCES for the three play areas, which waited for WS-PLAY |
| Before starting | fetch; look at the branches that change `cities/kelowna/places/` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the second part of MAP-064, sources for the landmarks of Rutland and the North End that name none; on a new branch, to be asked again before any pull request; no merge, no map release; branch `claude/rutland-sources` |
| Accepted when | the criteria of MAP-064 are met for the six: named, or on the list of those not found |
| Handover | the entry of WS-RUTLANDSOURCES, and [LANDMARK-SOURCES.md](LANDMARK-SOURCES.md) |
| Result | on main and live since 29 December 2026 (pull request 77), accepted by the user on 30 December 2026 |

### Q072

| Field | Value |
|---|---|
| Backlog | MAP-001 |
| Objective | People find a bus stop or a creek by its name, and a link brings its card back |
| Outcome | bus stops and creeks found in search under names that last; a shared link opens their card; their files still fetched only when needed |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: bus stops and creeks can be found in search, and a shared link opens their card again, with lasting names; their files load only when needed; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | a stop and a creek are found by name; a link opens the same card after the files are made again; a first visit fetches neither file |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q073

| Field | Value |
|---|---|
| Backlog | MAP-056 |
| Objective | Whoever uses a keyboard or a screen reader gets past the first screen and keeps their place |
| Outcome | findings 1, 2, 3, 6 and 10 of the audit mended |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: findings 1, 2, 3, 6 and 10 of docs/ACCESSIBILITY-AUDIT.md; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | each finding is tried again with the keyboard and no longer shows |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q074

| Field | Value |
|---|---|
| Backlog | MAP-056 |
| Objective | The small text can be read |
| Outcome | finding 5 of the audit mended |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: finding 5 of docs/ACCESSIBILITY-AUDIT.md, with every panel looked at by day, by night and over snow; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | 4.5 to 1 or more in every panel by day, by night and over snow |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q075

| Field | Value |
|---|---|
| Backlog | MAP-056 |
| Objective | Nobody sets off a command by talking, and nobody is flown who asked not to be |
| Outcome | findings 4, 8 and 11 of the audit mended |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: findings 4, 8 and 11 of docs/ACCESSIBILITY-AUDIT.md; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | each finding is tried again and no longer shows |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q076

| Field | Value |
|---|---|
| Backlog | MAP-035 |
| Objective | The card of a place says whether a bus comes near it |
| Outcome | the nearest stop, how far in a straight line, and how often a bus comes |
| Priority | P2 |
| Depends on | Q072 |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: "near a bus" on place cards: the nearest stop, how far in a straight line, and how often a bus comes (docs/BUS-SERVICE.md, step 3); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | the stop, the distance and the frequency on ten cards match the file of stops |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q077

| Field | Value |
|---|---|
| Backlog | MAP-036 |
| Objective | People who look for street works learn that they are not shown, and who knows |
| Outcome | a link to each town's own page beside the road events |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: a link to each town's own road works page, saying that city streets are not shown here (docs/STREET-WORKS-ASSESSMENT.md); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | every town with a page has its link, and each address was opened or is marked as not opened |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q078

| Field | Value |
|---|---|
| Backlog | MAP-016 |
| Objective | Six hills say what they are made of |
| Outcome | a line on six cards, from the Province's bedrock map, with its age and its source |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: one line about the rock on six cards: Knox Mountain, Mount Boucherie, Giant's Head, Pincushion Mountain, Goats Peak and Skaha Bluffs (docs/GEOLOGY-ASSESSMENT.md); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | each line matches the bedrock map at the point of its card |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q079

| Field | Value |
|---|---|
| Backlog | MAP-008 |
| Objective | Four small faults on a phone are gone |
| Outcome | faults 7, 8, 11 and 13 of the list, where they are still there |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: faults 7, 8, 11 and 13 in docs/PHONE-FAULTS.md, checked first; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | each was looked for first, and is gone or was gone already |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q080

| Field | Value |
|---|---|
| Backlog | MAP-028 |
| Objective | A gauge says which creek it stands on and how much land feeds it |
| Outcome | the name of the creek and the size of its watershed on the cards of river gauges |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the creek and the size of its watershed on river gauge cards (docs/WATERSHEDS-ASSESSMENT.md, step 3); merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | each gauge's creek and area match the Freshwater Atlas, and a gauge that cannot be matched says nothing |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q081

| Field | Value |
|---|---|
| Backlog | MAP-029 |
| Objective | People could judge the lakes by measurements |
| Outcome | the Province's results tested; a card for each of the five lakes if they hold up, or links to the yearly reports |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-REACH. WS-DISCOVERY went before it. No open branch changes the same files of the page |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts`, `web/src/ui/share.ts` and `web/src/ui/pick.ts` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the Province's results tested first, then a card for each of the five lakes only if they hold up (docs/WATER-QUALITY-ASSESSMENT.md); links to the yearly reports if the host is not approved. The user approved the host coms.api.gov.bc.ca the same day; merging main into this branch and one pull request when the ten are done and reviewed; no merge to main, no map release; branch `claude/trusting-feynman-p1z7rt` |
| Accepted when | the test is written down before any card; every value on a card has its place, date, depth and unit |
| Handover | the entry of WS-REACH |
| Result | on main and live since 30 December 2026 (pull request 87), accepted by the user on 30 December 2026 |

### Q082

| Field | Value |
|---|---|
| Backlog | MAP-064 |
| Objective | Whoever opens the card of a landmark in these four areas learns where its facts come from |
| Outcome | a page named on each card for which one was read that bears it out, cards corrected where the page says otherwise, and a list of the others with where to look |
| Priority | P2 |
| Depends on | Q071 |
| Workstreams | WS-FOURAREAS. WS-BEACHES, WS-PANDOSY, WS-MISSION and WS-KETTLE are paused and change none of these files. The ten numbers before this one are on `claude/trusting-feynman-p1z7rt` |
| Before starting | fetch; look at the branches that change `cities/kelowna/places/` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 29 December 2026: the third part of MAP-064, the sources found for 35 landmarks of the beaches, Pandosy, the Mission and Kettle Valley, and three cards corrected by them; on a new branch, to be asked again before any pull request; no merge, no map release; branch `claude/four-areas-sources` |
| Accepted when | the criteria of MAP-064 are met for the 59: named, or on the list of those not found |
| Handover | the entry of WS-FOURAREAS, and [LANDMARK-SOURCES.md](LANDMARK-SOURCES.md) |
| Result | on main and live since 30 December 2026 (pull request 80), accepted by the user on 30 December 2026 |

### Q083

| Field | Value |
|---|---|
| Backlog | MAP-064 |
| Objective | The map shows at Kinsmen Park and at Tugboat Bay what the cards there say |
| Outcome | the bake draws no band of sand at Kinsmen Park; the model on the washrooms at Tugboat Bay has their name and no serving windows |
| Priority | P2 |
| Depends on | Q082 |
| Workstreams | WS-SHOREFIXES, WS-SHORETRIAL, WS-SHORERELEASE. WS-MISSION, paused, has changed `cities/kelowna/bake/landmarks.py`, not these files |
| Before starting | fetch; look at the branches that change `cities/kelowna/bake/` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: prepare the three fixes on a new branch from main, without baking or publishing a map; to be asked again before any pull request; no merge, no map release; branch `claude/shore-map-fixes`. Later that day: a trial bake, then the lawn above a full lake and the slit behind the wall, nothing published; branch `claude/shore-trial`. Then the map release for it, by the user's yes ("Do it"), the merge being the user's; branch `claude/kinsmen-knox-release` |
| Accepted when | the next map release shows it, looked at on screen, and the two cards no longer call their drawing wrong |
| Handover | the entry of WS-SHORERELEASE |
| Result | on main and live since 30 December 2026 (pull request 101, `4af1426`), with the map `7613a7fb88`, accepted by the user on 30 December 2026 |

### Q084

| Field | Value |
|---|---|
| Backlog | MAP-006 |
| Objective | People can answer "how far, how big, how high" on the map |
| Outcome | a Measure tool in Kelowna: a line, an area, a height, with how sure each is, and a way to copy it |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-REACH has changed `app.ts`, `main.ts` and `style.css` for its ten items and is not on main: what is new here stands in files of its own, with few lines in those |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts` and `web/src/style.css`, above all `claude/trusting-feynman-p1z7rt` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: a tool that measures along a line, round an area and the height at a point, in the page only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-006 are met |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 89), accepted by the user on 30 December 2026 |

### Q085

| Field | Value |
|---|---|
| Backlog | MAP-005 |
| Objective | People keep the places they care about and find them again |
| Outcome | places and views can be saved, renamed, moved, removed, and taken out and in as a file; what was saved before still opens |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-REACH has changed `app.ts`, `main.ts` and `style.css` for its ten items and is not on main: what is new here stands in files of its own, with few lines in those |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts` and `web/src/style.css`, above all `claude/trusting-feynman-p1z7rt` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: saved places beside saved views, with names, an order, and a file to keep or bring; kept in the browser only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-005 are met |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 89), accepted by the user on 30 December 2026 |

### Q086

| Field | Value |
|---|---|
| Backlog | MAP-042 |
| Objective | The change of light and season is easy to reach |
| Outcome | dawn, noon, golden hour, dusk and night by name, for today or the season looked at; it stays plain that it is a preview |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-REACH has changed `app.ts`, `main.ts` and `style.css` for its ten items and is not on main: what is new here stands in files of its own, with few lines in those |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts` and `web/src/style.css`, above all `claude/trusting-feynman-p1z7rt` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: the hours worth seeing by name, from the sun of the day, beside the season, and one press back to now; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-042 are met |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 89), accepted by the user on 30 December 2026 |

### Q087

| Field | Value |
|---|---|
| Backlog | MAP-044 |
| Objective | A visitor sits back and sees the valley |
| Outcome | flights that keep clear of the ground, can be stopped at any moment, and do not start by themselves |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-REACH has changed `app.ts`, `main.ts` and `style.css` for its ten items and is not on main: what is new here stands in files of its own, with few lines in those |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts` and `web/src/style.css`, above all `claude/trusting-feynman-p1z7rt` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: a few flights written by hand along the lake and the hills, with pause, skip and end; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-044 are met |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 89), accepted by the user on 30 December 2026 |

### Q088

| Field | Value |
|---|---|
| Backlog | MAP-063 |
| Objective | A visitor takes home a picture of the view they found |
| Outcome | a button that makes the picture and saves it or hands it to the phone's share menu; four views for the user to agree |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-REACH has changed `app.ts`, `main.ts` and `style.css` for its ten items and is not on main: what is new here stands in files of its own, with few lines in those |
| Before starting | fetch; look at the open branches for `web/src/ui/app.ts`, `web/src/main.ts` and `web/src/style.css`, above all `claude/trusting-feynman-p1z7rt` |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: a picture of the view made in the page, upright and wide, with the place, the date and light, and the credits; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-063 are met; the user has agreed the design (30 December 2026: "The postcards look great"); it works on a real iPhone and a real Android phone |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 89), accepted by the user on 30 December 2026, after trying it: "60 and 88 work fine" |

### Q089

| Field | Value |
|---|---|
| Backlog | MAP-062 |
| Objective | The user can decide which places to eat and stay are shown |
| Outcome | a count by town and kind, how good the sources are, a written rule proposed, and the steps to build it |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. None other at work on it |
| Before starting | fetch; read what the documents already say of these sources |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: a count by town from the open sources, a check of a sample, and a rule of inclusion for the user to agree; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | each source was read, not guessed; the rule can be applied by a program; what was not checked is said |
| Handover | the entry of WS-TOOLS |
| Result | accepted by the user on 30 December 2026, on main since that day (pull request 89): [the report](EAT-AND-STAY-ASSESSMENT.md). What it proposes is not authorised by this |

### Q090

| Field | Value |
|---|---|
| Backlog | MAP-060 |
| Objective | The user can agree a first list of pictures |
| Outcome | the list with maker, licence and year read file by file, and the gaps by region |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. None other at work on it |
| Before starting | fetch; read what the documents already say of these sources |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: a first list of about 30 places with an openly licensed picture each, for the user to agree; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | every licence on the list was read on the page of its file, or the document says that it could not be |
| Handover | the entry of WS-TOOLS |
| Result | accepted by the user on 30 December 2026, on main since that day (pull request 89): [the report](PHOTOGRAPHS-ASSESSMENT.md). What it proposes is not authorised by this |

### Q091

| Field | Value |
|---|---|
| Backlog | MAP-052 |
| Objective | People could see where the map knows a lot and where it knows little |
| Outcome | a rule simple enough to explain, its result for every area, and the steps to build it |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. None other at work on it |
| Before starting | fetch; read what the documents already say of these sources |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: a rule for coverage and confidence by area and layer, tried on what the coverage audit holds; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the rule is written and was run; each low grade has its reason |
| Handover | the entry of WS-TOOLS |
| Result | accepted by the user on 30 December 2026, on main since that day (pull request 89): [the report](COVERAGE-CONFIDENCE-ASSESSMENT.md). What it proposes is not authorised by this |

### Q092

| Field | Value |
|---|---|
| Backlog | MAP-024 |
| Objective | It is known whether the map can say what grows where |
| Outcome | each source with its licence, date, coverage and a tested sample, and the steps to build |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. None other at work on it |
| Before starting | fetch; read what the documents already say of these sources |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: the open sources of crops by field and of the seasons of orchards and vineyards; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | each source was opened and counted, or the document says that it was not |
| Handover | the entry of WS-TOOLS |
| Result | accepted by the user on 30 December 2026, on main since that day (pull request 89): [the report](FARMLAND-ASSESSMENT.md). What it proposes is not authorised by this |

### Q093

| Field | Value |
|---|---|
| Backlog | MAP-040 |
| Objective | It is known what the map can say of trees, and how surely |
| Outcome | the fields of the lists counted, a trial figure with its error, and the steps to build |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. None other at work on it |
| Before starting | fetch; read what the documents already say of these sources |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: what the open lists say of trees by street, and whether a canopy figure by neighbourhood can stand; a document only; the user asked for ten at a time ("Go 10 by 10 and continue you build"); which ten was left to the agent; no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | counts come from the lists themselves; a figure states its method, year and error |
| Handover | the entry of WS-TOOLS |
| Result | accepted by the user on 30 December 2026, on main since that day (pull request 89): [the report](STREET-TREES-ASSESSMENT.md). What it proposes is not authorised by this |

### Q094

| Field | Value |
|---|---|
| Backlog | MAP-050 |
| Objective | Whoever looks at the map sees at once that something on it has stopped, without opening a card |
| Outcome | the line at the foot names the feed; a map with all feeds well looks as before |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the status light turns amber as soon as one feed that a switched-on layer needs has stopped, and names it (D5 of docs/DATA-TRUST.md); one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | the last open criterion of MAP-050 is met: a stopped feed is visible without opening a card |
| Handover | the entry of WS-CLARITY |

### Q095

| Field | Value |
|---|---|
| Backlog | MAP-051 |
| Objective | Nobody mistakes a guess for a measurement, wherever it is told |
| Outcome | the six words and their signs in About and on the keys; each landmark says in a field whose form is drawn |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: what is left of steps 6 and 7 of docs/DATA-TRUST.md: the words and signs in About and on every key, and a field for the form of a landmark in place of a search through prose; not the test with visitors (D8); one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | every layer, key and card uses the one list of terms; a test holds it |
| Handover | the entry of WS-CLARITY |

### Q096

| Field | Value |
|---|---|
| Backlog | MAP-003 |
| Objective | Every line that is drawn can be asked what it is |
| Outcome | a press on such a line opens a card: what it is, how it is known, how old that is, who says so |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: highways, buses between towns, rail trails, cycling routes and watersheds open a card in the shared form when they are pressed; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | the picking order names overlays, and is tested; what still opens nothing is listed with the reason |
| Handover | the entry of WS-CLARITY |

### Q097

| Field | Value |
|---|---|
| Backlog | MAP-059 |
| Objective | A resident finds the place under its proper name and learns which municipality it is in |
| Outcome | `cities/kelowna/static/city/gazetteer.json` with a test, read by the page |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: steps 2 and 3 of docs/PLACES-AND-BOUNDARIES.md: the gazetteer as data with its test, and its words in the page; no borders drawn, no reserve; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | every area within MAP-059 has its official name or "none found", its kind and whose it is, with source and date |
| Handover | the entry of WS-CLARITY |

### Q098

| Field | Value |
|---|---|
| Backlog | MAP-034 |
| Objective | One sees at a glance how the towns are joined, and by what |
| Outcome | highways, buses and rail trails can be told apart where they share a road; a key says which is which and what is missing |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: step 4 of docs/TRANSPORT-NETWORK.md: lines side by side, whole for mapped and dashed for scheduled, a fixed order, and a key with the gaps in it; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | each mode can be read alone and together, by more than colour |
| Handover | the entry of WS-CLARITY |

### Q099

| Field | Value |
|---|---|
| Backlog | MAP-018 |
| Objective | A resident or visitor finds a public beach on the west shore |
| Outcome | cards with who looks after each beach, what an official page says of it with the date it was read, and what is not known |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: cards for the public beaches of West Kelowna (REG-04), in the form of Q038, from the official lists and pages; none on or beside a reserve; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | the criteria of MAP-018 are met for West Kelowna, or the gap is stated |
| Handover | the entry of WS-CLARITY |

### Q100

| Field | Value |
|---|---|
| Backlog | MAP-018 |
| Objective | The same at the north end of the valley |
| Outcome | cards as in Q099, and none for a beach that has one |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: cards for the public beaches of Vernon and Coldstream (REG-01) that have none, in the form of Q038, from the official lists and pages; none on or beside a reserve; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | the criteria of MAP-018 are met for Vernon and Coldstream, or the gap is stated |
| Handover | the entry of WS-CLARITY |

### Q101

| Field | Value |
|---|---|
| Backlog | MAP-014 |
| Objective | Nobody in Vernon is told a height above a lake 40 km away |
| Outcome | one function for the level of a lake on the page; a line on depth |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: steps 2 and 9 of docs/LAKES-ASSESSMENT.md as far as they need no map release: a height is told above the lake it belongs to, and the page says that depth and lake beds are estimated; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | no card compares a height with the wrong lake; depth is marked as estimated |
| Handover | the entry of WS-CLARITY |

### Q102

| Field | Value |
|---|---|
| Backlog | MAP-055 |
| Objective | An old figure is never read as a new one |
| Outcome | a figure over two hours old says so on the map and in the panel |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: numbers 3 and 7 of the page in docs/FEED-FAILURES.md, and its next steps 5 and 6: old figures on the map faded and with their age, one more try for a radar picture, an end for the model weather, the air rule, and the guide for adapters; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | the last open criterion of MAP-055 is met: no failure leaves an old figure without its age |
| Handover | the entry of WS-CLARITY |

### Q103

| Field | Value |
|---|---|
| Backlog | MAP-019 |
| Objective | A walker sees how steep a trail is before going |
| Outcome | a profile on the card of a trail, with the climb, marked as estimated |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLARITY. WS-TOOLS (its own ten items, on `claude/youthful-volta-ir1d8a`) also changes `web/src/ui/app.ts`, `web/src/main.ts`, `shared/city.ts` and `cities/kelowna/city.json`: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Result | on main and live since 30 December 2026 (pull request 91, `99e9d1a`), accepted by the user on 30 December 2026 |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the climb along each named trail and its profile, worked out from the ground of the map and marked as estimated; no rating of our own; one branch and one draft pull request for the ten; no merge, no map release, nothing added on reserve land; branch `claude/epic-gates-4vcdz5` |
| Accepted when | climb is marked as estimated, and compared with published figures where there are some |
| Handover | the entry of WS-CLARITY |

### Q104

| Field | Value |
|---|---|
| Backlog | MAP-040 |
| Objective | A resident presses a tree in their street and learns its kind |
| Outcome | an index in squares fetched at the first press, a card, and a place in the picking order |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: a card for the trees of the City of Kelowna's list: kind, trunk and the year of the record; none for a tree that is not on it; the user asked for ten at a time ("Go 10 by 10 and continue you build"), and, asked for street trees, places to stay and photographs as the first of the next ten, "Yes to all"; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-040 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main since 30 December 2026 (pull request 93, `8cbd9fe`; the press that finds a tree, pull request 107, `040d95e`), accepted by the user on 30 December 2026 |

### Q105

| Field | Value |
|---|---|
| Backlog | MAP-062 |
| Objective | A visitor sees where one can stay, by one rule for all |
| Outcome | a layer off at first, a card with its source and date, search by name and town, and the rule where visitors can read it |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: a layer of hotels, motels, resorts, inns and hostels by the rule of docs/EAT-AND-STAY-ASSESSMENT.md, off at first; no homes, no bed and breakfasts, none on or beside a reserve; the user asked for ten at a time ("Go 10 by 10 and continue you build"), and, asked for street trees, places to stay and photographs as the first of the next ten, "Yes to all"; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-062 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q106

| Field | Value |
|---|---|
| Backlog | MAP-060 |
| Objective | A place can be recognised from its card |
| Outcome | a photograph on the card where one was checked by eye, fetched only with its card |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the 21 openly licensed photographs that were looked at, kept with the map, each with maker, licence and year; the user asked for ten at a time ("Go 10 by 10 and continue you build"), and, asked for street trees, places to stay and photographs as the first of the next ten, "Yes to all"; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-060 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q107

| Field | Value |
|---|---|
| Backlog | MAP-024 |
| Objective | A visitor finds where a farm sells |
| Outcome | marks with a card that says what the licence says, and what is not known |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: marks for the farms that sell to the public by the City's licences, none under a person's name, none on a reserve; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-024 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q108

| Field | Value |
|---|---|
| Backlog | MAP-024 |
| Objective | People know when to come for cherries or apples |
| Outcome | one line on the cards of farm gates and markets that sell fruit |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the usual blossom and harvest of six fruits from the Province's table, as "usually", never "now"; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-024 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q109

| Field | Value |
|---|---|
| Backlog | MAP-024 |
| Objective | People see which land is kept for farming |
| Outcome | an overlay started by hand, with a card that says what it is and what it is not. **Built without the card:** the words stand in the Layers panel, and a press on the line opens nothing |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the edge of the reserve for farmland as an overlay, off at first, without the parts on First Nations reserves; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-024 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q110

| Field | Value |
|---|---|
| Backlog | MAP-045 |
| Objective | People see the shape of the valley along a line they draw |
| Outcome | a profile in the measuring tool, with one point shown on both the profile and the map |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: a profile along a line that is measured, with the lakes and how much it is stretched; the bed of a lake stays blank; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-045 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q111

| Field | Value |
|---|---|
| Backlog | MAP-024, MAP-042 |
| Objective | Spring in the valley looks like spring |
| Outcome | blossom by the day of the year, said to be representative |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the orchard trees of the map bloom together in spring, before their leaves; no map release; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-024, MAP-042 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q112

| Field | Value |
|---|---|
| Backlog | MAP-030 |
| Objective | People can read the long record for themselves |
| Outcome | a chart by year in the panel Conditions, fetched when opened |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: step 3 of docs/CLIMATE-ASSESSMENT.md: the homogenised yearly temperatures of the four towns, with what "homogenised" means; no forecast; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-030 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q113

| Field | Value |
|---|---|
| Backlog | MAP-052 |
| Objective | People see where the map knows much and where little |
| Outcome | a few words for an area, each low answer with its reason |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-TOOLS. WS-CLARITY (its own ten, on `claude/epic-gates-4vcdz5`) also changes shared files of the page: whoever is second keeps both |
| Before starting | fetch; look at that branch |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: steps 1 to 4 of docs/COVERAGE-CONFIDENCE-ASSESSMENT.md: the rule as a script and its words where a neighbourhood is opened; no hatching, nothing about reserves; the user asked for ten at a time ("Go 10 by 10 and continue you build"), which of the others was left to the agent; no merge, no map release; branch `claude/youthful-volta-ir1d8a` |
| Accepted when | the criteria of MAP-052 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-TOOLS |
| Result | on main and live since 30 December 2026 (pull request 93, `8cbd9fe`), accepted by the user on 30 December 2026 |

### Q114

| Field | Value |
|---|---|
| Backlog | MAP-020 |
| Objective | People can see Kelowna's cycling network as one, and what each stretch of it is |
| Outcome | four layers by kind, each line with its street where the City names one, told apart by width and dashes as well as colour, with the rail trails, a key and one press |
| Priority | P1 |
| Depends on | Q042, on main |
| Workstreams | WS-CYCLING. WS-PRESSES and WS-TRAFFIC change other lines of `app.ts` and `main.ts`: whoever is second keeps both |
| Before starting | fetch; look at those branches |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open |
| Authorisation | authorised by the user, 30 December 2026: "Map and add the extensive bike network to Kelowna": the network that is there made whole, with the street of each line, unpaved paths apart, the rail trails joined on, a key and one press to show it; Kelowna only; no merge, no map release; branch `claude/practical-davinci-pmyr4x` |
| Accepted when | the criteria of MAP-020 are met for Kelowna: kinds told apart without colour alone; every line has a kind; the network can be followed to where the rail trails leave the city; the rail trails appear once |
| Handover | the entry of WS-CYCLING |
| Result | on main since 30 December 2026 (pull request 109, `75d82b7`), accepted by the user on 30 December 2026 |

### Q115

| Field | Value |
|---|---|
| Backlog | MAP-020 |
| Objective | People see where one can ride in Vernon, and on what |
| Outcome | the layers, cards and key that Kelowna has (Q042, Q114), with Vernon in them |
| Priority | P1 |
| Depends on | Q114, for the form |
| Workstreams | WS-AUDIT |
| Before starting | done for the paths: [CYCLING-SOURCES.md](CYCLING-SOURCES.md) |
| Mode | implementation |
| State | in_progress |
| Readiness | the paths: tested. The lanes on streets: not ready, until the user has seen whether the catalogue has them and has accepted its terms |
| Authorisation | authorised by the user, 30 December 2026: "Yes to all", to Penticton's lanes and Vernon's paths as the next build: the paths only, from Statistics Canada, without the rail trail; no map release; branch `claude/dazzling-lovelace-maw112` |
| Accepted when | the criteria of MAP-020 are met for Vernon ([North Okanagan](regions/north-okanagan.md)); the lanes and paths join the Okanagan Rail Trail at its north end |
| Handover | the entry of WS-AUDIT. The paths are built; the lanes and shoulders on streets are not. The nearest path ends some 570 m from the north end of the rail trail |

### Q116

| Field | Value |
|---|---|
| Backlog | MAP-020 |
| Objective | People see where one can ride in Penticton, and on what |
| Outcome | the layers, cards and key that Kelowna has (Q042, Q114), with Penticton in them |
| Priority | P1 |
| Depends on | Q114, for the form |
| Workstreams | WS-AUDIT |
| Before starting | done: [CYCLING-SOURCES.md](CYCLING-SOURCES.md) |
| Mode | implementation |
| State | merged |
| Result | on main since 31 December 2026 (UTC), by pull request 118, `9bfe03e`. Merged is not accepted |
| Readiness | the source is tested, and its terms read: [CYCLING-SOURCES.md](CYCLING-SOURCES.md#penticton) |
| Authorisation | authorised by the user, 30 December 2026: "Yes to all", to Penticton's lanes and Vernon's paths as the next build; only what the City calls existing; no map release; branch `claude/dazzling-lovelace-maw112` |
| Accepted when | the criteria of MAP-020 are met for Penticton ([Penticton and South Okanagan](regions/penticton.md)); the lake-to-lake route can be followed from Okanagan Lake to Skaha Lake, and the Kettle Valley Rail Trail joins on |
| Handover | the entry of WS-AUDIT. Not met yet: the lanes apart from traffic have three gaps in the City's own list: 103 m between the laneway and Duncan Avenue West, 66 m between Kinney Avenue and South Main Street, 29 m on South Main Street. So the way from lake to lake is not drawn whole; and the City's list has no paths, so the Kettle Valley Rail Trail does not join on to the lanes |

### Q117

| Field | Value |
|---|---|
| Backlog | MAP-020 |
| Objective | People see where one can ride in West Kelowna, and on what |
| Outcome | the layers, cards and key that Kelowna has (Q042, Q114), with West Kelowna in them |
| Priority | P1 |
| Depends on | Q114, for the form |
| Workstreams | none yet |
| Before starting | open the sources and read their terms: the City of West Kelowna's open data (`gis.westkelownacity.ca`) and its Pedestrian and Bicycle Plan. OpenStreetMap has 9.2 km of cycleway there. These are leads from a web search on 30 December 2026: none was opened, as their hosts were out of reach of that session |
| Mode | implementation |
| State | proposed |
| Readiness | not ready: no source has been tested. If only OpenStreetMap can be used, the layer says "separate paths only", or it will look as if there were no lanes |
| Authorisation | none. Put in the backlog by the user, 30 December 2026: "Add to the backlog that this needs to be done for Vernon, Penticton and West Kelowna too" |
| Accepted when | the criteria of MAP-020 are met for West Kelowna ([Westside](regions/westside.md)); the way over the William R. Bennett Bridge to Kelowna is shown, or said to be missing: Kelowna's list does not have it. Nothing is added on the Tsinstikeptum reserves without the user's word |
| Handover | none yet |

### Q118

| Field | Value |
|---|---|
| Backlog | MAP-014 |
| Objective | Penticton's southern shore is right |
| Outcome | Skaha Lake at the level the laser survey found, its shore on the ground beside it, and the river falling to it |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-SKAHA. WS-BEACHES is paused and its work is on main |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: step 6 of docs/LAKES-ASSESSMENT.md: level, shore, beach, docks and a channel that falls, with one map release, shared with Q119; the user merges; branch `claude/fervent-newton-q6tuib` |
| Accepted when | the criteria of MAP-014 that this scope touches are met, or the gap is stated |
| Handover | the entry of WS-SKAHA |
| Result | on main and live since 30 December 2026 (pull request 114, `0e7908a`, map `bf6e420a76`), accepted by the user on 30 December 2026 |

### Q119

| Field | Value |
|---|---|
| Backlog | MAP-024 |
| Objective | An orchard looks like an orchard |
| Outcome | the likely orchards drawn with trees in place of vines; the others as they are. Counted again when it was built, by the assessment's own rule: 215 fields, not 237 |
| Priority | P2 |
| Depends on | Q118, for the release |
| Workstreams | WS-SKAHA |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: step 6 of docs/FARMLAND-ASSESSMENT.md, for the 237 fields the survey found tall plants on, in the map release of Q118; the user merges; branch `claude/fervent-newton-q6tuib` |
| Accepted when | the 215 are drawn as orchards, the other fields are unchanged, and the page says that this is estimated |
| Handover | the entry of WS-SKAHA |
| Result | on main and live since 30 December 2026 (pull request 114, `0e7908a`, map `bf6e420a76`), accepted by the user on 30 December 2026 |

### Q120

| Field | Value |
|---|---|
| Backlog | MAP-001, MAP-002, MAP-003, MAP-050, MAP-051 |
| Objective | The backlog says what is so |
| Outcome | for each of the five, its criteria with the evidence, and what is left |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | WS-CLOSEOUT |
| Before starting | fetch; look at the open branches |
| Mode | assessment |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: check each criterion against main, put outdated notes right, name what is left; no item set complete without their word; branch `claude/closeout-feeds` |
| Accepted when | every criterion of the five is shown as met with its evidence, or named as open |
| Handover | the entry of WS-CLOSEOUT |
| Result | on main since 30 December 2026 (pull request 112, `a4e3e94`), accepted by the user on 30 December 2026 |

### Q121

| Field | Value |
|---|---|
| Backlog | MAP-017, MAP-018, MAP-022 |
| Objective | People find the parks, beaches and communities of 28 km of shore |
| Outcome | a card with its source for each public place, the short cards of Bear Creek and Fintry filled out, and saved views |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-WESTSHORE |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: OPP-404: cards and saved views from Bear Creek to Killiney Beach, from official pages; no map release; nothing on or beside a reserve; the user merges; branch `claude/west-shore` |
| Accepted when | each public place found has one card with its source, or the gap is stated; no place has two cards |
| Handover | the entry of WS-WESTSHORE |
| Result | on main since 30 December 2026 (pull request 111, `77d857f`), accepted by the user on 30 December 2026 |

### Q122

| Field | Value |
|---|---|
| Backlog | MAP-055 |
| Objective | A feed that fails is seen, and a broken bake is caught |
| Outcome | Boston's feeds tried with the same bad answers as Kelowna's, faults put right with a test each, and the bake's tests run on every pull request |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-CLOSEOUT |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | complete |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: step 7 of docs/FEED-FAILURES.md (Boston's feeds), the list of distant earthquakes, and the bake's own tests on GitHub; the user merges by hand; branch `claude/closeout-feeds` |
| Accepted when | each of Boston's feeds is in the table with a test, and the bake's tests run in `check.yml` |
| Handover | the entry of WS-CLOSEOUT |
| Result | on main since 30 December 2026 (pull request 112, `a4e3e94`), accepted by the user on 30 December 2026 |

### Q123

| Field | Value |
|---|---|
| Backlog | MAP-047 |
| Objective | A visitor is shown round by the official routes |
| Outcome | three tours: a first look at the Okanagan, wine country route by route, and the ale trail by area |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-WELCOME |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | review |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: three tours in `tours.json`, from the official guides and in our own words, each fact with a source, no line between stops; gaps in the makers listed, not added; PD-09 and PD-13 kept to; a draft pull request until the user has approved the text; no merge, no map release, nobody contacted, no sponsors; branch `claude/intelligent-heisenberg-dmeyx9` |
| Accepted when | every fact has a source on file; the user has read and approved the text; each stop was looked at by day and after dark on two sizes |
| Handover | the entry of WS-WELCOME |
| Result | none yet |

### Q124

| Field | Value |
|---|---|
| Backlog | MAP-009 |
| Objective | Someone new finds a beginning that suits them |
| Outcome | a card of choices, once, with the light of day on offer after dark, labelled as a preview |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | WS-WELCOME |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | review |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: after “I agree”, the choices “I’m visiting”, “I live here” and “Look around by myself”, and after dark “See it by day”; the notice unchanged; tours chosen by id in the city’s settings, no Okanagan names in shared code, other cities as they are; a draft pull request; no merge; branch `claude/intelligent-heisenberg-dmeyx9` |
| Accepted when | it can be skipped at once and does not return, never covers a shared link, works by keyboard and screen reader, and other cities are unchanged |
| Handover | the entry of WS-WELCOME |
| Result | none yet |

### Q125

| Field | Value |
|---|---|
| Backlog | MAP-060 |
| Objective | More places show what they really look like |
| Outcome | those of the fourteen that pass, on their cards in the format of the first twenty |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-WELCOME |
| Before starting | fetch; look at the open branches |
| Mode | implementation |
| State | blocked |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: numbers 22 to 35 of docs/PHOTOGRAPHS-ASSESSMENT.md, each looked at, with its licence, maker and year read again; none with people who can be recognised, of the wrong place or without a card; no way round a refusal by Wikimedia; the user sees all of them first; a draft pull request; no merge; branch `claude/intelligent-heisenberg-dmeyx9` |
| Accepted when | each was looked at and shows its place, with maker, licence, year and page; the user has approved them |
| Handover | the entry of WS-WELCOME |
| Result | none yet |

### Q126

| Field | Value |
|---|---|
| Backlog | MAP-053 |
| Objective | The site is not stopped for want of traffic |
| Outcome | [HOST-TRAFFIC.md](HOST-TRAFFIC.md) |
| Priority | P0 |
| Depends on | nothing. PD-10 is answered in part |
| Workstreams | WS-AUDIT |
| Before starting | fetch |
| Mode | assessment |
| State | complete |
| Result | on main since 30 December 2026 (pull request 117), accepted by the user that day: [the report](HOST-TRAFFIC.md). Agents test on their own copy from now on; the line for the working rules comes with Q128. Fetching the heights in blocks is not authorised by this |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: what a visit and an hour of use cost, and what may be cached or left out, against the host's 5 GB; a document only; branch `claude/dazzling-lovelace-maw112` |
| Accepted when | the weight of a visit is measured, the host's own figures stand beside it, and each way to save has its cost |
| Handover | the entry of WS-AUDIT |

### Q127

| Field | Value |
|---|---|
| Backlog | MAP-051 |
| Objective | Whether somebody new can tell what is measured from what is not |
| Outcome | [VISITOR-TEST.md](VISITOR-TEST.md): what to say, ten things to find, a form, and what to do with the answers |
| Priority | P1 |
| Depends on | nothing. D8 is settled by holding it |
| Workstreams | WS-AUDIT |
| Before starting | read step 8 of [DATA-TRUST.md](DATA-TRUST.md#the-steps) |
| Mode | assessment |
| State | review |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: prepare the test of measured or guessed; the user holds it; a document only; branch `claude/dazzling-lovelace-maw112` |
| Accepted when | the five forms are in, without names, and the result is written down |
| Handover | the entry of WS-AUDIT |

### Q128

| Field | Value |
|---|---|
| Backlog | MAP-054 |
| Objective | A map that does not open is caught before it is merged |
| Outcome | a check on each pull request that touches the page or the map; the kept speed run made anew |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-AUDIT. `.github/` has no owner in the register; the user merges changes to it by hand |
| Before starting | done |
| Mode | implementation |
| State | review |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: a check that installs the released map, opens one view and runs the tests that are skipped without a map, and ten fresh speed views kept; the user merges by hand; no map release; branch `claude/dazzling-lovelace-maw112` |
| Accepted when | a broken map makes the check fail, shown once; the time it adds is written down |
| Handover | the entry of WS-AUDIT, and [PERFORMANCE.md](PERFORMANCE.md#does-the-map-open) |

### Q129

| Field | Value |
|---|---|
| Backlog | MAP-001, MAP-008, MAP-056 |
| Objective | Visitors do not meet these first |
| Outcome | the three put right, each with a test |
| Priority | P1 |
| Depends on | nothing hard |
| Workstreams | none yet. WS-WELCOME changes the same files |
| Before starting | fetch; look at `claude/intelligent-heisenberg-dmeyx9`: its first visit may have settled the offer already |
| Mode | implementation |
| State | authorised |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the offer of a tour no longer covers the bicycle key; the search finds "bike lanes" and watersheds; a test for the keyboard in panels; no map release |
| Accepted when | before and after on a phone and a computer; the tests fail on the code before |
| Handover | to come, with its workstream |

### Q130

| Field | Value |
|---|---|
| Backlog | MAP-020 |
| Objective | Q115 to Q117 can be judged |
| Outcome | [CYCLING-SOURCES.md](CYCLING-SOURCES.md) |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | WS-AUDIT |
| Before starting | fetch |
| Mode | assessment |
| State | complete |
| Result | on main since 30 December 2026 (pull request 117), accepted by the user that day: [the report](CYCLING-SOURCES.md). What it recommends for Penticton and for Vernon's paths is being built (Q116, Q115); Vernon's lanes and West Kelowna are not authorised by this |
| Readiness | no hard dependency is open that this scope needs |
| Authorisation | authorised by the user, 30 December 2026: the sources for Q115 to Q117, all three at once: terms read, lines counted by kind; a document only; branch `claude/dazzling-lovelace-maw112` |
| Accepted when | for each town: a source with its terms and counts, or that none was found |
| Handover | the entry of WS-AUDIT |

### Q131

| Field | Value |
|---|---|
| Backlog | MAP-058 |
| Objective | The new cards of the west shore stand on true ground |
| Outcome | Fintry, Ewings Landing and Wilson Landing on the laser survey ([OPP-001](GEOGRAPHIC-OPPORTUNITIES.md#opp-001--surveyed-ground-beyond-kelowna)) |
| Priority | P1 |
| Depends on | a map release and its owner |
| Workstreams | none yet. SI-04, SI-06 |
| Before starting | fetch; read the register for the map-release role |
| Mode | assessment |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only |
| Accepted when | the error of the ground before and after; pictures of the shore |
| Handover | to come, with its workstream |

### Q132

| Field | Value |
|---|---|
| Backlog | MAP-011 |
| Objective | Penticton's buildings are as high as they are |
| Outcome | a trial, tested first on Kelowna's own survey ([OPP-005](GEOGRAPHIC-OPPORTUNITIES.md#opp-005--building-heights-outside-kelowna-from-the-laser-survey)) |
| Priority | P1 |
| Depends on | nothing for the trial; a map release to be shown |
| Workstreams | none yet. SI-06 |
| Before starting | fetch |
| Mode | assessment |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only |
| Accepted when | the error in metres against Kelowna's survey, and what share of buildings it covers |
| Handover | to come, with its workstream |

### Q133

| Field | Value |
|---|---|
| Backlog | MAP-040 |
| Objective | Penticton's streets have their real trees |
| Outcome | the City's list of 9,682 trees, counted on 31 December 2026, under the Open Government Licence - City of Penticton ([OPP-012](GEOGRAPHIC-OPPORTUNITIES.md#opp-012--street-trees-and-lights-outside-kelowna)) |
| Priority | P2 |
| Depends on | a map release |
| Workstreams | WS-BRIDGE |
| Before starting | fetch; its fields and dates have not been looked at |
| Mode | implementation |
| State | complete |
| Readiness | its list is read and its licence settled |
| Authorisation | authorised by the user, 1 January 2027: asked which map work should go out with the bridge, "Add 133 and 136 please"; no merge; branch `claude/eager-hopper-jhrsg9` |
| Accepted when | the count by area, before and after; no tree twice |
| Handover | the entry of WS-BRIDGE |
| Result | on main since 2 January 2027 (pull request 125, `d97efee`), which the user merged; live the same day with the map `b09792fd81` (pull request 126, `302f6d2`), accepted by the user on 2 January 2027. About 8,200 of the 8,785 trees that stand on the list. Mapped trees in and round the town, on the map before and on a trial bake: 832 before, 8,424 after, none within a metre of another. By area: Penticton 437 to 2,397, Redlands 11 to 1,356, South Penticton 0 to 1,221, Wiltse 6 to 629, Poplar Grove 0 to 484, Uplands 6 to 393, the airport 0 to 248, West Bench 56 to 215. A press on one does not tell its kind: that is not built |

### Q134

| Field | Value |
|---|---|
| Backlog | MAP-022 |
| Objective | Somebody who looks for a known place finds it |
| Outcome | a list for the user to agree, then names on the map ([OPP-016](GEOGRAPHIC-OPPORTUNITIES.md#opp-016--names-for-the-places-people-look-for)) |
| Priority | P1 |
| Depends on | nothing hard. No histories (PD-09) |
| Workstreams | none yet. SI-08 |
| Before starting | fetch |
| Mode | implementation |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only |
| Accepted when | closed and doubled places left out; each name with its source and date |
| Handover | to come, with its workstream |

### Q135

| Field | Value |
|---|---|
| Backlog | MAP-065 |
| Objective | Somebody who knows downtown Kelowna knows it on the map |
| Outcome | a palette and the first ten buildings, judged, with pictures |
| Priority | P1 |
| Depends on | nothing for the assessment; a map release to be shown |
| Workstreams | none yet. SI-05, SI-06, SI-10 |
| Before starting | fetch; read MAP-065 |
| Mode | assessment |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. Proposed by WS-AUDIT, 30 December 2026: one of ten tasks put to the user, who said yes to the first five only |
| Accepted when | each building judged beside a licensed photograph, and the list agreed by the user |
| Handover | to come, with its workstream |

### Q136

| Field | Value |
|---|---|
| Backlog | MAP-018 |
| Objective | The shore is right where people swim |
| Outcome | whether three faults reported on 24 December are still there: a strip of water without shallows, trees in the lake, an olive lawn at Gyro; and which docks and launches are missing |
| Priority | P2 |
| Depends on | nothing to look; a map release to mend |
| Workstreams | WS-BRIDGE |
| Before starting | look at the released map first: later releases changed the shore |
| Mode | implementation |
| State | complete |
| Readiness | each fault looked at on the released map |
| Authorisation | authorised by the user, 1 January 2027: asked which map work should go out with the bridge, "Add 133 and 136 please"; no merge; branch `claude/eager-hopper-jhrsg9` |
| Accepted when | each fault shown as gone or as still there, with a picture |
| Handover | the entry of WS-BRIDGE |
| Result | on main since 2 January 2027 (pull request 125, `d97efee`), which the user merged; live the same day with the map `b09792fd81` (pull request 126, `302f6d2`), accepted by the user on 2 January 2027. Two faults are gone; trees in the lake were still there and are mended: [the shore check](SHORE-CHECK.md), which also lists the docks and launches that are missing. Cards for three launches in Kelowna are not built: they wait for a yes |

### Q137

| Field | Value |
|---|---|
| Backlog | MAP-019, MAP-021 |
| Objective | What was built is also seen to be right |
| Outcome | trails, marks, cards and search looked at in winter, at night and on a phone, and the tests that the page's part lacks. Also: Midtown's three landmark models, which their session never saw on the map; and Mission Creek, where the ground hid parts of the infields and some paths |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | none yet |
| Before starting | fetch; the level of Skaha Lake is done (Q118) |
| Mode | assessment |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. What was left of WS-COURTS, WS-MIDTOWN and WS-MISSION when the user closed them, 30 December 2026 |
| Accepted when | a list of faults with pictures, each mended or named |
| Handover | to come, with its workstream |

### Q138

| Field | Value |
|---|---|
| Backlog | MAP-012 |
| Objective | Nobody merges the half-finished change by mistake, and what it was for is known |
| Outcome | whether the finer ground of `height()` and `drape()` is still wanted after the later work on hill roads, or is dropped; and whether Kettle Valley gets real roof shapes, which waited for WS-PANDOSY's `forms.py` |
| Priority | P3 |
| Depends on | nothing |
| Workstreams | none yet. The change is on `claude/dreamy-gates-wgleo5` only and cuts the ground through streets |
| Before starting | read the entry of WS-KETTLE |
| Mode | assessment |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. What was left of WS-KETTLE when the user closed it, 30 December 2026 |
| Accepted when | a yes or no with the reason, from a look at Kettle Valley on the released map |
| Handover | to come, with its workstream |

### Q139

| Field | Value |
|---|---|
| Backlog | MAP-035 |
| Objective | Bus stops do not show a timetable that has ended |
| Outcome | the stops and departures from BC Transit's new files, with `stops.py --fresh`; Kelowna's timetable ends on 24 April 2027 |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | none yet |
| Before starting | see that BC Transit has published the next timetable; read [BUS-SERVICE.md](BUS-SERVICE.md) |
| Mode | implementation |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. Agreed by the user as a date to keep, 30 December 2026 (R-8 of the audit); the work itself is not begun |
| Accepted when | the date on the page is that of the new timetable, and the checks of BUS-SERVICE.md pass again |
| Handover | to come, with its workstream |

### Q140

| Field | Value |
|---|---|
| Backlog | MAP-050 |
| Objective | A feed is called late when it is, and not before |
| Outcome | each source's limit held against how often it really came in a month |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | none yet |
| Before starting | read [DATA-TRUST.md](DATA-TRUST.md) |
| Mode | assessment |
| State | proposed |
| Readiness | not assessed |
| Authorisation | none. Agreed by the user as a date to keep, 30 December 2026 (R-8 of the audit); the work itself is not begun |
| Accepted when | each limit is kept or changed, with the reason |
| Handover | to come, with its workstream |

### Q141

| Field | Value |
|---|---|
| Backlog | MAP-025 |
| Objective | A winery or brewery that the valley's own guides name is on the map |
| Outcome | the five have a mark, a card, and are found by search |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | [WS-MAKERS](workstreams/WS-MAKERS.md) |
| Before starting | read [ADDING-A-LAYER.md](ADDING-A-LAYER.md), and the gaps WS-WELCOME found on 30 December 2026 |
| Mode | implementation |
| State | review |
| Readiness | ready |
| Authorisation | authorised by the user, 30 December 2026: "add the five missing places in a follow-up": Ailm Estate, Vows & Vines Vineyard, The Hatching Post, Yellow Dog Brewing and Barley Mill Brew Pub, which the official guides list and the map lacked; no merge, no map release; branch `claude/five-makers` |
| Accepted when | the five stand at their addresses, each with a source; nothing else in the file has changed; none lies on a reserve |
| Handover | [WS-MAKERS](workstreams/WS-MAKERS.md) |

### Q142

| Field | Value |
|---|---|
| Backlog | MAP-053 |
| Objective | The page opens with only the program that a first visit needs |
| Outcome | program, styles and letters of a first visit under 450 kB, and a test that keeps them there |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | [WS-LIGHT](workstreams/WS-LIGHT.md) |
| Before starting | read [PERFORMANCE.md](PERFORMANCE.md#limits) |
| Mode | implementation |
| State | review |
| Readiness | ready |
| Authorisation | authorised by the user, 31 December 2026: "yes, start the task to trim the page size": the page's own program, styles and letters from 487 kB back under the agreed 450 kB; nothing a visitor sees or can do is lost; the limit stays; no merge, no map release; branch `claude/lighter-page` |
| Accepted when | the same count as before gives less than 450 kB; what comes later comes when it is asked for, and says so if it cannot; Boston, Seattle and Toronto are not heavier |
| Handover | [WS-LIGHT](workstreams/WS-LIGHT.md) |

### Q143

| Field | Value |
|---|---|
| Backlog | MAP-001 |
| Objective | A visitor with a phone can close any card at the first touch |
| Outcome | no button of the map lies over a card on a phone |
| Priority | P1 |
| Depends on | nothing |
| Workstreams | [WS-CLOSE](workstreams/WS-CLOSE.md) |
| Before starting | Q129 is WS-AUDIT's and changes `web/src/ui/app.ts`: stay out of that file |
| Mode | implementation |
| State | review |
| Readiness | ready |
| Authorisation | authorised by the user, 31 December 2026: asked "Do you want me to fix the covered close button now, in its own pull request?", they answered "open the pull request once the review is done": the button that closes a card is not covered on a phone; apart from the rest of Q129; no merge, no map release; branch `claude/close-button` |
| Accepted when | tried before and after at the sizes of several phones, upright and on their side: what is touched at the closing button is the closing button |
| Handover | [WS-CLOSE](workstreams/WS-CLOSE.md) |

### Q144

| Field | Value |
|---|---|
| Backlog | MAP-022, MAP-025, MAP-047 |
| Objective | A visitor in January finds what the valley offers then, each thing at a place on the map |
| Outcome | cards for two Nordic ski centres, the Kelowna Community Theatre and the Kelowna Visitor Centre; a tour of the valley in January |
| Priority | P2 |
| Depends on | nothing |
| Workstreams | [WS-WINTER](workstreams/WS-WINTER.md) |
| Before starting | `tours.json` and its tests came with WS-WELCOME, which is on main: keep to the rules in `visitors.test.ts` |
| Mode | implementation |
| State | review |
| Readiness | ready |
| Authorisation | authorised by the user, 1 January 2027: asked "Should I go ahead and build the four place cards and the January list?", they answered "Yes": cards for Kelowna Nordic, Sovereign Lake Nordic Centre, Kelowna Community Theatre and Kelowna Visitor Centre, and a tour of the valley in January; no dated events, saunas or restaurants; no merge, no map release; branch `claude/bold-turing-e3ksdi` |
| Accepted when | each card names a source that somebody opened and stands at its place; every stop of the tour leads to a place with a card or to marks that are on the map; no date, price, opening hour or favourite; looked at on a computer's and a phone's size; the tests and the build pass |
| Handover | [WS-WINTER](workstreams/WS-WINTER.md) |

## Conflicts found, for the user to settle

First written on 25 December 2026, 03:10 to 04:00 UTC, and looked at again at 06:15 UTC. Other sessions are pushing meanwhile, so look again before relying on it.

| | Conflict | Where it stands | What is needed |
|---|---|---|---|
| C1 | Two lists of ground numbers | **settled**: the release fixed them, and `SHARED-NUMBERS.md` says the same | nothing |
| C2 | The register was behind | **mostly settled**: its shared part is kept up to date on main. The entries of the first eight workstreams still say what they said on 24 December | each renews its own entry when it next works |
| C3 | Work that was not registered | **settled**: the Rail Trail is WS-RAILTRAIL and `claude/next-release` is WS-RELEASE, each on its own branch until merged. `claude/rutland` is joined in the second | nothing |
| C4 | **Work outside main**: Beaches, Gyro and Rutland on `claude/next-release`; the Rail Trail; WS-NORTHEND's surveyed ground | **settled**, looked up on 30 December 2026: all of it is on main | nothing |
| C5 | The rules, the skill and this backlog were on three branches | **settled**: all on main (pull requests 1, 4 and 5) | nothing |
| C6 | GitHub Issues were off | **settled** on 25 December 2026: the user turned them on. The links that led to the original project are put right | nothing |

## Overlap with existing work

On main since 25 December 2026: golf, courts, the North End, Mission, Midtown and Kettle Valley; Pandosy Village since the day before. Their results are what the backlog builds on.

| Existing work | Branch | Backlog items it meets | What is new in the backlog |
|---|---|---|---|
| WS-GOLF: golf courses, the shared card | `claude/youthful-meitner-pq0brv` | MAP-001, MAP-002, MAP-003, MAP-044, MAP-051 | the same structure for everything that is not a place. **No item for golf courses**: it would be a duplicate |
| WS-COURTS: courts, trails, docks, makers of drink, places to go | `claude/confident-darwin-qfntw6` | MAP-001, MAP-014, MAP-018 to MAP-025 | regional completeness, finding and comparing, official sources |
| WS-PANDOSY: Pandosy Village, Gyro | `claude/modest-ptolemy-5amail` | MAP-011, MAP-013, MAP-017 | later neighbourhoods only |
| WS-NORTHEND: North End, Knox Mountain, finer ground | `claude/magical-brahmagupta-rc30dv`, all on main | MAP-011, MAP-012, MAP-015, MAP-019, MAP-040 | reading terrain as information, the rest of the valley's forest |
| WS-MISSION: Mission Creek, the recreation and regional parks | `claude/awesome-curie-qynmlx` | MAP-011, MAP-015, MAP-017, MAP-028 | protected areas and watersheds as a whole |
| WS-MIDTOWN: Midtown, Highway 97. The same session made `next-release` | `claude/sweet-feynman-xvfl5h` | MAP-011, MAP-034, MAP-036, MAP-039 | information about roads, not their drawing |
| WS-BEACHES: beaches, washrooms, launches | `claude/practical-allen-jpphmr` | MAP-011, MAP-014, MAP-018, MAP-029 | beaches outside Kelowna, comparing, water quality |
| WS-KETTLE: Kettle Valley, surveyed ground | `claude/dreamy-gates-wgleo5` | MAP-011, MAP-012, MAP-040 | later neighbourhoods only |
| Rutland, joined by WS-RELEASE | `claude/rutland`, `claude/next-release` | MAP-011, MAP-020 | later neighbourhoods only |
| WS-RAILTRAIL: the trail's line, a tour of nine stops, labels and cards | `claude/nice-newton-yh9198` | MAP-009, MAP-019, MAP-020, MAP-044, MAP-047 | the network around it and other stories, never the trail itself |
| WS-COVERAGE: the coverage audit, Q001 | `claude/coverage-audit`, on main. Complete: the user accepted its report on 25 December 2026 | MAP-010 | nothing: it *is* the item. Its grades are summed up by [region](GEOGRAPHIC-PROGRAMME.md#the-eight-regions) |
| WS-GEOGRAPHY: the regions, the register of opportunities | `claude/geographic-programme` | all, by place | planning only. It builds nothing |
| WS-GOVERNANCE: register, protocol, hooks | `chore/worktree-governance` | none | this queue relies on it and changes none of it |

The register stays the authority on who is doing what. If this table and the register differ, the register is right.

## GitHub Issues

**The model**: a GitHub issue is the source of truth for one task that can be carried out. The backlog keeps the meaning, the queue the order and readiness, the register who is doing it.

**Now**: Issues are on since 25 December 2026, and six are made: [#9](https://github.com/stmorris13-YLW/living-okanagan/issues/9) for Q001, [#10](https://github.com/stmorris13-YLW/living-okanagan/issues/10), [#11](https://github.com/stmorris13-YLW/living-okanagan/issues/11) and [#12](https://github.com/stmorris13-YLW/living-okanagan/issues/12) for Q002, [#13](https://github.com/stmorris13-YLW/living-okanagan/issues/13) for Q003, and [#14](https://github.com/stmorris13-YLW/living-okanagan/issues/14) for Q008, whose report covers nine items. Q004 to Q007 have none yet. An issue is
made when its item is about to be authorised, not all at once.

- Title: `MAP-010: Regional geographic coverage audit`. One issue for each MAP item; a queue item with several gets one for each that is worked on. Q008 is the exception.
- Body: a link to the backlog item, the scope agreed, its hard dependencies as links, the acceptance criteria as a list to tick, the workstreams to coordinate with. Where an assessment comes first, its criteria and those of the building stand apart, and the second needs its own yes. Every issue says that it authorises nothing. Labels: `enhancement` and the epic, such as `E02`.
- Look for a duplicate first. Put the issue's number in the item's section here.
- From then on state is changed in the issue first, and this file follows.
- An issue, its label or its assignee authorises nothing.
- Name this repository in every command: `gh` in a fork may turn to the original project, where our tasks do not belong.

## Keeping this file

- `npm run governance` holds this file against the workstreams, the branches and the issues, and says where they differ.
- Each session edits only the row and section of its own item.
- A new row takes the next number after looking at main and the open branches. Numbers are not reused.
- How work is done, rather than the map, has no backlog item: such a row says "none" under Backlog, and is there when the user asks for one.
- Finished, rejected and superseded rows stay, with their date.
- The number after Q017 was left out: no item ever had it on main, and it is not used again.
- On 30 December 2026 the user confirmed the acceptance of Q050 to Q082 and Q084 to Q093 as one list, as well as of Q104 and Q114.
- A state from `authorised` on needs the record of the yes; the test fails without it.
