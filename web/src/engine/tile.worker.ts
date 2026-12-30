/** Fetches and decodes tiles, and the whole heights of a large map, off the main thread. */
import { decodeTile } from './codec.ts';
import { landOf } from './land.ts';
import { linesOf } from './lanes.ts';
const post = postMessage as unknown as (m: unknown, t?: Transferable[]) => void;
/** `land`: the file is that of the heights, of this size */
export interface Job { id: number; url: string; land?: { w: number; h: number; cell: number; base: number; whole: boolean } }
onmessage = async (e: MessageEvent<Job>) => {
  const { id, url, land: l } = e.data;
  try {
    const r = await fetch(url, l ? { priority: 'low' } : undefined); if (!r.ok) throw new Error(String(r.status)); const buf = await r.arrayBuffer();
    if (l) { const land = landOf(buf, l.w, l.h, l.cell, l.base, l.whole); post({ id, land }, [land.metres.buffer, land.tex.buffer]); return; }
    const { head, s } = decodeTile(buf), lines = /\/g\//.test(url) ? linesOf(s as any) : undefined; let bytes = 0; const t = Object.values(s).map((a: any) => { bytes += a.byteLength; return a.buffer as ArrayBuffer; }); for (const l of lines ?? []) t.push(l.p.buffer as ArrayBuffer); post({ id, head, s, bytes, lines }, t);
  } catch (err) { post({ id, error: String(err) }); }
};
