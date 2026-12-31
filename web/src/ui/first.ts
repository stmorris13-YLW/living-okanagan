import './first.css';
import { CITY } from '../../../shared/city.ts';
import type { Tour } from '../live/tours.ts';
import type { Clock } from './clock.ts';
import { h } from './dom.ts';
import { backToNow, dark, seeDay } from './hours.ts';

/**
 * The first visit, in a city that says what it offers (`first` in city.json): whoever is new says who they are, and begins with the tour that suits
 * them, or by themselves. After dark the light of day is offered with it, as the preview of the Time drawer, which says that it is one for as long as
 * it lasts and has the way back. The card stays until it is answered; to begin with anything else is an answer too. A city without `first` offers its
 * first tour by name (app.ts).
 */
export interface Choice { says: string; tour: Tour }
/** What can be offered: the tours the city names that are there. */
export const choices = (want: { says: string; id: string }[] | undefined, tours: Tour[]): Choice[] => (want ?? []).flatMap((w) => { const tour = tours.find((t) => t.id === w.id); return tour ? [{ says: w.says, tour }] : []; });

/** The card. `take` is told which tour was chosen, or null for none; `turned` brings it in step with the light. */
export function firstCard(l: Choice[], clock: Clock, take: (tour: string | null) => void): { el: HTMLElement; turned: () => void } {
  const night = CITY.first?.day && clock.isLive && dark(clock), said = h('p', { class: 'quiet', role: 'status' }), light = h('button', { onclick: () => { if (day()) backToNow(clock); else seeDay(clock); } });
  const day = () => clock.lightOffset != null || !!clock.preview;
  const turned = () => { const says = day() ? 'A preview of the light at noon. What moves and what is read is still of now.' : `It is dark over ${CITY.name} now.`; if (said.textContent !== says) said.textContent = says; light.textContent = day() ? 'Back to now' : 'See it by day'; };
  const el = h('section', { class: 'card first', 'aria-label': 'Where would you like to begin?', tabIndex: -1, onkeydown: (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.body?.classList.contains('bare') /* H has put the page away, and this with it */) { e.stopPropagation(); take(null); } } },
    h('p', {}, h('b', {}, 'Where would you like to begin?')),
    h('ul', {}, ...l.map((c) => h('li', {}, h('button', { onclick: () => take(c.tour.id) }, h('b', {}, c.says), ' ', h('span', {}, `Tour: ${c.tour.title}, ${c.tour.stops.length} stops`)))), h('li', {}, h('button', { onclick: () => take(null) }, h('b', {}, 'Look around by myself')))),
    night ? h('div', { class: 'byday' }, said, light) : null);
  if (night) turned(); return { el, turned };
}

/** What the first visit needs of the page. */
export interface Around {
  tours: () => Tour[]; clock: () => Clock;
  /** a link has been opened in this visit */ linked: () => boolean;
  /** the visitor is at something, or at a tool that has the foot of the page */ busy: () => boolean;
  /** kept from visit to visit: was it answered? */ met: { get: () => boolean; put: () => void };
  put: (el: HTMLElement) => void; /** a tour, or null to look around alone; `had` when the keyboard was in the card */ go: (tour: string | null, had: boolean) => void;
  /** to those who listen, when the card comes and the keyboard is elsewhere */ tell: (s: string) => void;
}
const ASKING = 'lb.asking', session = (f: (s: Storage) => unknown) => { try { return f(sessionStorage); } catch { return null; } };
const reloaded = () => (performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';
/**
 * When someone new is asked, once: not over what a link opened (then the next visit asks), and as soon as the tours are here, if they are still on their way. To begin
 * with anything else is an answer. The map writes its own view into the address, so a page loaded again while the question stood looks like one from a link: it is asked again.
 */
export class FirstVisit {
  card: { el: HTMLElement; turned: () => void } | null = null; private waits = false; private own: boolean;
  constructor(private o: Around, again = reloaded()) { this.own = again && !!session((s) => s.getItem(ASKING)); if (!this.own) this.forget(); }
  private forget() { session((s) => s.removeItem(ASKING)); }
  /** The question will come, once the notice is answered or the tours are here: a page loaded again before then still owes it. */
  owed() { const { o } = this; if (CITY.first && !o.met.get() && (!o.linked() || this.own)) session((s) => s.setItem(ASKING, '1')); }
  /** `quiet` when the keyboard goes to the card next, which says it by itself. */
  ask(quiet = false) {
    const { o } = this; if (!CITY.first || this.card || o.met.get() || (o.linked() && !this.own)) return; this.owed(); const l = choices(CITY.first.tours, o.tours()); this.waits = !l.length; if (this.waits) return; if (o.busy()) { this.forget(); return; }
    this.card = firstCard(l, o.clock(), (id) => { const had = !!this.card?.el.contains(document.activeElement); this.answered(); o.go(id, had); }); o.put(this.card.el); if (!quiet) o.tell('Where would you like to begin? The choices are on the page.');
  }
  /** The tours have come. */ late() { if (this.waits) this.ask(); }
  /** Looked at again and again: has the visitor begun with something else? */ watch() { if (this.card && this.o.busy()) this.answered(); }
  answered() { this.o.met.put(); this.drop(); }
  /** A link opens over the page: what it shows is not covered, and nothing was answered. */ uncover() { this.own = false; this.drop(); }
  private drop() { this.card?.el.remove(); this.card = null; this.waits = false; this.forget(); this.o.tell(''); }
}
