// What she made in a chapter, drawn in that chapter's resting scene (the same things My Sky keeps), with a tap target and a
// true sentence for each. The sky above the horizon is the stage: x .22 to .78 and y .16 to .46 of the picture.
import { byId } from '../puzzles/data.js';
import { fitChart, toScreen } from '../charts.js';
import { drawStar } from './bubble.js';
import { drawMoon } from './moonart.js';
import { drawLantern } from './lantern.js';
import { drawPicture } from './pictureart.js';
import { glow } from './glow.js';
import { TAU } from './util.js';
import { tell } from '../story.js';

const CASS = ['caph', 'schedar', 'gamma', 'ruchbah', 'segin'];
const DIP = ['alkaid', 'mizar', 'alioth', 'megrez', 'phecda', 'merak', 'dubhe'];

export const skyBox = (S) => (S.phone ? { x: S.W * 0.04, y: S.H * 0.3, w: S.W * 0.92, h: S.H * 0.22 } : S.port ? { x: S.W * 0.08, y: S.H * 0.17, w: S.W * 0.84, h: S.H * 0.26 } : { x: S.W * 0.24, y: S.H * 0.17, w: S.W * 0.52, h: S.H * 0.3 });

function chart(ctx, rect, ids, edges, defId, t, hits, key, lit = true) {
  const def = byId(defId); const fit = fitChart(def.box, rect);
  const P = (id) => toScreen(fit, def.stars[id]);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [a, b] of edges) { ctx.strokeStyle = 'rgba(255,184,107,0.28)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(P(a).x, P(a).y); ctx.lineTo(P(b).x, P(b).y); ctx.stroke(); ctx.strokeStyle = 'rgba(255,248,224,0.95)'; ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.restore();
  for (const id of ids) { const p = P(id); drawStar(ctx, p.x, p.y, 13, { t, awake: lit ? 1 : 0.4 }); hits.push({ r: { x: p.x - 30, y: p.y - 30, w: 60, h: 60 }, tell: tell(key) }); }
}

/** Draw the things of one chapter; `hits` collects { r, tell }. */
export function drawMade(ctx, S, chapter, save, t, hits) {
  hits.length = 0;
  const b = skyBox(S); const done = new Set(save.story.done); const has = (id) => done.has(id);
  if (chapter === 1) {
    const ns = [4, 6, 10, 5]; const k = ns.length; const r = Math.min(b.h * 0.2, b.w / (k * 2.6));
    ns.forEach((n, i) => {
      if (!has(['p01', 'p02', 'p03', 'p04'][i])) return;
      const x = b.x + b.w * (0.12 + (0.76 * i) / (k - 1)); const y = b.y + b.h * (0.45 + 0.1 * Math.sin(i * 1.7));
      drawLantern(ctx, x, y, r, { lit: 1, t, need: n, filled: n, tag: false, anchorY: b.y - 4, sway: S.reduced ? 0 : 1 });
      hits.push({ r: { x: x - r, y: y - r * 1.2, w: r * 2, h: r * 2.4 }, tell: tell('lantern', { n }) });
    });
  } else if (chapter === 2) {
    // the colours she mixed, each a real paper lantern lit from within, hung on a cord from the top of the sky
    const cols = ['#FF5A70', '#4DE08A', '#5A86FF', '#FFE45A'];
    const r = Math.min(b.h * 0.17, b.w / 9);
    cols.forEach((c, i) => {
      if (!has(['p08', 'p08', 'p08', 'p05'][i])) return;
      const x = b.x + b.w * (0.16 + i * 0.226); const y = b.y + b.h * (0.5 + 0.14 * Math.sin(i * 2.3));
      drawLantern(ctx, x, y, r, { lit: 1, t, need: 0, tag: false, ghost: false, anchorY: b.y - 8, tint: c, sway: S.reduced ? 0 : 1 });
      hits.push({ r: { x: x - r, y: y - r * 1.2, w: r * 2, h: r * 2.4 }, tell: tell(i === 3 ? 'ribbon.p05' : 'ribbon.p08') });
    });
  } else if (chapter === 3) {
    const half = S.port ? [{ ...b, w: b.w * 0.5 }, { ...b, x: b.x + b.w * 0.5, w: b.w * 0.5 }] : [{ ...b, w: b.w * 0.52 }, { ...b, x: b.x + b.w * 0.48, w: b.w * 0.52 }];
    if (has('p09')) chart(ctx, half[0], CASS, byId('p09').edges, 'p16', t, hits, 'cassiopeia');
    if (has('p11')) chart(ctx, half[1], DIP, byId('p11').edges, 'p16', t, hits, 'dipper');
    if (has('p10')) { const x = b.x + b.w * 0.5; const y = b.y + b.h * 0.08; drawStar(ctx, x, y, 14, { t, awake: 1 }); hits.push({ r: { x: x - 30, y: y - 30, w: 60, h: 60 }, tell: tell('polaris') }); }
  } else if (chapter === 4) {
    const n = 8; const cx = b.x + b.w / 2; const cy = b.y + b.h / 2; const rad = Math.min(b.h / 2 - 10, b.w / 4); const mr = rad * 0.28;
    for (let i = 0; i < n; i += 1) {
      if (!has('p14') && i % 2) continue;
      const a = (i * Math.PI) / 4; const x = cx + Math.sin(a) * rad * (S.port ? 2.2 : 1.7); const y = cy - Math.cos(a) * rad;
      drawMoon(ctx, x, y, mr, i * 45, { glowAmt: 0.7 }); hits.push({ r: { x: x - mr, y: y - mr, w: mr * 2, h: mr * 2 }, tell: tell(`moon.${i}`) });
    }
  } else if (chapter === 5) {
    const own = save.sky.own;
    if (has('p15')) chart(ctx, { ...b, w: b.w * 0.4 }, Object.keys(byId('p15').stars), byId('p15').edges, 'p15', t, hits, 'orion');
    if (own) { const r = { x: b.x + b.w * 0.52, y: b.y + b.h * 0.05, w: b.w * 0.48, h: b.h * 0.9 }; drawPicture(ctx, own, r, { t, starR: 11 }); hits.push({ r, tell: tell('own', { name: own.name }) }); }
  }
}
