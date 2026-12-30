import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The product documents name each other's items. This keeps the IDs permanent, the references real and the three documents in step.
const read = (f: string) => readFileSync(new URL(`../docs/${f}`, import.meta.url), 'utf8');
const [backlog, deps, queue, vision] = ['PRODUCT-BACKLOG.md', 'PRODUCT-DEPENDENCIES.md', 'WORK-QUEUE.md', 'PRODUCT-VISION.md'].map(read) as [string, string, string, string];
const ids = (s: string) => {   // "MAP-017 to MAP-025" is all nine
  const out: string[] = []; for (const [, a, b] of s.matchAll(/MAP-(\d{3})(?: to MAP-(\d{3}))?/g)) for (let i = +a!; i <= +(b ?? a!); i++) out.push(`MAP-${String(i).padStart(3, '0')}`); return out;
};
const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());
const section = (s: string, title: string) => s.split(`\n## ${title}\n`)[1]!.split('\n## ')[0]!;
const fields = (s: string) => Object.fromEntries(s.split('\n').filter((l) => l.startsWith('| ')).map((l) => cells(l) as [string, string]));
const parts = (s: string, id: RegExp) => s.split('\n### ').slice(1).map((p) => ({ id: id.exec(p)?.[0] ?? p.slice(0, 40), title: p.split('\n')[0]!, text: p, f: fields(p) }));

const EPICS = [['Map experience', 1, 9], ['Geographic completeness', 10, 16], ['Regional discovery', 17, 25], ['Environmental intelligence', 26, 33],
  ['Infrastructure and mobility', 34, 40], ['Digital twin experiences', 41, 48], ['Data and platform foundations', 49, 57]] as const;
const items = parts(section(backlog, 'Items'), /^MAP-\d{3}/), all = items.map((i) => i.id), known = new Set(all);
const index = section(backlog, 'Index').split('\n').filter((l) => l.startsWith('| [MAP-')).map(cells);
const matrix = new Map(section(deps, 'The matrix').split('\n').filter((l) => l.startsWith('| MAP-')).map((l) => { const [id, hard, soft, shared, decisions] = cells(l); return [id!, { hard: ids(hard!), soft: ids(soft!), shared: shared!, decisions: decisions! }]; }));
const rows = section(queue, 'The queue').split('\n').filter((l) => /^\| Q\d/.test(l)).map(cells), work = parts(section(queue, 'Items'), /^Q\d{3}/);
const priority = (id: string) => +/P(\d)/.exec(items.find((i) => i.id === id)!.f['Priority and effort']!)![1]!;

describe('the product backlog', () => {
  it('holds MAP-001 to MAP-057, each once', () => { expect(all.slice(0, 57)).toEqual(ids('MAP-001 to MAP-057')); expect(known.size).toBe(all.length); expect(index.map((r) => ids(r[0]!)[0])).toEqual(all); });
  it('has every one in its epic', () => { EPICS.forEach(([name, a, b], n) => { for (let i = a; i <= b; i++) expect(items[i - 1]!.f.Epic).toBe(`E0${n + 1} — ${name}`); expect(backlog).toContain(`### E0${n + 1} — ${name}`); }); });
  it('says everything an item has to say, and the index agrees', () => {
    items.forEach((i, n) => {
      for (const k of ['Value and outcome', 'Scope', 'Not included', 'What exists today', 'Depends on', 'Data', 'Technical', 'Existing work', 'To look at']) expect(i.f[k], `${i.id} ${k}`).toBeTruthy();
      expect(i.f['Priority and effort']).toMatch(/^P[0-3], (S|M|L|XL)$/); expect(i.f.Suitability).toMatch(/^(autonomous|assessment first|human decision)$/);
      expect(i.f.Status).toMatch(/^(proposed|in_progress|complete|deferred|rejected|superseded)$/); expect(i.text.split('Accepted when:')[1]!.match(/^- /gm)!.length, i.id).toBeGreaterThan(1);
      expect(index[n]!.slice(1)).toEqual([i.title.split(' — ')[1], ...i.f['Priority and effort']!.split(', '), i.f.Suitability, i.f.Status]);
    });
  });
});

describe('the dependencies', () => {
  it('are the same in the backlog and in the matrix', () => {
    expect([...matrix.keys()]).toEqual(all);
    for (const i of items) { const [hard, soft] = i.f['Depends on']!.split('. '), m = matrix.get(i.id)!; expect({ id: i.id, hard: ids(hard!), soft: ids(soft!) }).toEqual({ id: i.id, hard: m.hard, soft: m.soft }); for (const c of [...m.shared.split(', '), ...m.decisions.split(', ')]) expect(i.f['Depends on'], i.id).toContain(c); }
  });
  it('have a reason each, and are drawn when hard', () => {
    const why = section(deps, 'Why').split('\n').filter((l) => l.startsWith('| MAP-')).map(cells), graph = [...deps.matchAll(/^ {2}M(\d{3}) --> M(\d{3})$/gm)].map((m) => `MAP-${m[2]} MAP-${m[1]}`);
    for (const kind of ['hard', 'soft'] as const) expect(why.filter((r) => r[1] === kind && r[3]).flatMap((r) => ids(r[2]!).map((o) => `${r[0]} ${o}`)).sort()).toEqual([...matrix].flatMap(([id, m]) => m[kind].map((o) => `${id} ${o}`)).sort());
    expect(graph.sort()).toEqual([...matrix].flatMap(([id, m]) => m.hard.map((o) => `${id} ${o}`)).sort());
  });
  it('make no circle, and never wait for a lower priority', () => {
    const walk = (id: string, path: string[]) => { expect(path, `${path.join(' > ')} > ${id}`).not.toContain(id); for (const o of matrix.get(id)!.hard) { expect(priority(o), `${id} waits for ${o}`).toBeLessThanOrEqual(priority(id)); walk(o, [...path, id]); } };
    for (const id of matrix.keys()) walk(id, []);
  });
});

describe('the work queue', () => {
  const STATES = ['proposed', 'assessed', 'ready', 'queued', 'authorised', 'in_progress', 'review', 'merged', 'complete', 'blocked', 'deferred', 'rejected', 'superseded'];
  it('has a row and a section for each item, which agree', () => {
    expect(rows.length).toBeGreaterThan(0); expect(new Set(rows.map((r) => r[0])).size).toBe(rows.length); expect(work.map((w) => w.id)).toEqual(rows.map((r) => r[0]));
    rows.forEach((r, n) => { const f = work[n]!.f; expect({ q: r[0], refs: ids(r[2]!), mode: r[3], state: r[4], yes: r[5] }).toEqual({ q: r[0], refs: ids(f.Backlog!), mode: f.Mode, state: f.State, yes: f.Authorisation }); expect(['research', 'assessment', 'implementation', 'human decision']).toContain(r[3]); expect(STATES).toContain(r[4]); });
  });
  it('lets nothing go on without the record of the user\'s yes', () => { for (const r of rows) if (['authorised', 'in_progress', 'review', 'merged', 'complete'].includes(r[4]!)) expect(r[5], r[0]).toMatch(/^authorised by the user, \d.* \d{4}: ./); });
});

describe('all four', () => {
  const docs = { backlog, deps, queue, vision }, text = Object.values(docs).join('\n');
  it('name only what exists', () => {
    for (const [n, d] of Object.entries(docs)) for (const id of ids(d)) expect(known.has(id), `${id} in ${n}`).toBe(true);
    for (const [prefix, where] of [['PD', section(deps, 'Decisions for the user')], ['SI', section(deps, 'Shared interfaces')], ['Q', section(queue, 'Items')]] as const) { const re = new RegExp(`\\b${prefix}-?\\d{2,3}\\b`, 'g'), there = new Set(where.match(prefix === 'Q' ? /(?<=### )Q\d{3}/g : re)); for (const c of new Set(text.match(re))) expect(there.has(c), c).toBe(true); }
  });
  it('have links that lead somewhere', () => {
    const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/ /g, '-');
    for (const [n, d] of Object.entries(docs)) for (const [, to] of d.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https:/.test(to!)) continue; const [file, hash] = to!.split('#'); if (file) expect(existsSync(new URL(`../docs/${file}`, import.meta.url)), `${n}: ${to}`).toBe(true);
      if (hash) expect([...(file ? read(file) : d).matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1]!)), `${n}: ${to}`).toContain(hash);
    }
  });
});
