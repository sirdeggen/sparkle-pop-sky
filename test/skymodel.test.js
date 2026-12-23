import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/games/sparkle-pop-sky/save.js';
import { skyModel } from '../src/games/sparkle-pop-sky/skymodel.js';

const kinds = (s) => skyModel(s, new Date('2024-12-15T12:00:00Z')).map((e) => e.kind);

test('a plain save gives plain night', () => {
  assert.deepEqual(kinds(fresh()), []);
});

test('each puzzle done adds exactly its element', () => {
  const s = fresh();
  s.story.done = ['p01'];
  assert.deepEqual(kinds(s), ['hill']);
  s.story.done = ['p01', 'p05', 'p06'];
  const els = skyModel(s);
  assert.equal(els.find((e) => e.kind === 'aurora').ribbons.length, 2);
  s.story.done = ['p14', 'p12'];
  const moons = skyModel(s, new Date('2024-12-15T12:00:00Z')).find((e) => e.kind === 'moons');
  assert.ok(moons.ring && Math.abs(moons.tonight - 4) <= 1);
  s.story.done = ['p09', 'p10', 'p11', 'p16'];
  assert.deepEqual(skyModel(s).find((e) => e.kind === 'chart').parts, ['cassiopeia', 'polaris', 'dipper', 'greatthread']);
});

test('choices change marks; legacy adds at most 30 old bubbles; her picture shows', () => {
  const s = fresh();
  s.story.choices.c1 = 'a'; s.story.choices.c3 = 'b';
  assert.equal(skyModel(s).filter((e) => e.kind === 'mark').length, 2);
  s.legacy.skies = 30;
  assert.equal(skyModel(s).find((e) => e.kind === 'old').n, 30);
  s.sky.own = { id: 'o', name: 'Kite', stars: [], edges: [], lights: [], moon: null };
  assert.ok(kinds(s).includes('own'));
});
