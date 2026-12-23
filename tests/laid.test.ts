import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { painted } from '../server/src/core/png.ts';
import { ember, walk, yearOf, type Fire } from '../web/src/live/burned.ts';
import { beat, HOLD, STEP } from '../web/src/live/radar.ts';

describe('the radar loop', () => {
  it('shows each picture in turn, melts into the next, and holds the newest', () => {
    expect(beat(0, 11)).toEqual({ i: 0, k: 0 }); expect(beat(STEP * 0.4, 11)).toEqual({ i: 0, k: 0 }); expect(beat(STEP * 0.75, 11).k).toBeCloseTo(0.5); expect(beat(STEP * 3.1, 11).i).toBe(3);
    expect(beat(STEP * 10 + HOLD - 1, 11)).toEqual({ i: 10, k: 0 }); expect(beat(STEP * 10 + HOLD, 11)).toEqual({ i: 0, k: 0 });
  });
  it('stands still on a single picture', () => { expect(beat(12345, 1)).toEqual({ i: 0, k: 0 }); expect(beat(12345, 0)).toEqual({ i: 0, k: 0 }); });
});

describe('land that has burned', () => {
  const fires = [{ y: 2003, ha: 10, p: [] }, { y: 2003, ha: 25636, n: 'Big', p: [] }, { y: 2004, ha: 3, p: [] }] as Fire[];
  it('is counted by year', () => { expect(yearOf(fires, 2003)).toMatchObject({ n: 2, ha: 25646, top: { n: 'Big' } }); expect(yearOf(fires, 1999)).toEqual({ n: 0, ha: 0, top: null }); });
  it('is paler the longer ago it was', () => { const a = [0, 3, 10, 30, 80, 110, 300].map((t) => ember(t).a); expect(a[0]).toBe(1); expect([...a].sort((x, y) => y - x)).toEqual(a); expect(a.at(-1)).toBeGreaterThan(0.3); expect(ember(0).rgb).toEqual([240, 84, 18]); });
  it('is outlined by steps', () => { expect(walk([10, -4, 2, 2, -3, 1], 5)).toEqual([[50, -20], [60, -10], [45, -5]]); });
});

describe('a small PNG', () => {
  const chunk = (k: string, d: Buffer) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(k, 4, 'latin1'); d.copy(b, 8); return b; }, head = (w: number, h: number, type: number) => { const d = Buffer.alloc(13); d.writeUInt32BE(w, 0); d.writeUInt32BE(h, 4); d[8] = 8; d[9] = type; return chunk('IHDR', d); }, SIG = Buffer.from('89504e470d0a1a0a', 'hex');
  it('tells the painted pixels from the clear ones', () => {
    const p = painted(Buffer.concat([SIG, head(2, 2, 6), chunk('IDAT', deflateSync(Buffer.from([0, 0, 0, 0, 0, 9, 9, 9, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0]))), chunk('IEND', Buffer.alloc(0))]));
    expect([p.at(0, 0), p.at(1, 0), p.at(0, 1), p.at(1, 1)]).toEqual([false, true, false, false]);
    const q = painted(Buffer.concat([SIG, head(2, 1, 3), chunk('tRNS', Buffer.from([0, 255])), chunk('IDAT', deflateSync(Buffer.from([0, 1, 0]))), chunk('IEND', Buffer.alloc(0))])); expect([q.at(0, 0), q.at(1, 0)]).toEqual([true, false]);
  });
  it('is not mistaken for a page that says no', () => { expect(() => painted(Buffer.from('<ServiceException>no</ServiceException>'))).toThrow(/not a PNG/); });
});
