# Cycling networks of Vernon, Penticton and West Kelowna: the sources

Q130 in the [work queue](WORK-QUEUE.md), for MAP-020 and the proposed Q115, Q116 and Q117. An assessment. Read on 31 December 2026 (UTC). **Accepted by the user on 30 December 2026** (Kelowna time); since then Penticton's lanes and Vernon's paths have been built by [WS-AUDIT](workstreams/WS-AUDIT.md).

**In short.** Penticton's list can be used now. Vernon's paths can be used now, from Statistics Canada; its lanes once the City says that its open terms cover them. For West Kelowna no list of cycling lanes was found, not even there.

| Town | Source | Lines | Terms | Can it be used? |
|---|---|---|---|---|
| Penticton | City of Penticton, [Street Bike Lane](https://www.arcgis.com/home/item.html?id=a083f8d8cb004932abab4406b28994bd) ("Schedule F Bicycle Networks") | 92, of them **35 existing** | [Open Government Licence - City of Penticton](https://www.penticton.ca/sites/default/files/docs/our-community/maps-gis/2020-07-02-PDF-Open%20Data%20Government%20Licence.pdf), read in full | **yes** |
| Vernon | City of Vernon, [Bike Routes](https://www.arcgis.com/home/item.html?id=90e4507777bb4afc93c174ec5164de1e), changed in April 2025 | 364 | none written on it | **ask first** |
| Vernon | the same list, [archive copy](https://www.arcgis.com/home/item.html?id=c8a3d5943dd74aa0bef706ca9a9bd05e), lines of April 2022 | 355 | older terms on the copy: no word that it may be copied or published | **ask first**, and it is older |
| Vernon, paths only | Statistics Canada, [Canadian Cycling Network Database](https://www.arcgis.com/home/item.html?id=a23eccc8256f4111a21caf4b45311eed) | 136 | [Open Government Licence - Canada](https://open.canada.ca/en/open-government-licence-canada), named on the item | **yes** |
| West Kelowna | the City's [open data](https://www.westkelownacity.ca/building-business-development/maps-and-gis/open-data/) | no list of cycling | terms of use, "free of any restrictive licences" | **nothing to use yet** |

## Penticton

| Kind, in the City's words | Existing | Proposed |
|---|---|---|
| Separate Bicycle Lane | 8 lines, 6.2 km | 34 lines, 19.3 km |
| Standard Bicycle | 9 lines, 6.0 km | 19 lines, 17.3 km |
| Shared Bicycle Lane | 18 lines, 6.1 km | 4 lines, 0.7 km |

- **Two thirds of the list is not built.** `PROPEXIST` tells which. Only "Existing" may be drawn, or the map would show 37 km of lanes that are not there.
- One line has no shape. Lines carry no street name, and a date is missing on about half (the list gives 1 January 1900).
- It is a list of lanes on streets. The paths by the channel and the KVR trail are not in it; the map has those from OpenStreetMap.
- Credit asked for: "Contains information licensed under the Open Government Licence – City of Penticton." The City's crest and logo may not be used.

## Vernon

| Kind, in the City's words | Lines | Km |
|---|---|---|
| ON-ROAD BIKE LANE | 70 | 71.8 |
| ROAD SHOULDER | 60 | 69.1 |
| UNPAVED TRAIL | 37 | 56.8 |
| MULTI-USE PATH | 190 | 47.7 |
| BIKE ROUTE | 2 | 2.8 |
| CYCLETRACK | 5 | 0.8 |

- **A lane on each side of a road seems to be a line of its own**: about 95% of the lane kilometres have another lane line within 25 m. So the roads with lanes are probably nearer to half of 71.8 km.
- The list goes south along the lakes as far as Kelowna: about 56 km of its paths and trails lie south of Vernon. That is probably the rail trail, which the map has already and must draw once.
- **"Road shoulder" is not a cycling lane.** It needs a kind and words of its own, or to be left out. That is a choice for the user.
- **The terms on the City's [catalogue](https://www.vernon.ca/government-services/maps-gis/open-data-catalogue)** allow copying, changing and publishing, also for business, if the City of Vernon is named as the source and no endorsement is implied. The user of the data takes on the risk and holds the City harmless. The page asks a person to accept them; that was not done for the user, so whether the bike routes are in the catalogue was not seen. If they are, taking them from there settles the question.
- No street names. No year. No word on whether a line is built or planned.

## West Kelowna

The City's list of open files has roads, addresses, parcels, heights and hydrants, but none named for cycling. The roads file may say which roads have lanes; its host, `gis.westkelownacity.ca`, breaks the connection from here, so it was not opened. The City's cycling plan could not be opened at the address the search gives (404). Its plans are maps in PDF: tracing one is not using open data.

## Statistics Canada's list

The Canadian Cycling Network Database puts the lists of 75 places into the same five kinds. Asked for the whole valley, it has three of our towns:

| Town | Lines | Km | What is in it |
|---|---|---|---|
| Kelowna | 1,859 | 422.5 | the City's list, which the map has already |
| Vernon | 136 | 24.3 | shared paths 19.2, unpaved trails 4.8, separated lanes 0.3. **None of the City's painted lanes or road shoulders** |
| Penticton | 35 | 21.3 | what the City calls existing. By its own column of lengths; measured on the City's lines it is 18.3, and why they differ was not looked into |

**West Kelowna is not in it**: no line has its name, and the 13 lines near it are Kelowna's. The towns' lists were gathered from November 2023 to February 2024, says [its own page](https://www.arcgis.com/home/item.html?id=a23eccc8256f4111a21caf4b45311eed), so a newer path can be missing.

## Recommended

1. **Penticton first**, "Existing" only, in the kinds and colours of Kelowna's layers. Small, and no new map is needed.
2. **Vernon's paths with it**, from Statistics Canada, without the stretches that are the rail trail. The key then has to say that Vernon's lanes on streets are not drawn. **The lanes later**, once the user has looked into the catalogue: accept its terms, and see whether the bike routes are in it. If not, one question to its GIS office: do the same terms cover the list of 2025?
3. **West Kelowna waits.** Ask the City whether it has the lanes as data. Until then the key goes on saying where the lanes end.

The words on the map have to say what a town's list is: Penticton's leaves out paths, Vernon's counts road shoulders. "No lanes drawn" must not read as "no lanes there".

## Questions for the user

| Question | Recommendation |
|---|---|
| Are Vernon's road shoulders drawn? | Yes, thin and dashed, as "Road shoulder, no lane": Vernon calls them routes, and a cyclist should know that no lane is there |
| May a session write to the GIS offices of Vernon and West Kelowna? | Better from you: they answer a resident sooner, and it is one short question each |
