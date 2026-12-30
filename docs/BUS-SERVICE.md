# The buses: how often they come, and for how many homes

An assessment for MAP-035, Q058 in the [work queue](WORK-QUEUE.md), made on 29 December 2026. Nothing of the map or the page was changed for it. How the towns are joined by bus is in
[TRANSPORT-NETWORK.md](TRANSPORT-NETWORK.md); this is about service near home.

## In short

- **The timetable files can be trusted.** At ten stops in five communities, every departure on BC Transit's own pages is in the files, to the minute, but for six trips that run only on Fridays.
- **Six homes in ten are near a bus stop** on a weekday (58%), and four in ten near one with a bus every hour or better (41%).
- **A bus every 15 minutes is rare**: 4% of homes, all by routes 8 and 97 in Kelowna and West Kelowna.
- **Sunday is where the valley differs most.** Vernon keeps all of its reach. Penticton falls from 86% of homes to 52%, and Summerland has no bus at all.
- **It is ready to build**, as data and as a layer. It needs no map release and no new source.

## What was measured

BC Transit's timetable files for its three systems here, read on 29 December 2026, for three ordinary days after the holidays: Wednesday 13, Saturday 16 and Sunday 17 January 2027. They cover Kelowna until 24 April 2027,
South Okanagan until 3 July and Vernon until 31 December.

A **home** is a building of the size and kind that the [coverage audit](COVERAGE-AUDIT.md) counts as one, so a block of flats counts once or not at all. A stop is **near** within 400 m **in a straight line**. The walk is
longer, and much longer where a creek, a highway or a hillside lies between. How often a bus comes is the best **single** route in one direction from 7:00 to 19:00, on average: 48 departures are "every 15 min", 24
"every 30 min" and 12 "every hour". Two routes that share a stop do not come evenly, so they were not added up.
**The average hides the waits.** Many routes run at the two peaks only: at 479 of the 1,349 stops with nine buses or more in those hours, 454 of them in Kelowna and West Kelowna, the longest wait is more than half as long again as the average. The cards of the stops tell that wait.

## By town

| | Homes | Any weekday bus | Every 15 min | Every 30 min | Every hour | After 20:00 | Saturday | Sunday |
|---|---|---|---|---|---|---|---|---|
| Kelowna | 34,085 | 66% | 12% | 31% | 59% | 66% | 63% | 62% |
| West Kelowna | 11,208 | 70% | 2% | 4% | 46% | 46% | 48% | 48% |
| Penticton | 11,298 | 86% | 0% | 18% | 67% | 59% | 86% | 52% |
| Vernon | 10,142 | 76% | 0% | 8% | 44% | 57% | 76% | 76% |
| Lake Country | 6,054 | 41% | 0% | 28% | 39% | 31% | 31% | 31% |
| Summerland | 5,775 | 20% | 0% | 0% | 0% | 0% | 19% | 0% |
| Coldstream | 5,168 | 37% | 0% | 0% | 1% | 1% | 35% | 35% |
| Peachland | 2,153 | 65% | 0% | 0% | 0% | 65% | 65% | 65% |
| Outside the towns | 15,904 | 38% | 0% | 3% | 13% | 12% | 33% | 26% |
| Between the areas | 10,787 | 43% | 6% | 26% | 40% | 41% | 41% | 41% |
| **All** | 112,931 | 58% | 4% | 17% | 41% | 44% | 53% | 48% |

**Fewer than one home in ten near a weekday bus**, among areas of 300 homes or more: Crawford, Magic Estates, McKinley Beach, McKinley Landing and Tower Ranch in Kelowna; Prairie Valley and Crescent Beach in Summerland; Carr's
Landing and Okanagan Centre in Lake Country; Lavington in Coldstream; Predator Ridge in Vernon; and North Vernon, Blue Jay, Foothills, Kedleston and Big White outside the towns. Two more, Okanagan 1 and Parker Cove, lie on reserve land. Some may have service on request, which the files do not
hold: Crawford has it, as route 15.

**A weekday bus for half the homes or more, and on Sunday for fewer than half:** Uplands and Wiltse in Penticton; Naramata and West Bench near it; Smith Creek, Shannon Lake, Boucherie Centre and Rose Valley in West Kelowna; and UBC Okanagan
and Benvoulin in Kelowna.

## The ten stops

One direction of one route at each, on the files' three days, against the timetable at `bctransit.com`, read on 29 December 2026. MAP-035 asks for this check.

| Stop | Route | Weekday | Saturday | Sunday | Against BC Transit's page |
|---|---|---|---|---|---|
| Queensway Exchange, Bay C, Kelowna | 1 | 42 | 32 | 16 | the same, each minute |
| Rutland Exchange, Bay D, Kelowna | 8 | 71 | 43 | 33 | the same |
| Boucherie Mountain Exchange, Bay A, West Kelowna | 97 | 68 | 38 | 32 | the same; the page has 2 more, marked "only on Fridays" |
| Westbank Exchange, Bay C, West Kelowna | 22 | 15 | 12 | 9 | the same |
| Berry Road Exchange, Lake Country | 23 | 41 | 29 | 15 | the same |
| Downtown Exchange, Vernon | 9 | 31 | 25 | 18 | the same; the page has 4 more, marked "only on Friday" |
| Downtown Exchange, Vernon | 1 | 12 | 10 | 5 | the same |
| Learmouth and Park, Lavington | 61 | 5 | 0 | 0 | the same |
| Wharton at Kelly, Summerland | 30 | 5 | 5 | 0 | the same |
| Cherry Lane, Penticton | 5 | 24 | 20 | 4 | the same |

So a Wednesday stands for a weekday, but not for a Friday night. A layer should count Friday apart, or say "Monday to Thursday".

## What to build

1. **A file of stops**, made by a script when the timetable changes: for each stop its routes, the departures on a weekday, a Friday, a Saturday and a Sunday, and the first and last bus, with the date of the timetable. About
   1,780 stops. *Small.*
2. **A layer of stops**, coloured by how often a bus comes, and a card for a stop that says it in words. The three systems must be kept apart: 18 route numbers are used by more than one. *Medium.*
3. **"Near a bus"** on the card of a place: the nearest stop, how far in a straight line, and how often. *Small, after 1.*

Not to build: a colour for each home. It would say of one house what is only true of a circle around it. Walking distance along paths would mend that, and is a piece of work of its own.

BC Transit must be named as the source, and its marks not used. The terms are in the source record of the bus positions (`cities/kelowna/registry/sources.json`).

**Built on 29 December 2026** (Q061, Q062): the file, `cities/kelowna/static/city/stops.json`, made by `cities/kelowna/bake/stops.py`, and the layer "Bus stops", off until it is asked for. Of the stops of the three systems, 1,548 are on it: 198 lie off the map, 20 have no
bus in an ordinary week, and 13 on reserve land are left out until the communities have been consulted (PD-13). 68 more stand on roads through reserves, a few metres outside the outlines of the Province or in the gaps between them: they keep the marks and cards they had, but the search, links and the cards of places do not name them. A mark is larger where a bus comes more often, in place of a colour, which not everybody can tell apart. Friday is counted apart, and a route that runs on some of Monday to Thursday only names its days. The ten stops above are held by
`cities/kelowna/tests/stops.test.ts`. When a timetable ends the card says so; then run `stops.py --fresh`, with `--week` and the Monday of an ordinary week.

**Step 3, built on 29 December 2026** (Q076): the card of a place that stands at one point has a part "Near a bus": the nearest stop of the map, how far it is in a straight line, and how often its best route comes; and a second stop where
one within 400 m has a bus at least twice as often. Of 2,500 places, about 1,000 are within 400 m of a stop, and 300 more within a kilometre, where the part is called "Nearest bus stop". Farther than that nothing is said. Mountains, lakes, trails, streets and
neighbourhoods have no such part, since the distance from their middle would tell nothing. The stops are fetched when the first such card opens. On reserve land no card has it, for the reason in PD-13: the file holds the outlines of that land where a stop is near, and they are never drawn.

## Not done

- Distances along streets and paths. All are straight lines.
- Service on request (OnDemand, handyDART), school holidays and the days around the New Year.
- Whether buses come on time.

## Run it again

    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/buses.py --fresh

Half a minute, with the map and the data of the coverage audit in place. It prints the tables above. The ten stops were compared by hand-written lines that were not kept.
