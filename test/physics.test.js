import assert from 'node:assert/strict';
import test from 'node:test';
import { actionGate, fillLevel, hitBubble, maxBubblesForHeight, pickSpawnX } from '../src/games/sparkle-pop-sky/physics.js';

test('topmost floating bubble wins the tap', () => {
  const bubbles = [
    { state: 'float', x: 100, y: 100, r: 40 },
    { state: 'float', x: 110, y: 110, r: 40 },
  ];
  assert.equal(hitBubble(bubbles, 100, 100), bubbles[1]);
});

test('popping and far-away bubbles are not hits', () => {
  const bubbles = [
    { state: 'pop', x: 50, y: 50, r: 40 },
    { state: 'float', x: 200, y: 200, r: 30 },
  ];
  assert.equal(hitBubble(bubbles, 50, 50), null);
  assert.equal(hitBubble(bubbles, 200, 200), bubbles[1]);
});

test('a near miss from a small finger still pops, and a far miss does not', () => {
  const bubbles = [{ state: 'float', x: 200, y: 200, r: 30 }];
  // Reach is the bead plus a little slop, and never smaller than half a finger.
  assert.equal(hitBubble(bubbles, 244, 200), bubbles[0]);
  assert.equal(hitBubble(bubbles, 254, 200), null);
});

test('the jar starts with a shimmer and never quite overflows', () => {
  assert.equal(fillLevel(0), 7);
  assert.ok(fillLevel(3) > fillLevel(1));
  assert.ok(fillLevel(80) <= 90);
  assert.ok(fillLevel(2) >= 7);
});

test('spawn stays on screen and short screens hold fewer bubbles', () => {
  for (let i = 0; i < 20; i += 1) {
    const x = pickSpawnX(800, 60, [], 700);
    assert.ok(x >= 72 && x <= 728);
  }
  assert.equal(maxBubblesForHeight(800), 10);
  assert.equal(maxBubblesForHeight(600), 7);
});

test('the party buttons wake a moment after the party starts', () => {
  const gate = actionGate(1000);
  assert.equal(gate.awake(1050), false);
  assert.equal(gate.awake(1899), false);
  assert.equal(gate.awake(1900), true);
  assert.equal(gate.tap(1950), true);
});

test('a finger still tapping away keeps the party buttons asleep until it pauses', () => {
  const gate = actionGate(0);
  // A child keeps popping every quarter second for two seconds after the party starts.
  for (let t = 50; t <= 2050; t += 250) assert.equal(gate.tap(t), false);
  assert.equal(gate.awake(2600), false);
  assert.equal(gate.awake(2650), true);
  // Once awake, taps no longer push the buttons back to sleep.
  assert.equal(gate.tap(2700), true);
  assert.equal(gate.awake(2710), true);
});
