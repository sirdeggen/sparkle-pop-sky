// Sky ids are saved in players' progress. Never rename one: add new skies at the end of a world.

export const SPECIALS = {
  gold: { id: 'gold', r: 66, speed: 52, value: 1 },
  rainbow: { id: 'rainbow', r: 64, speed: 54, value: 1, split: 3 },
  wand: { id: 'wand', r: 62, speed: 52, value: 1, cascade: 5, friend: 'star' },
  sleepy: { id: 'sleepy', r: 64, speed: 24, value: 3, slowFor: 5, slow: 0.45, friend: 'moon' },
  giant: { id: 'giant', r: 104, speed: 26, value: 5, hp: 3 },
};

export const ALL_COLORS = ['pink', 'lilac', 'peach', 'mint', 'sky', 'lemon'];

export const WORLDS = [
  {
    id: 'morning',
    backdrop: 'morning',
    special: 'gold',
    colors: ['pink', 'lilac', 'peach', 'mint', 'sky', 'lemon'],
    friends: ['unicorn', 'star', 'heart', 'cupcake', 'rainbow', 'flower', 'butterfly', 'moon'],
  },
  {
    id: 'sea',
    backdrop: 'sea',
    special: 'rainbow',
    colors: ['pink', 'peach', 'sky', 'mint', 'lemon'],
    friends: ['fish', 'star', 'heart', 'unicorn', 'flower', 'rainbow'],
  },
  {
    id: 'candy',
    backdrop: 'candy',
    special: 'wand',
    colors: ['pink', 'lilac', 'mint', 'lemon'],
    friends: ['lollipop', 'cupcake', 'heart', 'rainbow', 'unicorn', 'star'],
  },
  {
    id: 'night',
    backdrop: 'night',
    special: 'sleepy',
    colors: ['lilac', 'sky', 'pink', 'lemon'],
    friends: ['owl', 'moon', 'star', 'butterfly', 'unicorn', 'heart'],
  },
  {
    id: 'snow',
    backdrop: 'snow',
    special: 'giant',
    colors: ['sky', 'lilac', 'mint', 'pink'],
    friends: ['penguin', 'flower', 'heart', 'star', 'unicorn', 'cupcake'],
  },
];

const jar = (count) => ({ kind: 'jar', count });
const color = (colors, each) => ({ kind: 'color', colors, each });
const friend = (id, count) => ({ kind: 'friend', friend: id, count });
const special = (id, count) => ({ kind: 'special', special: id, count });

export const SKIES = [
  { id: 'morning-1', world: 'morning', goal: jar(8) },
  { id: 'morning-2', world: 'morning', goal: jar(12) },
  { id: 'morning-3', world: 'morning', goal: color(['pink', 'sky', 'mint'], 3) },
  { id: 'morning-4', world: 'morning', goal: friend('unicorn', 4) },
  { id: 'morning-5', world: 'morning', goal: special('gold', 3) },
  { id: 'morning-6', world: 'morning', goal: jar(20), party: true },

  { id: 'sea-1', world: 'sea', goal: jar(12) },
  { id: 'sea-2', world: 'sea', goal: special('rainbow', 3) },
  { id: 'sea-3', world: 'sea', goal: color(['peach', 'sky', 'lemon'], 4) },
  { id: 'sea-4', world: 'sea', goal: friend('fish', 5) },
  { id: 'sea-5', world: 'sea', goal: jar(18) },
  { id: 'sea-6', world: 'sea', goal: jar(24), party: true },

  { id: 'candy-1', world: 'candy', goal: jar(14) },
  { id: 'candy-2', world: 'candy', goal: special('wand', 3) },
  { id: 'candy-3', world: 'candy', goal: friend('cupcake', 5) },
  { id: 'candy-4', world: 'candy', goal: color(['lilac', 'mint', 'pink', 'lemon'], 3) },
  { id: 'candy-5', world: 'candy', goal: friend('lollipop', 5) },
  { id: 'candy-6', world: 'candy', goal: jar(28), party: true },

  { id: 'night-1', world: 'night', goal: jar(14) },
  { id: 'night-2', world: 'night', goal: special('sleepy', 2) },
  { id: 'night-3', world: 'night', goal: friend('owl', 5) },
  { id: 'night-4', world: 'night', goal: color(['sky', 'lilac', 'lemon'], 4) },
  { id: 'night-5', world: 'night', goal: friend('butterfly', 5) },
  { id: 'night-6', world: 'night', goal: jar(30), party: true },

  { id: 'snow-1', world: 'snow', goal: jar(16) },
  { id: 'snow-2', world: 'snow', goal: special('giant', 1) },
  { id: 'snow-3', world: 'snow', goal: color(['mint', 'sky', 'pink', 'lilac'], 4) },
  { id: 'snow-4', world: 'snow', goal: friend('penguin', 6) },
  { id: 'snow-5', world: 'snow', goal: special('giant', 2) },
  { id: 'snow-6', world: 'snow', goal: jar(36), party: true },
];

export const CLASSIC = {
  colors: ALL_COLORS,
  friends: [
    'unicorn', 'star', 'heart', 'cupcake', 'rainbow', 'flower', 'butterfly', 'moon',
    'fish', 'lollipop', 'owl', 'penguin',
  ],
  rates: { gold: 0.1 },
};

export function worldIndex(id) {
  return Math.max(0, WORLDS.findIndex((world) => world.id === id));
}

export function skyIndexById(id) {
  return SKIES.findIndex((sky) => sky.id === id);
}

export function skiesOfWorld(id) {
  return SKIES.filter((sky) => sky.world === id);
}
