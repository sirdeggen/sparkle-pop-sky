// The moon, as numbers. theta is the lamp's angle in degrees: 0 behind the moon (new), 90 on the
// viewer's right (first quarter, growing), 180 behind the viewer (full), 270 on the left.
export const PHASE_NAMES = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
const norm = (a) => ((a % 360) + 360) % 360;

export const phaseTheta = (p) => p * 45;
export const litFraction = (theta) => (1 - Math.cos((theta * Math.PI) / 180)) / 2;
/** 'R' (growing, northern sky), 'L' (shrinking), or 'none' at new and full. */
export const litSide = (theta) => {
  const t = norm(theta);
  return t === 0 || t === 180 ? 'none' : t < 180 ? 'R' : 'L';
};
/** cos theta: the terminator ellipse's signed half-width as a fraction of the radius. */
export const terminator = (theta) => Math.cos((norm(theta) * Math.PI) / 180);
export const angDiff = (a, b) => Math.abs(((norm(a) - norm(b) + 540) % 360) - 180);
export const matches = (theta, target, tol = 25) => angDiff(theta, target) <= tol;
export const nearestPhase = (theta) => Math.round(norm(theta) / 45) % 8;
/** Does phase b follow phase a in the cycle by `step` (2 on the string of quarters, 1 on the ring)? */
export const follows = (a, b, step = 1) => (a + step) % 8 === b;

const SYNODIC = 29.530588853;
const EPOCH = Date.UTC(2000, 0, 6, 18, 14);
/** The real moon's phase index (0 new .. 4 full .. 7) for a date, worked out locally. */
export function phaseOfDate(date = new Date()) {
  const days = (date.getTime() - EPOCH) / 86400000;
  const age = ((days % SYNODIC) + SYNODIC) % SYNODIC;
  return Math.round((age / SYNODIC) * 8) % 8;
}
