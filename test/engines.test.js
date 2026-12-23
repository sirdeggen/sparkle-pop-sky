import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, byId } from '../src/games/sparkle-pop-sky/puzzles/data.js';
import { addLine, canPlace, isCarry, isLamp, isSolved, newState, place, placedCount, repeats, restore, serialize, take, undo } from '../src/games/sparkle-pop-sky/puzzles/engines.js';
import { storedPairs } from '../src/games/sparkle-pop-sky/puzzles/solve.js';

test('serialize and restore round-trip along every stored solution', () => {
  for (const def of PUZZLES.filter(isCarry)) {
    let s = newState(def);
    for (const [item, socket] of storedPairs(def)) {
      s = place(def, s, item, socket);
      const back = restore(def, JSON.parse(JSON.stringify(serialize(def, s))));
      assert.deepEqual(back.placed.slice().sort(), s.placed.slice().sort(), def.id);
    }
    assert.ok(isSolved(def, s), def.id);
  }
  for (const def of PUZZLES.filter((d) => d.kind === 'thread')) {
    let s = newState(def);
    for (const trail of def.solution) {
      for (let i = 0; i + 1 < trail.length; i += 1) {
        s = addLine(def, s, trail[i], trail[i + 1]);
        assert.deepEqual(restore(def, JSON.parse(JSON.stringify(serialize(def, s)))).trails, s.trails, def.id);
      }
    }
    assert.ok(isSolved(def, s), def.id);
  }
});

test('restore drops illegal, out of range and duplicated pieces', () => {
  const p02 = byId('p02');
  const s = restore(p02, { placed: [[1, 0], [1, 1], [99, 0], [3, 7], 'x', [0, 1.5], [3, 0], [4, 0]] });
  assert.deepEqual(s.placed, [[1, 0], [3, 0]]);
  assert.deepEqual(restore(p02, null).placed, []);
  assert.deepEqual(restore(p02, 'junk').placed, []);
  const p09 = byId('p09');
  assert.deepEqual(restore(p09, { trails: [['caph', 'gamma', 'x'], 5, ['schedar', 'gamma']] }).trails, [['schedar', 'gamma']]);
  const p13 = byId('p13');
  assert.deepEqual(restore(p13, { target: 9, lamp: 'x' }), { target: 3, lamp: 0 });
});

test('place, take and undo', () => {
  const p01 = byId('p01');
  let s = place(p01, newState(p01), 1, 0);
  s = place(p01, s, 0, 0);
  assert.equal(placedCount(p01, s), 2);
  assert.equal(take(p01, s, 1).placed.length, 1);
  const u = undo(p01, s);
  assert.equal(u.item, 0);
  assert.equal(u.s.placed.length, 1);
  assert.equal(undo(p01, newState(p01)), null);
});

test('moon string and ring: a moon goes only into an empty hook', () => {
  const p12 = byId('p12');
  const s = place(p12, newState(p12), 0, 0);
  assert.equal(canPlace(p12, s, 1, 0).why, 'taken');
  const p14 = byId('p14');
  assert.equal(canPlace(p14, newState(p14), 0, 0).why, 'nowhere', 'a given slot is fixed');
  assert.ok(canPlace(p14, newState(p14), 0, 1).ok);
});

test('the fountain: a lantern that repeats an earlier way is flagged and does not solve', () => {
  const p04 = byId('p04');
  let s = newState(p04);
  const sizes = p04.supply.sizes;
  const put = (n, t) => { s = place(p04, s, sizes.indexOf(n), t); };
  put(4, 0); put(1, 0); put(1, 1); put(4, 1);
  assert.deepEqual(repeats(p04, s), [false, true, false, false]);
  put(3, 2); put(2, 2); put(2, 3); put(2, 3); put(1, 3);
  assert.ok(!isSolved(p04, s));
  s = take(p04, s, sizes.indexOf(1), 1); s = take(p04, s, sizes.indexOf(4), 1);
  put(3, 1); put(1, 1); put(1, 1);
  assert.ok(isSolved(p04, s));
});

test('the lamp state restores and counts targets', () => {
  const def = byId('p13');
  assert.ok(isLamp(def));
  assert.ok(isSolved(def, { target: 3, lamp: 0 }));
  assert.ok(!isSolved(def, { target: 2, lamp: 0 }));
});
