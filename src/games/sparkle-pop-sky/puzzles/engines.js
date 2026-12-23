// The rules of every puzzle kind, as pure functions: no DOM, no clock. A state is plain data and is
// never changed in place. Carry kinds keep `placed`, a list of [item, socket] pairs in the order they
// were placed; threads keep `trails`; the lamp keeps `{ target, lamp }`.
import { fits, mixLight, nameOf, paintOver, raw, sameVec, vec } from '../colors.js';
import { follows } from '../moon.js';

export const CARRY = new Set(['bond', 'light', 'moon', 'bridge']);
export const isCarry = (def) => def.kind === 'bond' || def.kind === 'light' || def.kind === 'bridge' || (def.kind === 'moon' && def.mode !== 'lamp');
export const isThread = (def) => def.kind === 'thread';
export const isLamp = (def) => def.kind === 'moon' && def.mode === 'lamp';
const sum = (a) => a.reduce((s, x) => s + x, 0);

export function newState(def) {
  if (isThread(def)) return { trails: [] };
  if (isLamp(def)) return { target: 0, lamp: 0 };
  if (def.kind === 'pointer') return {};
  return { placed: [] };
}

/** The things she can carry, as payloads. Bond with a supply: the sizes on the fountain (an item is the index of its size). */
export function items(def) {
  if (def.kind === 'bond') return def.supply ? def.supply.sizes.slice() : def.bubbles.slice();
  if (def.kind === 'light') return def.mode === 'paint' ? def.paints.map(vec) : def.bubbles.map(vec);
  if (def.kind === 'bridge') return def.bubbles.slice();
  if (def.kind === 'moon') return def.mode === 'order' ? def.moons.slice() : def.bubbles.slice();
  return [];
}
export const payload = (def, item) => items(def)[item];

export function sockets(def) {
  if (def.kind === 'bond' || def.kind === 'bridge') return def.lanterns.map((_, i) => i);
  if (def.kind === 'light') {
    if (def.mode === 'add') return [0];
    if (def.mode === 'garland') return def.gaps.slice();
    return def.lanterns.map((_, i) => i);
  }
  if (def.kind === 'moon') return def.mode === 'order' ? def.slots.map((_, i) => i) : def.gaps.slice();
  return [];
}

export const contents = (s, socket) => s.placed.filter((p) => p[1] === socket).map((p) => p[0]);
export const isPlaced = (s, item) => s.placed.some((p) => p[0] === item);
export const socketOf = (s, item) => s.placed.find((p) => p[0] === item)?.[1] ?? null;

/** The total a socket holds: sparks (number), light (vector), or phase (moon). */
export function totals(def, s, socket) {
  const here = contents(s, socket);
  if (def.kind === 'bond') return sum(here.map((i) => payload(def, i)));
  if (def.kind === 'light') {
    if (def.mode === 'paint') return paintOver(here.map((i) => payload(def, i)));
    return mixLight(here.map((i) => payload(def, i)));
  }
  if (def.kind === 'bridge') return { n: sum(here.map((i) => def.bubbles[i].n)), v: mixLight(here.map((i) => def.bubbles[i].l)) };
  return null;
}

const clasps = (def, socket) => {
  if (def.kind === 'bond') return def.lanterns[socket].clasps ?? Infinity;
  if (def.kind === 'light') return def.mode === 'add' ? def.lens.clasps : def.clasps;
  if (def.kind === 'bridge') return def.maxPer;
  return Infinity;
};

/** Can this item go into this socket now? { ok } or { ok: false, why: 'full' | 'glare' | 'clasp' | 'taken' | 'placed' | 'nowhere' }. */
export function canPlace(def, s, item, socket) {
  if (!sockets(def).includes(socket)) return { ok: false, why: 'nowhere' };
  if (!(def.kind === 'bond' && def.supply) && isPlaced(s, item)) return { ok: false, why: 'placed' };
  if (item == null || payload(def, item) === undefined) return { ok: false, why: 'nowhere' };
  const here = contents(s, socket);
  if (def.kind === 'moon') return here.length ? { ok: false, why: 'taken' } : { ok: true };
  if (here.length >= clasps(def, socket)) return { ok: false, why: 'clasp' };
  if (def.kind === 'bond') {
    const need = def.lanterns[socket].need;
    return sum(here.map((i) => payload(def, i))) + payload(def, item) > need ? { ok: false, why: 'full' } : { ok: true };
  }
  if (def.kind === 'light') {
    if (def.mode === 'paint') return { ok: true };
    return fits(mixLight([...here, item].map((i) => payload(def, i)))) ? { ok: true } : { ok: false, why: 'glare' };
  }
  if (def.kind === 'bridge') {
    const b = def.bubbles[item];
    if (sum(here.map((i) => def.bubbles[i].n)) + b.n > def.lanterns[socket].need) return { ok: false, why: 'full' };
    return fits(mixLight([...here.map((i) => def.bubbles[i].l), b.l])) ? { ok: true } : { ok: false, why: 'glare' };
  }
  return { ok: true };
}

export function place(def, s, item, socket) {
  return { ...s, placed: [...s.placed, [item, socket]] };
}

/** Take an item back out. For the fountain, several pieces share a size: the socket picks which. */
export function take(def, s, item, socket) {
  for (let i = s.placed.length - 1; i >= 0; i -= 1) {
    if (s.placed[i][0] === item && (socket == null || s.placed[i][1] === socket)) {
      return { ...s, placed: s.placed.filter((_, j) => j !== i) };
    }
  }
  return s;
}

/** Undo the last thing placed. Returns { s, item, socket } or null. */
export function undo(def, s) {
  if (isThread(def)) {
    if (!s.trails.length) return null;
    const trails = s.trails.map((t) => t.slice());
    const last = trails[trails.length - 1];
    const gone = last.pop();
    if (last.length < 2) trails.pop();
    return { s: { trails }, star: gone };
  }
  if (!s.placed?.length) return null;
  const [item, socket] = s.placed[s.placed.length - 1];
  return { s: { ...s, placed: s.placed.slice(0, -1) }, item, socket };
}

export const placedCount = (def, s) => {
  if (isThread(def)) return s.trails.reduce((n, t) => n + t.length - 1, 0);
  if (isLamp(def)) return s.target;
  return s.placed ? s.placed.length : 0;
};

const sortedKey = (list) => list.slice().sort((a, b) => b - a).join('+');
/** Sparks in each lantern of the fountain puzzle, as sorted keys: '4+1'. */
export function wayKeys(def, s) {
  return def.lanterns.map((_, t) => sortedKey(contents(s, t).map((i) => payload(def, i))));
}

/** A lantern of the fountain puzzle which repeats an earlier one (same friends, same way). */
export function repeats(def, s) {
  const keys = wayKeys(def, s);
  return keys.map((k, t) => k !== '' && keys.indexOf(k) !== t);
}

export function isSolved(def, s) {
  if (isThread(def)) return def.edges.every(([a, b]) => tracedKeys(s).has(edgeKey(a, b)));
  if (isLamp(def)) return s.target >= def.targets.length;
  if (def.kind === 'pointer') return Boolean(s.done);
  if (def.kind === 'bond') {
    const ok = def.lanterns.every((l, t) => totals(def, s, t) === l.need);
    if (!ok) return false;
    if (def.distinct) return !repeats(def, s).some(Boolean);
    return true;
  }
  if (def.kind === 'light') {
    if (def.mode === 'add') return contents(s, 0).length > 0 && sameVec(totals(def, s, 0), vec(def.lens.target));
    if (def.mode === 'garland') return def.gaps.every((g) => contents(s, g).length > 0 && sameVec(totals(def, s, g), vec(def.row[g])));
    return def.lanterns.every((l, t) => contents(s, t).length > 0 && sameVec(totals(def, s, t), vec(l.target)));
  }
  if (def.kind === 'bridge') {
    return def.lanterns.every((l, t) => { const x = totals(def, s, t); return x.n === l.need && sameVec(x.v, vec(l.target)); });
  }
  if (def.kind === 'moon') {
    if (def.mode === 'order') return def.slots.every((ph, k) => contents(s, k).length === 1 && def.moons[contents(s, k)[0]] === ph);
    return def.gaps.every((g) => contents(s, g).length === 1 && def.bubbles[contents(s, g)[0]] === def.solution[g]);
  }
  return false;
}

/** Moon links: for order and ring, which neighbours belong together (true gold link, false dark link). */
export function moonLinks(def, s) {
  if (def.kind !== 'moon' || def.mode === 'lamp') return [];
  const phaseAt = (k) => {
    if (def.mode === 'ring') {
      if (def.given[k] !== undefined) return def.given[k];
      const c = contents(s, k);
      return c.length ? def.bubbles[c[0]] : null;
    }
    const c = contents(s, k);
    return c.length ? def.moons[c[0]] : null;
  };
  const n = def.mode === 'ring' ? 8 : def.slots.length;
  const step = def.mode === 'ring' ? 1 : 2;
  const out = [];
  const last = def.mode === 'ring' ? n : n - 1;
  for (let k = 0; k < last; k += 1) {
    const a = phaseAt(k);
    const b = phaseAt((k + 1) % n);
    out.push(a == null || b == null ? null : follows(a, b, step));
  }
  return out;
}

export const lightName = (def, s, socket) => nameOf(totals(def, s, socket));

// ---- threads ----
export const edgeKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export function tracedKeys(s) {
  const set = new Set();
  for (const t of s.trails) for (let i = 0; i + 1 < t.length; i += 1) set.add(edgeKey(t[i], t[i + 1]));
  return set;
}
export const threadEnd = (s) => (s.trails.length ? s.trails[s.trails.length - 1].slice(-1)[0] : null);
export const hasEdge = (def, a, b) => def.edges.some(([x, y]) => edgeKey(x, y) === edgeKey(a, b));
export const spoolsLeft = (def, s) => def.spools - s.trails.length;
export const degree = (def, star) => def.edges.filter((e) => e.includes(star)).length;
export const remaining = (def, s) => { const t = tracedKeys(s); return def.edges.filter(([a, b]) => !t.has(edgeKey(a, b))); };

/** Can a line be drawn from `from` to `to`? Continues the thread if `from` is its end, else begins one if a spool is left. */
export function canLine(def, s, from, to) {
  if (!hasEdge(def, from, to)) return { ok: false, why: 'noline' };
  if (tracedKeys(s).has(edgeKey(from, to))) return { ok: false, why: 'traced' };
  if (threadEnd(s) === from) return { ok: true, extends: true };
  if (s.trails.length >= def.spools) return { ok: false, why: 'spools' };
  return { ok: true, extends: false };
}
export function addLine(def, s, from, to) {
  const c = canLine(def, s, from, to);
  if (!c.ok) return s;
  const trails = s.trails.map((t) => t.slice());
  if (c.extends) trails[trails.length - 1].push(to);
  else trails.push([from, to]);
  return { trails };
}

export function canFinish(def, s) {
  const names = Object.keys(def.stars);
  const idx = Object.fromEntries(names.map((n, i) => [n, i]));
  const E = def.edges.map(([a, b]) => [idx[a], idx[b]]);
  const full = (1 << E.length) - 1;
  const inc = names.map((_, i) => E.map((e, k) => (e[0] === i || e[1] === i ? k : -1)).filter((k) => k >= 0));
  let mask0 = 0;
  const t = tracedKeys(s);
  def.edges.forEach(([a, b], k) => { if (t.has(edgeKey(a, b))) mask0 |= 1 << k; });
  const memo = new Map();
  const go = (mask, at, left) => {
    if (mask === full) return true;
    const key = `${mask},${at},${left}`;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    if (at >= 0) {
      for (const k of inc[at]) {
        if (mask & (1 << k)) continue;
        const to = E[k][0] === at ? E[k][1] : E[k][0];
        if (go(mask | (1 << k), to, left)) { ok = true; break; }
      }
    }
    if (!ok && left > 0) {
      for (let st = 0; st < names.length && !ok; st += 1) {
        if (inc[st].some((k) => !(mask & (1 << k))) && go(mask, st, left - 1)) ok = true;
      }
    }
    memo.set(key, ok);
    return ok;
  };
  const end = threadEnd(s);
  return go(mask0, end == null ? -1 : idx[end], def.spools - s.trails.length);
}

/** The next line of some way to finish from here: { from, to }, or { take: true } when stuck. */
export function nextLine(def, s) {
  if (isSolved(def, s)) return null;
  if (!canFinish(def, s)) return { take: true };
  const end = threadEnd(s);
  const rem = remaining(def, s);
  const tryEdge = (from, to) => {
    const c = canLine(def, s, from, to);
    return c.ok && canFinish(def, addLine(def, s, from, to));
  };
  if (end) for (const [a, b] of rem) { const [from, to] = a === end ? [a, b] : b === end ? [b, a] : [null, null]; if (from && tryEdge(from, to)) return { from, to }; }
  for (const [a, b] of rem) {
    if (tryEdge(a, b)) return { from: a, to: b };
    if (tryEdge(b, a)) return { from: b, to: a };
  }
  return { take: true };
}

// ---- save shapes ----
export function serialize(def, s) {
  if (isThread(def)) return { trails: s.trails.map((t) => t.slice()) };
  if (isLamp(def)) return { target: s.target, lamp: Math.round(s.lamp) % 360 };
  if (def.kind === 'pointer') return {};
  if (def.kind === 'bond' && def.supply) return { lanterns: def.lanterns.map((_, t) => contents(s, t).map((i) => payload(def, i))) };
  if (def.kind === 'light' && def.mode === 'add') return { placed: s.placed.map((p) => p[0]) };
  if (def.kind === 'moon' && def.mode === 'order') {
    const slots = def.slots.map(() => null);
    s.placed.forEach(([i, k]) => { slots[k] = i; });
    return { slots };
  }
  return { placed: s.placed.map((p) => p.slice()) };
}

const int = (x) => Number.isInteger(x);
/** Rebuild a state from saved data. Any piece that is not legal is dropped, never trusted. */
export function restore(def, rawState) {
  let s = newState(def);
  const r = rawState && typeof rawState === 'object' ? rawState : {};
  if (isThread(def)) {
    const traced = new Set();
    const trails = [];
    for (const t of Array.isArray(r.trails) ? r.trails : []) {
      if (trails.length >= def.spools) break;
      if (!Array.isArray(t) || typeof t[0] !== 'string' || !def.stars[t[0]]) continue;
      const out = [t[0]];
      for (let i = 0; i + 1 < t.length; i += 1) {
        const key = typeof t[i + 1] === 'string' ? edgeKey(t[i], t[i + 1]) : null;
        if (!key || !hasEdge(def, t[i], t[i + 1]) || traced.has(key)) break;
        traced.add(key);
        out.push(t[i + 1]);
      }
      if (out.length >= 2) trails.push(out);
    }
    return { trails };
  }
  if (isLamp(def)) {
    const target = int(r.target) ? Math.max(0, Math.min(def.targets.length, r.target)) : 0;
    const lamp = Number.isFinite(r.lamp) ? ((Math.round(r.lamp) % 360) + 360) % 360 : 0;
    return { target, lamp };
  }
  if (def.kind === 'pointer') return {};
  let pairs = [];
  if (def.kind === 'bond' && def.supply) {
    const L = Array.isArray(r.lanterns) ? r.lanterns : [];
    L.slice(0, def.lanterns.length).forEach((list, t) => {
      if (Array.isArray(list)) list.forEach((n) => { if (def.supply.sizes.includes(n)) pairs.push([def.supply.sizes.indexOf(n), t]); });
    });
  } else if (def.kind === 'light' && def.mode === 'add') {
    pairs = (Array.isArray(r.placed) ? r.placed : []).filter(int).map((i) => [i, 0]);
  } else if (def.kind === 'moon' && def.mode === 'order') {
    (Array.isArray(r.slots) ? r.slots : []).forEach((i, k) => { if (int(i)) pairs.push([i, k]); });
  } else {
    pairs = (Array.isArray(r.placed) ? r.placed : []).filter((p) => Array.isArray(p) && int(p[0]) && int(p[1])).map((p) => [p[0], p[1]]);
  }
  for (const [item, socket] of pairs) {
    if (canPlace(def, s, item, socket).ok) s = place(def, s, item, socket);
  }
  return s;
}
void raw;
