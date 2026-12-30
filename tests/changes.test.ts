// What changed is written down in a file for each change, docs/changes/, and no longer in the one list where every two branches met.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = 'docs/changes', CLOSED = '2026-12-30';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The day in a title's brackets, "(29 December 2026, with the map ...)", as 2026-12-29 */
const day = (title: string) => { const m = /\((\d{1,2}) ([A-Z][a-z]+) (\d{4})\b[^)]*\)\s*$/.exec(title), n = MONTHS.indexOf(m?.[2] ?? ''); return m && n >= 0 ? `${m[3]}-${String(n + 1).padStart(2, '0')}-${m[1]!.padStart(2, '0')}` : null; };
/** Titles of the closed list that are too new for it, or have no date that can be read: only the oldest has none. A line under an old title is not noticed */
const late = (log: string) => log.split('\n').filter((l) => /^### /.test(l) && l !== '### The first version' && (day(l) ?? '9999') > CLOSED);

describe('what changed', () => {
  it.each(readdirSync(DIR).filter((f) => f !== 'README.md'))('%s has a date and a name, and a title of the same day', (f) => {
    expect(f, 'call it <date>-<name>.md, in small letters').toMatch(/^\d{4}-\d\d-\d\d-[a-z0-9]+(-[a-z0-9]+)*\.md$/);
    const title = readFileSync(`${DIR}/${f}`, 'utf8').split('\n')[0]!;
    expect(title, 'the first line is "# Title (30 December 2026)"').toMatch(/^# \S/); expect(day(title), title).toBe(f.slice(0, 10));
  });
  it('goes into no shared list any more', () => { expect(late(readFileSync('CHANGELOG.md', 'utf8')), 'move this to a file of its own: docs/changes/README.md says how').toEqual([]); });
  it('reads dates as they are written', () => {
    expect(day('### Roads in the hills (29 December 2026, with the map `70b27e68ab`)')).toBe('2026-12-29'); expect(day('# A (3 January 2027)')).toBe('2027-01-03'); expect(day('### The first version')).toBeNull();
    expect(late('### Old (30 December 2026)\n### New (1 January 2027)\n### The first version\n### Undated\n### Short (2 Jan 2027)')).toEqual(['### New (1 January 2027)', '### Undated', '### Short (2 Jan 2027)']);
  });
});
