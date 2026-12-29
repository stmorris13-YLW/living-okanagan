// How two results of tools/dev/layers.mjs differ, in words. Apart from it so that it can be tested without a browser.
/** @param {any} a before @param {any} b now @returns {string[]} nothing when they are the same */
export function differences(a, b) {
  const out = [], A = new Map(a.rows.map((l) => [l.id, l])), B = new Map(b.rows.map((l) => [l.id, l])), said = (v) => (v === undefined ? 'none' : JSON.stringify(v));
  if (a.map !== b.map) out.push(`the map: ${a.map}, now ${b.map}. Another map may have other numbers`);
  for (const [id, l] of A) if (!B.has(id)) out.push(`layer lost: ${id} "${l.name}"`);
  for (const [id, l] of B) if (!A.has(id)) out.push(`layer new: ${id} "${l.name}"`);
  for (const [id, l] of A) { const m = B.get(id); if (m) for (const k of ['name', 'group', 'on', 'n']) if (l[k] !== m[k]) out.push(`layer ${id}, ${k}: ${said(l[k])}, now ${said(m[k])}`); }
  // the order, among the layers both have: the first that stands elsewhere is enough to find it by
  const p = [...A.keys()].filter((id) => B.has(id)), q = [...B.keys()].filter((id) => A.has(id)), i = p.findIndex((id, k) => id !== q[k]); if (i >= 0) out.push(`the order of the layers, from place ${i + 1} on: ${p.slice(i, i + 3).join(', ')}, now ${q.slice(i, i + 3).join(', ')}`);
  for (const [k, what] of [['marks', 'marks'], ['names', 'names on the map'], ['places', 'places for search'], ['search', 'things search can find']]) {
    const x = a[k] ?? {}, y = b[k] ?? {}; if (x.all !== y.all) out.push(`${what}: ${x.all}, now ${y.all}`); if (x.cards !== y.cards) out.push(`${what} with a card: ${x.cards}, now ${y.cards}`);
    for (const s of new Set([...Object.keys(x.by ?? {}), ...Object.keys(y.by ?? {})])) { const n = x.by?.[s] ?? 0, m = y.by?.[s] ?? 0; if (n !== m) out.push(`${what}, ${s}: ${n}, now ${m}`); }
  }
  return out;
}
