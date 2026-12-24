// My Sky: everything she has made, as one night scene. It is drawn from skyModel(save); nothing is stored here.
import { bubbleButton, openDialog } from '../hud.js';
import { PUZZLES, byId } from '../puzzles/data.js';
import { skyModel } from '../skymodel.js';
import { placeFor } from '../art/placeset.js';
import { fitChart, toScreen } from '../charts.js';
import { drawStar, drawBubbleShell, pill } from '../art/bubble.js';
import { drawMoon, drawLightDisc } from '../art/moonart.js';
import { drawLantern } from '../art/lantern.js';
import { drawPicture } from '../art/pictureart.js';
import { glow, flare } from '../art/glow.js';
import { oriOf, rect as rectOf } from '../layout.js';
import { tell } from '../story.js';
import { TAU, rng } from '../art/util.js';
import { litSide } from '../moon.js';
import { drawGift, drawHillLamps, drawLakeLanterns, drawStoneBridge, hillCache } from './myskyart.js';

const R = {
  hill: { L: [0.01, 0.5, 0.32, 0.93], P: [0.0, 0.7, 0.46, 0.94] },
  jetty: { L: [0.34, 0.6, 0.6, 0.84], P: [0.02, 0.6, 0.46, 0.7] },
  chart: { L: [0.32, 0.15, 0.72, 0.56], P: [0.3, 0.15, 0.98, 0.46] },
  orion: { L: [0.14, 0.16, 0.3, 0.54], P: [0.03, 0.16, 0.29, 0.44] },
  moons: { L: [0.72, 0.12, 0.97, 0.4], P: [0.06, 0.47, 0.94, 0.59] },
  bridge: { L: [0.62, 0.6, 0.97, 0.85], P: [0.44, 0.62, 0.98, 0.8] },
  own: { L: [0.71, 0.41, 0.98, 0.58], P: [0.47, 0.835, 0.69, 0.965] },
};
// an upright phone takes the tall table; a phone on its side the wide one, moved right of the column of buttons
for (const t of Object.values(R)) { t.phone = t.P; t.side = t.L.map((v, i) => (i % 2 ? v : 0.16 + v * 0.84)); }
// ... except that upright, the words (a tap on a thing) take the band under Home and Sound, and Back, Chapters and Free play the bottom row
Object.assign(R.chart, { phone: [0.3, 0.29, 0.98, 0.45] }); Object.assign(R.orion, { phone: [0.03, 0.29, 0.29, 0.45] }); Object.assign(R.moons, { phone: [0.06, 0.46, 0.94, 0.54] });
Object.assign(R.jetty, { phone: [0.02, 0.56, 0.43, 0.65] }); Object.assign(R.bridge, { phone: [0.45, 0.56, 0.98, 0.68] }); Object.assign(R.hill, { phone: [0, 0.67, 0.46, 0.865] }); Object.assign(R.own, { phone: [0.5, 0.7, 0.97, 0.86] });
const CASS = ['caph', 'schedar', 'gamma', 'ruchbah', 'segin'];
const DIP = ['alkaid', 'mizar', 'alioth', 'megrez', 'phecda', 'merak', 'dubhe'];

export function skyRibbons(els) {
  // two or three soft bands, never a rainbow stripe: the colours she mixed, drawn faintly in indigo, violet and rose light
  const a = els.find((e) => e.kind === 'aurora');
  if (!a) return [];
  const out = [];
  const bands = [['#E8509A', 0.1], ['#7A6BE8', 0.19], ['#4FD6C0', 0.28]];
  a.ribbons.forEach((r, i) => {
    if (r.wheel) bands.forEach(([c, base], k) => out.push({ color: c, base, amp: 0.045, height: 0.3, phase: k * 2.1 + i, alpha: 0.3 }));
    else if (r.strands) r.strands.slice(0, 3).forEach((c, k) => out.push({ color: c, base: 0.12 + 0.08 * k, amp: 0.04, height: 0.3, phase: 2 + k * 1.7, alpha: 0.3 }));
    else out.push({ color: r.color, base: 0.1 + i * 0.07, amp: 0.05, height: 0.3, phase: i * 2 + 0.4, alpha: 0.34 });
  });
  return out.slice(0, 4);
}

export function buildMySky(G, { qaSave } = {}) {
  const { S, actors } = G;
  G.screen = 'mysky';
  G.chapterNow = 2;
  const save = qaSave || G.save;
  const els = skyModel(save, new Date());
  G.setPlace(placeFor('mysky'), { state: 'mysky', ribbons: skyRibbons(els) });
  actors.setup({ chapter: 2, scene: 'studio', mode: 'studio' });
  actors.showAudrey = false; actors.showTraveller = false; actors.showNell = false; actors.showWick = true;
  G.hideCaption();
  if (!els.length) G.say({ who: 'narrator', text: 'Your sky is plain night. Every star you free will shine here.' });
  const O = () => oriOf(S);
  const rr = (key) => rectOf(R[key][O()], S.W, S.H);
  const hits = [];
  const g = (id) => byId(id);
  const done = new Set(save.story.done);
  const horizonY = S.H * (S.port ? 0.62 : 0.6);
  // where each gift stands: a window in the hill road, a lamp in the boat on the lake, a lamp on the far ridge, a bike lamp on the meadow
  const giftAt = (n) => {
    if (n === 1) { const hc = hillCache(S, rr('hill')); const q = hc.g.road[hc.g.road.length - 1]; return { x: q[0] + S.W * 0.012, y: q[1] + 4 }; }
    if (n === 2) { const r = rr('jetty'); return { x: r.x + r.w * 0.5, y: r.y + r.h * 0.96 }; }
    if (n === 3) return { x: S.W * (S.port ? 0.8 : 0.72), y: horizonY + 4 };
    return { x: S.W * (S.port ? 0.62 : 0.52), y: horizonY + 8 };
  };

  const chartFit = (rect, def) => fitChart(def.box, rect);
  const draw = (ctx, dt, t, now) => {
    hits.length = 0;
    placeFor('mysky').live?.(ctx, S.W, S.H, t, S.opts);
    for (const e of els) {
      if (e.kind === 'hill') {
        const r = rr('hill');
        const hc = hillCache(S, r);
        ctx.drawImage(hc.c, 0, 0, S.W, S.H);
        drawHillLamps(ctx, hc.g, e.lit, t, S.reduced);
        hits.push({ r, tell: tell('lantern', e.vars) });
      } else if (e.kind === 'jetty') {
        const r = rr('jetty');
        const cols = ['#FF5A70', '#4DE08A', '#5A86FF'];
        if (done.has('p05')) cols.push('#FFE45A');
        for (const q of drawLakeLanterns(ctx, r, t, cols, S.reduced, !S.port)) hits.push({ r: q, tell: tell('ribbon.p08') });
      } else if (e.kind === 'chart') {
        const r = rr('chart'); const def = g('p16'); const fit = chartFit(r, def);
        const P = (id) => toScreen(fit, def.stars[id]);
        const line = (a, b, bright) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,184,107,${bright ? 0.36 : 0.24})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(P(a).x, P(a).y); ctx.lineTo(P(b).x, P(b).y); ctx.stroke(); ctx.strokeStyle = `rgba(255,248,224,${bright ? 0.98 : 0.9})`; ctx.lineWidth = 2.8; ctx.stroke(); ctx.restore(); };
        const label = (ids, text, dy = 34) => { const ps = ids.map(P); const x = ps.reduce((a, q) => a + q.x, 0) / ps.length; const y = Math.max(...ps.map((q) => q.y)) + dy; pill(ctx, x, y, text, { size: 15 }); };
        const star = (id, k) => { const p = P(id); glow(ctx, p.x, p.y, 44, '#FFC857', 0.3); drawStar(ctx, p.x, p.y, 16, { t, awake: 1 }); hits.push({ r: { x: p.x - 28, y: p.y - 28, w: 56, h: 56 }, tell: tell(k) }); };
        if (e.parts.includes('cassiopeia')) { for (const [a, b] of g('p09').edges) line(a, b); CASS.forEach((s) => star(s, 'cassiopeia')); label(CASS, 'Cassiopeia', 40); }
        if (e.parts.includes('dipper')) { for (const [a, b] of g('p11').edges) line(a, b); DIP.forEach((s) => star(s, 'dipper')); label(DIP, 'Big Dipper'); }
        if (e.parts.includes('polaris')) { star('polaris', 'polaris'); { const q = P('polaris'); pill(ctx, q.x, q.y - 34, 'Pole Star', { size: 15 }); } if (!e.parts.includes('greatthread')) { ctx.save(); ctx.setLineDash([2, 8]); ctx.strokeStyle = 'rgba(205,184,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P('dubhe').x, P('dubhe').y); ctx.lineTo(P('polaris').x, P('polaris').y); ctx.stroke(); ctx.restore(); } }
        if (e.parts.includes('greatthread')) { line('dubhe', 'polaris', true); line('polaris', 'gamma', true); star('polaris', 'greatthread'); if (!e.parts.includes('cassiopeia')) CASS.forEach((s) => star(s, 'cassiopeia')); if (!e.parts.includes('dipper')) DIP.forEach((s) => star(s, 'dipper')); }
      } else if (e.kind === 'orion') {
        const r = rr('orion'); const def = g('p15'); const fit = chartFit(r, def);
        const P = (id) => toScreen(fit, def.stars[id]);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        for (const [a, b] of def.edges) { ctx.strokeStyle = 'rgba(255,248,224,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P(a).x, P(a).y); ctx.lineTo(P(b).x, P(b).y); ctx.stroke(); }
        ctx.restore();
        for (const id of Object.keys(def.stars)) { const p = P(id); const tint = id === 'betelgeuse' ? ['#FFD0C0', '#FF6A4D'] : id === 'rigel' ? ['#E0F0FF', '#8FB8FF'] : null; glow(ctx, p.x, p.y, 40, tint ? tint[1] : '#FFC857', 0.28); drawStar(ctx, p.x, p.y, 15, { t, awake: 1, tint }); hits.push({ r: { x: p.x - 26, y: p.y - 26, w: 52, h: 52 }, tell: tell(id === 'betelgeuse' ? 'betelgeuse' : id === 'rigel' ? 'rigel' : 'orion') }); }
        { const q = P('rigel'); const w = P('saiph'); pill(ctx, (q.x + w.x) / 2, q.y + 36, 'Orion', { size: 15 }); }
      } else if (e.kind === 'moons') {
        const r = rr('moons');
        const phases = [0, 1, 2, 3, 4, 5, 6, 7];
        if (S.port) {
          const n = e.ring ? 8 : 4; const rad = Math.min(r.h * 0.4, r.w / (n * 2.4));
          phases.slice(0, e.ring ? 8 : 4).forEach((ph, i) => { const q = e.ring ? ph : ph * 2; const x = r.x + r.w * (0.1 + 0.8 * i / (n - 1)); const y = r.y + r.h * 0.5 + Math.sin((i / (n - 1)) * Math.PI) * -r.h * 0.2; drawMoon(ctx, x, y, rad, q * 45, { glowAmt: 0.6 }); hits.push({ r: { x: x - rad, y: y - rad, w: rad * 2, h: rad * 2 }, tell: tell(`moon.${q}`) }); });
        } else {
          const cx = r.x + r.w / 2; const cy = r.y + r.h / 2; const rad = Math.min(r.w, r.h) / 2 - 14; const mr = rad * 0.26;
          if (e.ring) { phases.forEach((ph) => { const a = (ph * 45 * Math.PI) / 180; const x = cx + Math.sin(a) * rad; const y = cy - Math.cos(a) * rad; drawMoon(ctx, x, y, mr, ph * 45, { glowAmt: 0.5 }); hits.push({ r: { x: x - mr, y: y - mr, w: mr * 2, h: mr * 2 }, tell: tell(`moon.${ph}`) }); }); if (e.tonight != null) { drawMoon(ctx, cx, cy, mr * 1.1, e.tonight * 45, { glowAmt: 0.8 }); hits.push({ r: { x: cx - mr, y: cy - mr, w: mr * 2, h: mr * 2 }, tell: tell('tonight') }); } }
          else [0, 2, 4, 6].forEach((ph, i) => { const x = r.x + r.w * (0.15 + i * 0.23); const y = cy + Math.sin(i / 3 * Math.PI) * -rad * 0.4; drawMoon(ctx, x, y, mr, ph * 45, { glowAmt: 0.5 }); hits.push({ r: { x: x - mr, y: y - mr, w: mr * 2, h: mr * 2 }, tell: tell(`moon.${ph}`) }); });
          if (e.lamp) { glow(ctx, cx + rad, cy - rad * 0.2, 26, '#FFC857', 0.6); }
        }
      } else if (e.kind === 'bridge') {
        const r = rr('bridge');
        drawStoneBridge(ctx, r, t);
        hits.push({ r, tell: tell('bridge') });
      } else if (e.kind === 'mark') {
        const n = e.chapter;
        if (e.choice === 'a') {
          // a gift is the thing itself, small and lit, where it was given
          const at = giftAt(n); const u = Math.max(7, S.H * 0.012);
          drawGift(ctx, n, at.x, at.y, u, t);
          hits.push({ r: { x: at.x - u * 3, y: at.y - u * 3.4, w: u * 6, h: u * 4.6 }, mark: e });
        } else {
          const base = n === 1 ? rr('hill') : n === 2 ? rr('jetty') : n === 3 ? rr('chart') : rr('moons');
          const x = base.x + base.w * (n === 3 ? 0.9 : 0.7); const y = base.y + base.h * (n === 2 ? 0.1 : 0.06);
          glow(ctx, x, y, 50, '#FFC857', 0.6); drawStar(ctx, x, y, 17, { t, awake: 1 });
          hits.push({ r: { x: x - 36, y: y - 36, w: 72, h: 72 }, mark: e });
        }
      } else if (e.kind === 'own') {
        const r = rr('own');
        // her own picture is the thing the whole game builds toward: a gold frame round a patch of deeper night
        ctx.save(); ctx.fillStyle = 'rgba(14,10,52,0.45)'; ctx.strokeStyle = 'rgba(232,200,130,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, 10); ctx.stroke(); ctx.restore();
        drawPicture(ctx, e.picture, r, { t, starR: 14 });
        pill(ctx, r.x + r.w / 2, S.port ? r.y - 22 : r.y + r.h + 22, e.picture.name || 'My star picture', { size: 16, font: 'Comfortaa' });
        hits.push({ r: { x: r.x - 6, y: r.y - 6 - (S.port ? 28 : 0), w: r.w + 12, h: r.h + 28 + (S.port ? 0 : 0) }, tell: tell('own', { name: e.picture.name }) });
      } else if (e.kind === 'old') {
        const rd = rng(5);
        for (let i = 0; i < e.n; i += 1) { const x = rd() * S.W; const y = S.H * (0.55 + rd() * 0.35) - ((S.reduced ? 0 : t * 4 + i * 13) % 40); drawBubbleShell(ctx, x, y, 7 + rd() * 6, { t, seed: i, alpha: 0.7 }); }
      }
    }
    actors.frame(ctx, dt, t, now);
    return 'calm';
  };
  G.sceneFrame(draw);
  // every thing she can tap is at least a finger wide, however small it is drawn
  const hit = (p) => hits.slice().reverse().find((h) => { const px = Math.max(0, 60 - h.r.w) / 2; const py = Math.max(0, 60 - h.r.h) / 2; return p.x >= h.r.x - px && p.x <= h.r.x + h.r.w + px && p.y >= h.r.y - py && p.y <= h.r.y + h.r.h + py; });
  G.scene = {
    down() {},
    up(p) {
      // a tap on Wick is a hop, not a lesson about whatever lies behind him
      const wk = actors.wick; if (wk && Math.hypot(p.x - wk.x, p.y - wk.y) < 40) { actors.wickTo(wk.x, wk.y, 900, true); return; }
      const h = hit(p);
      if (!h) return;
      if (h.tell) G.say({ who: 'narrator', text: h.tell });
      else if (h.mark) chooseAgain(h.mark);
    },
    info: () => ({ screen: 'mysky', steps: [] }),
  };
  function chooseAgain(m) {
    const n = m.chapter;
    const d = openDialog(G.ui, { title: 'Choose again', buttons: [
      { id: 'choose-a', icon: 'give', label: 'Give it', on: () => set('a') },
      { id: 'choose-b', icon: 'up', label: 'Send it up', on: () => set('b') },
    ], closeOnShade: true, onClose: () => { G.dialogOpen = null; } });
    G.dialogOpen = d;
    const set = (a) => { G.dialogOpen = null; G.update((s) => { s.story.choices[`c${n}`] = a; }); G.say('gen.change'); G.showMySky(); };
  }
  const back = bubbleButton({ id: 'back', icon: 'back', label: 'Back', cls: 'pos-back', on: () => G.showTitle() });
  if (O() !== 'phone') { back.style.bottom = 'auto'; back.style.top = O() === 'side' ? 'calc(var(--mt) + 138px)' : 'calc(var(--mt) + 108px)'; } // out of the way of the lantern path
  const ch = bubbleButton({ id: 'chapters', icon: 'chapters', label: 'Chapters', cls: 'pos-r2', on: () => G.showMyChapters() });
  const fr = bubbleButton({ id: 'free', icon: 'star-brush', label: 'Free play', cls: 'pos-r1', on: () => G.showStudio() });
  G.layer.append(back, ch, fr);
  G.applyBed();
  void litSide; void drawLightDisc; void flare; void PUZZLES;
}
