// The lamp and the moon: a lamp rides a ring round the moon, and the moon is lit as the lamp lights it.
import { SCENES, oriOf, rect as rectOf } from '../layout.js';
import { drawMoon } from '../art/moonart.js';
import { drawLantern } from '../art/lantern.js';
import { glow } from '../art/glow.js';
import { pill } from '../art/bubble.js';
import { angDiff, litSide, matches } from '../moon.js';
import { isSolved } from '../puzzles/engines.js';
import { TAU } from '../art/util.js';

const wrap = (a) => ((a % 360) + 360) % 360;

export function createLampBoard({ S, def, state, sfx, say, onChange, onSolved }) {
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
  let s = state ? { ...state } : { target: 0, lamp: 0 };
  let ang = s.lamp; let vel = 0; let aim = s.lamp;
  let dragging = false; let restSince = 0; let finger = null; let solvedFired = false; let flash = 0;
  const fx = { pulses: [], glow: null, wick: null, said: new Set() };
  let L = null;
  const O = () => oriOf(S);

  function compute() {
    const r = rectOf(SCENES.moonLamp[O()].ring, S.W, S.H);
    const cx = r.x + r.w / 2; const cy = r.y + r.h / 2;
    const ringR = Math.min(150 * S.u, Math.min(r.w, r.h) / 2 - 36 * S.u);
    const moonR = ringR * 0.5;
    const th = rectOf(SCENES.moonLamp[O()].thumbs, S.W, S.H);
    L = { cx, cy, ringR, moonR, th };
  }
  compute();
  const lampPos = (a = ang) => ({ x: L.cx + Math.sin((a * Math.PI) / 180) * L.ringR, y: L.cy - Math.cos((a * Math.PI) / 180) * L.ringR });
  const angleOf = (p) => wrap((Math.atan2(p.x - L.cx, -(p.y - L.cy)) * 180) / Math.PI);
  const thumbPos = (i) => {
    const n = def.targets.length;
    if (S.port) return { x: L.th.x + ((i + 0.5) * L.th.w) / n, y: L.th.y + L.th.h / 2 };
    return { x: L.th.x + L.th.w / 2, y: L.th.y + ((i + 0.5) * L.th.h) / n };
  };
  const thumbR = () => Math.min(34 * S.u, S.port ? L.th.w / n3() * 0.35 : L.th.h / n3() * 0.35);
  const n3 = () => def.targets.length;

  function say_target() { const k = s.target; if (k < def.targets.length) say(`p13.t${k + 1}`); }
  function matchNow() {
    if (solvedFired || s.target >= def.targets.length) return;
    const tgt = def.targets[s.target];
    if (!matches(aim, tgt, def.tol)) return;
    sfx.moonMatch(s.target * 2 + 2);
    flash = performance.now();
    s = { target: s.target + 1, lamp: Math.round(aim) };
    restSince = 0;
    onChange?.(s);
    if (s.target === 1 && !fx.said.has('right')) { fx.said.add('right'); later(() => say('p13.right'), 2400); }
    else if (s.target < def.targets.length) later(say_target, 1200);
    if (isSolved(def, s)) { solvedFired = true; later(() => onSolved?.(s), 1500); }
  }

  function down(p) {
    finger = p;
    const lp = lampPos();
    const onRing = Math.abs(Math.hypot(p.x - L.cx, p.y - L.cy) - L.ringR) < 56;
    if (Math.hypot(p.x - lp.x, p.y - lp.y) < 56 || onRing) { dragging = true; aim = angleOf(p); S.wake(); }
  }
  function move(p) { finger = p; if (dragging) { aim = angleOf(p); S.wake(); } }
  function up(p) { if (!dragging) return; dragging = false; aim = angleOf(p || finger); s.lamp = Math.round(aim); matchNow(); onChange?.(s); }

  const target = () => def.targets[Math.min(s.target, def.targets.length - 1)];
  function stepActions() {
    if (solvedFired || s.target >= def.targets.length) return [];
    const from = lampPos(aim); const to = lampPos(def.solution[s.target]);
    return [{ type: 'drag', from, to }];
  }
  function hint(level) {
    const now = performance.now();
    const to = lampPos(def.solution[Math.min(s.target, 2)]);
    if (level === 1) fx.pulses.push({ x: L.cx, y: L.cy, r: L.ringR, t0: now, dur: 2500 });
    if (level === 2) { fx.glow = { x: to.x, y: to.y, until: now + 3000 }; fx.wick = { x: to.x, y: to.y - 40, until: now + 3000 }; }
    if (level >= 3) { aim = def.solution[s.target]; s.lamp = aim; fx.wick = { x: to.x, y: to.y - 40, until: now + 1500 }; later(matchNow, 700); return 'moved'; }
    return 'shown';
  }
  function idleHint() { const to = lampPos(def.solution[Math.min(s.target, 2)]); fx.wick = { x: to.x, y: to.y - 50, until: performance.now() + 2400, hop: true }; }
  function undoLast() { if (s.target > 0 && !solvedFired) { s = { target: s.target - 1, lamp: aim }; onChange?.(s); return true; } return false; }

  function frame(ctx, dt, t, now) {
    const h = Math.min(0.05, dt / 1000);
    // the lamp follows the aim on a spring, round the shortest way
    const diff = ((aim - ang + 540) % 360) - 180;
    vel += (diff * 120 - 2 * 0.9 * Math.sqrt(120) * vel) * h;
    ang = wrap(ang + vel * h);
    if (dragging && Math.abs(vel) > 8) sfx.lamp?.(0);
    if (dragging) { const tgt = def.targets[Math.min(s.target, 2)]; if (matches(aim, tgt, def.tol) && s.target < 3) { if (!restSince) restSince = now; if (now - restSince > 1000) { dragging = false; matchNow(); } } else restSince = 0; }
    // ring and lamp
    ctx.save();
    ctx.strokeStyle = 'rgba(205,184,255,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(L.cx, L.cy, L.ringR, 0, TAU); ctx.stroke();
    for (let k = 0; k < 8; k += 1) { const q = lampPos(k * 45); ctx.fillStyle = 'rgba(227,200,255,0.7)'; ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, TAU); ctx.fill(); }
    ctx.restore();
    glow(ctx, L.cx, L.cy, L.moonR * 2.4, '#A47BDB', 0.1);
    drawMoon(ctx, L.cx, L.cy, L.moonR, ang, { glowAmt: 1 });
    const lp = lampPos();
    glow(ctx, lp.x, lp.y, 70 * S.u, '#FFC857', 0.5);
    drawLantern(ctx, lp.x, lp.y, O() === 'side' ? 28 : 24 * S.u, { lit: 1, t, need: 0, tag: false, ghost: false, sway: 0 });
    // the three wanted moons
    def.targets.forEach((tg, i) => {
      const p = thumbPos(i); const r = Math.min(thumbR(), 32 * S.u);
      const done = i < s.target; const cur = i === s.target;
      if (cur) glow(ctx, p.x, p.y, r * 2.2, '#FFE08A', 0.45 + 0.15 * Math.sin(t * 3));
      ctx.globalAlpha = done ? 0.6 : 1;
      drawMoon(ctx, p.x, p.y, r, tg, { glowAmt: 0.4 });
      ctx.globalAlpha = 1;
      if (done) { ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.x - 9, p.y + 2); ctx.lineTo(p.x - 2, p.y + 9); ctx.lineTo(p.x + 11, p.y - 8); ctx.stroke(); }
      if (cur) { ctx.strokeStyle = 'rgba(255,224,138,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.2, 0, TAU); ctx.stroke(); }
    });
    if (dragging || now - flash < 900) {
      const side = litSide(ang);
      pill(ctx, L.cx, L.cy + L.moonR + 30 * S.u, side === 'none' ? (angDiff(ang, 180) < 1 ? 'full' : 'new') : side === 'R' ? 'growing' : 'shrinking', { size: 16 });
    }
    fx.pulses = fx.pulses.filter((p) => now - p.t0 < p.dur);
    for (const p of fx.pulses) { const k = ((now - p.t0) % 1250) / 1250; ctx.strokeStyle = `rgba(255,224,138,${0.8 * (1 - k)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.85 + 0.25 * k), 0, TAU); ctx.stroke(); }
    if (fx.glow && now < fx.glow.until) glow(ctx, fx.glow.x, fx.glow.y, 60, '#FFE08A', 0.8);
    if (fx.wick && now > fx.wick.until) fx.wick = null;
    return true;
  }
  later(say_target, 2800);
  return {
    frame, down, move, up, compute,
    get state() { return s; },
    undo: undoLast, hint, idleHint, step: stepActions,
    wick: () => fx.wick,
    carrying: () => dragging,
    placedCount: () => s.target,
    rects: () => ({}),
    hits: () => { const lp = lampPos(); return [{ kind: 'item', id: 'lamp', x: lp.x, y: lp.y, label: 'Lamp on the ring round the moon' }]; },
    tapItem() {}, tapSocket() {}, destroy() { for (const id of timers) clearTimeout(id); timers.clear(); },
  };
}
