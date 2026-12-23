// The sky: stars, aurora curtains, the Milky Way, soft cloud streaks, mist (DESIGN.md R3, R4, R6).
import { canvas, clamp, hex, noise1, rgbCss, rng, TAU } from './util.js';
import { flare, glow } from './glow.js';

/** Scatter points with a minimum spacing (dart throwing) inside a rect. */
export function scatter(n, rect, minDist, seed) {
  const r = rng(seed);
  const out = [];
  let tries = 0;
  while (out.length < n && tries < n * 40) {
    tries += 1;
    const p = [rect.x + r() * rect.w, rect.y + r() * rect.h];
    if (out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= minDist)) out.push(p);
  }
  return out;
}

/** The three classes of star: small dots (A), crossed stars that twinkle (B), a few bright ones (C). */
export function starfield(W, H, seed, { top = 0, bottom = 0.6, density = 1 } = {}) {
  const rect = { x: 0, y: H * top, w: W, h: H * (bottom - top) };
  const r = rng(seed + 11);
  const scale = (W * H) / (1024 * 768);
  const A = scatter(Math.round(90 * density * scale), rect, 22, seed + 1).map(([x, y]) => ({ x, y, r: 0.6 + r() * 0.5, a: 0.5 + r() * 0.3 }));
  const B = scatter(Math.round(36 * density * scale), rect, 60, seed + 2).map(([x, y]) => ({ x, y, r: 1.2 + r() * 0.7, a: 0.9, w: 0.5 + r() * 0.9, ph: r() * TAU, tw: r() < 0.7 }));
  const C = scatter(Math.round(8 * density * Math.max(0.7, scale)), rect, 160, seed + 3).map(([x, y]) => ({ x, y, r: 2.4 + r() * 0.8, a: 1, w: 0.4 + r() * 0.5, ph: r() * TAU, tw: true }));
  return { A, B, C };
}

export function drawDots(ctx, list, tint = '#FFF7E6') {
  ctx.fillStyle = tint;
  for (const s of list) {
    ctx.globalAlpha = s.a;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Twinkling stars for the slow layer: alpha .65 + .35 sin. */
export function drawTwinkle(ctx, list, t, { bright = 1, still = false, tint = '#FFF4D8' } = {}) {
  for (const s of list) {
    const k = still || !s.tw ? 0.85 : 0.65 + 0.35 * Math.sin(t * s.w + s.ph);
    const a = k * bright;
    ctx.globalAlpha = a;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (s.r > 1.1) flare(ctx, s.x, s.y, s.r * (s.r > 2 ? 7 : 4), a * 0.75, '#FFF1C8');
    if (s.r > 2.2) glow(ctx, s.x, s.y, 14, '#FFE9B0', a * 0.45);
  }
}

// ---- aurora ----
const columns = new Map();
/** A 1 x 64 gradient column in one colour, dark at the foot, brightest a third of the way up, gone at the top. */
function column(color) {
  let c = columns.get(color);
  if (c) return c;
  c = canvas(2, 64);
  const x = c.getContext('2d');
  const [r, g, b] = hex(color);
  const gr = x.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, `rgba(${r},${g},${b},0)`);
  gr.addColorStop(0.18, `rgba(${r},${g},${b},0.22)`);
  gr.addColorStop(0.42, `rgba(${r},${g},${b},0.55)`);
  gr.addColorStop(0.8, `rgba(${r},${g},${b},0.14)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr;
  x.fillRect(0, 0, 2, 64);
  columns.set(color, c);
  return c;
}

/**
 * Aurora curtains: ribbons of columns of light drifting very slowly. Each ribbon is
 * { color, base (fraction of H), amp (fraction of H), height (fraction of H), phase, alpha }.
 */
export function drawAurora(ctx, W, H, ribbons, t, { step = 5, drift = 1 } = {}) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const nz = noise1(77);
  for (const rb of ribbons) {
    const col = column(rb.color);
    const h = rb.height * H;
    for (let x = -step; x < W + step; x += step) {
      const u = x / W;
      const wave = Math.sin(u * 5.2 + rb.phase + t * 0.05 * drift) * 0.5 + Math.sin(u * 11 + rb.phase * 2 - t * 0.037 * drift) * 0.22 + (nz(u * 6 + rb.phase) - 0.5) * 0.5;
      const y = (rb.base + wave * rb.amp) * H;
      const ray = 0.94 + 0.06 * nz(x * 0.02 + rb.phase * 9); // a soft curtain: no stripes
      ctx.globalAlpha = (rb.alpha ?? 0.8) * ray;
      ctx.drawImage(col, 0, 0, 2, 64, x, y - h * 0.4, step + 1, h * (0.9 + 0.2 * Math.sin(u * 7 + rb.phase)));
    }
  }
  ctx.restore();
}

/** The Milky Way (chapter 3): a diagonal band of soft strokes and dust. */
export function paintMilkyWay(ctx, W, H, seed = 5, { alpha = 1 } = {}) {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(W * 0.5, H * 0.28);
  ctx.rotate(-0.42);
  for (let k = 0; k < 7; k += 1) {
    const g = ctx.createLinearGradient(0, -130, 0, 130);
    g.addColorStop(0, 'rgba(220,235,255,0)');
    g.addColorStop(0.5, `rgba(220,235,255,${0.05 + k * 0.004})`);
    g.addColorStop(1, 'rgba(220,235,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse((r() - 0.5) * 80, (r() - 0.5) * 40, W * 0.75, 110 - k * 8, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#DCEBFF';
  for (let i = 0; i < 420; i += 1) {
    const x = (r() - 0.5) * W * 1.4;
    const y = (r() + r() + r() - 1.5) * 110;
    ctx.globalAlpha = alpha * (0.15 + r() * 0.4);
    ctx.fillRect(x, y, 1.2, 1.2);
  }
  ctx.restore();
}

/** Soft streaks of cloud along a band of the sky: long flat ellipses in a few warm or cool tones. */
export function paintClouds(ctx, W, H, { y0, y1, colors, n = 14, seed = 9, alpha = 0.22, len = [0.18, 0.5], thick = [10, 30] }) {
  const r = rng(seed);
  for (let i = 0; i < n; i += 1) {
    const cx = r() * W;
    const cy = y0 + r() * (y1 - y0);
    const l = W * (len[0] + r() * (len[1] - len[0]));
    const th = thick[0] + r() * (thick[1] - thick[0]);
    const col = colors[Math.floor(r() * colors.length)];
    const [cr, cg, cb] = hex(col);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((r() - 0.5) * 0.06);
    ctx.scale(l / th, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, th);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`);
    g.addColorStop(0.55, `rgba(${cr},${cg},${cb},${alpha * 0.45})`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, th, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

const bands = new Map();
function mistSprite(color, a) {
  const k = color + a;
  let c = bands.get(k);
  if (c) return c;
  c = canvas(256, 64);
  const x = c.getContext('2d');
  const [r, g, b] = hex(color);
  const gr = x.createRadialGradient(128, 32, 0, 128, 32, 128);
  gr.addColorStop(0, `rgba(${r},${g},${b},${a})`);
  gr.addColorStop(0.6, `rgba(${r},${g},${b},${a * 0.5})`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.setTransform(1, 0, 0, 0.25, 0, 24);
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  bands.set(k, c);
  return c;
}

/** Long drifting mist bands (R6): `bands` are { y, h, speed, phase, a, color }. */
export function drawMist(ctx, W, H, list, t, still = false) {
  for (const b of list) {
    const sp = still ? 0 : Math.sin(t * b.speed + b.phase) * 30;
    const w = W * 0.9;
    ctx.drawImage(mistSprite(b.color, b.a), -W * 0.1 + sp, b.y * H - (b.h * H) / 2, w * 1.2, b.h * H);
    ctx.drawImage(mistSprite(b.color, b.a), W * 0.45 - sp, b.y * H - (b.h * H) / 2 + 4, w, b.h * H * 0.85);
  }
}

export const clampY = clamp;
void rgbCss;
