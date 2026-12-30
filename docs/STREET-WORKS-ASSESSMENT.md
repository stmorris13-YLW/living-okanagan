# Street works in the towns: is there a source?

Assessment for Q067, [MAP-036](PRODUCT-BACKLOG.md#map-036--road-and-highway-infrastructure-explorer). Made on 29 December 2026. Nothing in the application was changed.

## The answer

**No town publishes its street works as open data that a program may read.** Highways are covered by DriveBC, which the map shows. For streets, the map can only link to the page of each town.

Kelowna is worth asking. It has a public map of works, made from its road usage permits, and only the way to it is missing.

## Town by town

Looked at on 29 December 2026. "Page" means that people write it by hand, as text.

| Town | What there is | Can a program read it? |
|---|---|---|
| Kelowna | [Road report](https://www.kelowna.ca/roads-transportation/road-report): an interactive map of closures by the City and by builders | not found. The site turns programs away, and that was respected: only a search result was read. Among the 281 entries of the City's [open data](https://opendata.kelowna.ca/) none is of closures; the "capital projects" there are of 2018 to 2021 |
| West Kelowna | a road report page | not opened: its site is not open to this environment |
| Vernon | [a page on construction projects](https://www.vernon.ca/roads-transportation/road-construction-projects) | page only |
| Penticton | [Roadwork and construction](https://www.penticton.ca/city-services/roadwork-construction), kept up by hand, with a dashboard of the ArcGIS service in it | perhaps, behind the dashboard. Its host is not open to this environment, and no terms were seen |
| Lake Country | [Construction updates](https://www.lakecountry.bc.ca/services/roads-sidewalks/construction-updates), a list of projects | page only |
| Summerland | [Roads](https://www.summerland.ca/city-services/works-and-utilities-department/roads) | page only |
| Peachland | [Roads](https://www.peachland.ca/services/roads) | page only |
| Coldstream | [Roads and drainage](https://www.coldstream.ca/community-services/public-works-utilities/roads-drainage) | page only |
| Lumby | nothing found on its first page | no |

**Only what is in a catalogue and has terms** counts as a source here. Nothing else was found that meets both.

**DriveBC** goes on as it is: events on the Province's roads, with their age.

## Recommendation

1. **Now: a link for each town**, where the map tells of works on highways: "Streets of Kelowna: the City's road report". It says that streets are not shown here, and who knows. Small, and it needs no source.
2. **Ask the City of Kelowna** whether the road report can be published as open data, without the applicants. The user would have to ask: no agent writes to anyone.
3. **Read the terms and the data behind Penticton's dashboard**, if the user opens that host.
4. **Do not copy the pages by hand.** Works change within days. An old closure on the map is worse than none.

**Recommendation 1, built on 30 December 2026** (Q077): under "Street work & construction" in the Layers panel, and at the foot of the card of every road event, the page says that it shows highways only and links to the pages of eight towns. The addresses stand in
`city.json` (`layers.elsewhere`). Six of them answered on that day. Kelowna's site turns programs away, and West Kelowna's is not open to this environment: its address, https://www.westkelownacity.ca/city-services/roads-sidewalks-and-street-lights/road-report/, is from a web search, so open both once by hand.
