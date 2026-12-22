import { WOOD, mix } from './palette.js';

const walnut = WOOD.walnut;
const paper = WOOD.paper;
const birch = WOOD.birch;
const oak = WOOD.oak;
const sage = WOOD.sage;
const clay = WOOD.clay;
const sky = WOOD.sky;
const ochre = WOOD.ochre;

const shadow = `<ellipse cx="50" cy="90" rx="26" ry="6" fill="${walnut}" opacity="0.16"/>`;

function face(cx, cy, scale = 1) {
  const e = 3.2 * scale;
  return `
    <ellipse cx="${cx - 7 * scale}" cy="${cy}" rx="${e * 0.7}" ry="${e}" fill="${walnut}"/>
    <ellipse cx="${cx + 7 * scale}" cy="${cy}" rx="${e * 0.7}" ry="${e}" fill="${walnut}"/>
    <circle cx="${cx - 6 * scale}" cy="${cy - 1.1 * scale}" r="${1.1 * scale}" fill="${paper}"/>
    <circle cx="${cx + 8 * scale}" cy="${cy - 1.1 * scale}" r="${1.1 * scale}" fill="${paper}"/>
    <path d="M${cx - 6 * scale} ${cy + 8 * scale} Q${cx} ${cy + 13 * scale} ${cx + 6 * scale} ${cy + 8 * scale}" fill="none" stroke="${walnut}" stroke-width="${1.6 * scale}" stroke-linecap="round"/>
    <ellipse cx="${cx - 12 * scale}" cy="${cy + 5 * scale}" rx="${3.4 * scale}" ry="${2 * scale}" fill="${clay}" opacity="0.45"/>
    <ellipse cx="${cx + 12 * scale}" cy="${cy + 5 * scale}" rx="${3.4 * scale}" ry="${2 * scale}" fill="${clay}" opacity="0.45"/>`;
}

function wrap(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${shadow}${body}</svg>`;
}

const CHARMS = {
  unicorn: wrap(`
    <ellipse cx="58" cy="58" rx="24" ry="20" fill="${oak}"/>
    <ellipse cx="58" cy="64" rx="14" ry="10" fill="${birch}"/>
    <path d="M34 48 C28 28 40 22 46 36 C42 24 52 18 54 38" fill="${sage}"/>
    <ellipse cx="34" cy="46" rx="16" ry="14" fill="${oak}"/>
    <ellipse cx="30" cy="50" rx="8" ry="6" fill="${birch}"/>
    <path d="M22 40 L30 18 L36 40 Z" fill="${ochre}"/>
    <path d="M24 38 L30 22 L34 38 Z" fill="${paper}" opacity="0.55"/>
    <ellipse cx="16" cy="48" rx="7" ry="5" fill="${oak}"/>
    ${face(30, 46, 0.72)}
    <path d="M78 52 C90 46 92 66 78 68" fill="${sage}"/>
  `),
  star: wrap(`
    <path d="M50 16 L58 38 L82 40 L64 56 L70 80 L50 66 L30 80 L36 56 L18 40 L42 38 Z" fill="${ochre}"/>
    <path d="M50 24 L56 40 L74 42 L60 54 L64 72 L50 62 L36 72 L40 54 L26 42 L44 40 Z" fill="${mix(ochre, paper, 0.35)}"/>
    <ellipse cx="44" cy="40" rx="8" ry="5" fill="${paper}" opacity="0.45" transform="rotate(-20 44 40)"/>
  `),
  heart: wrap(`
    <path d="M50 82 C50 82 16 58 16 38 C16 24 28 18 38 26 C44 30 48 38 50 44 C52 38 56 30 62 26 C72 18 84 24 84 38 C84 58 50 82 50 82 Z" fill="${clay}"/>
    <path d="M50 74 C50 74 26 56 26 42 C26 32 34 28 42 34 C46 38 48 44 50 48 C52 44 54 38 58 34 C66 28 74 32 74 42 C74 56 50 74 50 74 Z" fill="${mix(clay, paper, 0.28)}"/>
    <ellipse cx="36" cy="36" rx="8" ry="5" fill="${paper}" opacity="0.5" transform="rotate(-24 36 36)"/>
  `),
  cupcake: wrap(`
    <path d="M28 58 H72 L66 86 H34 Z" fill="${birch}"/>
    <path d="M32 64 H68 M34 72 H66 M36 80 H64" stroke="${oak}" stroke-width="2" opacity="0.45"/>
    <path d="M24 58 Q32 34 50 40 Q68 28 78 58 Z" fill="${clay}"/>
    <ellipse cx="50" cy="56" rx="28" ry="8" fill="${mix(clay, walnut, 0.25)}"/>
    <circle cx="38" cy="46" r="8" fill="${sage}"/>
    <circle cx="58" cy="42" r="9" fill="${ochre}"/>
    <circle cx="48" cy="34" r="6" fill="${paper}" opacity="0.8"/>
    <ellipse cx="42" cy="40" rx="6" ry="3" fill="${paper}" opacity="0.4"/>
  `),
  rainbow: wrap(`
    <path d="M18 70 A32 32 0 0 1 82 70" fill="none" stroke="${clay}" stroke-width="8" stroke-linecap="round"/>
    <path d="M26 70 A24 24 0 0 1 74 70" fill="none" stroke="${ochre}" stroke-width="7" stroke-linecap="round"/>
    <path d="M34 70 A16 16 0 0 1 66 70" fill="none" stroke="${sage}" stroke-width="6" stroke-linecap="round"/>
    <path d="M42 70 A8 8 0 0 1 58 70" fill="none" stroke="${sky}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="18" cy="74" rx="8" ry="6" fill="${birch}"/>
    <ellipse cx="82" cy="74" rx="8" ry="6" fill="${birch}"/>
  `),
  flower: wrap(`
    <circle cx="50" cy="46" r="14" fill="${sage}"/>
    <circle cx="50" cy="22" r="12" fill="${clay}"/>
    <circle cx="72" cy="38" r="12" fill="${ochre}"/>
    <circle cx="64" cy="64" r="12" fill="${sky}"/>
    <circle cx="36" cy="64" r="12" fill="${clay}"/>
    <circle cx="28" cy="38" r="12" fill="${ochre}"/>
    <circle cx="50" cy="46" r="10" fill="${oak}"/>
    <circle cx="46" cy="42" r="3" fill="${paper}" opacity="0.55"/>
  `),
  butterfly: wrap(`
    <ellipse cx="32" cy="40" rx="18" ry="14" fill="${sage}" transform="rotate(-18 32 40)"/>
    <ellipse cx="68" cy="40" rx="18" ry="14" fill="${sage}" transform="rotate(18 68 40)"/>
    <ellipse cx="30" cy="62" rx="14" ry="12" fill="${clay}" transform="rotate(12 30 62)"/>
    <ellipse cx="70" cy="62" rx="14" ry="12" fill="${clay}" transform="rotate(-12 70 62)"/>
    <ellipse cx="32" cy="38" rx="7" ry="4" fill="${paper}" opacity="0.45"/>
    <ellipse cx="68" cy="38" rx="7" ry="4" fill="${paper}" opacity="0.45"/>
    <rect x="46" y="28" width="8" height="44" rx="4" fill="${walnut}"/>
    <circle cx="50" cy="26" r="6" fill="${oak}"/>
    ${face(50, 26, 0.42)}
  `),
  moon: wrap(`
    <path d="M62 16 A34 34 0 1 0 62 84 A26 26 0 1 1 62 16 Z" fill="${ochre}"/>
    <path d="M58 24 A24 24 0 1 0 58 74 A18 18 0 1 1 58 24 Z" fill="${mix(ochre, paper, 0.35)}"/>
    <ellipse cx="40" cy="36" rx="6" ry="3.5" fill="${paper}" opacity="0.45"/>
    ${face(46, 48, 0.7)}
  `),
  fish: wrap(`
    <path d="M70 50 L92 34 Q86 50 92 66 Z" fill="${sky}"/>
    <ellipse cx="46" cy="52" rx="30" ry="20" fill="${sky}"/>
    <ellipse cx="44" cy="58" rx="18" ry="10" fill="${mix(sky, paper, 0.45)}"/>
    <path d="M30 34 Q44 22 52 34" fill="${clay}"/>
    <ellipse cx="24" cy="52" rx="6" ry="4" fill="${birch}"/>
    ${face(36, 48, 0.62)}
  `),
  lollipop: wrap(`
    <rect x="46" y="58" width="8" height="30" rx="4" fill="${birch}"/>
    <rect x="46" y="58" width="3" height="30" rx="2" fill="${paper}" opacity="0.45"/>
    <circle cx="50" cy="40" r="26" fill="${clay}"/>
    <path d="M30 40 A20 20 0 0 1 70 40" fill="none" stroke="${ochre}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="50" cy="40" r="10" fill="${mix(clay, paper, 0.4)}"/>
    <ellipse cx="40" cy="30" rx="7" ry="4" fill="${paper}" opacity="0.5" transform="rotate(-30 40 30)"/>
  `),
  owl: wrap(`
    <path d="M28 36 L32 16 L46 32 Z" fill="${oak}"/>
    <path d="M72 36 L68 16 L54 32 Z" fill="${oak}"/>
    <ellipse cx="50" cy="56" rx="28" ry="30" fill="${oak}"/>
    <ellipse cx="50" cy="66" rx="16" ry="16" fill="${birch}"/>
    <circle cx="38" cy="48" r="10" fill="${paper}"/>
    <circle cx="62" cy="48" r="10" fill="${paper}"/>
    <circle cx="39" cy="49" r="4.5" fill="${walnut}"/>
    <circle cx="63" cy="49" r="4.5" fill="${walnut}"/>
    <circle cx="40.5" cy="47.5" r="1.6" fill="${paper}"/>
    <circle cx="64.5" cy="47.5" r="1.6" fill="${paper}"/>
    <path d="M46 58 L54 58 L50 64 Z" fill="${ochre}"/>
    <ellipse cx="30" cy="62" rx="6" ry="10" fill="${mix(oak, walnut, 0.3)}" transform="rotate(16 30 62)"/>
    <ellipse cx="70" cy="62" rx="6" ry="10" fill="${mix(oak, walnut, 0.3)}" transform="rotate(-16 70 62)"/>
  `),
  penguin: wrap(`
    <ellipse cx="22" cy="58" rx="8" ry="16" fill="${walnut}" transform="rotate(18 22 58)"/>
    <ellipse cx="78" cy="58" rx="8" ry="16" fill="${walnut}" transform="rotate(-18 78 58)"/>
    <ellipse cx="50" cy="54" rx="26" ry="32" fill="${walnut}"/>
    <ellipse cx="50" cy="64" rx="16" ry="20" fill="${paper}"/>
    <ellipse cx="40" cy="40" rx="8" ry="9" fill="${paper}"/>
    <ellipse cx="60" cy="40" rx="8" ry="9" fill="${paper}"/>
    ${face(50, 42, 0.7)}
    <path d="M44 50 L56 50 L50 56 Z" fill="${ochre}"/>
    <ellipse cx="38" cy="86" rx="8" ry="4" fill="${ochre}"/>
    <ellipse cx="62" cy="86" rx="8" ry="4" fill="${ochre}"/>
  `),
};

const fallback = wrap(`
  <circle cx="50" cy="48" r="28" fill="${oak}"/>
  <circle cx="50" cy="48" r="28" fill="none" stroke="${walnut}" stroke-width="3" opacity="0.35"/>
  <ellipse cx="40" cy="38" rx="8" ry="5" fill="${paper}" opacity="0.45"/>
  ${face(50, 48, 0.8)}
`);

export function charmSvg(id) {
  return CHARMS[id] || fallback;
}

export const CHARM_IDS = Object.freeze(Object.keys(CHARMS));
