import type { Known } from '../live/thing-trust.ts';
import { LOCALE } from '../../../shared/units.ts';
import { h } from './dom.ts';
import { basisMark, sourceList } from './known-lines.ts';
import { foot, laid, type Kid } from './place.ts';

/**
 * The card of what is live, happening or noticed. A city with `cards` in its city.json shows it in the order every place has (laid() in
 * place.ts), with one line under the name for how it is known, how old that is and who says so; any other keeps the card it had.
 */
export interface Thing {
  /** what it is */ kick: Kid[]; name: string; /** a class for the name */ as?: string;
  /** its picture, a score */ top?: Kid[]; /** in sentences */ say?: Kid[];
  /** left out: it has no list of facts */ rows?: Kid[]; /** under the facts: a day's readings, what it rests on */ parts?: Kid[];
  /** left out: nothing can be done */ acts?: Kid[]; /** the small print */ note?: string | null; /** more of it, with links: only where a city has cards */ foot?: Kid[] | false;
}
/** As every city had it before the one structure. */
export const plainThing = (t: Thing, by: Node): Node[] => [h('p', { class: 'kick' }, ...t.kick), h('h2', t.as ? { class: t.as } : {}, t.name), ...(t.top ?? []), ...(t.say ?? []), t.rows && h('dl', {}, ...t.rows), ...(t.parts ?? []), t.acts && h('div', { class: 'acts' }, ...t.acts), by, t.note ? h('p', { class: 'note' }, t.note) : null].filter(Boolean) as Node[];
/** The land that drains to a river gauge, in square kilometres: its creek's whole watershed, and the part above the gauge where that is told and is less. `from` is who says so of the creek. */
export interface Drains { of?: string; km2?: number; /** null: nobody says */ above?: number | null; from?: [string, string] }
export function drains(d?: Drains | null): string | null {
  const km = (v: number) => `${v.toLocaleString(LOCALE)} km²`; if (!d?.above && !(d?.of && d.km2)) return null;
  return d.of && d.km2 ? `${d.of}, ${km(d.km2)}${d.above ? `. Above the gauge: ${km(d.above)}` : d.above === null ? '. Above the gauge: not known' : ''}` : `${km(d.above!)} above the gauge`;
}
export const liveCard = (t: Thing, by: Node, fold?: () => void): Node[] => laid({ ...t, known: by, small: foot(t.note && [t.note], t.foot), fold });

/** the cards whose sources a visitor has opened */
const opened = new WeakSet<object>();
/** "Observed · read 14 s ago · BC Transit", in signs and words. What is not known is said to be. */
function line(k: Known): Kid[] {
  const not = [k.who ? '' : 'source', k.basis.length ? '' : 'basis', k.age ? '' : 'date'].filter(Boolean), miss = not.length > 1 ? `${not.slice(0, -1).join(', ')} and ${not.at(-1)}` : not[0];
  const parts: Kid[] = [...k.basis.map(basisMark), k.age ? h('span', { class: k.ill ? 'ill' : '' }, k.age) : null, miss ? h('span', {}, `${k.basis.length ? miss : miss[0].toUpperCase() + miss.slice(1)} not known`) : null, k.who ? h('span', { class: 'who' }, k.who) : null].filter(Boolean); return parts.flatMap((p, i) => (i ? [' ', p] : [p]));   // a space between, for who listens
}
/** The line under the name. Pressed, it tells every source with its link, age and licence, and what the words mean. `of` is what the card is open for: it stays open while that does. */
export function knownBy(k: Known, now: number, of?: object): HTMLElement {
  if (!of || !k.trust.sources.length) return h('p', { class: 'how known' }, ...line(k));
  return h('details', { class: 'how', open: opened.has(of), ontoggle: (e: Event) => { if ((e.target as HTMLDetailsElement).open) opened.add(of); else opened.delete(of); } }, h('summary', { class: 'known' }, ...line(k)),
    h('div', { class: 'more-src' }, k.all ? h('p', {}, `These are the sources of everything under “${k.all}”. Which of them this one comes from is not noted.`) : null, ...sourceList(k.trust, now)));
}
/** What a card says beside its line, to tell whether it has to be made again. */
export const beside = (l: (Node | null)[]) => l.map((n) => { const e = n as HTMLElement | null; if (e?.classList?.contains('how')) return ''; let s = e?.textContent ?? ''; for (const q of e?.querySelectorAll?.('.how') ?? []) s = s.replace(q.textContent ?? '', ''); return s; }).join('¦');
/** Only the line has changed: it is put right where it stands, so that a press on a button beside it is not lost and nobody is read the card again each second. */
export function sameCard(panel: HTMLElement, l: (Node | null)[]) {
  const now = l.flatMap((n) => { const e = n as HTMLElement | null; return !e?.querySelectorAll ? [] : e.classList.contains('how') ? [e] : [...e.querySelectorAll<HTMLElement>('.how')]; }), all = [...panel.querySelectorAll<HTMLElement>('.how')]; if (all.length !== now.length) return;
  const put = (a: Element, b: Element) => { if (a.innerHTML !== b.innerHTML && !a.contains(document.activeElement === a ? null : document.activeElement)) a.replaceChildren(...b.childNodes); };
  all.forEach((was, i) => {
    const to = now[i]; if (was.tagName !== to.tagName) was.replaceWith(to);   // its sources have become known since
    else if (was.tagName !== 'DETAILS') put(was, to); else { put(was.children[0], to.children[0]); if (!was.children[1].matches(':hover')) put(was.children[1], to.children[1]); }
  });
}
