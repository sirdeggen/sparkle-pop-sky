import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, byId } from '../src/games/sparkle-pop-sky/puzzles/data.js';
import { addLine, canFinish, canPlace, degree, isCarry, isSolved, newState, place, threadEnd } from '../src/games/sparkle-pop-sky/puzzles/engines.js';
import { countTrails, distinctSolutions, oddStars, solutionSets, storedPairs, trailsLegal, waysToMake } from '../src/games/sparkle-pop-sky/puzzles/solve.js';
import { fitChart, pointerHit, pointerSolved } from '../src/games/sparkle-pop-sky/charts.js';

const playStored = (def) => {
  let s = newState(def);
  for (const [item, socket] of storedPairs(def)) {
    assert.ok(canPlace(def, s, item, socket).ok, `${def.id}: ${item} into ${socket}`);
    s = place(def, s, item, socket);
  }
  return s;
};

test('every carry puzzle: the stored solution plays through the engine to solved', () => {
  for (const def of PUZZLES.filter((d) => isCarry(d))) assert.ok(isSolved(def, playStored(def)), def.id);
});

test('solver counts match the design', () => {
  const n = (id) => solutionSets(byId(id)).length;
  const d = (id) => distinctSolutions(byId(id));
  assert.equal(d('p01'), 2);
  assert.equal(d('p02'), 2); assert.equal(n('p02'), 5);
  assert.equal(d('p03'), 3);
  assert.equal(waysToMake(5, [1, 2, 3, 4]).length, 6);
  assert.equal(d('p05'), 1);
  assert.equal(d('p06'), 2);
  assert.equal(d('p07'), 1); assert.equal(n('p07'), 2);
  assert.equal(d('p08'), 1); assert.equal(n('p08'), 8);
  assert.equal(countTrails(byId('p09')), 2);
  assert.equal(countTrails(byId('p11')), 4);
  assert.equal(n('p12'), 2);
  assert.equal(d('p14'), 1);
  assert.equal(countTrails(byId('p15')), 480);
  assert.equal(countTrails(byId('p16')), 1152);
  assert.equal(d('p17'), 1);
});

test('thread puzzles: stored solution legal, spools are half the odd stars, fewer threads never solve', () => {
  for (const def of PUZZLES.filter((x) => x.kind === 'thread')) {
    assert.ok(trailsLegal(def, def.solution), def.id);
    assert.equal(def.spools, Math.max(1, oddStars(def).length / 2), `${def.id} spools`);
    if (def.spools > 1) assert.equal(countTrails(def, def.spools - 1), 0, `${def.id} with one fewer`);
  }
});

test('capacity: red with dim white glares in p06; clasps are respected', () => {
  const p06 = byId('p06');
  const s = place(p06, newState(p06), 0, 0); // red
  assert.equal(canPlace(p06, s, 4, 0).why, 'glare');
  const p03 = byId('p03');
  let t = place(p03, newState(p03), 0, 0);
  t = place(p03, t, 1, 0);
  assert.equal(canPlace(p03, t, 2, 0).why, 'clasp');
  const p01 = byId('p01');
  const u = place(p01, newState(p01), 1, 0); // three sparks
  assert.equal(canPlace(p01, u, 2, 0).why, 'full');
});

test('threads: only existing untraced lines, spools respected, canFinish sees dead ends', () => {
  const p09 = byId('p09');
  let s = newState(p09);
  assert.equal(addLine(p09, s, 'caph', 'gamma'), s);
  s = addLine(p09, s, 'schedar', 'gamma');
  assert.equal(threadEnd(s), 'gamma');
  assert.ok(!canFinish(p09, s), 'starting in the middle leaves a line behind');
  const p11 = byId('p11');
  let t = newState(p11);
  t = addLine(p11, t, 'alkaid', 'mizar');
  assert.ok(canFinish(p11, t));
  assert.equal(addLine(p11, t, 'alkaid', 'mizar').trails.length, 1, 'a traced line cannot be traced again');
  assert.equal(degree(p11, 'megrez'), 3);
  const p15 = byId('p15');
  let u = newState(p15);
  u = addLine(p15, u, 'meissa', 'betelgeuse');
  u = addLine(p15, u, 'saiph', 'rigel');
  assert.equal(u.trails.length, 2);
  const w = addLine(p15, u, 'mintaka', 'alnilam');
  assert.equal(w, u, 'no spool is left');
});

test('charts: every touchable star is far enough apart on the zones', () => {
  const zones = { L: [660, 591, 64], P: [722, 512, 64], phone: [359, 388, 40] };
  for (const def of PUZZLES.filter((x) => x.stars)) {
    const names = def.touch || Object.keys(def.stars);
    for (const [z, [w, h, min]] of Object.entries(zones)) {
      const fit = fitChart(def.box, { x: 0, y: 0, w, h });
      let m = Infinity;
      for (let i = 0; i < names.length; i += 1) for (let j = i + 1; j < names.length; j += 1) {
        const a = def.stars[names[i]]; const b = def.stars[names[j]];
        m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1]) * fit.s);
      }
      assert.ok(m >= min - 0.5, `${def.id} ${z}: ${m.toFixed(1)}`);
    }
  }
});

test('p10: only the Pole Star lies at about five gaps', () => {
  const def = byId('p10');
  for (let r = 0.5; r <= 9; r += 0.05) {
    const hit = pointerHit(def, r);
    if (r >= def.accept[0] && r <= def.accept[1]) assert.equal(hit, 'polaris', `r=${r}`);
    assert.equal(pointerSolved(def, r), hit === 'polaris' && r >= 4.7 && r <= 5.7);
  }
  assert.ok(pointerSolved(def, 5.2));
  assert.ok(!pointerSolved(def, 2.5));
});

test('p16: the pointers still point at the Pole Star within 20 degrees', () => {
  const d = byId('p16').stars;
  const a1 = Math.atan2(d.dubhe[1] - d.merak[1], d.dubhe[0] - d.merak[0]);
  const a2 = Math.atan2(d.polaris[1] - d.dubhe[1], d.polaris[0] - d.dubhe[0]);
  assert.ok(Math.abs(((a1 - a2) * 180) / Math.PI) <= 20);
});
