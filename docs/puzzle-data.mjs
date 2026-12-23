// Sparkle Pop Sky: the 16 designed puzzles, exact data. docs/DESIGN.md explains them.
// This file is the canonical copy: the build moves it to src/games/sparkle-pop-sky/puzzles/data.js
// unchanged. docs/verify-puzzles.mjs proves every puzzle can be solved and that the stored
// solution is legal. Ids are saved in progress: never rename one.
//
// Light vectors are [r, g, b], each 0 (off), 1 (dim), 2 (full). Mixed light adds and clamps at 2.
// Chart coordinates are in a box [w, h]; real star positions, shapes kept true, spacing
// stretched so that a finger can reach each star (see DESIGN.md, section 4).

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
  { id: 'lake', n: 2, name: 'Mirror Lake', puzzles: ['p05', 'p06', 'p07'] },
  { id: 'ridge', n: 3, name: 'Pine Ridge', puzzles: ['p08', 'p09', 'p10'] },
  { id: 'meadow', n: 4, name: 'Moon Meadow', puzzles: ['p11', 'p12', 'p13'] },
  { id: 'home', n: 5, name: 'The Long Way Home', puzzles: ['p14', 'p15', 'p16'] },
];

export const PUZZLES = [
  // ---- Chapter 1: counting sparks (kind 'bond') ----
  { id: 'p01', ch: 1, kind: 'bond', d: 1, idea: 'sparks add up to a number',
    lanterns: [{ need: 4 }], bubbles: [1, 3, 2, 2],
    solution: [[1, 0], [0, 0]] },
  { id: 'p02', ch: 1, kind: 'bond', d: 2, idea: 'two lanterns share one pool; every bubble is used',
    lanterns: [{ need: 5 }, { need: 6 }], bubbles: [1, 2, 2, 3, 3],
    solution: [[1, 0], [3, 0], [0, 1], [2, 1], [4, 1]] }, // 2+3 in the first, 1+2+3 in the second
  { id: 'p03', ch: 1, kind: 'bond', d: 3, idea: 'friends of ten: a lantern with exactly two clasps',
    lanterns: [{ need: 10, clasps: 2 }], bubbles: [2, 3, 4, 5, 6, 7, 8],
    solution: [[1, 0], [5, 0]] },
  { id: 'p04', ch: 1, kind: 'bond', d: 4, idea: 'five different ways: no two lanterns the same',
    lanterns: [{ need: 5 }, { need: 5 }, { need: 5 }, { need: 5 }], supply: { sizes: [1, 2, 3, 4], endless: true }, distinct: true,
    solution: [[4, 1], [3, 2], [3, 1, 1], [2, 2, 1]] }, // one multiset of bubble sizes per lantern

  // ---- Chapter 2: the colour of light (kind 'light') ----
  { id: 'p05', ch: 2, kind: 'light', mode: 'add', d: 4, idea: 'light adds to light: red and green make yellow',
    lens: { target: 'Y', clasps: 2 }, bubbles: ['R', 'G', 'B'],
    solution: [0, 1] },
  { id: 'p06', ch: 2, kind: 'light', mode: 'add', d: 5, idea: 'dim lights and white make pale colours; two roads to rose',
    lens: { target: [2, 1, 1], clasps: 3 }, bubbles: ['R', 'g', 'b', 'w', 'G', 'B'],
    solution: [0, 3] },
  { id: 'p07', ch: 2, kind: 'light', mode: 'filter', d: 6, idea: 'coloured paper takes light away: yellow paper over cyan paper is green',
    lanterns: [{ target: 'R' }, { target: 'G' }, { target: 'B' }], clasps: 2, papers: ['Y', 'C', 'M', 'Y', 'C', 'M'],
    solution: [[0, 2], [1, 3], [4, 5]] }, // paper indexes per lantern: R = Y+M, G = C+Y, B = C+M

  // ---- Chapter 3: constellations (kind 'thread') ----
  { id: 'p08', ch: 3, kind: 'thread', d: 4, idea: 'a thread of light joins the stars of a real constellation',
    name: 'Cassiopeia', box: [1000, 600], spools: 1,
    stars: { caph: [60, 440], schedar: [226, 160], navi: [460, 362], ruchbah: [676, 261], segin: [940, 440] },
    edges: [['caph', 'schedar'], ['schedar', 'navi'], ['navi', 'ruchbah'], ['ruchbah', 'segin']],
    solution: [['caph', 'schedar', 'navi', 'ruchbah', 'segin']] },
  { id: 'p09', ch: 3, kind: 'pointer', d: 5, idea: 'the two pointer stars show where the Pole Star is: about five gaps on',
    name: 'The Pole Star', box: [1000, 700],
    stars: { alkaid: [257, 585], mizar: [375, 542], alioth: [447, 565], megrez: [539, 586], phecda: [572, 660], merak: [708, 635], dubhe: [708, 539] },
    lonely: { polaris: [743, 40], bright: [690, 300], lamp: [520, 90], far: [900, 170] },
    from: 'merak', through: 'dubhe', answer: 'polaris', accept: [4.7, 5.7], snap: 60,
    solution: { ratio: 5.2 } },
  { id: 'p10', ch: 3, kind: 'thread', d: 6, idea: 'trace every line once: start at a star with an odd number of lines',
    name: 'The Big Dipper', box: [1000, 640], spools: 1,
    stars: { alkaid: [90, 294], mizar: [303, 216], alioth: [435, 258], megrez: [602, 296], phecda: [662, 430], merak: [910, 384], dubhe: [910, 210] },
    edges: [['alkaid', 'mizar'], ['mizar', 'alioth'], ['alioth', 'megrez'], ['megrez', 'phecda'], ['phecda', 'merak'], ['merak', 'dubhe'], ['dubhe', 'megrez']],
    solution: [['alkaid', 'mizar', 'alioth', 'megrez', 'phecda', 'merak', 'dubhe', 'megrez']] },

  // ---- Chapter 4: the moon (kind 'moon') ----
  { id: 'p11', ch: 4, kind: 'moon', mode: 'order', d: 5, idea: 'the moon goes round and round: new, growing, full, shrinking, new',
    moons: [4, 0, 6, 2, 0], // bubble i holds phase moons[i]
    slots: [0, 2, 4, 6, 0], // the string wants these phases in this order
    solution: [1, 3, 0, 2, 4] }, // bubble index per slot (bubbles 1 and 4 are both 'new': either may go first)
  { id: 'p12', ch: 4, kind: 'moon', mode: 'lamp', d: 6, idea: 'the moon is always half lit; the lamp shows how much of the lit half we see',
    targets: [90, 180, 315], tol: 25,
    solution: [90, 180, 315] },
  { id: 'p13', ch: 4, kind: 'moon', mode: 'ring', d: 7, idea: 'eight moons in a ring: growing on the right, shrinking on the left',
    given: { 0: 0, 2: 2, 4: 4, 5: 5, 6: 6 }, // slot: phase already in place
    gaps: [1, 3, 7], bubbles: [7, 1, 5, 3, 2], // bubble i holds phase bubbles[i]; 5 and 2 are not needed
    solution: { 1: 1, 3: 3, 7: 7 } }, // slot: phase (found among the bubbles)

  // ---- Chapter 5: the way home ----
  { id: 'p14', ch: 5, kind: 'thread', d: 7, idea: 'some figures need two threads: count the stars with an odd number of lines',
    name: 'Orion', box: [700, 900], spools: 2,
    stars: { meissa: [347, 80], betelgeuse: [160, 175], bellatrix: [441, 216], alnitak: [235, 566], alnilam: [337, 500], mintaka: [431, 419], saiph: [229, 820], rigel: [540, 765] },
    edges: [['meissa', 'betelgeuse'], ['meissa', 'bellatrix'], ['betelgeuse', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'],
      ['alnitak', 'alnilam'], ['alnilam', 'mintaka'], ['alnitak', 'saiph'], ['mintaka', 'rigel'], ['saiph', 'rigel']],
    solution: [['betelgeuse', 'meissa', 'bellatrix', 'betelgeuse', 'alnitak', 'alnilam', 'mintaka', 'bellatrix'], ['alnitak', 'saiph', 'rigel', 'mintaka']] },
  { id: 'p15', ch: 5, kind: 'thread', d: 9, idea: 'the Great Thread from the Bear to the Queen: three threads, no more',
    name: 'The Great Thread', box: [1000, 1000], spools: 3,
    stars: { alkaid: [720, 930], mizar: [631, 841], alioth: [548, 827], megrez: [447, 798], phecda: [375, 844], merak: [258, 744], dubhe: [309, 660],
      polaris: [511, 482], caph: [742, 180], schedar: [602, 70], navi: [521, 213], ruchbah: [390, 205], segin: [293, 345] },
    edges: [['alkaid', 'mizar'], ['mizar', 'alioth'], ['alioth', 'megrez'], ['megrez', 'phecda'], ['phecda', 'merak'], ['merak', 'dubhe'], ['dubhe', 'megrez'],
      ['dubhe', 'polaris'], ['polaris', 'navi'],
      ['caph', 'schedar'], ['schedar', 'navi'], ['navi', 'ruchbah'], ['ruchbah', 'segin']],
    solution: [['alkaid', 'mizar', 'alioth', 'megrez', 'phecda', 'merak', 'dubhe', 'megrez'], ['dubhe', 'polaris', 'navi', 'schedar', 'caph'], ['navi', 'ruchbah', 'segin']] },
  { id: 'p16', ch: 5, kind: 'bridge', d: 10, idea: 'three lanterns need a count and a colour; one bubble stays behind',
    lanterns: [{ need: 11, target: 'W' }, { need: 6, target: 'Y' }, { need: 8, target: 'C' }], maxPer: 3,
    bubbles: [{ n: 2, l: 'Y' }, { n: 4, l: 'C' }, { n: 4, l: 'C' }, { n: 1, l: 'R' }, { n: 5, l: 'B' }, { n: 5, l: 'Y' }, { n: 4, l: 'M' }, { n: 2, l: 'b' }],
    solution: { 0: [0, 4, 6], 1: [3, 5], 2: [1, 2], spare: 7 } },
];

export const byId = (id) => PUZZLES.find((p) => p.id === id);
