import * as THREE from 'three';
import { toX, toZ } from '../../../shared/geo.ts';

/**
 * The precipitation radar laid over the land. A feed that lists its last frames (env `radar`: `frames`, oldest first) is played as a
 * loop, each picture melting into the next and the newest held a moment; one with a single picture shows that. Nothing is fetched
 * until somebody switches the layer on, and then each picture once.
 */
export interface RadarEnv {
  url?: string; bounds?: { west: number; south: number; east: number; north: number } | [number, number, number, number]; frames?: { t: number; url: string }[];
  /** what is read: rain or snow */ kind?: string; units?: string; /** the colours of the picture, lightest first, with what each stands for */ scale?: [number, string][]; attribution?: string;
}
export const STEP = 420, HOLD = 1900, /** ms until a picture that did not come is asked for once more */ AGAIN = 20e3;
/** Which picture to show at a moment of the loop, and how far it has melted into the next. */
export function beat(ms: number, n: number): { i: number; k: number } {
  if (n < 2) return { i: 0, k: 0 }; const t = ms % ((n - 1) * STEP + HOLD), i = Math.min(n - 1, Math.floor(t / STEP)); if (i === n - 1) return { i, k: 0 };
  const f = t / STEP - i; return { i, k: f < 0.5 ? 0 : f * 2 - 1 };
}

export class RadarLoop {
  on = false; playing = !matchMedia('(prefers-reduced-motion: reduce)').matches; env: RadarEnv | null = null; /** the frame shown, and how many there are */ at = 0;
  private tex = new Map<string, THREE.Texture | null>(); private ms = 0; private blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); private loader = new THREE.TextureLoader(); /** the pictures that failed once already since the feed last spoke */ private failed = new Set<string>(); private later: ReturnType<typeof setTimeout> | undefined;
  constructor(private mesh: THREE.Mesh) { this.blank.needsUpdate = true; this.mesh.visible = false; }
  private get list() { const e = this.env; return e?.frames?.length ? e.frames : e?.url ? [{ t: 0, url: e.url }] : []; }
  /** the frames that have arrived, oldest first */
  get ready() { return this.list.filter((f) => this.tex.get(f.url)); }
  get frame() { return this.ready[this.at] ?? null; }
  set(env: RadarEnv | null | undefined, on: boolean) {
    this.env = env?.bounds && !env.url?.includes('{') ? env : null; this.on = on && !!this.env; if (!this.on) { this.mesh.visible = false; return; }
    const b = this.env!.bounds!, [w, s, e, n] = Array.isArray(b) ? b : [b.west, b.south, b.east, b.north], x0 = toX(w), x1 = toX(e), z0 = toZ(n), z1 = toZ(s); this.mesh.position.set((x0 + x1) / 2, 900, (z0 + z1) / 2); this.mesh.scale.set(x1 - x0, 1, z1 - z0);
    const want = new Set(this.list.map((f) => f.url)); for (const [u, t] of this.tex) if (!want.has(u)) { t?.dispose(); this.tex.delete(u); }
    this.failed.clear(); clearTimeout(this.later); void this.fetch();
  }
  /** the newest first, so that there is something to see, then back through the hour */
  private async fetch() {
    for (const f of [...this.list].reverse()) {
      if (this.tex.has(f.url) || !this.on) continue; this.tex.set(f.url, null);
      try { const t = await this.loader.loadAsync('/api/img?u=' + encodeURIComponent(f.url)); if (this.tex.has(f.url)) this.tex.set(f.url, t); else t.dispose(); } catch { this.tex.delete(f.url); if (!this.failed.has(f.url)) { this.failed.add(f.url); clearTimeout(this.later); this.later = setTimeout(() => void this.fetch(), AGAIN); } return; }   // once more in a while, and then only when the feed next speaks
    }
  }
  /** Show one frame and stop, or go on playing. */
  hold(i: number | null) { this.playing = i == null; if (i != null) this.at = Math.max(0, Math.min(this.ready.length - 1, i)); }
  update(dt: number) {
    const l = this.on ? this.ready : []; this.mesh.visible = l.length > 0; if (!l.length) return; let k = 0;
    if (this.playing) { this.ms += dt * 1000; const b = beat(this.ms, l.length); this.at = b.i; k = b.k; } else this.at = Math.min(this.at, l.length - 1);
    const u = (this.mesh.material as THREE.ShaderMaterial).uniforms; u.t.value = this.tex.get(l[this.at].url) ?? this.blank; u.t2.value = this.tex.get(l[Math.min(l.length - 1, this.at + 1)].url) ?? this.blank; u.k.value = k;
  }
}
