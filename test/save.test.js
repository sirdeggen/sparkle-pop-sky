import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_KEY, STORAGE_KEY, createSaver, continueLabel, fresh, hasProgress, loadSave, sanitizeName, sanitizePicture, saveSave, startAgain } from '../src/games/sparkle-pop-sky/save.js';

const fake = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
};
const withSave = (text) => fake({ [STORAGE_KEY]: text });
const same = (a, b) => assert.deepEqual(a, b);

test('fixtures from the design all load to a playable state', () => {
  for (const text of ['null', '', '0', '[]', '"x"', '{}', 'x'.repeat(300000)]) {
    const s = loadSave(withSave(text));
    same(s, fresh());
  }
  const broken = withSave('{"v":99,"x":[1,');
  same(loadSave(broken), fresh());
  assert.equal(broken.data[BACKUP_KEY], '{"v":99,"x":[1,');
  const odd = loadSave(withSave('{"v":2,"chapter":"zz","done":7,"progress":null}'));
  same(odd.story.done, []);
  assert.equal(odd.story.at.chapter, 1);
  assert.ok(!hasProgress(odd));
  const old = loadSave(withSave('{"v":1,"done":["morning-1","sea-2","bogus",7,"morning-1"]}'));
  assert.equal(old.legacy.skies, 2);
  assert.ok(!hasProgress(old));
  const far = loadSave(withSave('{"v":3}'));
  same(far, fresh());
});

test('the backup is written once', () => {
  const st = withSave('{"v":99,"x":[1,');
  loadSave(st);
  st.data[STORAGE_KEY] = '{"v":98,';
  loadSave(st);
  assert.equal(st.data[BACKUP_KEY], '{"v":99,"x":[1,');
});

test('v2 is cleaned field by field', () => {
  const raw = {
    v: 2,
    story: { at: { chapter: 9, scene: 'zz', item: -4 }, done: ['p01', 'p99', 3, null, 'p01', 'p02'], woke: [1, 1, 9, 'x'], rested: [3], choices: { c1: 'a', c2: 'q', c9: 'b' }, furthest: 'x' },
    cur: { id: 'p03', s: { placed: [[1, 0], [1, 0], [99, 0]] } },
    opts: { voice: 'no', sound: false },
    legacy: { skies: 99 },
  };
  const s = loadSave(withSave(JSON.stringify(raw)));
  same(s.story.done, ['p01', 'p02']);
  same(s.story.woke, [1]);
  same(s.story.rested, [], 'chapter 3 cannot be rested before 1 and 2');
  assert.equal(s.story.choices.c1, 'a');
  assert.equal(s.story.choices.c2, null);
  assert.equal(s.legacy.skies, 30);
  assert.equal(s.opts.voice, true);
  assert.equal(s.opts.sound, false);
  assert.equal(s.story.at.chapter, 1);
});

test('a puzzle in progress is restored, and a done or foreign one is dropped', () => {
  const ok = fresh();
  ok.story.at = { chapter: 1, scene: 'puzzle', item: 0, puzzle: 'p03' };
  ok.story.done = ['p01', 'p02'];
  ok.cur = { id: 'p03', s: { placed: [[1, 0]] } };
  const s = loadSave(withSave(JSON.stringify(ok)));
  assert.equal(s.cur.id, 'p03');
  same(s.cur.s.placed, [[1, 0]]);
  assert.equal(s.story.at.puzzle, 'p03');
  assert.equal(continueLabel(s), 'Lantern Hill · puzzle 3');
  const bad = { ...ok, cur: { id: 'p08', s: {} } };
  assert.equal(loadSave(withSave(JSON.stringify(bad))).cur, null);
  const doneAlready = { ...ok, cur: { id: 'p01', s: {} } };
  assert.equal(loadSave(withSave(JSON.stringify(doneAlready))).cur, null);
});

test('consistency: a done puzzle moves on; a chapter is rested only when all puzzles are done', () => {
  const x = fresh();
  x.story.done = ['p01', 'p02', 'p03', 'p04'];
  x.story.rested = [1];
  x.story.at = { chapter: 1, scene: 'puzzle', item: 0, puzzle: 'p02' };
  const s = loadSave(withSave(JSON.stringify(x)));
  assert.equal(s.story.at.scene, 'rest');
  const y = fresh();
  y.story.done = ['p01'];
  y.story.rested = [1];
  assert.deepEqual(loadSave(withSave(JSON.stringify(y))).story.rested, []);
  const z = fresh();
  z.story.at = { chapter: 4, scene: 'puzzle', item: 0, puzzle: 'p12' };
  assert.equal(loadSave(withSave(JSON.stringify(z))).story.at.chapter, 1);
});

test('500 random payloads never throw and always give a valid save', () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const val = (d = 0) => pick([null, 0, -1, 7, 2.5, 'x', 'p01', '', true, [], {}, [1, 2], [[1, 0]], { placed: [[0, 0]] }, d < 3 ? { a: val(d + 1), b: val(d + 1) } : 1]);
  const keys = ['v', 'story', 'at', 'chapter', 'scene', 'item', 'puzzle', 'done', 'woke', 'rested', 'choices', 'c1', 'furthest', 'cur', 'id', 's', 'placed', 'trails', 'sky', 'own', 'free', 'current', 'gallery', 'stars', 'edges', 'lights', 'moon', 'opts', 'voice', 'legacy', 'skies', 'name'];
  for (let i = 0; i < 500; i += 1) {
    const raw = { v: pick([2, 2, 2, 1, 3]) };
    for (let k = 0; k < 8; k += 1) raw[pick(keys)] = pick([val(), { chapter: Math.floor(rnd() * 8), scene: pick(['opening', 'puzzle', 'rest', 'choice', 'x']), item: Math.floor(rnd() * 30) - 3, puzzle: pick(['p01', 'p10', 'p17', null]) }]);
    if (rnd() < 0.5) { raw.story = { at: raw.at || val(), done: pick([['p01', 'p02', 'p03'], val()]), rested: pick([[1], [2], val()]) }; raw.cur = { id: pick(['p01', 'p05', 'p09']), s: val() }; }
    const s = loadSave(withSave(JSON.stringify(raw)));
    assert.equal(s.v, 2);
    assert.ok(s.story.at.chapter >= 1 && s.story.at.chapter <= 5);
    assert.ok(['opening', 'puzzle', 'choice', 'rest'].includes(s.story.at.scene));
    assert.ok(Array.isArray(s.story.done));
    assert.ok(s.free.gallery.length <= 12);
    // it must save cleanly again
    const st = fake();
    assert.ok(saveSave(st, s));
    assert.deepEqual(loadSave(st), s);
  }
});

test('storage that throws, or is missing, never reaches the page', () => {
  const throws = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  same(loadSave(throws), fresh());
  assert.equal(saveSave(throws, fresh()), false);
  same(loadSave(null), fresh());
  assert.equal(saveSave(null, fresh()), false);
  const saver = createSaver(throws);
  saver.queue(fresh());
  saver.flush();
});

test('the saver is debounced and flushes on demand', () => {
  const st = fake();
  const timers = [];
  const saver = createSaver(st, { setTimer: (fn, ms) => { timers.push([fn, ms]); return timers.length; }, clearTimer: () => {} });
  const a = fresh(); a.story.done = ['p01'];
  saver.queue(a);
  saver.queue(a);
  assert.equal(timers.length, 1);
  assert.equal(timers[0][1], 250);
  assert.equal(st.data[STORAGE_KEY], undefined);
  saver.flush();
  assert.ok(st.data[STORAGE_KEY].includes('p01'));
});

test('pictures and names are clamped', () => {
  assert.equal(sanitizePicture(null), null);
  assert.equal(sanitizePicture([]), null);
  const p = sanitizePicture({ name: 'K1te!! of the very long night', stars: Array.from({ length: 60 }, (_, i) => ({ x: 2, y: -1, s: 9, c: 99 + i })), edges: [[0, 1], [1, 0], [2, 2], [0, 99], [3, 4]], lights: Array(30).fill({ x: 0.5, y: 0.5, c: 1 }), moon: { x: 5, y: 5, phase: 99 }, at: 'x' });
  assert.equal(p.name, 'Kte of the very');
  assert.equal(p.stars.length, 40);
  assert.deepEqual(p.stars[0], { x: 1, y: 0, s: 2, c: 5 });
  assert.deepEqual(p.edges, [[0, 1], [3, 4]]);
  assert.equal(p.lights.length, 12);
  assert.deepEqual(p.moon, { x: 1, y: 1, phase: 7 });
  assert.equal(p.at, '');
  assert.equal(sanitizeName('  Kite 3 '), 'Kite');
  assert.ok(sanitizeName('x'.repeat(40)).length <= 16);
});

test('the gallery holds twelve', () => {
  const x = fresh();
  x.free.gallery = Array.from({ length: 20 }, (_, i) => ({ id: `k${i}`, name: 'Kite', stars: [], edges: [] }));
  assert.equal(loadSave(withSave(JSON.stringify(x))).free.gallery.length, 12);
});

test('start again keeps her picture and free play', () => {
  const x = fresh();
  x.story.done = ['p01'];
  x.sky.own = { id: 'o', name: 'Kite', at: '', stars: [], edges: [], lights: [], moon: null };
  x.free.gallery = [{ id: 'a', name: 'Dragon', at: '', stars: [], edges: [], lights: [], moon: null }];
  x.opts.voice = false;
  const y = startAgain(x);
  assert.equal(y.story.done.length, 0);
  assert.equal(y.sky.own.name, 'Kite');
  assert.equal(y.free.gallery.length, 1);
  assert.equal(y.opts.voice, false);
});

test('continue labels', () => {
  const x = fresh();
  assert.equal(continueLabel(x), 'Opening of Lantern Hill');
  x.story.at = { chapter: 3, scene: 'rest', item: 0, puzzle: null };
  assert.equal(continueLabel(x), 'Pine Ridge · resting');
});

test('a finished game saves its last resting scene (chapter 5 is rested)', () => {
  const done = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17'];
  const raw = { v: 2, story: { at: { chapter: 5, scene: 'rest', item: 0, puzzle: null }, done, woke: [1, 2, 3, 4, 5], rested: [1, 2, 3, 4, 5], choices: { c1: 'a', c2: 'a', c3: 'b', c4: 'a' }, furthest: 5 } };
  const s = loadSave({ getItem: () => JSON.stringify(raw), setItem() {} });
  assert.deepEqual(s.story.rested, [1, 2, 3, 4, 5]);
  assert.equal(s.story.at.scene, 'rest');
  assert.equal(s.story.at.chapter, 5);
  // without chapter 5 in rested the same place falls back to the choice scene (the bug the game used to cause)
  raw.story.rested = [1, 2, 3, 4];
  assert.equal(loadSave({ getItem: () => JSON.stringify(raw), setItem() {} }).story.at.scene, 'choice');
});

test('every puzzle keeps its placed pieces through a save, a load and a restore', async () => {
  const { PUZZLES } = await import('../src/games/sparkle-pop-sky/puzzles/data.js');
  const E = await import('../src/games/sparkle-pop-sky/puzzles/engines.js');
  const { SOLUTIONS } = await import('../src/games/sparkle-pop-sky/puzzles/solve.js').catch(() => ({}));
  void SOLUTIONS;
  for (const def of PUZZLES) {
    if (def.kind === 'pointer' || E.isLamp(def)) continue;
    let s = E.newState(def);
    if (E.isThread(def)) {
      const [a, b] = def.edges[0];
      s = { trails: [[a, b]] };
    } else {
      outer: for (const [item] of E.items(def).map((x, i) => [i])) for (const [socket] of E.sockets(def).map((x, i) => [i])) {
        if (E.canPlace(def, s, item, socket).ok) { s = E.place(def, s, item, socket); break outer; }
      }
    }
    const raw = E.serialize(def, s);
    const st = withSave(JSON.stringify({ v: 2, story: { at: { chapter: def.ch, scene: 'puzzle', puzzle: def.id }, done: [], rested: [], woke: [] }, cur: { id: def.id, s: raw } }));
    // earlier chapters must be finished for the chapter to be reachable
    const sv = JSON.parse(st.data[STORAGE_KEY]);
    sv.story.done = PUZZLES.filter((p) => p.ch < def.ch).map((p) => p.id);
    sv.story.rested = [...Array(def.ch - 1).keys()].map((i) => i + 1);
    st.data[STORAGE_KEY] = JSON.stringify(sv);
    const loaded = loadSave(st);
    assert.ok(loaded.cur, def.id);
    const again = E.restore(def, loaded.cur.s);
    assert.deepEqual(E.serialize(def, again), raw, def.id);
  }
});
