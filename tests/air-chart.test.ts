// The height scale of the chart of the air (web/src/ui/readings.ts): "1,500 m" used to lose its first figure at the edge (docs/PHONE-FAULTS.md, 11).
import { expect, it, vi } from 'vitest';
import type { Met } from '../web/src/live/field.ts';

it('leaves room for its longest height', async () => {
  class N {} const node = (): any => { const a: Record<string, any> = {}, n: any = Object.assign(new N(), { a, kids: [] as any[], classList: { add() {}, remove() {}, toggle() {} }, style: {}, addEventListener() {}, setAttribute: (k: string, v: any) => { a[k] = String(v); }, append: (...k: any[]) => n.kids.push(...k), replaceChildren: (...k: any[]) => { n.kids = k; } }); return n; };
  vi.stubGlobal('Node', N); vi.stubGlobal('document', { createElementNS: node, createElement: node, createTextNode: (t: string) => t }); vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} });
  const { airChart } = await import('../web/src/ui/readings.ts'), all = (n: any): any[] => [n, ...(n?.kids ?? []).flatMap(all)];
  const at = (...ys: number[]) => { const l = all(airChart(ys.map((y, i) => ({ id: String(i), name: 'S' + i, x: 0, z: 0, y, c: 5 - i }) as unknown as Met & { c: number }), () => {})), t = l.filter((n) => n?.a?.['text-anchor'] === 'end'); return { x: Number(t[0].a.x), text: t.map((n) => all(n).map((k) => (typeof k === 'string' ? k : (k?.textContent ?? ''))).join('')) }; };
  const low = at(340, 420, 600), high = at(340, 900, 1850), longest = Math.max(...high.text.map((t) => t.length)); expect(longest).toBeGreaterThanOrEqual(7);
  // figures of 10 units are no wider than 5.6 each; the text ends at x, so it needs that much on its left
  expect(high.x).toBeGreaterThan(longest * 5.6); expect(low.x).toBeLessThanOrEqual(high.x);
});
