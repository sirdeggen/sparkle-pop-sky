// Rising wooden beads with real collisions. Weight is density: the same
// lift on a heavier bead climbs more slowly, and a bump resolves in matter.js
// instead of two circles being drawn through each other.
//
// Gravity stays at 0 while beads float (lift is a force, so mass matters).
// A finished sky sets gravity and a shelf so the dolls drop, bounce, and rest.

import Matter from 'matter-js';
import { createWorld } from '../../kit/physics.js';

/** Upward force per pixel of r². Tuned so an ordinary bead climbs near 60px/s. */
export const LIFT = 0.0000011;

export const AIR = 0.045;

export const DENSITY = Object.freeze({
  plain: 0.002,
  light: 0.0016,
  heavy: 0.0048,
  giant: 0.0042,
});

export function densityFor(special) {
  if (special === 'giant') return DENSITY.giant;
  if (special === 'sleepy') return DENSITY.heavy;
  if (special === 'gold') return DENSITY.light;
  return DENSITY.plain;
}

function finite(n, fallback) {
  return Number.isFinite(n) ? n : fallback;
}

/**
 * A float sky. `width` and `height` are CSS pixels, y pointing down.
 * Call `step(dtMs)` from the game's frame. Nothing here starts a loop.
 */
export function createFloat(width, height) {
  const world = createWorld({
    width: finite(width, 800),
    height: finite(height, 600),
    gravity: 0,
    floor: false,
  });
  world.engine.gravity.y = 0;

  const beads = new Map();
  let dolls = [];
  let walls = [];
  let shelf = null;

  function placeWalls(w, h) {
    for (const wall of walls) world.remove(wall);
    const thick = 90;
    const tall = Math.max(h, 400) * 5;
    walls = [
      world.addWall(-thick / 2, h / 2, thick, tall),
      world.addWall(w + thick / 2, h / 2, thick, tall),
    ];
  }

  placeWalls(world.width, world.height);

  function adopt(bubble) {
    if (!bubble || beads.has(bubble)) return beads.get(bubble) || null;
    const radius = Math.max(10, finite(bubble.r, 40));
    const body = world.addBall(finite(bubble.x, 0), finite(bubble.y, 0), radius, {
      restitution: finite(bubble.restitution, 0.5),
      friction: 0.12,
      frictionAir: finite(bubble.frictionAir, AIR),
      density: finite(bubble.density, DENSITY.plain),
      label: 'bead',
      sleepThreshold: Infinity,
      plugin: { kind: 'bead', bubble },
    });
    Matter.Body.setVelocity(body, {
      x: finite(bubble.vx, 0) / 60,
      y: finite(bubble.rise, -0.5),
    });
    // Matter deep-clones options, so the game's bubble must be put back.
    body.plugin.bubble = bubble;
    beads.set(bubble, body);
    bubble.body = body;
    return body;
  }

  function drop(bubble) {
    const body = bubble && beads.get(bubble);
    if (!body) return;
    world.remove(body);
    beads.delete(bubble);
    bubble.body = null;
  }

  /** Replace a bead's velocity. `vx` and `vy` are pixels per second. */
  function push(bubble, vx, vy) {
    const body = beads.get(bubble);
    if (!body) return;
    if (body.isSleeping) Matter.Sleeping.set(body, false);
    Matter.Body.setVelocity(body, { x: finite(vx, 0) / 60, y: finite(vy, 0) / 60 });
  }

  function clearDolls() {
    for (const body of dolls) world.remove(body);
    dolls = [];
    if (shelf) world.remove(shelf);
    shelf = null;
    world.engine.gravity.y = 0;
  }

  /**
   * A floor the celebration dolls fall onto.
   * `pieces` are `{ pal, x, y, r }`. Gravity turns on so they have weight.
   */
  function beginShelf({ centerY, width: w, pieces }) {
    clearDolls();
    world.engine.gravity.y = 1.05;
    const span = Math.max(80, finite(w, world.width));
    shelf = world.addWall(span / 2, finite(centerY, world.height * 0.7), span + 600, 40);
    for (const piece of pieces || []) {
      const r = Math.max(16, finite(piece.r, 34));
      const body = world.addBall(finite(piece.x, 0), finite(piece.y, 0), r, {
        restitution: 0.32,
        friction: 0.55,
        frictionAir: 0.018,
        density: 0.003,
        label: 'doll',
        sleepThreshold: 28,
        plugin: { kind: 'doll', pal: piece.pal },
      });
      // Matter deep-clones options, so the parade doll must be put back.
      body.plugin.pal = piece.pal;
      piece.pal.body = body;
      piece.pal.x = body.position.x;
      piece.pal.y = body.position.y;
      piece.pal.angle = 0;
      dolls.push(body);
    }
  }

  /** A finger poke. `vy` is pixels per second (negative hops up). */
  function poke(body, vx = 0, vy = -480) {
    if (!body) return;
    if (body.isSleeping) Matter.Sleeping.set(body, false);
    Matter.Body.setVelocity(body, { x: finite(vx, 0) / 60, y: finite(vy, -200) / 60 });
  }

  function sync(bubble, body) {
    bubble.x = body.position.x;
    bubble.y = body.position.y;
    bubble.angle = body.angle;
  }

  /**
   * Advance the world. `pace` scales lift (a sleepy sky is a smaller pace).
   * `steer(bubble)` may return a lane x; the bead is pulled, never snapped.
   */
  function step(dtMs, { pace = 1, lift = true, steer = null } = {}) {
    if (!(dtMs > 0)) return 0;
    const rising = finite(pace, 1);
    if (lift) {
      for (const [bubble, body] of beads) {
        if (bubble.state !== 'float') continue;
        if (body.isSleeping) Matter.Sleeping.set(body, false);
        const r = Math.max(10, finite(bubble.r, 40));
        const area = r * r;
        bubble.wobblePhase = (bubble.wobblePhase || 0) + (bubble.freq || 1.1) * (dtMs / 1000) * rising;
        let sx = Math.sin(bubble.wobblePhase) * 0.00000012 * area;
        if (typeof steer === 'function') {
          const lane = steer(bubble);
          if (Number.isFinite(lane)) {
            const gap = Math.max(-90, Math.min(90, lane - body.position.x));
            sx += gap * 0.00000001 * area;
          }
        }
        Matter.Body.applyForce(body, body.position, {
          x: sx,
          y: -LIFT * rising * area,
        });
      }
    }
    const steps = world.step(dtMs);
    if (steps === 0) {
      for (const body of beads.values()) {
        body.force.x = 0;
        body.force.y = 0;
      }
    }
    for (const [bubble, body] of beads) sync(bubble, body);
    for (const body of dolls) {
      const pal = body.plugin?.pal;
      if (!pal) continue;
      pal.x = body.position.x;
      pal.y = body.position.y;
      pal.angle = body.angle;
    }
    return steps;
  }

  return {
    adopt,
    drop,
    push,
    poke,
    beginShelf,
    clearDolls,
    step,
    resize(w, h) {
      world.width = finite(w, world.width);
      world.height = finite(h, world.height);
      placeWalls(world.width, world.height);
      for (const [bubble, body] of beads) {
        const r = Math.max(10, bubble.r || 40);
        const max = Math.max(r + 2, world.width - r - 2);
        const x = Math.min(Math.max(body.position.x, r + 2), max);
        if (x !== body.position.x) Matter.Body.setPosition(body, { x, y: body.position.y });
      }
    },
    onContact(fn) {
      return world.onContact(fn);
    },
    destroy() {
      beads.clear();
      dolls = [];
      world.destroy();
    },
  };
}
