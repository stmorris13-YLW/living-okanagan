# Product vision

**Living Okanagan becomes a living digital twin of the Okanagan Valley: one place where the people who live here and the people who visit can see the region as it is, understand how it works, and explore it with pleasure.**

Decided by the user on 25 December 2026 (UTC): the vision is a digital twin, for residents and visitors alike, with a balanced ambition. What follows from it is in the [backlog](PRODUCT-BACKLOG.md), what depends on what in the
[dependencies](PRODUCT-DEPENDENCIES.md), what comes next in the [work queue](WORK-QUEUE.md), and where in the valley it is
needed in the [geographic programme](GEOGRAPHIC-PROGRAMME.md).

## What we mean by a digital twin

A model of the real valley that has its true shape, is kept in step with it by real readings, remembers its past, and says how well it knows each thing.

It is not a control system, a forecast, or a promise that everything on the screen is measured. Much of it is estimated or representative, and will stay so. The twin grows more faithful as data is found, not by hiding what
is missing.

**Where it stands** (`main`, 25 December 2026): 100 km of the valley from Vernon to Penticton and up to Big White, with real terrain; live buses, aircraft, weather, water, snow, air, fires and roads from more than 50 instruments and 18 cameras;
a century of wildfire; Kelowna's water and drain pipes; much of Kelowna up close, from Knox Mountain and downtown to Mission Creek and Kettle Valley; golf courses, trails, courts, docks and makers of wine, beer and cider with a card each; and two tours. **What it did not have then**: historical maps, building
records, water quality, flood maps, a layer of development projects, or close detail outside parts of Kelowna.

**Added since** (`main`, 30 December 2026): the quality of the lakes' water, watersheds, bus stops, farms and orchards, City trees, Kelowna's cycling network, photographs, places to stay, long records of the weather, and how each thing is known; landmarks in Penticton, Vernon and West Kelowna. **Still missing**: historical maps, building records, flood maps, a layer of development projects, and close detail in most places outside Kelowna. Those are ambitions in the [backlog](PRODUCT-BACKLOG.md), not features.

## Who it is for

Both are primary. Neither is served by making the other's map worse.

| | Residents | Visitors |
|---|---|---|
| Come to | see what is happening now, understand their area, settle a question | find out what is here, plan a day, look around |
| Come | often, for a minute | once or a few times, for longer |
| Need first | conditions, facilities, their own neighbourhood, saved places | landmarks, beaches, trails, wineries, a guided start |
| Will not forgive | wrong or old information about a place they know | not knowing where to begin |
| Both need | a quick start on a phone, honest labels, words that need no expert knowledge | |

## Four dimensions

| Dimension | It means | It has gone wrong when |
|---|---|---|
| **Practical utility** | people can find, understand and use the region with it | it is beautiful and nobody can find the library |
| **Geographic accuracy** | land, water, buildings, networks and nature are as true as available data permits | something is invented where data was missing, and not marked |
| **Regional intelligence** | environmental, historical, infrastructure and community information makes sense in its place | there are numbers without meaning, or meaning without evidence |
| **Visual experience** | terrain, light, season and story make exploring a pleasure | effects hide the information, or shut out slower devices |

## What we want to come of it

1. A resident answers an everyday question about conditions or places faster than by searching several official sites.
2. A visitor who has never been here finds something worth going to in the first few minutes.
3. Anyone can tell what is measured from what is estimated, and find out who says so.
4. Every community on the map is recognisable to the people who live in it, not only Kelowna.
5. People understand something about the valley they did not know: why the hills are white and the shore is not, how a burned slope recovers, where the water goes.

## Principles

1. **Never invent.** A gap is shown as a gap, or filled with something marked as representative.
2. **Say how it is known.** Observed, estimated, scheduled, historical, simulated and representative stay apart, always.
3. **Useful first, then beautiful, and both before it ships.** See [the balance](#the-balance).
4. **The whole valley.** New capabilities are designed for the region, even when data exists only for one city. Uneven coverage is stated. Where to go next is decided place by place, in eight [regions](GEOGRAPHIC-PROGRAMME.md#the-eight-regions), and not by population alone.
5. **Extend what is there.** One search, one layer panel, one card, one registry. No second version of anything.
6. **Official sources speak for themselves.** We link to warnings, orders and closures, and do not restate them as our own.
7. **People are not data.** No names of private persons, no tracking of individuals, nothing that points at a private home.
8. **It works on an ordinary phone.**
9. **A failed source never takes the map down.**
10. **The engine names no place.** What is particular to the Okanagan stays in `cities/kelowna/`, so other cities are unharmed.

## Data: confidence, provenance, freshness

Every piece of information should answer three questions, wherever it is shown.

| Question | What is shown | Today | Work |
|---|---|---|---|
| **How is it known?** | its basis, in one agreed set of words | cards say so; layers use free notes; the map surface does not | MAP-051, MAP-052 |
| **Who says so?** | the source and its terms | every feed and baked source is in the registry; features do not all point to theirs | MAP-049 |
| **How old is it?** | when it was observed, or the year it describes | live things show an age; baked data does not | MAP-050 |

If an answer is missing, the words are "not known". An old reading is never shown without its age. A preview, a scenario or a past year is marked for as long as it is on the screen. Confidence is given by area and layer with a reason,
never as one score for the whole map.

## The balance

When usefulness and spectacle pull apart:

- An enhancement needs a purpose for a resident or a visitor that fits in one sentence. "It looks impressive" counts, for work that has first shown it harms neither truth nor speed.
- If a visual effect makes information harder to read, the information wins, or the effect can be switched off.
- If accuracy costs beauty, accuracy wins for anything a person might act on: shorelines, trails, conditions. For anything else, a representative picture is fine when it says so.
- Foundations (P0) come before advanced experiences (P3), however tempting.
- Work on usefulness and work on experience take turns in the queue, so that neither starves.

## What the vision asks of new work

Before an item is proposed or built, it should be able to answer:

1. Which part of the real valley does this make truer, clearer or more useful?
2. For residents, visitors, or both?
3. Is it kept in step with reality, and if not, how does the visitor know its date?
4. Does it work across the region, or say where it does not?
5. Does it build on the shared search, layers, cards and source records?
6. What does it cost in speed, traffic and upkeep, and who keeps it true next year?

## In scope, and not

**In scope**: the area on the map now, from SilverStar, Vernon and Lumby to Penticton and Skaha Lake, and east to Big White; public information about places, nature, infrastructure and history; use in a browser on phones and computers.

**Not in scope**, unless the user decides otherwise:

- navigation, routing and trip planning
- emergency, evacuation, health or safety advice
- forecasts and predictions of our own
- property values, ownership, or anything about private persons
- infrastructure detail that its owner restricts
- advertising, sponsored placement, booking and sales. Some sources also forbid commercial use
- accounts and visitors' own content
- photographs of streets
- a larger map. The user decided otherwise once, on 26 December 2026: 9 km more to the north, for SilverStar (Q016). What limits it is in [KELOWNA.md](KELOWNA.md)

## Assumptions

Not verified. Each is to be confirmed or dropped by the item that relies on it.

- Enough open data exists outside the City of Kelowna to make the rest of the valley worthwhile. MAP-010 begins to test this; until then the [register of opportunities](GEOGRAPHIC-OPPORTUNITIES.md) marks such sources as leads.
- The present renderer can carry the planned detail on a mid-range phone. MAP-053 and MAP-054 test it.
- The project stays personal and non-commercial, as the README says.
- One person decides on product, publication and maps, and agents do most of the building. The process is sized for that.
- Stories and names of the syilx Okanagan people are used only as their own public sources offer them, and with permission where a story is theirs to tell. How to ask is open (PD-09).

## How we will know

Measures, not targets. No baseline exists for most of them, and none is claimed. Targets are set by the user once there is one.

| Dimension | Measure | Where it would come from |
|---|---|---|
| Utility | share of an agreed list of everyday questions the map answers correctly; time a new person needs | a short test with a few people, repeated |
| Accuracy | grade of each of the 111 areas in the coverage audit; faults reported and fixed | MAP-010, issues |
| Intelligence | share of layers with source, basis and age shown; share of feeds that are well | registry, `/api/sources`, MAP-049 to MAP-051 |
| Experience | frame time and first load on fixed views; what new visitors say | MAP-054, the same short test |
| Balance | finished work by dimension, and by [region](GEOGRAPHIC-PROGRAMME.md#the-eight-regions) | the work queue |
| Trust | how many of ten examples a new visitor correctly calls measured or estimated | MAP-051 |

Counting visits would need the user's decision first (PD-11).

## Changing this

The vision, the audiences and the exclusions are the user's. An agent may propose a change, with the reason, and does not make it.
