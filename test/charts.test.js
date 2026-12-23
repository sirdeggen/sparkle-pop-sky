import test from 'node:test';
import assert from 'node:assert/strict';
import { fitChart, gapsAlong, nearestStar, projectOnRay, toChart, toScreen } from '../src/games/sparkle-pop-sky/charts.js';
import { byId } from '../src/games/sparkle-pop-sky/puzzles/data.js';

test('a chart fits its zone with contain and is centred', () => {
  const fit = fitChart([1000, 600], { x: 100, y: 50, w: 660, h: 591 });
  assert.ok(Math.abs(fit.s - 0.66) < 1e-9);
  const p = toScreen(fit, [500, 300]);
  assert.ok(Math.abs(p.x - 430) < 1e-6 && Math.abs(p.y - (50 + 591 / 2)) < 1e-6);
  const back = toChart(fit, p);
  assert.ok(Math.abs(back[0] - 500) < 1e-6 && Math.abs(back[1] - 300) < 1e-6);
});

test('the nearest star wins, so there is no dead zone between stars', () => {
  const stars = { a: { x: 0, y: 0 }, b: { x: 100, y: 0 } };
  assert.equal(nearestStar({ x: 49, y: 0 }, stars, 60), 'a');
  assert.equal(nearestStar({ x: 51, y: 0 }, stars, 60), 'b');
  assert.equal(nearestStar({ x: 50, y: 90 }, stars, 60), null);
});

test('a finger is projected onto the ray from Merak through Dubhe and measured in gaps', () => {
  const def = byId('p10');
  const m = { x: def.stars.merak[0], y: def.stars.merak[1] };
  const d = { x: def.stars.dubhe[0], y: def.stars.dubhe[1] };
  const gap = Math.hypot(d.x - m.x, d.y - m.y);
  const tip = { x: d.x + 30, y: d.y - gap * 5.2 };
  const r = projectOnRay(m, d, tip);
  assert.ok(Math.abs(r.t - 5.2) < 1e-6);
  assert.ok(Math.abs(gapsAlong(m, d, { x: d.x, y: d.y }) - 0) < 1e-9);
  assert.ok(Math.abs(r.point.x - d.x) < 1e-6, 'the thread stays on its line');
});
