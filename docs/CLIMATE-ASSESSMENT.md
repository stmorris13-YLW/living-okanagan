# Weather of the past: how far back it can be shown

Assessment for Q047, [MAP-030](PRODUCT-BACKLOG.md#map-030--historical-climate-explorer). Made on 29 December 2026. Nothing in the application was changed.

## What to know first

1. **Four towns have daily records of more than 110 years.** Vernon since 1900, Kelowna since 1899, Penticton and Summerland since 1907. Highs and lows are there for 98 to 99.8 days in 100.
2. **None is one station.** Environment Canada itself says which station follows which. Kelowna's record is made of five, from the valley floor to the university. A step between two of them is not a change of climate.
3. **One hole matters.** In Kelowna, 487 days in a row are missing, up to 30 September 2005. The old airport station fills most of it.
4. **For change over the years, use the homogenised series, not these.** Environment Canada has mended the steps in a second set. It has the four towns too, but ends in 2020.
5. **The official normals are old.** The service gives 1981 to 2010 only. A normal of 1991 to 2020 can be computed from the daily records, and must be called ours.
6. **Snow has stopped being counted.** The record of snowfall ends in 1995 in Summerland, in 2017 in Kelowna and in 2018 in Vernon. Only Penticton's goes on.
7. **The terms are the ones already in use**, for the live weather: free for any lawful use, name the source.

## What the user has to decide

| Question | Suggested answer |
|---|---|
| What comes first? | "Today against the usual" on the weather card: the usual high and low of this day of the year, and the record with its year |
| Which years are "usual"? | 1991 to 2020, computed by us, and said so. The official ones end in 2010 |
| Which towns? | The four. Other stations closed, or have too many holes |
| Show the warming of the valley? | Yes, but from the homogenised series alone, one line for each town, up to 2020, with its source. No cause is given: that is outside MAP-030 |

## The four long records

Counted from the daily records, up to 27 December 2026. "Days" is the share of all days with a figure.

| Town | From | High | Low | Rain and snow together | Snowfall | Years with fewer than 330 days |
|---|---|---|---|---|---|---|
| Kelowna | 1 March 1899 | 98.1% | 98.1% | 97.4% | 87.9% | 1899, 1901, 1902, 2004, 2005 |
| Vernon | 1 April 1900 | 99.2% | 99.2% | 96.5% | 76.0% | 1900, 1961, 1999, 2000 |
| Penticton | 1 April 1907 | 99.0% | 99.0% | 98.9% | 98.9% | 1907, 1908, 1910, 1911, 1993 |
| Summerland | 1 July 1907 | 99.8% | 99.8% | 96.7% | 73.8% | 1907 |

The five shares are counted on the stations joined for the highs (next table). On those, snowfall was last measured on 15 December 2013 in Kelowna, 31 October 1999 in Vernon and 31 May 2001 in Summerland. The years in point 6 above are those of the service's own chain of stations for snowfall, which goes on to other stations. The shares of that chain were not counted.

Longest hole in the highs: Kelowna 487 days (to 30 September 2005), Penticton 90 (to 28 February 1911), Vernon 31 (to 31 January 1924), Summerland 7 (to 31 March 1995).

### The stations behind each

As Environment Canada joins them, in its collection of long-term extremes (`ltce-stations`), for the daily high.

| Town | Station | From | To | High | Rain and snow |
|---|---|---|---|---|---|
| Kelowna | 1123930, Kelowna | 1 Mar 1899 | 30 Sep 1962 | 98.7% | 98.7% |
| | 1123975, Bowes Street | 1 Oct 1962 | 30 Sep 1968 | 100% | 100% |
| | 1123970, the airport | 1 Oct 1968 | 31 Dec 1993 | 99.7% | 99.7% |
| | 11239R0, Kelowna MWS0 | 1 Jan 1994 | 15 Dec 2013 | 92.8% | 92.7% |
| | 1123996, UBC Okanagan | 16 Dec 2013 | today | 99.3% | 92.5% |
| Vernon | 1128580, Coldstream Ranch | 1 Apr 1900 | 31 Mar 1997 | 99.7% | 98.6% |
| | 1128581, Vernon CS | 1 Apr 1997 | 31 Dec 2004 | 93.6% | 83.5% |
| | 1128582, Vernon Auto | 1 Jan 2005 | today | 99.0% | 91.6% |
| Penticton | 1126145, Penticton | 1 Apr 1907 | 31 Mar 1941 | 98.2% | 98.5% |
| | 1126150, the airport | 1 Apr 1941 | 9 May 2012 | 99.6% | 99.6% |
| | 1126146, Penticton | 10 May 2012 | today | 97.8% | 96.8% |
| Summerland | 1127798, Summerland | 1 Jul 1907 | 31 Dec 1915 | 100% | 100% |
| | 1127800, the research station | 1 Jan 1916 | 31 Mar 1995 | 100% | 100% |
| | 112G8L1, Summerland CS | 1 Apr 1995 | today | 99.3% | 87.7% |

**How large the steps are.** The airport and Kelowna MWS0 measured side by side on 3,791 days. The airport's highs were 0.6 °C lower and its lows 1.3 °C lower. That is as large as what a line of a hundred years would show, so the joined daily record must not be used for a trend.

**The hole of 2004 and 2005.** Of the 518 days from May 2004 to September 2005, Kelowna MWS0 has 31 and the airport 325. A normal of 1991 to 2020 loses little by it. A record of a single day may be missing.

### Checked against what is known

The hottest day in the joined record of Kelowna is 29 June 2021, with 45.7 °C, in the heat of that week. The coldest is 30 December 1968, with −36.1 °C.

| Kelowna, daily middle of high and low | January | July |
|---|---|---|
| 1901 to 1930 | −4.5 °C | 19.3 °C |
| 1961 to 1990 | −3.8 °C | 19.2 °C |
| 1991 to 2020 | −1.7 °C | 21.3 °C |

These are from the joined record, with its steps, and are here to show that the data can be used. They are not to be published as a trend.

## Other stations

77 stations have stood in the box round the map. Of those with long records:

| Station | Daily figures | High | Snow on the ground | Note |
|---|---|---|---|---|
| Peachland, 1126070 | since 1971, still reporting | 78.0% | 70.8% | read by hand by a volunteer. The best for snow in the valley |
| Silver Star, 1128584 | since 1970, still reporting | 59.3% | 56.4% | the only high one, at 1,586 m |
| Okanagan Centre, 1125700 | 1925 to May 2022 | 94.8% | 35.7% | closed |
| Joe Rich Creek, 1123750 | 1928 to 2008 | 73.3% | 32.4% | closed; only rain and snow until 1948 |

These shares are of the days from the first figure to the last.

**Two traps.** The service goes on giving a row for each day after a station has closed, with nothing in it. The number of rows does not tell how long a record is. Count the figures. And a page of 10,000 rows can come back short without an error: it happened here with Joe Rich Creek, where 7,097 days between 1958 and 1977 were missing until they were asked for by decade.

Snow on the mountains is measured by the Province, not by these stations: that is [MAP-032](PRODUCT-BACKLOG.md), and it was not looked at here.

## Sources

All from `https://api.weather.gc.ca`, no key. The terms are Environment and Climate Change Canada's [Data Services End-use Licence 2.1.1](https://github.com/ECCC-MSC/open-data/blob/master/docs/licence/readme_en.md), read for the live weather on 23 December 2026.

| Collection | What it is | Tested |
|---|---|---|
| `climate-stations` | list of stations with their years | yes: 77 in the box |
| `climate-daily` | high, low, rain, snow for each day | yes: 20 stations fetched |
| `ltce-stations` | which station follows which | yes, for the four towns |
| `ltce-temperature`, `ltce-precipitation`, `ltce-snowfall` | the record of each day of the year | answers; the figures were not compared |
| `climate-normals` | official normals, 1981 to 2010 | yes, for Penticton. Eight stations in the box are marked as having them |
| `ahccd-annual`, `ahccd-stations` | homogenised series | yes: a row a year for the four, about 1900 to 2020 |
| `climate-monthly` | totals by month | answers; not used, as the daily records give the same |

The service broke off several connections while this was made. It takes about 10,000 days in one request, so the four towns need some 30. A script must try again when it is cut off, and check the number of rows against the number that the service names.

## Steps, in order

Each needs a yes of its own. None needs a map release.

1. **The usual and the record of each day**, for the four towns. A script `cities/kelowna/bake/climate.mjs`, in the manner of `usual.mjs`, writes one small file: for each town and day of the year, the usual high and low (1991 to 2020, over the 15 days around), the highest and lowest with their years, and the count of years. About 1,464 rows, by judgement under 60 kB. Done when ten dates match the source.
   **Built on 29 December 2026 ([Q052](WORK-QUEUE.md#q052)):** `cities/kelowna/static/city/climate.json`, 52 kB. The records of all 1,464 days were compared with the service's own list. One temperature differed (Penticton, 12 May) and
   was taken from the list. Where two years share a record, the file gives the later one and the list may give the earlier. The page shows it since [Q064](WORK-QUEUE.md#q064).
2. **"Today against the usual"** on the weather card, with the years written out. It touches the weather panel, which another workstream may hold.
   **Built on 29 December 2026 ([Q064](WORK-QUEUE.md#q064)), in the panel Conditions and not on the weather card:** "This day in other years" gives the usual high and low of the four towns and the records with their years, and beside
   them the air now where a station speaks for the middle of the town. It is called out of the ordinary only against those figures, never as a sign of a trend. The file is fetched when the panel is first opened.
3. **The four homogenised lines**, year by year, with a card that says what "homogenised" means. Done when the first, the last and three other years match the source.
   **Built on 30 December 2026 ([Q112](WORK-QUEUE.md#q112)):** `cities/kelowna/static/city/longyears.json`, 2 kB, made by `bake/longyears.mjs`. Four small pictures in the panel Conditions, to one scale, fetched when unfolded, with what "homogenised" means. The
   series ends in 2020. It says nothing of why it became warmer, and nothing of years to come.
4. **The record as a list by station**, with years and holes, so that everyone can see what a figure rests on. The two tables above are its content.
