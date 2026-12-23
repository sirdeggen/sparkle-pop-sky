// Which place belongs to which chapter, plus the title, My Sky and the studio skies.
import { hill } from './places.js';
import { lake, meadow, ridgePlace, valley } from './places2.js';
import { drawAurora, drawTwinkle, starfield } from './sky.js';
import { skyDress, TITLE_SLOTS } from './skydress.js';

const ribbonsTitle = [
  { color: '#5FE0A8', base: 0.1, amp: 0.05, height: 0.3, phase: 0.4, alpha: 0.7 },
  { color: '#A47BDB', base: 0.2, amp: 0.06, height: 0.3, phase: 2.2, alpha: 0.75 },
  { color: '#E889B8', base: 0.3, amp: 0.05, height: 0.22, phase: 4.1, alpha: 0.5 },
];

const title = {
  ...hill,
  key: 'title',
  live(ctx, W, H, t, o) { skyDress(ctx, W, H, t, o, { hero: false, slots: TITLE_SLOTS }); hill.live(ctx, W, H, t, o); },
  slow(ctx, W, H, t, o) {
    drawAurora(ctx, W, H, ribbonsTitle, o.reduced ? 0 : t, { step: 6 });
    const sf = o._stars || (o._stars = starfield(W, H, 101, { top: 0.02, bottom: 0.5 }));
    drawTwinkle(ctx, [...sf.B, ...sf.C], t, { still: o.reduced });
  },
};

const mysky = {
  ...lake,
  key: 'mysky',
  slow(ctx, W, H, t, o) {
    const rb = o.ribbons || [];
    if (rb.length) drawAurora(ctx, W, H, rb, o.reduced ? 0 : t, { step: 3 });
    const sf = o._smy || (o._smy = starfield(W, H, 219, { top: 0.01, bottom: 0.55, density: 1.2 }));
    drawTwinkle(ctx, [...sf.B, ...sf.C], t, { still: o.reduced });
  },
};

const PLACES = { title, 1: hill, 2: lake, 3: ridgePlace, 4: meadow, 5: valley, mysky, studio: lake };
export const placeFor = (key) => PLACES[key] || hill;
export const registerPlace = (key, place) => { PLACES[key] = place; };
