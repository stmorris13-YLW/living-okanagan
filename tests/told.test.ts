import { afterEach, describe, expect, it, vi } from 'vitest';
import { cityFiles, setAside, type City } from '../shared/city.ts';
import { Texts } from '../web/src/live/told.ts';
import { landmarkCard } from '../web/src/ui/place.ts';

const kelowna = cityFiles('kelowna') as City, turn = () => new Promise((r) => setTimeout(r));
afterEach(() => vi.unstubAllGlobals());

describe('the texts of the landmarks, put aside for a file of their own', () => {
  it('come back whole: every card is the one it was', () => {
    const { city, told } = setAside(kelowna), all = kelowna.landmarks!; expect(city.landmarks!.map((m) => m.name)).toEqual(all.map((m) => m.name)); expect(Object.keys(told).length).toBeGreaterThan(400);
    city.landmarks!.forEach((m, i) => { expect(landmarkCard(m, null, kelowna.rocks, told[m.name])).toEqual(landmarkCard(all[i], null, kelowna.rocks)); for (const k of ['kind', 'at', 'km', 'shape', 'lies'] as const) expect(m[k]).toEqual(all[i][k]); for (const k of ['about', 'link', 'rock', 'rockToo', 'drawn'] as const) expect(m[k]).toBeUndefined(); });
    expect(kelowna.landmarks![0].about).toBeTruthy();   // the city itself is left as it was
  });
  it('stay in the page where two landmarks share a name, and where there are none to put aside', () => {
    const at: [number, number] = [0, 0], two = setAside({ ...kelowna, landmarks: [{ name: 'A', kind: 'Statue', at, about: 'One.' }, { name: 'A', kind: 'Statue', at, about: 'Two.' }, { name: 'B', kind: 'Statue', at }] });
    expect(two.told).toEqual({}); expect(two.city.landmarks!.map((m) => m.about)).toEqual(['One.', 'Two.', undefined]); const { landmarks: _, ...none } = kelowna; expect(setAside(none as City)).toEqual({ city: none, told: {} });
  });
  it('are asked for once, by the first card, which says that they are coming, or that they did not come', async () => {
    const m = setAside(kelowna).city.landmarks![0], T = new Texts('/city/landmarks.json?v=1'), done = vi.fn(), say = () => landmarkCard(m, null, undefined, T.of(m.name), T.wait).text;
    const f = vi.fn(async () => ({ ok: false, status: 503 }) as Response); vi.stubGlobal('fetch', f); void T.load(done); expect(say()).toMatch(/^Loading/); await turn(); expect(say()).toMatch(/could not be loaded/); expect(done).not.toHaveBeenCalled();
    void T.load(done); expect(f).toHaveBeenCalledTimes(1);   // not again at once
    const G = new Texts('/x'), g = vi.fn(async () => ({ ok: true, json: async () => ({ [m.name]: { about: 'Here.' } }) }) as unknown as Response); vi.stubGlobal('fetch', g); void G.load(done); void G.load(done); await turn(); void G.load(done);
    expect(g).toHaveBeenCalledTimes(1); expect(G.of(m.name)).toEqual({ about: 'Here.' }); expect(G.of('toString')).toBeNull(); expect(G.wait).toMatch(/Reload the page/);
  });
});
