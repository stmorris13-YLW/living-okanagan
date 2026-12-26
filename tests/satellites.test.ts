import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Adapter } from '../server/src/core/adapter.ts';

// The International Space Station, as CelesTrak writes it, with a fresh epoch
const iss = () => ({ OBJECT_NAME: 'ISS (ZARYA)', NORAD_CAT_ID: 25544, EPOCH: new Date(Date.now() - 3600e3).toISOString().slice(0, -1), MEAN_MOTION: 15.4999616, ECCENTRICITY: 0.0006647, INCLINATION: 51.6324, RA_OF_ASC_NODE: 72.1812, ARG_OF_PERICENTER: 167.1757, MEAN_ANOMALY: 192.9402, BSTAR: 0.0002 });

/** Polls the feed once and says which addresses it asked, and how many satellites it follows. */
const poll = async (copy?: string) => {
  vi.resetModules(); // it remembers the orbits it has
  const feed = ((await import('../server/src/adapters/science/sky.ts')).default as Adapter[]).find((a) => a.id === 'celestrak')!;
  const asked: string[] = []; let tracked = 0;
  await feed.poll!({
    json: async (u: string) => { asked.push(u); return [iss()]; }, cacheGet: () => undefined, cacheSet: () => {}, setEntities: () => {}, setEvents: () => {},
    env: (_: string, v: any) => { tracked = v.tracked; }, secret: (n: string) => (feed.optional?.includes(n) && n === 'SATELLITES_URL' ? copy : undefined),
  } as any);
  return { asked, tracked };
};

describe('where the orbits of the satellites come from', () => {
  afterEach(() => { vi.resetModules(); });
  it('is CelesTrak, unless told otherwise', async () => {
    expect(await poll()).toEqual({ tracked: 1, asked: ['stations', 'visual'].map((g) => `https://celestrak.org/NORAD/elements/gp.php?GROUP=${g}&FORMAT=json`) });
  });
  it('is the copy that SATELLITES_URL names, with or without a slash at its end', async () => {
    const asked = ['https://copy.example/x/stations.json', 'https://copy.example/x/visual.json'];
    expect(await poll('https://copy.example/x')).toEqual({ tracked: 1, asked });
    expect(await poll('https://copy.example/x/')).toEqual({ tracked: 1, asked });
  });
});
