import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadRegistry } from '../server/src/core/load.ts';
import { asOfWords, BASES, CERTAINTY, FORM, GROUND, isAsOf, KNOWN } from '../shared/known.ts';
import { LAYERS } from '../web/src/live/layers.ts';
import { LOCALE } from '../shared/units.ts';

describe('the words for how a thing is known', () => {
  it('are six, and as many as the model has', () => {
    const type = /export type Basis =([\s\S]*?);\s*(?:\/\/.*)?\n\n/.exec(readFileSync(new URL('../shared/model.ts', import.meta.url), 'utf8'))![1];
    expect(BASES).toEqual(['observed', 'recorded', 'estimated', 'scheduled', 'historical', 'simulated']); expect([...type.matchAll(/\| '(\w+)'/g)].map((m) => m[1]).sort()).toEqual([...BASES].sort());
  });
  it('each have a sign, a word and a meaning of their own; the form of a thing is another question, with a sign of its own', () => {
    const w = Object.values(KNOWN); for (const k of ['sign', 'word', 'means'] as const) expect(new Set(w.map((x) => x[k])).size).toBe(6);
    expect(w.every((x) => [...x.sign].length === 1 && x.means.endsWith('.'))).toBe(true); for (const f of Object.values(FORM)) expect(w.map((x) => x.sign)).not.toContain(f.sign); expect(w.map((x) => x.word)).not.toContain(FORM.representative.word);
  });
  it('serve the sentences of "City activity" too', () => expect(CERTAINTY).toEqual({ observed: 'observed', correlation: 'estimated', inferred: 'estimated' }));
});
describe('the time a record describes', () => {
  it('is a year, a month, a day, or two of them in order', () => {
    for (const s of ['2021', '2026-07', '2026-12-16', '1919/2026', '2026-07/2026-08']) expect([s, isAsOf(s)]).toEqual([s, true]);
    for (const s of ['', 'summer 2021', '21', '2026-13', '2026-02-30', '2026/1919', '2021/', '2021/2021', '2026-12-16.0']) expect([s, isAsOf(s)]).toEqual([s, false]);
  });
  it('is told in words, the way the city writes dates', () => {
    expect([asOfWords('2021'), asOfWords('1919/2026'), asOfWords(null)]).toEqual(['2021', '1919 to 2026', 'not known']);
    expect(asOfWords('2026-12-16')).toBe(LOCALE === 'en-GB' ? '16 December 2026' : 'December 16, 2026'); expect(asOfWords('2026-07/2026-08')).toBe('July 2026 to August 2026');
  });
});
describe('the records of any city', () => {
  // every field is optional: a city that has none of them passes. What is written has to be readable
  const reg = loadRegistry(), ids = (b: unknown) => (typeof b === 'object' ? Object.values(b!) : [b]);
  it('use the agreed words', () => { expect(reg.filter((r) => r.basis && !ids(r.basis).every((b) => BASES.includes(b as any))).map((r) => r.id)).toEqual([]); expect(reg.filter((r) => r.asOf && !isAsOf(r.asOf)).map((r) => r.id)).toEqual([]); });
  it('and keep the parts of the ground apart from the layers', () => expect(LAYERS.filter((l) => l.id in GROUND)).toEqual([]));
});
