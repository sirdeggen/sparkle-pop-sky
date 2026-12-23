// Small shared helpers for the painters: a seeded random, smooth noise, colours, offscreen canvases.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;

export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** mulberry32: a small seeded random. rng() is in [0, 1). */
export function rng(seed) {
  let a = (typeof seed === 'string' ? hashStr(seed) : seed) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth one-dimensional value noise in [0, 1]: noise(x), cells of size 1. */
export function noise1(seed) {
  const r = rng(seed);
  const table = Array.from({ length: 256 }, () => r());
  const at = (i) => table[((i % 256) + 256) % 256];
  return (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - 2 * f);
    return at(i) * (1 - s) + at(i + 1) * s;
  };
}

export function hex(c) {
  const s = c.replace('#', '');
  const n = s.length === 3 ? s.split('').map((x) => x + x).join('') : s;
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}
export const rgbCss = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
export const mix = (a, b, t) => { const x = hex(a); const y = hex(b); return rgbCss(x.map((v, i) => lerp(v, y[i], t))); };
export const mixRgb = (a, b, t) => hex(a).map((v, i) => lerp(v, hex(b)[i], t));
/** Lighten (amt > 0) or darken (amt < 0) a hex colour, as css. */
export const shade = (c, amt, a = 1) => {
  const x = hex(c);
  const t = amt < 0 ? 0 : 255;
  return rgbCss(x.map((v) => lerp(v, t, Math.abs(amt))), a);
};
export const alpha = (c, a) => rgbCss(hex(c), a);

/** Colour at position t (0..1) of a list of [stop, hex]. */
export function sampleStops(stops, t) {
  const x = clamp(t);
  for (let i = 0; i + 1 < stops.length; i += 1) {
    const [a, ca] = stops[i];
    const [b, cb] = stops[i + 1];
    if (x >= a && x <= b) return mixRgb(ca, cb, (x - a) / (b - a || 1));
  }
  return hex(stops[x < stops[0][0] ? 0 : stops.length - 1][1]);
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** Offset each vertex of a polyline by smooth noise so no edge is mathematically straight (R2). */
export function wobble(points, amp = 1.6, freq = 0.045, seed = 1) {
  const nx = noise1(seed);
  const ny = noise1(seed + 91);
  return points.map(([x, y], i) => [x + (nx(i * freq * 7 + x * freq) - 0.5) * 2 * amp, y + (ny(i * freq * 7 + y * freq) - 0.5) * 2 * amp]);
}

export function polyPath(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

/** A smooth path through points (quadratic midpoints). */
export function smoothPath(ctx, pts, close = false) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i += 1) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const l = pts[pts.length - 1];
  ctx.lineTo(l[0], l[1]);
  if (close) ctx.closePath();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export const ease = { out: (t) => 1 - (1 - t) ** 3, inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2) };
