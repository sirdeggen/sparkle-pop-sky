// The five places of the story at their own hour, and the title and My Sky skies.
// Each place has sky() and land() (painted once per size), slow() (twinkle, aurora, mist at a few frames
// a second) and live() (extras drawn every frame: lit lamps, fireflies, front mist).
import { alpha, clamp, hex, lerp, mix, noise1, rng, rgbCss, shade, TAU } from './util.js';
import { applyGrain, strokeField } from './grain.js';
import { glow, flare } from './glow.js';
import { drawAurora, drawMist, drawDots, drawTwinkle, paintClouds, paintMilkyWay, starfield } from './sky.js';
import { SCENES } from '../layout.js';
import { bezierPts, grassTufts, groundShadow, paintBirch, paintHill, paintPine, paintRibbon, pineRow, ridge, ridgeY } from './land.js';

const grainOn = (ctx, W, H, seed) => applyGrain(ctx, 0, 0, W, H, { overlay: 0.1, multiply: 0.05, seed });

// ---------------------------------------------------------------------------------------------
// Chapter 1: Lantern Hill at dusk
// ---------------------------------------------------------------------------------------------
export function hillGeometry(W, H, port, phone = false) {
  const far = ridge(W, H * (port ? 0.585 : 0.62), H * 0.028, 0.8, 11, { tilt: H * 0.02 });
  const mid = ridge(W, H * (port ? 0.635 : 0.675), H * 0.045, 1.1, 23, { tilt: -H * 0.035 });
  const near = ridge(W, H * (port ? 0.7 : 0.745), H * 0.05, 1.2, 37, { tilt: H * 0.03 });
  const fore = ridge(W, H * (port ? 0.915 : 0.925), H * 0.014, 1.8, 41);
  // the path: along the foot of the screen to the right, then back up the hill
  const leg1 = port
    ? bezierPts([W * 0.12, H * 1.04], [W * 0.4, H * 0.99], [W * 0.62, H * 0.98], [W * 0.84, H * 0.9], 24, W * 0.3, W * 0.17)
    : bezierPts([W * 0.1, H * 1.04], [W * 0.4, H * 0.99], [W * 0.78, H * 1.0], [W * 0.9, H * 0.9], 24, W * 0.22, W * 0.12);
  const leg2 = port
    ? bezierPts([W * 0.84, H * 0.9], [W * 0.98, H * 0.84], [W * 0.3, H * 0.8], [W * 0.46, H * 0.665], 30, W * 0.17, W * 0.012)
    : bezierPts([W * 0.9, H * 0.9], [W * 1.02, H * 0.8], [W * 0.62, H * 0.79], [W * 0.54, H * 0.655], 30, W * 0.12, W * 0.01);
  const path = [...leg1, ...leg2.slice(1)];
  const posts = [0.4, 0.52, 0.64, 0.77, 0.9].map((t) => {
    const i = Math.round(t * (leg2.length - 1));
    const p = leg2[i];
    const k = 1 - t * 0.66;
    return { x: p[0] + p[2] * 0.62, y: p[1] + 2, h: H * (port ? 0.21 : 0.27) * k ** 2.0, k };
  });
  const nell = SCENES.bond[phone ? 'phone' : port ? 'P' : 'L'].nell;
  const perch = { x: ((nell[0] + nell[2]) / 2) * W, y: nell[3] * H };
  return { far, mid, near, fore, path, posts, perch };
}

function lampPost(ctx, x, y, h, { lit = false, color = '#2A1F58' } = {}) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2.2, h * 0.06);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
  const bw = h * 0.22;
  ctx.fillRect(x - bw * 0.62, y - h - bw * 0.1, bw * 1.24, bw * 0.2);
  ctx.beginPath();
  ctx.moveTo(x - bw * 0.82, y - h - bw * 0.1);
  ctx.lineTo(x, y - h - bw * 0.78);
  ctx.lineTo(x + bw * 0.82, y - h - bw * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#FFD98A' : '#4A3C80';
  ctx.fillRect(x - bw * 0.46, y - h + bw * 0.08, bw * 0.92, bw * 0.78);
  ctx.fillStyle = color;
  ctx.fillRect(x - bw * 0.62, y - h + bw * 0.82, bw * 1.24, bw * 0.16);
  ctx.restore();
}

function cottage(ctx, x, y, w, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w / 2, y - w * 0.5);
  ctx.lineTo(x, y - w * 0.95);
  ctx.lineTo(x + w / 2, y - w * 0.5);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFC857';
  ctx.fillRect(x - w * 0.12, y - w * 0.42, w * 0.24, w * 0.24);
}

export const hill = {
  key: 'hill',
  sky(ctx, W, H, o) {
    const stops = [[0, '#1B1650'], [0.26, '#3F2C8E'], [0.46, '#A94FA0'], [0.62, '#F0788F'], [0.78, '#FFB490'], [1, '#FFD2A0']];
    strokeField(ctx, { x: 0, y: 0, w: W, h: H * 0.82 }, stops, { seed: 5 });
    ctx.fillStyle = '#FFC49A';
    ctx.fillRect(0, H * 0.8, W, H * 0.22);
    const gx = o.port ? W * 0.55 : W * 0.68;
    const gy = H * (o.port ? 0.56 : 0.585);
    ctx.globalCompositeOperation = 'screen';
    for (const [r, c, a] of [[0.75, '#FF7FA8', 0.45], [0.42, '#FFB090', 0.6], [0.2, '#FFE3B8', 0.8]]) {
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * r);
      g.addColorStop(0, rgbCss(hex(c), a));
      g.addColorStop(1, rgbCss(hex(c), 0));
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(1, o.port ? 0.8 : 0.5);
      ctx.translate(-gx, -gy);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H * 2);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    // long soft rays from the afterglow
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let k = 0; k < 9; k += 1) {
      const a = -Math.PI / 2 + (k - 4) * 0.19 + 0.05;
      const g2 = ctx.createLinearGradient(gx, gy, gx + Math.cos(a) * H * 0.9, gy + Math.sin(a) * H * 0.9);
      g2.addColorStop(0, 'rgba(255,200,170,0.075)');
      g2.addColorStop(1, 'rgba(255,200,170,0)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(a - 0.05 - 0.03 * Math.sin(k * 2.3)) * H * 0.9, gy + Math.sin(a - 0.05 - 0.03 * Math.sin(k * 2.3)) * H * 0.9);
      ctx.lineTo(gx + Math.cos(a + 0.05 + 0.03 * Math.cos(k * 1.7)) * H * 0.9, gy + Math.sin(a + 0.05 + 0.03 * Math.cos(k * 1.7)) * H * 0.9);
      ctx.fill();
    }
    ctx.restore();
    paintClouds(ctx, W, H, { y0: H * 0.3, y1: H * 0.6, colors: ['#FF9DB8', '#FFC9A0', '#B89AE8', '#E889B8'], n: 20, seed: 7, alpha: 0.32, thick: [8, 22] });
    paintClouds(ctx, W, H, { y0: H * 0.1, y1: H * 0.3, colors: ['#8C6FD0', '#A47BDB'], n: 8, seed: 8, alpha: 0.16, thick: [10, 26], len: [0.25, 0.6] });
    const sf = starfield(W, H, 101, { top: 0.02, bottom: o.port ? 0.5 : 0.5 });
    drawDots(ctx, sf.A);
    grainOn(ctx, W, H, 3);
  },
  slow(ctx, W, H, t, o) {
    const sf = o._stars || (o._stars = starfield(W, H, 101, { top: 0.02, bottom: 0.5 }));
    drawTwinkle(ctx, [...sf.B, ...sf.C], t, { still: o.reduced });
  },
  land(ctx, W, H, o) {
    const g = hillGeometry(W, H, o.port, o.phone);
    const haze = (y0, y1, color, a) => {
      const m = ctx.createLinearGradient(0, y0, 0, y1);
      m.addColorStop(0, rgbCss(hex(color), 0));
      m.addColorStop(0.55, rgbCss(hex(color), a));
      m.addColorStop(1, rgbCss(hex(color), 0));
      ctx.fillStyle = m;
      ctx.fillRect(0, y0, W, y1 - y0);
    };
    paintHill(ctx, W, H, g.far, { top: '#7A4B9E', bottom: '#3A2A7A', seed: 31, rim: 'rgba(255,200,190,0.5)', strokes: 50 });
    pineRow(ctx, g.far, { n: 30, hMin: H * 0.03, hMax: H * 0.065, color: '#43307F', rim: 'rgba(255,190,200,0.3)', seed: 5, lit: -1 });
    haze(H * 0.54, H * 0.7, '#FF9DA8', 0.32);
    paintHill(ctx, W, H, g.mid, { top: '#4A327F', bottom: '#201654', seed: 32, rim: 'rgba(255,180,190,0.42)', strokes: 60 });
    pineRow(ctx, g.mid, { n: 40, hMin: H * 0.05, hMax: H * 0.12, color: '#251A60', rim: 'rgba(255,175,205,0.36)', seed: 6, lit: -1 });
    cottage(ctx, W * (o.port ? 0.2 : 0.3), ridgeY(g.mid, W * (o.port ? 0.2 : 0.3)) + 3, H * 0.035, '#1B1250');
    cottage(ctx, W * (o.port ? 0.3 : 0.37), ridgeY(g.mid, W * (o.port ? 0.3 : 0.37)) + 3, H * 0.026, '#1B1250');
    haze(H * 0.62, H * 0.78, '#E87FA8', 0.22);
    paintHill(ctx, W, H, g.near, { top: '#35246E', bottom: '#150F40', seed: 33, rim: 'rgba(255,175,195,0.4)', strokes: 70 });
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lit = ctx.createRadialGradient(W * 0.78, H * 0.78, 0, W * 0.78, H * 0.78, W * 0.5);
    lit.addColorStop(0, 'rgba(255,150,150,0.22)');
    lit.addColorStop(1, 'rgba(255,150,150,0)');
    ctx.fillStyle = lit;
    ctx.beginPath();
    g.near.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();
    ctx.restore();
    pineRow(ctx, g.near, { n: 22, hMin: H * 0.08, hMax: H * 0.16, color: '#120C38', rim: 'rgba(255,170,200,0.36)', seed: 7, lit: -1, from: 0.0, to: o.port ? 0.5 : 0.6 });
    paintHill(ctx, W, H, g.fore, { top: '#1B1452', bottom: '#0A0724', seed: 34, rim: 'rgba(255,170,190,0.36)', rimW: 2, strokes: 40 });
    // the path winds over the hill, lit by the afterglow
    paintRibbon(ctx, g.path, { color: 'rgba(120,76,128,0.95)', edge: 'rgba(255,196,190,0.35)' });
    paintRibbon(ctx, g.path.map(([x, y, w]) => [x, y, w * 0.55]), { color: 'rgba(214,142,150,0.55)' });
    paintRibbon(ctx, g.path.map(([x, y, w]) => [x, y, w * 0.22]), { color: 'rgba(255,214,176,0.32)' });
    const rr = rng(21);
    ctx.fillStyle = 'rgba(255,205,180,0.35)';
    for (let i = 0; i < 70; i += 1) {
      const k = g.path[Math.floor(rr() * g.path.length)];
      ctx.beginPath();
      ctx.ellipse(k[0] + (rr() - 0.5) * k[2] * 0.8, k[1] + (rr() - 0.5) * k[2] * 0.1, 0.5 + k[2] * 0.02, 0.4 + k[2] * 0.01, 0, 0, TAU);
      ctx.fill();
    }
    for (const p of g.posts) lampPost(ctx, p.x, p.y, p.h);
    // the perch: a fence post for Nell, with the fence running away beside it
    {
      const { x, y } = g.perch;
      const gy = y + H * (o.port ? 0.1 : 0.13);
      const pw = Math.max(8, H * 0.014);
      ctx.fillStyle = '#1A1248';
      ctx.strokeStyle = '#1A1248';
      const posts = o.port ? [[-0.2, 0.09], [-0.1, 0.05]] : [[-0.2, 0.1], [-0.1, 0.06], [0.09, 0.05]];
      ctx.lineWidth = pw * 0.5;
      for (const k of [0.25, 0.62]) {
        ctx.beginPath();
        ctx.moveTo(x - W * 0.2, y + (gy - y) * k + H * 0.07);
        ctx.lineTo(x, y + (gy - y) * k + H * 0.012);
        if (!o.port) ctx.lineTo(x + W * 0.09, y + (gy - y) * k + H * 0.04);
        ctx.stroke();
      }
      for (const [dx, drop] of posts) {
        const top = y + H * drop;
        ctx.fillRect(x + W * dx - pw * 0.4, top, pw * 0.8, gy + H * drop * 0.6 - top);
      }
      ctx.fillRect(x - pw / 2, y, pw, gy - y);
      ctx.beginPath();
      ctx.moveTo(x - pw * 0.75, y + 1);
      ctx.lineTo(x, y - pw * 0.9);
      ctx.lineTo(x + pw * 0.75, y + 1);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,190,0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x + pw / 2, y);
      ctx.lineTo(x + pw / 2, gy);
      ctx.stroke();
    }
    grassTufts(ctx, g.fore, { n: 110, h: H * 0.04, color: 'rgba(26,60,70,0.9)', seed: 4 });
    grassTufts(ctx, g.fore, { n: 50, h: H * 0.03, color: 'rgba(120,190,170,0.28)', seed: 14 });
    // tall framing pines, dark against the glow
    const big = (x, base, h, s) => paintPine(ctx, x, base, h, { color: '#090622', rim: 'rgba(255,160,190,0.4)', lit: -1, seed: s, tiers: 7 });
    if (o.port) {
      big(W * 1.0, H * 0.95, H * 0.66, 73);
      big(W * 0.07, H * 0.96, H * 0.4, 71);
    } else {
      big(W * 0.99, H * 0.95, H * 0.84, 73);
      big(W * 0.925, H * 0.96, H * 0.5, 74);
      big(W * 0.03, H * 0.95, H * 0.58, 71);
    }
    // the pine branch the lanterns hang from, a bough with needles in fans
    const br = branch(W, H, o.port);
    if (o.state === 'puzzle' || o.state === 'vignette') {
    ctx.save();
    ctx.strokeStyle = '#090622';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = W + 20; x > br.x0; x -= 6) {
      const y = br.y(x);
      const wd = H * (0.004 + 0.016 * (1 - (W - x) / (W - br.x0)));
      ctx.lineWidth = wd;
      ctx.beginPath();
      ctx.moveTo(x + 6, br.y(x + 6));
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    const r = rng(9);
    for (let x = W - 8; x > br.x0 - 4; x -= 5) {
      const y0 = br.y(x);
      const edge = (x - br.x0) / (W - br.x0);
      const size = H * (0.03 + 0.04 * Math.min(1, edge * 2.2)) * (0.7 + r() * 0.5);
      for (let k = 0; k < 6; k += 1) {
        const a = Math.PI * (0.12 + (k / 5) * 0.76) + (r() - 0.5) * 0.25;
        ctx.strokeStyle = r() < 0.18 ? '#1D1767' : '#090622';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.quadraticCurveTo(x + Math.cos(a) * size * 0.4, y0 + Math.sin(a) * size * 0.5, x + Math.cos(a) * size * 0.75, y0 + Math.sin(a) * size);
        ctx.stroke();
      }
      if (r() < 0.2) {
        ctx.strokeStyle = 'rgba(255,170,190,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y0 - 1);
        ctx.lineTo(x - 5, y0 - 1.5);
        ctx.stroke();
      }
    }
    ctx.restore();
    }
    grainOn(ctx, W, H, 4);
  },
  live(ctx, W, H, t, o) {
    const g = o._geo || (o._geo = hillGeometry(W, H, o.port, o.phone));
    const lit = o.postsLit || 0;
    g.posts.forEach((p, i) => {
      if (i >= lit) return;
      const bw = p.h * 0.22;
      const cx = p.x;
      const cy = p.y - p.h + bw * 0.45;
      const flick = 1 + 0.04 * Math.sin(t * 3 + i * 2);
      ctx.fillStyle = '#FFD98A';
      ctx.fillRect(cx - bw * 0.46, cy - bw * 0.36, bw * 0.92, bw * 0.78);
      glow(ctx, cx, cy, p.h * 1.1 * flick, '#FFC857', 0.5);
      glow(ctx, cx, cy, p.h * 0.34, '#FFF2C4', 0.9);
      glow(ctx, cx, p.y - 2, p.h * 0.6, '#FFB86B', 0.16);
    });
    drawFireflies(ctx, W, H, t, o, { y0: 0.5, y1: 0.95, n: o.port ? 14 : 20 });
  },
};

export function branch(W, H, port) {
  const x0 = port ? W * 0.03 : W * 0.38;
  const base = H * (port ? 0.14 : 0.125);
  return { x0, y: (x) => { const u = clamp((x - x0) / (W - x0)); return base + (1 - u) ** 2 * H * 0.035 + Math.sin(u * 7) * H * 0.006 - u * H * 0.012; } };
}

const flyCache = new Map();
export function drawFireflies(ctx, W, H, t, o, { y0 = 0.5, y1 = 0.95, n = 18, color = '#FFE08A', still = false } = {}) {
  const key = `${n}-${W}-${H}`;
  let list = flyCache.get(key);
  if (!list) {
    const r = rng(33);
    list = Array.from({ length: n }, () => ({ x: r(), y: y0 + r() * (y1 - y0), fx: 0.05 + r() * 0.1, fy: 0.07 + r() * 0.1, px: r() * TAU, py: r() * TAU, pg: r() * TAU, s: 0.6 + r() * 0.8 }));
    flyCache.set(key, list);
  }
  const tt = o.reduced || still ? 0 : t;
  for (const f of list) {
    const x = (f.x + Math.sin(tt * f.fx * 2 + f.px) * 0.03) * W;
    const y = (f.y + Math.sin(tt * f.fy * 2 + f.py) * 0.025) * H;
    const pulse = 0.45 + 0.55 * Math.max(0, Math.sin(tt * 1.25 + f.pg));
    glow(ctx, x, y, 12 * f.s, color, 0.6 * pulse);
    ctx.fillStyle = `rgba(255,248,220,${0.5 + 0.5 * pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 * f.s, 0, TAU);
    ctx.fill();
  }
}

export const PLACE_BY_CHAPTER = { 1: hill };
void alpha; void lerp; void mix; void noise1; void shade; void flare; void drawAurora; void drawMist; void paintMilkyWay; void paintBirch; void groundShadow; void ridgeY;
