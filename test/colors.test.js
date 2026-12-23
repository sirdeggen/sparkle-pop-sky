import test from 'node:test';
import assert from 'node:assert/strict';
import { LIGHT, LIGHT_NAMES, fits, lightRgb, mixLight, nameOf, paintOver } from '../src/games/sparkle-pop-sky/colors.js';

test('27 names, none blank, every vector has one', () => {
  assert.equal(Object.keys(LIGHT_NAMES).length, 27);
  assert.ok(Object.values(LIGHT_NAMES).every((n) => n.trim().length > 0));
  for (let r = 0; r < 3; r += 1) for (let g = 0; g < 3; g += 1) for (let b = 0; b < 3; b += 1) assert.notEqual(nameOf([r, g, b]), 'mixed');
});

test('mixes of the primaries', () => {
  assert.equal(nameOf(mixLight(['R', 'G'])), 'yellow');
  assert.equal(nameOf(mixLight(['R', 'B'])), 'magenta');
  assert.equal(nameOf(mixLight(['G', 'B'])), 'cyan');
  assert.equal(nameOf(mixLight(['R', 'G', 'B'])), 'white');
  assert.equal(nameOf(mixLight(['r', 'w'])), 'rose');
});

test('fits: the lens holds only so much', () => {
  assert.ok(fits(mixLight(['R', 'g', 'b'])));
  assert.ok(!fits(mixLight(['R', 'w'])));
});

test('paint stacks', () => {
  assert.equal(nameOf(paintOver(['Y', 'C'])), 'green');
  assert.equal(nameOf(paintOver(['Y', 'M'])), 'red');
  assert.equal(nameOf(paintOver(['C', 'M'])), 'blue');
  assert.equal(nameOf(paintOver(['Y'])), 'yellow');
  assert.deepEqual(paintOver([]), [2, 2, 2]);
});

test('additive display colours land on the secondaries', () => {
  const [r, g, b] = lightRgb(LIGHT.Y);
  assert.ok(r > 200 && g > 200 && b < 200);
});
