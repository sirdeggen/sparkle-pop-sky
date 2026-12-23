// Which place belongs to which chapter, plus the title, My Sky and the studio skies.
import { hill } from './places.js';
import { drawAurora, drawTwinkle, starfield } from './sky.js';

const ribbonsTitle = [
  { color: '#5FE0A8', base: 0.1, amp: 0.05, height: 0.3, phase: 0.4, alpha: 0.7 },
  { color: '#A47BDB', base: 0.2, amp: 0.06, height: 0.3, phase: 2.2, alpha: 0.75 },
  { color: '#E889B8', base: 0.3, amp: 0.05, height: 0.22, phase: 4.1, alpha: 0.5 },
];

const title = {
  ...hill,
  key: 'title',
  slow(ctx, W, H, t, o) {
    drawAurora(ctx, W, H, ribbonsTitle, o.reduced ? 0 : t, { step: 6 });
    const sf = o._stars || (o._stars = starfield(W, H, 101, { top: 0.02, bottom: 0.5 }));
    drawTwinkle(ctx, [...sf.B, ...sf.C], t, { still: o.reduced });
  },
};

const PLACES = { title, 1: hill, 2: hill, 3: hill, 4: hill, 5: hill, mysky: hill, studio: hill };
export const placeFor = (key) => PLACES[key] || hill;
export const registerPlace = (key, place) => { PLACES[key] = place; };
