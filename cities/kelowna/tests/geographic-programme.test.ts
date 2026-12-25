import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The geographic programme puts every area of the map in one region, and names items, decisions and workstreams kept elsewhere. This keeps them in step.
const docs = new URL('../../../docs/', import.meta.url), read = (f: string) => readFileSync(new URL(f, docs), 'utf8');
const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());
const section = (s: string, title: string) => { const p = s.split(new RegExp(`\\n#{2,3} ${title.replace(/[()]/g, '\\$&')}\\n`)); expect(p.length, title).toBe(2); return p[1]!.split(/\n## /)[0]!; };
const table = (s: string, first: RegExp) => s.split('\n').filter((l) => l.startsWith('|')).map(cells).filter((c) => first.test(c[0]!));
const ids = (s: string) => { const out: string[] = []; for (const [, a, b] of s.matchAll(/MAP-(\d{3})(?: to MAP-(\d{3}))?/g)) for (let i = +a!; i <= +(b ?? a!); i++) out.push(`MAP-${String(i).padStart(3, '0')}`); return out; };

const programme = read('GEOGRAPHIC-PROGRAMME.md'), register = read('GEOGRAPHIC-OPPORTUNITIES.md'), backlog = read('PRODUCT-BACKLOG.md'), deps = read('PRODUCT-DEPENDENCIES.md'), queue = read('WORK-QUEUE.md'), streams = read('WORKTREE-REGISTER.md');
const onMap: string[] = JSON.parse(readFileSync(new URL('../areas.geojson', import.meta.url), 'utf8')).features.map((f: { properties: { name: string } }) => f.properties.name);
const regions = table(section(programme, 'The eight regions'), /^REG-0\d$/).map((r) => ({ id: r[0]!, name: /\[(.+)\]/.exec(r[1]!)![1]!, file: /\((.+)\)/.exec(r[1]!)![1]!, n: +r[2]! }));
const areas = section(programme, 'The areas').split('| Area | Region |')[1]!.split('\n').slice(2).filter((l) => l.startsWith('| ')).map(cells).map((r) => ({ name: r[0]!, region: r[1]!, kind: r[2]! }));
const files = Object.fromEntries([['', register], ...regions.map((r) => [r.file, read(r.file)])]) as Record<string, string>;
const opps = Object.entries(files).flatMap(([file, s]) => s.split('\n### ').slice(1).filter((p) => p.startsWith('OPP-')).map((p) => {
  const [id, title] = p.split('\n')[0]!.split(' — ') as [string, string]; return { id, title, file, f: Object.fromEntries(table(p.split('\n## ')[0]!, /./).map((c) => [c[0]!, c[1]!])) };
}));
const index = table(section(register, 'Index'), /^\[OPP-/), matrix = new Map(table(section(deps, 'The matrix'), /^MAP-/).map((r) => [r[0]!, { hard: ids(r[1]!), decisions: r[4]!.match(/PD-\d\d/g) ?? [] }]));

describe('the regions', () => {
  it('hold every area of the map, each once', () => { expect(onMap).toHaveLength(111); expect(areas.map((a) => a.name).sort()).toEqual([...onMap].sort()); });
  it('are eight, with a file each that lists the same areas', () => {
    expect(regions.map((r) => r.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `REG-0${n}`)); expect(readdirSync(new URL('regions/', docs)).map((f) => `regions/${f}`).sort()).toEqual(regions.map((r) => r.file).sort());
    for (const a of areas) expect(regions.map((r) => r.id), a.name).toContain(a.region);
    for (const r of regions) {
      const mine = areas.filter((a) => a.region === r.id).map((a) => a.name).sort(), s = files[r.file]!, [n, names] = table(section(s, 'Profile'), /^Areas$/)[0]![1]!.split(': ') as [string, string];
      expect(s.startsWith(`# ${r.id} — ${r.name}\n`), r.file).toBe(true); expect([r.n, +n]).toEqual([mine.length, mine.length]); expect(names.split(', ').sort(), r.id).toEqual(mine);
    }
  });
  it('say what kind of place each area is', () => {
    const kinds = table(section(programme, 'The areas').split('| Area | Region |')[0]!, /^(urban|town|neigh|comm|reserve|airport)/), count = (k: string) => areas.filter((a) => a.kind === k).length;
    for (const [k, , n] of kinds) expect(k!.split(', ').map(count).join(', '), k).toBe(n); expect(kinds.flatMap(([k]) => k!.split(', ')).reduce((s, k) => s + count(k), 0)).toBe(111);
  });
  it('are assessed in all seven dimensions, with the agreed grades', () => {
    const grades = table(section(programme, 'How a place is assessed'), /^\*\*/).map((r) => r[0]!.replace(/\*/g, '')); expect(grades).toHaveLength(6);
    for (const r of regions) { const rows = table(section(files[r.file]!, 'First assessment'), /^[A-G] — /); expect(rows.map((x) => x[0]![0]).join(''), r.id).toBe('ABCDEFG'); for (const x of rows) { expect(grades, r.id).toContain(x[1]); expect(x[2], r.id).toBeTruthy(); } }
  });
});

const QUESTIONS = ['Geographic importance', 'Value to residents', 'Value to visitors', 'Gap today', 'Visual impact', 'Data: availability and confidence', 'Complexity', 'Reuse'];
describe('the opportunities', () => {
  it('stand once, in the file of their region, and the index agrees', () => {
    expect(new Set(opps.map((o) => o.id)).size).toBe(opps.length); expect(opps.length).toBeGreaterThan(30);
    for (const o of opps) { const n = Math.floor(+o.id.slice(4) / 100); expect(o.file, o.id).toBe(n ? regions[n - 1]!.file : ''); if (n) expect(o.f.Region, o.id).toContain(`REG-0${n}`); }
    const said = (o: (typeof opps)[number]) => [o.id, o.title, o.f.Region, ids(o.f.Backlog!).join(), ...o.f['Effort and confidence']!.split(', '), o.f['Suggested priority']];
    expect(index.map((r) => [/OPP-\d{3}/.exec(r[0]!)![0], r[1], r[2], ids(r[3]!).join(), r[5], r[6], r[7]])).toEqual(opps.map(said).sort((a, b) => (a[0]! < b[0]! ? -1 : 1)));
  });
  it('say everything a record has to say', () => {
    for (const o of opps) { for (const k of ['Region', 'Dimensions', 'Backlog', 'On the map now', 'Missing or weak', 'Sources and terms', 'Accuracy', 'Depends on', 'May it begin', 'Next action']) expect(o.f[k], `${o.id} ${k}`).toBeTruthy(); expect(o.f['Effort and confidence'], o.id).toMatch(/^(S|M|L|XL), (High|Medium|Low)$/); for (const q of QUESTIONS) expect(o.f[q], `${o.id} ${q}`).toMatch(/^(High|Medium|Low): ./); }
  });
  it('have the priority that follows from their answers', () => {
    for (const o of opps) {
      const s = QUESTIONS.map((q) => o.f[q]!.split(':')[0]), highs = s.slice(0, 5).filter((x) => x === 'High').length, [data, complexity, reuse] = s.slice(5), first = matrix.get(ids(o.f.Backlog!)[0] ?? ''), closed = !!first?.hard.length || /not before/.test(o.f['May it begin']!);
      let k = highs >= 4 ? 0 : highs === 3 ? 1 : 2; if (reuse === 'High' && complexity !== 'High' && highs >= 2) k = Math.max(0, k - 1); if (complexity === 'High' && reuse !== 'High') k = Math.min(2, k + 1);
      expect(o.f['Suggested priority'], o.id).toBe(data === 'Low' || closed ? 'Defer' : ['First', 'Next', 'Later'][k]);
    }
  });
  it('start nothing: each needs the user\'s yes, and names what its items wait for', () => {
    for (const o of opps) { const may = o.f['May it begin']!; expect(may, o.id).toMatch(/^Only with the user's yes in the queue/); if (o.id !== 'OPP-015') for (const m of ids(o.f.Backlog!)) for (const w of [...matrix.get(m)!.hard, ...matrix.get(m)!.decisions]) expect(may, `${o.id} ${m}`).toContain(w); }
    for (const [f, s] of Object.entries({ programme, ...files })) expect(s, f).not.toMatch(/authorised by the user/);
  });
});

describe('the programme and its files', () => {
  const all: Record<string, string> = { 'GEOGRAPHIC-PROGRAMME.md': programme, 'GEOGRAPHIC-OPPORTUNITIES.md': register, ...Object.fromEntries(regions.map((r) => [r.file, files[r.file]!])) };
  it('name only what exists', () => {
    const items = new Set([...backlog.matchAll(/^### (MAP-\d{3}) — /gm)].map((m) => m[1])), known: [RegExp, string][] = [[/\bPD-\d\d\b/g, section(deps, 'Decisions for the user')], [/\bSI-\d\d\b/g, section(deps, 'Shared interfaces')], [/\bQ\d{3}\b/g, section(queue, 'Items')], [/\bWS-[A-Z]+\b/g, streams + queue], [/\bREG-\d\d\b/g, section(programme, 'The eight regions')], [/\bOPP-\d{3}\b/g, opps.map((o) => o.id).join()]];
    for (const [f, s] of Object.entries(all)) {
      for (const m of ids(s.replace(/today `MAP-\d{3}` and `MAP-\d{3}`/, ''))) expect(items.has(m), `${m} in ${f}`).toBe(true);   // the two numbers a proposal would get are not items
      for (const [re, where] of known) for (const x of new Set(s.match(re))) expect(where.includes(x), `${x} in ${f}`).toBe(true);
    }
    for (const s of [backlog, deps, queue]) for (const x of new Set(s.match(/\b(OPP-\d{3}|REG-\d\d)\b/g))) expect(opps.some((o) => o.id === x) || regions.some((r) => r.id === x), x).toBe(true);
  });
  it('divide every item of the backlog over the regions, once', () => { expect(table(section(backlog, 'Regional delivery'), /^MAP-/).flatMap((r) => ids(r[0]!)).sort()).toEqual([...backlog.matchAll(/^### (MAP-\d{3}) — /gm)].map((m) => m[1])); });
  it('have links that lead somewhere', () => {
    const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/ /g, '-');
    for (const [f, s] of Object.entries(all)) for (const [, to] of s.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https:/.test(to!)) continue; const [file, hash] = to!.split('#'), at = new URL(file || f.split('/').pop()!, new URL(f, docs)); expect(existsSync(at), `${f}: ${to}`).toBe(true);
      if (hash) expect([...readFileSync(at, 'utf8').matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1]!)), `${f}: ${to}`).toContain(hash);
    }
  });
});
