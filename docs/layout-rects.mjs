// node docs/layout-rects.mjs
// The rectangles of DESIGN.md 6.5 and 6.6, as fractions of the stage, and a check that no two of them
// overlap in a scene (landscape 1024 x 768, portrait 768 x 1024). HUD rectangles are pixels converted
// to fractions. The build moves the tables to src/games/sparkle-pop-sky/layout.js and tests them.
const SIZES = { L: [1024, 768], P: [768, 1024] };
const px = (o, [x0, y0, x1, y1]) => { const [W, H] = SIZES[o]; return [x0 / W, y0 / H, x1 / W, y1 / H]; };

// Fixed controls (pixels): Home 96 x 92 top left; Sound 96 x 92 top right; caption between them;
// the rail (Undo, Hint, Hear) is a column under Home in landscape and a row at the bottom right in
// portrait; Next takes the rail's place.
export const HUD = {
  L: { home: px('L', [16, 16, 112, 108]), sound: px('L', [912, 16, 1008, 108]), caption: px('L', [124, 16, 900, 112]), rail: px('L', [16, 124, 112, 428]) },
  P: { home: px('P', [16, 16, 112, 108]), sound: px('P', [656, 16, 752, 108]), caption: px('P', [124, 16, 644, 146]), rail: px('P', [436, 916, 752, 1008]) },
};
export const NEXT = { L: px('L', [16, 124, 136, 228]), P: px('P', [632, 904, 752, 1008]) };

// Zones a chart is fitted into (contain), in fractions; the verifier uses their pixel sizes.
export const CHART = { L: [0.135, 0.17, 0.78, 0.94], P: [0.03, 0.16, 0.97, 0.66], phone: [0.04, 0.20, 0.96, 0.66] };

export const SCENES = {
  // ---- chapter 1 ----
  bond: {
    L: { lanterns: [.46, .17, .97, .44], pool: [.32, .46, .78, .85], fountain: [.30, .87, .64, .98], audrey: [.02, .62, .20, .96], traveller: [.80, .55, .96, .94], nell: [.22, .46, .30, .66] },
    P: { lanterns: [.05, .17, .95, .50], pool: [.05, .52, .66, .72], fountain: [.30, .74, .56, .88], audrey: [.02, .72, .28, .98], traveller: [.72, .54, .98, .88], nell: [.64, .74, .71, .88] },
  },
  // ---- chapter 2 ----
  lens: {
    L: { lens: [.35, .20, .57, .55], pool: [.30, .58, .64, .88], boat: [.66, .50, .96, .86], audrey: [.02, .62, .20, .96], nell: [.22, .52, .30, .72] },
    P: { lens: [.34, .17, .66, .43], pool: [.05, .46, .50, .70], boat: [.54, .46, .98, .70], audrey: [.02, .72, .28, .98], nell: [.32, .76, .42, .90] },
  },
  garland: {
    L: { garland: [.14, .17, .90, .34], pool: [.30, .46, .64, .88], boat: [.66, .50, .96, .86], audrey: [.02, .62, .20, .96], nell: [.22, .52, .30, .72] },
    P: { garland: [.04, .17, .96, .31], pool: [.05, .36, .50, .70], boat: [.54, .46, .98, .70], audrey: [.02, .72, .28, .98], nell: [.32, .76, .42, .90] },
  },
  paint: {
    L: { lanterns: [.20, .17, .72, .42], pool: [.30, .46, .64, .88], boat: [.66, .50, .96, .86], audrey: [.02, .62, .20, .96], nell: [.22, .52, .30, .72] },
    P: { lanterns: [.06, .17, .94, .38], pool: [.05, .40, .50, .70], boat: [.54, .46, .98, .70], audrey: [.02, .72, .28, .98], nell: [.32, .76, .42, .90] },
  },
  // ---- chapter 3 and the thread puzzles of chapter 5 ----
  thread: {
    L: { chart: CHART.L, audrey: [.80, .64, .96, .97], travellers: [.79, .36, .98, .62], nell: [.84, .17, .94, .33] },
    P: { chart: CHART.P, audrey: [.02, .68, .28, .96], travellers: [.31, .70, .62, .88], nell: [.66, .72, .78, .88] },
  },
  // ---- chapter 4 ----
  moonOrder: {
    L: { string: [.15, .17, .80, .34], pool: [.30, .46, .70, .86], tristan: [.78, .52, .98, .94], nell: [.19, .44, .27, .62], audrey: [.02, .62, .18, .96] },
    P: { string: [.06, .17, .94, .33], pool: [.06, .38, .66, .68], tristan: [.70, .56, .98, .88], nell: [.32, .74, .42, .88], audrey: [.02, .72, .28, .98] },
  },
  moonRing: {
    L: { ring: [.198, .23, .602, .77], pool: [.62, .17, .97, .50], tristan: [.78, .54, .98, .94], nell: [.62, .56, .70, .76], audrey: [.02, .62, .17, .96] },
    P: { ring: [.167, .17, .833, .67], pool: [.30, .70, .72, .88], tristan: [.74, .68, .98, .88], nell: [.04, .56, .14, .70], audrey: [.02, .72, .28, .98] },
  },
  moonLamp: {
    L: { ring: [.32, .18, .68, .66], audrey: [.38, .68, .60, .99], thumbs: [.72, .17, .97, .62], tristan: [.80, .64, .97, .96], nell: [.14, .46, .22, .66] },
    P: { ring: [.26, .17, .74, .55], thumbs: [.06, .57, .94, .67], audrey: [.26, .70, .50, .98], tristan: [.70, .68, .98, .88], nell: [.08, .70, .18, .84] },
  },
  // ---- chapter 5 ----
  bridge: {
    L: { l1: [.19, .27, .37, .62], l2: [.41, .23, .59, .58], l3: [.63, .27, .81, .62], pool: [.24, .70, .88, .95], parents: [.84, .28, .98, .46], audrey: [.02, .62, .20, .96] },
    P: { l1: [.07, .22, .33, .46], l2: [.37, .18, .63, .42], l3: [.67, .22, .93, .46], pool: [.30, .62, .98, .86], parents: [.04, .50, .30, .62], audrey: [.02, .72, .28, .98] },
  },
  // ---- other scenes ----
  title: {
    L: { name: [.36, .15, .97, .36], bubble: [.58, .38, .84, .66], audrey: [.10, .52, .30, .94], nell: [.31, .62, .40, .82], buttons: [.40, .80, .97, .97], grownups: px('L', [800, 16, 896, 108]) },
    P: { name: [.06, .12, .94, .27], bubble: [.35, .29, .65, .50], audrey: [.03, .50, .36, .88], nell: [.72, .56, .90, .72], primary: [.42, .74, .66, .86], buttons: [.06, .89, .94, .99], grownups: px('P', [536, 16, 644, 108]) },
  },
  rest: {
    L: { audrey: [.03, .52, .21, .92], traveller: [.76, .44, .96, .90], nell: [.22, .48, .30, .68], buttons: [.25, .84, .75, .97] },
    P: { audrey: [.03, .50, .30, .84], traveller: [.70, .46, .97, .84], nell: [.34, .56, .46, .74], buttons: [.06, .87, .94, .98] },
  },
  choice: {
    L: { bubble: [.40, .34, .60, .66], giveBtn: [.14, .44, .34, .72], upBtn: [.66, .44, .86, .72], audrey: [.03, .56, .12, .90], traveller: [.88, .56, .98, .92] },
    P: { bubble: [.32, .30, .68, .46], giveBtn: [.08, .50, .46, .66], upBtn: [.54, .50, .92, .66], audrey: [.03, .70, .28, .98], traveller: [.72, .70, .98, .98] },
  },
};

const S = SCENES;
const overlap = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.0005 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.0005;
const solvedHud = (o) => ({ ...HUD[o], rail: NEXT[o] });
const main = import.meta.url === new URL(`file://${process.argv[1]}`).href;
let bad = 0;
if (main) for (const [scene, byO] of Object.entries(S)) {
  for (const o of ['L', 'P']) {
    const items = { ...(scene === 'title' || scene === 'rest' || scene === 'choice' ? { home: HUD[o].home, sound: HUD[o].sound, ...(scene === 'title' ? {} : { caption: HUD[o].caption }) } : HUD[o]), ...byO[o] };
    const list = [['', items]];
    if (!['title', 'rest', 'choice'].includes(scene)) list.push([' (solved)', { ...solvedHud(o), ...byO[o] }]);
    for (const [tag, set] of list) {
      const names = Object.keys(set);
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
        if (overlap(set[names[i]], set[names[j]])) { bad += 1; console.log(`OVERLAP ${scene}${tag} ${o}: ${names[i]} x ${names[j]}`); }
      }
      for (const n of names) { const r = set[n]; if (r[0] < 0 || r[1] < 0 || r[2] > 1.0001 || r[3] > 1.0001) { bad += 1; console.log(`OFF-STAGE ${scene} ${o}: ${n}`); } }
    }
  }
}
// character heights (fraction of H) the BIBLE asks for: Audrey .30 L / .26 P on boards
if (main) for (const scene of ['bond', 'lens', 'garland', 'paint', 'thread', 'moonOrder', 'moonRing', 'moonLamp', 'bridge']) {
  for (const o of ['L', 'P']) { const a = S[scene][o].audrey; const h = a[3] - a[1]; const need = o === 'L' ? 0.30 : 0.26; if (h < need - 0.001) { bad += 1; console.log(`AUDREY TOO SMALL ${scene} ${o}: ${h.toFixed(2)} < ${need}`); } }
}
if (main) { console.log(bad ? `LAYOUT PROBLEMS: ${bad}` : 'LAYOUT OK'); process.exit(bad ? 1 : 0); }
