import { charmSvg } from './charms.js';

// The toys a sky can ask for. Ids are saved in goals, so they stay put.
// Pictures are wooden charms, not the flat stickers they used to be.
const IDS = [
  'unicorn', 'star', 'heart', 'cupcake', 'rainbow', 'flower', 'butterfly', 'moon',
  'fish', 'lollipop', 'owl', 'penguin',
];

export const FRIEND_IDS = Object.freeze(IDS);

export function skyFriendSvg(id) {
  return charmSvg(id);
}
