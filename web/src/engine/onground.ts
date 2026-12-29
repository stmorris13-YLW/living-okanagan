// What is laid on the ground (streets, pavements, lawns) takes its height at its own corners only, and between them the ground may fold up through it:
// by a few centimetres where the bake laid it with care, by a metre on a steep road where it did not. So it is held against the ground as if it lay a
// little higher. Only the comparison changes: nothing moves on screen, and as it writes no depth, whatever stands on it is drawn as before, if it is drawn
// after it. So what stands on the ground needs a renderOrder over 2, or a street behind it covers its foot.

/** how much higher, metres: at least `least`, more from afar (`far` of the distance), where the ground is drawn coarser too, and never over `most`;
    `low`: a view flatter than this (the sine of its angle) counts as this, or a street behind a hill would show through its top */
export const HIGHER = { least: .4, far: .003, most: 2, low: .15 };

/** By what a point's distance is shortened in the comparison, 1 being not at all: `dist` metres from the eye, which is `above` metres over it. */
export function nearer(dist: number, above: number): number {
  const h = Math.min(HIGHER.most, Math.max(HIGHER.least, dist * HIGHER.far)), sine = Math.max(HIGHER.low, Math.abs(above) / dist);
  return 1 - Math.min(.5, h / sine / dist);
}

const n = (v: number) => v.toFixed(4);
/** The same for a vertex shader, after gl_Position is set from the world position `w`. The depth of the point drawn nearer, at the place where it was: for a
    perspective only the constant part of the depth changes. */
export const ONGROUND = /* glsl */ `
  { vec3 e=cameraPosition-w.xyz; float d=max(length(e),.01), h=clamp(d*${n(HIGHER.far)},${n(HIGHER.least)},${n(HIGHER.most)}), s=max(${n(HIGHER.low)},abs(e.y)/d);
    gl_Position.z+=projectionMatrix[3][2]*(1./(1.-min(.5,h/s/d))-1.); }`;
