import { SKIES, SPECIALS, WORLDS, worldIndex } from './skies.js';

export const STORAGE_KEY = 'sparkle-games:pop-sky';
export const HUNT_STEP = 4;
export const COMBO_GAP = 0.9;
export const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

const pickOne = (list, rng) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

export function createGoal(def) {
  if (!def) return null;
  if (def.kind === 'color') {
    return {
      kind: 'color',
      colors: def.colors.slice(),
      each: def.each,
      total: def.colors.length * def.each,
      got: 0,
    };
  }
  if (def.kind === 'friend') return { kind: 'friend', friend: def.friend, total: def.count, got: 0 };
  if (def.kind === 'special') return { kind: 'special', special: def.special, total: def.count, got: 0 };
  return { kind: 'jar', total: def.count, got: 0 };
}

export function goalTarget(goal) {
  if (!goal) return null;
  if (goal.kind === 'color') {
    const step = Math.min(goal.colors.length - 1, Math.floor(goal.got / goal.each));
    return {
      kind: 'color',
      color: goal.colors[step],
      step,
      stepGot: goal.got - step * goal.each,
      each: goal.each,
    };
  }
  if (goal.kind === 'friend') return { kind: 'friend', friend: goal.friend };
  if (goal.kind === 'special') return { kind: 'special', special: goal.special };
  return { kind: 'jar' };
}

/** Special bubbles are wild in a color hunt: they always count. */
export function popMatches(goal, pop) {
  const target = goalTarget(goal);
  if (!target || !pop) return false;
  if (target.kind === 'jar') return true;
  if (target.kind === 'color') return Boolean(pop.special) || pop.color === target.color;
  if (target.kind === 'friend') return pop.friend === target.friend;
  return pop.special === target.special;
}

export function goalDone(goal) {
  return Boolean(goal) && goal.got >= goal.total;
}

export function applyPop(goal, pop) {
  if (!goal || goalDone(goal)) {
    return { goal, gained: 0, matched: false, stepDone: false, done: goalDone(goal) };
  }
  if (!popMatches(goal, pop)) {
    return { goal, gained: 0, matched: false, stepDone: false, done: false };
  }
  let value = Math.max(1, Math.floor(Number(pop.value) || 1));
  if (goal.kind === 'special') value = 1;
  const room = goal.kind === 'color' ? goal.each - (goal.got % goal.each) : goal.total - goal.got;
  const gained = Math.min(value, room);
  const next = { ...goal, got: goal.got + gained };
  const done = goalDone(next);
  const stepDone = goal.kind === 'color' && !done && next.got % goal.each === 0;
  return { goal: next, gained, matched: true, stepDone, done };
}

export function goalFraction(goal) {
  if (!goal || goal.total <= 0) return 0;
  return Math.min(1, Math.max(0, goal.got / goal.total));
}

export function specialRates(sky, goal = null) {
  const at = worldIndex(sky.world);
  const rates = { gold: 0.07 };
  for (let i = 1; i <= at; i += 1) rates[WORLDS[i].special] = i === at ? 0.1 : 0.035;
  if (sky.party) for (const id of Object.keys(rates)) rates[id] *= 2;
  if (goal && goal.kind === 'special') rates[goal.special] = Math.max(rates[goal.special] || 0, 0.25);
  const total = Object.values(rates).reduce((sum, rate) => sum + rate, 0);
  if (total > 0.45) for (const id of Object.keys(rates)) rates[id] *= 0.45 / total;
  return rates;
}

/** Lemon bubbles look golden, so a golden-bubble hunt leaves them out. */
export function spawnPlan(sky, goal = null) {
  const world = WORLDS[worldIndex(sky.world)];
  const hunt = goal && goal.kind === 'special' ? goal.special : null;
  return {
    palette: hunt === 'gold' ? world.colors.filter((id) => id !== 'lemon') : world.colors,
    friends: world.friends,
    rates: specialRates(sky, goal),
    maxSpecials: sky.party ? 3 : 2,
  };
}

/**
 * Chooses what the next bubble holds. `floating` lists the bubbles that still
 * have time to be popped; `onScreen` lists every bubble still in the sky, for
 * the caps. Pity rules keep every goal reachable: a missing target color or
 * friend is forced, and a special goal forces its special after two plain
 * spawns. Only one giant floats at a time.
 */
export function pickSpawn({
  palette,
  friends,
  rates = {},
  goal = null,
  floating = [],
  onScreen = floating,
  sinceSpecial = 0,
  specials = true,
  maxSpecials = 2,
  rng = Math.random,
}) {
  const target = goalTarget(goal);
  const giantUp = onScreen.some((bubble) => bubble.special === 'giant');
  const pickFriend = () => {
    if (target && target.kind === 'friend') {
      const showing = floating.some((bubble) => bubble.friend === target.friend);
      if (!showing || rng() < 0.4) return target.friend;
    }
    return pickOne(friends, rng);
  };
  const special = (id) => ({
    special: id,
    color: id,
    friend: SPECIALS[id].friend || pickFriend(),
  });

  if (specials) {
    if (
      target &&
      target.kind === 'special' &&
      sinceSpecial >= 2 &&
      !floating.some((bubble) => bubble.special === target.special) &&
      !(target.special === 'giant' && giantUp)
    ) {
      return special(target.special);
    }
    const up = onScreen.filter((bubble) => bubble.special).length;
    if (up < maxSpecials) {
      let roll = rng();
      for (const [id, rate] of Object.entries(rates)) {
        if (roll < rate) {
          if (!SPECIALS[id]) break;
          if (id === 'giant' && giantUp) break;
          return special(id);
        }
        roll -= rate;
      }
    }
  }

  let color = pickOne(palette, rng);
  if (target && target.kind === 'color') {
    const showing = floating.some((bubble) => !bubble.special && bubble.color === target.color);
    if (!showing || rng() < 0.45) color = target.color;
  }
  return { special: null, color, friend: pickFriend() };
}

/** The little bubbles a rainbow bubble splits into. The first one helps the goal. */
export function splitSpawns({ palette, friends, goal = null, count = 3, rng = Math.random }) {
  const target = goalTarget(goal);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    let color = pickOne(palette, rng);
    let friend = pickOne(friends, rng);
    if (i === 0 && target && target.kind === 'color') color = target.color;
    if (i === 0 && target && target.kind === 'friend') friend = target.friend;
    out.push({ color, friend });
  }
  return out;
}

/** 'pop', 'hit' (a giant loses one heart), or 'ignore'. Giants only feel real taps. */
export function hitResult(bubble, fromMove = false) {
  if (!bubble || bubble.state !== 'float') return 'ignore';
  if (bubble.special !== 'giant') return 'pop';
  if (fromMove) return 'ignore';
  return (bubble.hp ?? 1) <= 1 ? 'pop' : 'hit';
}

/** The nearest visible bubbles a sparkle wand pops, closest first. */
export function wandTargets(bubbles, x, y, { max = 5, reach = 340, height = Infinity } = {}) {
  const near = bubbles
    .filter((bubble) => bubble.state === 'float' && bubble.y - bubble.r < height)
    .map((bubble) => ({ bubble, d: Math.hypot(bubble.x - x, bubble.y - y) }))
    .sort((a, b) => a.d - b.d);
  let picked = near.filter((item) => item.d <= reach).slice(0, max);
  if (picked.length < 3) picked = near.slice(0, Math.min(3, max));
  return picked.map((item) => item.bubble);
}

export function comboStep(prev, gap, maxGap = COMBO_GAP) {
  if (!(gap >= 0) || gap > maxGap) return 0;
  return Math.min(999, prev + 1);
}

/** Walks up the scale and back down, so long combos keep singing. */
export function comboNote(step, size = PENTATONIC.length) {
  const span = size * 2 - 2;
  const at = ((step % span) + span) % span;
  return at < size ? at : span - at;
}

export function nextHuntColor(current, floatingColors, palette, rng = Math.random) {
  const others = palette.filter((id) => id !== current);
  if (!others.length) return current;
  const seen = floatingColors.filter((id) => others.includes(id));
  if (seen.length && rng() < 0.75) return pickOne(seen, rng);
  return pickOne(others, rng);
}

export function sanitizeProgress(raw, skies = SKIES) {
  const known = new Set(skies.map((sky) => sky.id));
  const done = new Set();
  const other = [];
  const list = raw && typeof raw === 'object' && Array.isArray(raw.done) ? raw.done : [];
  for (const id of list) {
    if (typeof id !== 'string') continue;
    if (known.has(id)) done.add(id);
    else if (id.length <= 40 && other.length < 100 && !other.includes(id)) other.push(id);
  }
  return { done, other };
}

export function unlockedCount(progress, skies = SKIES) {
  let furthest = -1;
  skies.forEach((sky, index) => {
    if (progress.done.has(sky.id)) furthest = index;
  });
  return Math.min(skies.length, Math.max(1, furthest + 2));
}

export function isUnlocked(progress, index, skies = SKIES) {
  return index >= 0 && index < unlockedCount(progress, skies);
}

export function nextSkyIndex(progress, skies = SKIES) {
  const open = unlockedCount(progress, skies);
  for (let i = 0; i < open; i += 1) if (!progress.done.has(skies[i].id)) return i;
  return skies.length - 1;
}

export function worldStars(progress, worldId, skies = SKIES) {
  return skies.filter((sky) => sky.world === worldId).map((sky) => progress.done.has(sky.id));
}

export function loadProgress(storage, skies = SKIES) {
  let raw = null;
  try {
    raw = JSON.parse(storage ? storage.getItem(STORAGE_KEY) || 'null' : 'null');
  } catch {
    raw = null;
  }
  return sanitizeProgress(raw, skies);
}

export function saveProgress(storage, progress) {
  if (!storage) return false;
  try {
    const done = [...progress.done, ...(progress.other || [])];
    storage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, done }));
    return true;
  } catch {
    return false;
  }
}
