// The upper half of a story page is never bare: paper lanterns let go by someone far off drift in the dusk, and one
// freed star rides in a big soap bubble. Drawn every frame, slowly, over the sky and under the figures.
// Vignettes get the full dressing; resting scenes (which hang what she made across the middle) only get lanterns at the sides.
import { drawLantern } from './lantern.js';
import { drawBubbleShell, drawStar } from './bubble.js';
import { glow } from './glow.js';
import { TAU } from './util.js';

const SLOTS = {
  L: { full: [[.18, .27, 1], [.3, .41, .8], [.42, .2, .7], [.69, .21, .9], [.78, .37, 1], [.9, .26, .7], [.69, .46, .6]], side: [[.07, .27, .9], [.15, .42, .7], [.91, .24, .9], [.86, .4, .7]], hero: [.55, .31] },
  P: { full: [[.14, .3, 1], [.3, .22, .8], [.76, .24, .9], [.89, .38, .8], [.2, .47, .7], [.8, .49, .6]], side: [[.07, .3, .9], [.93, .27, .9], [.06, .46, .7], [.94, .43, .7]], hero: [.5, .37] },
  phone: { full: [[.13, .41, .9], [.87, .37, .9], [.28, .52, .6], [.74, .52, .6]], side: [[.07, .4, .8], [.93, .38, .8]], hero: [.5, .43] },
};
const TINTS = ['#FFB86B', '#FF9FB5', '#FFD27A', '#E8A8FF', '#FFC890'];

/** o: the place options (port, phone, reduced, state, rest). `hero: false` leaves the middle of the sky to something else. */
export function skyDress(ctx, W, H, t, o, { hero = true, low = false, slots: own = null } = {}) {
  const key = o.phone ? 'phone' : o.port ? 'P' : 'L';
  const rest = Boolean(o.rest) || o.state === 'rest';
  const slots = SLOTS[key];
  const tt = o.reduced ? 0 : t;
  const list = own ? own[key] : rest ? slots.side : slots.full;
  const base = H * (o.phone ? 0.024 : 0.03);
  list.forEach(([fx, fy, k], i) => {
    if (low && fy < 0.25) return; // under a bough, nothing hangs in the needles
    const ph = i * 1.9 + 0.5;
    const x = fx * W + Math.sin(tt * 0.17 + ph) * W * 0.008;
    const y = fy * H + Math.sin(tt * 0.23 + ph * 1.3) * H * 0.012;
    drawLantern(ctx, x, y, base * k, { lit: 1, need: 0, tag: false, ghost: false, sway: o.reduced ? 0 : 0.8, tint: TINTS[i % TINTS.length], t: tt });
  });
  if (hero && !rest) {
    const [fx, fy] = slots.hero;
    const R = H * (o.phone ? 0.06 : 0.085);
    const x = fx * W + Math.sin(tt * 0.21) * W * 0.012;
    const y = fy * H + Math.sin(tt * 0.31) * H * 0.014;
    glow(ctx, x, y, R * 2.3, '#FFC857', 0.3);
    drawStar(ctx, x, y, R * 0.8, { t: tt, awake: 0.9 });
    drawBubbleShell(ctx, x, y, R, { t: tt, seed: 3 });
    // two small companions, rising slower
    for (const [dx, dy, s] of [[-2.1, 0.9, 0.26], [1.9, 1.4, 0.2]]) {
      drawBubbleShell(ctx, x + dx * R, y + dy * R + Math.sin(tt * 0.4 + dx) * 4, R * s, { t: tt, seed: dx });
    }
  }
  void TAU;
}

/** The empty violet at the upper left of the title: a few lanterns, clear of the lettering. */
export const TITLE_SLOTS = {
  L: [[.08, .2, 1], [.2, .33, .8], [.3, .17, .7], [.06, .4, .7]],
  P: [[.1, .33, .9], [.88, .35, .9], [.2, .43, .7], [.8, .44, .7]],
  phone: [[.12, .4, .8], [.88, .42, .8]],
};

/** Free play: a few lanterns at the right and the top, away from the toolbar, so the open sky is never quite bare. */
export const STUDIO_SLOTS = {
  L: [[.92, .24, .9], [.85, .42, .7], [.62, .18, .6]],
  P: [[.1, .3, .9], [.9, .3, .9], [.84, .46, .7]],
  phone: [[.1, .42, .8], [.9, .44, .8]],
};
