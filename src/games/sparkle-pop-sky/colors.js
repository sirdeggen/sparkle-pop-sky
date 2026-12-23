// The colour of light and of paint, as plain numbers. A light is [r, g, b], each 0 (off), 1 (dim)
// or 2 (full). Light adds; a lens holds at most 2 in each channel, so nothing is ever clamped.
// Paint takes light away: each coat keeps, per channel, the smaller of the light and its own value.
import { LIGHT } from './puzzles/data.js';

export { LIGHT };

export const LIGHT_NAMES = {
  200: 'red', 20: 'green', 2: 'blue', 220: 'yellow', 22: 'cyan', 202: 'magenta', 222: 'white',
  100: 'dim red', 10: 'dim green', 1: 'dim blue', 110: 'dim yellow', 11: 'dim cyan', 101: 'dim magenta', 111: 'dim white',
  210: 'orange', 120: 'lime', 21: 'mint', 12: 'sky blue', 102: 'violet', 201: 'raspberry',
  211: 'rose', 121: 'pale green', 112: 'periwinkle', 221: 'cream', 122: 'ice', 212: 'pink', 0: 'dark',
};

/** A colour code ('R', 'w') or a vector becomes a vector. */
export const vec = (c) => (typeof c === 'string' ? LIGHT[c] : c);
export const raw = (list) => [0, 1, 2].map((i) => list.reduce((s, v) => s + v[i], 0));
export const fits = (v) => v.every((x) => x <= 2);
export const sameVec = (a, b) => a.every((x, i) => x === b[i]);
export const mixLight = (list) => raw(list.map(vec));
export const nameOf = (v) => LIGHT_NAMES[Number(`${v[0]}${v[1]}${v[2]}`)] || 'mixed';
export const paintOver = (coats) => coats.map(vec).reduce((v, c) => v.map((x, k) => Math.min(x, c[k])), [2, 2, 2]);

/** Display colours of the three light primaries at full strength, and of the paint pots. */
export const PRIMARY_RGB = [[255, 50, 70], [40, 235, 110], [60, 100, 255]];
export const PAINT_RGB = { Y: '#FFD84A', C: '#2FC4E0', M: '#E8509A' };
export const LEVEL = [0, 0.55, 1];

/** The colour a light vector shows as, additive on black: [r, g, b] 0..255. */
export function lightRgb(v) {
  const out = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    const k = LEVEL[Math.min(2, v[i])];
    for (let c = 0; c < 3; c += 1) out[c] += PRIMARY_RGB[i][c] * k;
  }
  return out.map((x) => Math.min(255, Math.round(x)));
}
export const lightCss = (v, a = 1) => {
  const [r, g, b] = lightRgb(v);
  return `rgba(${r},${g},${b},${a})`;
};
