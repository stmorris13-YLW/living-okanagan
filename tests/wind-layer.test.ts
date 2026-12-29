import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const WIND = { id: 'wind', name: 'Wind over the ground', group: 'Harbor & sky', on: false, icon: 'wind', color: '#9ab7cc', far: 99 } as any;

describe('the wind over the ground is off at first', () => {
  let kept: Map<string, string>;
  /** a visit: the page is loaded afresh, and the wind layer arrives after start */
  const visit = async () => { vi.resetModules(); const m = await import('../web/src/live/layers.ts'); m.addLayer({ ...WIND }); return m; };
  beforeEach(() => { kept = new Map(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }); });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it('is added switched off', () => { expect(readFileSync(new URL('../web/src/main.ts', import.meta.url), 'utf8')).toMatch(/addLayer\(\{ id: 'wind',[^}]*\bon: false\b/); });
  it('is off for a new visitor', async () => { expect((await visit()).layer('wind').on).toBe(false); });
  it('forgets an "on" saved while that was the default, and no other choice', async () => {
    kept.set('lb.layers', JSON.stringify({ wind: true, trees: false })); const m = await visit(); expect(m.layer('wind').on).toBe(false); expect(m.layer('trees').on).toBe(false);
  });
  it('keeps it on for whoever switches it on afterwards', async () => {
    const m = await visit(); m.layer('wind').on = true; m.saveLayers(); expect((await visit()).layer('wind').on).toBe(true);
  });
});
