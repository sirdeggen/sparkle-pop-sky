import { FINGER, SLOP } from '../../kit/touch.js';

export const ROUND_MS = 60_000;
export const MAX_BUBBLES_TALL = 10;
export const MAX_BUBBLES_SHORT = 7;
export const MAX_PARTICLES = 48;

/** How far past the painted bead a small finger still counts. */
export function hitReach(radius) {
  const r = Number.isFinite(radius) ? radius : 0;
  return Math.max(r + SLOP, FINGER / 2);
}

export function hitBubble(bubbles, x, y) {
  for (let i = bubbles.length - 1; i >= 0; i -= 1) {
    const bubble = bubbles[i];
    if (bubble.state !== 'float') continue;
    const dx = x - bubble.x;
    const dy = y - bubble.y;
    const reach = hitReach(bubble.r);
    if (dx * dx + dy * dy <= reach * reach) return bubble;
  }
  return null;
}

export function fillLevel(count) {
  if (count <= 0) return 7;
  const level = 7 + 81 * (1 - Math.exp(-count / 14));
  return Math.round(Math.min(90, level));
}

export function maxBubblesForHeight(height) {
  return height < 720 ? MAX_BUBBLES_SHORT : MAX_BUBBLES_TALL;
}

export function pickSpawnX(width, radius, bubbles, floorY) {
  const margin = 12;
  const min = radius + margin;
  const max = Math.max(min, width - radius - margin);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const x = min + Math.random() * (max - min);
    const crowded = bubbles.some(
      (bubble) =>
        bubble.state === 'float' &&
        bubble.y > floorY - bubble.r * 3 &&
        Math.abs(bubble.x - x) < (radius + bubble.r) * 0.62,
    );
    if (!crowded) return x;
  }
  return min + Math.random() * (max - min);
}

/** Journey jars fill from a shimmer to the brim as the goal fills. */
export function goalFillLevel(fraction) {
  const f = Math.min(1, Math.max(0, Number(fraction) || 0));
  return Math.round(7 + 93 * f);
}

/** An emptied sky refills fast, so two quick poppers never wait. */
export function nextSpawnDelay(floating, max, rng = Math.random) {
  if (floating <= 2) return 0.2 + rng() * 0.15;
  if (floating < max / 2) return 0.45 + rng() * 0.25;
  return 0.8 + rng() * 0.45;
}

/** True when a bubble's circle reaches into a padded screen rect. */
export function touchesZone(bubble, rect, pad = 0) {
  const left = rect.left - pad;
  const right = rect.right + pad;
  const top = rect.top - pad;
  const bottom = rect.bottom + pad;
  const nx = Math.max(left, Math.min(bubble.x, right));
  const ny = Math.max(top, Math.min(bubble.y, bottom));
  const dx = bubble.x - nx;
  const dy = bubble.y - ny;
  return dx * dx + dy * dy <= bubble.r * bubble.r;
}

/**
 * The nearest x where a bubble rising from (x, y) slips past every zone that
 * starts less than `ahead` above it. `reach` is how far it spreads sideways
 * (radius plus wobble). Keeps x when it is already clear or no lane is free.
 */
export function clearLaneX(bubble, zones, { min = -Infinity, max = Infinity, pad = 0, ahead = Infinity } = {}) {
  const { x, y, reach } = bubble;
  const blocks = [];
  for (const zone of zones) {
    if (zone.bottom >= y || y - zone.bottom > ahead) continue;
    blocks.push([zone.left - pad - reach, zone.right + pad + reach]);
  }
  const free = (at) => at >= min && at <= max && blocks.every(([a, b]) => at <= a || at >= b);
  if (!blocks.length || free(x)) return x;
  let best = x;
  let bestD = Infinity;
  for (const edge of blocks.flat()) {
    const d = Math.abs(edge - x);
    if (d < bestD && free(edge)) {
      best = edge;
      bestD = d;
    }
  }
  return best;
}

export function paradeY(pal, roadY, time) {
  if (Number.isFinite(pal?.y)) return pal.y;
  const hop = pal.hopT > 0 ? Math.sin(Math.min(1, pal.hopT) * Math.PI) * 70 : 0;
  return roadY + Math.sin(time * 3 + pal.bob) * 14 - hop;
}

/** The parade friend under a finger. Dolls are about 72px wide, plus a near miss. */
export function paradeHit(parade, x, y, roadY, time, reach = FINGER / 2 + SLOP) {
  let best = null;
  let bestD = reach * reach;
  for (const pal of parade) {
    const dx = x - pal.x;
    const dy = y - (paradeY(pal, roadY, time) - 6);
    const d = dx * dx + dy * dy;
    if (d <= bestD) {
      best = pal;
      bestD = d;
    }
  }
  return best;
}

/**
 * The party's Again and Next wake a moment after the party starts, and stay
 * asleep while fingers are still busy: every early tap pushes the wake-up
 * back, so a child still popping away does not skip their own party.
 */
export function actionGate(start, { wake = 900, calm = 600 } = {}) {
  let at = start + wake;
  return {
    awake: (now) => now >= at,
    tap(now) {
      if (now >= at) return true;
      at = Math.max(at, now + calm);
      return false;
    },
  };
}
