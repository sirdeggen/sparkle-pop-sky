// The other four places: Mirror Lake, Pine Ridge, Moon Meadow and the valley before dawn, and the My Sky and studio skies.
// One builder with a config for each; the extras (jetty, cabin, bridge, windows) are small functions of their own.
import { SCENES, oriOfOpts, rect as rectOf } from '../layout.js';
import { canvas, hex, noise1, rgbCss, rng, TAU, shade } from './util.js';
import { applyGrain, strokeField } from './grain.js';
import { glow } from './glow.js';
import { drawAurora, drawDots, drawMist, drawTwinkle, paintClouds, paintMilkyWay, starfield } from './sky.js';
import { grassTufts, paintBirch, paintHill, paintPine, pineRow, ridge, ridgeY, groundShadow } from './land.js';
import { drawFireflies } from './places.js';
import { drawMoon } from './moonart.js';
import { drawLantern } from './lantern.js';
import { skyDress, STUDIO_SLOTS } from './skydress.js';

const grainOn = (ctx, W, H, seed) => applyGrain(ctx, 0, 0, W, H, { overlay: 0.1, multiply: 0.05, seed });
const sceneRect = (name, key, W, H, port, phone) => { const fr = SCENES[name]?.[oriOfOpts({ port, phone })]?.[key]; return fr ? rectOf(fr, W, H) : null; };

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
      if (cfg.aurora) drawAurora(ctx, W, H, o.ribbons?.length ? o.ribbons : cfg.aurora(o), o.reduced ? 0 : t, { step: 6 });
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
    live(ctx, W, H, t, o) {
      if (o.state === 'vignette' || o.rest) skyDress(ctx, W, H, t, o, { hero: cfg.key !== 'meadow' });
      else if (o.state === 'studio' && cfg.key === 'lake') skyDress(ctx, W, H, t, o, { hero: false, slots: STUDIO_SLOTS });
      cfg.live?.(ctx, W, H, t, o);
    },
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
  // the lake is a mirror: the whole sky, aurora and stars, turned over and laid in the water, rippling more and fading with distance
  {
    const off = canvas(W, H); const oc = off.getContext('2d');
    paintGlowSky(oc, W, H, LAKE_CFG, o);
    drawAurora(oc, W, H, LAKE_CFG.aurora(o), 1.7, { step: 6 });
    const ra = rng(9);
    ctx.save(); ctx.beginPath(); ctx.rect(0, wy, W, H - wy); ctx.clip();
    const strip = 3;
    for (let y = wy; y < H; y += strip) {
      const d = (y - wy) / (H - wy);
      const src = Math.max(0, wy - (y - wy) * 1.5 - 2);
      const dx = Math.sin(y * 0.11 + ra() * 0.6) * (1.5 + d * 7) + (ra() - 0.5) * d * 3;
      ctx.globalAlpha = 0.68 * (1 - d * 0.7);
      ctx.drawImage(off, 0, src * 1, W, strip * 1.5, dx, y, W, strip);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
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
  // a string of paper lanterns across the bay: each one is lit and ribbed, and doubled in the water
  const ly = horizon - H * 0.03;
  const sag = (u) => ly + Math.sin(u * Math.PI) * H * 0.03;
  ctx.strokeStyle = 'rgba(232,200,130,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); for (let i = 0; i <= 14; i += 1) { const u = i / 14; (i ? ctx.lineTo : ctx.moveTo).call(ctx, W * (0.3 + 0.65 * u), sag(u)); } ctx.stroke();
  const tints = ['#FFB86B', '#FF9FB5', '#FFD27A', '#E8A8FF'];
  const lr = Math.max(8, H * 0.017);
  // on a phone the string is a little shorter in count, so no lantern sits on another
  const nL = o.phone ? 6 : o.port ? 9 : 12;
  for (let i = 0; i < nL; i += 1) {
    const u = (i + 1) / (nL + 2); const x = W * (0.3 + 0.65 * u); const y = sag(u) + lr * 1.3;
    // the reflection: the same lantern turned over about the water line, soft and broken
    ctx.save(); ctx.beginPath(); ctx.rect(0, wy, W, H - wy); ctx.clip();
    ctx.translate(0, 2 * wy); ctx.scale(1, -1); ctx.globalAlpha = 0.42;
    drawLantern(ctx, x + Math.sin(i * 2.3) * 2, y, lr, { lit: 1, need: 0, tag: false, ghost: false, sway: 0, tint: tints[i % 4] });
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, wy, W, H - wy); ctx.clip(); ctx.translate(x, wy + (wy - y) + H * 0.05); ctx.scale(0.5, 3.2); glow(ctx, 0, 0, lr * 2.2, tints[i % 4], 0.28); ctx.restore();
    drawLantern(ctx, x, y, lr, { lit: 1, need: 0, tag: false, ghost: false, sway: 0, tint: tints[i % 4], anchorY: sag(u) });
  }
}

const LAKE_CFG = {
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
};
export const lake = makePlace(LAKE_CFG);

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
  },
  live(ctx, W, H, t, o) {
    // the big low moon that borrows its light, growing as the puzzles are done
    const prog = o.progress || 0;
    const story = o.state === 'vignette' || o.rest;
    const th = o.rest ? 180 : o.state === 'vignette' ? 125 : [35, 90, 180, 180][Math.min(3, prog)];
    // on the story pages the moon rises low over the meadow, clear of the children, a warm disc with craters and a halo;
    // during the puzzles it keeps to the right, out of the boards
    const R = H * (story ? (o.phone ? 0.07 : o.port ? 0.085 : 0.115) : (o.phone ? 0.06 : o.port ? 0.075 : 0.1));
    const mx = story ? (o.rest ? 0.14 : 0.52) : (o.phone ? 0.84 : o.port ? 0.86 : 0.9);
    const my = story ? (o.rest ? (o.phone ? 0.36 : 0.3) : (o.phone ? 0.43 : o.port ? 0.38 : 0.37)) : (o.phone ? 0.37 : o.port ? 0.31 : 0.38);
    // in portrait the resting sky is full of her own moons: the big one waits for the landscape page
    if (o.rest && o.port) { /* no hero moon */ } else if ((o.state !== 'puzzle' && !o.rest) || o.puzzleId === 'p12' || story) drawMoon(ctx, W * mx, H * my, R, th, { glowAmt: 0.9, hero: true });
    drawFireflies(ctx, W, H, t, o, { y0: 0.7, y1: 0.95, n: 6, color: '#E8EEFF' });
  },
});

function valleyExtras(ctx, W, H, o, g) {
  const port = o.port; const ph = o.phone;
  const b = SCENES.bridge[ph ? 'phone' : port ? 'P' : 'L'];
  const l1 = rectOf(b.l1, W, H); const l2 = rectOf(b.l2, W, H); const l3 = rectOf(b.l3, W, H);
  const by = H * (ph ? 0.7 : port ? 0.7 : 0.7);
  const r = rng(54);
  // the far bank in the rose light, with a rim along its crest
  const snow = ridge(W, H * (port ? 0.62 : 0.64), H * 0.02, 1, 55, { tilt: -H * 0.02 });
  paintHill(ctx, W, H, snow, { top: '#F6C3D6', bottom: '#8A6AC4', seed: 51, rim: 'rgba(255,236,224,0.8)', strokes: 60 });
  pineRow(ctx, snow, { n: 8, hMin: H * 0.06, hMax: H * 0.12, color: '#2C2468', rim: 'rgba(246,177,204,0.55)', seed: 18, snow: 0.5, lit: -1, from: 0, to: 0.4 });
  // the river: the rose of the sky lies in it, in long soft bands, and the arches of the bridge are doubled in it
  const rg = ctx.createLinearGradient(0, by - 10, 0, by + H * 0.1);
  rg.addColorStop(0, '#D890B8'); rg.addColorStop(0.18, '#7E64B4'); rg.addColorStop(1, '#1B2860');
  ctx.fillStyle = rg; ctx.fillRect(0, by - 4, W, H * 0.1);
  for (let i = 0; i < 36; i += 1) {
    const y = by + 4 + r() * H * 0.085; const x = r() * W; const l = 30 + r() * 120;
    ctx.fillStyle = `rgba(${r() < 0.5 ? '255,205,176' : '200,170,240'},${0.1 + r() * 0.22})`; ctx.fillRect(x, y, l, 1.6 + r() * 2.4);
  }
  // the stone bridge: a humped deck on two arches, a parapet, mortar lines
  const x0 = l1.x - W * 0.05; const x1 = l3.x + l3.w + W * 0.05;
  const ya = by - 12; const cyc = by - H * 0.14 + 12;
  const deckY = (x) => { const t = (x - x0) / (x1 - x0); const u = 1 - t; return u * u * ya + 2 * u * t * cyc + t * t * ya; };
  const foot = by + H * 0.02;
  const body = ctx.createLinearGradient(0, by - H * 0.09, 0, foot);
  body.addColorStop(0, '#5A4C9A'); body.addColorStop(1, '#241A5C');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(x0, foot);
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, deckY(x));
  ctx.lineTo(x1, foot); ctx.closePath(); ctx.fill();
  // the arches show the river through them
  const aw = (x1 - x0) / 2;
  for (let k = 0; k < 2; k += 1) {
    const ax = x0 + aw * (k + 0.5);
    ctx.save(); ctx.beginPath(); ctx.ellipse(ax, foot, aw * 0.36, (foot - deckY(ax)) * 0.66, 0, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = rg; ctx.fillRect(ax - aw, by - H * 0.1, aw * 2, H * 0.2);
    ctx.fillStyle = 'rgba(255,205,176,0.25)'; ctx.fillRect(ax - aw * 0.3, by - 6, aw * 0.6, 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,214,196,0.5)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(ax, foot, aw * 0.36, (foot - deckY(ax)) * 0.66, 0, Math.PI, 0); ctx.stroke();
    // the doubled arch, wavering in the water
    ctx.strokeStyle = 'rgba(60,40,110,0.5)'; ctx.lineWidth = 3;
    for (let q = 0; q < 6; q += 1) { ctx.beginPath(); ctx.ellipse(ax + Math.sin(q) * 3, foot + 4 + q * 5, aw * 0.36 * (1 - q * 0.03), (foot - deckY(ax)) * 0.3, 0, 0, Math.PI); ctx.globalAlpha = 0.55 - q * 0.08; ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = 'rgba(20,12,60,0.35)'; ctx.lineWidth = 1.2;
  for (let q = 1; q < 5; q += 1) { ctx.beginPath(); for (let x = x0; x <= x1; x += 8) (x === x0 ? ctx.moveTo : ctx.lineTo).call(ctx, x, deckY(x) + q * H * 0.0105); ctx.stroke(); }
  for (let q = 0; q < 60; q += 1) { const x = x0 + r() * (x1 - x0); const y = deckY(x) + H * 0.01 + r() * H * 0.04; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + H * 0.0105); ctx.stroke(); }
  // the parapet and its snow cap, lit on the crest
  ctx.strokeStyle = '#3A2D78'; ctx.lineWidth = H * 0.012; ctx.beginPath(); for (let x = x0; x <= x1; x += 8) (x === x0 ? ctx.moveTo : ctx.lineTo).call(ctx, x, deckY(x) - H * 0.006); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,232,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = x0; x <= x1; x += 8) (x === x0 ? ctx.moveTo : ctx.lineTo).call(ctx, x, deckY(x) - H * 0.013); ctx.stroke();
  // three lamp posts on the deck: dark until their lantern is lit, one by one as the three puzzles are solved
  const lit = o.rest || o.lanternsLit ? 3 : o.state === 'puzzle' ? Math.min(3, (o.progress || 0) + (o.solved ? 1 : 0)) : 0;
  [l1, l2, l3].forEach((L, i) => {
    const x = L.x + L.w / 2; const y = deckY(x) - H * 0.006; const h = H * 0.07;
    ctx.fillStyle = '#1B1450'; ctx.fillRect(x - 3, y - h, 6, h);
    ctx.fillStyle = '#C9A24A'; ctx.fillRect(x - 8, y - h - 2, 16, 4);
    const on = i < lit;
    if (on) glow(ctx, x, y - h - 14, H * 0.07, '#FFC857', 0.8);
    ctx.fillStyle = on ? '#FFE9A0' : '#6A5A78'; ctx.beginPath(); ctx.roundRect(x - 7, y - h - 24, 14, 20, 4); ctx.fill();
    ctx.strokeStyle = '#C9A24A'; ctx.lineWidth = 2; ctx.stroke();
  });
  // the near bank: drifts of snow in three bands, a trodden path to the bridge with footprints, frosted reeds
  const bank = ridge(W, H * (ph ? 0.8 : 0.77), H * 0.012, 1.3, 71, { tilt: H * 0.015 });
  paintHill(ctx, W, H, bank, { top: '#E8B8D2', bottom: '#7E5FBF', seed: 72, rim: 'rgba(255,236,224,0.75)', strokes: 70 });
  const drift = ridge(W, H * (ph ? 0.9 : 0.89), H * 0.01, 1.6, 73, { tilt: -H * 0.012 });
  paintHill(ctx, W, H, drift, { top: '#D8A8CC', bottom: '#6F4FB0', seed: 74, rim: 'rgba(255,230,220,0.6)', strokes: 50 });
  ctx.save(); ctx.fillStyle = 'rgba(120,90,180,0.28)';
  ctx.beginPath(); ctx.moveTo(x0 - W * 0.02, ridgeY(bank, x0));
  ctx.bezierCurveTo(W * 0.2, H * 0.84, W * 0.12, H * 0.95, W * 0.34, H * 1.02); ctx.lineTo(W * 0.5, H * 1.02);
  ctx.bezierCurveTo(W * 0.3, H * 0.92, W * 0.32, H * 0.82, x0 + W * 0.05, ridgeY(bank, x0 + 30)); ctx.fill(); ctx.restore();
  ctx.fillStyle = 'rgba(70,40,120,0.4)';
  for (let q = 0; q < 14; q += 1) { const t = q / 14; const fx = W * (0.3 - t * 0.2) + (q % 2 ? 9 : -9); const fy = H * (0.98 - t * 0.12); ctx.beginPath(); ctx.ellipse(fx, fy, 6 + (1 - t) * 6, 3 + (1 - t) * 2.5, -0.4, 0, TAU); ctx.fill(); }
  grassTufts(ctx, bank, { n: 46, h: H * 0.035, color: 'rgba(236,224,255,0.7)', seed: 8 });
  grassTufts(ctx, drift, { n: 34, h: H * 0.05, color: 'rgba(210,190,245,0.55)', seed: 9 });
  for (let q = 0; q < 90; q += 1) { ctx.fillStyle = `rgba(255,246,236,${0.2 + r() * 0.5})`; ctx.fillRect(r() * W, H * (0.76 + r() * 0.24), 1.4, 1.4); }
  // the farm with its lamp
  const fx = W * (port ? 0.8 : 0.9); const fy = ridgeY(snow, fx) + 6;
  ctx.fillStyle = '#241A5C'; ctx.fillRect(fx - 26, fy - 24, 52, 26);
  ctx.beginPath(); ctx.moveTo(fx - 32, fy - 24); ctx.lineTo(fx, fy - 46); ctx.lineTo(fx + 32, fy - 24); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,196,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx - 32, fy - 24); ctx.lineTo(fx, fy - 46); ctx.lineTo(fx + 32, fy - 24); ctx.stroke();
  // a bare apple tree at the very edge of the picture, out of the way of the figures
  paintBirch(ctx, -W * 0.012, H * 0.99, H * 0.5, { color: 'rgba(70,40,90,0.95)', seed: 4 });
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
    // the resting scene is the dawn itself: the rose and gold of the horizon rise behind the bridge
    if (o.rest) { ctx.save(); ctx.translate(W * 0.5, H * 0.64); ctx.scale(1, 0.42); glow(ctx, 0, 0, W * 0.62, '#FFB08A', 0.55); glow(ctx, 0, 0, W * 0.3, '#FFE2B0', 0.5); ctx.restore(); }
    const fx = W * (o.port ? 0.8 : 0.9); const fy = H * (o.port ? 0.62 : 0.64);
    glow(ctx, fx, fy - 12, 40, '#FFC857', 0.7); ctx.fillStyle = '#FFE08A'; ctx.fillRect(fx - 6, fy - 20, 12, 10);
    if (o.lanternsLit) for (let i = 0; i < 3; i += 1) glow(ctx, W * (0.28 + i * 0.22), H * 0.5, 80, '#FFC857', 0.2);
  },
});

void shade; void noise1; void groundShadow;
