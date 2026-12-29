import type { Pose } from '../engine/camera.ts';
import { h } from './dom.ts';

export type View = [string, Partial<Pose>, string?];
/** The named views by the group the city's files give them, in the order of the files. Without groups: one, that has no name. */
export function grouped(views: View[]): [string, View[]][] { const m = new Map<string, View[]>(); for (const v of views) { const g = v[2] ?? '', l = m.get(g); if (l) l.push(v); else m.set(g, [v]); } return [...m]; }
/** The group to show open: that of the nearest view, but for the widest ones, which are near to everything. */
export function nearestGroup(views: View[], at: { x: number; z: number; dist: number }): string {
  if (at.dist > 25000) return views[0]?.[2] ?? ''; let g = '', bd = Infinity;
  for (const [, p, of] of views) { const d = (p.dist ?? 0) > 15000 ? Infinity : Math.hypot((p.x ?? 0) - at.x, (p.z ?? 0) - at.z); if (d < bd) { bd = d; g = of ?? ''; } } return g;
}
/** what the visitor has opened and closed, kept while the page is */
const set = new Map<string, boolean>();
export function viewList(views: View[], go: (p: Partial<Pose>) => void, at: { x: number; z: number; dist: number }): Node[] {
  const chips = (l: View[]) => h('div', { class: 'chips' }, ...l.map(([n, p]) => h('button', { onclick: () => go(p) }, n))), l = grouped(views); if (l.length < 2) return [chips(views)];
  const near = nearestGroup(views, at);
  return l.map(([g, v]) => g ? h('details', { class: 'views', open: set.get(g) ?? g === near, ontoggle: (e: Event) => { const o = (e.target as HTMLDetailsElement).open; if (o !== (set.get(g) ?? g === near)) set.set(g, o); } }, h('summary', {}, h('span', {}, g), h('em', {}, v.length)), chips(v)) : chips(v));
}
