import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEAKERS } from '../src/sound.js';
import { CHAPTERS, PUZZLES } from '../src/games/sparkle-pop-sky/puzzles/data.js';
import { LINES, TELLS, hintLine, opening, tell } from '../src/games/sparkle-pop-sky/story.js';

test('every speaker is a known voice and no line is empty', () => {
  for (const [id, l] of Object.entries(LINES)) {
    assert.ok(SPEAKERS.includes(l.who), `${id}: ${l.who}`);
    assert.ok(l.text.trim().length > 3, id);
  }
});

test('lines are at most 12 words and never use an ellipsis', () => {
  for (const [id, l] of Object.entries(LINES)) {
    assert.ok(l.text.split(/\s+/).length <= 12, `${id}: ${l.text}`);
    assert.ok(!l.text.includes('...') && !l.text.includes('\u2026'), id);
  }
  for (const [k, t] of Object.entries(TELLS)) assert.ok(t.split(/\s+/).length <= 12, k);
});

test('every puzzle has an instruction, a solved line and a first hint', () => {
  for (const p of PUZZLES) for (const k of ['i', 's', 'h1']) assert.ok(LINES[`${p.id}.${k}`], `${p.id}.${k}`);
  assert.equal(LINES['p10.h2'] !== undefined, true);
  assert.equal(hintLine('p10', 2), 'p10.h2');
  assert.equal(hintLine('p01', 2), 'gen.h2');
  assert.equal(hintLine('p01', 3), 'gen.h3');
});

test('every chapter has an opening, a ritual and its closing lines', () => {
  for (const c of CHAPTERS) {
    const o = opening(c.n);
    assert.ok(o.includes('RITUAL'), c.n);
    for (const id of o) if (id !== 'RITUAL') assert.ok(LINES[id], id);
    for (const k of ['ritual', 'soft', 'woke', 'c1', 'c3']) assert.ok(LINES[`ch${c.n}.${k}`], `ch${c.n}.${k}`);
    if (c.n < 5) for (const k of ['c2', 'give', 'up']) assert.ok(LINES[`ch${c.n}.${k}`], `ch${c.n}.${k}`);
  }
  assert.equal(opening(1, 3)[0], 'ch1.legacy');
  assert.equal(opening(1, 0)[0], 'ch1.o1');
});

test('line ids are unique by construction and the longest line is known', () => {
  const longest = Math.max(...Object.values(LINES).map((l) => l.text.length));
  assert.ok(longest > 40 && longest < 80);
  assert.equal(tell('own', { name: 'Kite' }), 'Kite, a star picture by Audrey.');
});

test('moon boards say moons, not lanterns, when a piece is in the wrong place', () => {
  for (const id of ['p12', 'p14']) assert.ok(LINES[`${id}.gap`] && !/lantern/i.test(LINES[`${id}.gap`].text), id);
  assert.ok(/lantern/i.test(LINES['gen.gap'].text));
});

test('the Great Bear is told true: the Dipper is its hip and tail, not its body', () => {
  const all = [...Object.values(LINES).map((l) => l.text), ...Object.values(TELLS)].join(' ');
  assert.ok(!/body and tail/i.test(all));
  assert.ok(/hip and long tail/i.test(all));
});
