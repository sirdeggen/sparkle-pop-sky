// Exhaustive solvers for the designed puzzles (they are small), and the next step for hints.
// Pure: the same checks as docs/verify-puzzles.mjs, kept as code the game and its tests use.
import { PUZZLES } from './data.js';
import { canPlace, contents, edgeKey, hasEdge, isCarry, isSolved, items, newState, nextLine, payload, place, sockets, take, tracedKeys, undo } from './engines.js';

const memo = new Map();

/** Every way to place items so the puzzle is solved: lists of [item, socket] pairs sorted by item. Not for supply puzzles. */
export function solutionSets(def) {
  if (memo.has(def.id)) return memo.get(def.id);
  const out = [];
  if (isCarry(def) && !def.supply) {
    const n = items(def).length;
    const socks = sockets(def);
    (function rec(i, s) {
      if (i === n) {
        if (isSolved(def, s)) out.push(s.placed.slice().sort((a, b) => a[0] - b[0]));
        return;
      }
      rec(i + 1, s);
      for (const k of socks) if (canPlace(def, s, i, k).ok) rec(i + 1, place(def, s, i, k));
    })(0, newState(def));
  }
  memo.set(def.id, out);
  return out;
}

/** p04: every multiset of sizes that makes `need`. */
export function waysToMake(need, sizes) {
  const ways = [];
  const max = Math.max(...sizes);
  (function rec(left, top, cur) {
    if (left === 0) { ways.push(cur.slice()); return; }
    for (let s = Math.min(left, top); s >= 1; s -= 1) {
      if (!sizes.includes(s)) continue;
      cur.push(s); rec(left - s, s, cur); cur.pop();
    }
  })(need, max, []);
  return ways;
}

const keyOf = (def, pairs) => def.lanterns?.map((_, t) => pairs.filter((p) => p[1] === t).map((p) => p[0]).sort().join('+')).join('|');
/** How many different ways, ignoring which of two identical bubbles was used. */
export function distinctSolutions(def) {
  return new Set(solutionSets(def).map((sol) => (def.lanterns ? keyOf(def, sol.map(([i, k]) => [payloadKey(def, i), k])) : sol.map((p) => `${payloadKey(def, p[0])}@${p[1]}`).sort().join(',')))).size;
}
const payloadKey = (def, i) => {
  const p = payload(def, i);
  return typeof p === 'object' ? (Array.isArray(p) ? p.join('') : `${p.n}${p.l}`) : String(p);
};

const sub = (small, big) => {
  const rest = big.slice();
  for (const x of small) { const i = rest.indexOf(x); if (i < 0) return false; rest.splice(i, 1); }
  return rest;
};

/** The next step towards a solution for a carry puzzle: { item, socket } to place, or { take: true, item, socket }, or null if solved. */
export function nextStep(def, s) {
  if (isSolved(def, s)) return null;
  if (def.supply) return nextSupply(def, s);
  const sols = solutionSets(def);
  const consistent = (placed) => sols.find((sol) => placed.every(([i, k]) => sol.some((q) => q[0] === i && q[1] === k)));
  let placed = s.placed.slice();
  for (let cut = placed.length; cut >= 0; cut -= 1) {
    const keep = placed.slice(0, cut);
    const sol = consistent(keep);
    if (!sol) continue;
    if (cut < placed.length) { const [item, socket] = placed[placed.length - 1]; return { take: true, item, socket }; }
    const missing = sol.find((q) => !keep.some((p) => p[0] === q[0]));
    return missing ? { item: missing[0], socket: missing[1] } : null;
  }
  return null;
}

function nextSupply(def, s) {
  const ways = waysToMake(def.lanterns[0].need, def.supply.sizes).map((w) => w.join('+'));
  const have = def.lanterns.map((_, t) => contents(s, t).map((i) => payload(def, i)).sort((a, b) => b - a));
  const asg = Array(def.lanterns.length).fill(-1);
  const search = (t, used) => {
    if (t === have.length) return true;
    for (let w = 0; w < ways.length; w += 1) {
      if (used.includes(w)) continue;
      const wl = ways[w].split('+').map(Number);
      if (!sub(have[t], wl)) continue;
      asg[t] = w;
      if (search(t + 1, used.concat(w))) return true;
    }
    return false;
  };
  if (!search(0, [])) {
    // two lanterns repeat: take the last piece from the later one
    for (let t = have.length - 1; t >= 0; t -= 1) if (have[t].length) return { take: true, item: def.supply.sizes.indexOf(have[t][have[t].length - 1]), socket: t };
    return null;
  }
  for (let t = 0; t < have.length; t += 1) {
    const wl = ways[asg[t]].split('+').map(Number);
    const rest = sub(have[t], wl);
    if (rest && rest.length) return { item: def.supply.sizes.indexOf(rest[0]), socket: t };
  }
  return null;
}

/** Count the ways to trace every line with at most k threads (sequences, as the verifier counts them). */
export function countTrails(def, k = def.spools) {
  const names = Object.keys(def.stars);
  const E = def.edges;
  const used = Array(E.length).fill(false);
  let count = 0;
  const extend = (at, trail, made) => {
    if (used.every(Boolean)) { count += 1; return; }
    E.forEach(([a, b], i) => {
      if (used[i]) return;
      const to = a === at ? b : b === at ? a : null;
      if (!to) return;
      used[i] = true; trail.push(to); extend(to, trail, made); trail.pop(); used[i] = false;
    });
    if (made + 1 < k && trail.length > 1) for (const st of names) extend(st, [st], made + 1);
  };
  for (const st of names) extend(st, [st], 0);
  return count;
}

export const oddStars = (def) => {
  const d = {};
  Object.keys(def.stars).forEach((n) => { d[n] = 0; });
  def.edges.forEach(([a, b]) => { d[a] += 1; d[b] += 1; });
  return Object.keys(d).filter((n) => d[n] % 2);
};

/** Check a stored thread solution against the rules. */
export function trailsLegal(def, trails) {
  if (trails.length > def.spools) return false;
  const left = def.edges.map(([a, b]) => edgeKey(a, b));
  for (const t of trails) {
    for (let i = 0; i + 1 < t.length; i += 1) {
      const j = left.indexOf(edgeKey(t[i], t[i + 1]));
      if (j < 0 || !hasEdge(def, t[i], t[i + 1])) return false;
      left.splice(j, 1);
    }
  }
  return left.length === 0;
}

/** The stored solution of a carry puzzle as [item, socket] pairs. */
export function storedPairs(def) {
  const sol = def.solution;
  if (def.kind === 'bond') return def.supply ? sol.flatMap((sizes, t) => sizes.map((n) => [def.supply.sizes.indexOf(n), t])) : sol.map((p) => p.slice());
  if (def.kind === 'light') {
    if (def.mode === 'add') return sol.map((i) => [i, 0]);
    if (def.mode === 'garland') return Object.entries(sol).flatMap(([g, list]) => list.map((i) => [i, Number(g)]));
    return sol.flatMap((list, t) => list.map((i) => [i, t]));
  }
  if (def.kind === 'bridge') return [0, 1, 2].flatMap((t) => sol[t].map((i) => [i, t]));
  if (def.kind === 'moon' && def.mode === 'order') return sol.map((item, slot) => [item, slot]);
  if (def.kind === 'moon' && def.mode === 'ring') return Object.entries(sol).map(([slot, ph]) => [def.bubbles.indexOf(ph), Number(slot)]);
  return [];
}

export { nextLine, take, tracedKeys, undo, PUZZLES };
