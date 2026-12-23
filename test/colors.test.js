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

test('named lights show their own hue: rose is rose, not lavender-white', () => {
  const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d + 6) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; } return { h: h * 60, s: mx ? d / mx : 0 }; };
  const rose = hsl(lightRgb([2, 1, 1]));
  assert.ok(rose.h >= 340 || rose.h <= 10, `rose hue ${rose.h}`);
  assert.ok(rose.s > 0.25, `rose saturation ${rose.s}`);
  const want = { red: [2, 0, 0], green: [0, 2, 0], blue: [0, 0, 2], yellow: [2, 2, 0], cyan: [0, 2, 2], magenta: [2, 0, 2] };
  const hue = { red: [350, 10], green: [100, 150], blue: [215, 245], yellow: [50, 70], cyan: [170, 190], magenta: [290, 320] };
  for (const [n, v] of Object.entries(want)) {
    const { h } = hsl(lightRgb(v));
    const [a, b] = hue[n];
    assert.ok(n === 'red' ? h >= a || h <= b : h >= a && h <= b, `${n} hue ${h}`);
  }
});
