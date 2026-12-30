import { CITY } from '../../../shared/city.ts';
import { answers, arranged, asks, holds, presets, type Preset } from '../live/layer-list.ts';
import { chooseLayers, layerOfEntity, layerOfEvent, LAYERS, type Layer } from '../live/layers.ts';
import type { Live } from '../live/store.ts';
import { trustOf, type LayerTrust } from '../live/trust.ts';
import { iconPath } from '../live/world.ts';
import { h, plainText, svg } from './dom.ts';
import { knownLine, sourceList, sourceWords } from './known-lines.ts';
import { links } from './place.ts';

/**
 * The Layers drawer. A city with `layers` in its city.json gets its own groups, a filter, presets, and for each layer its source, how it is
 * known and its age; any other gets the plain list. It knows no layer by name: a new one needs its row and its source record, and nothing here.
 */
interface Around {
  live: Live; drawer: HTMLElement;
  /** the layers have changed: save them and show it on the map */ changed: () => void;
  /** the number beside a layer, and a button if its things can be followed */ count: (l: Layer, n: number) => Node;
  /** the switches that are not layers: names, trails and so on */ view: () => HTMLElement[];
}
type Line = { l: Layer; box: HTMLInputElement; row: HTMLElement; known: HTMLElement; src: HTMLButtonElement; more: HTMLElement; n: number };

export class LayersPanel {
  private lines: Line[] = []; private sums: [HTMLElement, Layer[]][] = []; private q = ''; private quietOpen = false; private undo: { back: () => boolean; /** the list as it was left */ now: Map<string, boolean>; said: string } | null = null;
  /** groups the visitor has opened or closed, and layers whose sources are shown, for as long as the page is open */ private set = new Map<string, boolean>(); private more = new Set<string>();
  private input = h('input', { type: 'search', placeholder: 'Find a layer or a source', 'aria-label': 'Find a layer or a source', value: '', oninput: () => { this.q = this.input.value; this.fill(); this.tell(); this.o.drawer.scrollTop = 0; } });
  private head = h('button', { onclick: () => { const any = LAYERS.some((l) => l.on); this.choose(new Map(LAYERS.map((l) => [l.id, !any])), any ? 'All layers off.' : 'All layers on.'); } });
  private chips = h('div', { class: 'chips presets', role: 'group', 'aria-label': 'Show the layers for' }); private said = h('span', { role: 'status' }); private back = h('button', { class: 'lk', hidden: true, onclick: () => this.goBack() }, 'Undo'); private list = h('div');
  constructor(private o: Around) { if (CITY.layers) setInterval(() => { if (this.input.isConnected) this.tick(); }, 5000); }

  render() {
    if (!CITY.layers) return this.plain(); const { drawer } = this.o;
    if (!this.input.isConnected) {
      this.q = this.input.value = ''; this.undo = null; this.chips.replaceChildren(...presets().map((p) => h('button', { onclick: () => this.preset(p) }, p.name)));
      drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'Layers'), this.head), this.input, this.chips, h('p', { class: 'quiet told' }, this.said, this.back), this.list); this.said.textContent = '';
    }
    this.fill();
  }

  // ------------------------------------------------------------ choosing
  private preset(p: Preset) { const m = asks(p); this.choose(m, () => `${p.name}: ${LAYERS.filter((l) => l.on).length} layers on.`); }
  private choose(m: ReturnType<typeof asks>, said: string | (() => string)) { const back = chooseLayers(m); this.o.changed(); this.undo = { back, now: new Map(LAYERS.map((l) => [l.id, l.on])), said: typeof said === 'string' ? said : said() }; this.sync(); this.tell(); }
  private goBack() { const ok = this.undo?.back(); this.undo = null; if (ok) this.o.changed(); this.sync(); this.tell(); if (ok) this.said.textContent = 'As it was before.'; this.head.focus({ preventScroll: true }); }
  private views = 0; private tell() { const n = this.lines.length + this.views; this.said.textContent = this.q.trim() ? (n ? `${n} found` : 'No layer or source by that name') : (this.undo?.said ?? ''); this.back.hidden = !this.undo || !!this.q.trim(); }

  // ------------------------------------------------------------ the list
  private counts() { const m = new Map<string, number>(), add = (l?: Layer) => { if (l) m.set(l.id, (m.get(l.id) ?? 0) + 1); }; for (const e of this.o.live.entities.values()) add(layerOfEntity(e)); for (const e of this.o.live.events.values()) add(layerOfEvent(e)); return m; }
  private empty = (l: Layer, m: Map<string, number>) => !(m.get(l.id) ?? l.n) && !l.drawn && !l.overlay;
  /** which rows there are, and in which place: when this changes the list is made again */ private shape = '';
  private shapeOf(m: Map<string, number>) { return LAYERS.map((l) => l.id + (this.empty(l, m) ? '-' : '')).join(); }
  private fill() {
    const m = this.counts(), { drawer, live } = this.o, q = this.q.trim(), at = this.list.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null, held = at && (at.dataset.k ?? at.closest('.lyr')?.querySelector<HTMLElement>('input')!.dataset.k), nth = at && !held ? [...this.list.querySelectorAll('.view input')].indexOf(at) : -1, y = drawer.scrollTop;
    this.shape = this.shapeOf(m); this.lines = []; this.sums = []; const quiet: Layer[] = [], out: Node[] = [], fits = (l: Layer) => !q || answers(q, l, trustOf(l.id, live));
    arranged().forEach((g, i) => { const ls = g.layers.filter((l) => fits(l) && (!this.empty(l, m) || (quiet.push(l), false))); if (ls.length) out.push(this.group(g.name, ls, m, i === 0)); });
    if (quiet.length) out.push(h('details', { class: 'quietly', open: !!q || this.quietOpen, ontoggle: (e: Event) => { if (!this.q.trim()) this.quietOpen = (e.target as HTMLDetailsElement).open; } }, h('summary', { 'data-k': 'quiet' }, `${quiet.length} with nothing to show now`), ...quiet.map((l) => this.line(l, 0))));
    const view = this.o.view().filter((v) => !q || plainText(v.textContent ?? '').includes(plainText(q))); this.views = q ? view.length : 0; if (view.length) out.push(h('fieldset', { class: 'view' }, h('legend', {}, 'View'), ...view));
    this.list.replaceChildren(...out); this.sync(); drawer.scrollTop = y; if (at) (held ? this.list.querySelector<HTMLElement>(`[data-k="${CSS.escape(held)}"]`) : this.list.querySelectorAll<HTMLElement>('.view input')[nth])?.focus({ preventScroll: true });
  }
  private group(name: string, ls: Layer[], m: Map<string, number>, first: boolean) {
    const sum = h('em'), open = () => this.set.get(name) ?? first; this.sums.push([sum, ls]);
    return h('details', { class: 'views', open: !!this.q.trim() || open(), ontoggle: (e: Event) => { const o = (e.target as HTMLDetailsElement).open; if (!this.q.trim() && o !== open()) this.set.set(name, o); } }, h('summary', { 'data-k': 'g:' + name }, h('span', {}, name), sum), h('div', { role: 'group', 'aria-label': name }, ...ls.map((l) => this.line(l, m.get(l.id) ?? l.n ?? 0))));
  }
  private line(l: Layer, n: number): HTMLElement {
    const id = 'ly-' + l.id, known = h('span', { class: 'known', id: id + '-k' }), more = h('div', { class: 'more-src', id: id + '-m', hidden: true });
    const box = h('input', { type: 'checkbox', 'data-k': 'on:' + l.id, 'aria-describedby': id + '-k', onchange: () => { l.on = box.checked; this.undo = null; this.o.changed(); this.sync(); this.tell(); } });
    const src = h('button', { class: 'src-of', 'data-k': 'src:' + l.id, 'aria-controls': id + '-m', onclick: () => { if (this.more.has(l.id)) this.more.delete(l.id); else this.more.add(l.id); this.sync(); } });
    const row = h('div', { class: 'lyr' }, h('div', { class: 'top' }, h('label', { class: 'ly' }, box, l.overlay ? h('i', { class: 'sw', style: `--c:${l.color}` }) : svg(iconPath(l.icon), 17), h('span', {}, l.name)), this.o.count(l, n)), h('div', { class: 'sub' }, known, src), more, this.elsewhere(l));
    this.lines.push({ l, box, row, known, src, more, n }); return row;
  }

  /** what the layer leaves out, and who tells it */
  private elsewhere(l: Layer): HTMLElement | '' {
    const e = CITY.layers!.elsewhere?.find((q) => q.on[0] === l.id), k = 'else:' + l.id; if (!e) return '';
    return h('div', { class: 'else' }, h('p', {}, e.say), h('details', { open: this.set.get(k) ?? false, ontoggle: (ev: Event) => this.set.set(k, (ev.target as HTMLDetailsElement).open) }, h('summary', { 'data-k': k }, 'The pages of the towns'), h('p', {}, ...links(e.pages, ' '))));
  }

  // ------------------------------------------------------------ kept true while it is open
  private tick() { if (this.shapeOf(this.counts()) !== this.shape && !this.list.contains(document.activeElement)) this.fill(); else this.sync(); }
  /** Everything that can have changed, in the rows that are there: nothing is made anew, so the keyboard stays where it is. */
  private sync() {
    const m = this.counts(), now = this.o.live.now(), /* a space between, for who listens */ put = (e: HTMLElement, kids: Node[]) => { const w = h('div', {}, ...kids.flatMap((k, i) => (i ? [' ', k] : [k]))); if (w.innerHTML !== e.innerHTML) e.replaceChildren(...w.childNodes); };
    if (this.undo && !holds(this.undo.now)) { this.undo = null; this.tell(); }
    this.head.textContent = LAYERS.some((l) => l.on) ? 'Clear' : 'All'; this.head.setAttribute('aria-label', this.head.textContent === 'All' ? 'All layers on' : 'Clear all layers');
    presets().forEach((p, i) => { const b = this.chips.children[i], on = holds(asks(p)); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    for (const [e, ls] of this.sums) e.textContent = `${ls.filter((l) => l.on).length} of ${ls.length} on`;
    for (const r of this.lines) {
      const { l } = r, t: LayerTrust = trustOf(l.id, this.o.live), n = m.get(l.id) ?? l.n ?? 0, open = this.more.has(l.id); r.box.checked = l.on; put(r.known, knownLine(t, now));
      if (n !== r.n) { r.n = n; const b = r.row.querySelector('.top')!.lastElementChild!; if (b !== document.activeElement) b.replaceWith(this.o.count(l, n)); }
      const who = sourceWords(t); if (r.src.textContent !== who) r.src.textContent = who; r.src.hidden = !who; r.src.setAttribute('aria-expanded', String(open)); r.src.setAttribute('aria-label', `${who}: the sources of ${l.name}`);
      r.more.hidden = !open || !who; if (!r.more.hidden && !r.more.contains(document.activeElement)) put(r.more, [...(l.note ? [h('p', {}, `Note: ${l.note}`)] : []), ...sourceList(t, now)]);
    }
  }

  // ------------------------------------------------------------ a city that sets nothing
  private plain() {
    const m = this.counts(), quiet = (l: Layer) => this.empty(l, m), any = LAYERS.some((l) => l.on), again = () => { this.o.changed(); this.plain(); };
    const row = (l: Layer) => h('label', { class: 'ly' + (quiet(l) ? ' none' : '') }, h('input', { type: 'checkbox', checked: l.on, onchange: (e: Event) => { l.on = (e.target as HTMLInputElement).checked; this.o.changed(); } }), l.overlay ? h('i', { class: 'sw', style: `--c:${l.color}` }) : svg(iconPath(l.icon), 17), h('span', {}, l.name, l.note ? h('em', {}, l.note) : null), this.o.count(l, m.get(l.id) ?? l.n ?? 0));
    const groups = arranged().map((g) => [g.name, g.layers.filter((l) => !quiet(l))] as const).filter(([, ls]) => ls.length), none = LAYERS.filter(quiet);
    this.o.drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'Layers'), h('button', { onclick: () => { for (const l of LAYERS) l.on = !any; again(); } }, any ? 'Clear' : 'All')), ...groups.map(([name, ls]) => h('fieldset', {}, h('legend', {}, name), ...ls.map(row))),
      ...(none.length ? [h('details', { class: 'quietly', open: this.quietOpen, ontoggle: (e: Event) => { this.quietOpen = (e.target as HTMLDetailsElement).open; } }, h('summary', {}, `${none.length} with nothing to show now`), h('fieldset', {}, ...none.map(row)))] : []), h('fieldset', {}, h('legend', {}, 'View'), ...this.o.view()));
  }
}
