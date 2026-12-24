import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, SIDE, fixedControls, oriOfOpts, rect, setSafe, shapeKey, sideHud } from '../src/games/sparkle-pop-sky/layout.js';
import { PUZZLES } from '../src/games/sparkle-pop-sky/puzzles/data.js';

// the ten window shapes of docs/BIBLE.md, "Every window shape"
const SHAPES = [[1024, 768, 'L'], [768, 1024, 'P'], [1180, 820, 'L'], [1440, 900, 'L'], [1920, 1080, 'L'], [2560, 1080, 'L'], [600, 1400, 'P'], [390, 844, 'phone'], [844, 390, 'side'], [667, 375, 'side']];
const SIDES = [[844, 390], [667, 375], [932, 430], [812, 375], [896, 414]];
const INSETS = [{}, { l: 47, r: 47, t: 0, b: 21 }];
const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.5;

test('the ten window shapes are told apart: wide, tall, upright phone and phone on its side', () => {
  for (const [w, h, key] of SHAPES) assert.equal(shapeKey(w, h), key, `${w}x${h}`);
  assert.equal(oriOfOpts({ phone: true, port: false }), 'side');
  assert.equal(oriOfOpts({ phone: true, port: true }), 'phone');
  assert.equal(oriOfOpts({ phone: false, port: true }), 'P');
  assert.equal(oriOfOpts({ phone: false, port: false }), 'L');
});

test('on a phone on its side every fixed control is whole in the window, at least 56 px, and clear of every other', () => {
  for (const [w, h] of SIDES) for (const safe of INSETS) {
    const H = sideHud(w, h, safe); const s = H.safe;
    // the screens which use them: a board (rail), the story (Next, Skip), a list or a studio (Back, My Sky's two buttons, Grown-ups)
    const screens = {
      board: { home: H.home, sound: H.sound, undo: H.rail[0], hint: H.rail[1], hear: H.rail[2], caption: H.caption },
      story: { home: H.home, sound: H.sound, next: H.next, skip: H.skip, caption: H.caption },
      list: { home: H.home, sound: H.sound, back: H.back, r1: H.r1, r2: H.r2 },
      title: { home: H.home, sound: H.sound, grown: H.grown },
    };
    for (const [name, set] of Object.entries(screens)) {
      for (const [n, r] of Object.entries(set)) {
        assert.ok(r.x >= s.l && r.y >= s.t && r.x + r.w <= w - s.r && r.y + r.h <= h - s.b, `${w}x${h} ${name}: ${n} leaves the window or its safe area`);
        if (n !== 'caption') assert.ok(r.w >= 56 && r.h >= 56, `${w}x${h} ${name}: ${n} is under 56 px`);
        for (const [m, q] of Object.entries(set)) if (m !== n) assert.ok(!hit(r, q), `${w}x${h} ${name}: ${n} covers ${m}`);
      }
    }
    assert.ok(H.caption.maxH <= h * 0.35, `${w}x${h}: the words may take up to a third of the height, no more`);
    assert.ok(H.caption.x >= H.home.x + H.home.w + 6, `${w}x${h}: the words start right of the column`);
  }
});

test('every zone of a board on a phone on its side lies right of the column and under the words', () => {
  for (const [w, h] of SIDES.slice(0, 3)) {
    const H = sideHud(w, h, {});
    for (const [scene, byO] of Object.entries(SCENES)) {
      for (const [key, fr] of Object.entries(byO.side)) {
        const r = rect(fr, w, h);
        assert.ok(r.x >= H.home.x + H.home.w + 4, `${w}x${h} ${scene}.${key} is under the column`);
        assert.ok(r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5, `${w}x${h} ${scene}.${key} leaves the window`);
        if (!['name', 'bubble', 'grownups', 'audrey', 'nell', 'traveller', 'travellers', 'tristan', 'parents', 'boat', 'giveBtn', 'upBtn', 'buttons', 'primary'].includes(key)) assert.ok(r.y >= H.caption.y + 90 - 1, `${w}x${h} ${scene}.${key} starts under the words`);
      }
    }
  }
});

test('the pool of each board holds all of its bubbles, each 56 px wide with a little air, on a phone on its side', () => {
  const sceneOf = (p) => (p.kind === 'bond' ? 'bond' : p.kind === 'bridge' ? 'bridge' : p.kind === 'light' ? (p.mode === 'add' ? 'lens' : p.mode === 'garland' ? 'garland' : 'paint') : p.mode === 'order' ? 'moonOrder' : 'moonRing');
  const count = (p) => (p.supply ? 0 : p.bubbles ? p.bubbles.length : p.paints ? p.paints.length : 0);
  for (const [w, h] of SIDES.slice(0, 2)) {
    for (const p of PUZZLES.filter((q) => q.kind !== 'thread' && q.kind !== 'pointer' && !(q.kind === 'moon' && q.mode === 'lamp'))) {
      const pool = rect(SCENES[sceneOf(p)].side.pool, w, h);
      // staggered rows: bubbles 64 apart along a row, 55 apart from row to row, every second row one short
      const cols = Math.floor((pool.w - 56) / 64) + 1; const rows = Math.floor((pool.h - 56) / 55) + 1;
      const room = cols * rows - Math.floor(rows / 2);
      assert.ok(room >= count(p), `${w}x${h} ${p.id}: the pool holds ${room}, the board has ${count(p)}`);
    }
  }
});

test('Audrey is a quarter of the height or more, wherever the board allows it', () => {
  for (const scene of ['bond', 'lens', 'garland', 'paint', 'thread', 'moonOrder', 'moonRing', 'moonLamp', 'bridge']) {
    const a = SCENES[scene].side.audrey;
    assert.ok(a[3] - a[1] >= 0.25, scene);
  }
});

test('the column constants are the ones the stylesheet uses', () => {
  assert.deepEqual([SIDE.w, SIDE.h, SIDE.gap, SIDE.m], [84, 63, 6, 8]);
});

test('at all ten window shapes every fixed control is whole, a finger wide, and clear of every other and of the words', () => {
  for (const [w, h, key] of SHAPES) for (const safe of INSETS) {
    const c = fixedControls(w, h, w > h ? safe : { t: safe.t, b: safe.b }); const s = c.safe; assert.equal(c.key, key);
    const need = key === 'side' ? 56 : 60;
    const screens = {
      board: { home: c.home, sound: c.sound, undo: c.rail[0], hint: c.rail[1], hear: c.rail[2], caption: c.caption },
      story: { home: c.home, sound: c.sound, next: c.next, skip: c.skip, caption: c.caption },
      list: { home: c.home, sound: c.sound, back: c.back, r1: c.r1, r2: c.r2 },
      title: { home: c.home, sound: c.sound, grown: c.grown },
    };
    for (const [name, set] of Object.entries(screens)) for (const [n, r] of Object.entries(set)) {
      assert.ok(r.x >= s.l - 0.01 && r.y >= s.t - 0.01 && r.x + r.w <= w - s.r + 0.01 && r.y + r.h <= h - s.b + 0.01, `${w}x${h} ${name}: ${n} leaves the window ${JSON.stringify(r)}`);
      if (n !== 'caption') assert.ok(r.w >= need && r.h >= need, `${w}x${h} ${name}: ${n} is under ${need} px`);
      for (const [m, q] of Object.entries(set)) if (m !== n) assert.ok(!hit(r, q), `${w}x${h} ${name}: ${n} covers ${m}`);
    }
    // the words never take more than 40 percent of the height, and the Hear button of the words fits in them
    assert.ok(c.caption.h <= c.caption.maxH + 0.5 && c.caption.maxH <= h * 0.4 + 0.5, `${w}x${h}: the words are too tall`);
    assert.ok(c.caption.w >= 300, `${w}x${h}: the words have no room`);
  }
});

test('a zone stays out of a notch and a home indicator, and is unchanged in an ordinary window', () => {
  assert.deepEqual(rect([0, 0, 1, 1], 844, 390), { x: 0, y: 0, w: 844, h: 390 });
  setSafe({ left: 59, right: 59, top: 0, bottom: 21 });
  try {
    const r = rect([0, 0, 1, 1], 844, 390);
    assert.deepEqual([r.x, r.y, r.w, r.h], [59, 0, 726, 369]);
    const q = rect([0.4, 0.5, 0.6, 0.6], 844, 390);
    assert.ok(Math.abs(q.x - 0.4 * 844) < 1e-6 && Math.abs(q.w - 0.2 * 844) < 1e-6);
  } finally { setSafe({}); }
  assert.equal(rect([0, 0, 1, 1], 844, 390).w, 844);
});
