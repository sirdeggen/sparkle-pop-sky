import assert from 'node:assert/strict';
import test from 'node:test';
import { charmSvg } from '../src/games/sparkle-pop-sky/charms.js';
import { FRIEND_IDS } from '../src/games/sparkle-pop-sky/friends.js';
import { WOOD } from '../src/games/sparkle-pop-sky/palette.js';
import { createPopSounds, popNotes } from '../src/games/sparkle-pop-sky/sounds.js';

test('a pop inside the last note adds nothing, and a rested pop is two quiet notes', () => {
  assert.equal(popNotes(0, 20).length, 0);
  const quick = popNotes(0, 80);
  assert.equal(quick.length, 1);
  assert.ok(quick[0].gain <= 0.05);
  const rested = popNotes(3, 200);
  assert.equal(rested.length, 2);
  assert.ok(rested[0].gain <= 0.08);
  assert.ok(rested[1].gain < rested[0].gain);
  assert.ok(rested.every((note) => note.type === 'sine' || note.type === 'triangle'));
});

test('pops and knocks do not stack on top of each other', () => {
  let t = 0;
  const tones = [];
  const audio = { tone: (note) => tones.push(note), context: () => null };
  const sounds = createPopSounds(audio, () => t);
  sounds.pop(0);
  const first = tones.length;
  assert.ok(first >= 1 && first <= 2);
  t = 20;
  sounds.pop(1);
  assert.equal(tones.length, first);
  t = 100;
  sounds.pop(2);
  assert.equal(tones.length, first + 1);
  sounds.knock();
  assert.equal(tones.length, first + 1);
  t = 400;
  sounds.knock();
  assert.equal(tones.length, first + 2);
  sounds.knock();
  assert.equal(tones.length, first + 2);
});

test('friend charms are wooden toys in the shelf palette', () => {
  assert.equal(FRIEND_IDS.length, 12);
  for (const id of FRIEND_IDS) {
    const svg = charmSvg(id);
    assert.match(svg, /<svg/);
    assert.match(svg, new RegExp(WOOD.walnut, 'i'));
    assert.doesNotMatch(svg, /#ff8ec8|#ff69b4|#ffd56a/i);
  }
});
