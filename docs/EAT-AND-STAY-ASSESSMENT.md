# Places to eat and stay: is the data good enough?

Assessment for Q089, [MAP-062](PRODUCT-BACKLOG.md#map-062--places-to-eat-and-stay). Made on 30 December 2026. Nothing in the application was changed for it.

Words used here: **measured** means counted for this document from data that was fetched. **Read** means that only a catalogue entry or a search result was seen. **Judgement** is mine. Unmarked numbers are measured.

## The answer

**Yes, with a strict rule and a list of closed places that somebody keeps.** Overture Maps has 1,978 places to eat or stay off reserve land. A rule that a program can apply leaves **834: 709 to eat and 125 to stay**.

**No source says what has closed.** Of ten places that the local news reported as closed or closing, Overture still lists nine, none marked closed. In a sample of 30 from the rule's own list, one has very probably been closed for years and another address now has a different business. Two of the 20 places to eat are probably wrong, and three more could not be found. So wrong marks have to be expected, perhaps one in ten among the places to eat, and each card needs a way to say so.

**Bed and breakfasts are left out.** Most are somebody's home.

## What was counted

| Source | What | Read |
|---|---|---|
| Overture Maps, places | release 2026-12-16.0, everything inside the map's bounds: 23,424 rows | all |
| Province, HelloBC accommodation, `WHSE_IMAGERY_AND_BASE_MAPS.GSR_HELLOBC_ACCOMMODATIONS_SVW` | 193 records. **All dated 16 June 2025**, so a year and a half old | all |
| OpenStreetMap | **Not counted.** `download.geofabrik.de` broke the connection on every try, and there is no extract on disk. What was read instead: the 1,306 named buildings that Overture takes from OpenStreetMap | in part |

A place belongs to the municipality its point lies in, by the Province's boundaries. Big White, SilverStar and Naramata are the map's own outlines and 700 m around them. "Rural" is the rest, as in [DISCOVERY-DATA.md](DISCOVERY-DATA.md).

### Overture, as it comes, off reserve land

| Town | Restaurant | Café | Fast food | Pub, bar | Hotel | Motel | Resort | Inn | Hostel | B&B | All |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Kelowna | 479 | 124 | 100 | 71 | 71 | 4 | 10 | 7 | 4 | 32 | 902 |
| West Kelowna | 47 | 12 | 7 | 10 | 11 | 1 | 1 | 0 | 0 | 21 | 110 |
| Lake Country | 36 | 9 | 3 | 5 | 6 | 3 | 1 | 0 | 0 | 9 | 72 |
| Peachland | 15 | 1 | 2 | 0 | 5 | 0 | 1 | 0 | 0 | 12 | 36 |
| Summerland | 21 | 7 | 4 | 2 | 4 | 3 | 1 | 0 | 0 | 14 | 56 |
| Penticton | 162 | 37 | 23 | 19 | 45 | 23 | 5 | 1 | 2 | 10 | 327 |
| Vernon | 174 | 37 | 32 | 20 | 30 | 6 | 5 | 1 | 1 | 5 | 311 |
| Coldstream | 0 | 2 | 0 | 4 | 3 | 0 | 0 | 0 | 0 | 4 | 13 |
| Lumby | 10 | 4 | 0 | 2 | 0 | 2 | 0 | 0 | 0 | 2 | 20 |
| Spallumcheen, the strip on the map | 3 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 3 | 8 |
| Big White | 15 | 4 | 0 | 4 | 7 | 0 | 2 | 1 | 1 | 0 | 34 |
| SilverStar | 7 | 0 | 0 | 4 | 7 | 0 | 1 | 0 | 0 | 0 | 19 |
| Naramata | 3 | 3 | 0 | 1 | 2 | 1 | 0 | 1 | 0 | 11 | 22 |
| Rural north | 3 | 1 | 0 | 2 | 5 | 0 | 0 | 0 | 0 | 6 | 17 |
| Rural centre | 7 | 0 | 0 | 2 | 5 | 0 | 3 | 0 | 0 | 3 | 20 |
| Rural south | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 8 |
| Rural east | 1 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 3 |
| **All** | **987** | **241** | **171** | **147** | **204** | **43** | **30** | **11** | **8** | **136** | **1,978** |

The kinds are Overture's own, put together. Pizza, sushi and diners are restaurants, coffee shops are cafés, sandwich shops are fast food. The kinds are rough: some branches of A&W are restaurants and others fast food, and "hotel" holds many motels and some B&Bs.

Not in the table: bakeries, ice cream, juice and delicatessens; food trucks; campgrounds, which the map has; 105 holiday homes; "lodges", which are ski lodges, flats and clubs alike.

**On reserve land: 82 places**, 69 of them in the Central Okanagan (45 restaurants, 11 cafés, 9 fast food, 2 pubs, 2 hotels). They were counted apart and are in no other number here. By the user's decision of 25 December 2026 (PD-13) nothing is added there until the communities have been asked. A visitor will miss them: much of the trade along the highway in Westbank is there. The layers should say that they leave places out.

### HelloBC, off reserve land

| Town | Hotel | Motel | Resort | Hostel | B&B | Cabins | Camping, parks | All |
|---|---|---|---|---|---|---|---|---|
| Kelowna | 25 | 3 | 0 | 0 | 11 | 0 | 6 | 45 |
| West Kelowna | 3 | 1 | 0 | 0 | 9 | 1 | 1 | 15 |
| Lake Country | 1 | 0 | 0 | 0 | 1 | 0 | 4 | 6 |
| Peachland | 0 | 0 | 1 | 0 | 4 | 0 | 0 | 5 |
| Summerland | 1 | 2 | 0 | 0 | 5 | 0 | 3 | 11 |
| Penticton | 15 | 13 | 0 | 1 | 3 | 0 | 1 | 33 |
| Vernon | 11 | 5 | 2 | 0 | 2 | 1 | 3 | 24 |
| Lumby | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Big White | 10 | 0 | 3 | 1 | 0 | 2 | 0 | 16 |
| SilverStar | 5 | 0 | 1 | 0 | 0 | 0 | 0 | 6 |
| Naramata | 1 | 1 | 0 | 0 | 5 | 0 | 0 | 7 |
| Rural | 2 | 0 | 0 | 0 | 5 | 4 | 10 | 21 |
| **All** | **74** | **26** | **7** | **2** | **45** | **8** | **28** | **190** |

Three more are on reserve land. A record filed as both hotel and motel counts as a hotel. Being listed is a business's choice.

## How good they are

| | To eat, 1,546 | To stay, B&Bs included, 432 |
|---|---|---|
| with an address that begins with a number | 95% | 96% |
| with a web page | 79% | 76% |
| Overture's own confidence 0.95 or more | 829 | 166 |
| 0.90 to 0.95 | 68 | 36 |
| 0.77 to 0.90 | 490 | 134 |
| under 0.77 | 159 | 96 |
| listed twice under one name | 37 | 14 |
| marked open | 96 | 4 |
| marked closed | **0** | **0** |

- **The confidence is worth using.** 85 of the 109 hotels, motels, resorts and hostels of HelloBC are in Overture with 0.95 or more; 102 are there at all. The rows under 0.95 hold old names, closed places, companies and jokes.
- **It is no proof.** Every one of the 438 rows that come from Foursquare has exactly 0.77, open or not. The step at 0.95 leaves out that whole source.
- **The date of a row says little.** Most rows come from Meta and carry the day of its delivery, 7 December 2026, whatever happened to the place. Only the rows from Microsoft have dates of their own, some as old as 2014.
- **Old names stay.** Even after the bar, seven places to stay came under two names at one address.
- **Chains** are 304 of the 709 places to eat in the rule's list, 43%: 27 Starbucks, 24 Tim Hortons, 13 McDonald's.
- **OpenStreetMap** agrees where it can be asked: 105 of the 834 stand at a named building with the same name. That is a small part, and no test of the rest.

### Places the news says have closed

Ten places were taken from the results of one search for closures in and near Kelowna. Only the results were read, not the articles, and several have no date.

| | In Overture | After the rule |
|---|---|---|
| Arby's in Kelowna, KFC in West Kelowna | yes, 0.97 and 0.99, with old dates | out, by the date |
| Arby's on Louie Drive, by West Kelowna | yes, 1.00 | out, on reserve land |
| Social 242, Midtown Station, My Neighbourhood Restaurant, RauDZ, Krafty Kitchen | yes, all 0.77 | out, by the confidence |
| Roma Nord Bistro, reported in June 2026 as closing | yes, 0.99, "updated" 7 December 2026 | **still in** |
| The Fixx | no | out |

### A sample of 30

Drawn by chance from the rule's list, 20 to eat and 10 to stay (Python's `random`, seed 62, rows in the order of their ids). Afterwards two words of the rule were corrected, which added eight places to the list, so the draw was made from 826 of the 834. Each was looked for with one or two web searches. **No place was called, no business's own site could be opened from here, and nobody was there.** Many directories copy one another, so "found" is weak.

| | To eat, 20 | To stay, 10 |
|---|---|---|
| found, with something from 2026 or a page of the chain or the airport | 4 | 4 |
| found in directories, without a date | 11 | 6 |
| nothing found at that address | 3 | 0 |
| very probably closed | 1 | 0 |
| another business found at the address | 1 | 0 |

- Very probably closed: the Starbucks at 202 Main Street, Penticton. The local paper wrote in 2021 that the one in the 200 block had shut. Overture gives it 0.96.
- Another business: Ylw Pizza & Pasta, 1754 Springfield Road, Kelowna.
- Nothing found: Raku Sushi in Vernon, which seems to be a counter in a supermarket; Café Dépôt in Kelowna; Red Tomato Pies in Penticton.
- To stay: all ten exist. The Ramada in Penticton now calls itself Balcomo, and for Firelight Lodge at SilverStar other lists give another street.

So **15 of 20 places to eat were found, and 2 of 20 are probably wrong**. With 20 places that is a hint, not a rate.

**What the rule leaves out.** Ten more were drawn from the 533 restaurants, cafés and pubs that have an address and a confidence of 0.70 to 0.95. Two seem to be open (Subcity Donair in West Kelowna, Oh My Cod in Penticton), one is an old name of a place that is in the list, one has closed, and for six nothing certain was found. A lower bar would bring in some real places and more dead ones.

### A better check, not opened yet

The City of Kelowna publishes its [active business licences](https://opendata.kelowna.ca/maps/b4699cd3c0dd4f43bf8a13f7549aa19e_0) as open data. A licence has to be renewed every year. That is the only official sign of life found, and it would cover 383 of the 834. Its data is at `services3.arcgis.com`, which this environment may not open, so only the entry was read. It also holds home businesses, and perhaps names of people: it could be used **to check, never to add or to show**.

## Licences and credit

| Source | Licence | Credit, and what follows |
|---|---|---|
| Overture places from Meta, Microsoft and smaller ones | CDLA Permissive 2.0, written in each row | "Overture Maps", as now. No duty to share alike |
| Overture places from Foursquare | Apache 2.0, written in each row | asks for its licence text, its notice and a word on changes. The rule leaves 5 such rows, all hotels or motels |
| Overture places from AllThePlaces | CC0 | none asked |
| OpenStreetMap | ODbL | not used here. Overture says that its places hold none of it |
| HelloBC accommodation | **the catalogue says two things** | its [own entry](https://catalogue.data.gov.bc.ca/dataset/hellobc-accommodations-listing) names the "Open Government Licence - Destination BC". The same 193 records are in the [Sites Registry](https://catalogue.data.gov.bc.ca/dataset/sites-registry-open-government-licence-), under the Open Government Licence - British Columbia. The text of the first could not be opened then. **Read on 30 December 2026, later:** it allows any lawful use with its credit line, which the page shows. The list has 191 records for this map |
| Business licences of Kelowna | Open Government Licence, City of Kelowna | its text could not be opened |

Overture's page on licences could not be opened either: what it asks for Foursquare is from a search result.

`cities/kelowna/DATA_SOURCES.md` calls Overture's outdoors data ODbL, with a note that places carry terms of their own. For places alone the rows say otherwise. Nothing has to change, but the new source record should name the right licences.

## The rule

Meant to be shown to visitors in these words, and applied by a program in this order.

> A place is on the map when all of this is true:
>
> 1. Overture Maps lists it as a restaurant, café, fast food place, pub or bar, or as a hotel, motel, resort, inn or hostel.
> 2. It is not on a First Nations reserve, nor within 50 m of one. The communities are asked first.
> 3. It is not marked closed, there or in our own list of closed places.
> 4. It is not a bed and breakfast, a guest house, a holiday home or a rental, by its kind or by its name.
> 5. It has an address with a number.
> 6. Overture is at least 95% sure of it, and its listing was touched within a year. A place to stay may instead be in the Province's HelloBC list.
> 7. It is shown once, and not again if the map has it as a winery or brewery.
>
> Nobody can pay to be here. No place is ranked, rated or drawn larger. Chains count like all others.

Details for the program:

- **Words that leave a place out** (4): B&B, bed and breakfast, guest house, vacation, rental, reservations, villas, private residence, homestay, home services. Also caterers, food trucks, tours, transport and marketing, which are no places to sit. One bar in the list is an adult show lounge: "show lounge" is among the words. Words are blunt. "Villa" and "catering" were tried first, and threw out two motels in Penticton and seven cafés and restaurants. So "villas" counts only in the plural, and "catering" not where it follows "and".
- **Lodges and flats** (6): where HelloBC says hotel, motel, resort or hostel and Overture something else, HelloBC's kind counts. This brings in the hotels at Big White and SilverStar, which are flats run as a hotel. The words of (4) still apply.
- **Once** (7): the same name within 200 m or at the same street number. For places to stay, one for each address. HelloBC's name is taken where there is one.
- **HelloBC alone is not enough.** Seven of its hotels found no partner, Sparkling Hill and UBC among them. They can be added by hand with a source, as the makers of wine are.

### What each step leaves

| Step | Left |
|---|---|
| of a kind in (1), reserves included, B&Bs not | 1,924 |
| off reserve land and 50 m from it | 1,834 |
| not marked closed | 1,834 |
| after the words | 1,778 |
| with a number in the address | 1,709 |
| sure enough, or in HelloBC | 926 |
| touched within a year, or in HelloBC | 834 |
| with HelloBC's hotels that Overture calls something else | 853 |
| not on the map already | 848 |
| once each | **834** |

### What it yields

| Town | Restaurant | Café | Fast food | Pub, bar | Hotel | Motel | Resort | Inn | Hostel | All |
|---|---|---|---|---|---|---|---|---|---|---|
| Kelowna | 215 | 59 | 47 | 30 | 21 | 4 | 6 | 1 | 0 | 383 |
| West Kelowna | 23 | 3 | 3 | 4 | 3 | 1 | 1 | 0 | 0 | 38 |
| Lake Country | 18 | 5 | 1 | 3 | 0 | 3 | 0 | 0 | 0 | 30 |
| Peachland | 9 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 11 |
| Summerland | 11 | 3 | 2 | 1 | 1 | 3 | 1 | 0 | 0 | 22 |
| Penticton | 79 | 16 | 11 | 11 | 10 | 19 | 5 | 1 | 1 | 153 |
| Vernon | 80 | 19 | 16 | 9 | 13 | 5 | 2 | 0 | 0 | 144 |
| Coldstream | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 2 |
| Lumby | 4 | 2 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 8 |
| Big White | 7 | 1 | 0 | 1 | 8 | 0 | 3 | 0 | 1 | 21 |
| SilverStar | 2 | 0 | 0 | 2 | 4 | 0 | 2 | 0 | 0 | 10 |
| Naramata | 1 | 1 | 0 | 1 | 0 | 1 | 0 | 1 | 0 | 5 |
| Rural | 3 | 1 | 0 | 1 | 2 | 0 | 0 | 0 | 0 | 7 |
| **All** | **452** | **111** | **81** | **65** | **62** | **37** | **21** | **3** | **2** | **834** |

96 of the 125 places to stay are in both lists. With the bar at 0.90 there would be 905 places, at 0.77 there would be 1,306.

The rule is not clean. "Big White Ski Resort" passes as a place to stay, a few holiday flats pass as hotels because their names say so, and sushi counters in supermarkets pass as restaurants. That is what a short list of exceptions is for. The makers of wine and beer have the same one, in `cities/kelowna/outdoors.json`.

## In the page

**Weight.** With kind, name, place, address and web page, compressed as the test does it: **24 kB for places to eat, 5 kB for places to stay**. The lists of a first visit are at 196 kB of the 230 kB allowed ([PERFORMANCE.md](PERFORMANCE.md#limits)). In there, these would leave 5 kB for everything to come. As two files fetched on demand they are far below the 70 kB allowed for each. So: **on demand**, as the bus stops and creeks are.

**Search** needs them before a layer is on. The two files can be fetched when somebody first puts the cursor in the search field. A sight then still has to come before a restaurant that fits the words as well: places to eat and stay get the lowest weight there is, and a test holds it.

**Crowding.** The outline of downtown Kelowna has 92 of the marks, downtown Vernon's 72. Half of all places have nine or more others within 250 m, the fullest spot 51, and 170 share their spot with another within 15 m.

- The map already hides a mark that would cover another on the screen. Nothing new is needed for that.
- Which of the two stays depends on the order in the file. An order by name would favour the letter A. **The order should be a shuffle that is the same for everybody**, or it is a ranking.
- The marks appear only from near, like the schools' (about 2.6 m to a pixel). Places to stay can appear from a little further out, as there are few.
- Both layers are off when the map opens. With them off, nothing changes.

**Closed places.** A list in the repository: name, address, day, and the page that says so. The program leaves out what is in it, at every run. It is fed in three ways: what visitors report, what a new release of Overture no longer has, and, if the host is opened, what no longer has a licence in Kelowna. A place that a visitor reports goes at once and the reason is looked for afterwards: a missing café does less harm than a closed one.

**The card**: kind, address, its own web page where the address of the page fits the name (572 of 709 and 90 of 125), "Listed by Overture Maps, release of 16 December 2026. We have not checked that it is open.", and a link to report it closed. No telephone numbers, no e-mail addresses, no hours.

## Steps, each small

**The places to stay were built on 30 December 2026** ([Q105](WORK-QUEUE.md#q105)), alone, as recommended below: 118 of them. The names differ from this table: `cities/kelowna/bake/stay.py`, `cities/kelowna/stay.json` for what
was decided by hand, `cities/kelowna/static/city/stay.json`, `web/src/live/stay.ts` and `cities/kelowna/tests/stay.test.ts`. Most are in two sources; 18 are from Overture alone, and those were looked at by hand too. No bed and breakfasts and no homes are in it, and none on
or beside a reserve. The card has the way to report one that has closed. Places to eat wait for decision 5.

No map release is needed: the lists are kept with the code, as `outdoors.json` is.

| | What | Files |
|---|---|---|
| 1 | The program, its exceptions and closed places, the two lists, and tests that hold the rule: none on a reserve, no B&B, none twice, none under the bar | new: `cities/kelowna/bake/eatstay.py`, `cities/kelowna/bake/test_eatstay.py`, `cities/kelowna/eatstay.json`, `cities/kelowna/static/city/eat.json`, `cities/kelowna/static/city/stay.json` |
| 2 | A person looks through the 125 places to stay, one by one, for homes and wrong names | `cities/kelowna/eatstay.json` |
| 3 | Sources and licences on record | `cities/kelowna/registry/sources.json`, and `cities/kelowna/DATA_SOURCES.md`, which is made from it |
| 4 | Two layers, off at first, fetched when switched on; the card | new: `web/src/live/eatstay.ts`; `web/src/live/outdoors.ts`, `cities/kelowna/city.json`, `cities/kelowna/tests/weight.test.ts` |
| 5 | Search by name, kind and town, with sights first | `web/src/ui/app.ts`, `web/src/ui/search.ts`, `cities/kelowna/tests/search.test.ts`, `docs/SEARCH-QUERIES.md` |
| 6 | The rule where visitors can read it, and the way to report | `web/src/live/eatstay.ts`, `docs/KELOWNA.md` |
| 7 | With each new release of Overture: run it again, read what came and went, and only then keep it | the lists |

Steps 4 and 5 touch files that others use (SI-02, SI-03, SI-07), so they wait for a free moment there. **Places to stay can go first alone**: there are few, two sources agree on most, and they close seldom.

## Decisions for the user

| | Question | Recommendation |
|---|---|---|
| 1 | Is the rule above agreed? | yes, at 95%. A lower bar brings more closed places than open ones (judgement, from ten looked at) |
| 2 | Are chains and fast food in? | yes, all. Any line between them would be a judgement on somebody. Fast food is a kind of its own, so that it can be told apart |
| 3 | Are bed and breakfasts in, even the 45 that list themselves with HelloBC? | no. They are homes, and the item rules those out. A link to HelloBC's own page serves better |
| 4 | Are the hotels of flats at Big White and SilverStar in? | yes, where HelloBC calls them hotels. Visitors book them by that name |
| 5 | Who keeps the list of closed places, and how do visitors report one? | the user names somebody. A link on the card to the project's page on GitHub is enough to begin with. **If nobody can, build only the places to stay** |
| 6 | May HelloBC's list be used, while its entry names a licence that nobody here has read? | yes, to confirm a place and its name, with credit to Destination BC. Read the licence before copying more than that |
| 7 | Open `services3.arcgis.com`, for Kelowna's licences, and `www.destinationbc.ca`, for the licence text? | yes, both, before step 1. The first is the best check there is on closed places |
| 8 | What do the layers say of reserve land? | one line: "Places on First Nations reserves are not shown yet: the communities are asked first." Its wording is the user's |

## What could not be checked

- Whether any place is open today. Nobody was called or visited.
- OpenStreetMap's own restaurants and hotels, and so how far they agree with Overture.
- The licence texts of Destination BC and of the City of Kelowna, and Overture's own page on licences.
- Business licences of Kelowna. Those of the other towns were not looked for.
- The articles behind the closures: only search results were read.
- How it looks and runs. Nothing was built.
