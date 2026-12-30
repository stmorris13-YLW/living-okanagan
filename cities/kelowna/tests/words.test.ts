import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cityFiles, type City } from '../../../shared/city.ts';
import { BASES, FORM, KNOWN } from '../../../shared/known.ts';
import type { SourceRecord } from '../../../shared/model.ts';
import { KEY_BASIS } from '../../../web/src/ui/keys.ts';

/** The agreed words (docs/DATA-TRUST.md) wherever the page tells how a thing is known: in About, on the keys and in the notes of layers. */
const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8'), city = cityFiles('kelowna') as City, records = ['../registry/sources.json', '../registry/map.json'].flatMap((p) => { const d = JSON.parse(read(p)); return (Array.isArray(d) ? d : d.sources) as SourceRecord[]; });
describe('the keys', () => {
  it('say of each layer what its source records say', () => { for (const [id, b] of Object.entries(KEY_BASIS)) { const of = records.filter((r) => r.shows?.includes(id)).map((r) => (typeof r.basis === 'object' ? r.basis[id] : r.basis)); expect(new Set(of), id).toEqual(new Set([b])); } });
  it('all carry the sign and its word', () => { const k = read('../../../web/src/ui/keys.ts'), a = read('../../../web/src/ui/app.ts'); for (const id of ['radar', 'burned', 'wind']) expect(k).toContain(`basisMark(KEY_BASIS.${id})`); expect(a).toContain('basisMark(KEY_BASIS.warmth)'); });
});
describe('About', () => {
  const form = city.text!.form!, about = city.text!.about!;
  it('lists every word from the one place they are kept in', () => { expect(read('../../../web/src/ui/app.ts')).toMatch(/How it knows'\)\), wordList\(\)/); expect(BASES).toHaveLength(6); expect(read('../../../web/src/ui/known-lines.ts')).toMatch(/BASES\.map\(\(b\) => h\('li', \{\}, basisMark\(b\).*FORM\.representative\.means.*FORM\.partly\.means/); });
  it('tells in those words what is drawn, and calls nothing by two of them', () => {
    for (const w of ['recorded', 'observed', 'estimated', 'simulated', 'representative']) expect(form, w).toMatch(new RegExp(`\\b${w}\\b`)); expect(about).toMatch(/observed/); expect(form).not.toMatch(/stylized|approximate|\bmodels?\b/);
    const of = (thing: string) => [...Object.values(KNOWN).map((k) => k.word), FORM.representative.word].filter((w) => form.split('. ').some((s) => new RegExp(thing, 'i').test(s) && new RegExp(`\\b${w}\\b`, 'i').test(s)));
    expect(of('parked cars')).toEqual(['Simulated']); expect(of('\\bboats\\b')).toEqual(['Simulated']); expect(of('awnings')).toEqual(['Representative']); expect(of('the wind')).toEqual(['Estimated']);
  });
});
it('the text of a landmark calls simulated what has no single thing behind it: boats and trees are not representative', () => {
  for (const m of city.landmarks!) for (const s of `${m.about ?? ''} ${m.drawn ?? ''}`.split(/(?<=[.;])\s+/)) if (/\b(boats|each tree)\b/i.test(s)) expect(s, m.name).not.toMatch(/\brepresentative\b/i);
});
