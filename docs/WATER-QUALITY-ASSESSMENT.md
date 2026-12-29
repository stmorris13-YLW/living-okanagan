# Water quality of the lakes: is there a source?

Assessment for Q069, [MAP-029](PRODUCT-BACKLOG.md#map-029--lake-ecosystem-and-water-quality). Made on 29 December 2026. Nothing in the application was changed.

Words used here: **tested** means that the data was fetched and counted for this document. **Read** means that only its entry in a catalogue or a search result was seen.

## The answer

**Yes. The Province publishes its measurements, with place, date and unit, under the Open Government Licence of British Columbia.** The list of places was tested. The measurements themselves were not: their host is not open to this environment.

**They are samples, a few in a year.** They tell how a lake has done over the years. They never tell how the water is today, nor whether to swim.

## Sources

| Source | What it has | Licence | Tested |
|---|---|---|---|
| [EnMoDS, places](https://catalogue.data.gov.bc.ca/dataset/environmental-monitoring-data-system-enmods-spatial-sampling-locations), the Province | 1,867 places on the map, 143 of them in lakes or ponds, each with its last visit, the number of visits and of results | OGL-BC | yes, all fetched |
| [EnMoDS, results](https://catalogue.data.gov.bc.ca/dataset/bc-environmental-monitoring-data-system-results), the Province | every result, in four files by age, the newest with the last two years; entry changed on 28 May 2026 | OGL-BC | read: the host `coms.api.gov.bc.ca` is not open here. The files hold the whole province, so they are large |
| [Okanagan and Similkameen rivers, long-term](https://open.canada.ca/data/en/dataset/73554e6e-8738-4a18-871c-48c3403e60d5), Canada | results since 2000, in rivers | OGL-Canada | read: its host is not open here |
| [Okanagan Lake collaborative monitoring](https://www2.gov.bc.ca/gov/content/environment/research-monitoring-reporting/monitoring/lake-monitoring/bc-lake-monitoring-network/other-lake-monitoring-activities/okanagan-lake-collaborative-monitoring) | a report a year, with four places sampled monthly from March to September | a report, to be linked | read, by a search |
| Okanagan Basin Water Quality Database, Okanagan Basin Water Board | chemistry and plankton | not read | read, by a search |
| Beaches: Interior Health, City of Kelowna, West Kelowna | E. coli in summer | none seen | read, by a search. **To be linked, not copied** |

## Which lakes, and how recent

One place in open water for each part of a lake, with a long record and a recent visit. For Kalamalka Lake it is the deepest; a place in the south of it, off Coldstream Creek, was visited more often (179 times):

| Lake | Place | Last visit | Visits in the record |
|---|---|---|---|
| Okanagan Lake | off Kelowna, deep | 19 August 2026 | 263 |
| Okanagan Lake | north of Summerland | 19 August 2026 | 270 |
| Okanagan Lake | Armstrong Arm | 18 August 2026 | 272 |
| Okanagan Lake | north of Okanagan Centre | 18 August 2026 | 289 |
| Skaha Lake | opposite Gillies Creek | 16 March 2026 | 246 |
| Kalamalka Lake | deep basin | 12 March 2026 | 143 |
| Wood Lake | deep basin | 10 March 2026 | 164 |
| Ellison Lake | middle | 9 September 2025 | 148 |

18 of the 143 places were visited since the beginning of 2025. Seven of those are ponds and small lakes watched for the landfill in Kelowna: they tell of the landfill, and are to be left out.

## Rules, if it is built

1. Every value shows its place, its date, its depth and its unit. The word "now" does not appear.
2. No index and no grade of our own. Where the Province has set an objective for a lake, the value may stand beside it, with its source.
3. No advice on swimming or drinking. A beach links to Interior Health and to its town.
4. The four places in Okanagan Lake are told apart, and never averaged into one figure for the lake.
5. Invasive mussels: a link to the Province's page, and nothing said by us.

## Recommendation

Build it, small, once the user opens `coms.api.gov.bc.ca` to this environment:

1. **Test the results first**: fetch the newest file, keep the eight places above, count what is there for clarity (Secchi depth), temperature, phosphorus and oxygen, and compare ten values with a yearly report.
2. **A card for each of the five lakes**: clarity and phosphorus in spring and late summer, as a line over the years, with the last sample and its day.
3. **A link on beach cards** to the health authority, with the beach workstream.

If the results cannot be fetched, the item stays at links to the yearly reports.
