// Sparkle Pop Sky: the 17 designed puzzles, exact data. docs/DESIGN.md explains them.
// This file is the canonical copy: the build moves it to src/games/sparkle-pop-sky/puzzles/data.js
// unchanged. docs/verify-puzzles.mjs proves every puzzle can be solved and that the stored
// solution is legal. Ids are saved in progress: never rename one.
//
// Light vectors are [r, g, b], each 0 (off), 1 (dim), 2 (full). Light adds, and a lens or lantern
// holds at most 2 in each channel: a bubble which would push a channel past 2 does not fit
// (it glares and floats back). Nothing is ever clamped, so every mix is exact.
// Chart coordinates are in a box [w, h]. The shape of each figure is the real one (projected
// from right ascension and declination); the spaces between stars are stretched, and in p15
// the space between figures too, so that a finger can reach each star (DESIGN.md, section 4).
// Real pointer geometry (about five gaps) is kept only in p10.

export const LIGHT = {
  R: [2, 0, 0], G: [0, 2, 0], B: [0, 0, 2],
  Y: [2, 2, 0], C: [0, 2, 2], M: [2, 0, 2], W: [2, 2, 2],
  r: [1, 0, 0], g: [0, 1, 0], b: [0, 0, 1], w: [1, 1, 1],
};

// Moon phases by index. theta is the lamp's angle in degrees, 0 = lamp behind the moon,
// 90 = lamp on the viewer's right, 180 = lamp behind the viewer, 270 = lamp on the left.
export const PHASES = ['new', 'waxing-crescent', 'first-quarter', 'waxing-gibbous', 'full', 'waning-gibbous', 'last-quarter', 'waning-crescent'];

export const CHAPTERS = [
  { id: 'hill', n: 1, name: 'Lantern Hill', puzzles: ['p01', 'p02', 'p03', 'p04'] },
  { id: 'lake', n: 2, name: 'Mirror Lake', puzzles: ['p05', 'p06', 'p07', 'p08'] },
  { id: 'ridge', n: 3, name: 'Pine Ridge', puzzles: ['p09', 'p10', 'p11'] },
  { id: 'meadow', n: 4, name: 'Moon Meadow', puzzles: ['p12', 'p13', 'p14'] },
  { id: 'home', n: 5, name: 'The Long Way Home', puzzles: ['p15', 'p16', 'p17'] },
];

export const PUZZLES = [
  // ---- Chapter 1: counting sparks (kind 'bond') ----
  { id: 'p01', ch: 1, kind: 'bond', d: 1, idea: 'sparks add up to a number',
    lanterns: [{ need: 4 }], bubbles: [1, 3, 2, 2],
    solution: [[1, 0], [0, 0]] }, // [bubble index, lantern index]
  { id: 'p02', ch: 1, kind: 'bond', d: 2, idea: 'two lanterns share one pool; every bubble is used',
    lanterns: [{ need: 5 }, { need: 6 }], bubbles: [1, 2, 2, 3, 3],
    solution: [[1, 0], [3, 0], [0, 1], [2, 1], [4, 1]] },
  { id: 'p03', ch: 1, kind: 'bond', d: 3, idea: 'friends of ten: a lantern with exactly two clasps',
    lanterns: [{ need: 10, clasps: 2 }], bubbles: [2, 3, 4, 5, 6, 7, 8],
    solution: [[1, 0], [5, 0]] },
  { id: 'p04', ch: 1, kind: 'bond', d: 4, idea: 'five different ways: no two lanterns the same',
    lanterns: [{ need: 5 }, { need: 5 }, { need: 5 }, { need: 5 }], supply: { sizes: [1, 2, 3, 4], endless: true }, distinct: true,
    solution: [[4, 1], [3, 2], [3, 1, 1], [2, 2, 1]] }, // one list of bubble sizes per lantern

  // ---- Chapter 2: the colour of light and of paint (kind 'light') ----
  { id: 'p05', ch: 2, kind: 'light', mode: 'add', d: 4, idea: 'light adds to light: red and green make yellow',
    lens: { target: 'Y', clasps: 2 }, bubbles: ['R', 'G', 'B', 'r'],
    solution: [0, 1] }, // bubble indexes
  { id: 'p06', ch: 2, kind: 'light', mode: 'add', d: 5, idea: 'a dim light and white make a pale colour; the lens holds only so much',
    lens: { target: [2, 1, 1], clasps: 3 }, bubbles: ['R', 'r', 'g', 'b', 'w', 'G', 'B'],
    solution: [1, 4] }, // dim red + dim white = rose; the other road is R + g + b
  { id: 'p07', ch: 2, kind: 'light', mode: 'garland', d: 5, idea: 'a pattern of colours: red, yellow, green, cyan, blue, magenta, and round again',
    row: ['R', 'Y', 'G', 'C', 'B', 'M', 'R'], given: { 0: 'R', 2: 'G', 3: 'C', 4: 'B', 6: 'R' }, gaps: [1, 5], clasps: 2,
    bubbles: ['R', 'R', 'G', 'B', 'w', 'g'],
    solution: { 1: [0, 2], 5: [1, 3] } }, // gap lantern: bubble indexes (R+G = yellow, R+B = magenta)
  { id: 'p08', ch: 2, kind: 'light', mode: 'paint', d: 6, idea: 'paint takes light away: yellow paint and cyan paint make green paint',
    lanterns: [{ target: 'R' }, { target: 'G' }, { target: 'B' }], clasps: 2, paints: ['Y', 'C', 'M', 'Y', 'C', 'M'],
    solution: [[0, 2], [1, 3], [4, 5]] }, // paint indexes per lantern: R = Y+M, G = C+Y, B = C+M

  // ---- Chapter 3: constellations ----
  { id: 'p09', ch: 3, kind: 'thread', d: 4, idea: 'a thread of light joins the stars of a real constellation',
    name: 'Cassiopeia', box: [1000, 600], spools: 1,
    // a hunt: four other stars are in the sky and are not part of the W; the dotted guide only comes with a hint
    hunt: true, loose: [[140, 90], [610, 60], [330, 500], [820, 530]],
    stars: { caph: [60, 440], schedar: [226, 160], gamma: [460, 362], ruchbah: [676, 261], segin: [940, 440] },
    edges: [['caph', 'schedar'], ['schedar', 'gamma'], ['gamma', 'ruchbah'], ['ruchbah', 'segin']],
    solution: [['caph', 'schedar', 'gamma', 'ruchbah', 'segin']] },
  { id: 'p10', ch: 3, kind: 'pointer', d: 5, idea: 'the two pointer stars show where the Pole Star is: about five gaps on',
    name: 'The Pole Star', box: [780, 700],
    stars: { alkaid: [67, 585], mizar: [185, 542], alioth: [257, 565], megrez: [349, 586], phecda: [382, 660], merak: [518, 635], dubhe: [518, 539] },
    touch: ['merak', 'dubhe'], // only these two are touched; the rest of the Dipper is picture
    lonely: { polaris: [553, 40], bright: [500, 300], lamp: [330, 90], far: [710, 170] }, // only polaris is a named star; the others are loose bubbles
    from: 'merak', through: 'dubhe', answer: 'polaris', accept: [4.7, 5.7], snap: 60,
    solution: { ratio: 5.2 } },
  { id: 'p11', ch: 3, kind: 'thread', d: 6, idea: 'trace every line once: start at a star with an odd number of lines',
    name: 'The Big Dipper', box: [1000, 640], spools: 1,
    stars: { alkaid: [90, 294], mizar: [303, 216], alioth: [435, 258], megrez: [602, 296], phecda: [662, 430], merak: [910, 384], dubhe: [910, 210] },
    edges: [['alkaid', 'mizar'], ['mizar', 'alioth'], ['alioth', 'megrez'], ['megrez', 'phecda'], ['phecda', 'merak'], ['merak', 'dubhe'], ['dubhe', 'megrez']],
    solution: [['alkaid', 'mizar', 'alioth', 'megrez', 'phecda', 'merak', 'dubhe', 'megrez']] },

  // ---- Chapter 4: the moon (kind 'moon') ----
  { id: 'p12', ch: 4, kind: 'moon', mode: 'order', d: 5, idea: 'the moon goes round and round: new, growing, full, shrinking, new',
    moons: [4, 0, 6, 2, 0], // bubble i holds phase moons[i]
    slots: [0, 2, 4, 6, 0], // the string wants these phases in this order
    solution: [1, 3, 0, 2, 4] }, // bubble index per slot (bubbles 1 and 4 are both 'new': either may go first)
  { id: 'p13', ch: 4, kind: 'moon', mode: 'lamp', d: 6, idea: 'the moon is always half lit; the lamp shows how much of the lit half we see',
    targets: [90, 180, 315], tol: 15,
    solution: [90, 180, 315] },
  { id: 'p14', ch: 4, kind: 'moon', mode: 'ring', d: 7, idea: 'eight moons in a ring: growing on the right, shrinking on the left',
    given: { 0: 0, 2: 2, 4: 4, 5: 5, 6: 6 }, // slot: phase already in place
    gaps: [1, 3, 7], bubbles: [7, 1, 5, 3, 2], // bubble i holds phase bubbles[i]; 5 and 2 are not needed
    solution: { 1: 1, 3: 3, 7: 7 } }, // slot: phase

  // ---- Chapter 5: the way home ----
  { id: 'p15', ch: 5, kind: 'thread', d: 7, idea: 'some figures need two threads: count the stars with an odd number of lines',
    name: 'Orion', box: [700, 900], spools: 2,
    stars: { meissa: [347, 80], betelgeuse: [160, 175], bellatrix: [441, 216], alnitak: [235, 566], alnilam: [337, 500], mintaka: [431, 419], saiph: [229, 820], rigel: [540, 765] },
    edges: [['meissa', 'betelgeuse'], ['meissa', 'bellatrix'], ['betelgeuse', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'],
      ['alnitak', 'alnilam'], ['alnilam', 'mintaka'], ['alnitak', 'saiph'], ['mintaka', 'rigel'], ['saiph', 'rigel']],
    solution: [['betelgeuse', 'meissa', 'bellatrix', 'betelgeuse', 'alnitak', 'alnilam', 'mintaka', 'bellatrix'], ['alnitak', 'saiph', 'rigel', 'mintaka']] },
  { id: 'p16', ch: 5, kind: 'thread', d: 9, idea: 'the Great Thread from the Bear to the Queen: three threads, no more',
    name: 'The Great Thread', box: [1000, 900], spools: 3,
    stars: { alkaid: [207, 715], mizar: [388, 649], alioth: [500, 684], megrez: [642, 717], phecda: [693, 831], merak: [904, 791], dubhe: [904, 644],
      polaris: [864, 304], caph: [247, 203], schedar: [350, 29], gamma: [495, 155], ruchbah: [629, 92], segin: [793, 203] },
    edges: [['alkaid', 'mizar'], ['mizar', 'alioth'], ['alioth', 'megrez'], ['megrez', 'phecda'], ['phecda', 'merak'], ['merak', 'dubhe'], ['dubhe', 'megrez'],
      ['dubhe', 'polaris'], ['polaris', 'gamma'],
      ['caph', 'schedar'], ['schedar', 'gamma'], ['gamma', 'ruchbah'], ['ruchbah', 'segin']],
    solution: [['alkaid', 'mizar', 'alioth', 'megrez', 'phecda', 'merak', 'dubhe', 'megrez'], ['dubhe', 'polaris', 'gamma', 'schedar', 'caph'], ['gamma', 'ruchbah', 'segin']] },
  { id: 'p17', ch: 5, kind: 'bridge', d: 10, idea: 'three lanterns need a count and a colour; one bubble stays behind',
    lanterns: [{ need: 10, target: 'W' }, { need: 6, target: 'M' }, { need: 7, target: 'B' }], maxPer: 3,
    bubbles: [{ n: 1, l: 'r' }, { n: 5, l: 'b' }, { n: 5, l: 'C' }, { n: 2, l: 'R' }, { n: 4, l: 'r' }, { n: 2, l: 'b' }, { n: 4, l: 'B' }, { n: 5, l: 'W' }],
    solution: { 0: [0, 2, 4], 1: [3, 6], 2: [1, 5], spare: 7 } }, // bubble indexes per lantern; the spare is the full white W
];

export const byId = (id) => PUZZLES.find((p) => p.id === id);
