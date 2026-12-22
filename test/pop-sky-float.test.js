import assert from 'node:assert/strict';
import test from 'node:test';
import { createFloat, densityFor } from '../src/games/sparkle-pop-sky/float.js';

const FRAME = 1000 / 60;

function frames(float, n, opts) {
  for (let i = 0; i < n; i += 1) float.step(FRAME, opts);
}

test('two overlapping beads push apart instead of sitting inside each other', () => {
  const float = createFloat(800, 600);
  const a = { state: 'float', x: 200, y: 300, r: 40, rise: 0 };
  const b = { state: 'float', x: 230, y: 300, r: 40, rise: 0 };
  float.adopt(a);
  float.adopt(b);
  frames(float, 60, { lift: false });
  const apart = Math.hypot(a.x - b.x, a.y - b.y);
  assert.ok(apart > 68 && apart < 100, `separated by ${apart}`);
  float.destroy();
});

test('a heavier bead climbs more slowly than a light one', () => {
  const float = createFloat(500, 900);
  const light = { state: 'float', x: 120, y: 700, r: 48, density: densityFor('gold'), rise: 0, freq: 0 };
  const heavy = { state: 'float', x: 360, y: 700, r: 48, density: densityFor('sleepy'), rise: 0, freq: 0 };
  float.adopt(light);
  float.adopt(heavy);
  frames(float, 120);
  assert.ok(light.y < heavy.y - 40, `light ${light.y} heavy ${heavy.y}`);
  assert.ok(heavy.y < 700, 'the heavy bead still rises');
  float.destroy();
});

test('a long hitch does not fling a bead across the sky', () => {
  const float = createFloat(400, 800);
  const bead = { state: 'float', x: 200, y: 400, r: 50, rise: 0, freq: 0 };
  float.adopt(bead);
  const y0 = bead.y;
  const steps = float.step(5000);
  assert.ok(steps <= 3);
  assert.ok(Math.abs(bead.y - y0) < 8, `moved ${bead.y - y0}`);
  float.destroy();
});

test('a bead is pulled toward a clear lane and is not snapped there', () => {
  const float = createFloat(800, 600);
  const bead = { state: 'float', x: 200, y: 400, r: 40, rise: 0, freq: 0 };
  float.adopt(bead);
  let previous = bead.x;
  for (let i = 0; i < 120; i += 1) {
    float.step(FRAME, { steer: () => 400 });
    assert.ok(Math.abs(bead.x - previous) < 12, `jumped ${bead.x - previous}`);
    previous = bead.x;
  }
  assert.ok(bead.x > 250 && bead.x < 380, `ended at ${bead.x}`);
  float.destroy();
});

test('celebration dolls fall onto the shelf, rest, and hop when poked', () => {
  const float = createFloat(800, 600);
  const pal = { id: 'star' };
  float.beginShelf({
    centerY: 420,
    width: 800,
    pieces: [{ pal, x: 400, y: 180, r: 34 }],
  });
  frames(float, 200, { lift: false });
  assert.ok(pal.y > 340 && pal.y < 390, `rested at ${pal.y}`);
  const rest = pal.y;
  float.poke(pal.body, 0, -480);
  let peak = rest;
  for (let i = 0; i < 50; i += 1) {
    float.step(FRAME, { lift: false });
    peak = Math.min(peak, pal.y);
  }
  assert.ok(rest - peak > 40, `hopped ${rest - peak}`);
  frames(float, 160, { lift: false });
  assert.ok(Math.abs(pal.y - rest) < 8, `came back to ${pal.y}`);
  float.destroy();
});
