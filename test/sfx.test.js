import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_GAIN, SCALE, colorChord, createLimiter, createSfx, freeNote, sparkNote } from '../src/games/sparkle-pop-sky/sfx.js';

test('note tables: sparks climb the scale and the tenth repeats the top note', () => {
  assert.equal(sparkNote(1), SCALE[0]);
  assert.equal(sparkNote(9), SCALE[8]);
  assert.equal(sparkNote(10), SCALE[8]);
  assert.equal(sparkNote(11), SCALE[8]);
  assert.equal(SCALE.length, 9);
});

test('a light chord plays the parts together', () => {
  assert.equal(colorChord([2, 2, 0]).length, 2);
  assert.equal(colorChord([2, 2, 2]).length, 3);
  assert.equal(colorChord([0, 0, 0]).length, 0);
});

test('the limiter drops the oldest of more than four', () => {
  const l = createLimiter(4);
  for (let i = 0; i < 6; i += 1) l.take(0, 1000);
  assert.equal(l.size, 4);
});

test('no tone is louder than the cap, and the soft no is low and quiet', () => {
  const tones = [];
  let t = 0;
  const sfx = createSfx({ tone: (o) => tones.push(o) }, { now: () => t });
  sfx.pick(); sfx.spark(3); sfx.full(); sfx.light([2, 2, 2]); sfx.lensClick([2, 0, 0]); sfx.softNo(); sfx.threadStar(4); sfx.stuck(); sfx.bloom(8); sfx.moonMatch(2); sfx.hint(); sfx.solved(); sfx.choice(); sfx.button();
  assert.ok(tones.length > 20);
  for (const o of tones) assert.ok(o.gain <= MAX_GAIN, JSON.stringify(o));
  const no = tones.find((o) => o.freq === 196);
  assert.equal(no.slideTo, 180);
  assert.equal(no.dur, 0.2);
  assert.equal(no.gain, 0.03);
});

test('free play: a tap within 140 ms of the last note adds nothing', () => {
  let t = 1000;
  const tones = [];
  const sfx = createSfx({ tone: (o) => tones.push(o) }, { now: () => t });
  assert.ok(sfx.freeBubble(0.5));
  const n = tones.length;
  t += 100;
  assert.equal(sfx.freeBubble(0.5), false);
  assert.equal(tones.length, n);
  t += 200;
  assert.ok(sfx.freeBubble(0.9));
  assert.equal(freeNote(0), SCALE[0]);
  assert.equal(freeNote(1), SCALE[8]);
});

test('sound off means no tones at all', () => {
  const tones = [];
  const sfx = createSfx({ tone: (o) => tones.push(o) }, { enabled: () => false });
  sfx.solved(); sfx.pick();
  assert.equal(tones.length, 0);
});
