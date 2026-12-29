/** Reads an answer to its end and tells how far it has come, 0 to 1. `total` is the size once unpacked: the length a server gives is that of the packed file, and what is read here is unpacked. */
export async function download(r: Response, total: number, told: (k: number) => void): Promise<ArrayBuffer> {
  if (!r.ok) throw new Error(`${r.status} for ${r.url}`); if (!r.body) return r.arrayBuffer();
  const read = r.body.getReader(), out: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await read.read(); if (done) break; out.push(value); n += value.length; told(Math.min(1, n / total)); }
  const all = new Uint8Array(n); let at = 0; for (const b of out) { all.set(b, at); at += b.length; } return all.buffer;
}
