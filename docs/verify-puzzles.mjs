// node docs/verify-puzzles.mjs
// Proves every puzzle in docs/puzzle-data.mjs is solvable, that its stored solution is legal, and
// prints how many solutions each has. The build turns the same checks into test/puzzles.test.js.
import { LIGHT, PUZZLES, PHASES } from './puzzle-data.mjs';

const vec = (c) => (typeof c === 'string' ? LIGHT[c] : c);
const add = (list) => [0, 1, 2].map((i) => Math.min(2, list.reduce((s, v) => s + v[i], 0)));
const same = (a, b) => a.every((x, i) => x === b[i]);
const fits = (v) => v.every((x) => x <= 2); // capacity: nothing is clamped, a bubble that overflows does not fit
const raw = (list) => [0, 1, 2].map((i) => list.reduce((s, v) => s + v[i], 0));
const sum = (a) => a.reduce((s, x) => s + x, 0);
const report = [];
let bad = 0;
const check = (ok, msg) => { if (!ok) { bad += 1; console.log('FAIL', msg); } };

// ---- bond ----
function bondSolutions(p) {
  if (p.supply) return null;
  const n = p.bubbles.length; const L = p.lanterns.length; const out = [];
  const asg = Array(n).fill(-1);
  (function rec(i) {
    if (i === n) {
      for (let t = 0; t < L; t++) {
        const mine = p.bubbles.filter((_, j) => asg[j] === t);
        if (sum(mine) !== p.lanterns[t].need) return;
        if (p.lanterns[t].clasps && mine.length !== p.lanterns[t].clasps) return;
      }
      out.push(asg.slice()); return;
    }
    for (let t = -1; t < L; t++) { asg[i] = t; rec(i + 1); }
  })(0);
  return out;
}
const canon = (p, asg) => asg.map((_, i) => i).length && p.lanterns.map((_, t) => p.bubbles.filter((__, j) => asg[j] === t).sort().join('+')).join('|');

// ---- light ----
function lightSolutions(p) {
  const out = [];
  if (p.mode === 'add') {
    const target = vec(p.lens.target); const n = p.bubbles.length;
    for (let m = 1; m < 1 << n; m++) {
      const pick = [...Array(n).keys()].filter((i) => m & (1 << i));
      if (pick.length > p.lens.clasps) continue;
      const v = raw(pick.map((i) => vec(p.bubbles[i])));
      if (fits(v) && same(v, target)) out.push(pick);
    }
  } else if (p.mode === 'garland') {
    const n = p.bubbles.length; const asg = Array(n).fill(-1);
    (function rec(i) {
      if (i === n) {
        for (const g of p.gaps) {
          const mine = p.bubbles.map((b, j) => (asg[j] === g ? vec(b) : null)).filter(Boolean);
          if (!mine.length || mine.length > p.clasps) return;
          const v = raw(mine); if (!fits(v) || !same(v, vec(p.row[g]))) return;
        }
        out.push(asg.slice()); return;
      }
      for (const t of [-1, ...p.gaps]) { asg[i] = t; rec(i + 1); }
    })(0);
  } else {
    const n = p.paints.length; const L = p.lanterns.length; const asg = Array(n).fill(-1);
    (function rec(i) {
      if (i === n) {
        for (let t = 0; t < L; t++) {
          const mine = p.paints.filter((_, j) => asg[j] === t);
          if (mine.length > p.clasps) return;
          const lit = mine.reduce((v, c) => v.map((x, k) => Math.min(x, vec(c)[k])), [2, 2, 2]);
          if (!same(lit, vec(p.lanterns[t].target))) return;
        }
        out.push(asg.slice()); return;
      }
      for (let t = -1; t < L; t++) { asg[i] = t; rec(i + 1); }
    })(0);
  }
  return out;
}

// ---- thread ----
function trailCover(p, k) {
  const names = Object.keys(p.stars); const E = p.edges.map(([a, b]) => [a, b]);
  const sols = []; let count = 0;
  const used = Array(E.length).fill(false);
  const trails = [];
  function extend(at, trail) {
    if (used.every(Boolean)) { count += 1; if (sols.length < 3) sols.push(trails.concat([trail]).map((t) => t.slice())); return; }
    let moved = false;
    E.forEach(([a, b], i) => {
      if (used[i]) return; let to = null;
      if (a === at) to = b; else if (b === at) to = a; if (!to) return;
      used[i] = true; trail.push(to); extend(to, trail); trail.pop(); used[i] = false; moved = true;
    });
    if (trails.length + 1 < k && trail.length > 1) { // lift the finger, begin a new thread anywhere
      trails.push(trail.slice());
      for (const s of names) { extend(s, [s]); }
      trails.pop();
    }
    return moved;
  }
  for (const s of names) extend(s, [s]);
  return { count, sols };
}
const degrees = (p) => { const d = {}; Object.keys(p.stars).forEach((s) => { d[s] = 0; }); p.edges.forEach(([a, b]) => { d[a] += 1; d[b] += 1; }); return d; };
function legalTrails(p, trails) {
  if (trails.length > p.spools) return false;
  const left = p.edges.map(([a, b]) => `${[a, b].sort()}`);
  for (const t of trails) {
    for (let i = 0; i + 1 < t.length; i++) { const k = `${[t[i], t[i + 1]].sort()}`; const j = left.indexOf(k); if (j < 0) return false; left.splice(j, 1); }
  }
  return left.length === 0;
}
// Chart zones in CSS px (DESIGN.md, section 6). A chart is fitted to its zone ("contain").
const ZONES = { landscape: [660, 591], portrait: [722, 512], phone: [359, 388] }; // CHART in layout-rects.mjs: L .135 .17 .78 .94 of 1024x768; P .03 .16 .97 .66 of 768x1024; phone .04 .20 .96 .66 of 390x844
const scaleIn = (p, z) => Math.min(ZONES[z][0] / p.box[0], ZONES[z][1] / p.box[1]);
const minSpacing = (p) => { const v = Object.values(p.touch ? Object.fromEntries(p.touch.map((n) => [n, p.stars[n]])) : p.stars); let m = 1e9; for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) m = Math.min(m, Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1])); return Math.round(m); };
const crossings = (p) => { // do two lines of a figure cross? a drawn figure should not
  const seg = p.edges.map(([a, b]) => [p.stars[a], p.stars[b], a, b]); let x = 0;
  const ccw = (A, B, C) => (C[1] - A[1]) * (B[0] - A[0]) - (B[1] - A[1]) * (C[0] - A[0]);
  for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) {
    const [A, B, a1, b1] = seg[i]; const [C, D, a2, b2] = seg[j];
    if ([a1, b1].some((s) => [a2, b2].includes(s))) continue;
    if (ccw(A, C, D) * ccw(B, C, D) < 0 && ccw(A, B, C) * ccw(A, B, D) < 0) x += 1;
  }
  return x;
};

// ---- moon ----
const lit = (theta) => (1 - Math.cos((theta * Math.PI) / 180)) / 2;
const litSide = (theta) => (theta === 0 || theta === 180 ? 'none' : theta < 180 ? 'R' : 'L');
const angDiff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

for (const p of PUZZLES) {
  const row = { id: p.id, kind: p.kind, d: p.d };
  if (p.kind === 'bond') {
    if (p.supply) {
      // all multisets of sizes 1..4 that sum to need
      const need = p.lanterns[0].need; const ways = [];
      (function rec(left, max, cur) { if (left === 0) { ways.push(cur.slice()); return; } for (let s = Math.min(left, max); s >= 1; s--) { cur.push(s); rec(left - s, s, cur); cur.pop(); } })(need, Math.max(...p.supply.sizes), []);
      row.ways = ways.map((w) => w.join('+')); row.solutions = `${ways.length} ways, need ${p.lanterns.length} different`;
      const st = p.solution.map((w) => w.slice().sort((a, b) => b - a).join('+'));
      check(new Set(st).size === p.lanterns.length && st.every((w) => ways.some((x) => x.join('+') === w)), `${p.id} stored ways`);
    } else {
      const sols = bondSolutions(p); row.solutions = new Set(sols.map((a) => canon(p, a))).size; row.arrangements = sols.length;
      check(sols.length > 0, `${p.id} has no solution`);
      const asg = Array(p.bubbles.length).fill(-1); p.solution.forEach(([b, l]) => { asg[b] = l; });
      check(sols.some((s) => s.every((x, i) => x === asg[i])), `${p.id} stored solution is not legal`);
    }
  } else if (p.kind === 'light') {
    const sols = lightSolutions(p); row.solutions = sols.length;
    check(sols.length > 0, `${p.id} no solution`);
    if (p.mode === 'add') check(sols.some((s) => `${s}` === `${p.solution}`), `${p.id} stored solution`);
    else if (p.mode === 'garland') { const asg = Array(p.bubbles.length).fill(-1); Object.entries(p.solution).forEach(([g, bs]) => bs.forEach((i) => { asg[i] = +g; })); check(sols.some((s) => `${s}` === `${asg}`), `${p.id} stored solution`); row.distinct = new Set(sols.map((a) => p.gaps.map((g) => p.bubbles.filter((_, j) => a[j] === g).sort().join('')).join('|'))).size; }
    else { const asg = Array(p.paints.length).fill(-1); p.solution.forEach((ps, t) => ps.forEach((i) => { asg[i] = t; })); check(sols.some((s) => `${s}` === `${asg}`), `${p.id} stored solution`); row.distinct = new Set(sols.map((a) => p.lanterns.map((_, t) => p.paints.filter((__, j) => a[j] === t).sort().join('')).join('|'))).size; }
    row.sample = sols.slice(0, 2);
  } else if (p.kind === 'thread') {
    const deg = degrees(p); const odd = Object.keys(deg).filter((s) => deg[s] % 2);
    const best = Math.max(1, odd.length / 2);
    row.degrees = deg; row.odd = odd; row.minThreads = best; row.spools = p.spools;
    check(best === p.spools, `${p.id} spools should equal the minimum (${best})`);
    const r = trailCover(p, p.spools); row.solutions = r.count; row.sample = r.sols[0];
    const fewer = p.spools > 1 ? trailCover(p, p.spools - 1).count : 0; row.withOneFewer = fewer;
    check(r.count > 0, `${p.id} no solution`); check(fewer === 0, `${p.id} solvable with fewer threads`);
    if (p.solution.length) check(legalTrails(p, p.solution), `${p.id} stored solution is not legal`);
    else row.needsStored = true;
    row.minSpacing = minSpacing(p); row.crossings = crossings(p);
    row.pxSpacing = Object.fromEntries(Object.keys(ZONES).map((z) => [z, Math.round(row.minSpacing * scaleIn(p, z))]));
    check(row.pxSpacing.landscape >= 64 && row.pxSpacing.portrait >= 64, `${p.id} stars closer than 64 px (${JSON.stringify(row.pxSpacing)})`); check(row.crossings === 0, `${p.id} lines cross`);
    if (p.stars.polaris) { const m = p.stars.merak; const d = p.stars.dubhe; const q = p.stars.polaris; const a1 = Math.atan2(d[1] - m[1], d[0] - m[0]); const a2 = Math.atan2(q[1] - d[1], q[0] - d[0]); row.pointerAngleOff = Math.round(Math.abs(((a1 - a2) * 180) / Math.PI)); check(row.pointerAngleOff <= 20, `${p.id} pointers should point at Polaris`); }
  } else if (p.kind === 'pointer') {
    const A = p.stars[p.from]; const B = p.stars[p.through]; const gap = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const ux = (B[0] - A[0]) / gap; const uy = (B[1] - A[1]) / gap;
    const all = { ...p.lonely };
    const hits = [];
    for (let r = 0.5; r <= 9; r += 0.05) {
      const tip = [B[0] + ux * gap * r, B[1] + uy * gap * r];
      for (const [n, pos] of Object.entries(all)) if (Math.hypot(pos[0] - tip[0], pos[1] - tip[1]) <= p.snap) hits.push([n, +r.toFixed(2)]);
    }
    const byStar = {}; hits.forEach(([n, r]) => { byStar[n] = byStar[n] || [r, r]; byStar[n][1] = r; });
    row.reachableRatios = byStar; row.gap = Math.round(gap);
    const [lo, hi] = byStar[p.answer] || [0, 0]; check(lo >= 3 && hi <= 7 && lo <= p.accept[0] + 0.01 && hi >= p.accept[1] - 0.01, `${p.id} polaris window ${lo}-${hi}`);
    for (const n of Object.keys(byStar)) if (n !== p.answer) check(byStar[n][1] < p.accept[0] || byStar[n][0] > p.accept[1], `${p.id} decoy ${n} overlaps`);
    row.minSpacing = minSpacing(p); row.gapPx = Object.fromEntries(Object.keys(ZONES).map((z) => [z, Math.round(gap * scaleIn(p, z))])); check(row.gapPx.landscape >= 60 && row.gapPx.portrait >= 60, `${p.id} pointer gap too small on screen`);
  } else if (p.kind === 'moon') {
    if (p.mode === 'order') {
      const seq = p.solution.map((b) => p.moons[b]); check(`${seq}` === `${p.slots}`, `${p.id} stored solution`);
      // the link rule: each moon must be the cycle's next one (phase + 2) after the one before it
      let chains = 0; const pool = p.moons;
      (function rec(chain, used) { if (chain.length === p.slots.length) { chains += 1; return; } for (let b = 0; b < pool.length; b++) { if (used.includes(b)) continue; if (chain.length && pool[b] !== (pool[chain[chain.length - 1]] + 2) % 8) continue; rec(chain.concat(b), used.concat(b)); } })([], []);
      row.solutions = `${chains} chains (the two new moons may swap)`; check(chains === 2, `${p.id} should have exactly one chain up to swapping the two new moons`);
    } else if (p.mode === 'lamp') {
      const ok = p.targets.every((t, i) => angDiff(t, p.solution[i]) <= p.tol);
      const distinct = p.targets.every((t, i) => p.targets.every((u, j) => i === j || angDiff(t, u) > p.tol * 2));
      check(ok && distinct, `${p.id} lamp targets`);
      row.window = p.targets.map((t) => `${(t - p.tol + 360) % 360}..${(t + p.tol) % 360}`); row.lit = p.targets.map((t) => +lit(t).toFixed(2)); row.side = p.targets.map(litSide);
    } else {
      const ring = Array(8).fill(null); Object.entries(p.given).forEach(([s, ph]) => { ring[s] = ph; });
      let ok = true; p.gaps.forEach((g) => { const need = p.solution[g]; if (!p.bubbles.includes(need)) ok = false; ring[g] = need; });
      check(ok && ring.every((ph, s) => ph === s), `${p.id} ring`);
      const free = p.gaps.length; // how many ways to fill the gaps from the bubbles: only one works
      let ways = 0; const nb = p.bubbles.length;
      (function rec(i, used, cur) { if (i === free) { if (p.gaps.every((g, k) => p.bubbles[cur[k]] === g)) ways += 1; return; } for (let b = 0; b < nb; b++) if (!used.includes(b)) rec(i + 1, used.concat(b), cur.concat(b)); })(0, [], []);
      row.solutions = ways;
    }
  } else if (p.kind === 'bridge') {
    const n = p.bubbles.length; const L = p.lanterns.length; const asg = Array(n).fill(-1); const sols = [];
    (function rec(i, spare) {
      if (i === n) {
        if (spare !== 1) return;
        for (let t = 0; t < L; t++) {
          const mine = p.bubbles.filter((_, j) => asg[j] === t);
          if (mine.length < 1 || mine.length > p.maxPer) return;
          if (sum(mine.map((b) => b.n)) !== p.lanterns[t].need) return;
          const v = raw(mine.map((b) => vec(b.l))); if (!fits(v) || !same(v, vec(p.lanterns[t].target))) return;
        }
        sols.push(asg.slice()); return;
      }
      for (let t = -1; t < L; t++) { asg[i] = t; rec(i + 1, spare + (t === -1 ? 1 : 0)); }
    })(0, 0);
    row.solutions = sols.length;
    const stored = Array(n).fill(-1); for (let t = 0; t < L; t++) p.solution[t].forEach((i) => { stored[i] = t; });
    check(sols.length === 1 && `${sols[0]}` === `${stored}`, `${p.id} should have one solution and it should be the stored one`);
    // near misses: single lanterns that match the count but not the colour, and the reverse
    let countOnly = 0; let colourOnly = 0;
    for (let t = 0; t < L; t++) for (let m = 1; m < 1 << n; m++) {
      const pick = [...Array(n).keys()].filter((i) => m & (1 << i)); if (pick.length > p.maxPer) continue;
      const c = sum(pick.map((i) => p.bubbles[i].n)) === p.lanterns[t].need; const vv = raw(pick.map((i) => vec(p.bubbles[i].l))); const col = fits(vv) && same(vv, vec(p.lanterns[t].target));
      if (c && !col) countOnly += 1; if (col && !c) colourOnly += 1;
    }
    row.nearMisses = { rightCountWrongColour: countOnly, rightColourWrongCount: colourOnly };
  }
  report.push(row);
}
console.log(JSON.stringify(report, null, 1));
console.log(bad ? `FAILED: ${bad}` : 'ALL PUZZLES OK');
process.exit(bad ? 1 : 0);
void PHASES;
