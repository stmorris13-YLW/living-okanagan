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
  const el = h('section', { class: 'card first', 'aria-label': 'Where would you like to begin?', tabIndex: -1, onkeydown: (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); take(null); } } },
    h('p', {}, h('b', {}, 'Where would you like to begin?')),
    h('ul', {}, ...l.map((c) => h('li', {}, h('button', { onclick: () => take(c.tour.id) }, h('b', {}, c.says), ' ', h('span', {}, `Tour: ${c.tour.title}, ${c.tour.stops.length} stops`)))), h('li', {}, h('button', { onclick: () => take(null) }, h('b', {}, 'Look around by myself')))),
    night ? h('div', { class: 'byday' }, said, light) : null);
  if (night) turned(); return { el, turned };
}
