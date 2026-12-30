import type { Pose } from '../engine/camera.ts';
import type { Engine } from '../engine/engine.ts';
import { changedLayers, lendLayers, lentOthers } from '../live/layers.ts';
import type { Live } from '../live/store.ts';
import type { Tours } from '../live/tours.ts';
import type { App } from './app.ts';
import type { Clock } from './clock.ts';
import { h, svg } from './dom.ts';
import { readLink, readSpot, readStop, spot, stop, writeLink, type Link } from './link.ts';
import { WATER } from '../live/lakes.ts';
import { byId, fold, idOf, lasts, type Thing } from './search.ts';

type Building = { id: string; name: string; x: number; z: number; top: number; base: number };
interface Around { en: Engine; live: Live; clock: Clock; tours: Tours; /** the building that stands at a point, where its tile is here */ built: (x: number, z: number) => Building | null; /** settled when all that stands still has a name */ named: Promise<unknown>; /** fetches the things of a sort that come only when they are needed: bus stops, creeks. False when they could not be had */ late?: (sort: string) => Promise<boolean>; /** the view an address may have in place of this one, which would else tell where the visitor is (locate.ts) */ told?: (p: Pose) => Pose; /** what has the page to itself gives it back, with its light, before a link is opened over it */ clear?: () => void }
const X = 'M6 6l12 12M18 6L6 18', wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), /** the loading screen or the notice still lies over the page */ veiled = () => !!document.querySelector('.boot,.veil');
/** how long to look for what a link names, in ms: at the longest, and for a live thing once the feeds have answered */
const LONG = 45e3, FEEDS = 10e3;

/** Making a link of what is on the screen, and opening one. The camera is set from a link once, and never again: what is found later opens where the visitor is by then. */
export class Share {
  private box = document.getElementById('ui')!.appendChild(h('div', { class: 'linkbox', role: 'status' })); private timer: any; private run = 0; /** a link has been opened in this visit */ linked = false;
  /** what was open once the link had been opened; undefined while it is still being looked for */ private opened: App['sel'] | undefined = undefined;
  constructor(private app: App, private o: Around) { /* the address may be shortened again before the page hears of it */ addEventListener('hashchange', (e) => { const s = new URL(e.newURL).hash, l = readLink(s); if (!l) return; if (location.hash !== s) history.replaceState(null, '', s); this.open(l, true); }); void o.named.then(() => { this.all = true; }); }

  // ------------------------------------------------------------ opening
  /** The address stays as it came for as long as it is true, so that it can be loaded again or copied; after that it is the view alone. */
  keeps(view: string) { return location.hash.split('&')[0] === view && (this.opened === undefined || this.app.sel === this.opened); }
  open(l: Link, again = false) {
    const { clock, en } = this.o, run = ++this.run; this.opened = undefined; this.linked = true; clearTimeout(this.timer); this.box.replaceChildren(); this.told = false;
    if (again) { this.o.clear?.(); const { app } = this; app.leaving(); if (app.year != null) app.today(); if (this.o.tours.current) app.tour(null, 0); if (app.ambient) app.setAmbient(false); app.close(); if (app.hood) app.explore(null); app.select(null); en.rig.follow = null; en.rig.snap(l.view); lendLayers(l.layers ?? null); app.layersShown(); if (!clock.isLive) clock.goLive(); }
    if (l.layers) void this.tellLayers(run);
    clock.preview = l.look ?? null; clock.setLight(l.light ?? null);
    if (l.thing) void this.seek(l.thing, run); else this.opened = this.app.sel;
  }
  /** it has been said that the layers are the sender's */ private told = false;
  /** Whose layers these are, and the way back to one's own: a link may put away what a visitor counts on seeing. */
  private async tellLayers(run: number) {
    await Promise.race([this.o.named, wait(LONG)]);   // some layers come late, and wind and warmth only with the feeds
    for (const t0 = performance.now(); performance.now() - t0 < 2 * LONG; await wait(400)) { if (run !== this.run || this.told) return; if (!veiled() && !this.box.childElementCount && lentOthers()) { this.told = true; this.say('This link came with its sender’s choice of layers.', 0, this.mine()); await this.whileLent(run); return; } }
  }
  /** The notice goes once there is nothing left to go back to: the visitor has chosen for every layer. */
  private async whileLent(run: number) { const up = this.box.firstChild; while (up && run === this.run && this.box.contains(up)) { if (!lentOthers()) { this.box.replaceChildren(); return; } await wait(1000); } }
  private mine() { return h('button', { class: 'mine', onclick: () => { lendLayers(null); this.app.layersShown(); this.say('These are your own layers again.', 5e3); } }, 'Show my layers'); }
  private async seek(id: string, run: number, gone = 'What this link was sent with could not be found on the map now. This is the view it was sent with.', late = 'What this link was sent with could not be fetched. Open the link again in a moment.') {
    const { live, en } = this.o, t0 = performance.now(), since = (t: number) => performance.now() - t, feed = id.startsWith('live:'), house = id.startsWith('building:'); let up = 0;
    let missed = false; if (!feed && !house) await Promise.race([this.o.named.then(async () => { missed = (await this.o.late?.(id.split(':')[0])) === false; }), wait(LONG)]);
    for (;;) {
      if (run !== this.run) return; if (this.app.busy) { this.opened = null; return; }   // the visitor has begun with something else
      const go = this.find(id); if (go) { go(); this.opened = this.app.sel; return; }
      if (live.connected) up ||= performance.now(); if ((!feed && !house) || since(t0) > LONG || (feed && up && since(up) > FEEDS) || (house && en.city.loadedOnce && !en.city.pending && since(t0) > FEEDS)) break; await wait(300);
    }
    this.opened = this.app.sel; while (veiled()) await wait(400); if (run !== this.run) return; const others = lentOthers(); this.told ||= others; this.say((missed ? late : gone), others ? 0 : 20e3, others ? this.mine() : undefined); if (others) await this.whileLent(run);
  }
  /** Opens a place that the visitor saved (saved.ts), or says that the map has it no more. */
  bring(id: string) { const run = ++this.run; clearTimeout(this.timer); this.box.replaceChildren(); this.opened = undefined; if (lentOthers()) { this.told = false; void this.tellLayers(run); } void this.seek(id, run, 'What you saved here is no longer on the map. This is the view it was saved with.', 'What you saved here could not be fetched. Open it again in a moment.'); }
  /** Those of these names that nothing on the map has now. A building is known only near by, and a live thing once its feed has come: of those nothing is said. */
  private all = false; gone(ids: string[]): string[] { const l = ids.filter((id) => !id.startsWith('live:') && !id.startsWith('building:')); if (!this.all || !l.length) return []; const t = this.app.things(); return l.filter((id) => !readStop(id) && !byId(id, t)); }
  /** How to open what a lasting name stands for, or null when it is not here. */
  private find(id: string): (() => void) | null {
    const b = readSpot(id); if (b) { const q = this.o.built(b.x, b.z); return q && b.is(q.name) ? () => this.app.select({ t: 'building', ...q }) : null; }
    const s = readStop(id), { rig } = this.o.en;   // a stop has a view of its own, but the link's goes before it
    if (s) { const t = this.o.tours.tours.find((q) => q.id === s.tour); return t ? () => { const p = { ...rig.pose }, g = { ...rig.goal }; this.app.tour(t.id, s.i, true); rig.snap(p); Object.assign(rig.goal, g); } : null; }
    const l = id.startsWith('live:') ? this.app.lively().filter(lasts) : this.app.things(); const t = byId(id, l); return t && (() => t.open(true));
  }

  // ------------------------------------------------------------ making
  /** The lasting name of what is open, and what to call it; or why it is not in the link. */
  chosen(): { id?: string; n?: string; not?: string; /** where it is */ at?: { x: number; z: number } } {
    const { app } = this, s = app.sel, T = this.o.tours, tour = T.current, no = (n: string, why: string) => ({ not: `${n} is not in the link: ${why}.` });
    if (tour && (!s || (s.t === 'place' && s.tell))) { const q = tour.stops[T.at]; return { id: stop(tour.id, T.at), n: tour.title, at: q?.at ? q : undefined }; }
    if (!s) { const t = app.hood ? app.things().find((q) => q.sort === 'area' && q.n === app.hood) : null; return t ? { id: idOf(t), n: t.n, at: t } : {}; }
    if (s.t === 'obs') return no('The note that is open', 'it is only for now');
    if (s.t === 'event') { const e = this.o.live.events.get(s.id); return no(e?.title ?? 'What is open', 'it comes and goes'); }
    if (s.t === 'entity') { const t = app.lively().find((q) => q.sort === 'live' && q.key === s.id); return !t ? no('What is open', 'it is no longer reporting') : lasts(t) ? { id: idOf(t), n: t.n, at: t } : no(`${t.k} ${t.n}`, 'it moves on'); }
    if (s.t === 'building') { const b = this.o.built(s.x, s.z); return s.id && b?.id === s.id ? { id: spot(s), n: s.name || 'the building', at: s } : no(s.name || 'This building', 'it has no lasting mark on the map'); }
    const p = s.poi, l = app.things(), q = app.poi.find((v) => v === p || v.of === p || (!!p.id && (v.of ?? v).id === p.id)) ?? p, off = (t: Thing) => Math.hypot(t.x - q.x, t.z - q.z);
    const t = p.key !== undefined ? l.find((v) => v.key === p.key && v.sort === p.sort) : l.filter((v) => fold(v.n) === fold(q.n) && (off(v) < 1000 || (v.sort === 'water' && p.k === WATER) /* a long lake has its name in many places */)).sort((a, b) => off(a) - off(b))[0]; return t && byId(idOf(t), l) ? { id: idOf(t), n: p.n, at: t } : no(p.n, 'it has no lasting name');
  }
  /** The link, and what a visitor should know that it does not carry. */
  make(): { url: string; name?: string; not: string[]; /** it is not this view */ moved: boolean } {
    const { clock, en } = this.o, c = this.chosen(), not = [c.not, clock.isLive ? '' : 'The recording is not in the link: it opens on the present.', this.app.year == null ? '' : 'The year is not in the link: it opens on today.'].filter((s): s is string => !!s);
    // a view that would tell where the visitor is does not go into a link: it is moved to what is open, or is the one the address still has
    const to = c.id ? c.at : undefined, may = this.o.told?.(en.rig.goal) ?? en.rig.goal, moved = may !== en.rig.goal; let view = may; if (moved) { if (to) view = { ...en.rig.goal, x: to.x, z: to.z }; not.push(to ? `Its view is centred on ${c.n}, not on where you are.` : 'Where you are is not in the link: it opens another view.'); }
    return { url: location.origin + location.pathname + writeLink({ view, layers: changedLayers(), light: clock.lightOffset ?? undefined, look: clock.preview ?? undefined, thing: c.id }), name: c.n, not, moved };
  }
  async send() {
    const { url, name, not, moved } = this.make(), what = moved ? '' : `It opens this view${name ? ` with ${name}` : ''}.`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ title: document.title, url }); if (not.length) this.say(not.join(' '), 12e3); return; } catch (e) { if ((e as Error)?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); this.say(['Link copied.', what, ...not].filter(Boolean).join(' '), not.length ? 12e3 : 6e3); }
    catch { const i = h('input', { type: 'text', value: url, readOnly: true, 'aria-label': 'The link', onfocus: () => i.select() }); this.say(['The browser did not let the link be copied. Copy it from here.', ...not].join(' '), 0, i); i.focus(); }
  }
  /** Said until it is closed, or for `ms`. */
  say(text: string, ms: number, more?: HTMLElement, /** the button it came from */ from = 'b-share'): () => void {
    clearTimeout(this.timer); const off = () => { clearTimeout(this.timer); const had = this.box.contains(document.activeElement); this.box.replaceChildren(); if (had) document.getElementById(from)?.focus({ preventScroll: true }); };
    this.box.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); off(); } };
    const had = this.box.contains(document.activeElement), x = h('button', { class: 'x', 'aria-label': 'Close', onclick: off }, svg(X, 14)); this.box.replaceChildren(h('p', {}, text), x, ...(more ? [more] : [])); if (had) x.focus({ preventScroll: true }); if (ms) this.timer = setTimeout(off, ms); const line = this.box.firstChild; return () => { if (this.box.firstChild === line) off(); };
  }
}
