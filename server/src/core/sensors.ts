import type { Entity, SourceRecord } from '../../../shared/model.ts';

/**
 * Every instrument on the map with its newest readings, for other people's programs: a school project, a dashboard, a lamp
 * that turns blue when the lake is low. `source` or `id` narrows it; asking for one `id` adds its last day, hour by hour,
 * where there is one. Whose data it is, and on what terms, goes with it.
 */
export interface SensorQuery { id?: string | null; source?: string | null }
const own = (o: Record<string, unknown>, k: string) => (Object.hasOwn(o, k) ? o[k] : undefined);
const iso = (t: number) => new Date(t).toISOString();

export function sensors(entities: Iterable<Entity>, registry: SourceRecord[], q: SensorQuery, about: { city: string; now: number }) {
  const used = new Set<string>(), out: unknown[] = [];
  for (const e of entities) {
    const r = own(e.props, 'readings'); if (!Array.isArray(r) || !r.length || (q.id && e.id !== q.id) || (q.source && e.source !== q.source)) continue;
    used.add(e.source); const status = own(e.props, 'status'), by = own(e.props, 'Run by'), day = q.id ? (own(e.props, 'trace') as { name: string; unit: string; t0: number; v: (number | null)[] } | undefined) : undefined;
    out.push({ id: e.id, name: e.label, source: e.source, lat: e.lat, lon: e.lon, ...(e.alt !== undefined ? { heightM: e.alt } : {}), time: iso(e.t), basis: e.basis, readings: r, ...(own(e.props, 'usual') ? { usual: own(e.props, 'usual') } : {}), ...(typeof by === 'string' ? { runBy: by } : {}), ...(typeof status === 'string' ? { note: status } : {}), ...(day ? { day: { name: day.name, unit: day.unit, from: iso(day.t0), everyMinutes: 60, values: day.v } } : {}) });
  }
  const sources = Object.fromEntries(registry.filter((s) => used.has(s.id)).map((s) => [s.id, { name: s.name, provider: s.provider, licence: s.license, docs: s.docs, limits: s.limitations }]));
  return { city: about.city, time: iso(about.now), note: 'As published by each source and not checked here. Keep to each source’s licence and name it. Not for safety decisions.', sources, sensors: out };
}
