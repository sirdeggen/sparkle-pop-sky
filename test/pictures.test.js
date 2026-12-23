import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_GALLERY, fresh, loadSave, sanitizeName, sanitizePicture, STORAGE_KEY } from '../src/games/sparkle-pop-sky/save.js';
import { emptyPicture, isEmptyPicture } from '../src/games/sparkle-pop-sky/art/pictureart.js';

test('a picture keeps its limits: 40 stars, 60 threads, 12 lights, one moon', () => {
  const stars = Array.from({ length: 50 }, (_, i) => ({ x: (i % 10) / 10, y: Math.floor(i / 10) / 5, s: 1, c: i % 6 }));
  const edges = [];
  for (let i = 0; i < 40; i += 1) for (let j = i + 1; j < 40; j += 1) edges.push([i, j]);
  const p = sanitizePicture({ stars, edges, lights: Array(20).fill({ x: 0.5, y: 0.5, c: 2 }), moon: { x: 0.2, y: 0.2, phase: 3 } });
  assert.equal(p.stars.length, 40);
  assert.equal(p.edges.length, 60);
  assert.equal(p.lights.length, 12);
  assert.equal(p.moon.phase, 3);
});

test('names are letters, spaces, hyphens and apostrophes, up to sixteen', () => {
  assert.equal(sanitizeName("D4ragon's  Tail!!"), "Dragon's  Tail");
  assert.equal(sanitizeName(null), '');
  assert.ok(sanitizeName('abcdefghijklmnopqrstuvwxyz').length <= 16);
});

test('the gallery of twelve refuses a thirteenth', () => {
  assert.equal(MAX_GALLERY, 12);
  const s = fresh();
  s.free.gallery = Array.from({ length: 13 }, (_, i) => ({ id: `p${i}`, name: 'Boat', stars: [], edges: [] }));
  const store = { data: { [STORAGE_KEY]: JSON.stringify(s) }, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
  assert.equal(loadSave(store).free.gallery.length, 12);
});

test('an empty picture is empty', () => {
  assert.ok(isEmptyPicture(emptyPicture('x')));
  assert.ok(!isEmptyPicture({ ...emptyPicture('x'), stars: [{ x: 0.5, y: 0.5, s: 1, c: 1 }] }));
});
