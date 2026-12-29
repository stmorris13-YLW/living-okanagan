import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { streetsFrom } from '../web/src/engine/streets.ts';

// the numbers of what the ground is made of, as docs/SHARED-NUMBERS.md hands them out
const doc = readFileSync(new URL('../docs/SHARED-NUMBERS.md', import.meta.url), 'utf8').split('\n## Ground types\n')[1]!.split('\n## ')[0]!;
const no = Object.fromEntries([...doc.matchAll(/^\| (\d+) \| `(\w+)` \|/gm)].map((m) => [m[2]!, Number(m[1])]));
/** a tile's overlay with one triangle of each of these, in this order */
const tile = (...of: string[]) => { const a = new Uint8Array(of.length * 12), i = new Uint16Array(of.length * 3); of.forEach((n, t) => { for (let k = 0; k < 3; k++) { a[(t * 3 + k) * 4] = no[n]!; i[t * 3 + k] = t * 3 + k; } }); return [a, i] as const; };

describe('where the streets of a tile begin', () => {
  it('is after its last pavement', () => { expect(streetsFrom(...tile('park', 'sidewalk', 'sidewalk', 'footpath', 'street', 'rail'))).toBe(9); });
  it('takes no path or street under a pavement along', () => { expect(streetsFrom(...tile('street', 'sidewalk', 'avenue'))).toBe(6); });
  it('leaves areas behind where there is no pavement', () => { expect(streetsFrom(...tile('park', 'parking', 'service', 'highway'))).toBe(6); });
  it('is the end where there are none', () => { expect(streetsFrom(...tile('park', 'sidewalk', 'rail'))).toBe(9); expect(streetsFrom(...tile())).toBe(0); });
  it.each(['footpath', 'service', 'street', 'avenue', 'highway', 'busway', 'kerbside', 'trail', 'cycleway'])('counts a %s', (n) => { expect(streetsFrom(...tile('park', n))).toBe(3); });
});
