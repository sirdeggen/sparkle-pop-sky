// The rectangles of DESIGN.md 6.5 and 6.6 as fractions of the stage (landscape L 1024 x 768, portrait P 768 x 1024).
// docs/layout-rects.mjs and test/layout.test.js check that no two overlap in a scene.
const SIZES = { L: [1024, 768], P: [768, 1024], phone: [390, 844] };
const px = (o, [x0, y0, x1, y1]) => { const [W, H] = SIZES[o]; return [x0 / W, y0 / H, x1 / W, y1 / H]; };

// Fixed controls (pixels): Home 96 x 92 top left; Sound 96 x 92 top right; caption between them;
// the rail (Undo, Hint, Hear) is a column under Home in landscape and a row at the bottom right in
// portrait; Next takes the rail's place.
export const HUD = {
  L: { home: px('L', [16, 16, 112, 108]), sound: px('L', [912, 16, 1008, 108]), caption: px('L', [124, 16, 900, 112]), rail: px('L', [16, 124, 112, 428]) },
  P: { home: px('P', [16, 16, 112, 108]), sound: px('P', [656, 16, 752, 108]), caption: px('P', [124, 16, 644, 146]), rail: px('P', [436, 916, 752, 1008]) },
  // a phone: the caption sits under Home and Sound (its Hear button rides between them), three lines tall at 24 px
  phone: { home: px('phone', [16, 16, 112, 108]), sound: px('phone', [278, 16, 374, 108]), caption: px('phone', [16, 116, 374, 248]), rail: px('phone', [58, 736, 374, 828]) },
};
// a phone on its side is placed in pixels (sideHud): these fractions are for a 750 x 375 window and only serve the tables
HUD.side = { home: [0.011, 0.021, 0.123, 0.189], sound: [0.011, 0.205, 0.123, 0.373], caption: [0.14, 0.021, 0.989, 0.26], rail: [0.011, 0.389, 0.123, 0.925] };

/**
 * The shape of the window decides every layout table below:
 * L (a wide screen), P (a tall one), phone (a phone upright) and side (a phone on its side, under 500 px high).
 * Controls and words belong to the window; only the scenery belongs to the picture.
 */
export const shapeKey = (W, H) => (Math.min(W, H) < 500 ? (H > W ? 'phone' : 'side') : H > W ? 'P' : 'L');

/**
 * A phone on its side has 375 to 430 px of height. Its fixed controls stand in one column on the left (Home, Sound,
 * then Undo, Hint, Hear or Next and Skip), the words run along the top beside them, and the board takes the rest.
 * Pure: a pixel rectangle for each slot, from the window size and the safe-area insets.
 */
export const SIDE = { w: 84, h: 63, gap: 6, m: 8, capMinH: 64, hear: 56 };
export function sideHud(W, H, safe = {}) {
  const { w, h, gap, m } = SIDE; const l = Math.max(m, safe.l || 0); const r = Math.max(m, safe.r || 0); const t = Math.max(m, safe.t || 0); const b = Math.max(m, safe.b || 0);
  const slot = (i) => ({ x: l, y: t + i * (h + gap), w, h });
  const capX = l + w + 10;
  return {
    home: slot(0), sound: slot(1), rail: [slot(2), slot(3), slot(4)], next: slot(2), skip: slot(3),
    back: { x: l, y: H - b - h, w, h },
    grown: { x: W - r - 96, y: t, w: 96, h },
    r1: { x: W - r - 104, y: H - b - h, w: 104, h }, r2: { x: W - r - 214, y: H - b - h, w: 104, h },
    caption: { x: capX, y: t, w: W - r - capX, h: SIDE.capMinH, maxH: Math.round(H * 0.34) },
    safe: { l, r, t, b },
  };
}

/**
 * Every fixed control in pixels, for any window shape: the numbers of game.css (.pos-home, .rail, .cap ...) written once,
 * so that the boards know where the buttons are and test/shape.test.js can check all of them at every window shape.
 * A bubble button is 96 x 92 (84 x 63 on a phone on its side).
 */
export function fixedControls(W, H, safe = {}) {
  const key = shapeKey(W, H);
  if (key === 'side') return { key, ...sideHud(W, H, safe) };
  const m = 16; const l = Math.max(m, safe.l || 0); const r = Math.max(m, safe.r || 0); const t = Math.max(m, safe.t || 0); const b = Math.max(m, safe.b || 0);
  const w = 96; const h = 92; const gap = 14;
  const box = (x, y, bw = w, bh = h) => ({ x, y, w: bw, h: bh });
  const out = { key, safe: { l, r, t, b }, home: box(l, t), sound: box(W - r - w, t), grown: box(W - r - 112 - w, t) };
  if (key === 'L') {
    out.caption = { x: l + 108, y: t, w: W - l - r - 216, h: 96, maxH: Math.round(H * 0.4) };
    out.rail = [0, 1, 2].map((i) => box(l, t + 108 + i * (h + gap)));
    out.next = box(l, t + 108); out.skip = box(l, t + 220);
  } else {
    const row = (i) => box(W - r - w - (2 - i) * (w + gap), H - b - h);
    out.caption = key === 'phone' ? { x: l, y: t + 100, w: W - l - r, h: 132, maxH: Math.round(H * 0.4) } : { x: l + 108, y: t, w: W - l - r - 216, h: 96, maxH: Math.round(H * 0.4) };
    out.rail = [row(0), row(1), row(2)];
    out.next = box(W - r - w, H - b - h); out.skip = box(W - r - w - 128, H - b - h);
  }
  out.back = box(l, H - b - h);
  out.r1 = box(W - r - w, H - b - h); out.r2 = box(W - r - w - 112, H - b - h);
  return out;
}

// Next and Skip while the story is told: Next takes the place the solved Next has, Skip sits beside or below it
export const VIG = {
  L: { next: px('L', [16, 124, 136, 228]), skip: px('L', [16, 236, 136, 340]) },
  P: { next: px('P', [632, 904, 752, 1008]), skip: px('P', [504, 904, 624, 1008]) },
  phone: { next: px('phone', [254, 732, 374, 828]), skip: px('phone', [126, 732, 246, 828]) },
};
VIG.side = { next: [0.011, 0.389, 0.123, 0.557], skip: [0.011, 0.573, 0.123, 0.741] };
export const NEXT = { L: px('L', [16, 124, 136, 228]), P: px('P', [632, 904, 752, 1008]), phone: px('phone', [254, 732, 374, 828]), side: VIG.side.next };

// Zones a chart is fitted into (contain), in fractions; the verifier uses their pixel sizes.
export const CHART = { L: [0.2, 0.17, 0.78, 0.94], P: [0.03, 0.16, 0.97, 0.66], phone: [0.04, 0.30, 0.96, 0.68], side: [0.29, 0.285, 0.86, 0.985] };

export const SCENES = {
  // ---- chapter 1 ----
  bond: {
    L: { lanterns: [.46, .2, .97, .46], pool: [.32, .46, .78, .85], fountain: [.30, .87, .64, .98], audrey: [.02, .62, .20, .96], traveller: [.80, .55, .96, .94], nell: [.22, .46, .30, .66] },
    P: { lanterns: [.05, .17, .95, .50], pool: [.05, .52, .66, .72], fountain: [.30, .74, .56, .88], audrey: [.02, .72, .28, .98], traveller: [.72, .54, .98, .86], nell: [.64, .74, .71, .86] },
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
    L: { chart: CHART.L, audrey: [.80, .64, .96, .97], travellers: [.02, .62, .19, .90], nell: [.84, .17, .94, .33] },
    P: { chart: CHART.P, audrey: [.02, .68, .28, .96], travellers: [.31, .70, .62, .86], nell: [.66, .72, .78, .86] },
  },
  // ---- chapter 4 ----
  moonOrder: {
    L: { string: [.15, .17, .80, .34], pool: [.30, .46, .70, .86], tristan: [.78, .52, .98, .94], nell: [.19, .44, .27, .62], audrey: [.02, .62, .18, .96] },
    P: { string: [.06, .17, .94, .33], pool: [.06, .38, .66, .68], tristan: [.70, .54, .98, .86], nell: [.32, .74, .42, .86], audrey: [.02, .72, .28, .98] },
  },
  moonRing: {
    L: { ring: [.198, .23, .602, .77], pool: [.62, .17, .97, .50], tristan: [.78, .54, .98, .94], nell: [.612, .54, .688, .74], audrey: [.02, .62, .17, .96] },
    P: { ring: [.167, .17, .833, .67], pool: [.30, .70, .72, .88], tristan: [.74, .68, .98, .86], nell: [.04, .56, .14, .70], audrey: [.02, .72, .28, .98] },
  },
  moonLamp: {
    L: { ring: [.32, .18, .68, .66], audrey: [.38, .68, .60, .99], thumbs: [.72, .17, .97, .62], tristan: [.80, .64, .97, .96], nell: [.14, .46, .22, .66] },
    P: { ring: [.26, .17, .74, .55], thumbs: [.06, .57, .94, .67], audrey: [.26, .70, .50, .98], tristan: [.70, .68, .98, .86], nell: [.08, .70, .18, .84] },
  },
  // ---- chapter 5 ----
  bridge: {
    L: { l1: [.19, .27, .37, .62], l2: [.41, .23, .59, .58], l3: [.63, .27, .81, .62], pool: [.24, .70, .88, .95], parents: [.84, .50, .98, .68], audrey: [.02, .62, .20, .96] },
    P: { l1: [.07, .22, .33, .46], l2: [.37, .18, .63, .42], l3: [.67, .22, .93, .46], pool: [.30, .62, .98, .86], parents: [.04, .50, .30, .66], audrey: [.02, .72, .28, .98] },
  },
  // ---- other scenes ----
  title: {
    L: { name: [.36, .15, .97, .36], bubble: [.58, .38, .84, .66], audrey: [.10, .52, .30, .94], nell: [.30, .62, .385, .82], buttons: [.39, .80, .97, .97], grownups: px('L', [800, 16, 896, 108]) },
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


// ---- a phone (390 x 844): the caption takes the top 248 px, the three buttons the bottom 110 px; what is left is
// sockets, pool and figures, one above the other. Audrey is smaller here (about 16 percent of the height), the
// pool is the full width, and the figures stand in a band of their own so no bubble ever rests on a face.
const PH = {
  sock: [0.02, 0.295, 0.98, 0.52], pool: [0.03, 0.535, 0.97, 0.69],
  audrey: [0.0, 0.70, 0.27, 0.865], nell: [0.285, 0.74, 0.385, 0.865], far: [0.70, 0.70, 0.99, 0.865],
};
const phone = {
  bond: { lanterns: PH.sock, pool: [0.03, 0.54, 0.97, 0.69], fountain: [0.10, 0.55, 0.90, 0.68], audrey: PH.audrey, nell: PH.nell, traveller: PH.far },
  lens: { lens: [0.2, 0.295, 0.8, 0.53], pool: PH.pool, boat: PH.far, audrey: PH.audrey, nell: PH.nell },
  garland: { garland: [0.02, 0.295, 0.98, 0.47], pool: [0.03, 0.51, 0.97, 0.695], boat: PH.far, audrey: PH.audrey, nell: PH.nell },
  paint: { lanterns: [0.03, 0.295, 0.97, 0.53], pool: PH.pool, boat: PH.far, audrey: PH.audrey, nell: PH.nell },
  thread: { chart: CHART.phone, audrey: PH.audrey, travellers: [0.36, 0.70, 0.70, 0.865], nell: [0.74, 0.72, 0.84, 0.86] },
  moonOrder: { string: [0.03, 0.295, 0.97, 0.43], pool: [0.03, 0.45, 0.97, 0.69], tristan: PH.far, nell: PH.nell, audrey: PH.audrey },
  moonRing: { ring: [0.05, 0.296, 0.95, 0.58], pool: [0.03, 0.585, 0.97, 0.69], tristan: PH.far, nell: PH.nell, audrey: PH.audrey },
  moonLamp: { ring: [0.1, 0.296, 0.9, 0.56], thumbs: [0.03, 0.575, 0.97, 0.69], audrey: PH.audrey, tristan: PH.far, nell: PH.nell },
  bridge: { l1: [0.02, 0.296, 0.34, 0.47], l2: [0.35, 0.296, 0.66, 0.47], l3: [0.67, 0.296, 0.98, 0.47], pool: [0.03, 0.51, 0.97, 0.695], parents: PH.far, audrey: PH.audrey },
};
for (const [name, set] of Object.entries(SCENES)) set.phone = phone[name] || set.P;

// ---- a phone on its side: the wide table (L) squeezed into the part of the window which the left column and the
// words leave free. The column is 102 px wide at most and the words are two lines (98 px) high.
const SX0 = 0.165; const SY0 = 0.29; const SK = (0.975 - SY0) / 0.805;
const toSide = ([x0, y0, x1, y1]) => [SX0 + x0 * (1 - SX0), SY0 + Math.max(0, y0 - 0.17) * SK, SX0 + x1 * (1 - SX0), Math.min(0.985, SY0 + Math.max(0, y1 - 0.17) * SK)];
for (const [name, set] of Object.entries(SCENES)) {
  const side = {};
  for (const [k, fr] of Object.entries(set.L)) side[k] = k === 'chart' ? CHART.side : toSide(fr);
  set.side = side;
}
// ... and then by hand where the squeeze is not enough: the words take the top 98 px, the column the left 104 px, and
// every socket and bubble still has to be a finger wide (56 px). Designed at 667 x 375 (the narrowest), kind to wider.
SCENES.title.side = { name: [0.17, 0.03, 0.83, 0.4], bubble: [0.43, 0.4, 0.57, 0.66], audrey: [0.17, 0.4, 0.31, 0.7], nell: [0.76, 0.46, 0.86, 0.66], buttons: [0.17, 0.72, 0.985, 0.975], grownups: [0.86, 0.02, 0.99, 0.19] };
const AUD = [0.165, 0.6, 0.285, 0.975]; const TRV = [0.87, 0.6, 0.995, 0.975]; const NELL = [0.17, 0.3, 0.255, 0.5];
Object.assign(SCENES.bond.side, { lanterns: [0.4, 0.29, 0.98, 0.57], pool: [0.31, 0.59, 0.85, 0.98], fountain: [0.33, 0.8, 0.8, 0.985], audrey: AUD, traveller: TRV, nell: NELL });
Object.assign(SCENES.lens.side, { lens: [0.36, 0.28, 0.62, 0.64], pool: [0.31, 0.65, 0.78, 0.985], boat: [0.78, 0.42, 0.99, 0.9], audrey: AUD, nell: NELL });
Object.assign(SCENES.garland.side, { garland: [0.27, 0.29, 0.985, 0.5], pool: [0.3, 0.615, 0.8, 0.985], boat: [0.8, 0.55, 0.99, 0.95], audrey: AUD, nell: NELL });
Object.assign(SCENES.paint.side, { lanterns: [0.26, 0.28, 0.98, 0.52], pool: [0.3, 0.62, 0.82, 0.985], boat: [0.83, 0.54, 0.995, 0.95], audrey: AUD, nell: NELL });
Object.assign(SCENES.thread.side, { chart: CHART.side, audrey: AUD, travellers: [0.86, 0.6, 0.99, 0.975], nell: NELL });
Object.assign(SCENES.moonOrder.side, { string: [0.27, 0.29, 0.86, 0.53], pool: [0.31, 0.57, 0.84, 0.985], tristan: TRV, nell: NELL, audrey: AUD });
Object.assign(SCENES.moonRing.side, { ring: [0.3, 0.28, 0.64, 0.985], pool: [0.65, 0.29, 0.88, 0.985], tristan: [0.88, 0.62, 0.995, 0.975], nell: NELL, audrey: AUD });
Object.assign(SCENES.moonLamp.side, { ring: [0.3, 0.27, 0.66, 0.985], thumbs: [0.7, 0.29, 0.985, 0.64], tristan: [0.82, 0.66, 0.99, 0.975], nell: NELL, audrey: AUD });
Object.assign(SCENES.rest.side, { audrey: [0.165, 0.5, 0.285, 0.975], nell: [0.3, 0.34, 0.385, 0.58], traveller: [0.87, 0.45, 0.995, 0.93], buttons: [0.3, 0.65, 0.87, 0.98] });
Object.assign(SCENES.choice.side, { bubble: [0.4, 0.28, 0.6, 0.56], giveBtn: [0.3, 0.58, 0.5, 0.95], upBtn: [0.54, 0.58, 0.74, 0.95], audrey: AUD, traveller: [0.88, 0.62, 0.995, 0.975] });
Object.assign(SCENES.bridge.side, { l1: [0.27, 0.29, 0.46, 0.54], l2: [0.47, 0.29, 0.66, 0.54], l3: [0.67, 0.29, 0.86, 0.54], pool: [0.34, 0.63, 0.87, 0.985], parents: [0.88, 0.6, 0.995, 0.975], audrey: AUD });

// The safe area of the window (a notch, a home indicator): a zone never reaches into it. All zero in an ordinary window.
const SAFE = { l: 0, r: 0, t: 0, b: 0 };
export const setSafe = ({ left = 0, right = 0, top = 0, bottom = 0 } = {}) => { SAFE.l = left; SAFE.r = right; SAFE.t = top; SAFE.b = bottom; };
export const rect = (fr, W, H) => {
  const x0 = Math.max(fr[0] * W, SAFE.l); const y0 = Math.max(fr[1] * H, SAFE.t); const x1 = Math.max(x0, Math.min(fr[2] * W, W - SAFE.r)); const y1 = Math.max(y0, Math.min(fr[3] * H, H - SAFE.b));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};
export const orient = (W, H) => (W >= H ? 'L' : 'P');
/** The layout key for the stage: L, P, or phone (a narrow portrait screen has its own table). */
/** The layout key for plain options with port and phone flags (the places get these in their options). */
export const oriOfOpts = (o) => (o.phone ? (o.port ? 'phone' : 'side') : o.port ? 'P' : 'L');
export const oriOf = (S) => shapeKey(S.W, S.H);
