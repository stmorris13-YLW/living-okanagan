# Lakes: how they are drawn, how they should stand

Assessment for Q022, [MAP-014](PRODUCT-BACKLOG.md#map-014--shoreline-and-lake-geography-improvements). Made on 29 December 2026 from commit `686c5af` and the baked map `8b7dcfbd47` of 26 December 2026. Nothing in the application was changed.

Words used here: **drawn** is what the baked map holds. **Measured** is what a script read for this document. **Published** is what a source says. **Judgement** is marked as such. Heights are metres above the sea on the map's own scale, which is the scale of the Okanagan Lake gauge.

## What to know first

1. **Skaha Lake was drawn as part of Okanagan Lake when this was measured.** WS-SKAHA has since built its own level (step 6). The laser survey puts it at 337.8 m. Okanagan Lake stands at 341.25 m today, so Skaha is drawn about 3.4 m too high. With no live reading it is 4.2 m too high.
2. **Wood Lake and Kalamalka Lake are one water, but the map draws them 1.5 m apart.** Wood Lake is at 394.1, Kalamalka at 392.6. The laser survey has both at 391.6. The channel at Oyama is drawn at 391.6, below both.
3. **Most other lakes are a few metres out.** The laser survey covers 150 of them. The typical (median) error is 2.3 m. 113 are out by more than 1 m, and 26 by more than 5 m.
4. **Two reservoirs are not level.** Greyback Lake slopes by 27 m from end to end and Garnet Lake by 13 m. Water cannot do that.
5. **The cause is one rule.** A lake's level is taken from the drawn ground at its edge, less half a metre (`water_level()` in `tools/bake/bake.py`). Where the edge differs by more than 5 m, the rule gives up and lets the water slope. Where the ground is wrong, so is the lake. When the ground is corrected, the lake moves too, without anyone deciding it.
6. **No depth in the map comes from a survey.** One source could change that: the Province's [Bathymetric Maps - Open](https://catalogue.data.gov.bc.ca/dataset/1427d389-cd21-4fe2-8ed9-282d9bdcb7e2), under its open licence, lists scanned depth maps of Okanagan (6 sheets), Kalamalka, Wood, Skaha, Swan and Ellison Lakes. They are drawings on paper, to be traced by hand, and the sheets themselves have not been opened yet.

## What the user has to decide

**Answered by the user on 29 December 2026:** each lake gets a level of its own from a list that names the source; Kalamalka and Wood Lakes go into the same map release as the new ground round Vernon; Skaha's level and shore move together. This settles the plan. Each step still needs a yes of its own, and each map release another.

| Question | Suggested answer |
|---|---|
| May each lake get a level from a list, with its source, in place of the rule? | Yes. It is the base of everything below, and changes nothing until a level is entered |
| Which level, where a lake rises and falls and has no usable gauge? | The laser survey's, with the word "surveyed" and its year. One fixed level, not a made-up season |
| Kalamalka and Wood Lake: before or after the ground round Vernon? | In the same map release. WS-VERNONGROUND changes the ground that the level is taken from |
| Skaha Lake: level only, or level and shore? | Both together. The shore is drawn for the higher lake: with the level alone, it would stand 4.8 m above the water |
| Who finds out from the Water Survey of Canada the height of the zero of the gauges on Kalamalka and Skaha? | The user, or a session that can open its pages. No one was contacted for this document |
| Depth: leave it as it is, or look into the Province's scanned maps? | Leave it for now, and say on the page that it is estimated. The maps are open to use, but tracing them is an item of its own, after the levels are right |

## Every named lake

**How it was read.** A script decoded the ground and the water of all 7,577 ground tiles and matched them to the lakes' outlines (Overture Maps, release 2026-12-16.0). The middle value of the water inside the outline is the drawn level.

- **Ground**: the drawn ground 12 m outside the shore, at its low end (5 in 100 lie below) and in the middle. Water should lie just under the low figure.
- **Laser**: the lake's surface in the federal laser survey, less 0.24 m, which is the step `cities/kelowna/bake/terrain.py` uses between the two scales. It is the level on the day of the flight. The low land was flown about April 2018, says the same file.
- **The Province's own list of lakes** gives elevations in whole metres. It was compared, but its figures are **not repeated here**: the list is "Access Only" in the Province's catalogue. It is not an independent check anyway. It agrees with the drawn level within 1.5 m for 87 in 100 lakes, but with the laser for only 35 in 100, and it has Wood Lake and Ellison Lake wrong as the map does. My judgement: both rest on the same old elevation data.
- **Difference**: drawn less laser. A dash means that the laser survey does not cover the lake, so no level with a usable source was found.
- **Marks**: `G` a gauge that reports today; `g` had a gauge once; `R` a reservoir, or a lake held by a dam in use (the Province's list of dams), so its level changes with the season; `S` a lake that comes and goes; `T` drawn sloping; `~` the survey's readings on the water spread by more than 1 m, so its figure is less sure.
- Sources, dates and terms are under [Sources](#sources-tested). All were read on 29 December 2026.

### Fifteen hectares and more

| Lake | Hectares | Drawn | Ground, low / middle | Laser | Drawn too high (+) or low (−) | Marks | Deepest, surveyed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Okanagan Lake | 34,990 | live, 342.0 at rest | 342.8 / 346.5 | 341.5 | moves | G | 232–242 |
| Kalamalka Lake | 2,586 | 392.6 | 393.2 / 399.1 | 391.6 | +1.0 | G R | 131.1–142 |
| Skaha Lake (42% on the map) | 1,943 | live, as Okanagan | 342.5 / 343.1 | 337.8 | +4.2 at rest | G | 54.9–57 |
| Wood Lake | 921 | 394.1 | 394.7 / 397.8 | 391.6 | +2.5 | g | 33.8–34 |
| Swan Lake | 416 | 389.6 | 390.3 / 391.4 | 389.9 | −0.3 | | 8.8–9 |
| Swalwell Lake | 307 | 1,346.6 | 1,347.1 / 1,350.1 | 1,344.1 | +2.6 | g R | 30.5 |
| Hydraulic Lake | 251 | 1,259.5 | 1,260.0 / 1,261.7 | 1,258.2 | +1.3 | g R | 7.6 |
| Oyama Lake | 228 | 1,356.9 | 1,357.5 / 1,360.9 | 1,354.5 | +2.3 | g R | 19.5–23.9 |
| Aberdeen Lake | 222 | 1,278.6 | 1,279.1 / 1,281.3 | – | – | g R | 17.9 |
| Ellison Lake | 203 | 424.2 | 425.0 / 426.9 | 426.1 | −1.9 | g R | 4.2–4.7 |
| Grizzly Lake | 139 | 1,293.5 | 1,293.8 / 1,295.5 | – | – | R | |
| Ideal Lake | 138 | 1,298.5 | 1,299.1 / 1,301.9 | 1,300.8 | −2.3 | g R | |
| Greyback Lake | 132 | 1,580.6 (1,560.3–1,587.7) | 1,581.3 / 1,585.0 | 1,578.6 | +2.0 | g R T | |
| Postill Lake | 90 | 1,389.1 | 1,390.0 / 1,392.3 | 1,389.3 | −0.2 | R | |
| Bear Lake | 85 | 1,149.1 | 1,149.5 / 1,151.7 | 1,150.6 | −1.5 | R | |
| Lambly Lake | 80 | 1,148.8 | 1,149.3 / 1,151.0 | 1,150.6 | −1.8 | R | |
| Nicklen Lake | 77 | 1,312.5 | 1,313.0 / 1,314.9 | – | – | R | 41.2 |
| Haddo Lake | 71 | 1,270.2 | 1,271.0 / 1,272.6 | – | – | g R | |
| Bouleau Lake | 68 | 1,381.7 | 1,382.9 / 1,386.0 | 1,376.3 | +5.4 | | 19.5 |
| Otter Lake (60% on the map) | 63 | 343.5 | 344.3 / 345.6 | 348.8 | −5.3 | | 5 |
| Tadpole Lake | 62 | 1,630.8 | 1,631.3 / 1,633.6 | 1,626.7 | +4.0 | R | |
| Haynes Lake | 56 | 1,259.6 | 1,259.5 / 1,262.1 | 1,258.2 | +1.4 | g R | 16.5 |
| Turtle Lake | 54 | 1,292.9 | 1,293.1 / 1,297.2 | 1,293.7 | −0.9 | R | |
| Fish Hawk Lakes | 52 | 1,807.5 | 1,808.0 / 1,809.2 | 1,804.5 | +3.0 | R | |
| Crooked Lake | 52 | 1,351.5 | 1,352.0 / 1,354.7 | 1,348.2 | +3.3 | g R | |
| Rose Valley Lake | 50 | 595.9 | 596.7 / 600.9 | 596.9 | −1.1 | R | 17 |
| Island Lake | 49 | 1,350.5 | 1,351.0 / 1,352.1 | 1,348.1 | +2.4 | |  |
| Joan Lake | 47 | 1,312.2 | 1,313.0 / 1,314.9 | – | – | |  |
| Rawlings Lake | 45 | 515.5 | 516.0 / 518.3 | – | – | |  |
| Deer Lake | 45 | 1,352.2 | 1,353.0 / 1,356.0 | 1,348.1 | +4.1 | |  |
| Doreen Lake | 44 | 1,358.9 | 1,359.6 / 1,362.1 | 1,355.9 | +3.0 | |  |
| Idabel Lake | 42 | 1,234.8 | 1,235.5 / 1,238.2 | – | – | | 12.8 |
| Big Horn Lake | 42 | 1,360.1 | 1,359.8 / 1,365.3 | 1,355.8 | +4.4 | R | |
| James Lake | 41 | 1,368.2 | 1,368.6 / 1,369.8 | 1,369.7 | −1.4 | R | |
| Dee Lake | 39 | 1,350.6 | 1,351.1 / 1,352.7 | 1,348.2 | +2.4 | |  |
| Graystoke Lake | 37 | 1,800.2 | 1,800.9 / 1,803.1 | 1,807.5 | −7.3 | g R | |
| Lassie Lake | 37 | 1,298.3 | 1,298.8 / 1,300.3 | – | – | | 8.8 |
| Garnet Lake | 37 | 630.3 (624.2–637.0) | 630.1 / 639.1 | 631.2 | −0.9 | g R T | 17–20.5 |
| Chute Lake | 36 | 1,183.4 | 1,183.9 / 1,186.8 | 1,183.9 | −0.5 | |  |
| Goose Lake | 36 | 498.9 | 499.4 / 503.0 | 495.6 | +3.3 | R | |
| Specs Lakes | 34 | 1,295.5 | 1,295.7 / 1,297.0 | – | – | |  |
| Islaht Lake (0% on the map) | 31 | 1,488.4 | 1,489.6 / 1,491.1 | 1,489.7 | −1.3 | R | 17 |
| King Edward Lake | 31 | 1,362.5 | 1,362.7 / 1,364.9 | 1,352.5 | +10.0 | R ~ | |
| Flyfish Lakes | 29 | 1,354.1 | 1,354.7 / 1,355.8 | – | – | |  |
| Woods Lake | 29 | 1,156.7 | 1,157.3 / 1,160.6 | – | – | | 10 |
| Browne Lake | 27 | 1,307.6 | 1,307.5 / 1,310.0 | 1,305.2 | +2.5 | g R | |
| Long Meadow Lake | 26 | 1,309.3 | 1,310.2 / 1,313.1 | 1,308.3 | +1.0 | g | |
| Robert Lake | 26 | not drawn | 435.9 / 437.2 | 435.2 | – | S | |
| Clark Lake | 25 | 1,295.4 | 1,296.0 / 1,297.6 | – | – | |  |
| Big Meadow Lake | 22 | 1,603.6 | 1,604.8 / 1,607.5 | 1,604.2 | −0.6 | R | 4.5 |
| Loch Long | 22 | 1,849.7 | 1,850.4 / 1,851.7 | 1,851.3 | −1.6 | R | 4 |
| South Lake | 22 | 1,388.8 | 1,389.7 / 1,393.7 | 1,391.4 | −2.6 | R | |
| St. Margaret Lake | 22 | 1,974.3 | 1,974.8 / 1,977.2 | 1,973.9 | +0.4 | |  |
| Streak Lake | 21 | 1,359.0 | 1,359.6 / 1,361.9 | 1,354.8 | +4.2 | ~ | |
| Esperon Lake | 21 | 1,634.4 | 1,634.1 / 1,635.8 | 1,624.3 | +10.1 | R | |
| Moore Lake | 21 | 1,322.8 | 1,323.4 / 1,325.3 | 1,323.1 | −0.3 | g R | |
| State Lake | 20 | 1,162.4 | 1,162.8 / 1,166.5 | – | – | | 12 |
| Brent Lake | 19 | 815.4 | 815.6 / 819.6 | 815.2 | +0.2 | R | 18.9 |
| Lower Barge Lake | 19 | 1,375.5 | 1,376.0 / 1,378.1 | – | – | |  |
| Arlington Lake 3 | 19 | 1,054.5 | 1,054.9 / 1,056.7 | – | – | | 25.6 |
| Lost Lake | 19 | 1,367.5 | 1,367.7 / 1,369.6 | 1,362.5 | +5.0 | |  |
| Farleigh Lake | 17 | 736.9 | 737.6 / 744.3 | 736.8 | +0.1 | R | |
| Arlington Lake 1 | 17 | 1,058.8 | 1,059.4 / 1,062.9 | – | – | | 7.9 |
| Buck Lake | 16 | 1,385.4 | 1,385.8 / 1,388.7 | – | – | | 6.4 |
| Drinkie, Loch | 16 | 1,392.0 | 1,392.2 / 1,394.3 | 1,388.6 | +3.4 | | 4.3 |
| Flyfish Lakes | 16 | 1,359.5 | 1,360.0 / 1,360.7 | 1,357.4 | +2.1 | |  |
| Shannon Lake | 16 | 494.9 | 495.7 / 499.4 | 497.8 | −2.9 | | 18.9 |
### Under fifteen hectares, two to a row

| Lake (hectares) | Drawn | Ground | Laser | Difference | Marks | Lake (hectares) | Drawn | Ground | Laser | Difference | Marks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Damer Lake (14.6) | 1,298.1 | 1,298.7 / 1,300.4 | 1,293.4 | +4.8 | R | Fish Lake (13.9) | 1,286.6 | 1,287.1 / 1,288.9 | 1,286.4 | +0.2 | g |
| Canyon Lakes (13.7) | 1,688.5 | 1,688.7 / 1,690.4 | 1,681.8 | +6.7 | | Tompson Lake (13.6) | 746.1 | 746.3 / 749.2 | 743.5 | +2.5 | |
| Lees Lake (13.6) | 1,859.0 | 1,859.5 / 1,860.9 | 1,854.4 | +4.6 | | Minnow Lake (13.6) | 1,259.8 | 1,260.6 / 1,262.0 | 1,258.1 | +1.6 | g |
| Seaton Lake (13.5) | 1,362.2 | 1,362.0 / 1,362.9 | 1,355.1 | +7.1 | | Naramata Lake (13.4) | 1,272.9 | 1,273.2 / 1,277.6 | 1,268.8 | +4.1 | R |
| Little Bouleau Lake (13.4) | 1,392.6 | 1,393.2 / 1,395.2 | 1,388.4 | +4.2 | | Idleback Lake (13.3) | 1,440.3 | 1,440.8 / 1,442.2 | – | – | |
| McKinley Reservoir (13.3) | 479.2 | 479.0 / 483.5 | 480.5 | −1.2 | R | Edwin Lake (12.6) | 1,256.2 | 1,255.4 / 1,258.1 | – | – | |
| Pear Lake (12.1) | 1,252.9 | 1,253.4 / 1,254.6 | 1,249.1 | +3.9 | | Bardolph Lake (11.7) | 1,021.8 | 1,022.2 / 1,024.8 | 1,017.0 | +4.8 | |
| Collier Lake (11.5) | 1,178.6 | 1,179.3 / 1,181.7 | – | – | | Curtis Lake (11.2) | 1,319.5 | 1,320.2 / 1,321.6 | – | – | |
| Wollaston Lake (11.1) | 1,316.6 | 1,316.9 / 1,318.8 | 1,308.6 | +8.0 | | Brunette Lake (11.0) | 1,362.6 | 1,363.1 / 1,364.8 | 1,361.4 | +1.2 | |
| Becker Lake (10.9) | 1,215.5 | 1,216.3 / 1,217.2 | 1,209.2 | +6.3 | | Wilma Lake (10.9) | 1,354.6 | 1,355.4 / 1,356.4 | 1,353.1 | +1.5 | |
| Aileen Lake (10.7) | 1,359.7 | 1,360.3 / 1,362.2 | – | – | | Proctor Lake (10.5) | 1,365.5 | 1,365.1 / 1,368.9 | 1,364.6 | +0.9 | R |
| Target Lake (54% on the map) (9.9) | 1,570.5 | 1,570.9 / 1,571.4 | – | – | | South Sandrift Lake (9.4) | 1,249.5 | 1,249.5 / 1,251.5 | – | – | |
| Maloney Lake (9.1) | 1,192.0 | 1,192.9 / 1,193.9 | – | – | | Loon Lake (9.0) | 1,355.1 | 1,355.7 / 1,357.5 | 1,353.0 | +2.1 | |
| Hidden Lake (8.9) | 1,445.2 | 1,445.5 / 1,447.7 | 1,443.7 | +1.6 | | Cup Lake (8.8) | 1,291.6 | 1,291.1 / 1,294.3 | – | – | |
| Cup Lake (8.8) | 1,291.6 | 1,291.1 / 1,294.2 | – | – | | Mile High Lakes (8.6) | 1,704.5 | 1,705.0 / 1,705.2 | – | – | |
| Ruth Lake (8.6) | 1,352.6 | 1,353.1 / 1,354.4 | – | – | | Specs Lakes (8.6) | 1,296.7 | 1,297.3 / 1,298.0 | – | – | |
| Little Sandrift Lake (8.6) | 1,254.8 | 1,254.6 / 1,256.7 | – | – | | Ern Lake (8.5) | 1,275.6 | 1,276.0 / 1,279.4 | 1,273.0 | +2.6 | |
| Goat Mountain Lake (8.3) | 1,383.1 | 1,383.9 / 1,384.7 | – | – | | Derickson Lake (8.2) | 1,679.6 | 1,680.1 / 1,682.8 | – | – | |
| Geen Lakes (8.2) | 1,626.7 | 1,627.3 / 1,629.0 | 1,626.6 | 0.0 | | Sandrift Lake (8.2) | 1,233.4 | 1,233.7 / 1,234.5 | – | – | |
| Elinor Lake (8.1) | 1,278.9 | 1,279.2 / 1,282.3 | 1,276.3 | +2.6 | R | Geen Lakes (7.9) | 1,627.6 | 1,628.1 / 1,629.7 | 1,626.6 | +0.9 | |
| Upper Collier Lake (7.9) | 1,237.8 | 1,237.0 / 1,240.1 | – | – | | Thelma Lake (7.8) | 1,778.7 | 1,779.4 / 1,780.3 | – | – | |
| Hudson Bay Lake (7.8) | 1,573.2 | 1,573.4 / 1,574.6 | 1,565.5 | +7.7 | | Morrison Lake (7.6) | 1,355.9 | 1,356.0 / 1,357.8 | 1,350.2 | +5.7 | |
| Silver Star Lakes (7.3) | 1,531.1 | 1,530.4 / 1,533.0 | 1,525.2 | +6.0 | R | Alex Lake (7.3) | 1,437.6 | 1,438.1 / 1,438.9 | 1,436.4 | +1.2 | |
| Stump Lake (7.2) | 1,330.5 | 1,331.3 / 1,331.9 | – | – | | High Lake (7.2) | 1,341.6 | 1,342.2 / 1,344.0 | 1,335.0 | +6.6 | |
| Echo Lake (7.2) | 1,458.4 | 1,458.8 / 1,459.8 | 1,452.2 | +6.2 | | Mile High Lakes (7.0) | 1,700.2 | 1,700.6 / 1,701.9 | – | – | |
| Bear Lake (7.0) | 1,391.7 | 1,392.0 / 1,393.7 | 1,391.2 | +0.5 | | Hayman Lake (6.8) | 1,316.3 | 1,315.8 / 1,319.5 | 1,316.4 | −0.1 | |
| Summerland Reservoir (6.8) | 598.8 | 599.8 / 604.4 | 595.7 | +3.1 | R | Hereon Lake (6.7) | 1,428.6 | 1,429.1 / 1,432.5 | 1,432.7 | −4.1 | |
| Mile High Lakes (6.6) | 1,704.5 | 1,705.0 / 1,705.4 | – | – | | Lost (6.1) | 1,834.4 | 1,834.7 / 1,835.0 | 1,833.7 | +0.6 | |
| Baker Lake (6.1) | 1,308.4 | 1,308.3 / 1,311.2 | 1,308.7 | −0.3 | | Dixon Lake (6.0) | 931.3 | 930.9 / 936.1 | 924.7 | +6.6 | ~ |
| Duo Via Lake (5.9) | 1,397.1 | 1,397.0 / 1,398.9 | 1,390.8 | +6.2 | | Harris Lake (5.9) | 1,711.6 | 1,712.1 / 1,713.0 | – | – | |
| Rhonda Lake (5.9) | 2,036.6 | 2,035.2 / 2,042.6 | – | – | R | Arlington Lake 2 (5.8) | 1,056.2 | 1,055.9 / 1,057.6 | – | – | |
| Barge Lake (5.8) | 1,313.7 | 1,314.6 / 1,316.5 | – | – | | Nuttall Lake (5.5) | 1,740.9 | 1,741.1 / 1,742.0 | 1,742.2 | −1.3 | |
| Deep Lake (5.4) | 500.4 | 501.6 / 503.6 | 498.1 | +2.3 | ~ | Stuart Lake (5.4) | 1,374.4 | 1,374.6 / 1,375.5 | 1,364.7 | +9.7 | |
| Roly Lake (5.4) | 1,339.9 | 1,340.9 / 1,342.9 | 1,338.8 | +1.1 | | Min Lake (5.4) | 1,368.5 | 1,368.2 / 1,370.2 | 1,365.5 | +3.0 | |
| Specs Lakes (5.1) | 1,298.8 | 1,299.1 / 1,300.0 | – | – | | Meadow Lake (4.9) | 1,398.4 | 1,398.6 / 1,402.1 | 1,400.0 | −1.7 | |
| Triple Lakes (4.9) | 1,286.5 | 1,287.0 / 1,287.5 | – | – | | Sandberg Lake (4.7) | 1,385.2 | 1,385.5 / 1,387.4 | 1,376.1 | +9.1 | |
| Reed Lake (4.6) | 1,818.5 | 1,818.6 / 1,819.4 | 1,815.3 | +3.2 | | Kaiser Bill Lake (4.5) | 1,372.3 | 1,372.3 / 1,373.8 | 1,367.7 | +4.6 | |
| Silver Star Lakes (4.2) | 1,532.6 | 1,533.4 / 1,534.9 | 1,525.1 | +7.5 | | Lilly Pad Lake (4.2) | 1,362.6 | 1,363.1 / 1,363.6 | – | – | |
| Summit Lake (4.2) | 1,247.7 | 1,248.3 / 1,248.8 | 1,247.2 | +0.5 | | Divide Lake (3.8) | 1,491.4 | 1,492.8 / 1,495.6 | 1,490.5 | +0.9 | |
| Christie Lake (3.6) | 1,392.5 | 1,393.4 / 1,394.2 | 1,388.5 | +4.0 | | Knox Lake (3.6) | 1,267.2 | 1,267.8 / 1,269.3 | 1,268.6 | −1.3 | R |
| Carney Pond (3.6) | 406.6 | 407.3 / 410.4 | 408.3 | −1.7 | | Rankin Lake (3.5) | 1,443.2 | 1,443.5 / 1,444.5 | 1,440.2 | +3.1 | |
| Edwin Lakes (3.5) | 1,264.3 | 1,264.5 / 1,266.0 | – | – | | Two John Lake (3.4) | 1,722.6 | 1,723.2 / 1,725.4 | – | – | |
| Duncan Lake (3.3) | 1,364.1 | 1,364.4 / 1,365.6 | – | – | | Nahm Lake (3.3) | 1,711.6 | 1,712.1 / 1,713.0 | – | – | |
| Fish Hawk Lakes (3.2) | 1,828.6 | 1,829.1 / 1,829.6 | 1,823.7 | +4.9 | | Canyon Lakes (3.1) | 1,649.7 | 1,649.5 / 1,651.7 | – | – | |
| Rod Lake (3.1) | 1,358.4 | 1,359.0 / 1,362.2 | 1,353.9 | +4.5 | | East Hill Reservoir (3.0) | 482.4 | 482.3 / 484.1 | 472.1 | +10.3 | ~ |
| Graham Lake (3.0) | 1,383.6 | 1,383.8 / 1,384.6 | – | – | | Dale Lake (2.9) | 1,326.3 | 1,326.8 / 1,327.4 | – | – | |
| Art Pond (2.9) | 450.3 | 451.6 / 457.5 | 450.3 | 0.0 | ~ | Gemmill Lake (2.8) | 1,104.5 | 1,105.2 / 1,105.8 | 1,102.1 | +2.4 | |
| Ratnip Lake (2.7) | 1,268.4 | 1,268.4 / 1,269.9 | 1,267.1 | +1.3 | | Towgood Lake (2.6) | 1,302.9 | 1,303.7 / 1,305.2 | 1,300.8 | +2.2 | |
| Silver Star Lakes (2.5) | 1,503.5 | 1,503.7 / 1,504.0 | 1,503.7 | −0.2 | R | McCall Lakes (2.5) | 993.0 | 993.7 / 995.0 | 995.4 | −2.4 | R |
| Park Lakes (2.5) | 1,443.8 | 1,444.3 / 1,445.7 | 1,443.5 | +0.3 | | Waterlily Lake (2.4) | 1,259.1 | 1,259.5 / 1,264.2 | 1,261.0 | −1.9 | |
| Jerry Lakes (2.4) | 1,335.8 | 1,336.2 / 1,338.0 | – | not found | | Ince Lake (2.4) | 1,290.9 | 1,290.8 / 1,293.1 | 1,290.3 | +0.6 | |
| Sinclair Lake (2.2) | 1,241.1 | 1,240.7 / 1,242.2 | – | – | | Goathide Lake (2.1) | 1,073.4 | 1,074.1 / 1,077.6 | – | – | |
| Blair Pond (2.1) | 514.6 | 515.9 / 517.6 | 514.7 | −0.1 | | Martin Lake (1.9) | 1,160.8 | 1,160.9 / 1,162.7 | – | – | |
| Lightblue Lake (1.9) | 581.2 | 581.3 / 587.1 | 571.7 | +9.5 | | Cochrane Lake (1.8) | 744.8 | 744.7 / 747.0 | 742.7 | +2.0 | |
| Kathleen Lake (1.7) | 500.5 | 501.0 / 503.5 | 499.7 | +0.8 | | Heart Lake (1.7) | 1,170.3 | 1,170.6 / 1,173.6 | – | – | |
| Jack Smith Lake (1.7) | 562.9 | 563.7 / 565.9 | 566.4 | −3.5 | | East Hill Reservoir (1.7) | 482.9 | 482.8 / 483.7 | 470.5 | +12.3 | ~ |
| Lebanon Lake (1.7) | 1,216.8 | 1,216.8 / 1,219.6 | 1,216.3 | +0.5 | | Clear Lake (1.7) | 1,429.6 | 1,429.6 / 1,431.0 | – | – | |
| Oxbow Lake (1.6) | 1,006.2 | 1,007.2 / 1,008.8 | 1,007.5 | −1.2 | | Weddell Lake (1.6) | 1,270.5 | 1,271.0 / 1,271.7 | 1,271.0 | −0.5 | R |
| Madeline Lake (1.5) | 494.6 | 495.4 / 497.8 | 497.4 | −2.9 | R | Ferguson Lake (1.5) | 1,546.1 | 1,546.6 / 1,547.1 | 1,541.2 | +4.9 | |
| Deep Lake (1.5) | 1,650.0 | 1,650.7 / 1,651.9 | 1,645.2 | +4.8 | | Loch Oichie (1.5) | 1,870.6 | 1,871.2 / 1,871.9 | 1,874.8 | −4.1 | |
| Rodney Lake (1.3) | 1,413.2 | 1,413.4 / 1,413.7 | 1,414.3 | −1.2 | | Fortune Lake (1.3) | 1,487.5 | 1,487.9 / 1,488.9 | 1,482.6 | +4.9 | |
| Patch Lake (1.2) | 771.2 | 771.3 / 772.5 | – | – | | Frazer Lake (1.2) | 509.8 | 510.9 / 512.8 | 513.9 | −4.1 | R |
| Harvey Lake (1.1) | 663.8 | 664.2 / 667.7 | – | – | R | Park Lakes (1.1) | 1,438.8 | 1,439.6 / 1,440.2 | 1,437.4 | +1.5 | |
| Guest Lake (1.0) | 1,362.5 | 1,363.1 / 1,364.3 | 1,362.2 | +0.3 | | Corporation Lake (1.0) | 1,698.6 | 1,699.3 / 1,700.2 | 1,695.8 | +2.8 | R |
| Jerry Lakes (0.9) | 1,334.8 | 1,335.1 / 1,336.1 | – | – | | Crawford Lake (0.9) | 2,082.1 | 2,081.9 / 2,083.5 | 2,076.3 | +5.8 | |
| Triple Lakes (0.9) | 1,286.6 | 1,287.1 / 1,287.3 | – | – | | Park Lake (0.7) | 455.0 | 455.2 / 457.5 | 457.0 | −2.0 | |
| Cattle Pond (0.6) | 573.4 | 573.7 / 578.2 | 571.5 | +2.0 | | Jerry Lakes (0.6) | 1,339.2 | 1,339.9 / 1,340.8 | – | not found | |
| Mile High Lakes (0.6) | 1,699.3 | 1,699.6 / 1,700.1 | – | – | | Sovereign Lake (0.6) | 1,663.8 | 1,664.2 / 1,665.6 | 1,656.2 | +7.6 | |
| Brewer's Pond (0.6) | 1,591.5 | 1,591.1 / 1,594.7 | 1,591.3 | +0.2 | R | Triple Lakes (0.5) | 1,283.9 | 1,284.3 / 1,284.6 | – | – | |
| McCall Lakes (0.5) | 1,027.6 | 1,027.1 / 1,029.8 | 1,028.0 | −0.4 | | South Bay Marina (0.5) | 341.5 | 342.0 / 342.0 | 341.6 | −0.1 | |
| Kalavista Lagoon (0.5) | 396.3 | 397.0 / 398.6 | 391.7 | +4.6 | | Lost Lake (0.5) | 800.2 | 800.4 / 802.8 | 793.9 | +6.3 | |
| Acme Lake (0.4) | 1,297.1 | 1,297.5 / 1,299.2 | 1,294.6 | +2.5 | | Old Pond (0.4) | 434.6 | 435.1 / 436.8 | 430.3 | +4.3 | |
| Redlich Pond (0.4) | 357.8 | 357.6 / 360.3 | 357.0 | +0.8 | | Webber Lake (0.4) | 1,275.9 | 1,276.1 / 1,277.1 | 1,278.8 | −3.0 | |
| Arlington Lakes (0.4) | 1,054.4 | 1,054.8 / 1,055.6 | – | not found | | Triple Lakes (0.3) | 1,285.3 | 1,285.6 / 1,286.3 | – | – | |
| Jerry Lakes (0.3) | 1,338.5 | 1,339.0 / 1,339.3 | – | – | | Mile High Lakes (0.3) | 1,700.2 | 1,700.6 / 1,701.0 | – | not found | |
| Geen Lakes (0.3) | 1,628.3 | 1,628.5 / 1,630.0 | 1,626.7 | +1.6 | | Valley Glen Wetland (0.3) | 394.8 | 394.9 / 397.4 | 391.1 | +3.8 | |
| Mile High Lakes (0.3) | 1,711.3 | 1,711.1 / 1,713.4 | – | – | | Arlington Lakes (0.3) | 1,054.8 | 1,054.7 / 1,056.0 | – | not found | |
| Norman Lake (0.2) | 1,321.6 | 1,321.4 / 1,325.3 | 1,321.5 | 0.0 | | Jerry Lakes (0.2) | 1,340.2 | 1,340.7 / 1,341.9 | – | not found | |
| Children's Fishing Pond (0.2) | 381.6 | 382.0 / 382.8 | 380.1 | +1.5 | | Arlington Lakes (0.2) | 1,059.2 | 1,059.4 / 1,060.1 | – | not found | |
| McCall Lakes (0.1) | 1,033.4 | 1,033.3 / 1,035.4 | 1,033.4 | −0.1 | | Mission Creek Oxbow (0.1) | 440.7 | 440.8 / 442.6 | 441.4 | −0.7 | ~ |
| Webber Lake (0.1) | 1,276.8 | 1,277.1 / 1,277.9 | 1,278.9 | −2.1 | | Mile High Lakes (0.1) | 1,714.5 | 1,714.9 / 1,715.0 | – | not found | |
| Quarry Bay Dock (0.0) | 341.5 | 342.0 / 342.4 | 341.6 | −0.1 | |  | |  | |  | |
Remarks on the table:

- Hydraulic, Haynes and Minnow Lakes are one reservoir, called McCulloch Reservoir by the Province. They are drawn at three levels within 0.3 m of each other.
- Lambly Lake and Bear Lake are two outlines of the same water, drawn one over the other at 1,148.8 and 1,149.1 m. Cup Lake is there twice as well, at one level.
- South Bay Marina and Quarry Bay Dock are open to Okanagan Lake but are drawn at a fixed 341.5 m. They do not follow the lake.
- Robert Lake comes and goes and is not drawn as water.
- Five lakes are drawn but without the name the Province gives them, so they are not in the table: Wallace (13.6 ha), Howard, Grazer, Walroy and Beaverjack Lakes. Two small pools with a name were left out.

### The lakes with a gauge

| | Okanagan Lake | Kalamalka Lake | Skaha Lake |
|---|---|---|---|
| Station | 08NM083, Kelowna | 08NM143 | 08NM084, Okanagan Falls (outside the map) |
| Height of the gauge's zero | 340.236 m, in use on the map | **not found.** About 386.13, derived (below) | **not found.** About 335.4, derived (below) |
| Highest day of record | 3.009 on 7 June 2017: **343.25 m** | 6.322 on 4 June 2017: about 392.45 m | 3.155 on 30 August 1948: about 338.55 m |
| Lowest day of record | 0.957 on 16 April 1974: **341.19 m** | 4.587 in December 2026, not yet checked by the Survey: about 390.7 m | 1.396 on 18 April 1978, a part of a day: about 336.8 m |
| December 2026 | 1.02: 341.25 m | 4.59: about 390.7 m | 2.44: about 337.8 m |
| Drawn | live | 392.6 m, about 1.8 m above today | 341.25 m, about 3.4 m above today |

- **The Survey's service gives "ASSUMED DATUM" for all three and no zero.** The two derived zeros are working figures, not published ones. They must not go into the map as fact.
- **Kalamalka** was derived from heights in news releases of June and July 2017, set against the same days' readings. The releases were seen only as search extracts, not opened. The laser survey gives about 386.3 by another way, so 0.2 m is open.
- **Skaha** was derived from the laser survey and the readings of April 2018. It could be out by 0.1 m or more.
- Kalamalka's zero moved by 5.01 m on 1 January 1972. Older readings need that added. The lowest is then still above December 2026.
- Wood Lake's own gauge (08NM066) is closed. In 1972 it and Kalamalka's old gauge both read 0.85 at most, which fits one level for both lakes.
- Other closed gauges show how far reservoirs move: Swalwell Lake from 0.7 to 3.8 m, and Greyback Lake about 11 m, each on its own zero.
- **One step for the whole valley is a simplification.** A search extract of a 2020 flood study gives 0.33 m between the two height scales at the north end of Okanagan Lake and 0.29 to 0.30 near Vernon, where the map uses 0.24. This was not opened.

## Where water and shore do not meet

**How it was computed.** The ground's triangles near every lake were taken from the tiles, with the vertical wall that the bake hangs from the land along each shore. That wall reaches 7 m down. Two things were then measured at each level:

- **Water over dry land**: the area of ground outside the lake's outline that lies lower than the water. For small lakes, the length of shore whose edge lies lower.
- **A dry gap**: the length of shore where the foot of the wall ends above the water. One then sees under the land.

### Okanagan Lake and Skaha Lake, one level in the map

| Level | Land under water | Shore with a gap (of 261 km) |
|---|---|---|
| 341.19 m, lowest of record | 0.1 ha | 7.0 km, up to 7.3 m high |
| 341.25 m, December 2026 | 0.1 ha | 6.8 km |
| 342.0 m, at rest | 6 ha | 3.7 km |
| 342.48 m, full lake (search extract, not opened) | 41 ha | 2.8 km |
| 343.25 m, highest of record | **779 ha** | 1.6 km |

**At the highest reading:**

- **Penticton, the flat between the two lakes: about 440 ha.** This is an error of the single level. The survey has that land at about 340 m, lower than Okanagan Lake but above Skaha. The map lifted it to 343.1 m to keep it dry beside the raised Skaha Lake, and the highest water still covers it.
- **Kelowna and West Kelowna**: Green Bay (38 ha), Guisachan (31), Gellatly (25), Lower Mission (19), downtown (17), Okanagan Mission (15), the North End (15), Pandosy (12).
- **Further south**: Poplar Grove (12), Trout Creek (11), Summerland (6), Naramata (6). The list gives the larger places, not all.
- **Part of this is false.** At 350 random places away from Penticton, only 41 in 100 lie under that level in the laser survey. At those places the drawn ground is about 0.4 m lower than the survey (median).
- The map floods all ground below the level, whether or not water could reach it. It is not a flood map.

**At the lowest reading**, the gaps are at steep shores: below Garnet Valley (1.0 km), Wilson Landing (1.0), Crescent Beach (0.7), Okanagan Centre (0.6), Carr's Landing (0.5), Naramata (0.4). The ground's squares are 31 m wide, so a cliff becomes a high edge, and 7 m of wall does not reach the water.

**The beaches at the lowest reading**: 52 ha of the drawn lake bed stand dry, nearly all within 20 m of the shore. That can be right, for a beach grows as the lake falls. But the bed's shape is invented, so nobody can say how wide it should be.

**Skaha at its own level of 337.8 m, with today's ground**: no land under water, but every metre of shore more than 2 m above the lake (4.8 m in the middle), and gaps along 0.4 km. Hence level and shore together.

**The channel between them** is drawn level at 342.6 m for its whole length. It should fall by about 3.4 m.

### Kalamalka Lake and Wood Lake

| Lake and level | Shore under water | Shore with a gap |
|---|---|---|
| Kalamalka, as drawn (392.6) | 1.1 km, 0.8 of it at Oyama | **11.1 of 45.2 km**, up to 15.7 m high |
| Kalamalka, highest (about 392.45) | 1.1 km | 11.3 km |
| Kalamalka, lowest (about 390.7) | none | 20.8 km |
| Wood, as drawn (394.1) | 0.1 km | 0.6 of 17.0 km |
| Wood, at Kalamalka's highest | none | 3.0 km |
| Wood, at Kalamalka's lowest | none | 6.6 km |

Kalamalka's gaps are there **today**: on the shores of Oyama (3.8 km), Coldstream (3.6), the Commonage (2.4) and Okanagan Landing (1.0). So its walls need work, whatever its level.

### The other lakes, as drawn

Of 227 lakes with a level of their own, with 541 km of shore between them, 10 km have water over the edge of the land and 27 km show a gap. Kalamalka has 11 km of those gaps. The next worst:

- **Water over the edge**: Garnet Lake (1.1 km), Turtle Lake (1.0), Deer Lake (0.4), Greyback Lake (0.3).
- **Gaps**: Oyama Lake (2.2 km), Garnet Lake (2.1), Greyback Lake (2.0), Rose Valley Lake (1.6), Farleigh Lake (1.4).

None of these has a gauge that reports today, so the highest and lowest readings could not be tried.

### What was looked at on screen

Four views at midday light, on the development server:

- **Skaha's north shore**: beach, channel and lake meet at one level. Nothing shows that the lake should be lower.
- **Oyama**: the canal ends at the road and does not join the two lakes. The step between them is hard to see.
- **Kalamalka, a steep shore north of Oyama**: the wall hangs in the air, and water shows beneath the land. This confirms the gaps.
- **Greyback Lake**: the water climbs the narrow arm to a pool that stands higher than the lake.

## How depth is made up now

- **There is no depth in the map.** The colour of the big lakes follows the distance to land, up to 1.8 km, from `shore.bin` (`tools/bake/shore.py`, `web/src/engine/water.ts`).
- **All other lakes have one fixed colour**, whatever their size.
- **At Okanagan Lake's beaches** a bed is drawn 46 m out. `fall()` in `tools/bake/beach.py` (line 28) lets it drop 1 m in 17 for 22 m, then 1 in 9. Its own note says that this is nobody's survey.
- The deepest points in the table's last column come from the Province's lake surveys. They are single figures. They say nothing about where it is deep.

## Sources tested

"Works" means that data came back on 29 December 2026.

| Source | Result | Terms |
|---|---|---|
| **Water Survey of Canada**, `https://api.weather.gc.ca/collections/` (`hydrometric-stations`, `-daily-mean`, `-monthly-mean`, `-annual-statistics`, `-annual-peaks`, `-realtime`) | Works. Readings, 176 stations near the map. No zero heights | Read today, version 2.1.1 of the licence, at `https://raw.githubusercontent.com/ECCC-MSC/open-data/master/docs/licence/readme_en.md`: "a worldwide, royalty-free, perpetual, non-exclusive licence to use the Information, including for commercial purposes". The source must be named |
| **Province, depth contours**, `WHSE_FISH.BATH_LAKE_BATHYMETRIC_SP` at `https://openmaps.gov.bc.ca/geo/pub/wfs` | Works, but holds 26 lakes in all of B.C. and **none here** | "Access Only" |
| **Province, index of depth maps**, `WHSE_FISH.BATH_SURVEY_MAP_SHEETS_SVW` | The index works: 76 sheets here. **The sheets were not opened**: `a100.gov.bc.ca` is not allowed from here | The index is "Access Only". The sheets the Province owns are a [set of their own](https://catalogue.data.gov.bc.ca/dataset/1427d389-cd21-4fe2-8ed9-282d9bdcb7e2) under the Open Government Licence - British Columbia. Its table was read: 69 sheets of 47 lakes in the Okanagan's watershed, the big lakes among them |
| **Province, lake surveys**, `WHSE_FISH.FISS_LAKE_SURVEYS_SVW` | Works: deepest and mean depth for about 65 lakes here. One entry for Skaha (183) was left out: it looks like feet | [Open Government Licence - British Columbia](https://catalogue.data.gov.bc.ca/dataset/lake-inventory-surveys) |
| **Province, lake list**, `WHSE_LAND_AND_NATURAL_RESOURCE.EAUBC_LAKES_SP` | Works: elevations in whole metres | "Access Only": not to be used, not even as a level |
| **Freshwater Atlas**, `WHSE_BASEMAPPING.FWA_LAKES_POLY` and `FWA_MANMADE_WATERBODIES_POLY` | Works: outlines and names, 647 lakes. No level, no depth | [Open Government Licence - British Columbia](https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-lakes) |
| **Province, dams**, `WHSE_WATER_MANAGEMENT.WRIS_DAMS_PUBLIC_SVW` | Works: 219 dams, 178 in use | [Open Government Licence - British Columbia](https://catalogue.data.gov.bc.ca/dataset/bc-dams) |
| **Federal laser survey**, HRDEM Mosaic, `https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/2_3-mosaic-1m-dtm.tif` | Works: the surface of 158 named waters. Not flown in much of the east. **No depth**: it sees the top of the water | Open Government Licence – Canada, as in `cities/kelowna/registry/sources.json`. The text was not opened today |
| **Laser survey through the water** (Okanagan Basin Water Board, flown July 2021: Okanagan, Kalamalka, Wood, Ellison, Skaha) | **Not opened**: `www.obwb.ca` is blocked. A search extract gives a target depth of 10 m | **Not known.** Whether it can be downloaded: not known |
| **Overture Maps, OpenStreetMap** | In use for outlines. No level, no depth | As in the registry |

**The Province's terms.** Each set was looked up in the Province's catalogue on 29 December 2026, after the user had allowed that address. The service gives out data whatever its terms, so an answer from it is no permission.

**Shorelines.** The outlines in use agree with the Freshwater Atlas: half the points along Okanagan, Kalamalka, Wood, Skaha and Swan Lakes lie within 2 m, and nine in ten within 10 m. There is no reason to change the source.

**In short:** levels have a source (the laser survey) for 158 waters. Depth has one source that may be used, on paper: the open depth maps.

## One level for each lake, one function

Today about fifteen files ask for a lake's level, each in its own way. Some take the live level of Okanagan Lake, some the fixed 342, some the baked water. The card of a place in the hills, for example, tells its height "above the lake" and means Okanagan Lake, wherever it is (`web/src/live/outdoors.ts`, line 97).

**The list.** `city.json` gets `lakes`: for each lake its name, level, basis ("gauge", "surveyed" or "estimated"), source and date, and, where known, a gauge and its zero. The present `lake` stays as it is: it names the water that moves with the live reading.

**In the bake**, `lake_level(name)` in `tools/bake/geo.py`. It gives the listed level, or nothing, and then today's rule applies. It is used by `bake.py`, `beach.py`, `shore.py`, `outdoors.py` and `cities/kelowna/bake/terrain.py`.

**On the page**, `levelAt(x, z)` beside `water()` in `web/src/engine/tiles.ts`. It gives the live level on the moving water and the baked level on any other. It is used by the docks, boats, fleet, labels, cards and camera.

**Boston does not change.** It has no `lake` and would have no `lakes`, so both functions answer as now, and its sea follows the tide as now. The proof for each step: the Boston tests pass, and a Boston bake before and after gives the same files.

**Shared interfaces.** SI-09 (water and lake level) is this function. SI-04 (height of the ground) is touched wherever a shore moves. SI-06 (settings of the bake) gets the list. No new ground type or prop is needed (SI-05). See [PRODUCT-DEPENDENCIES.md](PRODUCT-DEPENDENCIES.md).

## Small steps, in order

**Each step needs a yes of its own**, and each release another.

**Built on 30 December 2026 ([Q101](WORK-QUEUE.md#q101)): step 9, and of step 2 what the page tells.** `lakeBy()` in `web/src/live/shores.ts` says which lake a place is near, within 5 km of its shore, and how high that lake stands. The coarse outlines are `shores` in `city.json`. A card names the lake its height is above; in the hills, and near Skaha Lake, only the height above the sea is told. The marinas of Skaha, Kalamalka and Wood lakes no longer show Okanagan Lake's reading. **Not changed, on purpose:** docks and boats still ask the tile for the water it draws. Kalamalka Lake is drawn 1 m too high, and a dock at its true level would lie under water. That part of step 2 goes with steps 4 and 6.

| Step | Files | Interfaces | Map release |
|---|---|---|---|
| 1. The list and the function in the bake, with no lake entered. Nothing looks different | `shared/city.ts`, `tools/bake/geo.py`, `tools/bake/bake.py`, tests | SI-06, SI-09 | no |
| 2. The function on the page, used by all who ask. "Above the lake" only where it is true | `web/src/engine/tiles.ts`, `web/src/live/docks.ts`, `fleet.ts`, `outdoors.ts`, `web/src/main.ts`, `web/src/ui/app.ts` | SI-09; `main.ts` and `app.ts` have an owner while Q006 is open | no |
| 3. Greyback and Garnet Lakes level | `cities/kelowna/city.json` | SI-09 | yes |
| 4. Kalamalka and Wood Lake at one level with the channel at Oyama, on the new ground round Vernon | `city.json`, `cities/kelowna/bake/terrain.py` | SI-04, SI-09; settle with WS-VERNONGROUND | yes |
| 5. Walls that reach the water at steep shores | `tools/bake/bake.py` | SI-04 | yes, with step 4 |
| 6. Skaha Lake as its own water: level, shore, beach, docks and a channel that falls. **Built by [WS-SKAHA](workstreams/WS-SKAHA.md), live with its map release.** The shore on Penticton 1 is not surveyed: it keeps the elevation tiles' heights, without the 4 m the map had added | `city.json`, `terrain.py`, `bake.py`, `beach.py`, `shore.py`, and `cities/kelowna/tests/kelowna.test.ts` (line 22 asked for the opposite) | SI-04, SI-09; settle with WS-BEACHES | yes |
| 7. The other surveyed lakes, largest first. The ground round them has to move with them | `city.json`, `terrain.py` | SI-04, SI-09 | yes, some at a time |
| 8. Kalamalka and Skaha follow their gauges, once their zeros are published figures | `cities/kelowna/adapters/env/water.ts`, `web/src/engine/water.ts`, `props.ts`, `shallows.ts` | SI-09 | no, after 4 and 6 |
| 9. A line on the page that depth and lake beds are estimated | `cities/kelowna/city.json` or the page's text on sources | none | no |
| 10. Depth, from the open depth maps | to be planned then | SI-05, SI-09 | yes |

Steps 4 and 6 are [OPP-103 and OPP-202](GEOGRAPHIC-OPPORTUNITIES.md) and [OPP-701](regions/penticton.md#opp-701--skaha-lake-at-its-own-level).

**A caution for WS-VERNONGROUND.** On 29 December its branch held only its register entry, with no change to the ground yet. When the ground at the shores of Kalamalka and Swan Lakes changes, the present rule will move those lakes with it. Steps 1 and 4 prevent that.

## What was not done

- No bake and no change to the application. The steps are untested.
- The zeros of the Kalamalka and Skaha gauges, the sheets of the depth maps and the 2021 survey were not opened.
- Lakes without a laser figure (67 with the Province's figure only, 8 with none) have no sound level yet.
