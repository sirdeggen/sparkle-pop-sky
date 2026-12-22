import { meta } from './sparkle-pop-sky/meta.js';

export const games = [
  { ...meta, load: () => import('./sparkle-pop-sky/game.js') },
];
