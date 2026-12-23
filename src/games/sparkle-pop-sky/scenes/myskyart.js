// The painted parts of My Sky: the lantern hill with its road and lamps, her coloured lanterns over the lake, the stone bridge
// with its three lamps, and the small gifts she gave. The hill is painted once into a cache; glow and sway are drawn live.
import { canvas, rng, TAU } from '../art/util.js';
import { paintHill, paintPine, ridgeY } from '../art/land.js';
import { lampPost } from '../art/places.js';
import { glow } from '../art/glow.js';
import { drawLantern } from '../art/lantern.js';

const bump = (x, c, w) => { const u = Math.abs(x - c) / w; return u >= 1 ? 0 : (1 - u * u) ** 1.1; };
const bez = (p0, p1, p2, p3, t) => { const m = 1 - t; return [m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]; };

/** Where the crest, the road and the five lamps of the hill are, for a hill rectangle r. */
export function hillGeom(r, W) {
  const base = r.y + r.h; const cx = r.x + r.w * 0.5;
  const crest = (h, c, w, seed) => { const pts = []; for (let x = -8; x <= W + 8; x += 8) pts.push([x, base - h * bump(x, c, w) * (1 + 0.035 * Math.sin(x * 0.045 + seed))]); return pts; };
  const far = crest(r.h * 0.74, cx - r.w * 0.04, r.w * 0.78, 1);
  const near = crest(r.h * 0.5, cx + r.w * 0.18, r.w * 0.62, 4);
  const p0 = [cx - r.w * 0.34, base - 2]; const p3 = [cx + r.w * 0.04, ridgeY(far, cx + r.w * 0.04) + r.h * 0.04];
  const p1 = [cx + r.w * 0.45, base - r.h * 0.12]; const p2 = [cx - r.w * 0.34, base - r.h * 0.4];
  const road = []; for (let i = 0; i <= 28; i += 1) road.push(bez(p0, p1, p2, p3, i / 28));
  const lamps = [0.25, 0.42, 0.58, 0.74, 0.9].map((t) => { const [x, y] = bez(p0, p1, p2, p3, t); const k = 1 - t * 0.55; return { x: x + 12 * k, y, h: r.h * 0.2 * k }; });
  return { base, cx, far, near, road, lamps };
}

export function paintHillLand(ctx, r, W, H) {
  const g = hillGeom(r, W);
  paintHill(ctx, W, H, g.far, { top: '#3A2C86', bottom: '#1C1458', seed: 71, rim: 'rgba(255,190,215,0.55)', rimW: 2, strokes: 40, bottomY: g.base });
  const rd = rng(5);
  for (let i = 0; i < 9; i += 1) { const x = r.x + r.w * (0.12 + rd() * 0.7); const y = ridgeY(g.far, x); if (y < g.base - 6) paintPine(ctx, x, y + 6, r.h * (0.12 + rd() * 0.1), { color: '#1A1250', rim: 'rgba(255,170,200,0.4)', lit: -1, seed: 30 + i }); }
  paintHill(ctx, W, H, g.near, { top: '#241A66', bottom: '#120C3A', seed: 73, rim: 'rgba(255,170,200,0.5)', rimW: 2, strokes: 40, bottomY: g.base });
  for (let i = 0; i < 7; i += 1) { const x = r.x + r.w * (0.35 + rd() * 0.6); const y = ridgeY(g.near, x); if (y < g.base - 6) paintPine(ctx, x, y + 6, r.h * (0.1 + rd() * 0.14), { color: '#0E0A32', rim: 'rgba(255,170,200,0.45)', lit: -1, seed: 50 + i }); }
  // the road up the hill: one soft ribbon, narrowing and paler as it climbs
  {
    const left = []; const right = [];
    g.road.forEach((q, i) => {
      const k = i / (g.road.length - 1); const n = g.road[Math.min(g.road.length - 1, i + 1)]; const m = g.road[Math.max(0, i - 1)];
      const dx = n[0] - m[0]; const dy = n[1] - m[1]; const l = Math.hypot(dx, dy) || 1; const w = Math.max(1.5, r.w * 0.05 * (1 - k * 0.85));
      left.push([q[0] - (dy / l) * w, q[1] + (dx / l) * w * 0.55]); right.push([q[0] + (dy / l) * w, q[1] - (dx / l) * w * 0.55]);
    });
    const rg = ctx.createLinearGradient(0, g.base, 0, r.y); rg.addColorStop(0, 'rgba(255,198,208,0.7)'); rg.addColorStop(1, 'rgba(255,218,214,0.35)');
    ctx.fillStyle = rg; ctx.beginPath(); left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = right.length - 1; i >= 0; i -= 1) ctx.lineTo(right[i][0], right[i][1]); ctx.closePath(); ctx.fill();
  }
  for (const p of g.lamps) lampPost(ctx, p.x, p.y, p.h);
  // the foot of the hill in the water: a dark shore
  ctx.fillStyle = 'rgba(8,6,36,0.55)'; ctx.beginPath(); ctx.ellipse(g.cx, g.base + 3, r.w * 0.58, r.h * 0.035, 0, 0, TAU); ctx.fill();
  return g;
}

/** The cached hill for a size; `r` is the hill rectangle. */
export function hillCache(S, r) {
  const key = `${S.W}x${S.H}x${S.dpr}`;
  if (hillCache.key === key && hillCache.c) return hillCache;
  const c = canvas(S.W * S.dpr, S.H * S.dpr); const x = c.getContext('2d'); x.scale(S.dpr, S.dpr);
  hillCache.g = paintHillLand(x, r, S.W, S.H); hillCache.c = c; hillCache.key = key;
  return hillCache;
}

/** Lit lamp windows and their glow, live. */
export function drawHillLamps(ctx, g, lit, t, reduced) {
  g.lamps.forEach((p, i) => {
    if (i >= lit) return;
    const bw = p.h * 0.22; const cy = p.y - p.h + bw * 0.45; const fl = reduced ? 1 : 1 + 0.04 * Math.sin(t * 3 + i * 2);
    ctx.fillStyle = '#FFD98A'; ctx.fillRect(p.x - bw * 0.46, cy - bw * 0.36, bw * 0.92, bw * 0.78);
    glow(ctx, p.x, cy, p.h * 1.2 * fl, '#FFC857', 0.4); glow(ctx, p.x, cy, p.h * 0.3, '#FFF2C4', 0.7);
    glow(ctx, p.x, p.y - 2, p.h * 0.7, '#FFB86B', 0.18);
  });
}

/** Her lanterns of colour hung from a string over the lake, with their reflections. */
export function drawLakeLanterns(ctx, r, t, cols, reduced, reflect = true) {
  const y0 = r.y + r.h * 0.04; const wy = r.y + r.h * 0.6; const x0 = r.x + r.w * 0.04; const x1 = r.x + r.w * 0.96;
  const sag = r.h * 0.12;
  const at = (u) => ({ x: x0 + (x1 - x0) * u, y: y0 + Math.sin(u * Math.PI) * sag });
  ctx.strokeStyle = 'rgba(232,200,130,0.65)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 20; i += 1) { const p = at(i / 20); (i ? ctx.lineTo : ctx.moveTo).call(ctx, p.x, p.y); } ctx.stroke();
  for (const px of [x0, x1]) { ctx.fillStyle = '#1B1450'; ctx.fillRect(px - 3, y0 - 6, 6, wy - y0 + r.h * 0.12); }
  const rad = Math.min(r.h * 0.13, r.w / (cols.length * 2.6));
  const out = [];
  cols.forEach((c, i) => {
    const u = (i + 1) / (cols.length + 1); const p = at(u); const y = p.y + rad * 1.4;
    if (reflect) { ctx.save(); ctx.beginPath(); ctx.rect(r.x - 20, wy, r.w + 40, r.h); ctx.clip(); ctx.translate(0, 2 * wy); ctx.scale(1, -1); ctx.globalAlpha = 0.34;
    drawLantern(ctx, p.x, y, rad, { lit: 1, need: 0, tag: false, ghost: false, sway: 0, tint: c });
    ctx.restore(); }
    drawLantern(ctx, p.x, y, rad, { lit: 1, need: 0, tag: false, ghost: false, anchorY: p.y, tint: c, t, sway: reduced ? 0 : 1 });
    out.push({ x: p.x - rad, y: y - rad * 1.2, w: rad * 2, h: rad * 2.6 });
  });
  return out;
}

/** The stone bridge with its three lamps, as in the valley, lit. */
export function drawStoneBridge(ctx, r, t) {
  const by = r.y + r.h * 0.62;
  const top = (x) => { const u = (x - r.x) / r.w; return by + r.h * 0.2 - Math.sin(u * Math.PI) * r.h * 0.27; };
  // river light, doubled arches, then the deck in two tones with a rim
  ctx.save(); ctx.translate(r.x + r.w * 0.5, by + r.h * 0.34); ctx.scale(1, 0.32); glow(ctx, 0, 0, r.w * 0.62, '#F29AC0', 0.5); ctx.restore();
  ctx.beginPath(); ctx.moveTo(r.x, by + r.h * 0.38);
  for (let i = 0; i <= 24; i += 1) { const x = r.x + (r.w * i) / 24; ctx.lineTo(x, top(x)); }
  ctx.lineTo(r.x + r.w, by + r.h * 0.38); ctx.closePath();
  const dg = ctx.createLinearGradient(0, by - r.h * 0.1, 0, by + r.h * 0.38); dg.addColorStop(0, '#5B4BB0'); dg.addColorStop(1, '#2C2368');
  ctx.fillStyle = dg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,220,0.75)'; ctx.lineWidth = 2.4; ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) { const x = r.x + (r.w * i) / 24; (i ? ctx.lineTo : ctx.moveTo).call(ctx, x, top(x)); } ctx.stroke();
  // courses of stone
  ctx.strokeStyle = 'rgba(20,14,70,0.35)'; ctx.lineWidth = 1.2;
  for (let k = 1; k < 4; k += 1) { ctx.beginPath(); for (let i = 0; i <= 24; i += 1) { const x = r.x + (r.w * i) / 24; (i ? ctx.lineTo : ctx.moveTo).call(ctx, x, top(x) + k * r.h * 0.05); } ctx.stroke(); }
  for (const c of [0.3, 0.72]) {
    const cx = r.x + r.w * c; const rx = r.w * 0.13;
    const ag = ctx.createLinearGradient(0, by + r.h * 0.2, 0, by + r.h * 0.4); ag.addColorStop(0, 'rgba(250,170,200,0.7)'); ag.addColorStop(1, 'rgba(110,100,200,0.5)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(cx, by + r.h * 0.38, rx, r.h * 0.2, 0, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,220,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  }
  const rad = r.h * 0.12;
  for (let i = 0; i < 3; i += 1) {
    const x = r.x + r.w * (0.16 + i * 0.34); const y = top(x);
    ctx.strokeStyle = '#3A2C80'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y - rad * 1.9); ctx.stroke();
    drawLantern(ctx, x, y - rad * 2.6, rad, { lit: 1, t, need: 0, tag: false, ghost: false, sway: 0.5, tint: '#FFC268' });
    glow(ctx, x, y + r.h * 0.34, rad * 1.5, '#FFC857', 0.22);
  }
}

/** A small gift she gave, as the thing itself: a lit cottage window, a boat lamp, a sledge lamp, a bike lamp. */
export function drawGift(ctx, chapter, x, y, u, t) {
  ctx.save(); ctx.translate(x, y);
  if (chapter === 1) {
    ctx.fillStyle = '#0E0A32'; ctx.beginPath(); ctx.moveTo(-u, 0); ctx.lineTo(-u, -u * 0.8); ctx.lineTo(0, -u * 1.6); ctx.lineTo(u, -u * 0.8); ctx.lineTo(u, 0); ctx.closePath(); ctx.fill();
    glow(ctx, 0, -u * 0.55, u * 2.6, '#FFC857', 0.7); ctx.fillStyle = '#FFE08A'; ctx.fillRect(-u * 0.28, -u * 0.8, u * 0.56, u * 0.56);
  } else if (chapter === 2) {
    ctx.fillStyle = '#0E0A32'; ctx.beginPath(); ctx.moveTo(-u * 1.5, -u * 0.3); ctx.quadraticCurveTo(0, u * 0.7, u * 1.5, -u * 0.3); ctx.lineTo(u * 1.2, -u * 0.45); ctx.lineTo(-u * 1.2, -u * 0.45); ctx.closePath(); ctx.fill();
    glow(ctx, 0, -u * 0.9, u * 2.8, '#FFC857', 0.7); drawLantern(ctx, 0, -u * 0.9, u * 0.5, { lit: 1, t, need: 0, tag: false, ghost: false, sway: 0.6, tint: '#FFB86B' });
  } else if (chapter === 3) {
    ctx.strokeStyle = '#0E0A32'; ctx.lineWidth = Math.max(2, u * 0.16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -u * 1.4); ctx.stroke();
    glow(ctx, 0, -u * 1.5, u * 2.8, '#FFC857', 0.7); ctx.fillStyle = '#FFE08A'; ctx.fillRect(-u * 0.3, -u * 1.8, u * 0.6, u * 0.6);
  } else {
    glow(ctx, 0, -u * 0.5, u * 3.2, '#FFE9A0', 0.6); ctx.fillStyle = '#FFF1B8'; ctx.beginPath(); ctx.ellipse(0, -u * 0.5, u * 0.5, u * 0.38, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, 0, u * 4, 0); g.addColorStop(0, 'rgba(255,233,160,0.5)'); g.addColorStop(1, 'rgba(255,233,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(u * 0.5, -u * 0.8); ctx.lineTo(u * 4, -u * 1.5); ctx.lineTo(u * 4, u * 0.4); ctx.lineTo(u * 0.5, -u * 0.2); ctx.fill();
  }
  ctx.restore();
}
