// The other four places: Mirror Lake, Pine Ridge, Moon Meadow and the valley before dawn, and the My Sky and studio skies.
// One builder with a config for each; the extras (jetty, cabin, bridge, windows) are small functions of their own.
import { SCENES, rect as rectOf } from '../layout.js';
import { hex, noise1, rgbCss, rng, TAU, shade } from './util.js';
import { applyGrain, strokeField } from './grain.js';
import { glow } from './glow.js';
import { drawAurora, drawDots, drawMist, drawTwinkle, paintClouds, paintMilkyWay, starfield } from './sky.js';
import { grassTufts, paintBirch, paintHill, paintPine, pineRow, ridge, ridgeY, groundShadow } from './land.js';
import { drawFireflies } from './places.js';
import { drawMoon } from './moonart.js';

const grainOn = (ctx, W, H, seed) => applyGrain(ctx, 0, 0, W, H, { overlay: 0.1, multiply: 0.05, seed });
const sceneRect = (name, key, W, H, port, phone) => { const fr = SCENES[name]?.[phone ? 'phone' : port ? 'P' : 'L']?.[key]; return fr ? rectOf(fr, W, H) : null; };

function paintGlowSky(ctx, W, H, cfg, o) {
  strokeField(ctx, { x: 0, y: 0, w: W, h: H }, cfg.sky, { seed: cfg.seed });
  if (cfg.glow) {
    const g = cfg.glow;
    const gx = W * (o.port ? g.px ?? g.x : g.x); const gy = H * (o.port ? g.py ?? g.y : g.y);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(gx, gy); ctx.scale(1, g.squash || 0.5); ctx.translate(-gx, -gy);
    const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * g.r);
    gr.addColorStop(0, rgbCss(hex(g.color), g.a));
    gr.addColorStop(1, rgbCss(hex(g.color), 0));
    // the squashed gradient is filled over the whole sheet: a rect that began at the glow's own top left a hard seam in the sky
    ctx.fillStyle = gr; ctx.fillRect(-W, -H * 6, W * 3, H * 12);
    ctx.restore();
  }
  if (cfg.clouds) paintClouds(ctx, W, H, { y0: H * cfg.clouds.y0, y1: H * cfg.clouds.y1, colors: cfg.clouds.colors, n: cfg.clouds.n || 12, seed: cfg.seed + 3, alpha: cfg.clouds.a || 0.2, thick: [8, 22] });
  if (cfg.milky) paintMilkyWay(ctx, W, H, 5, { alpha: 0.9 });
  const sf = starfield(W, H, cfg.seed + 9, { top: 0.01, bottom: cfg.starBottom ?? 0.55, density: cfg.density ?? 1 });
  drawDots(ctx, sf.A);
  grainOn(ctx, W, H, 3);
}

/** Build a place from a config. */
export function makePlace(cfg) {
  const geo = (W, H, o) => cfg.layers.map((l, i) => ridge(W, H * (o.port ? l.pBase ?? l.base : l.base), H * l.amp, l.freq || 1, cfg.seed + i * 7, { tilt: H * (l.tilt || 0) }));
  return {
    key: cfg.key,
    sky: (ctx, W, H, o) => paintGlowSky(ctx, W, H, cfg, o),
    slow(ctx, W, H, t, o) {
      if (cfg.aurora) drawAurora(ctx, W, H, cfg.aurora(o), o.reduced ? 0 : t, { step: 6 });
      const sf = o[`_s${cfg.key}`] || (o[`_s${cfg.key}`] = starfield(W, H, cfg.seed + 9, { top: 0.01, bottom: cfg.starBottom ?? 0.55, density: cfg.density ?? 1 }));
      drawTwinkle(ctx, [...sf.B, ...sf.C], t, { still: o.reduced });
      if (cfg.mist) drawMist(ctx, W, H, cfg.mist, t, o.reduced);
    },
    land(ctx, W, H, o) {
      const g = geo(W, H, o);
      cfg.layers.forEach((l, i) => {
        paintHill(ctx, W, H, g[i], { top: l.top, bottom: l.bottom, seed: cfg.seed + i, rim: l.rim || cfg.rim, strokes: 70, bottomY: H });
        if (l.pines) pineRow(ctx, g[i], { ...l.pines, seed: cfg.seed + 20 + i, lit: l.pines.lit ?? 0, rim: cfg.rim });
        if (l.birch) { const r = rng(cfg.seed + 40 + i); for (let k = 0; k < l.birch.n; k += 1) { const x = (0.05 + 0.9 * r()) * W; paintBirch(ctx, x, ridgeY(g[i], x) + 8, H * (l.birch.h * (0.7 + 0.5 * r())), { seed: k + 3 }); } }
        if (l.haze) { const m = ctx.createLinearGradient(0, H * l.haze.y0, 0, H * l.haze.y1); m.addColorStop(0, rgbCss(hex(l.haze.c), 0)); m.addColorStop(0.5, rgbCss(hex(l.haze.c), l.haze.a)); m.addColorStop(1, rgbCss(hex(l.haze.c), 0)); ctx.fillStyle = m; ctx.fillRect(0, H * l.haze.y0, W, H * (l.haze.y1 - l.haze.y0)); }
      });
      cfg.extras?.(ctx, W, H, o, g);
      grainOn(ctx, W, H, 4);
    },
    live(ctx, W, H, t, o) { cfg.live?.(ctx, W, H, t, o); },
  };
}

// ---------------------------------------------------------------------------------------------
const ribbons = (colors, o, bases = [0.1, 0.2, 0.28]) => colors.map((c, i) => ({ color: c, base: bases[i] ?? 0.2, amp: 0.05, height: 0.28, phase: i * 2.1 + 0.3, alpha: 0.6 }));

function lakeExtras(ctx, W, H, o, g) {
  const port = o.port;
  const horizon = H * (port ? 0.62 : 0.6);
  // the water: reflections of sky and aurora in a still lake
  const wy = horizon + H * 0.02;
  const wg = ctx.createLinearGradient(0, wy, 0, H);
  wg.addColorStop(0, '#1F5C7A'); wg.addColorStop(0.35, '#14307E'); wg.addColorStop(1, '#0A1240');
  ctx.fillStyle = wg; ctx.fillRect(0, wy, W, H - wy);
  const r = rng(61);
  ctx.save(); ctx.beginPath(); ctx.rect(0, wy, W, H - wy); ctx.clip();
  const auroraCols = ['rgba(95,224,168,', 'rgba(164,123,219,'];
  for (let i = 0; i < 90; i += 1) {
    const x = r() * W; const y = wy + 8 + r() * (H - wy) * 0.8; const l = 16 + r() * 60;
    ctx.fillStyle = `${auroraCols[i % 2]}${0.04 + r() * 0.08})`;
    ctx.fillRect(x, y, l, 2 + r() * 3);
  }
  for (let i = 0; i < 40; i += 1) { ctx.fillStyle = `rgba(255,247,230,${0.2 + r() * 0.35})`; ctx.fillRect(r() * W, wy + 6 + r() * (H - wy) * 0.9, 1.4, 1.4); }
  ctx.restore();
  // a mirrored band of the far hills
  ctx.fillStyle = 'rgba(10,18,70,0.5)';
  ctx.beginPath(); ctx.moveTo(0, wy);
  g[0].forEach(([x, y]) => ctx.lineTo(x, wy + (wy - y) * 0.8));
  ctx.lineTo(W, wy); ctx.fill();
  // jetty and mooring post
  const aud = sceneRect('lens', 'audrey', W, H, port, o.phone); const nell = sceneRect('lens', 'nell', W, H, port, o.phone);
  const jy = aud.y + aud.h - 4;
  ctx.fillStyle = '#2A2058';
  ctx.fillRect(-10, jy, aud.x + aud.w + W * 0.1, H * 0.018);
  ctx.fillStyle = '#1B1450';
  for (let x = aud.x - 30; x < aud.x + aud.w + W * 0.1; x += 44) ctx.fillRect(x, jy + H * 0.018, 8, H * 0.05);
  ctx.fillStyle = 'rgba(255,200,220,0.25)'; ctx.fillRect(-10, jy, aud.x + aud.w + W * 0.1, 2);
  const px = nell.x + nell.w / 2; const py = nell.y + nell.h;
  ctx.fillStyle = '#241A5C';
  ctx.fillRect(px - 9, py, 18, H * (port ? 0.14 : 0.2));
  ctx.beginPath(); ctx.arc(px, py, 11, Math.PI, 0); ctx.fill();
  // a string of pale paper lanterns across the bay
  ctx.strokeStyle = 'rgba(232,200,130,0.5)'; ctx.lineWidth = 1.4;
  const ly = horizon - H * 0.03;
  ctx.beginPath(); for (let i = 0; i <= 14; i += 1) { const x = W * (0.3 + 0.65 * i / 14); const y = ly + Math.sin(i / 14 * Math.PI) * H * 0.03; (i ? ctx.lineTo : ctx.moveTo).call(ctx, x, y); } ctx.stroke();
  for (let i = 0; i < 12; i += 1) { const x = W * (0.3 + 0.65 * (i + 1) / 14); const y = ly + Math.sin((i + 1) / 14 * Math.PI) * H * 0.03; ctx.fillStyle = 'rgba(255,230,190,0.55)'; ctx.beginPath(); ctx.ellipse(x, y + 8, 6, 8, 0, 0, TAU); ctx.fill(); }
}

export const lake = makePlace({
  key: 'lake', seed: 210,
  sky: [[0, '#0A0826'], [0.5, '#14246A'], [0.75, '#1F5C7A'], [1, '#2B6FA8']],
  glow: { x: 0.5, y: 0.5, r: 0.7, color: '#35B7B0', a: 0.18, squash: 0.4 },
  starBottom: 0.58, density: 1.1,
  aurora: (o) => ribbons(['#5FE0A8', '#A47BDB', '#35B7B0'], o),
  rim: 'rgba(160,220,230,0.4)',
  layers: [
    { base: 0.6, pBase: 0.62, amp: 0.035, freq: 0.9, top: '#1C2A70', bottom: '#0E1A52', pines: { n: 30, hMin: 0.03 * 768, hMax: 0.07 * 768, color: '#101C5A' } },
  ],
  extras: lakeExtras,
  mist: [{ y: 0.6, h: 0.06, speed: 0.1, phase: 0, a: 0.12, color: '#9FD1D8' }],
  live(ctx, W, H, t, o) { drawFireflies(ctx, W, H, t, o, { y0: 0.55, y1: 0.8, n: 8, color: '#BFF5E0' }); },
});

function ridgeExtras(ctx, W, H, o, g) {
  const port = o.port;
  // the snowy ridge track and the cabin far off
  const r = rng(77);
  const snow = ctx.createLinearGradient(0, H * 0.68, 0, H);
  snow.addColorStop(0, '#DCEBFF'); snow.addColorStop(0.5, '#9CB6E6'); snow.addColorStop(1, '#6F8CC8');
  const top = ridge(W, H * (port ? 0.72 : 0.74), H * 0.025, 1.2, 99, { tilt: H * 0.02 });
  paintHill(ctx, W, H, top, { top: '#DCEBFF', bottom: '#6F8CC8', seed: 98, rim: 'rgba(255,255,255,0.7)', strokes: 80 });
  ctx.fillStyle = 'rgba(111,140,200,0.4)';
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = H * 0.76 + r() * H * 0.22; ctx.beginPath(); ctx.ellipse(x, y, 20 + r() * 60, 2 + r() * 4, 0, 0, TAU); ctx.fill(); }
  const cx = W * (port ? 0.9 : 0.74); const cy = ridgeY(g[0], cx) + 4;
  ctx.fillStyle = '#0C1630'; ctx.fillRect(cx - 20, cy - 16, 40, 18);
  ctx.beginPath(); ctx.moveTo(cx - 24, cy - 16); ctx.lineTo(cx, cy - 32); ctx.lineTo(cx + 24, cy - 16); ctx.fill();
  ctx.fillStyle = 'rgba(226,238,255,0.9)'; ctx.beginPath(); ctx.moveTo(cx - 24, cy - 16); ctx.lineTo(cx, cy - 32); ctx.lineTo(cx + 24, cy - 16); ctx.lineTo(cx + 18, cy - 18); ctx.lineTo(cx, cy - 28); ctx.lineTo(cx - 18, cy - 18); ctx.fill();
  const aud = sceneRect('thread', 'audrey', W, H, port, o.phone); const nell = sceneRect('thread', 'nell', W, H, port, o.phone);
  // Nell's pine bough
  if (nell) { const bx = nell.x + nell.w / 2; const by = nell.y + nell.h; ctx.strokeStyle = '#0C1630'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + 90, by - 8); ctx.lineTo(bx - 70, by + 6); ctx.stroke(); ctx.strokeStyle = 'rgba(226,238,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx + 90, by - 12); ctx.lineTo(bx - 70, by + 2); ctx.stroke(); }
  pineRow(ctx, top, { n: 12, hMin: H * 0.1, hMax: H * 0.2, color: '#0A1230', rim: 'rgba(188,212,255,0.4)', seed: 31, snow: 1, from: 0, to: 1, lit: -1 });
  void aud;
  grassTufts(ctx, top, { n: 30, h: 8, color: 'rgba(220,235,255,0.5)', seed: 3 });
}
export const ridgePlace = makePlace({
  key: 'ridge', seed: 320,
  sky: [[0, '#080A24'], [0.55, '#12205A'], [1, '#2B4A96']],
  glow: { x: 0.3, y: 0.15, r: 0.6, color: '#7A98E0', a: 0.18, squash: 0.6 },
  milky: true, starBottom: 0.6, density: 1.3,
  rim: 'rgba(188,212,255,0.5)',
  layers: [
    { base: 0.62, pBase: 0.6, amp: 0.04, freq: 0.9, top: '#1E3A80', bottom: '#12205A', pines: { n: 40, hMin: 0.04 * 768, hMax: 0.09 * 768, color: '#0C1A48', snow: 0.8 } },
  ],
  extras: ridgeExtras,
  mist: [{ y: 0.7, h: 0.05, speed: 0.08, phase: 1, a: 0.1, color: '#BCD4FF' }],
  live(ctx, W, H, t, o) {
    const cx = W * (o.port ? 0.9 : 0.74);
    const cy = H * (o.port ? 0.7 : 0.73);
    glow(ctx, cx, cy - 8, 36, '#FFC857', 0.55 + (o.rest ? 0.2 : 0)); ctx.fillStyle = '#FFE08A'; ctx.fillRect(cx - 5, cy - 14, 10, 8);
    if ((o.progress || 0) < 3 && !o.rest) {
      if (!o._flakes) { const r = rng(5); o._flakes = Array.from({ length: 40 }, () => ({ x: r(), y: r(), s: 14 + r() * 10, ph: r() * TAU, r: 1 + r() * 1.6 })); }
      for (const f of o._flakes) { const y = ((f.y + (o.reduced ? 0 : t * f.s / H)) % 1) * H; const x = (f.x + Math.sin(t * 0.5 + f.ph) * 0.02) * W; ctx.fillStyle = 'rgba(235,244,255,0.85)'; ctx.beginPath(); ctx.arc(x, y, f.r, 0, TAU); ctx.fill(); }
    }
  },
});

export const meadow = makePlace({
  key: 'meadow', seed: 430,
  sky: [[0, '#101A3C'], [0.6, '#1F3F66'], [1, '#4F8A9A']],
  glow: { x: 0.25, y: 0.5, px: 0.5, py: 0.5, r: 0.6, color: '#FFE6A8', a: 0.22, squash: 0.6 },
  starBottom: 0.45, density: 0.8,
  rim: 'rgba(232,238,255,0.45)',
  layers: [
    { base: 0.58, pBase: 0.6, amp: 0.03, freq: 0.8, top: '#2B5568', bottom: '#1E3A4A', pines: { n: 16, hMin: 0.04 * 768, hMax: 0.07 * 768, color: '#18303E' }, haze: { y0: 0.5, y1: 0.68, c: '#9FD1D8', a: 0.3 } },
    { base: 0.7, pBase: 0.72, amp: 0.03, freq: 1.1, top: '#1E4050', bottom: '#142A38', birch: { n: 8, h: 0.34 }, haze: { y0: 0.66, y1: 0.8, c: '#9FD1D8', a: 0.24 } },
    { base: 0.88, pBase: 0.9, amp: 0.012, freq: 1.5, top: '#142A38', bottom: '#0C1C28' },
  ],
  mist: [{ y: 0.64, h: 0.12, speed: 0.1, phase: 0, a: 0.2, color: '#9FD1D8' }, { y: 0.78, h: 0.1, speed: 0.07, phase: 2, a: 0.16, color: '#9FD1D8' }],
  extras(ctx, W, H, o, g) {
    const nell = sceneRect('moonOrder', 'nell', W, H, o.port, o.phone);
    if (nell) { const bx = nell.x + nell.w / 2; const by = nell.y + nell.h; ctx.strokeStyle = '#13202C'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + 70, by + 4); ctx.lineTo(bx - 60, by); ctx.stroke(); }
  },
  live(ctx, W, H, t, o) {
    // the big low moon that borrows its light, growing as the puzzles are done
    const prog = o.progress || 0;
    const th = o.rest ? 180 : [0, 90, 180, 180][Math.min(3, prog)];
    const R = H * (o.port ? 0.1 : 0.14);
    if (o.state !== 'puzzle' || o.puzzleId === 'p12' || prog >= 1) drawMoon(ctx, W * (o.port ? 0.5 : 0.22), H * (o.port ? 0.5 : 0.38), R, th, { glowAmt: 0.8 });
    drawFireflies(ctx, W, H, t, o, { y0: 0.7, y1: 0.95, n: 6, color: '#E8EEFF' });
  },
});

function valleyExtras(ctx, W, H, o, g) {
  const port = o.port;
  const b = SCENES.bridge[o.phone ? 'phone' : port ? 'P' : 'L'];
  const l1 = rectOf(b.l1, W, H); const l3 = rectOf(b.l3, W, H);
  const by = H * (port ? 0.7 : 0.7);
  const snow = ridge(W, H * (port ? 0.62 : 0.64), H * 0.02, 1, 55, { tilt: -H * 0.02 });
  paintHill(ctx, W, H, snow, { top: '#F6C3D6', bottom: '#6B4FB5', seed: 51, rim: 'rgba(255,255,255,0.6)', strokes: 60 });
  // the river
  const rg = ctx.createLinearGradient(0, by - 10, 0, by + H * 0.1);
  rg.addColorStop(0, '#2B3F8A'); rg.addColorStop(1, '#1B2860');
  ctx.fillStyle = rg; ctx.fillRect(0, by - 4, W, H * 0.1);
  ctx.fillStyle = 'rgba(246,177,204,0.25)'; for (let i = 0; i < 20; i += 1) ctx.fillRect(((i * 97) % W), by + 6 + (i % 5) * 9, 30 + (i % 4) * 14, 2);
  // the stone bridge, an arc
  const x0 = l1.x - W * 0.05; const x1 = l3.x + l3.w + W * 0.05;
  ctx.fillStyle = '#1B1650';
  ctx.beginPath(); ctx.moveTo(x0, by + H * 0.02); ctx.lineTo(x0, by - 12); ctx.quadraticCurveTo((x0 + x1) / 2, by - H * 0.1, x1, by - 12); ctx.lineTo(x1, by + H * 0.02);
  ctx.quadraticCurveTo((x0 + x1) / 2, by - H * 0.03, x0, by + H * 0.02); ctx.fill();
  ctx.strokeStyle = 'rgba(246,177,204,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, by - 12); ctx.quadraticCurveTo((x0 + x1) / 2, by - H * 0.1, x1, by - 12); ctx.stroke();
  // the farm with its lamp
  const fx = W * (port ? 0.8 : 0.9); const fy = ridgeY(snow, fx) + 6;
  ctx.fillStyle = '#241A5C'; ctx.fillRect(fx - 26, fy - 24, 52, 26);
  ctx.beginPath(); ctx.moveTo(fx - 32, fy - 24); ctx.lineTo(fx, fy - 46); ctx.lineTo(fx + 32, fy - 24); ctx.fill();
  const aud = sceneRect('bridge', 'audrey', W, H, port, o.phone); void aud;
  pineRow(ctx, snow, { n: 8, hMin: H * 0.06, hMax: H * 0.12, color: '#2C2468', rim: 'rgba(246,177,204,0.5)', seed: 18, snow: 0.5, lit: -1, from: 0, to: 0.4 });
  // a bare apple tree by the gate (the sleepy star waits in it)
  paintBirch(ctx, W * 0.07, H * 0.9, H * 0.4, { color: 'rgba(70,40,90,0.95)', seed: 4 });
}
export const valley = makePlace({
  key: 'valley', seed: 540,
  sky: [[0, '#0F1240'], [0.45, '#37267A'], [0.85, '#F4A9C4'], [1, '#FFCDB0']],
  glow: { x: 0.5, y: 0.6, r: 0.8, color: '#FFB8A0', a: 0.45, squash: 0.5 },
  clouds: { y0: 0.2, y1: 0.6, colors: ['#8C6FD0', '#F6B1CC'], n: 14, a: 0.2 },
  starBottom: 0.45, density: 0.9,
  rim: 'rgba(255,205,176,0.55)',
  layers: [
    { base: 0.58, pBase: 0.56, amp: 0.03, freq: 0.9, top: '#6B4FB5', bottom: '#37267A', pines: { n: 20, hMin: 0.04 * 768, hMax: 0.08 * 768, color: '#2C2468', lit: -1 }, haze: { y0: 0.5, y1: 0.66, c: '#FFB8C0', a: 0.3 } },
  ],
  extras: valleyExtras,
  live(ctx, W, H, t, o) {
    const prog = o.progress || 0;
    // a cloud layer slides off with each puzzle done
    const slide = (o.rest ? 3 : prog) * 0.08 * W;
    if (!o._cl) { const r = rng(8); o._cl = Array.from({ length: 6 }, () => ({ x: r() * 1.2, y: 0.08 + r() * 0.25, w: 0.3 + r() * 0.3 })); }
    for (const c of o._cl) { ctx.save(); ctx.globalAlpha = 0.5 * (o.rest ? 0.2 : 1); const x = c.x * W + slide * (0.6 + c.w) + (o.reduced ? 0 : t * 3); const g = ctx.createRadialGradient(x, c.y * H, 0, x, c.y * H, c.w * W * 0.5); g.addColorStop(0, 'rgba(70,50,130,0.5)'); g.addColorStop(1, 'rgba(70,50,130,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(x, c.y * H); ctx.scale(1, 0.25); ctx.translate(-x, -c.y * H); ctx.beginPath(); ctx.arc(x, c.y * H, c.w * W * 0.5, 0, TAU); ctx.fill(); ctx.restore(); ctx.restore(); }
    const fx = W * (o.port ? 0.8 : 0.9); const fy = H * (o.port ? 0.62 : 0.64);
    glow(ctx, fx, fy - 12, 40, '#FFC857', 0.7); ctx.fillStyle = '#FFE08A'; ctx.fillRect(fx - 6, fy - 20, 12, 10);
    if (o.lanternsLit) for (let i = 0; i < 3; i += 1) glow(ctx, W * (0.28 + i * 0.22), H * 0.5, 80, '#FFC857', 0.2);
  },
});

void shade; void noise1; void groundShadow;
