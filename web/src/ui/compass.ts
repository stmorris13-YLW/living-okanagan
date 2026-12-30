import * as THREE from 'three';
import { LOCALE, METRIC } from '../../../shared/units.ts';
import type { CameraRig } from '../engine/camera.ts';
import { h, svg } from './dom.ts';

const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
/** the point of the compass nearest to a bearing, however often it has been round */
export const pointOf = (az: number) => POINTS[Math.round((((az % 360) + 360) % 360) / 45) % 8];
/** Metres to one pixel at a depth: metres from the camera, straight ahead. In perspective it holds for that depth only. */
export const metresPerPixel = (depth: number, fov: number, px: number) => (2 * depth * Math.tan((fov * Math.PI) / 360)) / px;
/** The longest round length, 1, 2 or 5 and noughts, that fits in `room` pixels: how wide it is there, and how it is written. */
export function scaleBar(mpp: number, room: number, metric = METRIC): { px: number; text: string } {
  const most = mpp * room, round = (v: number) => { const e = 10 ** Math.floor(Math.log10(v) + 1e-9), k = v / e; return (k >= 5 - 1e-9 ? 5 : k >= 2 - 1e-9 ? 2 : 1) * e; }, n = (v: number) => +v.toPrecision(3);
  if (metric) { const m = round(most); return { px: m / mpp, text: m >= 1000 ? `${n(m / 1000).toLocaleString(LOCALE)} km` : `${n(m)} m` }; }
  if (most >= 804.672) { const mi = round(most / 1609.344); return { px: (mi * 1609.344) / mpp, text: `${n(mi).toLocaleString(LOCALE)} mi` }; }
  const ft = round(most / 0.3048); return { px: (ft * 0.3048) / mpp, text: `${n(ft).toLocaleString(LOCALE)} ft` };
}

const ROOM = 92;
/**
 * The compass, the scale and Back, at the edge of the map. The scale is that of the ground in the middle of the view, across the
 * picture: nearer things are drawn larger, and those behind smaller. Nothing is worked out or written while the camera stands.
 */
export class MapNav {
  private needle = svg('M12 12h.01', 44); private bar = h('i'); private text = h('b'); private scale = h('div', { class: 'scale', role: 'img', title: 'True in the middle of the view' }, this.text, this.bar);
  private compass = h('button', { class: 'compass', onclick: () => this.north() }, this.needle); private backBtn: HTMLButtonElement; el: HTMLElement;
  private az = NaN; private point = ''; private from = new THREE.Vector3(Infinity, 0, 0); private depth = 1; private height = 0; private t = 0; private said = ''; private ray = new THREE.Ray(); private hit = new THREE.Vector3();
  constructor(private rig: CameraRig, private stage: HTMLElement, private ground: (r: THREE.Ray, o: THREE.Vector3) => THREE.Vector3 | null, private north: () => void, back: () => void) {
    this.needle.innerHTML = '<path class="l" d="M10.200 6.200V1.700l3.600 4.500V1.700"/><path class="n" d="M12 8l3.200 6.500H8.800z"/><path class="s" d="M12 21l3.200-6.500H8.800z"/>';
    this.backBtn = h('button', { class: 'back', hidden: true, title: 'Back to the view before  B', 'aria-label': 'Back to the view before', onclick: back }, svg('M8 5L3.500 9.500 8 14M3.500 9.500H14a5 5 0 0 1 0 10h-3'), h('span', {}, 'Back'));
    this.el = h('div', { class: 'mapnav', role: 'group', 'aria-label': 'Compass and scale' }, this.backBtn, this.scale, this.compass); new ResizeObserver(() => { this.height = 0; }).observe(stage);
  }
  /** whether single keys do anything: only then is the key named on its button */
  private on = true;
  letters(on: boolean) { this.on = on; this.backBtn.title = 'Back to the view before' + (on ? '  B' : ''); this.compass.title = this.compass.title.replace(/ {2}N$/, '') + (on && this.compass.title ? '  N' : ''); }
  /** whether there is a view to go back to */
  canBack(yes: boolean) { if (yes !== this.backBtn.hidden) return; if (!yes && document.activeElement === this.backBtn) this.compass.focus({ preventScroll: true }); this.backBtn.hidden = !yes; }
  update(now: number) {
    const cam = this.rig.cam, az = this.rig.pose.az;
    if (!(Math.abs(az - this.az) < 0.2)) {
      this.az = az; this.needle.style.transform = `rotate(${(-az).toFixed(1)}deg)`;
      const p = pointOf(az); if (p !== this.point) { this.point = p; const s = `Looking ${p}. Turn to north`; this.compass.title = s + (this.on ? '  N' : ''); this.compass.setAttribute('aria-label', s); }
    }
    if (now - this.t < 80 || (this.height && cam.position.distanceTo(this.from) < this.depth * 0.001)) return;
    this.t = now; this.from.copy(cam.position); this.height ||= this.stage.clientHeight || 1;
    // the middle of the picture is straight ahead of the camera, wherever a card has moved it to on the screen
    this.ray.origin.copy(cam.position); cam.getWorldDirection(this.ray.direction);
    this.depth = (this.ground(this.ray, this.hit) ?? this.rig.focus).distanceTo(cam.position); const s = scaleBar(metresPerPixel(this.depth, cam.fov, this.height), ROOM);
    this.bar.style.width = `${s.px.toFixed(1)}px`; if (s.text !== this.said) { this.said = s.text; this.text.textContent = s.text; this.scale.setAttribute('aria-label', `Scale, true in the middle of the view: ${s.text}`); }
  }
}
