# Landmarks for Penticton

The result of [Q009](WORK-QUEUE.md#q009), an assessment that the user authorised on 25 December 2026. **The user agreed to the list on 25 December 2026**, as it stands here. Building it is a second yes: the cards and views are [Q010](WORK-QUEUE.md#q010), which the user authorised the same day, and are built. The models of three of them are [Q011](WORK-QUEUE.md#q011). It serves [OPP-702](GEOGRAPHIC-OPPORTUNITIES.md) in [REG-07](regions/penticton.md).

## In short

- **Ten landmarks**, each with a source that was opened on 25 December 2026. None stands on reserve land, and none of the texts tells a story of the syilx people.
- **All ten can have a card without a map release**: a card is an entry in `cities/kelowna/places/penticton.json`.
- **Three deserve a model as well**: the PENTICTON sign, the S.S. Sicamous and the Peach. Models are baked into the tiles, so they need a map release.
- **Nothing of the ten is at the Skaha Lake end of the city.** Its beach park already has its marks from WS-COURTS. A view of the beach is proposed instead.

## The ten

Positions are the map's own local metres, east and south of its centre, as `x` and `z` of a view. `at` of a landmark there counts north, so there the second number is negative. "Reserve" is the distance to the nearest reserve boundary in the Province's data, measured from the City's own outline of the site where there is one.

| | Landmark | Position | Reserve | Card or model | Why this one |
|---|---|---|---|---|---|
| 1 | The PENTICTON sign, Munson Mountain | -5570, 41305 | 2.9 km | model | the city's name on its own hill, and a lookout over the city |
| 2 | S.S. Sicamous | -8230, 42861 | 77 m | model | the ship on the beach, at the entry from Highway 97 |
| 3 | The Peach, Rotary Park | -7238, 42803 | 1.1 km | model | the City calls Rotary Park famous for it |
| 4 | Gyro Park Bandshell | -7070, 42871 | 1.2 km | card | the stage of the summer concerts, at the foot of Main Street |
| 5 | Penticton Ikeda Japanese Garden | -6786, 42594 | 1.6 km | card | the quiet place by the lake |
| 6 | Penticton Post Office | -6919, 43217 | 1.4 km | card | the clock tower of Main Street |
| 7 | St. Saviour's Anglican Church | -6922, 43677 | 1.4 km | card | a stone church made by local hands |
| 8 | Ellis and Shatford Schools | -6597, 43942 | 1.4 km | card | two brick schools behind one stone wall |
| 9 | Kettle Valley Railway Station | -7013, 44794 | 530 m | card | what is left in town of the railway that made it grow |
| 10 | Leir House | -6262, 44781 | 1.2 km | card | a stone-clad house that became the arts centre |

Our judgement: the first five are the ones a visitor looks for, the last five the ones a resident knows. If ten is too many, they can be cut from the bottom.

## What each card would say

What the cards say, in our own words. Each statement is in the source named. All pages were opened on 25 December 2026. Where the map's own data has a name for the building, the card has the same, so that a press on the building opens it.

### 1. The PENTICTON sign

- **On the map**: "PENTICTON sign", Sign, 1937
- **Text**: "Letters 16.5 m tall and 94 m across, spelling the city's name on Munson Mountain. The Board of Trade made them in 1937 to put the town on the map, and volunteers have kept them since. The stone was set in concrete in 1998. A path of about 1 km there and back goes to the top. Here they lie where satellite pictures show them; the form of each letter is our own reading."
- **Sources**: [Canada's Historic Places 6800](https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=6800) for the sizes and history; [City of Penticton, Munson Mountain](https://www.penticton.ca/parks-recreation/parks/find-parks-and-gardens/munson-mountain) for the path. **Link on the card**: the City's page.
- **Model**: nine flat letters on the slope, of the published size. Their place and direction are from [Copernicus Sentinel-2](https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2), free, full and open: in the median of 46 clear days in the summers of 2025 and 2026 they are one white bar, 93 m long, that runs 84 degrees north of east on the west slope. A point of the picture is 10 m, so the forms of the letters are ours.
- The hill has a label on the map already, "Mount Munson". The City writes Munson Mountain.

### 2. S.S. Sicamous

- **On the map**: "SS Sicamous", Sternwheeler, 1914
- **Text**: "A paddle steamer of the Canadian Pacific Railway, 70 m long. From 1914 to 1936 it carried passengers and freight between Penticton and Okanagan Landing, every day but Sunday. The City bought it in 1949, and it was towed home to Penticton in 1951. Now it is a museum, with the steam tug Naramata beside it. The model here has her published size and the roofs a laser survey found; windows, wheel and colours are our own reading."
- **Sources**: the S.S. Sicamous society: [history](https://www.sssicamous.ca/the-ss-sicamous), [questions and answers](https://www.sssicamous.ca/ss-sicamous-faq), [the tug](https://www.sssicamous.ca/ss-naramata), and [a newspaper of May 1914](https://www.sssicamous.ca/ss-sicamous) for the sizes: 228 feet over all, 40 feet wide. [City of Penticton, register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/ss-sicamous). **Link on the card**: the society.
- **They differ** on the first voyage: the City says 1 July 1914, the society 19 May. The text gives the year only.
- **Model**: hull, decks, pilot house, wheel. Length and width are published, and so are the 53 feet (16.15 m) from the main deck to the top of the pilot house (the newspaper of May 1914). How she lies, and the height and reach of each roof, are from the federal laser survey of 2018, which has the pilot house at 15.9 m. No open source gave her colours: white with a dark hull and a red wheel is our reading, as are windows, posts and rails.
- It is not on reserve land, but its neighbour across the channel is. It is worth naming when the user speaks with the Penticton Indian Band.

### 3. The Peach

- **On the map**: "The Peach", Kiosk
- **Text**: "A kiosk in the shape of a giant peach, on the lakefront at Rotary Park, open in the warm months. It is about 4 m high, by a laser survey. The window, leaf and colours here are our own reading."
- **Sources**: [City of Penticton, Rotary Park](https://www.penticton.ca/parks-recreation/parks/find-parks-and-gardens/rotary-park); [the City's news of 4 April 2022](https://www.penticton.ca/city-hall/news-alerts/new-tenant-peach-concession-awarded-local-operator) on what it sells. **Link on the card**: Rotary Park.
- What it sells is left out: the City was [looking for someone to run it](https://www.penticton.ca/city-hall/news-alerts/rfp-two-city-concession-buildings) in March 2025, and no page says who won.
- **No year and no history**: no source for them could be opened. A search spoke of the 1960s and of a night in 1991. Neither is used.
- **Model**: a peach with a crease, a stem and two leaves, 4 m high and 5.3 m across by the laser survey of 2018. The window, its side, the leaves and the colours are ours.

### 4. Gyro Park Bandshell

- **On the map**: "Gyro Bandshell", Outdoor stage
- **Text**: "An open-air stage in Gyro Park with a rounded shell behind it, which sends the sound out over the lawn. People have come to this park for music since 1936. The shell is not modelled here."
- **Sources**: [City of Penticton, Gyro Park](https://www.penticton.ca/parks-recreation/parks/find-parks-and-gardens/gyro-park); [register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/gyro-park-bandshell). **Link on the card**: Gyro Park.
- **They differ** on its age: the register says 1936, the park's page that the present shell replaced the first stage in 1951. So the kind has no year.

### 5. Penticton Ikeda Japanese Garden

- **On the map**: "Ikeda Japanese Garden", Japanese garden
- **Text**: "A garden by the lake, with ponds and fish. Ikeda in Hokkaido has been Penticton's sister city since 1977, and its mayor brought the first plans in 1993. Building began in 2003, and volunteers tend it. April and May are its best months."
- **Source**: [City of Penticton, Ikeda Japanese Garden](https://www.penticton.ca/parks-recreation/parks/find-parks-and-gardens/ikeda-japanese-garden). **Link on the card**: the same.

### 6. Penticton Post Office

- **On the map**: "Penticton Post Office", Former post office, 1936
- **Text**: "Red brick and cut stone in the Art Deco manner, with a clock tower on the corner, by the Penticton architect Robert Lyon. Post and customs were here until 1979. In 1989 it was made into offices. The tower is not modelled here."
- **Sources**: [Canada's Historic Places 6780](https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=6780); [City of Penticton, register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/post-office). **Link on the card**: the City's page.
- The map's data calls the building Nanaimo Square. The City's outline of the site falls on the same one.

### 7. St. Saviour's Anglican Church

- **On the map**: "St. Saviour's Anglican Church", Heritage church, 1930
- **Text**: "A Gothic church faced with stone, built in 1930 by local tradesmen. The small chapel beside it is older: a wooden building of 1891, moved here in 1934 and given a face of stone too."
- **Sources**: [Canada's Historic Places 22057](https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=22057); [City of Penticton, register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/st-saviors-anglican). **Link on the card**: the City's page.
- The register calls the chapel the first church in Penticton. That is left out: it speaks for the reserve as well, and nobody there has been asked.

### 8. Ellis and Shatford Schools

- **On the map**: "Ellis and Shatford Schools", Heritage schools, 1912 and 1921
- **Text**: "Two brick schools side by side. Penticton's high school is still in the Ellis building of 1912; Shatford, of 1921, is to its north. The fieldstone wall and the row of maples that frame them date from about 1915."
- **Sources**: [Canada's Historic Places 6776](https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=6776); [City of Penticton, register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/penticton-high-school-ellis). **Link on the card**: the City's page.
- **They differ** by a year on Ellis: 1912 in both descriptions, 1913 in the City's date field.
- The position is that of Shatford, whose outline has a name. That the high school is in the Ellis building is the user's word, of 25 December 2026. The new school was built round it.

### 9. Kettle Valley Railway Station

- **On the map**: "Kettle Valley Railway Station", Heritage station, 1941
- **Text**: "The station of the Kettle Valley Railway, with the steep roofs of a chalet. In 1910 Penticton was chosen as the railway's headquarters, and the town more than doubled by the time the line was finished. The trail along Okanagan Lake runs on its old bed."
- **Sources**: [City of Penticton, register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/kvr-station), [History](https://www.penticton.ca/our-community/about-us/history), [Trails](https://www.penticton.ca/parks-recreation/trails). **Link on the card**: the register.

### 10. Leir House

- **On the map**: "Leir House", House and arts centre, 1927
- **Text**: "A house clad in stones gathered on the spot. The lumberman Hugh Leir began it in 1927, for a family that grew to eleven children. It was a nurses' residence from 1951, and in 1980 it opened as an arts centre, with galleries that anyone may visit."
- **Sources**: [Canada's Historic Places 6774](https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=6774); [City of Penticton, register](https://www.penticton.ca/business-building/community-planning-land-use/heritage-registry/leir-house). **Link on the card**: the City's page about the arts centre.
- **They differ** on the number in the street (220 and 274) and the year (1927 to 1930, and 1929). The position is the City's outline of the site.
- It is still an arts centre: the City's [own page](https://www.penticton.ca/our-community/arts-culture/leir-house-cultural-centre) names the groups that are in it. That page says that building began in 1927, and gives number 220.

## Views

| Name | Centre | What it shows |
|---|---|---|
| PENTICTON sign | -5570, 41305 | the hill from the west, the side the letters face, by Lower Bench Road |
| Penticton's lakefront | -7700, 42840 | the beach from the Sicamous to the Peach and the bandshell |
| Skaha Beach | -6400, 48300 | the south end, which has none of the ten |

The list had the city behind the sign, and the garden in the second view. From the side the letters face, the city is not behind them. The second view was turned along the beach so that it also holds the ship on a phone.

## Left out, and why

| Place | Why |
|---|---|
| The Okanagan River channel and its oxbows | the register itself ties them to First Nation fishing places and villages, and the reserve lies beside them. They wait for the answer of the communities (PD-13) |
| Dredge Shed | 14 m from the reserve by the City's outline, and less known. It could have a line on the ship's card later |
| Penticton Provincial Courthouse | the first in reserve: an Art Deco building of 1948 by Gyro Park, in [Canada's Historic Places 6799](https://www.historicplaces.ca/en/rep-reg/place-lieu.aspx?id=6799). It takes the place of any that is struck |
| Skaha Bluffs | known for climbing, but no source was opened. A card would need BC Parks |
| Events Centre, Memorial Arena, marinas, Skaha Lake Park and its courts, Farmers' Market | on the map already, by WS-COURTS |
| Museum, Art Gallery, Rose Garden, City Hall | they need their name on the map, not a card: OPP-016 |
| The sculptures of the waterfront | on loan for one year at a time. A card would soon be wrong |
| Murals about the syilx people | not without the community (PD-13) |
| LocoLanding and other businesses | not a landmark's card: the map does not advertise |

## Terms

| Source | What it allows | How it is used here |
|---|---|---|
| Canada's Historic Places | copying for personal, educational and non-commercial use, with the source named; commercial copies only with written permission ([notice](https://www.historicplaces.ca/en/pages/more-plus/notices-avis.aspx)) | facts, in our own words, with the source named. No sentence and no photograph is copied |
| City of Penticton, website | no licence stated on its [disclaimer](https://www.penticton.ca/disclaimer), which promises no accuracy | the same. Its outlines of heritage sites were used to check positions, and are not copied into the map |
| S.S. Sicamous society | "© 2025", no licence | the same. Its scale drawing of the ship is **not** traced without its permission |
| Building outlines of the map (OpenStreetMap through Overture) | in use already, with credit | positions |

## What comes next

1. **Done, and approved by the user on 25 December 2026**: ten cards in `landmarks` and three views in `places` of `cities/kelowna/places/penticton.json`. No map release. The hill's own label, "Mount Munson", now shows only from close by, because it covered the sign's.
2. **[Q011](WORK-QUEUE.md#q011), done, and approved by the user on 25 December 2026**: models of the sign, the ship and the Peach in `cities/kelowna/bake/penticton.py`, with a map release, which the user merges.
