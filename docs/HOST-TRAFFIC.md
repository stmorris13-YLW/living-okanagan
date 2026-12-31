# What the site costs its host

Q126 in the [work queue](WORK-QUEUE.md), for MAP-053 and PD-10. An assessment: it changes nothing on the site. Measured on 31 December 2026 (UTC), on `dba007f` with the map `bf6e420a76`.

**In short.** At the pace of the last week the site sends about 8 GB a month, and the plan includes 5. Going over costs cents if the host has a payment method, and stops the site until the next month if it has not. The surest answer is a payment method; the cheapest is to stop testing on the live site. The largest saving in the page is one file: the full heights of the land, 7.0 of the 10.2 MB of a first visit.

## What the plan says

Read on 31 December 2026 on Render's pages on [traffic](https://render.com/docs/outbound-bandwidth), [prices](https://render.com/pricing), the [free plan](https://render.com/docs/free) and [caching](https://render.com/docs/web-service-caching).

- 5 GB a month are included, then US$0.15 for each GB. What is not used does not carry over.
- Without a payment method the services stop until the month ends. Two of the pages word this differently; both end in a site that is down.
- Whether a spending limit can be set for traffic is **not known**: the pages speak of one for builds only.
- The host's own cache is not offered on the free plan, and a static site counts against the same 5 GB.

## What was sent

The host's own figures, 23 to 30 December 2026, in MB by day (UTC): 206, 93, 516, 79, 2, 28, 460, 714. **About 2.1 GB in eight days**, so about 8 GB in a month of the same.

Who fetched it is not known: the free plan gives neither requests nor their addresses. The busiest hour, 285 MB, followed a new map on 30 December. **Much of it is probably our own looking after releases, not visitors** (inference). The audit of 30 December alone took about 234 MB.

## What a visit weighs

Counted byte by byte between the built page and its server on one machine, in Chromium, one run of each. Live feeds were off, but for the last row, which is the live site itself.

| | Computer, 1280 × 800 | Phone, 390 × 844 |
|---|---|---|
| A first visit, nothing touched | **10.2 MB** | **10.1 MB** |
| of it the full heights, `height.bin` | 7.0 | 7.0 |
| of it lists, photos, coarse heights, fine ground | 1.2 | 1.2 |
| of it the program | 1.0 | 1.0 |
| of it the squares of the map in view | 1.0 | 0.8 |
| Coming back, with the browser's store kept | **0.03 MB** | not measured |
| Flying to ten places in the valley, on top of the first visit | **14.7 MB** | 14.6 MB |
| Live data for an hour, page left open | about 0.9 MB, from 40 seconds in one evening | not measured |

- **5 GB is about 490 first visits, or 200 with a tour of ten places** (worked out from the table).
- Coming back is almost free, because files carry the map's version and are kept for a year. **A new map makes every visitor fetch all of it again.** By the history of `cities/kelowna/tiles.env`, 20 different maps reached main from 23 to 30 December 2026.
- A window without a store, such as a fresh browser in a container, pays the whole price each time. That is how agents look at the live site.

Over the plan, a first visit costs about US$0.0015, and a thousand of them US$1.50.

## What can be done

| | What | Saves | Costs | Needs |
|---|---|---|---|---|
| A | **A payment method at the host** | nothing, but the site no longer stops | about US$0.45 a month at today's pace | the user |
| B | **Look at a build of one's own, not at the live site**, but for the last look after a release | probably most of today's traffic (inference) | nothing | **agreed by the user, 30 December 2026**, and in the working rules (`CLAUDE.md`) |
| C | **Fetch the full heights in blocks, where the visitor looks** | up to 7.0 MB of 10.2 for who stays far out or in one town; nothing for who flies the whole valley | days of work in the ground's code, for every city (SI-04) | an item of its own, and a trial first |
| D | Round the heights to 0.25 m | 1.7 MB of each first visit | ground less true than it was surveyed | not recommended |
| E | Pack the same heights better | **nothing**: three other ways of packing and a stronger packer were tried, and none was smaller | | dropped |
| F | Fewer map releases, several changes in each | a whole first visit for each returning visitor and release | waiting longer for a change | the map-release owner |
| G | Put the map's files at a host without a limit | nearly all of it | another service to keep; a change in the server and in the page's safety header | **not assessed**: the terms of two such hosts could not be read from here |

**Recommended: A now, B from now on, and C as the next step only if visitors, and not we, bring the traffic over 5 GB.** Until the host's figures are seen for a week with B in force, nobody can tell. The limit for a first visit, 10.5 MB, [stays](PERFORMANCE.md#limits).

## Not checked

A real phone and a slow line. What a long visit fetches when somebody zooms far in. Tours with sound and pictures. Whether the browser's store holds the map for weeks on a phone.
