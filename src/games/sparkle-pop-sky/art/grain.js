// Gouache: grain, brush fields and dry-brush streaks (DESIGN.md R1, R2).
import { canvas, clamp, rng, rgbCss, sampleStops, noise1, TAU } from './util.js';

const grains = new Map();

/** A 256 x 256 tile of value noise around grey 128, used as an overlay pattern. */
export function grainTile(seed = 3) {
  if (grains.has(seed)) return grains.get(seed);
  const c = canvas(256, 256);
  const x = c.getContext('2d');
  const img = x.createImageData(256, 256);
  const r = rng(seed);
  const layers = [[3, 0.5], [9, 0.3], [27, 0.2]].map(([cell, w], k) => {
    const n = Math.ceil(256 / cell) + 2;
    const t = Array.from({ length: n * n }, () => r());
    return { cell, w, n, t };
  });
  const sample = ({ cell, n, t }, px, py) => {
    const gx = px / cell; const gy = py / cell;
    const i = Math.floor(gx); const j = Math.floor(gy);
    const fx = gx - i; const fy = gy - j;
    const v = (a, b) => t[(b % n) * n + (a % n)];
    const sx = fx * fx * (3 - 2 * fx); const sy = fy * fy * (3 - 2 * fy);
    return (v(i, j) * (1 - sx) + v(i + 1, j) * sx) * (1 - sy) + (v(i, j + 1) * (1 - sx) + v(i + 1, j + 1) * sx) * sy;
  };
  for (let py = 0; py < 256; py += 1) {
    for (let px = 0; px < 256; px += 1) {
      let v = 0;
      for (const l of layers) v += sample(l, px, py) * l.w;
      const g = 128 + (v - 0.5) * 70 + (r() - 0.5) * 28;
      const o = (py * 256 + px) * 4;
      img.data[o] = img.data[o + 1] = img.data[o + 2] = clamp(g, 0, 255);
      img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  grains.set(seed, c);
  return c;
}

/** Lay grain over a region: overlay lightly, and multiply a little to give the paint tooth. */
export function applyGrain(ctx, x, y, w, h, { overlay = 0.1, multiply = 0.05, seed = 3 } = {}) {
  const tile = grainTile(seed);
  const pat = ctx.createPattern(tile, 'repeat');
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = pat;
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = overlay;
  ctx.fillRect(x, y, w, h);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = multiply;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/**
 * Fill a rect with a vertical gradient of `stops` [[t, hex]...], then lay broad painted strokes over
 * it, each in the gradient's own colour at that height, a touch lighter or darker, with dry-brush
 * streaks along the edge where the paint below shows through (R1).
 */
export function strokeField(ctx, { x, y, w, h }, stops, { seed = 1, strokes = 240, alpha = [0.05, 0.11], width = [18, 54], length = [180, 420], tilt = 6, clip = null } = {}) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [t, c] of stops) grad.addColorStop(t, c);
  ctx.save();
  if (clip) clip(ctx);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  const r = rng(seed);
  const wob = noise1(seed + 5);
  for (let s = 0; s < strokes; s += 1) {
    const cx = x + r() * w;
    const cy = y + r() * h;
    const len = length[0] + r() * (length[1] - length[0]);
    const wd = width[0] + r() * (width[1] - width[0]);
    const ang = ((r() * 2 - 1) * tilt * Math.PI) / 180;
    const base = sampleStops(stops, (cy - y) / h);
    const k = (r() * 2 - 1) * 0.07;
    const col = base.map((v) => clamp(v + (k > 0 ? (255 - v) * k : v * k), 0, 255));
    const a = alpha[0] + r() * (alpha[1] - alpha[0]);
    const pts = [];
    const n = 14;
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      pts.push([cx + Math.cos(ang) * (t - 0.5) * len, cy + Math.sin(ang) * (t - 0.5) * len + (wob(s * 3 + t * 4) - 0.5) * wd * 0.5, wd * (0.55 + 0.45 * Math.sin(Math.PI * t)) * (0.8 + 0.4 * wob(s + t * 6))]);
    }
    ctx.fillStyle = rgbCss(col, a);
    ctx.beginPath();
    pts.forEach(([px, py, pw], i) => (i ? ctx.lineTo(px, py - pw / 2) : ctx.moveTo(px, py - pw / 2)));
    for (let i = n; i >= 0; i -= 1) ctx.lineTo(pts[i][0], pts[i][1] + pts[i][2] / 2);
    ctx.closePath();
    ctx.fill();
    // dry-brush streaks: thin lines of the paint beneath along the stroke's edge
    const under = sampleStops(stops, (cy - y) / h);
    ctx.strokeStyle = rgbCss(under, 0.28);
    ctx.lineWidth = 1 + r();
    const streaks = 3 + Math.floor(r() * 3);
    for (let q = 0; q < streaks; q += 1) {
      const off = (r() - 0.5) * wd * 0.9;
      const from = 2 + Math.floor(r() * 4);
      const to = n - 2 - Math.floor(r() * 4);
      ctx.beginPath();
      for (let i = from; i <= to; i += 1) (i === from ? ctx.moveTo : ctx.lineTo).call(ctx, pts[i][0], pts[i][1] + off);
      ctx.stroke();
    }
  }
  ctx.restore();
}

void TAU;
