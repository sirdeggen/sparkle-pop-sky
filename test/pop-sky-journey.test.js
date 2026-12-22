import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyPop,
  comboNote,
  comboStep,
  createGoal,
  goalFraction,
  goalTarget,
  hitResult,
  isUnlocked,
  loadProgress,
  nextHuntColor,
  nextSkyIndex,
  pickSpawn,
  saveProgress,
  sanitizeProgress,
  spawnPlan,
  specialRates,
  splitSpawns,
  STORAGE_KEY,
  unlockedCount,
  wandTargets,
  worldStars,
} from '../src/games/sparkle-pop-sky/journey.js';
import {
  clearLaneX,
  goalFillLevel,
  nextSpawnDelay,
  paradeHit,
  touchesZone,
} from '../src/games/sparkle-pop-sky/physics.js';
import { ALL_COLORS, CLASSIC, SKIES, SPECIALS, WORLDS } from '../src/games/sparkle-pop-sky/skies.js';
import { FRIEND_IDS } from '../src/games/sparkle-pop-sky/friends.js';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    data,
  };
}

test('there are thirty skies in five worlds of six with unique ids', () => {
  assert.equal(SKIES.length, 30);
  assert.equal(WORLDS.length, 5);
  assert.equal(new Set(SKIES.map((sky) => sky.id)).size, 30);
  for (const world of WORLDS) {
    const skies = SKIES.filter((sky) => sky.world === world.id);
    assert.equal(skies.length, 6, world.id);
    assert.ok(skies[5].party, `${world.id} ends with a party`);
  }
  const kinds = new Set(SKIES.map((sky) => sky.goal.kind));
  assert.deepEqual([...kinds].sort(), ['color', 'friend', 'jar', 'special']);
});

test('every goal asks for something its world can actually spawn', () => {
  for (const sky of SKIES) {
    const world = WORLDS.find((item) => item.id === sky.world);
    assert.ok(world, sky.id);
    for (const id of world.colors) assert.ok(ALL_COLORS.includes(id), `${sky.id} ${id}`);
    for (const id of world.friends) assert.ok(FRIEND_IDS.includes(id), `${sky.id} ${id}`);
    const { goal } = sky;
    if (goal.kind === 'color') {
      for (const id of goal.colors) assert.ok(world.colors.includes(id), `${sky.id} color ${id}`);
      assert.ok(goal.each >= 1);
    } else if (goal.kind === 'friend') {
      assert.ok(world.friends.includes(goal.friend), `${sky.id} friend ${goal.friend}`);
    } else if (goal.kind === 'special') {
      assert.ok(SPECIALS[goal.special], sky.id);
      assert.ok(specialRates(sky, createGoal(goal))[goal.special] > 0, `${sky.id} rate`);
    } else {
      assert.ok(goal.count >= 8 && goal.count <= 40, sky.id);
    }
  }
});

test('each new special is introduced by a goal in its own world', () => {
  for (const world of WORLDS.slice(1)) {
    const intro = SKIES.find((sky) => sky.world === world.id && sky.goal.kind === 'special');
    assert.ok(intro, world.id);
    assert.equal(intro.goal.special, world.special);
  }
  for (const id of ['rainbow', 'wand', 'sleepy', 'giant']) {
    assert.ok(WORLDS.some((world) => world.special === id), id);
  }
});

test('a jar goal counts every pop and a giant counts five', () => {
  let goal = createGoal({ kind: 'jar', count: 8 });
  let step = applyPop(goal, { color: 'pink', friend: 'star' });
  assert.equal(step.gained, 1);
  assert.equal(step.matched, true);
  goal = step.goal;
  step = applyPop(goal, { color: 'giant', friend: 'star', special: 'giant', value: 5 });
  assert.equal(step.goal.got, 6);
  step = applyPop(step.goal, { color: 'giant', friend: 'star', special: 'giant', value: 5 });
  assert.equal(step.goal.got, 8, 'never counts past the goal');
  assert.equal(step.done, true);
  assert.equal(applyPop(step.goal, { color: 'pink' }).gained, 0);
});

test('a color goal moves to the next color after each step and gold is wild', () => {
  let goal = createGoal({ kind: 'color', colors: ['pink', 'sky'], each: 2 });
  assert.equal(goalTarget(goal).color, 'pink');
  let step = applyPop(goal, { color: 'sky', friend: 'star' });
  assert.equal(step.matched, false);
  assert.equal(step.goal.got, 0);
  step = applyPop(goal, { color: 'pink', friend: 'star' });
  step = applyPop(step.goal, { color: 'gold', special: 'gold', friend: 'star' });
  assert.equal(step.matched, true);
  assert.equal(step.stepDone, true);
  assert.equal(goalTarget(step.goal).color, 'sky');
  assert.equal(goalTarget(step.goal).stepGot, 0);
  step = applyPop(step.goal, { color: 'giant', special: 'giant', value: 5 });
  assert.equal(step.gained, 2, 'a wild giant fills only the current color');
  assert.equal(step.done, true);
});

test('a friend goal counts only the called friend', () => {
  let goal = createGoal({ kind: 'friend', friend: 'unicorn', count: 2 });
  let step = applyPop(goal, { color: 'pink', friend: 'star' });
  assert.equal(step.matched, false);
  step = applyPop(goal, { color: 'gold', special: 'gold', friend: 'unicorn' });
  assert.equal(step.matched, true);
  step = applyPop(step.goal, { color: 'mint', friend: 'unicorn' });
  assert.equal(step.done, true);
});

test('a special goal counts its special once each', () => {
  const goal = createGoal({ kind: 'special', special: 'giant', count: 2 });
  assert.equal(applyPop(goal, { color: 'gold', special: 'gold' }).matched, false);
  const step = applyPop(goal, { color: 'giant', special: 'giant', value: 5 });
  assert.equal(step.gained, 1);
  assert.equal(step.done, false);
});

test('the goal meter only ever fills', () => {
  for (const sky of SKIES) {
    let goal = createGoal(sky.goal);
    const rng = seeded(sky.id.length * 97);
    let last = goalFraction(goal);
    assert.equal(last, 0);
    const plan = spawnPlan(sky, goal);
    for (let i = 0; i < 400 && goalFraction(goal) < 1; i += 1) {
      const spawn = pickSpawn({ ...plan, goal, floating: [], sinceSpecial: 5, rng });
      const value = spawn.special ? SPECIALS[spawn.special].value : 1;
      goal = applyPop(goal, { ...spawn, value }).goal;
      const now = goalFraction(goal);
      assert.ok(now >= last, sky.id);
      last = now;
    }
    assert.equal(goalFraction(goal), 1, `${sky.id} finishes by popping what spawns`);
  }
});

test('every sky finishes even when a child pops bubbles at random', () => {
  for (const sky of SKIES) {
    const rng = seeded(sky.id.charCodeAt(0) * 31 + sky.id.length);
    let goal = createGoal(sky.goal);
    const plan = spawnPlan(sky, goal);
    const floating = [];
    let sinceSpecial = 0;
    let pops = 0;
    while (goalFraction(goal) < 1 && pops < 300) {
      while (floating.length < 8) {
        const spawn = pickSpawn({ ...plan, goal, floating, sinceSpecial, rng });
        sinceSpecial = spawn.special ? 0 : sinceSpecial + 1;
        floating.push(spawn);
      }
      if (rng() < 0.25) floating.shift();
      const [bubble] = floating.splice(Math.floor(rng() * floating.length), 1);
      const value = bubble.special ? SPECIALS[bubble.special].value : 1;
      goal = applyPop(goal, { ...bubble, value }).goal;
      pops += 1;
    }
    assert.equal(goalFraction(goal), 1, `${sky.id} after ${pops} random pops`);
    assert.ok(pops <= 150, `${sky.id} took ${pops} random pops`);
  }
});

test('pity: a missing target color or friend is always spawned next', () => {
  const always = () => 0.99;
  const colorGoal = createGoal({ kind: 'color', colors: ['mint'], each: 3 });
  const floating = [{ color: 'pink', friend: 'star' }, { color: 'gold', special: 'gold', friend: 'moon' }];
  const spawn = pickSpawn({ palette: ALL_COLORS, friends: ['star'], goal: colorGoal, floating, rng: always });
  assert.equal(spawn.color, 'mint');
  assert.equal(spawn.special, null);
  const friendGoal = createGoal({ kind: 'friend', friend: 'owl', count: 3 });
  const pick = pickSpawn({ palette: ALL_COLORS, friends: ['star', 'owl'], goal: friendGoal, floating, rng: always });
  assert.equal(pick.friend, 'owl');
});

test('pity: a special goal forces its special after two plain spawns', () => {
  const sky = SKIES.find((item) => item.id === 'snow-2');
  const goal = createGoal(sky.goal);
  const plan = spawnPlan(sky, goal);
  const never = () => 0.99;
  let since = 0;
  let forcedAt = -1;
  for (let i = 0; i < 5; i += 1) {
    const spawn = pickSpawn({ ...plan, goal, floating: [], sinceSpecial: since, rng: never });
    if (spawn.special === 'giant') {
      forcedAt = i;
      break;
    }
    since += 1;
  }
  assert.equal(forcedAt, 2);
  const busy = pickSpawn({
    ...plan,
    goal,
    floating: [{ special: 'giant', color: 'giant', friend: 'star' }],
    sinceSpecial: 9,
    rng: () => 0,
  });
  assert.notEqual(busy.special, 'giant', 'only one giant floats at a time');
});

test('a giant high in the sky still stops a second giant', () => {
  const sky = SKIES.find((item) => item.id === 'snow-2');
  const goal = createGoal(sky.goal);
  const plan = spawnPlan(sky, goal);
  const high = [{ special: 'giant', color: 'giant', friend: 'star' }];
  for (const roll of [0, 0.01, 0.2, 0.5, 0.99]) {
    const spawn = pickSpawn({ ...plan, goal, floating: [], onScreen: high, sinceSpecial: 9, rng: () => roll });
    assert.notEqual(spawn.special, 'giant', `roll ${roll}`);
  }
  const clear = pickSpawn({ ...plan, goal, floating: [], onScreen: [], sinceSpecial: 9, rng: () => 0.99 });
  assert.equal(clear.special, 'giant', 'once it has gone, the goal calls a new one');
});

test('the special cap counts every bubble still in the sky', () => {
  const sky = SKIES.find((item) => item.id === 'snow-1');
  const plan = spawnPlan(sky, createGoal(sky.goal));
  const onScreen = [
    { special: 'gold', color: 'gold', friend: 'star' },
    { special: 'wand', color: 'wand', friend: 'star' },
  ];
  const spawn = pickSpawn({ ...plan, floating: [], onScreen, rng: () => 0 });
  assert.equal(spawn.special, null);
  assert.equal(pickSpawn({ ...plan, floating: [], rng: () => 0 }).special, 'gold');
});

test('a golden-bubble hunt leaves out the lemon bubbles that look golden', () => {
  const hunt = SKIES.find((item) => item.id === 'morning-5');
  assert.equal(hunt.goal.special, 'gold');
  const plan = spawnPlan(hunt, createGoal(hunt.goal));
  assert.ok(!plan.palette.includes('lemon'));
  assert.ok(plan.palette.length >= 4);
  const other = SKIES.find((item) => item.id === 'morning-4');
  assert.ok(spawnPlan(other, createGoal(other.goal)).palette.includes('lemon'));
  const rng = seeded(5);
  for (let i = 0; i < 200; i += 1) {
    const spawn = pickSpawn({ ...plan, goal: createGoal(hunt.goal), sinceSpecial: 0, rng });
    assert.notEqual(spawn.color, 'lemon');
  }
});

test('specials unlock world by world and parties have more', () => {
  const morning = specialRates(SKIES[0]);
  assert.deepEqual(Object.keys(morning), ['gold']);
  const snow = specialRates(SKIES.find((sky) => sky.id === 'snow-1'));
  assert.deepEqual(Object.keys(snow).sort(), ['giant', 'gold', 'rainbow', 'sleepy', 'wand']);
  const party = specialRates(SKIES.find((sky) => sky.id === 'sea-6'));
  const plain = specialRates(SKIES.find((sky) => sky.id === 'sea-5'));
  assert.ok(party.rainbow > plain.rainbow);
  for (const sky of SKIES) {
    const total = Object.values(specialRates(sky)).reduce((sum, rate) => sum + rate, 0);
    assert.ok(total <= 0.4501, sky.id);
  }
  const classic = pickSpawn({ ...CLASSIC, rng: () => 0.05 });
  assert.equal(classic.special, 'gold');
});

test('a rainbow splits into little bubbles that help the goal', () => {
  const goal = createGoal({ kind: 'color', colors: ['lemon'], each: 2 });
  const minis = splitSpawns({ palette: ['pink', 'sky'], friends: ['star'], goal, rng: seeded(3) });
  assert.equal(minis.length, 3);
  assert.equal(minis[0].color, 'lemon');
});

test('a giant ignores swipes and pops on the third tap', () => {
  const giant = { state: 'float', special: 'giant', hp: 3 };
  assert.equal(hitResult(giant, true), 'ignore');
  assert.equal(hitResult(giant, false), 'hit');
  giant.hp = 2;
  assert.equal(hitResult(giant, false), 'hit');
  giant.hp = 1;
  assert.equal(hitResult(giant, false), 'pop');
  assert.equal(hitResult({ state: 'float', special: null }, true), 'pop');
  assert.equal(hitResult({ state: 'fade', special: null }, false), 'ignore');
});

test('a wand pops its nearest visible neighbours first', () => {
  const bubbles = [
    { state: 'float', x: 100, y: 100, r: 50 },
    { state: 'float', x: 400, y: 100, r: 50 },
    { state: 'float', x: 160, y: 120, r: 50 },
    { state: 'pop', x: 110, y: 100, r: 50 },
    { state: 'float', x: 120, y: 900, r: 50 },
    { state: 'float', x: 900, y: 500, r: 50 },
  ];
  const picked = wandTargets(bubbles, 100, 110, { max: 5, reach: 340, height: 768 });
  assert.deepEqual(picked, [bubbles[0], bubbles[2], bubbles[1]]);
  const far = wandTargets([bubbles[5]], 0, 0, { reach: 100, height: 768 });
  assert.deepEqual(far, [bubbles[5]], 'reaches further when nothing is close');
});

test('quick pops climb the scale and a pause starts it again', () => {
  assert.equal(comboStep(0, 0.3), 1);
  assert.equal(comboStep(4, 0.5), 5);
  assert.equal(comboStep(6, 1.4), 0);
  const notes = Array.from({ length: 20 }, (_, i) => comboNote(i));
  assert.deepEqual(notes.slice(0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(notes[10], 8);
  assert.ok(notes.every((note) => note >= 0 && note <= 9));
});

test('an emptied sky refills fast', () => {
  const rng = seeded(7);
  for (let i = 0; i < 20; i += 1) {
    assert.ok(nextSpawnDelay(1, 10, rng) <= 0.35);
    assert.ok(nextSpawnDelay(4, 10, rng) <= 0.7);
    const full = nextSpawnDelay(8, 10, rng);
    assert.ok(full >= 0.8 && full <= 1.25);
  }
});

test('the journey jar reaches the brim exactly at the goal', () => {
  assert.equal(goalFillLevel(0), 7);
  assert.equal(goalFillLevel(1), 100);
  assert.equal(goalFillLevel(5), 100);
  assert.ok(goalFillLevel(0.5) > goalFillLevel(0.25));
});

test('bubbles near the home button are caught by its zone', () => {
  const home = { left: 28, top: 28, right: 112, bottom: 112 };
  assert.equal(touchesZone({ x: 70, y: 90, r: 60 }, home, 12), true);
  assert.equal(touchesZone({ x: 180, y: 90, r: 60 }, home, 12), true);
  assert.equal(touchesZone({ x: 190, y: 90, r: 60 }, home, 12), false);
  assert.equal(touchesZone({ x: 260, y: 300, r: 60 }, home, 12), false);
});

test('a bubble rising into a corner button finds a lane beside it', () => {
  const home = { left: 28, top: 28, right: 112, bottom: 112 };
  const orb = { left: 636, top: 28, right: 740, bottom: 132 };
  const zones = [home, orb];
  const opts = { min: 60, max: 708, pad: 10, ahead: 300 };
  assert.equal(clearLaneX({ x: 384, y: 300, reach: 70 }, zones, opts), 384, 'the middle is already clear');
  assert.equal(clearLaneX({ x: 90, y: 300, reach: 70 }, zones, opts), 192);
  assert.equal(clearLaneX({ x: 650, y: 300, reach: 70 }, zones, opts), 556);
  assert.equal(clearLaneX({ x: 90, y: 700, reach: 70 }, zones, opts), 90, 'far below, it can still wander');
  assert.equal(clearLaneX({ x: 90, y: 80, reach: 70 }, zones, opts), 90, 'a zone beside or below does not steer');
  const wide = { left: 0, top: 0, right: 768, bottom: 100 };
  assert.equal(clearLaneX({ x: 300, y: 300, reach: 70 }, [wide], opts), 300, 'no lane: it keeps its path');
});

test('tapping a parade friend finds the closest one', () => {
  const parade = [
    { id: 'star', x: 100, bob: 0, hopT: 0 },
    { id: 'owl', x: 220, bob: 0, hopT: 0 },
  ];
  assert.equal(paradeHit(parade, 215, 294, 300, 0), parade[1]);
  assert.equal(paradeHit(parade, 600, 300, 300, 0), null);
});

test('the color hunt moves on to a different color', () => {
  const rng = seeded(11);
  for (let i = 0; i < 30; i += 1) {
    const next = nextHuntColor('pink', ['pink', 'sky'], ALL_COLORS, rng);
    assert.notEqual(next, 'pink');
    assert.ok(ALL_COLORS.includes(next));
  }
});

test('saved progress survives junk and unlocks one sky past the furthest star', () => {
  const clean = sanitizeProgress({ done: ['morning-1', 'morning-2', 42, null, 'nope', 'morning-2'] });
  assert.deepEqual([...clean.done], ['morning-1', 'morning-2']);
  assert.deepEqual(clean.other, ['nope']);
  assert.equal(unlockedCount(clean), 3);
  assert.equal(isUnlocked(clean, 2), true);
  assert.equal(isUnlocked(clean, 3), false);
  assert.equal(nextSkyIndex(clean), 2);
  for (const junk of [null, 'x', 7, [], { done: 'morning-1' }, { done: [{}] }]) {
    const progress = sanitizeProgress(junk);
    assert.equal(progress.done.size, 0);
    assert.equal(unlockedCount(progress), 1);
    assert.equal(nextSkyIndex(progress), 0);
  }
  const all = sanitizeProgress({ done: SKIES.map((sky) => sky.id) });
  assert.equal(nextSkyIndex(all), SKIES.length - 1);
  assert.deepEqual(worldStars(clean, 'morning'), [true, true, false, false, false, false]);
});

test('progress round-trips through storage and bad storage never throws', () => {
  const storage = memoryStorage({ [STORAGE_KEY]: '{not json' });
  const empty = loadProgress(storage);
  assert.equal(empty.done.size, 0);
  empty.done.add('sea-1');
  empty.other.push('future-1');
  assert.equal(saveProgress(storage, empty), true);
  const back = loadProgress(storage);
  assert.deepEqual([...back.done], ['sea-1']);
  assert.deepEqual(back.other, ['future-1'], 'skies from a newer version are kept');
  const broken = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('full');
    },
  };
  assert.equal(loadProgress(broken).done.size, 0);
  assert.equal(saveProgress(broken, back), false);
  assert.equal(loadProgress(null).done.size, 0);
});
