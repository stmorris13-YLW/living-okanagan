# Keyboard and screen reader: who cannot use the map, and what to mend first

An audit for MAP-056, Q057 in the [work queue](WORK-QUEUE.md), made on 29 December 2026 on `main` at `0fece56`. Nothing of the page was changed for it.

The page was also run as `WS-TEN` rebuilt it (`01b44c1`), with a new layers panel and more, on `main` since later the same day (`dde8f55`). **Every finding below was there too**, except that the instruments panel has gone and
with it finding 9. So the list holds for the page as it is now.

## In short

- **Much already works.** Every button has a name. Search, layers, cards and the camera all work from the keyboard, and search finds courts, webcams and gauges as well as places. A search with no result is announced. The interface stands still for those who ask for less motion. At a width of
  320 pixels, which is a page enlarged four times, nothing runs off the side.
- **The first screen is the worst one.** The notice covers the map, but a keyboard starts behind it, on links that cannot be seen to matter, and a screen reader is not told that a question is waiting.
- **The place is lost each time a panel opens or closes.** Someone who cannot see the screen must begin again from the top.
- **The faintest text is too faint everywhere**, at 3.2 to 3.5 to 1 where 4.5 is asked. One value in the style sheet mends most of it.
- **Five small repairs (1, 2, 3, 4 and 8) clear every fault of the first level but one.** The sixth, a list of what is in view (7), is a piece of work of its own. None needs a map release.

## The standard

WCAG 2.2, levels A and AA. The backlog suggests it and nobody has decided it. **Our recommendation: aim for it**, and say so on the page only when the list below is done and a person who uses a screen reader has tried the page.

## Findings

Rated by who is stopped: **high**, someone cannot go on or is misled; **middle**, it costs them much; **low**, it is a nuisance.

| # | Finding | How it shows | WCAG | Rating | Mending |
|---|---|---|---|---|---|
| 1 | The first notice is not a dialog | It has no role, takes no focus and does not hold it. The first Tab goes to "Living World" in the foot of the page, then to the tools behind the veil. "I agree" was not among the first eight stops | 2.4.3 A, 4.1.2 A | **high** | `role="dialog"`, `aria-modal`, a name; focus on it when it opens; what is behind made `inert` |
| 2 | The focus is lost when a panel opens or closes | After Enter on "Layers" the focus is on nothing, and the next Tab goes to "Places", not into the panel. After Escape, or after "I agree", it is on nothing again | 2.4.3 A | **high** | focus the panel's heading when it opens; give the focus back to the button when it closes. Cards of places already take the focus |
| 3 | A tool does not say whether its panel is open | The buttons in the rail have no `aria-expanded` | 4.1.2 A | middle | add it, with `aria-controls` |
| 4 | Single letters are commands and cannot be switched off | `L`, `P`, `I`, `T`, `M`, `H`, `U`, `N`, `/` and `?`, and the camera's `W`, `A`, `S`, `D`, `Q`, `E`, `R`, `F`, `-` and `=`, act wherever the focus is, outside a text field. A person who speaks to the computer sets them off by talking | 2.1.4 A | middle | a switch in Settings, "Keyboard shortcuts", for both sets of letters (`main.ts` and `camera.ts`); the arrow keys may stay |
| 5 | The faint text is too faint | Times, sources, the names of rows and of switches: 3.5 to 1 at night, 3.4 over green land, 3.2 over snow. The other text is well above 4.5 in all three | 1.4.3 AA | middle | `--faint` in `style.css` from 40% to about 55% |
| 6 | No ring round the search field | It shows its focus by the colour of a hairline alone | 2.4.7 AA | low | the ring that everything else has |
| 7 | Nobody can ask what is in view | Search finds places, courts, webcams and gauges by name, and the layers panel follows buses and aircraft. But one must know what to ask for: the scene has a name, "Live three-dimensional map of Kelowna", and nothing that says what is on it | 1.1.1 A | middle | a panel "What is near here", from the list that `/api/near` already gives. It is the list form of the map that MAP-056 asks for |
| 8 | Three buttons are read out differently from what they show | "Buses & shuttles", "Aircraft" and one more: the number they show is missing from the name | 2.5.3 A | low | put the number in the name |
| 9 | One link is 23 pixels high instead of 24 | the last line of the instruments | 2.5.8 AA | low | one pixel; gone on `main` since `dde8f55` |
| 10 | The page has no main region | A screen reader cannot jump to the content, and much lies outside any region | advice | low | `<main>` round the stage |
| 11 | The camera flies even when less motion is asked for | The interface and the radar respect the setting. The engine's camera does not ask for it: flights to a place, tours and ambient mode move as for everyone | 2.3.3, advice (AAA) | middle | jump instead of flying. Ambient mode is only ever started by hand |

**Added on 29 December 2026:** the marks of the bus stops and the creeks (1,814 cards, Q062 and Q065) are not in the search, so a keyboard cannot reach their cards. It belongs to number 7, rated middle. A shared link does not carry these cards either; the page says so when the link is made. **Mended with Q072:** search finds both, and a link opens their cards.

**Mended on 29 December 2026 (Q073):** 1, 2, 3, 6 and 10. The first notice is a dialog that the browser itself keeps the keyboard in; Escape does not answer it. A panel gives the keyboard to its name when it opens and back to its button when it closes, also after "I agree", and a panel that is drawn again leaves the keyboard where it was. The buttons say whether their panel is open. The search field has the same ring as everything else. The stage is the page's main region, and the compass and the scale are in a region of their own. Walked again with the Tab key and axe-core on a computer (1200 × 800) and a phone (390 × 844): neither finds any of the five. Since 30 December the arrow keys no longer move the map behind the notice, nor while a chart or a list of results uses them. No test runs the page itself: the notice, the way of the keyboard in and out of panels and the open state of buttons were tried by hand and with `tools/dev/access.mjs`.

**Mended on 29 December 2026 (Q074):** 5. The faint text went from 40% to 58%, in the green picture mode too. Every line of text in every panel and on cards of six kinds was measured against the pixels really behind it, by day, by night and over snow, on a computer and a phone: 607 and 337 kinds of text, none under what it needs, the faint text 4.5 at its lowest (over snow). The credits, the name of the site and the feed lie on the open map, not on a panel, and failed over snow (2.0 for the credits): the shade behind them is stronger now. A layer with nothing in it is no longer shown at half strength; its count says so.

**Mended on 29 December 2026 (Q075):** 4, 8 and 11. Settings has a switch, "Keyboard shortcuts": off, no letter and no sign does anything, the arrow keys still move the map, the tools are named without their keys, and the choice is kept. The buttons that follow the things of a layer have their number first in their name. For whoever asks for less motion the camera is at once where it goes: flights to a place and the stops of a tour did that on `main` already; now also what is followed, and the picture's shift beside a card. Ambient mode shows still views, one after another, and does not turn. The flight along a golf course is left as it is: it is nothing but motion, and only its own button starts it.

## The order we suggest

1. **1, 2, 3, 6 and 10 together**, a small change, first of all: they open the page to a keyboard and a screen reader.
2. **5**, one value, with a look at every panel by day, by night and over snow.
3. **4, 8 and 11**, small.
4. **7**, medium, as its own item.

## How it was tested

- `axe-core` 4.14.1 on ten states of the page: the notice, the map, search with results, layers, places, instruments, time of day, about, settings, and the card of a place; on a desktop (1200 × 800) and on a phone (390 × 844).
- A walk with the Tab key through the start, the map, the search, the layers and a card, noting what has the focus, whether its ring shows, and where Escape leaves it.
- Contrast worked out from the colours in `style.css`, over a dark night, green land by day and snow. `axe-core` cannot judge text over a drawn scene and says so.

`tools/dev/access.mjs` does the first two again, against a page that is running. It brings no new dependency; it is told where `axe-core` is:

    AXE=/path/to/axe.min.js node tools/dev/access.mjs [http://localhost:5173] [phone]

## Not done

- **No screen reader was used**, and no person who depends on one was asked. Only that shows whether the page makes sense read aloud. It should come before anybody calls the page accessible.
- Tours, playback and the wildfire slider were not walked through.
- The names drawn on the scene itself have a shadow, and their contrast was not measured.
- Voice control and switch devices.
