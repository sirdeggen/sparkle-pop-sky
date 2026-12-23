// The paper lantern (R10): a warm body with ribs, brass caps, a tassel, a hanging tag, ghost sparks.
import { TAU, hex, roundRect } from './util.js';
import { glow } from './glow.js';
import { drawSpark, sparkLayout } from './bubble.js';

/** Where the n spark slots of a lantern sit, in lantern radii from its centre: a ten-frame style grid. */
export function slotLayout(n) {
  if (n <= 0) return [];
  const cols = n <= 5 ? n : n <= 10 ? 5 : 6;
  const rows = Math.ceil(n / cols);
  const out = [];
  const dx = 0.33;
  const dy = 0.36;
  for (let i = 0; i < n; i += 1) {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? n - row * cols : cols;
    const col = i - row * cols;
    out.push([(col - (inRow - 1) / 2) * dx, (row - (rows - 1) / 2) * dy + 0.05]);
  }
  return out;
}

const bodyPath = (ctx, r) => {
  ctx.beginPath();
  const hw = r;
  const hh = r * 1.12;
  for (let i = 0; i <= 64; i += 1) {
    const a = (i / 64) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = Math.sign(c) * Math.abs(c) ** 0.8 * hw;
    const y = Math.sign(s) * Math.abs(s) ** 0.82 * hh;
    (i ? ctx.lineTo : ctx.moveTo).call(ctx, x, y);
  }
  ctx.closePath();
};

/**
 * Draw a lantern centred at (x, y) with body radius r.
 * o: lit (0..1), t, need (the numeral and the number of ghost slots), filled (sparks in), clasps (small brass rings),
 * dim (a repeated way), tint (hex of the paper when lit), anchorY (where the cord is tied), tag (false to hide it), swayAmt.
 */
export function drawLantern(ctx, x, y, r, o = {}) {
  const { lit = 0, t = 0, need = 0, filled = 0, dim = false, tint = '#F59E3B', anchorY = null, tag = true, sway = 1, label = null, ghost = true, slots = null, paper = null } = o;
  const ang = Math.sin(t * 1.05 + x * 0.013) * 0.026 * sway;
  const top = y - r * 1.12;
  // cord
  if (anchorY != null) {
    ctx.strokeStyle = 'rgba(220,190,120,0.9)';
    ctx.lineWidth = Math.max(1.4, r * 0.025);
    ctx.beginPath();
    ctx.moveTo(x - Math.sin(ang) * 0, anchorY);
    ctx.lineTo(x + Math.sin(ang) * (top - anchorY), top - r * 0.22);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, top - r * 0.22);
  ctx.rotate(ang);
  ctx.translate(0, r * 0.22 + r * 1.12);
  // glow and spill
  if (lit < 0.5) glow(ctx, 0, 0, r * 1.9, '#FFB070', 0.16 * (1 - lit * 2));
  if (lit > 0) {
    glow(ctx, 0, 0, r * 2.7, tint, 0.34 * lit);
    glow(ctx, 0, 0, r * 1.3, '#FFF2C4', 0.5 * lit);
  }
  // paper
  bodyPath(ctx, r);
  const unlit = paper || '#A56F74';
  const base = ctx.createLinearGradient(0, -r * 1.1, 0, r * 1.1);
  if (lit > 0.02) {
    const [lr, lg, lb] = hex(tint);
    base.addColorStop(0, `rgb(${Math.round(lr * 0.7)},${Math.round(lg * 0.55)},${Math.round(lb * 0.5)})`);
    base.addColorStop(0.5, '#FFE9B0');
    base.addColorStop(1, `rgb(${Math.round(lr * 0.72)},${Math.round(lg * 0.5)},${Math.round(lb * 0.45)})`);
  } else {
    base.addColorStop(0, '#7C5568');
    base.addColorStop(0.5, unlit);
    base.addColorStop(1, '#5A3B52');
  }
  ctx.fillStyle = base;
  ctx.fill();
  if (lit > 0.02 && lit < 1) { ctx.globalAlpha = 1 - lit * 0.9; bodyPath(ctx, r); ctx.fillStyle = unlit; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.save();
  bodyPath(ctx, r);
  ctx.clip();
  // an unlit lantern still keeps a small ember: the ribs show against it and the empty spark slots glow gently
  if (lit < 0.6) {
    const e = ctx.createRadialGradient(0, r * 0.1, 0, 0, r * 0.1, r * 0.95);
    e.addColorStop(0, `rgba(255,190,110,${0.5 * (1 - lit)})`); e.addColorStop(0.55, `rgba(255,150,90,${0.2 * (1 - lit)})`); e.addColorStop(1, 'rgba(255,140,80,0)');
    ctx.fillStyle = e; ctx.fillRect(-r, -r * 1.2, r * 2, r * 2.4);
  }
  // inner light
  if (lit > 0) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.95);
    g.addColorStop(0, `rgba(255,248,210,${0.95 * lit})`);
    g.addColorStop(0.6, `rgba(255,214,140,${0.45 * lit})`);
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r * 1.2, r * 2, r * 2.4);
  }
  // ribs
  ctx.globalCompositeOperation = 'multiply';
  ctx.strokeStyle = 'rgba(120,50,20,0.28)';
  ctx.lineWidth = 1.3;
  for (let k = -4; k <= 4; k += 1) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.quadraticCurveTo(k * r * 0.3, 0, 0, r * 1.15);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  // paper rim shade
  const rim = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.15);
  rim.addColorStop(0, 'rgba(60,20,10,0)');
  rim.addColorStop(1, 'rgba(60,20,10,0.38)');
  ctx.fillStyle = rim;
  ctx.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
  ctx.restore();
  // slots and sparks
  const list = slots || slotLayout(need);
  const sr = r * (need > 6 ? 0.1 : 0.12);
  list.forEach(([sx, sy], i) => {
    const px = sx * r;
    const py = sy * r;
    if (i < filled) drawSpark(ctx, px, py, sr * 1.25, 1);
    else if (ghost) {
      ctx.save();
      ctx.setLineDash([2.5, 3]);
      ctx.strokeStyle = lit > 0.5 ? 'rgba(120,60,20,0.55)' : 'rgba(255,226,170,0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, sr * 1.15, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  });
  // brass caps
  for (const sgn of [-1, 1]) {
    const cy = sgn * r * 1.12;
    ctx.fillStyle = '#C9A24A';
    roundRect(ctx, -r * 0.26, sgn < 0 ? cy - r * 0.1 : cy - r * 0.02, r * 0.52, r * 0.14, r * 0.05);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.7)';
    ctx.fillRect(-r * 0.22, (sgn < 0 ? cy - r * 0.08 : cy), r * 0.44, 1.6);
  }
  // tassel
  const tt = Math.sin(t * 1.6 + x) * 0.12;
  ctx.strokeStyle = '#E8B04A';
  ctx.lineWidth = Math.max(1, r * 0.022);
  for (let k = -2; k <= 2; k += 1) {
    ctx.beginPath();
    ctx.moveTo(k * r * 0.03, r * 1.14);
    ctx.quadraticCurveTo(k * r * 0.07 + tt * r * 0.3, r * 1.3, k * r * 0.09 + tt * r * 0.5, r * 1.44);
    ctx.stroke();
  }
  ctx.restore();
  // dim veil for a repeated way
  if (dim) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(10,8,38,0.45)';
    bodyPath(ctx, r);
    ctx.fill();
    ctx.restore();
  }
  // the tag
  if (tag && need) {
    const tw = r * 0.62;
    const th = r * 0.5;
    const ty = y + r * 1.12 + r * 0.26;
    ctx.save();
    ctx.translate(x, ty + th / 2);
    ctx.rotate(-ang * 0.6);
    ctx.strokeStyle = 'rgba(220,190,120,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-tw * 0.3, -th / 2 - r * 0.2);
    ctx.lineTo(-tw * 0.3, -th / 2);
    ctx.moveTo(tw * 0.3, -th / 2 - r * 0.2);
    ctx.lineTo(tw * 0.3, -th / 2);
    ctx.stroke();
    ctx.fillStyle = '#FFF1D6';
    roundRect(ctx, -tw / 2, -th / 2, tw, th, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,40,0.5)';
    ctx.stroke();
    ctx.fillStyle = '#4A2E6B';
    ctx.font = `700 ${Math.round(Math.max(22, r * 0.38))}px Comfortaa, Andika, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label ?? String(need), 0, 2);
    ctx.restore();
  }
}
void sparkLayout;
