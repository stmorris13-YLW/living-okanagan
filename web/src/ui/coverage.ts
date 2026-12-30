import { asOfWords } from '../../../shared/known.ts';
import type { Cover, CoverFile, Row } from '../live/coverage.ts';
import { h } from './dom.ts';

/** What the map knows of the area picked under Places, in words: no total, no stars, and no colour that says more than the words. The rule is docs/COVERAGE-CONFIDENCE-ASSESSMENT.md's. */
export const COVER: Record<Cover, string> = { well: 'Well covered', part: 'Covered in part', little: 'Little or nothing', 'not known': 'Coverage not known' };
/** the rule in two sentences, as a visitor reads it */
export const RULE = 'Coverage is how much of what is really there has data on this map. Confidence is high where it was measured or a second source agrees, low where it is far off or filled in by a rule, and “not known” where nobody could check.';

export function coverage(rows: [string, Row][], weather: () => Row, f: Pick<CoverFile, 'compared' | 'flown'>, more: boolean, unfold: (open: boolean) => void): HTMLElement {
  const row = ([n, [c, s, why]]: [string, Row]) => h('div', {}, h('dt', {}, n), h('dd', {}, h('b', {}, `${COVER[c]}.`), s ? ` Confidence: ${s}.` : null, h('small', {}, why))), box = h('div', {});
  // the weather is asked for when somebody looks: stations fall silent
  const fill = () => box.replaceChildren(h('p', { class: 'quiet' }, RULE), h('dl', {}, ...rows.map(row), row(['Weather', weather()])), h('p', { class: 'quiet' }, `Compared on ${asOfWords(f.compared)} with a laser survey flown in ${f.flown} and with public lists. What was built, planted or felled since then can count wrongly. The weather is as of now.`));
  if (more) fill();
  return h('details', { class: 'longbox cover', open: more, ontoggle: (e: Event) => { const o = (e.currentTarget as HTMLDetailsElement).open; if (o && !box.firstChild) fill(); unfold(o); } }, h('summary', {}, 'What the map knows here'), box);
}
