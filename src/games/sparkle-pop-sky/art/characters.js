// People, drawn in code as SVG in a storybook gouache manner (DESIGN.md 6.9, R14): big simple shapes, no black
// outlines, a shade crescent, a rim of light, a wobbled hand-cut edge and a little grain. Each figure is rasterised
// once per (figure, state, size) and cached. Faces are plain round children's faces: round eyes, no lashes, no lips.
import { CAST, SKIN } from '../../../cast.js';
import { shade } from './util.js';

const SK = SKIN;
const SK_SHADE = '#E2B592';
const dark = (c, a = 0.22) => shade(c, -a);
const px = (v) => Math.round(v * 10) / 10;
let uid = 0;

/** Each person: clothes, hair style and height (Audrey = 1). */
export const SPECS = {
  audrey: { h: 1, hair: 'ponytail', hairCol: CAST.audrey.hair, hairShade: '#C79C3E', hairLight: '#F6E39B', coat: '#E8A93B', coatLen: 'knee', trim: '#FFF1D6', button: '#8A5A1F', trousers: '#4A2E6B', boots: '#6B4630', mitt: '#C8454B', scarf: '#3E8F9A', scarf2: '#FFF1D6', ribbon: '#D45E98' },
  mia: { h: 1.15, hair: 'long', hairCol: CAST.mia.hair, hairShade: '#120E0D', hairLight: '#4A3F3C', coat: '#2E7F86', coatLen: 'knee', trim: '#E9D8B0', button: '#E9D8B0', trousers: '#2B2F5E', boots: '#C8454B', mitt: SK, scarf: '#F3E6C8', scarf2: '#F3E6C8' },
  luke: { h: 1.15, hair: 'swept', hairCol: CAST.luke.hair, hairShade: '#2E1F16', hairLight: '#6A4A38', coat: '#F28B3B', coatLen: 'hip', trim: '#27386B', button: '#27386B', trousers: '#3B4A7A', boots: '#2E2E3E', mitt: '#27386B', scarf: null },
  hugh: { h: 1, hair: 'short', hairCol: CAST.hugh.hair, hairShade: '#703818', hairLight: '#C57842', coat: '#F2C94C', coatLen: 'hip', trim: '#D4A82E', button: '#2E4B7A', trousers: '#2E4B7A', boots: '#4F8F5A', mitt: '#4F8F5A', scarf: null },
  olivia: { h: 1, hair: 'bun', hairCol: CAST.olivia.hair, hairShade: '#CFAE63', hairLight: '#FFE9B0', coat: '#9ED8C2', coatLen: 'suit', trim: '#FFFFFF', button: '#FFFFFF', trousers: '#9ED8C2', boots: '#5B4A63', mitt: '#FFFFFF', scarf: null, hat: 'earmuffs' },
  bella: { h: 0.95, hair: 'plait', hairCol: CAST.bella.hair, hairShade: '#4C2A18', hairLight: '#9A6340', coat: '#7A4A8C', coatLen: 'hip', trim: '#D0454B', button: '#D0454B', trousers: '#2F3A6A', boots: '#3B2E2A', mitt: '#D0454B', scarf: null, hat: 'bobble' },
  tristan: { h: 1.15, hair: 'short', hairCol: CAST.tristan.hair, hairShade: '#9C7A44', hairLight: '#E0BE86', coat: '#D4A23A', coatLen: 'hip', trim: '#A87A1E', button: '#8A5A1F', trousers: '#3A4A5A', boots: '#2E2E3E', mitt: '#B8863A', scarf: null, hat: 'helmet' },
  mommy: { h: 1.9, hair: 'long', hairCol: CAST.mommy.hair, hairShade: '#7F5C3B', hairLight: '#C9A07A', coat: '#4C7A5A', coatLen: 'long', trim: '#F3E6C8', button: '#2E4A38', trousers: '#2E4A38', boots: '#5B3F2E', mitt: '#F3E6C8', scarf: '#F3E6C8', scarf2: '#F3E6C8' },
  daddy: { h: 2.1, hair: 'short', hairCol: CAST.daddy.hair, hairShade: '#A8873A', hairLight: '#F0D88A', coat: '#6F7A8C', coatLen: 'long', trim: '#4F596B', button: '#3A4252', trousers: '#2C3140', boots: '#1E1E26', mitt: '#2C3140', scarf: null },
};

const hairBack = (s, st) => {
  const c = s.hairCol;
  switch (s.hair) {
    case 'long': return `<path d="M-58 -10 C-72 40 -68 100 -52 152 L52 152 C68 100 72 40 58 -10 Z" fill="${c}"/><path d="M-58 40 C-62 90 -54 130 -42 148" stroke="${dark(c)}" stroke-width="9" fill="none" opacity=".35"/>`;
    case 'ponytail': return `<path d="M26 -56 C78 -78 112 -26 94 54 C88 94 66 112 56 104 C72 66 66 14 28 -18 Z" fill="${c}"/><path d="M60 -30 C86 -4 90 50 72 92" stroke="${s.hairShade}" stroke-width="8" fill="none" opacity=".5" stroke-linecap="round"/><path d="M80 -20 C98 8 94 44 86 66" stroke="${s.hairLight}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`;
    case 'bun': return `<circle cx="0" cy="-60" r="26" fill="${c}"/><circle cx="-6" cy="-66" r="10" fill="${s.hairLight}" opacity=".7"/>`;
    case 'plait': return `<path d="M30 70 C60 90 64 130 50 170 C46 190 52 205 50 222" stroke="${c}" stroke-width="26" stroke-linecap="round" fill="none"/>${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${px(54 - k * 1.2)}" cy="${110 + k * 20}" rx="14" ry="9" fill="${dark(c, 0.18 + (k % 2) * 0.1)}" opacity=".55"/>`).join('')}<circle cx="50" cy="226" r="8" fill="#D0454B"/>`;
    default: return '';
  }
};
const hairFront = (s) => {
  const c = s.hairCol;
  const shine = `<path d="M-30 -36 C-14 -48 12 -48 30 -34" stroke="${s.hairLight}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>`;
  switch (s.hair) {
    case 'ponytail': return `<path d="M-56 4 C-60 -50 -34 -66 2 -66 C40 -66 60 -44 56 4 C50 -24 34 -34 14 -34 C0 -22 -20 -20 -34 -26 C-44 -20 -50 -10 -56 4 Z" fill="${c}"/><path d="M-56 4 C-62 -2 -60 14 -56 20 C-52 8 -52 -2 -56 4Z" fill="${c}"/>${shine}`;
    case 'long': return `<path d="M-58 12 C-64 -50 -34 -68 2 -68 C40 -68 62 -48 58 12 C52 -22 36 -36 12 -34 C0 -26 -26 -22 -40 -30 C-48 -22 -54 -8 -58 12 Z" fill="${c}"/>${shine}`;
    case 'bun': return `<path d="M-56 6 C-62 -46 -34 -60 2 -60 C38 -60 62 -44 56 6 C50 -22 34 -30 8 -30 C-14 -30 -40 -26 -56 6 Z" fill="${c}"/>${shine}`;
    case 'plait': return `<path d="M-58 10 C-64 -48 -34 -64 2 -64 C40 -64 62 -46 58 10 C52 -22 36 -32 10 -32 C-14 -32 -42 -26 -58 10 Z" fill="${c}"/>`;
    case 'swept': return `<path d="M-58 8 C-64 -46 -36 -64 4 -66 C44 -68 64 -42 58 6 C46 -30 22 -34 -6 -30 C-24 -26 -44 -22 -58 8 Z" fill="${c}"/><path d="M-50 -26 C-30 -40 4 -50 40 -40" stroke="${s.hairLight}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>`;
    default: return `<path d="M-57 8 C-62 -44 -34 -62 2 -62 C40 -62 62 -44 57 8 C48 -24 24 -34 0 -32 C-22 -30 -44 -22 -57 8 Z" fill="${c}"/><path d="M-40 -34 C-20 -48 14 -50 38 -36" stroke="${s.hairLight}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>`;
  }
};
const hat = (s) => {
  if (s.hat === 'earmuffs') return `<path d="M-52 -4 C-50 -62 50 -62 52 -4" stroke="#7B849A" stroke-width="7" fill="none"/><circle cx="-54" cy="6" r="19" fill="#9AA3B5"/><circle cx="54" cy="6" r="19" fill="#9AA3B5"/><circle cx="-57" cy="2" r="7" fill="#B8C0D0"/><circle cx="51" cy="2" r="7" fill="#B8C0D0"/>`;
  if (s.hat === 'bobble') return `<path d="M-60 -2 C-64 -66 -26 -88 4 -88 C40 -88 66 -62 60 -2 Z" fill="#D0454B"/><path d="M-62 -6 C-40 4 40 4 62 -6 L62 -20 C40 -10 -40 -10 -62 -20 Z" fill="#E8656A"/><circle cx="4" cy="-92" r="15" fill="#F4F0E6"/><circle cx="-1" cy="-96" r="5" fill="#fff" opacity=".7"/>`;
  // a cycling helmet worn pushed back: the forehead, brows and eyes are all showing
  if (s.hat === 'helmet') return `<path d="M-62 -30 C-68 -74 -32 -92 6 -90 C46 -90 70 -64 62 -30 C40 -42 -36 -42 -62 -30 Z" fill="#2F9A9A"/><path d="M-36 -68 C-18 -80 20 -80 40 -66" stroke="#8FE0DC" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/><path d="M-62 -30 C-36 -42 40 -42 62 -30" stroke="#1F7A7A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-58 -26 C-62 -6 -58 18 -50 34 M58 -26 C62 -6 58 18 50 34" stroke="#1F7A7A" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-12 -86 L-12 -56 M14 -88 L14 -56" stroke="#1F7A7A" stroke-width="5" opacity=".55"/>`;
  return '';
};

const faceFor = (s, st) => {
  const hc = dark(s.hairCol, 0.3);
  let eyeDx = 0; let eyeDy = 0;
  if (st === 'thinking') { eyeDx = -4; eyeDy = -5; }
  if (st === 'wonder') eyeDy = -6;
  const eye = (x) => `<ellipse cx="${x + eyeDx}" cy="${6 + eyeDy}" rx="6.8" ry="9.2" fill="#2B1E2E"/><circle cx="${x + eyeDx + 2.4}" cy="${1.5 + eyeDy}" r="2.6" fill="#fff"/>`;
  const glad = st === 'glad';
  const brow = (x, k) => `<path d="M${x - 9} ${-13 - (glad || st === 'wonder' ? 6 : 0) + k} Q${x} ${-19 - (glad || st === 'wonder' ? 6 : 0) + k} ${x + 9} ${-13 - (glad || st === 'wonder' ? 6 : 0) + k * 0}" stroke="${hc}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  let mouth = `<path d="M-14 28 Q0 38 14 28" stroke="#B5645F" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  if (glad) mouth = `<path d="M-18 25 Q0 52 18 25 Z" fill="#8E3B45"/><path d="M-9 36 Q0 44 9 36 Q0 33 -9 36Z" fill="#E88A8A"/>`;
  if (st === 'wonder') mouth = '<ellipse cx="0" cy="33" rx="7" ry="9" fill="#8E3B45"/>';
  if (st === 'thinking') mouth = '<ellipse cx="-7" cy="33" rx="5" ry="5.5" fill="#8E3B45"/>';
  if (st === 'carry') mouth = `<path d="M-12 30 Q0 36 12 30" stroke="#B5645F" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="12" cy="32" rx="5.5" ry="3.6" fill="#E88A8A"/>`;
  return `<ellipse cx="0" cy="2" rx="55" ry="50" fill="${SK}"/>
  <path d="M-52 18 C-46 46 -20 56 6 54 C-24 40 -40 26 -44 6 Z" fill="${SK_SHADE}" opacity=".7"/>
  <circle cx="-30" cy="22" r="10" fill="#EE9C8A" opacity=".42"/><circle cx="30" cy="22" r="10" fill="#EE9C8A" opacity=".42"/>
  ${eye(-20)}${eye(20)}${brow(-20, 0)}${brow(20, 0)}
  <path d="M-3 18 Q0 22 4 18" stroke="#D9A58A" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>
  ${mouth}`;
};

/** Arm: a sleeve from the shoulder to a hand (through an elbow if `ctrl` is given), ending in a mitten with a thumb and a cuff. */
const arm = (s, sx, sy, hx, hy, w = 27, ctrl = null) => {
  const mx = ctrl ? ctrl[0] : (sx + hx) / 2 + (hy - sy) * 0.08;
  const my = ctrl ? ctrl[1] : (sy + hy) / 2 - (hx - sx) * 0.05;
  const mitt = s.mitt === SK ? SK : s.mitt;
  const d = `M${sx} ${sy} Q${px(mx)} ${px(my)} ${hx} ${hy}`;
  // the hand points the way the forearm runs; the thumb turns in toward the body
  const ang = Math.atan2(hy - my, hx - mx);
  const inward = hx > 0 ? -1 : 1;
  const r = w * 0.6;
  const deg = (ang * 180) / Math.PI - 90;
  const hand = `<g transform="translate(${hx} ${hy}) rotate(${px(deg)})">
    <rect x="${px(-r * 0.78)}" y="${px(-r * 0.55)}" width="${px(r * 1.56)}" height="${px(r * 0.5)}" rx="${px(r * 0.25)}" fill="${dark(s.coat, 0.12)}"/>
    <path d="M${px(-r * 0.72)} ${px(-r * 0.2)} Q${px(-r * 0.8)} ${px(r * 0.85)} 0 ${px(r * 1.05)} Q${px(r * 0.8)} ${px(r * 0.85)} ${px(r * 0.72)} ${px(-r * 0.2)} Z" fill="${mitt}"/>
    <ellipse cx="${px(inward * r * 0.78)}" cy="${px(r * 0.28)}" rx="${px(r * 0.3)}" ry="${px(r * 0.5)}" transform="rotate(${inward * -26} ${px(inward * r * 0.78)} ${px(r * 0.28)})" fill="${mitt}"/>
    <path d="M${px(-r * 0.4)} ${px(r * 0.1)} Q0 ${px(r * 0.38)} ${px(r * 0.4)} ${px(r * 0.1)}" stroke="${dark(mitt === SK ? SK_SHADE : mitt, 0.25)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>
  </g>`;
  return `<path d="${d}" stroke="${s.coat}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
  <path d="${d}" stroke="${dark(s.coat, 0.18)}" stroke-width="${w * 0.35}" stroke-linecap="round" fill="none" opacity=".5" transform="translate(-4 5)"/>${hand}`;
};

const POSES = {
  idle: { l: [-58, 226], r: [58, 226] },
  glad: { l: [-86, 118], r: [86, 118] },
  thinking: { l: [-56, 232], r: [20, 124] },
  wonder: { l: [-66, 112], r: [66, 112] },
  carry: { l: [-60, 226], r: [92, 188] },
  wave: { l: [-58, 226], r: [84, 70] },
  hold: { l: [-58, 226], r: [74, 160] },
  holdUp: { l: [-58, 226], r: [88, 142] },
  // the left hand rests on the wand low, the right hand is at the chin, elbow out
  think2: { l: [-62, 214], r: [16, 122], rc: [100, 198] },
};

/** One child as a group with its feet at (0, 0), facing the viewer, in local units (about 385 tall at h = 1). */
export function childGroup(id, state = 'idle', { props = true, pose = null, rim = '#FFC9D8' } = {}) {
  const s = SPECS[id];
  const P = pose || (id === 'audrey' && state === 'thinking' ? POSES.think2 : id === 'audrey' && state === 'idle' ? POSES.hold : id === 'mia' && (state === 'idle' || state === 'thinking') ? POSES.holdUp : POSES[state] || POSES.idle);
  const k = ++uid;
  const coatLen = { knee: 258, hip: 232, suit: 250, long: 262 }[s.coatLen];
  const bodyTop = 134;
  const bottom = coatLen;
  const w0 = s.coatLen === 'long' ? 54 : 48;
  const wb = s.coatLen === 'knee' ? 70 : s.coatLen === 'long' ? 66 : 56;
  const legsY = s.coatLen === 'suit' ? 270 : bottom;
  const legs = s.coatLen === 'suit' ? '' : `<rect x="-34" y="${legsY - 12}" width="28" height="${340 - legsY + 12}" rx="10" fill="${s.trousers}"/><rect x="6" y="${legsY - 12}" width="28" height="${340 - legsY + 12}" rx="10" fill="${s.trousers}"/>`;
  const suitLegs = s.coatLen === 'suit' ? `<rect x="-38" y="236" width="31" height="104" rx="12" fill="${s.coat}"/><rect x="7" y="236" width="31" height="104" rx="12" fill="${s.coat}"/>` : '';
  const boots = `<path d="M-42 336 h38 v26 q0 12 -14 12 h-24 q-12 0 -12 -12 q0 -16 12 -26Z" fill="${s.boots}"/><path d="M4 336 h38 q12 10 12 26 q0 12 -12 12 h-24 q-14 0 -14 -12Z" fill="${s.boots}"/><rect x="-42" y="366" width="38" height="8" rx="4" fill="${dark(s.boots, 0.35)}"/><rect x="4" y="366" width="38" height="8" rx="4" fill="${dark(s.boots, 0.35)}"/>`;
  const coat = `<path d="M${-w0} ${bodyTop} Q0 ${bodyTop - 14} ${w0} ${bodyTop} L${wb} ${bottom} Q0 ${bottom + 12} ${-wb} ${bottom} Z" fill="${s.coat}"/>
  <path d="M${-w0} ${bodyTop} L${-wb} ${bottom} Q${-wb + 22} ${bottom + 6} ${-wb + 44} ${bottom + 8} L${-w0 + 28} ${bodyTop + 6}Z" fill="${dark(s.coat, 0.2)}" opacity=".55"/>
  <path d="M0 ${bodyTop + 6} L0 ${bottom + 8}" stroke="${s.trim}" stroke-width="7" opacity=".9"/>
  <path d="M${-wb} ${bottom - 2} Q0 ${bottom + 12} ${wb} ${bottom - 2}" stroke="${s.trim}" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M${w0 - 2} ${bodyTop + 4} L${wb - 2} ${bottom - 4}" stroke="${rim}" stroke-width="6" stroke-linecap="round" opacity=".5"/>
  ${[0, 1, 2].map((q) => `<circle cx="${q % 2 ? 10 : -10}" cy="${bodyTop + 36 + q * 34}" r="7" fill="${s.button}"/>`).join('')}`;
  const scarf = s.scarf ? `<path d="M-40 ${bodyTop - 4} Q0 ${bodyTop + 22} 40 ${bodyTop - 4} L36 ${bodyTop + 16} Q0 ${bodyTop + 38} -36 ${bodyTop + 16} Z" fill="${s.scarf}"/><path d="M-30 ${bodyTop + 6} l6 24 M-8 ${bodyTop + 14} l4 24 M14 ${bodyTop + 12} l-2 24" stroke="${s.scarf2}" stroke-width="6" opacity=".8"/>` : `<path d="M-30 ${bodyTop - 6} Q0 ${bodyTop + 10} 30 ${bodyTop - 6} L26 ${bodyTop + 8} Q0 ${bodyTop + 22} -26 ${bodyTop + 8}Z" fill="${s.trim}" opacity=".9"/>`;
  const sh = { x: 38, y: bodyTop + 8 };
  const armL = arm(s, -sh.x, sh.y, P.l[0], P.l[1]);
  const armR = arm(s, sh.x, sh.y, P.r[0], P.r[1], 27, P.rc || null);
  let prop = '';
  if (props && id === 'audrey') {
    const onLeft = state === 'thinking';
    const [hx, hy] = onLeft ? P.l : P.r;
    const dx = onLeft ? -34 : state === 'carry' ? 40 : 30;
    prop = `<path d="M${hx} ${hy} L${hx + dx} ${hy - 150}" stroke="#C98A4B" stroke-width="7" stroke-linecap="round"/><ellipse cx="${hx + dx + 3}" cy="${hy - 166}" rx="20" ry="25" fill="none" stroke="#C98A4B" stroke-width="6"/><ellipse cx="${hx + dx + 3}" cy="${hy - 166}" rx="16" ry="21" fill="rgba(205,184,255,0.18)"/>`;
  }
  if (props && id === 'mia') {
    // a real paper lantern on a cord, held up so that it lights her cheek
    const [hx, hy] = P.r;
    const ly = hy + 62;
    prop = `<defs><radialGradient id="mg${k}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC857" stop-opacity=".7"/><stop offset="1" stop-color="#FFC857" stop-opacity="0"/></radialGradient><radialGradient id="ml${k}" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#FFF6D0"/><stop offset=".6" stop-color="#FFC768"/><stop offset="1" stop-color="#E88A3B"/></radialGradient></defs>
    <circle cx="${hx}" cy="${ly}" r="104" fill="url(#mg${k})"/>
    <path d="M${hx} ${hy + 4} L${hx} ${ly - 36}" stroke="#E8C97A" stroke-width="3.5"/>
    <rect x="${hx - 12}" y="${ly - 42}" width="24" height="9" rx="3" fill="#C9A24A"/>
    <ellipse cx="${hx}" cy="${ly}" rx="28" ry="35" fill="url(#ml${k})"/>
    <path d="M${hx} ${ly - 35} Q${hx - 17} ${ly} ${hx} ${ly + 35} M${hx} ${ly - 35} Q${hx + 17} ${ly} ${hx} ${ly + 35} M${hx - 24} ${ly - 14} Q${hx} ${ly - 20} ${hx + 24} ${ly - 14}" stroke="#B8651E" stroke-width="2.2" fill="none" opacity=".5"/>
    <rect x="${hx - 12}" y="${ly + 33}" width="24" height="9" rx="3" fill="#C9A24A"/><path d="M${hx - 5} ${ly + 42} l-3 18 M${hx} ${ly + 42} v20 M${hx + 5} ${ly + 42} l3 18" stroke="#E8B04A" stroke-width="2.4"/>
    <circle cx="${hx}" cy="${hy}" r="1" fill="none"/>`;
  }
  const ribbon = s.ribbon ? `<g transform="translate(30 -48) rotate(24)"><ellipse cx="-13" cy="0" rx="14" ry="8" fill="${s.ribbon}"/><ellipse cx="13" cy="0" rx="14" ry="8" fill="${s.ribbon}"/><circle cx="0" cy="0" r="6" fill="${dark(s.ribbon, 0.2)}"/></g>` : '';
  const headAt = `translate(0 ${bodyTop - 68}) scale(1.1)`;
  const backHair = s.hair === 'long' || s.hair === 'ponytail' || s.hair === 'plait' ? `<g transform="${headAt}">${hairBack(s, state)}</g>` : '';
  const rimFace = `<path d="M46 -22 C58 -2 54 30 38 44" stroke="${rim}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`;
  const head = `<g transform="${headAt}">${s.hair === 'bun' ? hairBack(s, state) : ''}<g>${faceFor(s, state)}${rimFace}</g>${hairFront(s)}${hat(s)}${ribbon}</g>`;
  const neck = `<rect x="-14" y="${bodyTop - 24}" width="28" height="28" fill="${SK_SHADE}"/>`;
  const body = `${backHair}${legs}${suitLegs}${boots}${neck}${coat}${scarf}${prop}${armL}${armR}${head}`;
  return { svg: body, h: 385 * s.h, scale: s.h, key: k };
}

const NS = 'http://www.w3.org/2000/svg';
const rimOf = (rim) => `<linearGradient id="rim" gradientUnits="objectBoundingBox" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rim}" stop-opacity=".75"/><stop offset=".45" stop-color="${rim}" stop-opacity="0"/></linearGradient>`;

/** Wrap a group in a full SVG with the gouache edge filter, a shade and a rim of light. */
export function figureSVG(inner, { w = 300, top = -170, bottom = 392, left = -150, rim = '#FFC9D8', filter = true }) {
  const vb = `${left} ${top} ${w} ${bottom - top}`;
  const f = filter
    ? `<filter id="g" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3" result="gr"/><feColorMatrix in="gr" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .1 0" result="gr2"/><feComposite in="gr2" in2="d" operator="in" result="gr3"/><feMerge><feMergeNode in="d"/><feMergeNode in="gr3"/></feMerge></filter>`
    : '';
  return `<svg xmlns="${NS}" viewBox="${vb}" width="${w}" height="${bottom - top}">${f ? `<defs>${f}${rimOf(rim)}</defs>` : ''}<g ${filter ? 'filter="url(#g)"' : ''}>${inner}</g></svg>`;
}

const cache = new Map();
const pending = new Map();

/** Rasterise an SVG string at `scale` canvas pixels per figure unit. */
export function rasterise(svg, wUnits, hUnits, scale) {
  const w = Math.max(2, Math.round(wUnits * scale));
  const h = Math.max(2, Math.round(hUnits * scale));
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(c);
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/**
 * A sprite of one figure: { canvas, w, h, feetX, feetY } in css px, or null while it is being made
 * (it is requested, and shows on a later frame). `k` is css px per figure unit; feet are at (0, 0) in figure units.
 */
export function sprite(key, build, k, dpr = 1) {
  const kq = Math.round(k * 200) / 200;
  const full = `${key}|${kq}|${dpr}`;
  const hit = cache.get(full);
  if (hit) return hit;
  if (!pending.has(full)) {
    const b = build();
    const wU = b.box.right - b.box.left;
    const hU = b.box.bottom - b.box.top;
    const svg = figureSVG(b.inner, { ...b.box, w: wU, rim: b.rim });
    pending.set(full, rasterise(svg, wU, hU, kq * dpr).then((canvas) => {
      pending.delete(full);
      if (!canvas) return null;
      const out = { canvas, w: wU * kq, h: hU * kq, feetX: -b.box.left * kq, feetY: -b.box.top * kq };
      cache.set(full, out);
      onReady?.();
      return out;
    }));
  }
  return null;
}
let onReady = null;
export const onSpriteReady = (fn) => { onReady = fn; };
export const whenReady = async () => { while (pending.size) await Promise.all([...pending.values()]); };

/** Height of a standing figure from boot sole to top of head, in figure units. */
export const FIGURE_UNITS = 380;

/** One child as a sprite. `heightPx` is the height of the figure itself (feet to top of head). */
export function childSprite(id, state, heightPx, dpr, rim = '#FFC9D8') {
  return sprite(`${id}|${state}|${rim}`, () => {
    const g = childGroup(id, state, { rim });
    return { inner: `<g transform="translate(0 -374)">${g.svg}</g>`, box: { left: -150, right: 150, top: -374 - 70, bottom: 16 }, rim };
  }, heightPx / FIGURE_UNITS, dpr);
}

export function drawSprite(ctx, sp, x, y, { flip = false, scale = 1, alpha = 1, rot = 0 } = {}) {
  if (!sp) return false;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha *= alpha;
  ctx.drawImage(sp.canvas, -sp.feetX * scale, -sp.feetY * scale, sp.w * scale, sp.h * scale);
  ctx.restore();
  return true;
}

// ---- Nell, the barn owl ----
/** Nell perched: feet at (0, 0), about 250 units tall. States: idle, blink, glad, thinking, pointing, sleepy. */
export function nellGroup(state = 'idle') {
  const body = '#C98A4B';
  const wing = '#A86E3A';
  const cream = '#F6EBD3';
  const rimc = '#CDB48A';
  const speck = Array.from({ length: 22 }, (_, i) => `<path d="M${-34 + (i % 6) * 13 + (Math.floor(i / 6) % 2) * 6} ${-122 + Math.floor(i / 6) * 26} q5 7 10 0" stroke="#B5763A" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');
  const sleepy = state === 'sleepy';
  const closed = state === 'blink' || sleepy;
  const glad = state === 'glad';
  const eye = (x) => {
    if (glad) return `<path d="M${x - 17} -204 Q${x} -226 ${x + 17} -204" stroke="#2B1E2E" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (closed) return `<path d="M${x - 16} ${sleepy ? -208 : -206} Q${x} ${sleepy ? -196 : -196} ${x + 16} ${sleepy ? -208 : -206}" stroke="#2B1E2E" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return `<circle cx="${x}" cy="-206" r="26" fill="#E8A93B"/><circle cx="${x}" cy="-206" r="17" fill="#2B1E2E"/><circle cx="${x + 5}" cy="-212" r="5.5" fill="#fff"/><circle cx="${x - 5}" cy="-200" r="2.4" fill="#fff" opacity=".7"/>`;
  };
  const tilt = state === 'thinking' ? 'rotate(-16 0 -170)' : '';
  const pointWing = state === 'pointing'
    ? `<path d="M40 -150 C90 -170 150 -190 196 -214 C190 -198 150 -160 90 -112 Z" fill="${wing}"/><path d="M60 -140 C100 -158 140 -176 180 -200" stroke="#8A5628" stroke-width="5" fill="none" opacity=".5"/>`
    : `<path d="M40 -168 C84 -150 92 -90 66 -30 C50 -60 36 -110 40 -168Z" fill="${wing}"/>`;
  const wingL = glad
    ? '<path d="M-40 -168 C-100 -188 -130 -214 -140 -250 C-110 -230 -60 -200 -30 -120 Z" fill="#A86E3A"/>'
    : `<path d="M-40 -168 C-84 -150 -92 -90 -66 -30 C-50 -60 -36 -110 -40 -168Z" fill="${wing}"/>`;
  return `<path d="M-30 -30 L-44 18 L-10 0 L0 22 L10 0 L44 18 L30 -30Z" fill="#8A5628"/>
  <ellipse cx="0" cy="-104" rx="62" ry="100" fill="${body}"/>
  <path d="M-52 -50 C-30 -20 30 -20 52 -50 C46 -110 -46 -110 -52 -50Z" fill="${cream}" opacity=".92"/>${speck}
  ${wingL}${pointWing}
  <g stroke="#D8B079" stroke-width="9" stroke-linecap="round"><path d="M-30 -6 v14 M-38 -6 v14 M-22 -6 v14 M30 -6 v14 M22 -6 v14 M38 -6 v14"/></g>
  <g transform="${tilt}">
    <path d="M-52 -246 L-34 -222 L-62 -222Z M52 -246 L34 -222 L62 -222Z" fill="${body}"/>
    <ellipse cx="0" cy="-206" rx="74" ry="58" fill="${body}"/>
    <path d="M0 -226 C-16 -262 -86 -250 -72 -196 C-70 -158 -22 -150 0 -178 C22 -150 70 -158 72 -196 C86 -250 16 -262 0 -226Z" fill="${cream}" stroke="${rimc}" stroke-width="3.5"/>
    ${eye(-30)}${eye(30)}
    <g stroke="#C9A24A" stroke-width="4.5" fill="none"><circle cx="-30" cy="-206" r="31"/><circle cx="30" cy="-206" r="31"/><path d="M-0.5 -208 q0.5 -6 1 0"/><path d="M-61 -208 L-72 -214 M61 -208 L72 -214"/></g>
    <path d="M-9 -188 L0 -166 L9 -188Z" fill="#D8B079" stroke="#B88F52" stroke-width="2"/>
  </g>`;
}
export function nellSprite(state, heightPx, dpr, rim = '#FFC9D8') {
  return sprite(`nell|${state}|${rim}`, () => ({ inner: `<g transform="translate(0 0)">${nellGroup(state)}</g>`, box: { left: -150, right: 230, top: -290, bottom: 26 }, rim }), heightPx / 270, dpr);
}

// ---- composites: the boat, the sledge, the bike, the far parents ----
const boatGroup = () => {
  const luke = childGroup('luke', 'idle', { props: false, pose: { l: [-96, 188], r: [96, 188] } });
  const hugh = childGroup('hugh', 'idle', { props: false, pose: { l: [-58, 226], r: [92, 140] } });
  return `<g transform="translate(-100 -46) scale(.95) translate(0 -374)">${luke.svg}</g>
  <g transform="translate(130 -30) scale(.82) translate(0 -374)">${hugh.svg}</g>
  <path d="M-250 -44 L-130 -4" stroke="#7A5A3A" stroke-width="9" stroke-linecap="round"/><path d="M40 -88 L-70 -22" stroke="#7A5A3A" stroke-width="8" stroke-linecap="round"/>
  <path d="M-250 -8 C-230 52 -120 72 0 72 C120 72 230 52 262 -20 C200 -34 -190 -34 -250 -8Z" fill="#9A5A33"/>
  <path d="M-250 -8 C-190 -34 200 -34 262 -20 L254 0 C190 -14 -190 -16 -246 12Z" fill="#C98A4B"/>
  <path d="M-220 20 C-100 44 100 44 230 12" stroke="#E8B04A" stroke-width="6" fill="none"/>
  <rect x="-40" y="-76" width="14" height="20" rx="3" fill="#3B2F66" stroke="#C9A24A" stroke-width="3"/>`;
};
/** A figure sprite for the whole boat: Luke at the oars, Hugh at the bow, drawn together. */
export function boatSprite(heightPx, dpr, rim = '#9FD8E8') {
  return sprite(`boat|${rim}`, () => ({ inner: `<g transform="translate(0 -20)">${boatGroup()}</g>`, box: { left: -300, right: 300, top: -430, bottom: 100 }, rim }), heightPx / 380, dpr);
}
const sledgeGroup = () => {
  const o = childGroup('olivia', 'idle', { props: false, pose: { l: [-30, 188], r: [70, 196] } });
  const b = childGroup('bella', 'idle', { props: false, pose: { l: [-30, 186], r: [66, 190] } });
  return `<g transform="translate(-92 0) rotate(-9) scale(.97) translate(0 -374)">${o.svg}</g>
  <g transform="translate(86 0) rotate(-9) scale(.92) translate(0 -374)">${b.svg}</g>
  <path d="M-150 -78 C-40 -64 20 -70 160 -74" stroke="#C9A24A" stroke-width="5" fill="none"/>`;
};
export function sledgeSprite(heightPx, dpr, rim = '#DCEBFF') {
  return sprite(`sledge|${rim}`, () => ({ inner: sledgeGroup(), box: { left: -300, right: 300, top: -420, bottom: 20 }, rim }), heightPx / 380, dpr);
}
const parentsGroup = () => {
  const m = childGroup('mommy', 'idle', { props: false, pose: { l: [-30, 200], r: [40, 200] } });
  const d = childGroup('daddy', 'idle', { props: false, pose: { l: [-40, 200], r: [30, 200] } });
  // grown-ups: well taller than a child (Mommy 1.3, Daddy 1.45 times)
  return `<g transform="translate(-92 0) scale(1.3) translate(0 -374)">${m.svg}</g><g transform="translate(96 0) scale(1.45) translate(0 -374)">${d.svg}</g>`;
};
export function parentsSprite(heightPx, dpr, rim = '#F6B1CC') {
  return sprite(`parents|${rim}`, () => ({ inner: parentsGroup(), box: { left: -280, right: 280, top: -600, bottom: 20 }, rim }), heightPx / 380, dpr);
}
const bikeGroup = () => {
  const wheel = (cx) => `<ellipse cx="${cx}" cy="0" rx="62" ry="9" fill="#05030F" opacity=".35"/>
    <circle cx="${cx}" cy="-60" r="56" fill="#222652"/><circle cx="${cx}" cy="-60" r="45" fill="#2C3366" opacity=".0"/>
    <circle cx="${cx}" cy="-60" r="49" fill="none" stroke="#8E9BD0" stroke-width="5"/>
    <path d="M${cx - 50} -76 A55 55 0 0 1 ${cx + 8} -113" stroke="#E8EEFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((q) => `<path d="M${cx} -60 L${cx + 46 * Math.cos(q * 0.7854)} ${-60 + 46 * Math.sin(q * 0.7854)}" stroke="#C3CCEE" stroke-width="1.8" opacity=".8"/>`).join('')}
    <circle cx="${cx}" cy="-60" r="9" fill="#E8C76A"/><circle cx="${cx}" cy="-60" r="3.5" fill="#7A5A2A"/>`;
  const frame = 'M0 -60 L70 -150 L160 -60 M70 -150 L116 -150 L160 -60 M60 -150 L46 -178 M116 -150 L124 -188 L148 -188 M70 -150 L0 -60';
  return `<g transform="translate(-215 0)">
    <defs><radialGradient id="bl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient></defs>
    ${wheel(0)}${wheel(160)}
    <path d="M-52 -92 A56 56 0 0 1 36 -112" stroke="#B0303C" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M110 -112 A56 56 0 0 1 206 -88" stroke="#B0303C" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="${frame}" stroke="#6C1621" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${frame}" stroke="#E0505A" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M72 -148 L114 -148 M4 -62 L66 -142" stroke="#FFB0B4" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <rect x="22" y="-192" width="52" height="15" rx="7" fill="#3A2A22"/><path d="M30 -190 H66" stroke="#7A5A48" stroke-width="3" opacity=".6"/>
    <path d="M118 -192 L156 -192" stroke="#1E1E2C" stroke-width="11" stroke-linecap="round"/>
    <circle cx="70" cy="-62" r="12" fill="#C9A24A"/><circle cx="70" cy="-62" r="5" fill="#7A5A2A"/>
    <circle cx="170" cy="-170" r="64" fill="url(#bl)"/><ellipse cx="160" cy="-172" rx="13" ry="10" fill="#FFF1B8"/><path d="M147 -172 h-6" stroke="#C9A24A" stroke-width="3"/>
  </g>`;
};
export function tristanSprite(state, heightPx, dpr, rim = '#E8EEFF') {
  return sprite(`tristan|${state}|${rim}`, () => {
    const t = childGroup('tristan', state, { pose: { l: [-120, 140], r: [58, 226] } });
    return { inner: `<g>${bikeGroup()}</g><g transform="translate(40 -374)">${t.svg}</g>`, box: { left: -380, right: 160, top: -420, bottom: 16 }, rim };
  }, heightPx / 380, dpr);
}

/** Wick, a small star with a face, on the canvas. */
export function drawWick(ctx, x, y, r, { t = 0, state = 'idle', alpha = 1, dim = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  if (state === 'spin') ctx.rotate(Math.sin(t * 6) * 0.5);
  ctx.globalAlpha *= 0.4 + 0.6 * dim;
  // glow and body
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.4);
  gl.addColorStop(0, 'rgba(255,224,138,0.55)');
  gl.addColorStop(1, 'rgba(255,224,138,0)');
  ctx.fillStyle = gl;
  ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createRadialGradient(0, -r * 0.1, 0, 0, 0, r);
  g.addColorStop(0, '#FFB8D0');
  g.addColorStop(0.35, '#FFE9A8');
  g.addColorStop(1, '#FFD36B');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#FFD36B';
  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.18;
  ctx.beginPath();
  for (let k = 0; k < 10; k += 1) {
    const rr = k % 2 ? r * 0.5 : r;
    const a = (k * Math.PI) / 5 - Math.PI / 2;
    (k ? ctx.lineTo : ctx.moveTo).call(ctx, Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3A2650';
  ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.06, r * 0.075, 0, Math.PI * 2); ctx.arc(r * 0.2, -r * 0.06, r * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3A2650';
  ctx.lineWidth = r * 0.05;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, r * 0.06, r * 0.16, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();
}
