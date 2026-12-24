// The carry board: bubbles drift in a pool and are carried, by drag or by tap and tap, to sockets (lanterns, a lens,
// gap lanterns, paper lanterns, hooks on a string, slots in a ring, bridge lanterns). One board for every carry
// kind: the rules are in puzzles/engines.js, this file only draws, moves and listens.
import { SCENES, oriOf, rect as rectOf } from '../layout.js';
import { canPlace, contents, isSolved, items, moonLinks, newState, payload, place, repeats, socketOf, sockets, take, totals, undo } from '../puzzles/engines.js';
import { nextStep } from '../puzzles/solve.js';
import { nameOf, lightCss, lightRgb, vec } from '../colors.js';
import { drawBubbleShell, drawSpark, drawStar, pill, sparkLayout } from '../art/bubble.js';
import { drawLantern, slotLayout } from '../art/lantern.js';
import { drawLens, drawMoon, drawPaint, drawLightDisc } from '../art/moonart.js';
import { glow } from '../art/glow.js';
import { branch } from '../art/places.js';
import { hashStr, rng, TAU, clamp } from '../art/util.js';
import { PHASE_NAMES } from '../moon.js';
import { LINES } from '../story.js';

const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const FLY = 420;

export function createCarryBoard({ S, def, state, sfx, say, onChange, onSolved, onFirstUndo, actors, hudRects }) {
  let s = state || newState(def);
  let L = null;
  const O = () => oriOf(S);
  const fx = { rings: [], parts: [], pulses: [], flick: new Map(), glare: 0, click: 0, litAt: new Map() };
  const bubs = new Map(); // item -> bubble
  let carried = null;
  let selected = null;
  let downAt = null;
  let glowItem = null;
  let said = new Set();
  let solvedFired = false;
  let solveTimer = null;
  let locked = false; // once the solved beat has begun the board no longer moves
  let lastSolvedAt = 0;
  let spawnId = 0;
  let wickAt = null;
  const gliding = new Map(); // item -> end time (the socket draws it only after the glide)

  const isSupply = Boolean(def.supply);
  const u = () => S.u;

  // ---------------------------------------------------------------- layout
  function grid(r, n, port) {
    const cols = port && !S.phone && n > 2 ? 2 : n;
    const rows = Math.ceil(n / cols);
    const cw = r.w / cols; const ch = r.h / rows;
    return { cols, rows, cw, ch, at: (i) => ({ x: r.x + (i % cols + 0.5) * cw, y: r.y + (Math.floor(i / cols) + 0.5) * ch }) };
  }
  function compute() {
    const W = S.W; const H = S.H; const o = O(); const U = u();
    const sc = SCENES;
    let layout;
    let poolR; let bubR = 40 * U; let anchors = [];
    const socks = [];
    if (def.kind === 'bond') {
      const R = rectOf(sc.bond[o].lanterns, W, H);
      poolR = rectOf(sc.bond[o].pool, W, H);
      const n = def.lanterns.length;
      const g = grid(R, n, S.port);
      const r = Math.min(78 * U, g.cw * 0.4, g.ch / 3.5);
      const br = branch(W, H, S.port);
      for (let i = 0; i < n; i += 1) {
        const c = g.at(i);
        socks.push({ id: i, x: c.x, y: c.y - (g.rows > 1 && S.port ? 0 : 0), r, anchorY: br.y(c.x) + (Math.floor(i / g.cols) ? H * 0.2 : 0), hit: r * 1.3 + 30 });
      }
      layout = { fountain: isSupply ? rectOf(sc.bond[o].fountain, W, H) : null };
    } else if (def.kind === 'light' && def.mode === 'add') {
      const R = rectOf(sc.lens[o].lens, W, H);
      poolR = rectOf(sc.lens[o].pool, W, H);
      const r = Math.min(110 * U, R.w / 2 * 0.9, R.h / 2 * 0.78);
      socks.push({ id: 0, x: R.x + R.w / 2, y: R.y + R.h / 2 - 8, r, hit: r + 56 });
    } else if (def.kind === 'light' && def.mode === 'garland') {
      const R = rectOf(sc.garland[o].garland, W, H);
      poolR = rectOf(sc.garland[o].pool, W, H);
      const cell = R.w / def.row.length;
      const r = Math.min(cell * 0.4, 62 * U);
      def.row.forEach((_, i) => {
        const x = R.x + (i + 0.5) * cell;
        const sag = Math.sin(((i + 0.5) / def.row.length) * Math.PI) * R.h * 0.22;
        // on a narrow phone every other lantern hangs lower on its cord, so the colour words under them never touch
        const drop = S.phone && i % 2 ? R.h * 0.3 : 0;
        const sy = R.y + R.h * 0.4 + sag - r * 1.2;
        socks.push({ id: i, x, y: R.y + R.h * 0.4 + sag + drop, sy, r, hit: r + 40, fixed: !def.gaps.includes(i) });
      });
    } else if (def.kind === 'light') {
      const R = rectOf(sc.paint[o].lanterns, W, H);
      poolR = rectOf(sc.paint[o].pool, W, H);
      const g = grid(R, 3, false);
      const r = Math.min(70 * U, g.cw * 0.32, g.ch / 3.6);
      for (let i = 0; i < 3; i += 1) { const c = g.at(i); socks.push({ id: i, x: c.x, y: c.y - r * 0.1, r, hit: r * 1.4 + 30 }); }
    } else if (def.kind === 'bridge') {
      const b = sc.bridge[o];
      poolR = rectOf(b.pool, W, H);
      [b.l1, b.l2, b.l3].forEach((fr, i) => {
        const R = rectOf(fr, W, H);
        const r = Math.min(R.w * (S.phone ? 0.32 : 0.42), R.h / 3.3);
        socks.push({ id: i, x: R.x + R.w / 2, y: R.y + R.h * 0.42, r, hit: r * 1.35 + 24 });
      });
    } else if (def.mode === 'order') {
      const R = rectOf(sc.moonOrder[o].string, W, H);
      poolR = rectOf(sc.moonOrder[o].pool, W, H);
      const n = def.slots.length;
      const r = Math.min(46 * U, R.w / n * 0.42);
      for (let i = 0; i < n; i += 1) {
        const x = R.x + (i + 0.5) * (R.w / n);
        socks.push({ id: i, x, y: R.y + R.h * 0.55 + Math.sin(((i + 0.5) / n) * Math.PI) * R.h * 0.18, r, hit: r + 44 });
      }
    } else {
      const R = rectOf(sc.moonRing[o].ring, W, H);
      poolR = rectOf(sc.moonRing[o].pool, W, H);
      const cx = R.x + R.w / 2; const cy = R.y + R.h / 2;
      const sr = Math.min(44 * U, Math.min(R.w, R.h) * 0.12);
      const rr = Math.min(R.w, R.h) / 2 - sr - 6;
      for (let k = 0; k < 8; k += 1) {
        const a = (k * 45 * Math.PI) / 180;
        socks.push({ id: k, x: cx + Math.sin(a) * rr, y: cy - Math.cos(a) * rr, r: sr, hit: sr + 34, fixed: def.given[k] !== undefined });
      }
      layout = { ring: { cx, cy, r: rr } };
    }
    // a socket is a finger wide at least: 60 px, or 56 on a phone on its side
    { const minR = O() === 'side' ? 28 : 30; for (const k of socks) if (k.r < minR) { k.hit += minR - k.r; k.r = minR; } }
    // bubble radius by kind
    if (def.kind === 'bond') bubR = 34 * U;
    else if (def.kind === 'light') bubR = 40 * U;
    else if (def.kind === 'bridge') bubR = 36 * U;
    else bubR = 42 * U;
    bubR = Math.max(O() === 'side' ? 28 : 32, bubR);
    L = { socks, poolR, bubR, ...(layout || {}) };
    // homes
    const list = isSupply ? [] : items(def).map((_, i) => i).filter((i) => !(s.placed.some((p) => p[0] === i)));
    const all = isSupply ? [] : items(def).map((_, i) => i);
    // bubbles keep clear of one another, of the figures and of the buttons that sit in the pool's corners
    const avoid = [...(actors ? ['audrey', 'nell', 'traveller', 'travellers', 'boat', 'tristan', 'parents'].map((k) => actors.rect(k)).filter(Boolean) : []), ...(hudRects?.() || [])];
    L.avoid = avoid;
    const spots = poolSpots(all.length, L.poolR, bubR, hashStr(def.id), avoid);
    all.forEach((i, k) => {
      const b = bubs.get(i) || { item: i, x: spots[k][0], y: spots[k][1], vx: 0, vy: 0, ph: (k * 1.7) % TAU, shiver: 0 };
      b.hx = spots[k][0]; b.hy = spots[k][1];
      if (!bubs.has(i)) bubs.set(i, b);
      else if (!carried || carried.item !== i) { /* keep floating to the new home */ }
    });
    void list;
  }

  /**
   * Homes for the pool's bubbles: seeded, so the same board always looks the same, but never closer than a bubble
   * and a half-width of air, and never under a figure or a button. A tidy grid takes over if the pool is too small.
   */
  function poolSpots(n, R, r, seed, avoid = []) {
    const rnd = rng(seed);
    const x0 = R.x + r; const y0 = R.y + r; const w = Math.max(1, R.w - 2 * r); const h = Math.max(1, R.h - 2 * r);
    const blocked = (x, y) => avoid.some((a) => x > a.x - r * 0.6 && x < a.x + a.w + r * 0.6 && y > a.y - r * 0.6 && y < a.y + a.h + r * 0.6);
    for (let gap = 22; gap >= 4; gap -= 6) {
      const minD = 2 * r + gap;
      const out = [];
      for (let i = 0; i < n; i += 1) {
        let best = null; let bd = -1;
        for (let k = 0; k < 160; k += 1) {
          const p = [x0 + rnd() * w, y0 + rnd() * h];
          if (blocked(p[0], p[1])) continue;
          const d = out.reduce((m, q) => Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1])), 1e9);
          if (d > bd) { bd = d; best = p; }
          if (d >= minD * 1.35) break;
        }
        if (!best || bd < minD) break;
        out.push(best);
      }
      if (out.length === n) return out;
    }
    // a grid, ignoring the figures: every bubble can still be reached
    const cols = Math.max(1, Math.floor(R.w / (2 * r + 6)));
    const rows = Math.ceil(n / cols);
    return Array.from({ length: n }, (_, i) => [R.x + ((i % cols) + 0.5) * (R.w / Math.min(cols, n)), R.y + (Math.floor(i / cols) + 0.5) * (R.h / rows)]);
  }

  // ---------------------------------------------------------------- helpers
  const sockById = (id) => L.socks.find((k) => k.id === id);
  const sparksIn = (sock) => contents(s, sock.id).reduce((n, i) => n + (def.kind === 'bond' ? payload(def, i) : def.kind === 'bridge' ? def.bubbles[i].n : 0), 0);
  const visibleItems = (sockId, now) => contents(s, sockId).filter((i) => !(gliding.get(i) > now));
  const bubbleOf = (i) => bubs.get(i);
  const lightOf = (i) => (def.kind === 'bridge' ? vec(def.bubbles[i].l) : def.kind === 'light' && def.mode !== 'paint' ? payload(def, i) : null);
  const ringAdd = (x, y, r, color = '#FFE08A') => fx.rings.push({ x, y, r, t0: performance.now(), color });
  const sound = {
    placed(item, sockId, n) {
      const sk = sockById(sockId);
      if (def.kind === 'bond') for (let k = 1; k <= payload(def, item); k += 1) sfx.spark(sparksIn(sk) - payload(def, item) + k, (k - 1) * 0.09 + 0.2);
      else if (def.kind === 'light' && def.mode !== 'paint') sfx.light(payload(def, item));
      else if (def.kind === 'bridge') sfx.light(vec(def.bubbles[item].l));
      else if (def.kind === 'moon') sfx.moonMatch(payload(def, item) / 2);
      else sfx.bell(880, { dur: 0.3, gain: 0.04 });
      void n;
    },
  };

  function itemPos(i) {
    const b = bubs.get(i);
    return b ? { x: b.x, y: b.y } : null;
  }

  // ---------------------------------------------------------------- moves
  function commitPlace(item, sockId, from, { fromFinger = false } = {}) {
    const c = canPlace(def, s, item, sockId);
    if (!c.ok) return c;
    const sk = sockById(sockId);
    const b = bubs.get(item) || { item, x: from.x, y: from.y, vx: 0, vy: 0, ph: 0, shiver: 0, hx: from.x, hy: from.y };
    s = place(def, s, item, sockId);
    gliding.set(item, performance.now() + FLY);
    fx.glide = (fx.glide || []).filter((g) => g.item !== item);
    fx.glide.push({ item, from: { x: from.x, y: from.y }, to: { x: sk.x, y: sk.y }, t0: performance.now(), dur: FLY, color: b });
    setTimeout(() => { ringAdd(sk.x, sk.y, sk.r * 0.9); sound.placed(item, sockId); fx.litAt.set(sockId, performance.now()); }, FLY - 80);
    if (!isSupply) b.placedFlag = true;
    carried = carried?.item === item ? null : carried;
    selected = null;
    afterChange(fromFinger);
    return { ok: true };
  }

  function afterChange() {
    onChange?.(s);
    if (isSolved(def, s)) {
      if (solvedFired) return;
      solvedFired = true;
      lastSolvedAt = performance.now();
      // the board is checked again when the timer fires: an Undo or a take-back in the glide cancels the solve
      solveTimer = setTimeout(() => {
        solveTimer = null;
        if (isSolved(def, s)) { locked = true; carried = null; selected = null; onSolved?.(s); } else solvedFired = false;
      }, FLY + 500);
    } else {
      solvedFired = false;
      if (solveTimer) { clearTimeout(solveTimer); solveTimer = null; }
      stuckCheck();
    }
  }

  /** Nothing left that can go anywhere, and the board is not finished: say so, once, kindly. */
  function stuckCheck() {
    if (locked) return;
    if (def.kind === 'bond' && def.distinct && repeats(def, s).some(Boolean)) sayOnce('same', 'p04.same');
    const free = L.socks.filter((k) => !k.fixed);
    const pieces = isSupply ? def.supply.sizes.map((_, i) => i) : items(def).map((_, i) => i).filter((i) => !s.placed.some((q) => q[0] === i));
    const any = pieces.some((i) => free.some((k) => canPlace(def, s, i, k.id).ok));
    if (!any && s.placed.length) sayOnce('gap', LINES[`${def.id}.gap`] ? `${def.id}.gap` : 'gen.gap');
  }

  function takeBack(item, sockId, toPoint) {
    const sk = sockById(sockId);
    s = take(def, s, item, isSupply ? sockId : undefined);
    gliding.delete(item);
    if (!isSupply) {
      const b = bubs.get(item);
      if (b) { b.x = sk.x; b.y = sk.y; b.vx = 0; b.vy = -40; if (toPoint) { b.hx = toPoint.x; b.hy = toPoint.y; } }
    }
    ringAdd(sk.x, sk.y, sk.r * 0.7, '#CDB8FF');
    afterChange();
  }

  function sayOnce(key, id) { if (!said.has(key)) { said.add(key); say(id); } }

  function reason(sockId, why) {
    fx.flick.set(sockId, { t0: performance.now(), why });
    if (why === 'glare') { fx.glare = performance.now(); sayOnce('big', 'p06.big'); }
    if (why === 'full') sayOnce('nofit', 'gen.nofit');
    if (why === 'clasp') sayOnce('clasp', 'gen.clasp');
    sfx.softNo();
  }

  function nearestSocket(p, item, onlyOk = true) {
    let best = null; let bd = 1e9;
    for (const k of L.socks) {
      if (k.fixed) continue;
      const d = Math.hypot(k.x - p.x, k.y - p.y);
      if (d <= k.hit && d < bd) {
        if (onlyOk && !canPlace(def, s, item, k.id).ok) continue;
        bd = d; best = k;
      }
    }
    return best;
  }
  function anySocketNear(p) {
    let best = null; let bd = 1e9;
    for (const k of L.socks) { if (k.fixed) continue; const d = Math.hypot(k.x - p.x, k.y - p.y); if (d <= k.hit && d < bd) { bd = d; best = k; } }
    return best;
  }

  // ---------------------------------------------------------------- pointer
  function pick(p, { force = false } = {}) {
    // chips of the fountain
    if (isSupply && L.chips) {
      for (const c of L.chips) {
        if (Math.hypot(c.x - p.x, c.y - p.y) <= c.r + 16) {
          const id = `n${++spawnId}`;
          const b = { item: c.item, id, x: c.x, y: c.y, vx: 0, vy: 0, ph: 0, shiver: 0, hx: c.x, hy: c.y, supply: true };
          carried = { b, item: c.item, dx: 0, dy: 0, from: { x: c.x, y: c.y }, fromSock: null, fromChip: true };
          return true;
        }
      }
    }
    // a loose bubble, topmost (last drawn) first
    let hit = null;
    for (const b of [...bubs.values()].reverse()) {
      if (s.placed.some((q) => q[0] === b.item) && !isSupply) continue;
      if (Math.hypot(b.x - p.x, b.y - p.y) <= L.bubR + 14 * u()) { hit = b; break; }
    }
    if (hit) {
      carried = { b: hit, item: hit.item, dx: hit.x - p.x, dy: hit.y - p.y, from: { x: hit.x, y: hit.y }, fromSock: null };
      sfx.pick();
      return true;
    }
    // a socket with something in it: take the last piece back
    const k = anySocketNear(p);
    // (a press while a bubble is chosen belongs to tap-tap: it places the chosen one, see up())
    if ((force || selected == null) && k && contents(s, k.id).length && Math.hypot(k.x - p.x, k.y - p.y) <= k.r * 1.2 + 20) {
      const list = contents(s, k.id);
      const item = list[list.length - 1];
      if (def.kind === 'moon' && def.mode === 'ring' && k.fixed) return false;
      s = take(def, s, item, isSupply ? k.id : undefined);
      gliding.delete(item);
      const home = isSupply ? { x: k.x, y: k.y } : { x: bubs.get(item).hx, y: bubs.get(item).hy };
      let b = bubs.get(item);
      if (isSupply) { b = { item, id: `n${++spawnId}`, x: k.x, y: k.y, vx: 0, vy: 0, ph: 0, shiver: 0, hx: k.x, hy: k.y, supply: true }; } else { b.x = k.x; b.y = k.y; }
      carried = { b, item, dx: 0, dy: 0, from: { x: home.x, y: home.y }, fromSock: k.id, fromSockPos: { x: k.x, y: k.y } };
      ringAdd(k.x, k.y, k.r * 0.7, '#CDB8FF');
      sfx.pick();
      afterChange();
      return true;
    }
    return false;
  }

  function down(p) {
    downAt = { x: p.x, y: p.y, moved: false };
    fx.lastFinger = p;
    if (locked || carried) return;
    const picked = pick(p);
    if (!picked) {
      // tap on empty sky with a selected bubble over a socket is handled on up
      downAt.empty = true;
    }
    S.wake();
  }
  function move(p) {
    fx.lastFinger = p;
    if (!downAt || locked) return;
    if (!downAt.moved && Math.hypot(p.x - downAt.x, p.y - downAt.y) > 10) {
      downAt.moved = true;
      // a drag that starts on a filled socket takes its last piece out even while a bubble is chosen
      if (!carried && downAt.empty && selected != null && pick({ x: downAt.x, y: downAt.y }, { force: true })) { selected = null; downAt.empty = false; }
    }
    if (carried) {
      carried.finger = p;
      carried.speed = Math.hypot((p.x - (carried.lx ?? p.x)), (p.y - (carried.ly ?? p.y)));
      carried.lx = p.x; carried.ly = p.y;
    }
    S.wake();
  }
  function up(p) {
    if (!downAt || locked) { downAt = null; return; }
    const wasMoved = downAt.moved;
    const dp = downAt;
    downAt = null;
    fx.lastFinger = null;
    const finger = p || fx.lastFinger || { x: dp.x, y: dp.y };
    if (carried) {
      const c = carried;
      carried = null;
      if (!wasMoved && !c.fromSock && !c.fromChip) {
        // a tap on a bubble: select it (tap-tap), or place the selected one here if this is a different bubble
        if (selected === c.item) selected = null; else selected = c.item;
        c.b.vx = 0; c.b.vy = 0;
        sfx.pick();
        S.wake();
        return;
      }
      if (!wasMoved && c.fromChip) {
        // tap a fountain chip: select that size; a tap on a lantern then places it
        selected = { chip: c.item };
        return;
      }
      if (!wasMoved && c.fromSock != null) {
        // a tap on a placed piece: it is back in the pool, floating out
        if (isSupply) { /* the blown bubble just goes away softly */ return; }
        const b = c.b; b.vx = 0; b.vy = -60; return;
      }
      release(c, finger);
      return;
    }
    // tap with nothing carried: tap-tap
    if (!wasMoved) {
      const k = anySocketNear(finger);
      if (selected != null && k) {
        const item = typeof selected === 'object' ? selected.chip : selected;
        const b = typeof selected === 'object' ? { x: finger.x, y: finger.y } : bubs.get(item);
        const r = canPlace(def, s, item, k.id);
        if (r.ok) commitPlace(item, k.id, { x: b.x, y: b.y });
        else { reason(k.id, r.why); if (b.shiver !== undefined) b.shiver = 1; }
        return;
      }
      if (k && !contents(s, k.id).length) selected = selected && typeof selected !== 'object' ? selected : selected;
      selected = null;
    }
  }

  function release(c, finger) {
    const item = c.item;
    const near = anySocketNear(finger);
    const target = near ? nearestSocket(finger, item) : null;
    const b = c.b;
    if (target) {
      // for a supply bubble, the piece is created in the socket
      commitPlace(item, target.id, { x: b.x, y: b.y }, { fromFinger: true });
      return;
    }
    if (near) {
      const r = canPlace(def, s, item, near.id);
      reason(near.id, r.why || 'full');
      if (isSupply || c.fromChip) { return; }
      b.shiver = 1;
      b.vx = 0; b.vy = 0;
      b.returnAt = performance.now() + 700;
      b.hold = { x: near.x, y: near.y - near.r - 18 };
      return;
    }
    if (isSupply) { return; } // a fountain bubble let go in the open drifts away
    const pr = L.poolR; const m = L.bubR;
    const px = clamp(finger.x + c.dx, pr.x + m, Math.max(pr.x + m, pr.x + pr.w - m));
    const py = clamp(finger.y + c.dy, pr.y + m, Math.max(pr.y + m, pr.y + pr.h - m));
    let q = c.fromSock != null ? { x: px, y: py } : clearOfHud(px, py);
    // a bubble must never rest where a button covers it: if the free side is out of reach, it goes back where it was picked up
    if (!freeOfHud(q.x, q.y)) q = clearOfHud(c.from.x, c.from.y);
    b.hx = q.x; b.hy = q.y;
  }

  function freeOfHud(x, y) {
    const pad = L.bubR * 0.6;
    return !(hudRects?.() || []).some((r) => x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad);
  }

  /** A bubble let go over a button (or the caption) would be lost under it: slide it out to the nearest free side. */
  function clearOfHud(x, y) {
    const pad = L.bubR + 10;
    for (let pass = 0; pass < 3; pass += 1) {
      for (const r of hudRects?.() || []) {
        if (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) {
          const d = [[x - (r.x - pad), -1, 0], [(r.x + r.w + pad) - x, 1, 0], [y - (r.y - pad), 0, -1], [(r.y + r.h + pad) - y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
          x += d[1] * d[0]; y += d[2] * d[0];
        }
      }
    }
    return { x: clamp(x, L.bubR, S.W - L.bubR), y: clamp(y, L.bubR, S.H - L.bubR) };
  }

  // ---------------------------------------------------------------- hints, undo, steps
  function undoLast() {
    if (locked) return false;
    const r = undo(def, s);
    if (!r) return false;
    s = r.s;
    gliding.delete(r.item);
    const sk = sockById(r.socket);
    if (!isSupply) { const b = bubs.get(r.item); if (b) { b.x = sk.x; b.y = sk.y; b.vy = -60; } }
    ringAdd(sk.x, sk.y, sk.r * 0.7, '#CDB8FF');
    sfx.bell(659.25, { dur: 0.3, gain: 0.03, soft: true });
    afterChange();
    return true;
  }

  function step() { return nextStep(def, s); }
  function stepActions() {
    const st = step();
    if (!st) return [];
    const sk = sockById(st.socket);
    if (st.take) {
      const to = { x: L.poolR.x + L.poolR.w / 2, y: L.poolR.y + L.poolR.h / 2 };
      return [{ type: 'drag', from: { x: sk.x, y: sk.y }, to }];
    }
    if (isSupply) {
      const chip = L.chips.find((c) => c.item === st.item);
      return [{ type: 'drag', from: { x: chip.x, y: chip.y }, to: { x: sk.x, y: sk.y } }];
    }
    const pos = itemPos(st.item);
    return [{ type: 'drag', from: { x: pos.x, y: pos.y }, to: { x: sk.x, y: sk.y } }];
  }

  /** Hint levels: 1 pulse the place, 2 glow the piece, 3 do the step slowly. */
  function hint(level) {
    if (locked) return null;
    const st = step();
    if (!st) return null;
    const sk = sockById(st.socket);
    const now = performance.now();
    if (level === 1) fx.pulses.push({ x: sk.x, y: sk.y, r: sk.r * 1.2, t0: now, dur: 2500 });
    if (level === 2) {
      if (st.take) fx.pulses.push({ x: sk.x, y: sk.y, r: sk.r * 1.1, t0: now, dur: 2500 });
      else { glowItem = { item: st.item, until: now + 3000 }; const p = isSupply ? L.chips.find((c) => c.item === st.item) : itemPos(st.item); wickAt = { x: p.x, y: p.y - L.bubR * 1.3, until: now + 3000 }; }
    }
    if (level >= 3) {
      if (st.take) { takeBack(st.item, st.socket, null); }
      else {
        const from = isSupply ? L.chips.find((c) => c.item === st.item) : itemPos(st.item);
        commitPlace(st.item, st.socket, { x: from.x, y: from.y });
      }
      wickAt = { x: sk.x, y: sk.y - sk.r * 1.2, until: now + 1500 };
      return 'moved';
    }
    if (!wickAt) wickAt = { x: sk.x, y: sk.y - sk.r * 1.3, until: now + 2500 };
    return 'shown';
  }
  function idleHint() {
    const st = step();
    if (!st) return;
    const sk = sockById(st.socket);
    const p = st.take || isSupply ? { x: sk.x, y: sk.y - sk.r } : itemPos(st.item);
    wickAt = { x: p.x, y: p.y - L.bubR * 1.2, until: performance.now() + 2400, hop: true };
  }

  // ---------------------------------------------------------------- drawing
  function drawPayload(ctx, item, x, y, r, now, t, alpha = 1, over = false) {
    const p = payload(def, item);
    if (def.kind === 'bond') {
      const n = isSupply ? p : p;
      glow(ctx, x, y, r * 0.95, '#FFE08A', 0.38);
      const k = r * 0.62; const sr = n <= 4 ? r * 0.17 : n <= 6 ? r * 0.15 : r * 0.12;
      for (const [dx, dy] of sparkLayout(n)) drawSpark(ctx, x + dx * k, y + dy * k, sr, alpha);
    } else if (def.kind === 'light' && def.mode === 'paint') {
      drawPaint(ctx, x, y, r * 0.52, ['Y', 'C', 'M'].find((c) => vec(c).join() === p.join()));
    } else if (def.kind === 'light') {
      drawLightDisc(ctx, x, y, r * 0.78, p, 0.95);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.arc(x, y, r * 0.1, 0, TAU); ctx.fill();
    } else if (def.kind === 'bridge') {
      const b = def.bubbles[item];
      const k = r * 0.58; const sr = b.n <= 4 ? r * 0.16 : r * 0.13;
      drawLightDisc(ctx, x, y, r * 0.8, vec(b.l), 0.6);
      for (const [dx, dy] of sparkLayout(Math.min(10, b.n))) drawSpark(ctx, x + dx * k, y + dy * k, sr, alpha, '#FFF4C8');
    } else {
      const ph = p;
      drawMoon(ctx, x, y, r * 0.66, ph * 45, { glowAmt: 0.6 });
    }
    void over; void now; void t;
  }
  function labelOf(item) {
    if (def.kind === 'light' && def.mode !== 'paint') return nameOf(payload(def, item));
    if (def.kind === 'light') return { Y: 'yellow paint', C: 'cyan paint', M: 'magenta paint' }[['Y', 'C', 'M'].find((c) => vec(c).join() === payload(def, item).join())];
    if (def.kind === 'bridge') return `${def.bubbles[item].n} · ${nameOf(vec(def.bubbles[item].l))}`;
    return null;
  }

  function drawBubble(ctx, b, now, t, o = {}) {
    const r = L.bubR * (o.scale || 1);
    const sel = selected === b.item || (carried && carried.b === b);
    const glowOn = glowItem && glowItem.item === b.item && now < glowItem.until;
    const sq = o.squash || null;
    ctx.save();
    if (def.kind === 'bond' || def.kind === 'bridge') glow(ctx, b.x, b.y, r * 1.1, '#FFE08A', 0.14);
    drawPayload(ctx, b.item, b.x, b.y, r, now, t);
    drawBubbleShell(ctx, b.x, b.y, r, { t, seed: b.item * 1.3, tint: def.kind === 'light' && def.mode !== 'paint' ? '#CDB8FF' : '#CDB8FF', halo: sel ? 1 : glowOn ? 0.9 : o.halo || 0, squash: sq, clear: o.clear || 0 });
    if (sel || glowOn) {
      ctx.strokeStyle = 'rgba(255,224,138,0.8)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.12 + Math.sin(t * 5) * 2, 0, TAU); ctx.stroke();
    }
    // the word is shown for the bubble she is holding, has chosen or was shown: a pool full of captions would only pile up
    const lab = (sel || glowOn) && (def.kind === 'light' || def.kind === 'bridge') ? labelOf(b.item) : null;
    if (lab) pill(ctx, b.x, clamp(b.y + r + 20, 20, S.H - 20), lab, { size: 16 });
    if (def.kind === 'bridge') {
      const n = def.bubbles[b.item].n;
      ctx.fillStyle = 'rgba(23,18,68,0.92)'; ctx.beginPath(); ctx.arc(b.x + r * 0.74, b.y - r * 0.74, r * 0.32, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,138,0.9)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#FFF7E6'; ctx.font = `700 ${Math.round(r * 0.42)}px Comfortaa, Andika, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), b.x + r * 0.74, b.y - r * 0.74 + 1);
    }
    // a dim light is drawn with a dashed ring as well as a paler colour: the colour is never the only cue
    const lv = lightOf(b.item);
    if (lv && Math.max(...lv) < 2) { ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,247,230,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.66, 0, TAU); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }

  /** A cord is tied no higher than the foot of the caption, so it never runs behind the text bar. */
  function capClear(y) {
    const cap = (hudRects?.() || [])[2];
    return cap ? Math.max(y, cap.y + cap.h + 4) : y;
  }

  function socketGlowOpen(k) {
    const item = carried ? carried.item : selected != null ? (typeof selected === 'object' ? selected.chip : selected) : null;
    if (item == null) return 0;
    if (k.fixed) return 0;
    if (carried) {
      const f = carried.finger; if (!f) return 0;
      const d = Math.hypot(k.x - f.x, k.y - f.y);
      return d <= k.hit && canPlace(def, s, item, k.id).ok ? 1 : 0;
    }
    return canPlace(def, s, item, k.id).ok ? 0.55 : 0;
  }

  function drawSockets(ctx, now, t) {
    const open = (k) => socketGlowOpen(k);
    const fl = (k) => { const f = fx.flick.get(k.id); return f && now - f.t0 < 700 ? (0.5 + 0.5 * Math.sin((now - f.t0) * 0.04)) * (1 - (now - f.t0) / 700) : 0; };
    const rep = def.kind === 'bond' && def.distinct ? repeats(def, s) : [];
    if (def.kind === 'bond') {
      for (const k of L.socks) {
        const sp = sparksIn(k);
        const need = def.lanterns[k.id].need;
        const full = sp === need && !rep[k.id];
        const la = fx.litAt.get(k.id);
        const target = full ? 1 : Math.min(0.28, (sp / need) * 0.3) + (open(k) ? 0.18 : 0);
        k.lit = (k.lit ?? 0) + (target - (k.lit ?? 0)) * 0.08;
        const vis = visibleItems(k.id, now);
        const filled = vis.reduce((n, i) => n + payload(def, i), 0);
        const free = need - filled;
        drawLantern(ctx, k.x, k.y, k.r, { lit: k.lit, t, need, filled, anchorY: capClear(k.anchorY), dim: Boolean(rep[k.id]), sway: S.reduced ? 0 : 1 });
        if (open(k)) { ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.22, 0, TAU); ctx.stroke(); }
        if (fl(k) > 0) {
          const slots = slotLayout(need);
          for (let i = filled; i < need; i += 1) { glow(ctx, k.x + slots[i][0] * k.r, k.y + slots[i][1] * k.r, k.r * 0.28, '#FFE08A', fl(k) * 0.9); }
        }
        if (def.lanterns[k.id].clasps) {
          for (let c = 0; c < def.lanterns[k.id].clasps; c += 1) {
            const cx = k.x + (c - 0.5) * k.r * 0.5; const cy = k.y - k.r * 1.3;
            ctx.strokeStyle = c < contents(s, k.id).length ? '#FFD36B' : 'rgba(201,162,74,0.95)';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, k.r * 0.12, 0, TAU); ctx.stroke();
          }
        }
        if (rep[k.id]) { ctx.fillStyle = 'rgba(255,247,230,0.9)'; ctx.font = '700 15px Andika, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('same way', k.x, k.y + k.r * 2.1 + 16); }
        void la; void free;
      }
    } else if (def.kind === 'light' && def.mode === 'add') {
      const k = L.socks[0];
      const lights = visibleItems(0, now).map((i) => payload(def, i));
      drawLens(ctx, k.x, k.y, k.r, { lights, target: vec(def.lens.target), clasps: def.lens.clasps, glare: fx.glare && now - fx.glare < 600 ? 1 - (now - fx.glare) / 600 : 0, click: now - (fx.litAt.get(0) || -1e9) < 700 ? 1 : 0, t });
      if (open(k)) { ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.3, 0, TAU); ctx.stroke(); }
      pill(ctx, k.x, k.y - k.r * 1.19 - 24, `target: ${nameOf(vec(def.lens.target))}`, { dot: toHex(lightRgb(vec(def.lens.target))) });
    } else if (def.kind === 'light' && def.mode === 'garland') {
      // the string
      ctx.strokeStyle = 'rgba(232,200,130,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath();
      L.socks.forEach((k, i) => { (i ? ctx.lineTo : ctx.moveTo).call(ctx, k.x, k.sy); });
      ctx.stroke();
      const done = isSolved(def, s);
      L.socks.forEach((k, i) => {
        if (k.fixed) {
          const v = vec(def.row[i]);
          drawLantern(ctx, k.x, k.y, k.r * 0.78, { lit: 1, t, tint: toHex(lightRgb(v)), tag: false, ghost: false, need: 0, anchorY: k.sy });
          pill(ctx, k.x, k.y + k.r * 1.3 + 18, nameOf(v), { size: 16, pad: 6 });
        } else {
          const lights = visibleItems(k.id, now).map((q) => payload(def, q));
          drawLens(ctx, k.x, k.y, k.r * 0.85, { lights, target: vec(def.row[i]), clasps: def.clasps, glare: fl(k), showName: false, click: now - (fx.litAt.get(k.id) || -1e9) < 700 ? 1 : 0, t });
          if (open(k)) { ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.2, 0, TAU); ctx.stroke(); }
          pill(ctx, k.x, k.y + k.r * 1.35 + 18, lights.length ? nameOf([0, 1, 2].map((q) => Math.min(2, lights.reduce((m, v) => m + v[q], 0)))) : '?', { size: 16, pad: 6 });
        }
      });
      if (done) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,224,138,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); L.socks.forEach((k, i) => { (i ? ctx.lineTo : ctx.moveTo).call(ctx, k.x, k.sy); }); ctx.stroke(); ctx.restore(); }
    } else if (def.kind === 'light') {
      for (const k of L.socks) {
        const coats = visibleItems(k.id, now).map((i) => payload(def, i));
        const lit = coats.length ? (() => { const v = def_paintOver(coats); return v; })() : [2, 2, 2];
        const target = vec(def.lanterns[k.id].target);
        const rgb = lightRgb(lit);
        const ok = coats.length && lit.join() === target.join();
        k.lit = (k.lit ?? 0.75) + (1 - (k.lit ?? 0.75)) * 0.1;
        ctx.strokeStyle = lightCss(target, 0.95); ctx.lineWidth = k.r * 0.11;
        ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.28, 0, TAU); ctx.stroke();
        drawLantern(ctx, k.x, k.y, k.r, { lit: ok ? 1 : 0.85, t, tint: toHex(rgb.map((q) => q * 0.9 + 20)), need: 0, tag: false, ghost: false, anchorY: capClear(k.y - k.r * 2.4), paper: '#EEE6F4' });
        for (let c = 0; c < def.clasps; c += 1) {
          ctx.strokeStyle = c < coats.length ? '#FFD36B' : 'rgba(201,162,74,0.9)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(k.x + (c - 0.5) * k.r * 0.45, k.y + k.r * 1.38, k.r * 0.1, 0, TAU); ctx.stroke();
        }
        if (open(k)) { ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.45, 0, TAU); ctx.stroke(); }
        pill(ctx, k.x, k.y + k.r * 1.38 + 36, `${nameOf(target)} wanted`, { size: 16, dot: toHex(lightRgb(target)) });
      }
    } else if (def.kind === 'bridge') {
      for (const k of L.socks) {
        const tot = totals(def, s, k.id);
        const need = def.lanterns[k.id].need;
        const target = vec(def.lanterns[k.id].target);
        const vis = visibleItems(k.id, now);
        const filled = vis.reduce((n, i) => n + def.bubbles[i].n, 0);
        const ok = tot.n === need && tot.v.join() === target.join();
        k.lit = (k.lit ?? 0.1) + ((ok ? 1 : 0.25 + (open(k) ? 0.15 : 0)) - (k.lit ?? 0.1)) * 0.08;
        ctx.strokeStyle = lightCss(target, 0.95); ctx.lineWidth = k.r * 0.12;
        ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.3, 0, TAU); ctx.stroke();
        drawLantern(ctx, k.x, k.y, k.r, { lit: k.lit, t, need, filled, tint: vis.length ? toHex(lightRgb(tot.v).map((q) => q * 0.9 + 20)) : '#F59E3B', anchorY: capClear(k.y - k.r * 2.9) });
        pill(ctx, k.x, k.y + k.r * 1.12 + k.r * 0.95 + 24, `${nameOf(target)}`, { size: 16 });
        if (open(k)) { ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(k.x, k.y, k.r * 1.45, 0, TAU); ctx.stroke(); }
        if (fl(k) > 0) glow(ctx, k.x, k.y, k.r * 1.2, fx.flick.get(k.id)?.why === 'glare' ? '#FFFFFF' : '#FFE08A', fl(k) * 0.5);
      }
    } else if (def.mode === 'order') {
      const links = moonLinks(def, s);
      const bad = new Set(); links.forEach((q, i) => { if (q === false) { bad.add(i); bad.add(i + 1); } });
      ctx.lineCap = 'round';
      L.socks.forEach((k, i) => {
        if (i + 1 < L.socks.length) {
          const n = L.socks[i + 1];
          // a right link is a bright strand; a wrong one is a rose broken string (dashes), so the pair that disagrees can be seen
          ctx.strokeStyle = links[i] === true ? 'rgba(255,224,138,0.95)' : links[i] === false ? 'rgba(255,150,176,0.95)' : 'rgba(232,200,130,0.5)';
          ctx.lineWidth = links[i] == null ? 2 : 5;
          ctx.setLineDash(links[i] === false ? [4, 11] : []);
          ctx.beginPath(); ctx.moveTo(k.x + k.r, k.y); ctx.quadraticCurveTo((k.x + n.x) / 2, (k.y + n.y) / 2 + 16, n.x - n.r, n.y); ctx.stroke(); ctx.setLineDash([]);
        }
      });
      for (const k of L.socks) {
        const here = visibleItems(k.id, now);
        const wob = bad.has(k.id) && !S.reduced ? Math.sin(now / 170) * 3 : 0;
        if (!contents(s, k.id).length) { ctx.setLineDash([5, 7]); ctx.strokeStyle = open(k) ? 'rgba(255,224,138,0.95)' : 'rgba(205,184,255,0.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
        else if (here.length) drawMoon(ctx, k.x + wob, k.y, k.r, payload(def, here[0]) * 45);
        ctx.strokeStyle = '#C9A24A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(k.x, k.y - k.r - 9, 6, 0, TAU); ctx.stroke();
      }
    } else {
      const links = moonLinks(def, s);
      const bad = new Set(); links.forEach((q, i) => { if (q === false) { bad.add(i); bad.add((i + 1) % 8); } });
      const R = L.ring;
      ctx.strokeStyle = 'rgba(205,184,255,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(R.cx, R.cy, R.r, 0, TAU); ctx.stroke();
      L.socks.forEach((k, i) => {
        const n = L.socks[(i + 1) % 8];
        const a0 = Math.atan2(k.y - R.cy, k.x - R.cx); let a1 = Math.atan2(n.y - R.cy, n.x - R.cx);
        if (a1 < a0) a1 += TAU;
        const pad = (k.r + 6) / R.r;
        ctx.strokeStyle = links[i] === true ? 'rgba(255,224,138,0.95)' : links[i] === false ? 'rgba(255,150,176,0.95)' : 'rgba(205,184,255,0.25)';
        ctx.lineWidth = links[i] == null ? 2 : 6; ctx.lineCap = 'round';
        ctx.setLineDash(links[i] === false ? [4, 12] : []);
        ctx.beginPath(); ctx.arc(R.cx, R.cy, R.r, a0 + pad, a1 - pad); ctx.stroke(); ctx.setLineDash([]);
      });
      for (const k of L.socks) {
        const wob = bad.has(k.id) && !S.reduced ? Math.sin(now / 170) * 3 : 0;
        if (k.fixed) drawMoon(ctx, k.x + wob, k.y, k.r, def.given[k.id] * 45);
        else {
          const here = visibleItems(k.id, now);
          if (!contents(s, k.id).length) { ctx.setLineDash([5, 7]); ctx.strokeStyle = open(k) ? 'rgba(255,224,138,0.95)' : 'rgba(205,184,255,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
          else if (here.length) drawMoon(ctx, k.x + wob, k.y, k.r, payload(def, here[0]) * 45);
        }
      }
    }
    // pulses
    fx.pulses = fx.pulses.filter((p) => now - p.t0 < p.dur);
    for (const p of fx.pulses) {
      const k = ((now - p.t0) % 1250) / 1250;
      ctx.strokeStyle = `rgba(255,224,138,${0.8 * (1 - k)})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + 0.7 * k), 0, TAU); ctx.stroke();
    }
  }
  const def_paintOver = (coats) => coats.reduce((v, c) => v.map((x, k) => Math.min(x, c[k])), [2, 2, 2]);

  function drawFountain(ctx, t, now) {
    const f = L.fountain;
    const cx = f.x + f.w / 2; const base = f.y + f.h;
    // a brass bowl with four size chips
    ctx.save();
    const bowlW = Math.min(f.w, 340 * u());
    ctx.fillStyle = '#C9A24A'; ctx.beginPath(); ctx.ellipse(cx, base - 12, bowlW / 2, f.h * 0.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7A5A2A'; ctx.beginPath(); ctx.ellipse(cx, base - 18, bowlW / 2 - 10, f.h * 0.22, 0, 0, TAU); ctx.fill();
    ctx.restore();
    glow(ctx, cx, base - 20, bowlW * 0.5, '#FFC857', 0.18);
    L.chips.forEach((c) => {
      const sel = typeof selected === 'object' && selected?.chip === c.item;
      drawBubbleShell(ctx, c.x, c.y, c.r, { t, seed: c.item, halo: sel ? 1 : 0, alpha: 0.95 });
      glow(ctx, c.x, c.y, c.r * 0.9, '#FFE08A', 0.25);
      const n = payload(def, c.item);
      const k = c.r * 0.6;
      for (const [dx, dy] of sparkLayout(n)) drawSpark(ctx, c.x + dx * k, c.y + dy * k, n <= 4 ? c.r * 0.17 : c.r * 0.14, 1);
    });
    void now;
  }

  function frame(ctx, dt, t, now) {
    if (!L) compute();
    const dts = Math.min(0.033, dt / 1000);
    let busy = Boolean(carried) || fx.rings.length > 0 || fx.pulses.length > 0 || Boolean(fx.glide?.length);
    // supply chips
    if (isSupply) {
      const f = L.fountain;
      const sizes = def.supply.sizes;
      const cr = Math.max(32, 34 * u());
      L.chips = sizes.map((n, i) => ({ item: i, x: f.x + f.w * (0.5 + (i - 1.5) * 0.2), y: f.y + f.h * 0.38, r: cr }));
    }
    // physics for the bubbles
    for (const b of bubs.values()) {
      if (s.placed.some((q) => q[0] === b.item) && !isSupply) continue;
      if (carried && carried.b === b) {
        const f = carried.finger || fx.lastFinger || { x: b.x, y: b.y };
        const tx = f.x + carried.dx; const ty = f.y + carried.dy;
        spring(b, tx, ty, dts, 170, 0.8);
        busy = true;
      } else {
        let tx = b.hx; let ty = b.hy;
        if (b.returnAt) { if (now < b.returnAt) { tx = b.hold.x; ty = b.hold.y; } else b.returnAt = 0; }
        const bob = S.reduced ? 0 : 1;
        tx += Math.sin(t * 1.9 + b.ph) * 2 * u() * bob; ty += Math.sin(t * 1.4 + b.ph * 1.7) * 5 * u() * bob;
        spring(b, tx, ty, dts, 40, 0.7);
        if (Math.abs(b.vx) + Math.abs(b.vy) > 6) busy = true;
      }
      b.shiver = Math.max(0, b.shiver - dts * 1.6);
    }
    // sockets
    drawSockets(ctx, now, t);
    if (isSupply) drawFountain(ctx, t, now);
    // bubbles
    const order = [...bubs.values()].filter((b) => !(s.placed.some((q) => q[0] === b.item) && !isSupply));
    for (const b of order) {
      if (carried && carried.b === b) continue;
      const shake = b.shiver > 0 ? Math.sin(b.shiver * 40) * 6 * b.shiver : 0;
      const save = b.x; b.x += shake; drawBubble(ctx, b, now, t); b.x = save;
    }
    if (carried) {
      const b = carried.b;
      const sp = Math.hypot(b.vx, b.vy);
      const sq = S.reduced ? null : { s: Math.min(0.09, sp / 2400), ang: Math.atan2(b.vy, b.vx) };
      const slow = sp < 160;
      if (!S.reduced && sp > 400 && Math.random() < 0.35) fx.parts.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 30, t0: now, life: 700 });
      // a soft shadow lifts the carried bubble clear of the labels it passes over
      ctx.save(); ctx.translate(b.x + 6, b.y + 14 * u()); ctx.scale(1, 0.55); ctx.fillStyle = 'rgba(8,6,36,0.3)'; ctx.beginPath(); ctx.arc(0, 0, L.bubR * 1.05, 0, TAU); ctx.fill(); ctx.restore();
      drawBubble(ctx, b, now, t, { scale: 1.08, halo: slow ? 1 : 0.5, squash: sq, clear: slow ? 1 : 0 });
    }
    // gliding bubbles
    if (fx.glide?.length) {
      fx.glide = fx.glide.filter((g) => now - g.t0 < g.dur);
      for (const g of fx.glide) {
        const k = Math.min(1, (now - g.t0) / g.dur); const e = k * k * (3 - 2 * k);
        const cx = (g.from.x + g.to.x) / 2; const cy = Math.min(g.from.y, g.to.y) - 50 * u();
        const x = (1 - e) * (1 - e) * g.from.x + 2 * (1 - e) * e * cx + e * e * g.to.x;
        const y = (1 - e) * (1 - e) * g.from.y + 2 * (1 - e) * e * cy + e * e * g.to.y;
        drawBubble(ctx, { item: g.item, x, y, ph: 0 }, now, t, { scale: 1 - 0.25 * e, halo: 0.6 });
      }
    }
    // rings and sparks
    fx.rings = fx.rings.filter((r) => now - r.t0 < 600);
    for (const r of fx.rings) {
      const k = (now - r.t0) / 600;
      ctx.strokeStyle = r.color.replace('#', '#'); ctx.globalAlpha = 1 - k; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.6 + 0.8 * k), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    }
    fx.parts = fx.parts.filter((p) => now - p.t0 < p.life);
    for (const p of fx.parts) { const k = (now - p.t0) / p.life; drawSpark(ctx, p.x + p.vx * k, p.y + p.vy * k, 4, 1 - k); }
    if (wickAt && now > wickAt.until) wickAt = null;
    busy = busy || Boolean(wickAt) || fx.parts.length > 0;
    // a still board is drawn at a calm 30 frames a second (bobbing bubbles, sway); anything moving at the full rate
    return busy ? true : 'calm';
  }

  function spring(b, tx, ty, dt, k, z) {
    const c = 2 * z * Math.sqrt(k);
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i += 1) {
      b.vx += ((tx - b.x) * k - c * b.vx) * h;
      b.vy += ((ty - b.y) * k - c * b.vy) * h;
      b.x += b.vx * h; b.y += b.vy * h;
    }
  }

  compute();
  return {
    frame, down, move, up, compute,
    get state() { return s; },
    set state(v) { s = v; },
    undo: undoLast, hint, idleHint, step: stepActions,
    wick: () => wickAt,
    itemPos,
    placedCount: () => s.placed.length,
    solved: () => isSolved(def, s),
    sockets: () => L.socks,
    layout: () => L,
    selectedItem: () => selected,
    rects() {
      const out = {};
      for (const k of L.socks) out[`socket${k.id}`] = { x: k.x - k.r, y: k.y - k.r, w: k.r * 2, h: k.r * 2 };
      for (const b of bubs.values()) if (!s.placed.some((q) => q[0] === b.item)) out[`item${b.item}`] = { x: b.x - L.bubR, y: b.y - L.bubR, w: L.bubR * 2, h: L.bubR * 2 };
      return out;
    },
    bubbles: () => [...bubs.values()].filter((b) => !s.placed.some((q) => q[0] === b.item) || isSupply),
    hits() {
      const out = [];
      for (const k of L.socks) out.push({ kind: 'socket', id: k.id, x: k.x, y: k.y, label: `Place, needs ${contents(s, k.id).length} in` });
      for (const b of bubs.values()) if (!s.placed.some((q) => q[0] === b.item)) out.push({ kind: 'item', id: b.item, x: b.x, y: b.y, label: labelOf(b.item) || `bubble ${b.item + 1}` });
      return out;
    },
    tapItem(item) { if (!locked) selected = item; },
    tapSocket(id) { if (locked) return; if (selected == null) return; if (typeof selected === 'object') { const c = L.chips?.find((q) => q.item === selected.chip); const r = canPlace(def, s, selected.chip, id); if (r.ok) commitPlace(selected.chip, id, { x: c?.x ?? 0, y: c?.y ?? 0 }); else reason(id, r.why); return; }
      { const b = bubs.get(selected); const r = canPlace(def, s, selected, id); if (r.ok) commitPlace(selected, id, { x: b.x, y: b.y }); else { reason(id, r.why); b.shiver = 1; } } },
    locked: () => locked,
    destroy() { if (solveTimer) clearTimeout(solveTimer); solveTimer = null; locked = true; },
  };
}
void PHASE_NAMES; void socketOf; void sockets;
