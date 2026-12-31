import { LOCALE } from '../../../shared/units.ts';
import type { Burned } from '../live/burned.ts';
import { ember, yearOf } from '../live/burned.ts';
import type { RadarLoop } from '../live/radar.ts';
import { ago, fTime, h, svg } from './dom.ts';
import { widthOf, type OverlayKey, type Overlays } from '../live/overlays.ts';
import { basisMark } from './known-lines.ts';

/** The keys to what is laid over the land, at the foot of the page while it is on: the radar's hour, the years of wildfire, the wind. Each says how it is known; `KEY_BASIS` is held to the source records by a test. */
export const KEY_BASIS = { radar: 'observed', burned: 'historical', wind: 'estimated', warmth: 'estimated' } as const;
const PLAY = 'M8 5l11 7-11 7z', PAUSE = 'M8 5v14M16 5v14', X = 'M6 6l12 12M18 6L6 18';
const n = (v: number) => v.toLocaleString(LOCALE);
const button = (label: string, icon: string, fn: () => void) => h('button', { 'aria-label': label, title: label, onclick: fn }, svg(icon, 15)) as HTMLButtonElement;
const slider = (label: string, fn: (v: number) => void) => h('input', { type: 'range', step: '1', 'aria-label': label, oninput: (e: Event) => fn(+(e.target as HTMLInputElement).value) }) as HTMLInputElement;
/** "0.1 to 10 cm/h": light to heavy, in the picture's own colours */
export const ramp = (scale: [number, string][]) => `linear-gradient(90deg,${scale.map(([, c]) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#888')).join(',')})`;

export class RadarKey {
  el = h('div', { class: 'key', hidden: true, role: 'group', 'aria-label': 'Radar' }); private was = ''; private shape = ''; private time = h('b', {}); private age = h('span', {}); private rng = slider('Radar time', (v) => this.loop.hold(v)); private btn = button('Pause', PAUSE, () => this.loop.hold(this.loop.playing ? this.loop.at : null));
  constructor(private loop: RadarLoop, private off: () => void) {}
  update(now: number) {
    const l = this.loop, f = l.on ? l.frame : null, e = l.env; this.el.hidden = !f; if (!f || !e) { this.was = ''; return; }
    const count = l.ready.length, shape = `${e.kind}${e.units}${e.scale?.length}${count > 1}`;
    if (shape !== this.shape) {
      this.shape = shape; const s = e.scale ?? [];
      this.el.replaceChildren(h('div', { class: 'kl' }, count > 1 ? this.btn : null, h('span', { class: 'kt' }, e.kind === 'snow' ? 'Snow on the radar' : e.kind === 'rain' ? 'Rain on the radar' : 'Radar'), this.time, this.age, button('Switch the radar off', X, this.off)),
        ...(count > 1 ? [this.rng] : []), ...(s.length ? [h('div', { class: 'kr' }, h('i', { style: `background:${ramp(s)}` }), h('b', {}, `Light, ${s[0][0]}`), h('b', {}, `${s.at(-1)![0]} ${e.units ?? ''}, heavy`))] : []), h('small', {}, basisMark(KEY_BASIS.radar), e.attribution ? ` · ${e.attribution}` : ''));
    }
    const key = `${l.at}|${count}|${l.playing}|${f.t}|${Math.floor(now / 60e3)}`; if (key === this.was) return; this.was = key;
    this.time.textContent = f.t ? fTime(f.t) : ''; this.age.textContent = f.t ? `${ago(now - f.t)} ago` : ''; this.rng.max = String(count - 1); this.rng.value = String(l.at);
    this.btn.replaceChildren(svg(l.playing ? PAUSE : PLAY, 15)); this.btn.title = l.playing ? 'Pause' : 'Play'; this.btn.setAttribute('aria-label', this.btn.title);
  }
}

export class BurnedKey {
  el = h('div', { class: 'key wide', hidden: true, role: 'group', 'aria-label': 'Wildfire by year' }); private was = ''; private built = false; private year = h('b', { class: 'ky' }); private say = h('p', { 'aria-live': 'polite' }); private rng = slider('Year', (v) => { this.burned.playing = false; this.burned.show(v); }); private btn = button('Play', PLAY, () => this.burned.play());
  constructor(private burned: Burned, private off: () => void) {}
  update() {
    const b = this.burned, f = b.file; this.el.hidden = !b.on || !f; if (!b.on || !f) { this.was = ''; return; }
    if (!this.built) {
      this.built = true; this.rng.min = String(f.from); this.rng.max = String(f.to); const at = (a: number) => { const c = ember(a); return `rgba(${c.rgb.join()},${c.a})`; };
      this.el.append(h('div', { class: 'kl' }, this.btn, this.rng, this.year, button('Switch the wildfire years off', X, this.off)), this.say,
        h('div', { class: 'kr' }, h('i', { style: `background:linear-gradient(90deg,${[0, 5, 20, 50, 110].map(at).join(',')})` }), h('b', {}, 'Burned that year'), h('b', {}, 'a century before')), h('small', {}, basisMark(KEY_BASIS.burned), ` · Fire outlines: ${f.credit}. Sizes are of whole fires, on the map or past its edge.`));
    }
    const key = `${b.year}|${b.playing}`; if (key === this.was) return; this.was = key;
    this.year.textContent = String(b.year); this.rng.value = String(b.year); this.btn.replaceChildren(svg(b.playing ? PAUSE : PLAY, 15)); this.btn.title = b.playing ? 'Pause' : 'Play'; this.btn.setAttribute('aria-label', this.btn.title);
    this.say.textContent = yearText(b);
  }
}
/** What to say of a year: how many fires, how much land, and the largest by name. */
export function yearText(b: Pick<Burned, 'file' | 'year'>): string {
  const y = yearOf(b.file!.fires, b.year), t = y.top; if (!t) return 'No fire mapped here'; const lit = t.c === 'lightning' ? ', lit by lightning' : t.c === 'people' ? ', started by people' : '';
  const name = t.n ? `${t.n}, ` : '', ha = (v: number) => `${n(v)} ha`; return y.n === 1 ? `One fire: ${name}${ha(t.ha)}${lit}` : `${n(y.n)} fires, ${ha(y.ha)}. Largest: ${name}${ha(t.ha)}${lit}`;
}

/** The wind has no colours to explain, but it has to be said what the threads are, and that nobody measured them where they run. */
export class WindKey {
  el = h('div', { class: 'key', hidden: true, role: 'group', 'aria-label': 'Wind' }); private was = -1;
  constructor(private off: () => void) {}
  /** @param at how many stations measure the wind now */
  update(on: boolean, at: number) {
    this.el.hidden = !on || at < 3; if (this.el.hidden || at === this.was) return; this.was = at;
    this.el.replaceChildren(h('div', { class: 'kl' }, h('span', { class: 'kt' }, 'Wind over the ground'), basisMark(KEY_BASIS.wind), button('Switch the wind off', X, this.off)), h('small', {}, `The threads run the way it blows, faster where it is stronger. Worked out between ${at} stations; they fade where none is near.`));
  }
}

const DAY = ['a weekday', 'a Saturday', 'a Sunday'];
/** For which day the broken lines are drawn: a layer that is about one day says that day beside its name, the others go by the day on the map. */
export const forDay = (o: { dash?: boolean; day?: number }) => (o.dash && o.day !== undefined ? ` (${['weekday', 'Saturday', 'Sunday'][o.day]} service)` : '');
export const forToday = (l: { dash?: boolean; day?: number }[], today: number) => { const t = l.filter((o) => o.dash), any = t.some((o) => o.day === undefined); return !any ? 'for the service beside the name' : `for ${DAY[today]}${t.some((o) => o.day !== undefined) ? ', or the service beside the name' : ''}`; };
/** The lines that are read together: each that is on, drawn as it is on the map, how thick stands for how often where the key says that, and what is missing. */
export class NetKey {
  el = h('div', { class: 'key net', hidden: true, role: 'group' }); private was = ''; private ids = ''; private n = 0; private day = 0;
  /** folded at first on a phone, where it would hide what it explains */ private box = h('details', matchMedia('(max-width:760px),(max-height:430px)').matches ? {} : { open: true });
  constructor(private o: Pick<Overlays, 'shown' | 'today'>, private key: OverlayKey, off: () => void) { this.el.append(this.box, button('Switch these lines off', X, off)); }
  update() {
    const k = this.key, l = this.o.shown(k); this.el.hidden = !l; if (!l) { this.was = ''; return; }
    /* what day it is on the map is asked for when the lines change, and otherwise once a second or so */ const ids = l.map((q) => q.info.id).join(); if (ids !== this.ids || this.n++ % 60 === 0) this.day = this.o.today; this.ids = ids; const day = this.day, key = `${ids}|${day}`; if (key === this.was) return; this.was = key; const timed = !!k.often && l.some((q) => q.info.dash);
    const line = (w: number, dash: boolean, color?: string) => { const s = h('i', { class: 'kd', 'aria-hidden': 'true' }); s.style.borderTop = `${w}px ${dash ? 'dashed' : 'solid'} ${color ?? 'currentColor'}`; return s; };
    this.el.setAttribute('aria-label', k.name); this.box.replaceChildren(h('summary', { class: 'kt' }, k.name), h('ul', {}, ...l.map((q) => h('li', {}, line(q.info.dash ? (q.info.wide ?? 3) : widthOf(q.info), !!q.info.dash, q.color), h('span', {}, q.name + forDay(q.info))))),
      h('p', {}, ...(!k.often ? [basisMark('recorded'), '.'] : l.some((q) => !q.info.dash) ? [basisMark('recorded'), ': whole lines. '] : []), ...(timed ? [basisMark('scheduled'), `: broken lines, ${forToday(l.map((q) => q.info), day)}. `, ...(k.often ?? []).flatMap((w, i) => [line([4.4, 3, 1.8][i], true), ` ${w}${i < 2 ? ', ' : ''}`]), '; faint, none that day.'] : [])), ...(k.missing ? [h('small', {}, k.missing)] : []));
  }
}
