import './saved.css';
import { CITY } from '../../../shared/city.ts';
import { focusLimits, type Pose } from '../engine/camera.ts';
import { h, svg } from './dom.ts';

/**
 * What a visitor has saved: views, and places by their lasting name (search.ts: idOf), under names of their own. It is kept in the
 * browser and nowhere else; a file takes it to another one. What was saved before there were places, { n, p }, is a view and opens as it did.
 */
export interface Saved { /** what the visitor calls it */ n: string; /** the view it was saved with */ p: Pose; /** the lasting name of a place; without one it is a view */ id?: string; /** what sort of place */ k?: string; /** saved near where the visitor was: see locate.ts */ me?: boolean }
export const MOST = 100, LONG = 60;

// ------------------------------------------------------------ apart from the page, so that it can be tested without one
const name = (s: unknown) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, LONG).trim() : '');
/** One entry as it may be used, or null: a file may hold anything. */
export function entry(v: any): Saved | null {
  const n = name(v?.n), p = v?.p, num = (k: string) => typeof p?.[k] === 'number' && Number.isFinite(p[k]); if (!n || !['x', 'z', 'dist', 'az', 'tilt'].every(num)) return null; const [x0, x1, z0, z1] = focusLimits(true) /* as far as one may be taken by following something */; if (p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) return null;
  const at: Pose = { x: p.x, z: p.z, dist: Math.min(130000, Math.max(220, p.dist)), az: p.az % 360, tilt: Math.min(89, Math.max(12, p.tilt)) }, id = typeof v.id === 'string' && /^[a-z]+:.{1,200}$/.test(v.id) ? v.id : '', k = id && name(v.k);
  return { n, p: at, ...(id ? { id } : {}), ...(k ? { k } : {}), ...(v.me === true ? { me: true } : {}) };
}
export const entries = (l: unknown): Saved[] => (Array.isArray(l) ? l.map(entry).filter((s): s is Saved => !!s).slice(0, MOST) : []);
const WHAT = 'living-saved';
export const fileOf = (l: Saved[], city = CITY.id): string => JSON.stringify({ what: WHAT, v: 1, city, list: l }, null, 1) + '\n';
/** What a file holds; or, in words, why it is of no use here. */
export function read(text: string, city = CITY.id): Saved[] | string {
  let f: any; try { f = JSON.parse(text); } catch { f = null; } if (f?.what !== WHAT || !Array.isArray(f.list)) return 'That file does not hold saved places. Nothing was changed.'; if (f.city !== city) return 'That file is from the map of another city. Nothing was changed.';
  const l = entries(f.list); return l.length ? l : 'There is nothing in that file that this map can show. Nothing was changed.';
}
const same = (a: Saved, b: Saved) => (a.id || b.id ? a.id === b.id : a.n === b.n && Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) < 1 && Math.abs(a.p.dist / b.p.dist - 1) < 0.001 && Math.abs(((a.p.az - b.p.az) % 360 + 540) % 360 - 180) < 0.5 && Math.abs(a.p.tilt - b.p.tilt) < 0.5);
/** The list with what a file brings at its end: nothing twice, and none of what is there changed. `left`: how many found no room. */
export function join(l: Saved[], more: Saved[]): { list: Saved[]; came: number; left: number } { const out = [...l]; let left = 0; for (const s of more) { if (out.some((q) => same(q, s))) continue; if (out.length >= MOST) left++; else out.push(s); } return { list: out, came: out.length - l.length, left }; }
/** One up or down, where there is room for it. */
export function shifted(l: Saved[], i: number, by: 1 | -1): Saved[] { const j = i + by; if (j < 0 || j >= l.length) return l; const o = [...l]; [o[i], o[j]] = [o[j], o[i]]; return o; }

// ------------------------------------------------------------ on the page
const X = 'M6 6l12 12M18 6L6 18', UP = 'M12 19V5M6 11l6-6 6 6', DOWN = 'M12 5v14M6 13l6 6 6-6';
export interface Keep {
  read: () => unknown; /** false when the browser keeps nothing */ write: (l: Saved[]) => boolean; say: (s: string) => void;
  pose: () => Pose; /** what to call the view that is shown */ near: () => string; /** a view that would tell where the visitor is */ tells: (p: Pose) => boolean; mark: (p: Pose) => void;
  /** the lasting name of what is open, where it has one */ open: () => { id?: string; n?: string } | null;
  /** those of these places that the map no longer has; none while it is not known yet */ gone: (ids: string[]) => string[];
  fly: (p: Pose) => void; /** goes to a place and opens its card, or says that it is gone */ bring: (s: Saved) => void; /** the list is drawn again */ redraw: () => void;
}
export class SavedList {
  list: Saved[]; private editing = false; private out: { s: Saved; i: number } | null = null; private ids = new WeakMap<object, { id: string; n: string; /** it has none, as of then */ none?: number }>();
  constructor(private o: Keep) { this.list = entries(o.read()); addEventListener('storage', (e) => { if (e.key === 'lb.views') { this.list = entries(o.read()); o.redraw(); } }); }
  /** False when the browser did not keep it, which has then been said. */
  private put(l: Saved[], draw = true): boolean { this.list = l; const kept = this.o.write(l); if (draw) this.o.redraw(); if (!kept) this.o.say('This browser did not keep that. When you leave, the list will be as it was before.'); return kept; }
  /** The keyboard stays on the list when it is drawn again. */
  private hold(i: number, k: number) { const row = document.querySelectorAll('.sv.edit')[i], b = row && [...row.querySelectorAll('button')], q = b?.[k]?.disabled ? b[1 - k] : b?.[k]; (q ?? document.querySelector<HTMLElement>('.drawer .lk.undo') ?? document.querySelector<HTMLElement>('.drawer .two button'))?.focus({ preventScroll: true }); }
  private add(s: Saved) { if (this.list.length >= MOST) { this.o.say(`There is room for ${MOST}. Remove one first.`); return false; } this.out = null; const p = { ...this.o.pose() }, e = entry({ ...s, p, ...(this.o.tells(p) ? { me: true } : {}) }); return !!e && this.put([...this.list, e]); }
  private remove(i: number) { this.out = { s: this.list[i], i }; return this.put(this.list.filter((_, k) => k !== i)); }
  /** For the card of a thing that is open: save it, or take it off the list again. Nothing for what has no lasting name. */
  button(of: object, kind: string, title = ''): HTMLElement | null {
    let k = this.ids.get(of); if (!k || (k.none && performance.now() - k.none > 10e3)) { const q = this.o.open(); this.ids.set(of, (k = q?.id && q.n ? { id: q.id, n: title || q.n } : { id: '', n: '', none: performance.now() })); } if (!k.id) return null;
    const { id, n } = k, i = this.list.findIndex((s) => s.id === id);
    return h('button', { 'aria-pressed': String(i >= 0), title: i >= 0 ? 'On your list under Places. Press to take it off' : 'Keep it on your list under Places', onclick: () => { const j = this.list.findIndex((s) => s.id === id); if (j >= 0) { if (this.remove(j)) this.o.say('Taken off your list'); } else if (this.add({ n: name(n), p: this.o.pose(), id, k: name(kind.split(' · ')[0]) || undefined })) this.o.say('Saved under Places'); } }, i >= 0 ? 'Saved' : 'Save');
  }
  /** The part of the Places drawer. */
  part(): Node[] {
    const { o } = this, l = this.list, edit = this.editing && !!l.length, lost = new Set(o.gone(l.flatMap((s) => s.id ?? []))), ib = (label: string, icon: string, on: () => void, off = false) => h('button', { class: 'del', 'aria-label': label, title: label, disabled: off, onclick: on }, svg(icon, 13));
    const row = (s: Saved, i: number) => edit ? h('li', { class: 'sv edit' }, h('input', { type: 'text', value: s.n, maxLength: LONG, 'aria-label': `Name of ${s.n}`, onchange: (e: Event) => { const n = name((e.target as HTMLInputElement).value); if (!n) { (e.target as HTMLInputElement).value = s.n; return; } this.put(this.list.map((q, k) => (k === i ? { ...q, n } : q)), false); (e.target as HTMLElement).closest('li')!.querySelectorAll('button').forEach((b, k) => { b.title = [`Move ${n} up`, `Move ${n} down`, `Remove ${n}`][k]; b.setAttribute('aria-label', b.title); }); /* not drawn again: the press that left the field is still on its way to a button */ }, onkeydown: (e: KeyboardEvent) => { const f = e.target as HTMLInputElement; if (e.key === 'Escape') f.value = this.list[i]?.n ?? s.n; if (e.key === 'Enter' || e.key === 'Escape') f.blur(); e.stopPropagation(); } }),
        ib(`Move ${s.n} up`, UP, () => { this.put(shifted(this.list, i, -1)); this.hold(i - 1, 0); }, !i), ib(`Move ${s.n} down`, DOWN, () => { this.put(shifted(this.list, i, 1)); this.hold(i + 1, 1); }, i === l.length - 1), ib(`Remove ${s.n}`, X, () => { this.remove(i); this.hold(-1, 0); }))
      : h('li', { class: 'sv' }, h('button', { onclick: () => { if (s.me) o.mark(s.p); if (s.id) o.bring(s); else o.fly(s.p); } }, h('span', {}, s.n), s.id ? h('em', {}, lost.has(s.id) ? 'No longer on the map. Opens the view it was saved with' : (s.k ?? 'Place')) : null));
    return [
      h('div', { class: 'dh' }, h('h2', {}, 'Saved'), h('span', { class: 'two' }, l.length ? h('button', { 'aria-pressed': String(edit), onclick: () => { this.editing = !edit; this.out = null; o.redraw(); document.querySelector<HTMLElement>('.drawer .two button')?.focus({ preventScroll: true }); } }, edit ? 'Done' : 'Edit') : null, h('button', { onclick: () => this.add({ n: name(o.near()) || 'View', p: o.pose() }) }, 'Save this view'))),
      l.length ? h('ul', { class: 'res' }, ...l.map(row)) : h('p', { class: 'quiet' }, 'None yet. A place is saved from its card.'),
      ...(this.out ? [h('p', { class: 'quiet' }, `${this.out.s.n} was removed. `, h('button', { class: 'lk undo', onclick: () => { const { s, i } = this.out!; this.out = null; const q = [...this.list]; q.splice(i, 0, s); this.put(q); this.hold(i, 2); } }, 'Put it back'))] : []),
      ...(edit || !l.length ? [h('p', { class: 'quiet' }, l.length ? 'Kept in this browser only. ' : '', ...(l.length ? [h('button', { class: 'lk', onclick: () => this.give() }, 'Save the list as a file'), ' · '] : []), h('button', { class: 'lk', onclick: () => this.take() }, 'Add from a file'), l.some((s) => s.me) ? '. The file will hold a view saved where you were: mind who you give it to.' : '')] : []),
    ];
  }
  private give() { const u = URL.createObjectURL(new Blob([fileOf(this.list)], { type: 'application/json' })), a = h('a', { href: u, download: `${CITY.id}-saved-places.json` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10e3); }
  private take() {
    const f = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { const q = f.files?.[0]; f.remove(); if (!q) return; const r = q.size > 1e6 ? 'That file is too large to be a list of places. Nothing was changed.' : read(await q.text().catch(() => '')); if (typeof r === 'string') { this.o.say(r); return; } const j = join(this.list, r); this.out = null; if (this.put(j.list)) this.o.say(j.left ? `${j.came} added. There was no room for ${j.left} more` : j.came ? `${j.came} added` : 'You have all of these already'); } });
    document.body.append(f); f.click();
  }
}
