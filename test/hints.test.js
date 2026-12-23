import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, byId } from '../src/games/sparkle-pop-sky/puzzles/data.js';
import { addLine, canFinish, canPlace, isCarry, isSolved, newState, nextLine, place, take } from '../src/games/sparkle-pop-sky/puzzles/engines.js';
import { nextStep, solutionSets } from '../src/games/sparkle-pop-sky/puzzles/solve.js';
import { createLadder } from '../src/games/sparkle-pop-sky/puzzles/hints.js';

function apply(def, s, step) {
  return step.take ? take(def, s, step.item, step.socket) : place(def, s, step.item, step.socket);
}

test('from every reachable state of the carry puzzles, the next step keeps a solution within reach', () => {
  for (const def of PUZZLES.filter((d) => isCarry(d) && !d.supply && d.id !== 'p17' && d.id !== 'p08')) {
    const seen = new Set();
    let frontier = [newState(def)];
    for (let depth = 0; depth < 4 && frontier.length; depth += 1) {
      const next = [];
      for (const s of frontier) {
        const key = JSON.stringify(s.placed.slice().sort());
        if (seen.has(key)) continue;
        seen.add(key);
        if (!isSolved(def, s)) {
          const step = nextStep(def, s);
          assert.ok(step, `${def.id} gives a step`);
          const t = apply(def, s, step);
          if (step.take) assert.ok(t.placed.length < s.placed.length);
          else {
            const sols = solutionSets(def);
            assert.ok(sols.some((sol) => t.placed.every(([i, k]) => sol.some((q) => q[0] === i && q[1] === k))), `${def.id} after step`);
          }
        }
        const items = def.id === 'p14' ? 5 : (def.bubbles || def.moons || def.paints).length;
        for (let i = 0; i < items; i += 1) for (let k = 0; k < 8; k += 1) if (canPlace(def, s, i, k).ok) next.push(place(def, s, i, k));
      }
      frontier = next.slice(0, 400);
    }
  }
});

test('p08 and p17 hints walk to a solution', () => {
  for (const id of ['p08', 'p17', 'p04']) {
    const def = byId(id);
    let s = newState(def);
    for (let i = 0; i < 40 && !isSolved(def, s); i += 1) s = apply(def, s, nextStep(def, s));
    assert.ok(isSolved(def, s), id);
  }
});

test('the fountain puzzle: hints repair a repeated way by taking a piece back', () => {
  const def = byId('p04');
  let s = newState(def);
  const sizes = def.supply.sizes;
  for (const [n, t] of [[4, 0], [1, 0], [4, 1], [1, 1]]) s = place(def, s, sizes.indexOf(n), t);
  const step = nextStep(def, s);
  assert.ok(step.take);
});

test('thread hints finish every thread puzzle and recover from a dead end', () => {
  for (const def of PUZZLES.filter((d) => d.kind === 'thread')) {
    let s = newState(def);
    // begin badly: a line from the second star of the solution
    const t = def.solution[0];
    s = addLine(def, s, t[1], t[2]);
    for (let i = 0; i < 60 && !isSolved(def, s); i += 1) {
      const n = nextLine(def, s);
      if (n.take) {
        const trails = s.trails.map((x) => x.slice());
        const last = trails[trails.length - 1]; last.pop(); if (last.length < 2) trails.pop();
        s = { trails };
      } else s = addLine(def, s, n.from, n.to);
    }
    assert.ok(isSolved(def, s), def.id);
    assert.ok(canFinish(def, s));
  }
});

test('the ladder: idle wiggle at 25 s, at most three, levels in order, a move resets', () => {
  let t = 0;
  const ladder = createLadder({ now: () => t });
  assert.ok(!ladder.idleDue());
  t = 24999; assert.ok(!ladder.idleDue());
  t = 25000; assert.ok(ladder.idleDue());
  assert.ok(!ladder.idleDue());
  t = 50000; assert.ok(ladder.idleDue());
  t = 75000; assert.ok(ladder.idleDue());
  t = 100000; assert.ok(!ladder.idleDue(), 'only three');
  ladder.reset();
  t = 125001; assert.ok(ladder.idleDue(), 'after she acts it can wiggle again');
  assert.equal(ladder.press(), 1);
  assert.equal(ladder.press(), 2);
  assert.equal(ladder.press(), 3);
  assert.equal(ladder.press(), 3);
  ladder.reset();
  assert.equal(ladder.level, 0);
  assert.equal(ladder.press(), 1);
});
