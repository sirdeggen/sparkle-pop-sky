// Ground: hills, pines, birches, paths, posts, lakes, snow (DESIGN.md R2, R5, R7).
import { alpha, clamp, hex, lerp, mixRgb, noise1, polyPath, rgbCss, rng, shade, smoothPath, TAU, wobble } from './util.js';
import { strokeField } from './grain.js';

/** The crest of a hill as points: base height `y`, amplitude `amp`, noise frequency `freq`. */
export function ridge(W, y, amp, freq, seed, { step = 8, tilt = 0, shape = null } = {}) {
  const n = noise1(seed);
  const n2 = noise1(seed + 17);
  const pts = [];
  for (let x = -step; x <= W + step; x += step) {
    const u = x / W;
    let h = (n(u * freq * 4) - 0.5) * 2 * amp + (n2(u * freq * 13) - 0.5) * amp * 0.35 + tilt * (u - 0.5);
    if (shape) h += shape(u);
    pts.push([x, y + h]);
  }
  return pts;
}

export const ridgeY = (pts, x) => {
  for (let i = 0; i + 1 < pts.length; i += 1) {
    if (x >= pts[i][0] && x <= pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0] || 1));
  }
  return pts[pts.length - 1][1];
};

/** Fill the land below a crest with painted strokes, a lighter band along the top and a rim of light. */
export function paintHill(ctx, W, H, pts, { top, bottom, seed = 1, rim = 'rgba(255,205,230,0.25)', rimW = 1.4, streak = 0.1, strokes = 120, bottomY = H }) {
  const minY = Math.min(...pts.map((p) => p[1]));
  const path = (c) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.lineTo(W + 10, bottomY + 4);
    c.lineTo(-10, bottomY + 4);
    c.closePath();
    c.clip();
  };
  strokeField(ctx, { x: 0, y: minY - 4, w: W, h: bottomY - minY + 8 }, [[0, top], [1, bottom]], { seed, strokes: strokes * 2, alpha: [0.06, 0.15], width: [10, 44], length: [140, 380], tilt: 5, clip: path });
  // lighter strokes hugging the crest
  ctx.save();
  path(ctx);
  const r = rng(seed + 3);
  ctx.strokeStyle = shade(top, streak * 3, 0.12);
  for (let k = 0; k < 6; k += 1) {
    ctx.lineWidth = 6 + r() * 12;
    ctx.beginPath();
    const off = 8 + r() * 30;
    const from = Math.floor(r() * (pts.length * 0.6));
    const to = Math.min(pts.length - 1, from + 8 + Math.floor(r() * 24));
    for (let i = from; i <= to; i += 1) (i === from ? ctx.moveTo : ctx.lineTo).call(ctx, pts[i][0], pts[i][1] + off);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  // light catching the top of the hill: a soft band under the crest, then a thin rim
  const band = ctx.createLinearGradient(0, minY, 0, minY + (bottomY - minY) * 0.22);
  band.addColorStop(0, rim.replace(/[\d.]+\)$/, '0.16)'));
  band.addColorStop(1, rim.replace(/[\d.]+\)$/, '0)'));
  ctx.save();
  path(ctx);
  ctx.fillStyle = band;
  ctx.fillRect(0, minY, W, (bottomY - minY) * 0.3);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = rim;
  ctx.lineWidth = rimW;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y - 0.5) : ctx.moveTo(x, y - 0.5)));
  ctx.stroke();
  ctx.restore();
}

/** One pine, drawn as stacked drooping boughs. `lit` is +1 when the light is on its left, -1 on its right, 0 for none. */
export function paintPine(ctx, x, y, h, { color = '#0C1630', rim = 'rgba(255,205,230,0.28)', lit = -1, snow = 0, seed = 1, tiers = 6 } = {}) {
  const r = rng(seed);
  const w0 = h * (0.25 + r() * 0.05);
  const lean = (r() - 0.5) * h * 0.03;
  const trunk = Math.max(2, h * 0.05);
  ctx.fillStyle = color;
  ctx.fillRect(x - trunk / 2, y - h * 0.12, trunk, h * 0.14);
  const tierH = h * 0.3;
  const rims = [];
  const snows = [];
  for (let i = 0; i < tiers; i += 1) {
    const f = i / (tiers - 1);
    const top = y - h + f * (h * 0.78) - tierH * 0.1;
    const bot = top + tierH * (0.9 + 0.4 * f);
    const hw = w0 * (0.38 + 0.62 * f) * (0.92 + r() * 0.16);
    const cx = x + lean * (1 - f);
    const droop = hw * 0.16;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, top - (i === 0 ? h * 0.02 : 0));
    ctx.quadraticCurveTo(cx + hw * 0.34, (top + bot) / 2 - tierH * 0.1, cx + hw, bot + droop);
    // scalloped underside, bulging up between the tips of the boughs
    const n = 4;
    for (let k = 1; k <= n; k += 1) {
      const tx = cx + hw - (2 * hw * k) / n;
      const ty = bot + droop * (k === n ? 1 : 0.35 + 0.65 * ((k % 2) ? 0.2 : 0.9));
      ctx.quadraticCurveTo(cx + hw - (2 * hw * (k - 0.5)) / n, bot - hw * 0.16 + r() * droop * 0.6, tx, k === n ? bot + droop : ty);
    }
    ctx.quadraticCurveTo(cx - hw * 0.34, (top + bot) / 2 - tierH * 0.1, cx, top - (i === 0 ? h * 0.02 : 0));
    ctx.closePath();
    ctx.fill();
    rims.push([cx, top, hw, bot, droop]);
  }
  if (lit) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = Math.max(1, h * 0.007);
    ctx.lineCap = 'round';
    for (const [cx, top, hw, bot, droop] of rims) {
      const sgn = lit < 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(cx + sgn * hw * 0.5, (top + bot) / 2 + tierH * 0.02);
      ctx.quadraticCurveTo(cx + sgn * hw * 0.72, (top + bot) / 2 + tierH * 0.18, cx + sgn * hw * 0.98, bot + droop * 0.9);
      ctx.stroke();
    }
  }
  if (snow) {
    ctx.strokeStyle = `rgba(226,238,255,${0.8 * snow})`;
    ctx.lineWidth = Math.max(1.6, h * 0.016);
    ctx.lineCap = 'round';
    for (const [cx, top, hw, bot, droop] of rims) {
      for (const sgn of [1, -1]) {
        ctx.beginPath();
        ctx.moveTo(cx + sgn * hw * 0.04, top + 2);
        ctx.quadraticCurveTo(cx + sgn * hw * 0.3, (top + bot) / 2 - tierH * 0.12, cx + sgn * hw * 0.72, bot + droop * 0.3 - tierH * 0.12);
        ctx.stroke();
      }
    }
  }
}

/** A row of pines standing on a crest. */
export function pineRow(ctx, pts, { n, hMin, hMax, color, rim, seed = 1, snow = 0, from = 0, to = 1, lit = -1, sink = 0 }) {
  const r = rng(seed);
  const W = pts[pts.length - 1][0];
  const list = [];
  for (let i = 0; i < n; i += 1) list.push({ x: lerp(from, to, r()) * W, h: lerp(hMin, hMax, r() * r() * 0.5 + r() * 0.5), s: Math.floor(r() * 9999) });
  list.sort((a, b) => a.h - b.h);
  for (const p of list) paintPine(ctx, p.x, ridgeY(pts, p.x) + sink + p.h * 0.04, p.h, { color, rim, seed: p.s, lit, snow });
}

/** A bare birch: pale trunk with dark marks and a few thin branches (chapter 4). */
export function paintBirch(ctx, x, y, h, { color = 'rgba(232,238,255,0.6)', seed = 1 } = {}) {
  const r = rng(seed);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, h * 0.026);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + (r() - 0.5) * h * 0.06, y - h * 0.5, x + (r() - 0.5) * h * 0.05, y - h);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, h * 0.008);
  for (let k = 0; k < 7; k += 1) {
    const by = y - h * (0.35 + r() * 0.6);
    const dir = r() < 0.5 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x, by);
    const ex = x + dir * h * (0.1 + r() * 0.16);
    const ey = by - h * (0.08 + r() * 0.14);
    ctx.quadraticCurveTo(x + dir * h * 0.05, by - h * 0.03, ex, ey);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + ex) / 2, (by + ey) / 2);
    ctx.lineTo(ex + dir * h * 0.05, ey - h * 0.05);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(20,30,60,0.55)';
  ctx.lineWidth = Math.max(1, h * 0.012);
  for (let k = 0; k < 7; k += 1) {
    const my = y - h * (0.05 + r() * 0.8);
    ctx.beginPath();
    ctx.moveTo(x - h * 0.012, my);
    ctx.lineTo(x + h * 0.008, my - 1);
    ctx.stroke();
  }
  ctx.restore();
}

/** A ribbon along a curve of points [x, y, w]: the path she walks. */
export function paintRibbon(ctx, pts, { color, edge, glowCol = null }) {
  const left = [];
  const right = [];
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    left.push([pts[i][0] + nx * pts[i][2] / 2, pts[i][1] + ny * pts[i][2] / 2]);
    right.push([pts[i][0] - nx * pts[i][2] / 2, pts[i][1] - ny * pts[i][2] / 2]);
  }
  ctx.beginPath();
  left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  right.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (glowCol) {
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
}

/** Points along a cubic Bezier, each [x, y, w] with the width interpolated. */
export function bezierPts(p0, p1, p2, p3, n, w0, w1) {
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      lerp(w0, w1, t),
    ]);
  }
  return out;
}

/** Soft ground shadow of a thing standing on the floor. */
export function groundShadow(ctx, x, y, rx, ry, a = 0.35, color = '#05030F') {
  const [r, g, b] = hex(color);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, `rgba(${r},${g},${b},${a})`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Grass tufts along a line: short strokes leaning with the wind. */
export function grassTufts(ctx, pts, { n = 60, h = 14, color = '#3A5A4A', seed = 1, from = 0, to = 1 }) {
  const r = rng(seed);
  const W = pts[pts.length - 1][0];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  for (let i = 0; i < n; i += 1) {
    const x = lerp(from, to, r()) * W;
    const y = ridgeY(pts, x) + 2 + r() * 8;
    const hh = h * (0.5 + r() * 0.8);
    ctx.lineWidth = 1 + r() * 1.2;
    for (let k = -1; k <= 1; k += 1) {
      ctx.beginPath();
      ctx.moveTo(x + k * 2.5, y);
      ctx.quadraticCurveTo(x + k * 3, y - hh * 0.6, x + k * 5 + 3, y - hh);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export { alpha, clamp, mixRgb, rgbCss, shade, smoothPath };
