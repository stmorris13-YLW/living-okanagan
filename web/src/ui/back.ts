import type { Pose } from '../engine/camera.ts';

/** Two views nobody would tell apart. */
export function alike(a: Pose, b: Pose): boolean {
  const near = Math.min(a.dist, b.dist), turn = Math.abs(((((a.az - b.az) % 360) + 540) % 360) - 180);
  return Math.hypot(a.x - b.x, a.z - b.z) < near * 0.03 && Math.abs(Math.log(a.dist / b.dist)) < 0.05 && turn < 3 && Math.abs(a.tilt - b.tilt) < 3;
}

/** the page may ask for one journey in two steps, there and then after the vehicle: it is one to come back from */
const ONE = 250, MOST = 30;
/** The views that flights of the page began from, for the button that goes back to them. What the visitor's own hand does is not in it. */
export class Trail {
  private list: Pose[] = []; private last = -Infinity;
  constructor(private now: () => number = () => performance.now()) {}
  get size() { return this.list.length; }
  /** The page is about to leave this view: the one settled on, which in the middle of a flight is where that flight leads. */
  leave(from: Pose) {
    const t = this.now(); if (t - this.last < ONE) return; this.last = t;
    const l = this.list[this.list.length - 1]; if (l && alike(l, from)) return; this.list.push({ ...from }); if (this.list.length > MOST) this.list.shift();
  }
  /** The view to return to from where the map is or is going, or null. One the visitor has gone back to by hand is passed over. */
  back(at: Pose): Pose | null { this.last = -Infinity; for (let p; (p = this.list.pop()); ) if (!alike(p, at)) return p; return null; }
}
