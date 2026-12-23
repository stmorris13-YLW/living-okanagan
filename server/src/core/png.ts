import { inflateSync } from 'node:zlib';

/** Minimal 8-bit non-interlaced PNG → "is this pixel painted?" for palette, RGB(A) and gray(A) images. */
export function painted(png: Buffer): { w: number; h: number; at: (x: number, y: number) => boolean } {
  if (png.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG: ' + png.subarray(0, 60).toString('latin1').replace(/\s+/g, ' '));
  let w = 0, h = 0, depth = 8, type = 6, trns: Buffer | undefined; const idat: Buffer[] = [];
  for (let o = 8; o < png.length;) {
    const n = png.readUInt32BE(o), k = png.toString('latin1', o + 4, o + 8), d = png.subarray(o + 8, o + 8 + n); o += 12 + n;
    if (k === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; if (d[12]) throw new Error('interlaced PNG'); } else if (k === 'tRNS') trns = Buffer.from(d); else if (k === 'IDAT') idat.push(d); else if (k === 'IEND') break;
  }
  const ch = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[type], stride = Math.ceil((w * ch * depth) / 8), bpp = Math.max(1, (ch * depth) >> 3), raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? px[y * stride + x - bpp] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      px[y * stride + x] = v + (f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0);
    }
  }
  return {
    w, h, at: (x, y) => {
      if (type === 6) return px[y * stride + x * 4 + 3] > 0;
      if (type === 4) return px[y * stride + x * 2 + 1] > 0;
      if (type === 3) { const bit = x * depth, i = (px[y * stride + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1); return (trns?.[i] ?? 255) > 0; }
      return type === 2 ? !trns && px[y * stride + x * 3] + px[y * stride + x * 3 + 1] + px[y * stride + x * 3 + 2] < 765 : true;
    },
  };
}
