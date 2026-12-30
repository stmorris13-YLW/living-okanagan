import './postcard.css';
import { CITY } from '../../../shared/city.ts';
import { SETTINGS } from '../engine/device.ts';
import type { Engine } from '../engine/engine.ts';
import { attribution } from './attribution.ts';
import { LOCALE } from '../../../shared/units.ts';
import { dayKey, fTime, h, svg } from './dom.ts';

/**
 * A postcard of the view: the map as it is on the screen, without the controls, on a card that says what it shows, in which light, and whose
 * data it is. It is made in the page and goes nowhere unless the visitor saves or hands it on. In a city with `postcard`.
 */
export type Form = 'wide' | 'upright';
/** the address on the card: where the city is published, not where this copy of the page happens to run */
export const address = (url: string) => { const u = new URL(url); return u.host + u.pathname.replace(/\/$/, ''); };
export interface Words { name: string; area: string; /** what is previewed, empty for the light of now */ light: string; at: number; /** when the card was made, where that is another time */ made?: number; past?: boolean; year?: number | null; /** whose lines lie over the map, beside what the city credits at all times */ also?: string[] }

// ------------------------------------------------------------ apart from the page, so that it can be tested without one
/** the size of a card and of its picture; the text below it takes the rest */
export const SIZE: Record<Form, { w: number; h: number; m: number; foot: number }> = { wide: { w: 1800, h: 1200, m: 46, foot: 214 }, upright: { w: 1200, h: 1800, m: 42, foot: 300 } };
export const picture = (f: Form) => { const s = SIZE[f]; return { w: s.w - 2 * s.m, h: s.h - s.m - s.foot }; };
/** The part of the screen that goes on the card: as large as fits, round the middle of the view. */
export function cut(w: number, hh: number, f: Form, midX = w / 2, midY = hh / 2) { const p = picture(f), k = Math.min(w / p.w, hh / p.h), cw = p.w * k, ch = p.h * k, on = (mid: number, size: number, all: number) => Math.min(all - size, Math.max(0, mid - size / 2)); return { x: on(midX, cw, w), y: on(midY, ch, hh), w: cw, h: ch }; }
/** Pixels to a CSS pixel: enough for the card, but never a frame of more than `most` pixels or `side` long. */
export const density = (w: number, hh: number, cw: number, f: Form, most: number, side: number) => Math.min(picture(f).w / cw, Math.sqrt(most / (w * hh)), side / Math.max(w, hh));
/** Whose data the picture shows, each named once. */
export const credits = (always: string[], also: string[] = []) => [...always, ...also.filter((n) => !always.some((a) => a.includes(n) || n.startsWith(a)))];
/** How small the credits are written so that all of them have room under what stands above: the size, how far apart the lines are, and the lines. */
export function small(t: string, w: number, high: number, most: number, wide: (size: number) => (s: string) => number) {
  for (const size of [most, 19, 17, 15, 13, 12]) { const l = lines(t, w, wide(size)), step = size * 1.32; if (size === 12 || (l.length - 1) * step + size * 0.8 <= high) return { size, step, l }; } throw new Error('no size');
}
/** The second line: the day, and whether the light is that of the day. */
export function when(o: Words): string {
  const on = (t: number) => new Date(t).toLocaleDateString(LOCALE, { timeZone: CITY.tz, day: 'numeric', month: 'long', year: 'numeric' }), day = on(o.at), fires = o.year == null ? '' : `, with the wildfires up to ${o.year}`;
  if (o.past) return `Recorded ${day}, ${fTime(o.at)}${o.light ? `, shown in a preview of ${o.light}` : ''}${fires}`;
  return o.light ? `Preview of ${o.light}${fires}. Made ${on(o.made ?? o.at)}` : `${day}, ${fTime(o.at)}${fires}`;
}
export const fileName = (o: Words, f: Form) => `${[CITY.title, o.name === CITY.title ? '' : o.name, dayKey(o.at), f].filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.jpg`;
/** Text broken into lines no wider than `w`; what does not fit into `most` of them ends in dots. */
export function lines(t: string, w: number, wide: (s: string) => number, most = 9): string[] {
  const out: string[] = []; let l = ''; for (const q of t.split(/\s+/).filter(Boolean)) { if (l && wide(`${l} ${q}`) > w) { out.push(l); l = q; } else l = l ? `${l} ${q}` : q; } if (l) out.push(l); if (out.length > most) { out.length = most; out[most - 1] += '…'; }
  return out.map((s) => { if (wide(s) <= w) return s; let q = s.replace(/…$/, ''); while (q && wide(`${q}…`) > w) q = q.slice(0, -1); return `${q}…`; });
}

// ------------------------------------------------------------ on the page
const PAPER = '#f6f1e6', INK = '#1d2126', DIM = '#5a5b57', ICON = 'M3 5h18v14H3zM3 15.500l5-5 4 4 3-3 6 6M16 8.500h.01', SERIF = 'Newsreader, Georgia, serif', SANS = '"Instrument Sans Variable", system-ui, sans-serif';
export interface Desk { en: Engine; name: () => { name: string; area: string }; light: () => string; at: () => number; past: () => boolean; year: () => number | null; also?: () => string[]; /** the view would tell where the visitor is */ tells: () => boolean; say: (s: string) => void; /** put away what lies over the map */ before: () => void }
export class Postcard {
  button = h('button', { class: 'ib pcard', id: 'b-postcard', title: 'Make a postcard of this view', 'aria-label': 'Make a postcard of this view', onclick: () => void this.open() }, svg(ICON, 22));
  private box: HTMLDialogElement | null = null; private form: Form = 'wide'; private shot: HTMLCanvasElement | null = null; private words!: Words; private blob: Blob | null = null; private run = 0;
  constructor(private o: Desk) {}
  /** What the card says of the view as it is now; a name that the visitor wrote stays. */
  private read() { const { o } = this, v = o.name(), own = this.own; this.words = { name: own ?? v.name, area: v.area, light: o.light(), at: o.at(), made: Date.now(), past: o.past(), year: o.year(), also: o.also?.() }; }
  private own: string | null = null;
  private why() { return this.o.en.r.getContext().isContextLost() ? 'The picture was too much for this device. The map loads again.' : 'The picture could not be made on this device. The map goes on as before.'; }
  /** The map drawn once more, large enough for the card, and the part of it that goes on it. */
  private take(): HTMLCanvasElement {
    const { en } = this.o, w = en.canvas.clientWidth, hh = en.canvas.clientHeight, [sx, sy] = en.rig.offset, c = cut(w, hh, this.form, w / 2 + sx, hh / 2 + sy), gl = en.r.getContext(), side = Math.min(8192, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number), k = density(w, hh, c.w, this.form, SETTINGS[en.tier].maxPx /* no more than the map may take at its best on this device */, side);
    return en.still(k, (from) => { const to = document.createElement('canvas'), r = from.width / w; to.width = Math.round(c.w * r); to.height = Math.round(c.h * r); const g = to.getContext('2d'); if (!g) throw new Error('no canvas'); g.drawImage(from, c.x * r, c.y * r, c.w * r, c.h * r, 0, 0, to.width, to.height); const m = g.getImageData(to.width >> 1, to.height >> 1, 1, 1).data; if (!m[3]) throw new Error('the picture is empty'); return to; });
  }
  async open() {
    if (this.box) return; const { o } = this; if (o.tells()) { o.say('This view is centred on where you are, and a postcard does not tell that. Move the map to somewhere else first.'); return; }
    this.own = null; this.read(); o.before(); this.form = innerHeight > innerWidth ? 'upright' : 'wide';
    try { this.shot = this.take(); } catch (e) { console.warn('postcard', e); o.say(this.why()); return; }
    this.show();
  }
  private show() {
    const file = () => new File([this.blob!], fileName(this.words, this.form), { type: 'image/jpeg' }), canShare = () => { try { return matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [new File([new Blob(['x'])], 'x.jpg', { type: 'image/jpeg' })] }); } catch { return false; } }; const c = h('canvas', { role: 'img' }), note = h('p', { class: 'quiet', role: 'status' });
    const save = () => { if (!this.blob) return; const a = h('a', { href: URL.createObjectURL(this.blob), download: fileName(this.words, this.form) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3); note.textContent = 'Saved to your downloads.'; };
    const give = async () => { if (!this.blob) return; try { await navigator.share({ files: [file()], title: this.words.name }); } catch (e) { if ((e as Error)?.name !== 'AbortError') save(); } };
    const does = [...(canShare() ? [h('button', { class: 'pri', onclick: () => void give() }, 'Share')] : []), h('button', { class: canShare() ? '' : 'pri', onclick: save }, 'Save the picture')]; for (const b of does) b.disabled = true;
    const make = async () => { const run = ++this.run; for (const b of does) b.disabled = true; try { await paint(c, this.shot!, this.form, this.words); const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.92)); if (run !== this.run || !this.box) return; if (!b) throw new Error('no picture'); this.blob = b; for (const q of does) q.disabled = false; } catch (e) { if (run !== this.run) return; console.warn('postcard', e); note.textContent = this.why(); } };
    const tabs = (['wide', 'upright'] as Form[]).map((f) => h('button', { 'aria-pressed': String(f === this.form), class: f === this.form ? 'on' : '', onclick: () => { if (f === this.form) return; if (this.o.tells()) { note.textContent = 'The map has moved to where you are, and a postcard does not tell that.'; return; } const was = this.form; this.form = f; try { this.shot = this.take(); } catch (e) { console.warn('postcard', e); this.form = was; note.textContent = this.why(); return; } this.read(); name.value = this.words.name; label(); note.textContent = ''; tabs.forEach((b, i) => { const y = ['wide', 'upright'][i] === f; b.classList.toggle('on', y); b.setAttribute('aria-pressed', String(y)); }); void make(); } }, f === 'wide' ? 'Wide' : 'Upright'));
    const label = () => c.setAttribute('aria-label', `Postcard: ${this.words.name}. ${when(this.words)}`); let wait: ReturnType<typeof setTimeout>;
    const name = h('input', { type: 'text', maxLength: 60, value: this.words.name, oninput: () => { this.own = this.words.name = name.value.trim(); label(); for (const b of does) b.disabled = true; clearTimeout(wait); wait = setTimeout(() => void make(), 250); } }) as HTMLInputElement; label();
    const box = this.box = h('dialog', { class: 'pc', 'aria-labelledby': 'postcard-h' }, h('header', {}, h('h2', { id: 'postcard-h' }, 'Postcard'), h('div', { class: 'tabs', role: 'group', 'aria-label': 'Form' }, ...tabs), h('button', { class: 'pc-x', 'aria-label': 'Close', onclick: () => box.close() }, svg('M6 6l12 12M18 6L6 18', 16))), h('div', { class: 'pc-pic' }, c), h('label', {}, h('span', {}, 'Written on it'), name), h('footer', {}, ...does), note, h('p', { class: 'quiet' }, 'Made on this device. Nothing is sent to us.')) as HTMLDialogElement;
    box.addEventListener('keydown', (e) => e.stopPropagation()); let out = false; const beside = (e: MouseEvent) => { const r = box.getBoundingClientRect(); return e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); }; box.addEventListener('pointerdown', (e) => { out = beside(e); }); box.addEventListener('click', (e) => { if (out && beside(e)) box.close(); });
    box.addEventListener('close', () => { clearTimeout(wait); this.run++; box.remove(); this.box = null; this.shot = null; this.blob = null; c.width = c.height = 0; this.button.focus({ preventScroll: true }); }); document.body.append(box); box.showModal(); void make();
  }
}
/** The card itself, on a canvas: the picture, the name, the light, the credits, and where the map is. */
export async function paint(c: HTMLCanvasElement, shot: HTMLCanvasElement, f: Form, o: Words): Promise<void> {
  await Promise.all([`500 60px ${SERIF}`, `400 30px ${SANS}`].map((s) => document.fonts.load(s).catch(() => [])));
  const S = SIZE[f], P = picture(f), q = Math.min(1, Math.max(0.6, shot.width / P.w)); c.width = Math.round(S.w * q); c.height = Math.round(S.h * q); const g = c.getContext('2d'); if (!g) throw new Error('no canvas'); g.scale(q, q); g.fillStyle = PAPER; g.fillRect(0, 0, S.w, S.h); g.imageSmoothingQuality = 'high'; g.drawImage(shot, S.m, S.m, P.w, P.h);
  const up = f === 'upright', wide = (font: string) => (s: string) => { g.font = font; return g.measureText(s).width; }, put = (t: string, x: number, y: number, font: string, col: string, right = false) => { g.font = font; g.fillStyle = col; g.textAlign = right ? 'right' : 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, x, y); }, L = S.m + 4, R = S.w - S.m - 4, top = S.m + P.h;
  const big = `500 ${up ? 58 : 60}px ${SERIF}`, mid = `400 ${up ? 28 : 29}px ${SANS}`, own = `500 ${up ? 32 : 34}px ${SERIF}`, host = address(CITY.home ?? location.origin + location.pathname), side = Math.max(wide(own)(CITY.title), wide(mid)(host));
  const room = R - L - side - 50; put(lines(o.name || CITY.title, room, wide(big), 1)[0] ?? '', L, top + 72, big, INK); const twice = o.name === CITY.title; if (!twice) put(CITY.title, R, top + 62, own, INK, true); put(host, R, top + (twice ? 66 : 101), mid, DIM, true);
  let y = top + 117; for (const l of lines([o.area, when(o)].filter(Boolean).join(' · '), room, wide(mid), 2)) { put(l, L, y, mid, DIM); y += 38; }
  const by = small(credits(attribution(CITY).map((a) => (typeof a === 'string' ? a : a[0])), o.also).map((a) => a.replace(/ /g, '\u00a0')).join(' · '), R - L, S.h - 24 - (y - 38 + 12), up ? 21.5 : 22, (n) => wide(`400 ${n}px ${SANS}`)), all = by.l.map((l) => l.replace(/^· | ·$/g, '')); all.forEach((l, i) => put(l, L, S.h - 24 - (all.length - 1 - i) * by.step, `400 ${by.size}px ${SANS}`, DIM));
}
