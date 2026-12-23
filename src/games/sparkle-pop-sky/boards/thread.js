// The thread board: stars asleep in bubbles, a thread of light drawn from star to star along the lines of a real
// constellation, and the Pole Star puzzle where two pointer stars measure out the gap. Rules live in puzzles/engines.js.
import { addLine, canFinish, canLine, hasEdge, isSolved, newState, nextLine, remaining, serialize, spoolsLeft, threadEnd, tracedKeys, edgeKey, undo } from '../puzzles/engines.js';
import { fitChart, nearestStar, pointerHit, pointerSolved, projectOnRay, toScreen } from '../charts.js';
import { drawBubbleShell, drawStar, pill } from '../art/bubble.js';
import { glow, flare } from '../art/glow.js';
import { TAU, clamp } from '../art/util.js';

export function createThreadBoard({ S, def, state, sfx, say, onChange, onSolved, actors, undoPoint }) {
  const isPointer = def.kind === 'pointer';
  let s = state || newState(def);
  let fit = null;
  let pos = {};
  let live = null; // { from, x, y, stretch }
  let pend = null; // a star chosen to begin a thread (tap-tap or drag start), no line yet
  let tapFrom = null;
  let downAt = null;
  let bloom = 0;
  let solvedFired = false;
  let solveTimer = null;
  let locked = false;
  // the solve is rechecked when the beat begins: an Undo during the bloom cancels it
  const solveSoon = () => {
    solveTimer = setTimeout(() => {
      solveTimer = null;
      if (isPointer ? s.done : isSolved(def, s)) { locked = true; onSolved?.(s); } else solvedFired = false;
    }, 1500);
  };
  const fx = { pulses: [], glow: null, wick: null, shiver: new Map(), openAt: new Map(), stuckSaid: false, solvedAt: 0, lines: new Map(), beadSay: null, wob: new Map() };
  let ray = null; // pointer puzzle: { t }
  let loosePos = []; // stars in the sky which are not part of the figure (a hunt)
  let guided = !def.hunt; // a hunt shows its dotted guide only after a hint
  const R = () => 26 * S.u;

  // boards with several threads keep a line above the chart for the 'Threads: n left' tag, clear of the top star
  const zoneFor = () => { const z = S.zones().chart; return def.spools > 1 && !isPointer ? { ...z, y: z.y + 40, h: z.h - 40 } : z; };
  function compute() {
    fit = fitChart(def.box, zoneFor(), S.phone || S.port ? 0.3 : 0.12);
    pos = {};
    for (const [id, p] of Object.entries(def.stars)) pos[id] = toScreen(fit, p);
    loosePos = (def.loose || []).map((p) => toScreen(fit, p));
    if (isPointer) { for (const [id, p] of Object.entries(def.lonely)) pos[id] = toScreen(fit, p); }
  }
  compute();
  const touchable = () => {
    const out = {};
    for (const id of isPointer ? def.touch : Object.keys(def.stars)) out[id] = pos[id];
    return out;
  };
  const traced = () => tracedKeys(s);
  const radius = () => Math.max(56, 50 * S.u);
  const chartUnitsFromRatio = (t) => {
    const A = pos[def.from]; const B = pos[def.through];
    const gap = Math.hypot(B.x - A.x, B.y - A.y);
    const ux = (B.x - A.x) / gap; const uy = (B.y - A.y) / gap;
    return { x: B.x + ux * gap * t, y: B.y + uy * gap * t, gap, ux, uy };
  };

  function change() { onChange?.(s); }
  function check() {
    if (solvedFired) return;
    if (isSolved(def, s)) {
      solvedFired = true; fx.solvedAt = performance.now(); bloom = 1;
      sfx.bloom(Object.keys(def.stars).length);
      solveSoon();
    }
  }
  function lineTo(from, to) {
    const c = canLine(def, s, from, to);
    if (!c.ok) return false;
    s = addLine(def, s, from, to);
    fx.lines.set(edgeKey(from, to), performance.now());
    fx.openAt.set(to, performance.now()); fx.openAt.set(from, fx.openAt.get(from) || performance.now());
    const k = Object.keys(def.stars).indexOf(to);
    sfx.threadStar(k);
    pend = null;
    change(); check();
    return true;
  }
  function afterLift() {
    if (solvedFired) return;
    const end = threadEnd(s);
    if (end && !canFinish(def, s)) {
      if (!fx.stuckSaid) { fx.stuckSaid = true; say('gen.stuck'); }
      sfx.stuck();
      const u = undoPoint?.();
      if (u) fx.wick = { x: u.x, y: u.y - 50, until: performance.now() + 2600, hop: true };
    }
  }

  // ------------------------------------------------------------ pointer puzzle
  function rayTipFromFinger(p) {
    const A = pos[def.from]; const B = pos[def.through];
    return clamp(projectOnRay(A, B, p).t, 0.2, 9);
  }
  function finishRay() {
    if (!ray) return;
    const t = ray.t;
    const hit = pointerHit(def, t);
    if (pointerSolved(def, t)) {
      solvedFired = true; fx.solvedAt = performance.now(); bloom = 1; s = { done: true };
      sfx.bloom(7);
      ray.locked = true;
      solveSoon();
    } else {
      if (hit) { fx.wob.set(hit, { t0: performance.now(), gaps: t }); sfx.softNo(); }
      ray = null;
    }
  }

  // ------------------------------------------------------------ input
  function down(p) {
    downAt = { x: p.x, y: p.y, moved: false };
    if (solvedFired || locked) return;
    const star = nearestStar(p, touchable(), radius());
    if (isPointer) {
      if (star === def.from || star === def.through) { ray = { t: ray?.t ?? 2 }; downAt.ray = true; fx.openAt.set(star, performance.now()); sfx.pick(); }
      else if (ray && Math.hypot(p.x - chartUnitsFromRatio(ray.t).x, p.y - chartUnitsFromRatio(ray.t).y) < 50) downAt.ray = true;
      S.wake();
      return;
    }
    if (!star) {
      // a star of the sky that is not in this figure: it wobbles and says so, once
      const lone = loosePos.length ? nearestStar(p, Object.fromEntries(loosePos.map((q, i) => [`loose${i}`, q])), radius()) : null;
      if (lone) { fx.shiver.set(lone, performance.now()); sfx.softNo(); if (!fx.looseSaid) { fx.looseSaid = true; say?.('p09.d'); } }
      downAt.empty = true; return;
    }
    const end = threadEnd(s);
    if (star === end) { live = { from: star, x: p.x, y: p.y, stretch: 1 }; pend = null; }
    else if (s.trails.length < def.spools) { live = { from: star, x: p.x, y: p.y, stretch: 1 }; pend = star; fx.openAt.set(star, performance.now()); sfx.pick(); }
    else if (tapSel && tapSel !== star && canLine(def, s, tapSel, star).ok) { /* tap-tap: this tap is the second star of a thread she has started */ }
    else { fx.shiver.set(star, performance.now()); sfx.softNo(); const u = undoPoint?.(); if (u) fx.wick = { x: u.x, y: u.y - 50, until: performance.now() + 2200, hop: true }; downAt.blocked = true; }
    tapFrom = star;
    S.wake();
  }
  function move(p) {
    if (!downAt) return;
    if (Math.hypot(p.x - downAt.x, p.y - downAt.y) > 10) downAt.moved = true;
    if (isPointer) { if (downAt.ray && ray && !ray.locked) { ray.t = rayTipFromFinger(p); } return; }
    if (!live) return;
    live.x = p.x; live.y = p.y;
    const near = nearestStar(p, pos, radius());
    live.stretch = 1;
    if (near && near !== live.from) {
      if (canLine(def, s, live.from, near).ok) { if (lineTo(live.from, near)) { live = { from: near, x: p.x, y: p.y, stretch: 1 }; } }
      else if (!hasEdge(def, live.from, near)) live.stretch = 1.6;
    }
  }
  function up(p) {
    const wasMoved = downAt?.moved;
    const d = downAt; downAt = null;
    if (!d) return;
    if (isPointer) {
      if (d.ray && ray && !ray.locked) { if (wasMoved) finishRay(); }
      else if (!d.ray && ray && !ray.locked && !wasMoved) {
        // tap along the line: the tip goes there; a tap on the tip lets go
        const t = rayTipFromFinger(p);
        const tip = chartUnitsFromRatio(ray.t);
        if (Math.hypot(p.x - tip.x, p.y - tip.y) < 40) finishRay(); else ray.t = t;
      } else if (d.ray && !wasMoved && ray && !ray.locked) { /* a tap on a pointer star shows the line */ }
      return;
    }
    if (solvedFired) return;
    if (!wasMoved && tapFrom && !d.blocked) {
      // tap-tap
      const star = nearestStar(p, touchable(), radius());
      if (star && tapSel && tapSel !== star && canLine(def, s, tapSel, star).ok) { lineTo(tapSel, star); tapSel = star; live = null; afterLift(); return; }
      if (star) { tapSel = star; if (!threadEnd(s) || threadEnd(s) !== star) pend = star; fx.openAt.set(star, performance.now()); }
      live = null; return;
    }
    if (!wasMoved && downAt === null && !tapFrom) { tapSel = null; pend = null; }
    live = null;
    tapFrom = null;
    if (wasMoved) { tapSel = null; afterLift(); }
  }
  let tapSel = null;

  // ------------------------------------------------------------ hints, steps
  const nextMove = () => (isPointer ? null : nextLine(def, s));
  function stepActions() {
    if (isSolved(def, s) || s.done) return [];
    if (isPointer) {
      const A = pos[def.from]; const B = pos[def.through];
      const tip = chartUnitsFromRatio(def.solution.ratio);
      return [{ type: 'path', points: [{ x: A.x, y: A.y }, { x: B.x, y: B.y }, { x: tip.x, y: tip.y }] }];
    }
    const n = nextMove();
    if (!n) return [];
    if (n.take) { const u = undoPoint?.(); return u ? [{ type: 'tap', x: u.x, y: u.y }] : []; }
    return [{ type: 'path', points: [{ x: pos[n.from].x, y: pos[n.from].y }, { x: pos[n.to].x, y: pos[n.to].y }] }];
  }
  function hint(level) {
    const now = performance.now();
    guided = true;
    if (isPointer) {
      const B = pos[def.through];
      const tip = chartUnitsFromRatio(def.solution.ratio);
      if (level === 1) fx.pulses.push({ x: B.x, y: B.y, r: 60, t0: now, dur: 2500 });
      if (level === 2) { fx.glow = { x: tip.x, y: tip.y, until: now + 3000 }; fx.wick = { x: tip.x, y: tip.y - 40, until: now + 3000 }; }
      if (level >= 3) {
        // the first time, the thread only slides half way along the line; pressed again, it goes to the Pole Star
        const half = def.solution.ratio / 2;
        if (!ray || ray.t < half - 0.2) { ray = { t: half }; fx.wick = { x: tip.x, y: tip.y - 40, until: now + 3000 }; return 'moved'; }
        ray = { t: def.solution.ratio }; finishRay(); return 'moved';
      }
      return 'shown';
    }
    const n = nextMove();
    if (!n) return null;
    if (n.take) { if (level >= 3) undoLast(); else { const u = undoPoint?.(); if (u) fx.wick = { x: u.x, y: u.y - 50, until: now + 2600, hop: true }; } return 'shown'; }
    const a = pos[n.from]; const b = pos[n.to];
    if (level === 1) fx.pulses.push({ x: a.x, y: a.y, r: 56, t0: now, dur: 2500 });
    if (level === 2) { fx.glow = { x: a.x, y: a.y, until: now + 3000 }; fx.wick = { x: a.x, y: a.y - 40, until: now + 3000 }; }
    if (level >= 3) { lineTo(n.from, n.to); fx.wick = { x: b.x, y: b.y - 40, until: now + 1500 }; return 'moved'; }
    return 'shown';
  }
  function idleHint() {
    const n = nextMove();
    if (isPointer) { const B = pos[def.through]; fx.wick = { x: B.x, y: B.y - 50, until: performance.now() + 2400, hop: true }; return; }
    if (!n || n.take) return;
    const a = pos[n.from];
    fx.wick = { x: a.x, y: a.y - 50, until: performance.now() + 2400, hop: true };
  }
  function undoLast() {
    if (locked) return false;
    if (isPointer) { if (solvedFired) return false; ray = null; return false; }
    let r = undo(def, s);
    if (!r) return false;
    // when the thread is stuck, one press takes back every line back to the last place from which it could still be finished
    for (let k = 0; k < 24 && !canFinish(def, r.s); k += 1) { const q = undo(def, r.s); if (!q) break; r = q; }
    s = r.s; solvedFired = false; live = null; pend = null; tapSel = null; bloom = 0;
    if (solveTimer) { clearTimeout(solveTimer); solveTimer = null; }
    sfx.bell(659.25, { dur: 0.3, gain: 0.03, soft: true });
    change();
    return true;
  }

  // ------------------------------------------------------------ drawing
  function thread(ctx, a, b, t, a0 = 1, sag = 0.12, stretch = 1) {
    const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2 + Math.hypot(b.x - a.x, b.y - a.y) * sag;
    const path = () => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, b.x, b.y); };
    ctx.save();
    ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    const u = S.u;
    ctx.globalAlpha = a0;
    ctx.strokeStyle = 'rgba(255,184,107,0.18)'; ctx.lineWidth = 14 * u; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,217,138,0.5)'; ctx.lineWidth = 7 * u; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,224,0.95)'; ctx.lineWidth = 2.4 * u; path(); ctx.stroke();
    ctx.setLineDash([24, 90]); ctx.lineDashOffset = -(S.reduced ? 0 : t * 60);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3 * u; path(); ctx.stroke();
    ctx.restore();
    void stretch;
  }

  function drawStarNode(ctx, id, p, t, now, open) {
    const r = R();
    const sh = fx.shiver.get(id); const dx = sh && now - sh < 500 ? Math.sin((now - sh) * 0.06) * 6 : 0;
    const ot = fx.openAt.get(id);
    const k = open ? Math.min(1, ((ot ? now - ot : 400) / 400)) : 0;
    const x = p.x + dx; const y = p.y;
    const end = threadEnd(s) === id && !isSolved(def, s);
    const dim = end && !canFinish(def, s);
    if (open || k > 0) {
      glow(ctx, x, y, r * (2.2 + bloom * 0.5), '#FFC857', (0.35 + 0.4 * k) * (dim ? 0.4 : 1));
      drawStar(ctx, x, y, r * 1.05, { t, awake: k });
      flare(ctx, x, y, r * (1.4 + bloom), 0.5 * k, '#FFF1C8', t * 0.1);
    } else {
      // a sleeping star still gives off a little warm light, so it reads against trees and snow
      glow(ctx, x, y, r * 1.9, '#FFC857', 0.3);
      drawStar(ctx, x, y, r * 0.8, { t, awake: 0.45, a: 0.8 });
    }
    drawBubbleShell(ctx, x, y, r * (1 + (1 - k) * 0.15), { t, seed: id.length, alpha: 1 - 0.55 * k, halo: 0 });
    if (end || tapSel === id) { ctx.strokeStyle = dim ? 'rgba(160,150,200,0.7)' : 'rgba(255,224,138,0.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r * 1.5 + Math.sin(t * 4) * 2, 0, TAU); ctx.stroke(); }
  }

  function frame(ctx, dt, t, now) {
    const z = S.zones().chart;
    if (!fit || Math.abs(fit.ox - fitChart(def.box, zoneFor(), S.phone || S.port ? 0.3 : 0.12).ox) > 0.5) compute();
    const stars = def.stars;
    const ghost = (a, b) => { ctx.save(); ctx.setLineDash([3, 10]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(232,220,255,0.85)'; ctx.lineWidth = 3.6 * S.u; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore(); };
    if (isPointer) return framePointer(ctx, t, now, ghost);
    if (guided) for (const [a, b] of def.edges) ghost(pos[a], pos[b]);
    const tr = traced();
    for (const [a, b] of def.edges) if (tr.has(edgeKey(a, b))) { const f = fx.lines.get(edgeKey(a, b)); thread(ctx, pos[a], pos[b], t, f ? Math.min(1, (now - f) / 200 + 0.2) : 1, 0.0); }
    if (live && downAt) {
      const a = pos[live.from];
      const dx = live.x - a.x; const dy = live.y - a.y;
      thread(ctx, a, { x: a.x + dx * live.stretch, y: a.y + dy * live.stretch }, t, 0.9, 0.1);
    }
    const open = new Set([...tr].flatMap((k) => k.split('|')));
    if (pend) open.add(pend);
    if (tapSel) open.add(tapSel);
    if (solvedFired) Object.keys(stars).forEach((id) => open.add(id));
    for (const id of Object.keys(stars)) drawStarNode(ctx, id, pos[id], t, now, open.has(id));
    loosePos.forEach((q, i) => drawStarNode(ctx, `loose${i}`, q, t, now, false));
    if (solvedFired) {
      bloom = Math.max(0, bloom - dt / 2400);
      const names = Object.values(pos);
      const cx = names.reduce((m, p) => m + p.x, 0) / names.length; const top = Math.min(...names.map((p) => p.y));
      const k = Math.min(1, (now - fx.solvedAt) / 800);
      ctx.globalAlpha = k; pill(ctx, cx, top - 30 - (1 - k) * -12 - 10, def.name, { size: 22, font: 'Comfortaa' }); ctx.globalAlpha = 1;
    } else if (def.spools > 1) {
      const left = spoolsLeft(def, s) + (pend && s.trails.length < def.spools ? 0 : 0);
      pill(ctx, z.x + z.w / 2, z.y + 12, `Threads: ${Math.max(0, left)} left`, { size: 16 });
    }
    drawFx(ctx, t, now);
    return true;
  }

  function drawFx(ctx, t, now) {
    fx.pulses = fx.pulses.filter((p) => now - p.t0 < p.dur);
    for (const p of fx.pulses) { const k = ((now - p.t0) % 1250) / 1250; ctx.strokeStyle = `rgba(255,224,138,${0.8 * (1 - k)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.7 * k), 0, TAU); ctx.stroke(); }
    if (fx.glow && now < fx.glow.until) glow(ctx, fx.glow.x, fx.glow.y, 70, '#FFE08A', 0.7);
    if (fx.wick && now > fx.wick.until) fx.wick = null;
  }

  function framePointer(ctx, t, now, ghost) {
    const names = Object.keys(def.stars);
    // the Dipper is picture; its lines are a quiet thread
    const dip = [['alkaid', 'mizar'], ['mizar', 'alioth'], ['alioth', 'megrez'], ['megrez', 'phecda'], ['phecda', 'merak'], ['merak', 'dubhe'], ['dubhe', 'megrez']];
    for (const [a, b] of dip) { ctx.save(); ctx.globalAlpha = 0.55; thread(ctx, pos[a], pos[b], t, 0.55, 0); ctx.restore(); }
    for (const id of names) {
      const touch = def.touch.includes(id);
      glow(ctx, pos[id].x, pos[id].y, R() * 2, '#FFC857', touch ? 0.5 : 0.28);
      drawStar(ctx, pos[id].x, pos[id].y, R() * (touch ? 1.1 : 0.85), { t, awake: 1 });
      if (touch) { ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(pos[id].x, pos[id].y, R() * 1.6 + Math.sin(t * 3) * 2, 0, TAU); ctx.stroke(); }
    }
    for (const [id, p] of Object.entries(def.lonely)) {
      const q = pos[id];
      const w = fx.wob.get(id);
      const dx = w && now - w.t0 < 600 ? Math.sin((now - w.t0) * 0.05) * 6 : 0;
      const open = (solvedFired && id === def.answer);
      drawStar(ctx, q.x + dx, q.y, R() * 0.85, { t, awake: open ? 1 : 0.3, a: open ? 1 : 0.6 });
      drawBubbleShell(ctx, q.x + dx, q.y, R() * (open ? 1.3 : 1), { t, seed: id.length, alpha: open ? 0.4 : 1 });
      if (w && now - w.t0 < 2000) pill(ctx, q.x, q.y + R() * 1.5 + 16, `about ${Math.round(w.gaps)} gaps`, { size: 16 });
      void p;
    }
    if (ray) {
      const A = pos[def.from]; const B = pos[def.through];
      const tip = chartUnitsFromRatio(ray.t);
      thread(ctx, A, tip, t, 1, 0);
      for (let k = 1; k <= Math.floor(ray.t) + 1; k += 1) {
        const q = chartUnitsFromRatio(k);
        if (k > ray.t + 0.01) break;
        ctx.fillStyle = '#FFE08A'; ctx.beginPath(); ctx.arc(q.x, q.y, 9, 0, TAU); ctx.fill();
        ctx.fillStyle = '#4A2E6B'; ctx.font = '700 12px Andika, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(k), q.x, q.y + 4);
      }
      glow(ctx, tip.x, tip.y, 30, '#FFE08A', 0.8);
      pill(ctx, tip.x, tip.y - 34, `about ${Math.round(ray.t)} gaps`, { size: 16 });
      void B;
    }
    if (solvedFired) { const pq = pos[def.answer]; glow(ctx, pq.x, pq.y, 80, '#FFE08A', 0.7); const k = Math.min(1, (now - fx.solvedAt) / 800); ctx.globalAlpha = k; pill(ctx, pq.x, pq.y - 50, 'Polaris, the Pole Star', { size: 20, font: 'Comfortaa' }); ctx.globalAlpha = 1; }
    drawFx(ctx, t, now);
    return true;
  }

  return {
    frame, down, move, up, compute,
    get state() { return s; },
    undo: undoLast, hint, idleHint, step: stepActions,
    wick: () => fx.wick,
    carrying: () => Boolean(downAt && (live || ray)),
    placedCount: () => (isPointer ? (solvedFired ? 1 : 0) : s.trails.reduce((n, t) => n + t.length - 1, 0)),
    solved: () => solvedFired,
    rects: () => ({}),
    hits: () => Object.entries(touchable()).map(([id, p]) => ({ kind: 'item', id, x: p.x, y: p.y, label: `Star ${id}` })),
    tapItem(id) { if (!isPointer && !locked && !solvedFired) { tapSel = id; pend = id; fx.openAt.set(id, performance.now()); } },
    tapSocket() {},
    destroy() { if (solveTimer) clearTimeout(solveTimer); solveTimer = null; locked = true; },
  };
}
