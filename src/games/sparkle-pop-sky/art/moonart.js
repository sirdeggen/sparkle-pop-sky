// The moon (R12) as the lamp lights it, and the lens and paint pieces of chapter 2 (R13).
import { TAU, hex } from './util.js';
import { glow } from './glow.js';
import { litFraction } from '../moon.js';
import { LEVEL, PAINT_RGB, lightCss, lightRgb, nameOf } from '../colors.js';
import { pill } from './bubble.js';

const MARIA = [[-0.35, -0.2, 0.3], [0.2, -0.38, 0.22], [0.1, 0.18, 0.34], [-0.38, 0.35, 0.2], [0.45, 0.1, 0.18], [-0.05, -0.55, 0.15]];

/** A moon of radius R as seen with the lamp at angle theta (degrees). */
export function drawMoon(ctx, x, y, R, theta, { glowAmt = 1, alpha = 1, hero = false } = {}) {
  const t = ((theta % 360) + 360) % 360;
  const frac = litFraction(t);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  if (glowAmt > 0 && frac > 0.02) glow(ctx, 0, 0, R * 2.2, '#FFE6A8', 0.25 * frac * glowAmt);
  // the hero moon is never a hole in the sky: a pale halo, earthshine on the dark side and a bright rim
  if (hero) { glow(ctx, 0, 0, R * 3.6, '#B9C6F0', 0.3); glow(ctx, 0, 0, R * 1.8, '#FFE9B8', 0.28); }
  // dark side
  ctx.fillStyle = hero ? '#3C4878' : '#1D2552';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.clip();
  const es = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
  es.addColorStop(0, 'rgba(42,52,112,0)');
  es.addColorStop(1, 'rgba(60,76,150,0.5)');
  ctx.fillStyle = es;
  ctx.fillRect(-R, -R, R * 2, R * 2);
  ctx.restore();
  // lit part
  const flip = t > 180;
  const th = flip ? 360 - t : t;
  const c = Math.cos((th * Math.PI) / 180);
  if (frac > 0.003) {
    ctx.save();
    if (flip) ctx.scale(-1, 1);
    ctx.beginPath();
    ctx.moveTo(0, -R);
    ctx.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
    const n = 28;
    for (let i = 0; i <= n; i += 1) {
      const phi = Math.PI / 2 - (i / n) * Math.PI;
      ctx.lineTo(R * c * Math.cos(phi), R * Math.sin(phi));
    }
    ctx.closePath();
    ctx.clip();
    if (flip) ctx.scale(-1, 1);
    const g = ctx.createRadialGradient(-R * 0.2, -R * 0.2, 0, 0, 0, R * 1.05);
    g.addColorStop(0, '#FFF8E6');
    g.addColorStop(1, hero ? '#F3E3BC' : '#E3E8FF');
    ctx.fillStyle = g;
    ctx.fillRect(-R, -R, R * 2, R * 2);
    ctx.fillStyle = hero ? 'rgba(150,140,130,0.1)' : 'rgba(120,130,170,0.14)';
    for (const [mx, my, mr] of MARIA) { ctx.beginPath(); ctx.arc(mx * R, my * R, mr * R * (hero ? 0.8 : 1), 0, TAU); ctx.fill(); }
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(120,130,190,0.12)';
    for (const [mx, my, mr] of MARIA) { ctx.beginPath(); ctx.arc(mx * R, my * R, mr * R, 0, TAU); ctx.fill(); }
  }
  if (hero) {
    // craters: a dark pocket with a bright lip, on the lit and the earthshine side alike
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
    for (const [mx, my, mr] of [[-0.18, 0.1, 0.12], [0.3, -0.25, 0.09], [0.05, 0.5, 0.1], [-0.5, -0.25, 0.07], [0.52, 0.28, 0.08], [-0.05, -0.45, 0.06]]) {
      ctx.fillStyle = 'rgba(70,80,130,0.22)'; ctx.beginPath(); ctx.arc(mx * R, my * R, mr * R, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(1, R * 0.015); ctx.beginPath(); ctx.arc(mx * R - mr * R * 0.12, my * R - mr * R * 0.12, mr * R, 0.6, 3.5); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = hero ? 'rgba(255,238,200,0.8)' : 'rgba(205,184,255,0.45)';
  ctx.lineWidth = Math.max(1, R * (hero ? 0.05 : 0.04));
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** A soft disc of coloured light (a light vector), added to what is below. */
export function drawLightDisc(ctx, x, y, r, v, a = 0.9) {
  const [cr, cg, cb] = lightRgb(v);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`);
  g.addColorStop(0.7, `rgba(${cr},${cg},${cb},${a * 0.5})`);
  g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * The lens: a disc of dark glass with a rim, an outer ring painted in the target colour, the lights that have
 * entered added together inside, and clasp rings on the rim. o: lights (list of vectors), target (vector or null),
 * clasps, glare (0..1), click (0..1), name (show the result name).
 */
export function drawLens(ctx, x, y, R, o = {}) {
  const { lights = [], target = null, clasps = 0, glare = 0, click = 0, t = 0, showName = true, tint = null } = o;
  ctx.save();
  glow(ctx, x, y, R * 1.9, '#A47BDB', 0.2 + 0.4 * click);
  if (target) {
    glow(ctx, x, y, R * 1.45, `#${lightRgb(target).map((q) => q.toString(16).padStart(2, '0')).join('')}`, 0.22);
    ctx.lineWidth = R * 0.12;
    ctx.strokeStyle = lightCss(target, 0.95);
    ctx.beginPath(); ctx.arc(x, y, R * 1.12, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,247,230,0.5)';
    ctx.beginPath(); ctx.arc(x, y, R * 1.19, 0, TAU); ctx.stroke();
  }
  // dark glass that still holds the wanted colour: a faint core of it, a rim glow and a slow caustic, so an empty lens reads as glass waiting for light
  const waiting = !lights.length;
  const base = ctx.createRadialGradient(x - R * 0.2, y - R * 0.25, R * 0.05, x, y, R);
  base.addColorStop(0, tint || '#1E2150'); base.addColorStop(1, tint || '#0B0F2A');
  ctx.fillStyle = base;
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();
  if (target && waiting) {
    const tg = ctx.createRadialGradient(x, y, 0, x, y, R);
    tg.addColorStop(0, lightCss(target, 0.42)); tg.addColorStop(0.7, lightCss(target, 0.2)); tg.addColorStop(1, lightCss(target, 0.08));
    ctx.fillStyle = tg; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    drawLightDisc(ctx, x, y, R * 0.95, target, 0.55);
    ctx.setLineDash([R * 0.07, R * 0.09]); ctx.lineWidth = Math.max(2, R * 0.03); ctx.strokeStyle = lightCss(target, 0.5);
    ctx.beginPath(); ctx.arc(x, y, R * 0.36, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  if (waiting) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const a0 = t * (0.16 + i * 0.05) + i * 2.1;
      ctx.strokeStyle = `rgba(255,255,255,${0.07 + 0.05 * Math.sin(t * 1.3 + i * 2)})`; ctx.lineWidth = Math.max(2, R * 0.035);
      ctx.beginPath(); ctx.arc(x + Math.cos(a0) * R * 0.12, y + Math.sin(a0) * R * 0.12, R * (0.5 + 0.17 * i), a0, a0 + 1.1); ctx.stroke();
    }
  }
  lights.forEach((v, i) => {
    const a = (i / Math.max(3, lights.length)) * TAU - Math.PI / 2;
    const off = lights.length > 1 ? R * 0.18 : 0;
    drawLightDisc(ctx, x + Math.cos(a) * off, y + Math.sin(a) * off, R * 0.8, v, 0.9);
  });
  if (lights.length) {
    const sum = [0, 1, 2].map((k) => lights.reduce((s, v) => s + v[k], 0));
    const [cr, cg, cb] = lightRgb(sum.map((q) => Math.min(2, q)));
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 0.45);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},0.55)`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 0.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
  if (glare > 0) { glow(ctx, x, y, R * 1.2, '#FFFFFF', 0.55 * glare); }
  ctx.lineWidth = R * 0.07;
  ctx.strokeStyle = `rgba(205,184,255,${0.6 + 0.3 * click + 0.3 * glare})`;
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, R * 0.025);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.arc(x, y, R * 0.9, (205 * Math.PI) / 180, (262 * Math.PI) / 180); ctx.stroke();
  // clasps
  for (let k = 0; k < clasps; k += 1) {
    const a = Math.PI * (0.18 + (0.64 * (k + 0.5)) / clasps);
    const cx = x + Math.cos(a) * R * 1.0;
    const cy = y + Math.sin(a) * R * 1.0;
    ctx.lineWidth = Math.max(2, R * 0.045);
    if (k >= lights.length) glow(ctx, cx, cy, R * 0.2, '#FFD36B', 0.3 + 0.25 * Math.sin(t * 2.2 + k));
    ctx.strokeStyle = k < lights.length ? '#FFD36B' : 'rgba(201,162,74,0.9)';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.09, 0, TAU); ctx.stroke();
    if (k < lights.length) { ctx.fillStyle = '#FFD36B'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.05, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  if (showName && lights.length) {
    const sum = [0, 1, 2].map((k) => lights.reduce((s, v) => s + v[k], 0));
    pill(ctx, x, y + R * 1.12 + 30, nameOf(sum.map((q) => Math.min(2, q))));
  }
}

/** The paint blob for a paint pot (a vector of colour): a glossy drop. */
export function drawPaint(ctx, x, y, r, code) {
  const col = PAINT_RGB[code] || '#FFFFFF';
  const [cr, cg, cb] = hex(col);
  ctx.save();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 0.1, x + r * 0.95, y + r * 0.9, x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 0.95, y + r * 0.9, x - r * 0.9, y - r * 0.1, x, y - r);
  ctx.fill();
  ctx.fillStyle = `rgba(${Math.round(cr * 0.7)},${Math.round(cg * 0.7)},${Math.round(cb * 0.7)},0.45)`;
  ctx.beginPath(); ctx.ellipse(x + r * 0.28, y + r * 0.45, r * 0.5, r * 0.34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.1, r * 0.13, r * 0.26, 0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
void LEVEL;
