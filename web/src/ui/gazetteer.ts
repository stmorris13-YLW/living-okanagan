/** What a city's neighbourhoods are called officially, what they are and whose: /city/gazetteer.json, where a city has one. The outlines on the map are mostly its own work, so whose a place is is said in words. */
export interface Place { /** the official name; null where none was found */ name: string | null; kind: string; /** whose bounds it lies in, with the share of its outline in per cent where that can be told */ in: [string, number?][]; outline?: 'official'; by?: string }
export interface Gazetteer { names: Of; borders: Of; outline: string; areas: Record<string, Place> }
interface Of { from: string; asOf: string; url: string }

let file: Promise<Gazetteer | null> | null = null;
/** The list, fetched once; null in a city that has none. */
export const gazetteer = () => (file ??= fetch('/city/gazetteer.json', { priority: 'low' }).then((r) => (r.ok && /json/.test(r.headers.get('content-type') ?? '') ? (r.json() as Promise<Gazetteer>) : null)).catch(() => null));

const and = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
/** What to say of a place that is picked. A share under 5% is no more than a line drawn a little wide, and is left out. */
export function hoodNote(g: Gazetteer, n: string): string | null {
  const p = Object.hasOwn(g.areas, n) ? g.areas[n] : null; if (!p) return null; const a = `${/^[aeiou]/.test(p.kind) ? 'An' : 'A'} ${p.kind}`, name = p.name ? `Official name: ${p.name}.` : 'No official name was found.';
  if (/^(city|town|village|.*municipality)$/.test(p.kind)) return `${a}. The outline is its middle, not its border. ${name}`;
  const l = p.in.filter(([, s]) => s === undefined || s >= 5), told = l.map(([w]) => w); if (!told.length) return `${a}. ${name}`;
  // the outline is mostly the map's own, and may run wider than the place: so it is said of the outline
  return `${a}${l.length > 1 && l[0][1] !== undefined ? `. The outline drawn here lies ${l[0][1] > 50 ? 'mostly' : 'partly'} in ${told[0]}, partly in ${and(told.slice(1))}` : ` in ${and(told)}`}. ${name}`;
}
