import test from 'node:test';
import assert from 'node:assert/strict';
import { angDiff, follows, litFraction, litSide, matches, nearestPhase, phaseOfDate, terminator } from '../src/games/sparkle-pop-sky/moon.js';

test('lit fraction and side at the eight angles', () => {
  const want = [[0, 0, 'none'], [45, 0.146, 'R'], [90, 0.5, 'R'], [135, 0.854, 'R'], [180, 1, 'none'], [225, 0.854, 'L'], [270, 0.5, 'L'], [315, 0.146, 'L']];
  for (const [theta, frac, side] of want) {
    assert.ok(Math.abs(litFraction(theta) - frac) < 0.001, `${theta}`);
    assert.equal(litSide(theta), side, `${theta}`);
  }
  assert.ok(Math.abs(terminator(90)) < 1e-9);
});

test('matches wraps round the circle', () => {
  assert.ok(matches(350, 10, 25));
  assert.ok(!matches(350, 40, 25));
  assert.equal(angDiff(0, 359), 1);
  assert.equal(nearestPhase(358), 0);
});

test('real moon phase from a date', () => {
  assert.equal(phaseOfDate(new Date('2000-01-06T18:14:00Z')), 0);
  const full = phaseOfDate(new Date('2024-12-15T12:00:00Z'));
  assert.ok(Math.abs(full - 4) <= 1);
  const seq = [];
  for (let d = 0; d < 30; d += 1) seq.push(phaseOfDate(new Date(Date.UTC(2024, 0, 1 + d, 12))));
  let jumps = 0;
  for (let i = 1; i < seq.length; i += 1) if (seq[i] !== seq[i - 1]) { assert.equal((seq[i - 1] + 1) % 8, seq[i]); jumps += 1; }
  assert.ok(jumps >= 7);
  assert.ok(seq.every((x) => x >= 0 && x <= 7));
});

test('the cycle rule', () => {
  assert.ok(follows(7, 0, 1));
  assert.ok(follows(6, 0, 2));
  assert.ok(!follows(2, 6, 2));
});
