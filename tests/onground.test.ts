import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { groundMaterial } from '../web/src/engine/ground.ts';
import { HIGHER, nearer, ONGROUND } from '../web/src/engine/onground.ts';
import { Future } from '../web/src/live/future.ts';
import { Wire } from '../web/src/live/wire.ts';

/** Level ground, seen by an eye `up` metres over it, `far` metres away along the line of sight: does a street that lies `deep` metres under it win? */
const seen = (up: number, far: number, deep: number) => { const d = (far * (up + deep)) / up; return d * nearer(d, up + deep) < far; };

describe('what is laid on the ground', () => {
  it.each([[60, 62], [200, 230], [100, 300], [60, 380]])('is seen from %i m up and %i m away, as deep under it as a bake may leave it', (up, far) => { expect(seen(up, far, .16)).toBe(true); });
  it('stays hidden where it lies far below, as behind a hill', () => { for (const [up, far] of [[20, 25], [200, 230], [60, 380]] as const) expect(seen(up, far, 3)).toBe(false); });
  it('is seen deeper down from afar', () => { expect(seen(100, 110, .5)).toBe(false); expect(seen(500, 550, .9)).toBe(true); });
  it('is never drawn much nearer, however flat the view', () => { for (const d of [30, 300, 3000, 30000]) for (const y of [0, 1, -1, d / 50]) { const by = d * (1 - nearer(d, y)); expect(by).toBeGreaterThan(0); expect(by).toBeLessThanOrEqual(HIGHER.most / HIGHER.low + 1e-9); } });
  it('is not pushed past the eye', () => { expect(nearer(.01, 0)).toBeGreaterThanOrEqual(.5); });
  // the shader's own lines, run here: but for the first, which is about vectors, they read the same in both languages
  const run = (cam: PerspectiveCamera, p: Vector3) => {
    const m = cam.projectionMatrix.elements, v = p.clone().applyMatrix4(cam.matrixWorldInverse), at = { z: m[10]! * v.z + m[14]! }, w = -v.z, e = cam.position.clone().sub(p);
    const js = ONGROUND.replace('vec3 e=cameraPosition-w.xyz; float ', 'let '); expect(js).not.toContain('vec3');
    new Function('gl_Position', 'projectionMatrix', 'e', 'length', 'max', 'min', 'abs', 'clamp', js)(at, [0, 1, 2, 3].map((c) => m.slice(c * 4, c * 4 + 4)), e, (q: Vector3) => q.length(), Math.max, Math.min, Math.abs, (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x)));
    return at.z / w;
  };
  it.each([[220, 80], [220, 12], [900, 25], [6000, 45]])('has on the graphics card the depth of a point that much nearer, %i m away and %i degrees down', (dist, tilt) => {
    const cam = new PerspectiveCamera(20, 1.5, dist * .12, dist * 5 + 12000), t = (tilt * Math.PI) / 180; cam.position.set(0, Math.sin(t) * dist, Math.cos(t) * dist); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
    for (const p of [new Vector3(), new Vector3(dist * .1, -.3, dist * .05)]) {
      const s = nearer(cam.position.distanceTo(p), cam.position.y - p.y), q = cam.position.clone().lerp(p, s).project(cam); expect(s).toBeLessThan(1); expect(run(cam, p)).toBeCloseTo(q.z, 9);
    }
  });
  it('is only for what is laid on the ground', () => {
    for (const [mode, laid] of [['overlay', true], ['faroverlay', true], ['base', false], ['far', false], ['structure', false], ['farstructure', false]] as const) { const m = groundMaterial(mode); expect('LAID' in m.defines, mode).toBe(laid); expect(m.vertexShader).toContain(`#ifdef LAID\n${ONGROUND}\n#endif`); }
  });
  it('is drawn before the wires and poles, and the planned buildings, that stand on it', async () => {
    const scene = new Scene(), city = { heightData: new Float32Array(1), exact: true, height: () => 0 };
    new Wire({ scene, mpp: 0, city } as never, { edges: [[0, 0, 0, 0, 0, 0, 200, 0]] } as never).update();
    const P = new Float32Array(9), buf = new ArrayBuffer(12 + 36 + 12 + 12), dv = new DataView(buf); dv.setUint32(0, 0x3246424c, true); dv.setUint32(4, 3, true); dv.setUint32(8, 3, true); new Float32Array(buf, 12, 9).set(P);
    vi.stubGlobal('fetch', (u: string) => Promise.resolve(new Response(u.includes('meta') ? JSON.stringify({ v: '1', models: [{ n: 'a', s: 0, b: [0, 0, 1, 1, 0, 1], p: {} }] }) : buf)));
    try { const f = new Future(scene); await f.load(); await f.show(true); } finally { vi.unstubAllGlobals(); }
    const drawn: number[] = []; scene.traverse((o) => { if ('material' in o) drawn.push(o.renderOrder); }); expect(drawn).toHaveLength(3); for (const n of drawn) expect(n).toBeGreaterThan(2);
  });
});
