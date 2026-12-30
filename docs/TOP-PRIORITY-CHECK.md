# The five items of the highest priority: what is really left

Q120 of the [work queue](WORK-QUEUE.md#q120): MAP-001, MAP-002, MAP-003, MAP-050 and MAP-051 of the [product backlog](PRODUCT-BACKLOG.md), checked on 30 December 2026 against `main` as it was at `75d82b7`.

**In short.** All five are built and live. Of their 24 criteria 20 are met, 3 partly, and 1 is open.

| Item | Met | Partly | Open | Can the user accept it now? |
|---|---|---|---|---|
| [MAP-001](#map-001-search), search | 4 | 1 | 0 | yes, with one small gap in a list |
| [MAP-002](#map-002-layers), layers | 5 | 0 | 0 | **yes** |
| [MAP-003](#map-003-cards), cards | 5 | 0 | 0 | **yes** |
| [MAP-050](#map-050-how-fresh-it-is), how fresh it is | 4 | 0 | 0 | **yes** |
| [MAP-051](#map-051-measured-or-guessed), measured or guessed | 2 | 2 | 1 | no: the test with visitors has not been held |

The check changed no status: only the user sets an item to `complete`, and did so for MAP-002, MAP-003 and MAP-050 the same day. The parts they were built in (Q004, Q005, Q006, Q033, Q094, Q095, Q096) were each accepted by the user already.

**How this was checked.** By reading the code and running the tests, not by looking at the page again. The tests ran on `040d95e` with this branch's changes; what `main` got after that is WS-CYCLING's fourth layer and its key. *Test* means that a test holds it and passes today. *By hand* means that somebody tried it once and wrote it down; nothing would notice if it broke.
The new layers and cards are switched on for Kelowna only, by `layers` and `cards` in its `city.json`. That is as the items were agreed; where a criterion speaks of every city, it is judged for every city.

## MAP-001, search

| Criterion | | Evidence | What is left |
|---|---|---|---|
| Every layer that holds named things is found by search, or listed as left out with the reason | partly | The list is in [SEARCH-QUERIES.md](SEARCH-QUERIES.md#what-is-found-and-what-is-not); what search is given is `things()` in `web/src/ui/app.ts` | Layers that came after the list are neither found nor named in it: highways and buses between towns as lines, cycling routes, watersheds and divides, the edge of the farmland. Either five lines in the list, or watersheds in the search. Small |
| At least 30 typical queries, agreed beforehand, find the right thing among the first three | met | 44 queries, held by `cities/kelowna/tests/search.test.ts`. Run today on an installed map (`7613a7fb88`, built 30 December): all pass. GitHub has no map and skips them | They were written by the builder and put to the user afterwards, with the result, not agreed beforehand. The user accepted Q006 on 29 December. Whether that is enough is theirs to say |
| Each result shows its kind, and its area where two share a name | met | Test: `tests/search.test.ts`, "says what each is, and where it is when others have its name" | nothing |
| Works by keyboard alone and on a phone | met | By hand: [the keyboard audit](ACCESSIBILITY-AUDIT.md) of 29 December, with its findings on search mended by Q073; [the phone review](PHONE-FAULTS.md) searched by touch on three imitated phones | The user has tried the site on a real phone, but no note says that search was part of it |
| Boston and Seattle search as before | met | Test: `tests/search.test.ts` holds the rules for any city, and runs for Boston and Seattle on GitHub. The search is the shared one, so they gained misspellings and kinds too | No list of queries for their maps |

## MAP-002, layers

| Criterion | | Evidence | What is left |
|---|---|---|---|
| Every layer on the map can be found and switched in one place | met | Test: `tests/layers.test.ts` holds the list of each city (`cities/*/tests/layers.txt`) and that a layer can be added only where the test looks; the filter is held by `tests/layer-list.test.ts` | nothing. The ground, buildings and names of places are no layers and have no switch there |
| Each layer states its source and its basis, and its freshness or "not known" | met | Test: `cities/kelowna/tests/trust.test.ts`, "answers for every layer that has something here"; `web/src/ui/layers-panel.ts` shows it | nothing for Kelowna. The other cities keep the plain list |
| Saved choices of returning visitors survive the change | met | Test: `tests/layer-choices.test.ts`, "is kept for a layer that has not come yet"; `tests/layer-list.test.ts`, "what was saved for it stays" | nothing |
| A new layer can be added without editing the panel | met | [ADDING-A-LAYER.md](ADDING-A-LAYER.md); the panel knows no layer by name. Four cycling layers and the farmland came in this way since | nothing |
| Other cities keep the layers and names they have | met | Test: `tests/layers.test.ts` with the lists of Boston, Seattle and Toronto | nothing |

## MAP-003, cards

| Criterion | | Evidence | What is left |
|---|---|---|---|
| Every selectable feature opens a panel with the same structure | met | Test: `tests/card.test.ts`, "has one order for a live thing and for a place"; `tests/place.test.ts`, "has one order, whatever the place is". One function lays them all out: `laid()` in `web/src/ui/place.ts` | nothing for Kelowna. The other cities keep their cards for live things, events and buildings |
| Basis and source are shown on each, or "not known" | met | Test: `tests/card.test.ts`, "has basis, age and source, and says what is not known", "tells of every landmark how it is known" | A landmark that names no page of its own says "one or more of" the landmark sources. MAP-064 is about that |
| The picking order is written down and tested | met | [ARCHITECTURE.md](../ARCHITECTURE.md#what-a-click-selects); test: `tests/pick.test.ts` holds the text and the code together | nothing |
| Overlay lines and areas that are drawn can be identified, or are listed as not selectable | met | Lines open a card since Q096 (test: `tests/overlays.test.ts`, "opens the nearest line that is on"). The rest is listed in ARCHITECTURE.md; test: `tests/pick.test.ts`, "leaves out no layer of any city" | The pipes stay closed until the user decides PD-05. They are listed, so the criterion is met |
| Keyboard focus enters and leaves the panel predictably | met | By hand, since Q073: a panel takes the keyboard when it opens and gives it back when it closes. A redrawn card keeps it (test: `tests/place.test.ts`) | Opening and closing are held by no test, as [WS-REACH](workstreams/WS-REACH.md) says. No screen reader was tried |

## MAP-050, how fresh it is

| Criterion | | Evidence | What is left |
|---|---|---|---|
| Every layer shows an age or "not known" | met | Test: `tests/trust.test.ts` and `cities/kelowna/tests/trust.test.ts`; shown under each layer | nothing for Kelowna. The other cities show ages on cards only |
| Baked data shows the year it describes | met | Test: `cities/kelowna/tests/trust.test.ts`, "says what time it describes, if it is baked: null where nobody knows" | For some sources nobody knows, and the page says so |
| Limits for "late" are written for each source | met | Test: the same file, "says when it is late, if it is live": each live source of Kelowna has a limit | The user wants the limits looked at again at the end of January 2027 (D4 of [DATA-TRUST.md](DATA-TRUST.md)). The other cities have none, and go by what the server says |
| A stopped feed is visible without opening a card | met | Test: `tests/feeds.test.ts`, "names one feed that has stopped"; the line at the foot of the page | nothing |

## MAP-051, measured or guessed

| Criterion | | Evidence | What is left |
|---|---|---|---|
| One written list of terms with their meaning | met | `shared/known.ts`: observed, recorded, estimated, scheduled, historical, simulated; test: `tests/known.test.ts` | nothing |
| Every layer and card uses it | partly | Kelowna: yes. Tests: `cities/kelowna/tests/trust.test.ts`, "says how what it shows is known"; `cities/kelowna/tests/words.test.ts`; `tests/card.test.ts` | The cards of the other cities still take their words from an older list of five, `BASIS` in `web/src/ui/app.ts`: "Scheduled, not confirmed", "Historical record", and no "recorded". Small |
| Told apart without colour alone | met | Each has a sign of its own beside its word; test: `tests/known.test.ts`, "each have a sign, a word and a meaning of their own" | nothing |
| A new visitor can say which of ten examples are measured, in a small test | **open** | The ten examples and their answers are ready in [DATA-TRUST.md](DATA-TRUST.md#ten-examples-for-the-visitors) | **The user's to hold.** Recommended there: five people who have not seen the map, passed when each gets 8 of 10 (D8). An agent cannot stand in for them |
| Works in every city | partly | The words are in the engine, About lists them in every city, and `tests/known.test.ts` runs for each | As above: the older words on the cards of the other cities, and no basis under their layers |

## Small gaps, none mended here

Each needs a yes of its own.

1. **The list of what search leaves out** (MAP-001): add the lines between towns, cycling routes, watersheds, divides and the farmland, or let search find the watersheds. A document, or a few lines in `app.ts`.
2. **One list of words in every city** (MAP-051): let `BASIS` in `web/src/ui/app.ts` take its words from `shared/known.ts`. A few lines; it changes the words on Boston's, Seattle's and Toronto's cards.
3. **A test for the keyboard's way in and out of panels** (MAP-003): today only tried by hand.

## What the user can do

- **Accept MAP-002, MAP-003 and MAP-050** as they are. *Done: accepted by the user on 30 December 2026.*
- **Accept MAP-001**, either as it is, or after gap 1. Recommended: after gap 1: it is small, and closes the criterion fully.
- **MAP-051**: hold the small test with five people, or say that the item is complete without it. Recommended: hold it, because it is the only proof that visitors read the signs as we mean them.

## Outdated notes in the backlog

"What exists today" said "not yet on main" of 22 items whose work is live. For each, the entry of its workstream says that it is on main, and the files are there. Put right on 30 December 2026: 9 of [WS-TEN](workstreams/WS-TEN.md) (pull request 61, live since 29 December), 12 of
[WS-TOOLS](workstreams/WS-TOOLS.md) (pull requests 89 and 93, live since 30 December) and MAP-061 of [WS-VISITOR](workstreams/WS-VISITOR.md) (pull request 65; there the entry was never brought up to date, and the queue and the code show it).
MAP-061 and MAP-063 also said that no real phone was tried: the user has tried both and accepted them (Q060, Q088). MAP-018 said that the cards of WS-BEACHES were on its branch; they are on main.
What WS-WORLD proposed came to main while this was written (pull request 108), with its own notes.
