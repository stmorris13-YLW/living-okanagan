// On a phone a tall card reaches up to the map's own buttons. It has to lie over them: a touch at its closing button met the ruler (Q143).
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readFileSync(new URL('../web/src/style.css', import.meta.url), 'utf8'), app = readFileSync(new URL('../web/src/ui/app.ts', import.meta.url), 'utf8');
const PHONE = '@media(max-width:760px) and (min-height:431px),(max-width:560px){';
/** what a phone held upright is told beside what every screen is, block by block */
const blocks = css.split(PHONE).slice(1).map((b) => { let open = 1, i = 0; for (; i < b.length && open; i++) open += b[i] === '{' ? 1 : b[i] === '}' ? -1 : 0; return b.slice(0, i - 1); });

it('lays an open card over the buttons of the map, but for whoever goes through them with the keyboard', () => {
  const its = blocks.filter((b) => b.includes('.mapnav{') || b.includes('.mapnav,')); expect(its.length).toBeGreaterThan(0);
  expect(its.some((b) => b.includes('.panel:not([hidden])~.mapnav:not(:has(:focus-visible)){z-index:-1}'))).toBe(true);
  expect(its.some((b) => /[\n}]\.panel\{background:#[0-9a-f]{6}\}/.test(b))).toBe(true); expect(its.some((b) => /\.rm-mono \.panel\{background:#[0-9a-f]{6}\}/.test(b))).toBe(true); // and nothing shines through it, in its other dress neither
});
it('has the buttons after the card on the page, which that rule needs', () => { expect(app).toMatch(/this\.drawer, this\.panel, [^;]*this\.nav\.el[^;]*this\.corner/); });
