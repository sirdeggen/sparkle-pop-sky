import test from 'node:test';
import assert from 'node:assert/strict';
import { HUD, NEXT, SCENES, VIG } from '../src/games/sparkle-pop-sky/layout.js';

const overlap = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.0005 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.0005;
const PLAIN = ['title', 'rest', 'choice'];

test('every rectangle lies on the stage and no two overlap in a scene', () => {
  for (const [scene, byO] of Object.entries(SCENES)) {
    for (const o of ['L', 'P', 'phone', 'side']) {
      const hud = PLAIN.includes(scene) ? { home: HUD[o].home, sound: HUD[o].sound, ...(scene === 'title' ? {} : { caption: HUD[o].caption }) } : HUD[o];
      if (o === 'phone' && byO.phone === byO.P) continue; // title, rest and choice keep their own phone styling
      const sets = [{ ...hud, ...byO[o] }];
      if (!PLAIN.includes(scene)) sets.push({ ...HUD[o], rail: NEXT[o], ...byO[o] });
      for (const set of sets) {
        const names = Object.keys(set);
        for (const n of names) assert.ok(set[n][0] >= 0 && set[n][1] >= 0 && set[n][2] <= 1.0001 && set[n][3] <= 1.0001, `${scene} ${o} ${n} leaves the stage`);
        for (let i = 0; i < names.length; i += 1) for (let j = i + 1; j < names.length; j += 1) assert.ok(!overlap(set[names[i]], set[names[j]]) || (names[i] === 'pool' && names[j] === 'fountain'), `${scene} ${o}: ${names[i]} x ${names[j]}`);
      }
    }
  }
});

test('Audrey is tall enough on every board', () => {
  for (const scene of ['bond', 'lens', 'garland', 'paint', 'thread', 'moonOrder', 'moonRing', 'moonLamp', 'bridge']) {
    for (const o of ['L', 'P', 'phone', 'side']) {
      const a = SCENES[scene][o].audrey;
      assert.ok(a[3] - a[1] >= (o === 'L' ? 0.3 : o === 'P' ? 0.26 : 0.15) - 0.001, `${scene} ${o}`);
    }
  }
});

test('while the story is told, Next and Skip stand clear of every figure (Home and Sound too)', () => {
  const FIRST = ['bond', 'lens', 'thread', 'moonOrder', 'bridge'];
  for (const o of ['L', 'P', 'phone', 'side']) {
    for (const scene of FIRST) {
      const figs = Object.entries(SCENES[scene][o]).filter(([k]) => ['audrey', 'nell', 'traveller', 'travellers', 'boat', 'tristan', 'parents'].includes(k));
      for (const [name, fr] of figs) for (const [btn, br] of Object.entries(VIG[o])) assert.ok(!overlap(fr, br), `${scene} ${o}: ${name} under ${btn}`);
    }
  }
});

test('the figures stand on the ground: no traveller or Nell is higher than the ground line of their place', () => {
  // the lowest the feet may be for a figure on the ground; the sky is above the line
  const LINE = { L: { thread: 0.6, bridge: 0.5 }, P: { bridge: 0.5 } };
  for (const o of ['L', 'P']) {
    for (const [scene, key] of [['thread', 'travellers'], ['bridge', 'parents']]) {
      const fr = SCENES[scene][o][key];
      const floor = LINE[o]?.[scene];
      if (floor != null) assert.ok(fr[3] >= floor + 0.1, `${scene} ${o} ${key} feet at ${fr[3]}`);
    }
  }
});
