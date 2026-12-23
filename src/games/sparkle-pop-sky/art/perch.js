// Where Nell sits. She is never left in the air: she is on a post that stands on the ground (or in the lake, with its
// ripples), or, when the ground is far below, on a bough that comes in from the nearer edge of the picture.
import { TAU, rng } from './util.js';
import { glow } from './glow.js';

// where the ground is under each chapter's figures, as a fraction of the height (landscape, portrait, phone)
const GROUND = { 1: [0.8, 0.77, 0.74], 2: null, 3: [0.82, 0.8, 0.77], 4: [0.86, 0.84, 0.8], 5: [0.8, 0.76, 0.73] };
const WOOD = { 1: '#1A1248', 2: '#241A5C', 3: '#3A2A22', 4: '#6E7A8C', 5: '#34286E' };
const RIM = { 1: 'rgba(255,170,190,0.4)', 2: 'rgba(160,220,230,0.45)', 3: 'rgba(188,212,255,0.5)', 4: 'rgba(232,238,255,0.55)', 5: 'rgba(255,205,176,0.5)' };

/** What she perches on, given where her feet are: { type: 'post' | 'bough' | 'ground', len }. */
export function perchSpec(chapter, feetY, H, port, phone) {
  if (chapter === 2) return { type: 'post', len: H * 0.13 };
  const g = GROUND[chapter] || GROUND[1];
  const len = H * g[phone ? 2 : port ? 1 : 0] - feetY;
  if (len < H * 0.03) return { type: 'ground', len: 0 };
  if (len > H * 0.2) return { type: 'bough', len: 0 };
  return { type: 'post', len };
}

function post(ctx, x, y, len, chapter, t) {
  const w = Math.max(9, len * 0.12 + 7);
  const base = y + len;
  groundShadow(ctx, x, base, w * 2.1, w * 0.55);
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, '#05030F'); g.addColorStop(0.45, WOOD[chapter]); g.addColorStop(1, '#0B0830');
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, y, w, len);
  // a cut top and a crooked cap, a rim of the place's light down one edge
  ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.2, 0, 0, TAU); ctx.fillStyle = chapter === 4 ? '#A9B4C4' : '#3C2C6E'; ctx.fill();
  ctx.strokeStyle = RIM[chapter]; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + w / 2 - 0.5, y + 2); ctx.lineTo(x + w / 2 - 0.5, base); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  for (let k = 1; k < 4; k += 1) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 1, y + (len * k) / 4); ctx.lineTo(x + w / 2 - 2, y + (len * k) / 4 + 2); ctx.stroke(); }
  if (chapter === 2) {
    // the post stands in the lake: a ring of ripples and a rope of light
    ctx.strokeStyle = 'rgba(190,235,245,0.45)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) { const k = ((t * 0.25 + i / 3) % 1); ctx.globalAlpha = (1 - k) * 0.7; ctx.beginPath(); ctx.ellipse(x, base, w * (0.8 + k * 2.2), w * (0.25 + k * 0.5), 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(232,200,130,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + len * 0.28); ctx.quadraticCurveTo(x - w * 1.6, y + len * 0.42, x - w * 1.3, y + len * 0.6); ctx.stroke();
  }
}

function groundShadow(ctx, x, y, rx, ry) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, 'rgba(5,3,15,0.5)'); g.addColorStop(1, 'rgba(5,3,15,0)');
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, TAU); ctx.fill(); ctx.restore();
}

function bough(ctx, x, y, W, H, chapter) {
  const dir = x < W / 2 ? -1 : 1; // the edge she is nearer to
  const ex = dir < 0 ? -W * 0.03 : W * 1.03;
  const ey = y - H * 0.07;
  const pts = [];
  for (let i = 0; i <= 24; i += 1) {
    const k = i / 24;
    pts.push([ex + (x - ex) * k * 1.04 - dir * -0, ey + (y + 4 - ey) * (k * k * 0.6 + k * 0.4) + Math.sin(k * 3.2) * H * 0.008]);
  }
  const r = rng(chapter * 17);
  const thick = Math.max(11, H * 0.026);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // the limb, thick at the edge, thin at her feet; a light edge from above
  for (let i = 0; i < pts.length - 1; i += 1) {
    const k = i / (pts.length - 1);
    ctx.strokeStyle = WOOD[chapter]; ctx.lineWidth = thick * (1 - 0.72 * k);
    ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[i + 1]); ctx.stroke();
    ctx.strokeStyle = RIM[chapter]; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1] - thick * (1 - 0.72 * k) * 0.4); ctx.lineTo(pts[i + 1][0], pts[i + 1][1] - thick * (1 - 0.72 * k) * 0.4); ctx.stroke();
  }
  // needles (pine) or twigs (birch and the rest)
  for (let i = 3; i < pts.length - 1; i += 1) {
    const [px, py] = pts[i];
    const n = chapter === 3 ? 7 : 3;
    for (let q = 0; q < n; q += 1) {
      const a = Math.PI / 2 + (r() - 0.5) * 1.9;
      const l = H * (chapter === 3 ? 0.03 : 0.045) * (0.6 + r() * 0.8) * (1 - (i / pts.length) * 0.5);
      ctx.strokeStyle = chapter === 3 ? '#0A1A30' : WOOD[chapter]; ctx.lineWidth = chapter === 3 ? 1.6 : 1.3;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); ctx.stroke();
      if (chapter === 3 && q % 3 === 0) { ctx.strokeStyle = 'rgba(235,244,255,0.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px, py - 1); ctx.lineTo(px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.2); ctx.stroke(); }
    }
  }
  // snow along the top of a pine bough
  if (chapter === 3) { ctx.strokeStyle = 'rgba(235,244,255,0.85)'; ctx.lineWidth = thick * 0.3; ctx.beginPath(); pts.slice(2, 17).forEach(([px, py], i) => (i ? ctx.lineTo(px, py - thick * 0.4) : ctx.moveTo(px, py - thick * 0.4))); ctx.stroke(); }
}

/** Draw her seat under feet at (x, y). o: chapter, W, H, port, phone, t. */
export function drawPerch(ctx, x, y, o) {
  const { chapter = 1, W, H, port = false, phone = false, t = 0 } = o;
  const spec = perchSpec(chapter, y, H, port, phone);
  if (spec.type === 'post') post(ctx, x, y - 1, spec.len, chapter, t);
  else if (spec.type === 'bough') bough(ctx, x, y, W, H, chapter);
  else { groundShadow(ctx, x, y - 2, 46, 9); glow(ctx, x, y, 30, '#05030F', 0.0); }
}
