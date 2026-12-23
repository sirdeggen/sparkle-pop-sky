// A star picture (free play or her own) drawn from its data: lights, the moon, threads, stars.
import { drawStar } from './bubble.js';
import { drawLightDisc, drawMoon } from './moonart.js';
import { glow } from './glow.js';
import { lightCss } from '../colors.js';
import { TAU } from './util.js';

export const COLOURS = [
  { code: 'R', name: 'red', vec: [2, 0, 0], tint: ['#FFD0D4', '#FF4D5E'] },
  { code: 'G', name: 'green', vec: [0, 2, 0], tint: ['#D4FFE4', '#4DE08A'] },
  { code: 'B', name: 'blue', vec: [0, 0, 2], tint: ['#D4E2FF', '#4D7CFF'] },
  { code: 'Y', name: 'yellow', vec: [2, 2, 0], tint: ['#FFFBD0', '#FFD84A'] },
  { code: 'C', name: 'cyan', vec: [0, 2, 2], tint: ['#D4FFFF', '#2FC4E0'] },
  { code: 'M', name: 'magenta', vec: [2, 0, 2], tint: ['#FFD4F0', '#E8509A'] },
];

/** Draw a picture into rect {x, y, w, h}. thumb scales the stars down. */
export function drawPicture(ctx, pic, r, { t = 0, thumb = false, starR = null } = {}) {
  if (!pic) return;
  const P = (x, y) => ({ x: r.x + x * r.w, y: r.y + y * r.h });
  const sr = starR ?? (thumb ? 7 : 20);
  for (const l of pic.lights || []) { const p = P(l.x, l.y); drawLightDisc(ctx, p.x, p.y, sr * 5, COLOURS[l.c]?.vec || [2, 2, 2], 0.7); }
  if (pic.moon) { const p = P(pic.moon.x, pic.moon.y); drawMoon(ctx, p.x, p.y, sr * 2.4, pic.moon.phase * 45, { glowAmt: 0.6 }); }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';
  for (const [i, j] of pic.edges || []) {
    const a = pic.stars[i]; const b = pic.stars[j];
    if (!a || !b) continue;
    const pa = P(a.x, a.y); const pb = P(b.x, b.y);
    ctx.strokeStyle = 'rgba(255,184,107,0.22)'; ctx.lineWidth = sr * 0.7; ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,224,0.95)'; ctx.lineWidth = Math.max(1.2, sr * 0.16); ctx.stroke();
  }
  ctx.restore();
  for (const s of pic.stars || []) {
    const p = P(s.x, s.y);
    const c = COLOURS[s.c] || COLOURS[3];
    drawStar(ctx, p.x, p.y, sr * (0.8 + s.s * 0.3), { t, awake: 1, tint: c.tint });
  }
  void TAU; void glow; void lightCss;
}

export const emptyPicture = (id = 'k0') => ({ id, name: '', at: '', stars: [], edges: [], lights: [], moon: null });
export const isEmptyPicture = (p) => !p || (!p.stars.length && !p.lights.length && !p.moon);
export const today = () => new Date().toISOString().slice(0, 10);
