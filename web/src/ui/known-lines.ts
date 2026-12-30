import { BASES, FORM, KNOWN } from '../../../shared/known.ts';
import type { Basis } from '../../../shared/model.ts';
import { ageWords, type LayerTrust } from '../live/trust.ts';
import { h, safeUrl, svg } from './dom.ts';

/** Source, basis and age as they are written on the page, from what trustOf (live/trust.ts) answers: for the Layers panel, and for whatever else has to say them. */

/** Who a source is, short enough for a line: what a record adds after a bracket, a semicolon or "with" is left to the full list. */
export const shortName = (provider: string) => provider.split(/\s*(?:;| \(|, with |, a )/)[0];
/** "BC Transit", "BC Wildfire Service and 1 more", "" where none is known. Each is named once. */
export function sourceWords(t: Pick<LayerTrust, 'sources'>): string { const l = [...new Set(t.sources.map((s) => shortName(s.provider)))]; return l.length > 1 ? `${l[0]} and ${l.length - 1} more` : (l[0] ?? ''); }
/** "Observed, Scheduled · read 3 min ago" without its signs; "" where nothing is known. */
export const knownWords = (t: LayerTrust, now: number) => [t.basis.map((b) => KNOWN[b].word).join(', '), ageWords(t, now)].filter(Boolean).join(' · ');

/** The signs of KNOWN, drawn: as letters they come out in another size on every device. style.css fills and dots them, by the class. */
const ROUND = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', SQUARE = 'M4 4h16v16H4z', SIGN: Record<Basis, string> = { observed: ROUND, recorded: SQUARE, estimated: ROUND + 'M12 3a9 9 0 0 1 0 18z', scheduled: ROUND, historical: SQUARE, simulated: ROUND };
/** A sign and its word. The sign never stands alone. */
export const basisMark = (b: Basis) => h('span', { class: 'kn' }, svg(SIGN[b], 11, b), KNOWN[b].word);
/** The sign for a form that is our own reading. */
export const formMark = () => h('span', { class: 'kn' }, svg('M12 4l9 16H3z', 11, 'form'), FORM.representative.word);
/** The line: every way it is known, then its age; late and stopped stand out, in words as well as in colour. */
export function knownLine(t: LayerTrust, now: number): Node[] {
  const age = ageWords(t, now), out: Node[] = t.basis.map(basisMark); if (age) out.push(h('span', { class: t.ill.length ? 'ill' : '' }, age)); if (!out.length) out.push(h('span', {}, 'Source, basis and age not known')); return out;
}
/** All of its sources, each with its link, how it is known, its age and its licence; then what the words mean. */
export function sourceList(t: LayerTrust, now: number): Node[] {
  return [h('ul', { class: 'srcs' }, ...t.sources.map((s) => { const url = safeUrl(s.url), age = ageWords(s, now); return h('li', {}, url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, s.name) : h('span', {}, s.name), h('small', {}, s.provider), h('small', {}, s.basis ? basisMark(s.basis) : null, ' ', age ? h('span', { class: s.state === 'late' || s.state === 'stopped' ? 'ill' : '' }, age) : null), h('small', {}, `Licence: ${s.licence}`)); })),
    ...t.basis.map((b) => h('p', {}, `${KNOWN[b].word}: ${KNOWN[b].means}`))];
}
/** The whole list of words, for About: the six ways of knowing, then whose form it is, each with its sign and its meaning. */
export const wordList = (): HTMLElement => h('ul', { class: 'legend' }, ...BASES.map((b) => h('li', {}, basisMark(b), h('span', {}, KNOWN[b].means))), h('li', {}, formMark(), h('span', {}, FORM.representative.means)), h('li', {}, h('span', {}, 'or partly'), h('span', {}, FORM.partly.means)));
