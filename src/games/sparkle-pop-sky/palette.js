// Pop Sky's stains. Every color is a shelf color from docs/QUALITY.md,
// or a blend of two of them, so a bead still reads as pink or mint
// without leaving the wooden-toy palette.

export const WOOD = Object.freeze({
  paper: '#F5EFE4',
  birch: '#E6D5B8',
  oak: '#C9A77C',
  walnut: '#5E4632',
  sage: '#9DB08F',
  clay: '#C98A6A',
  sky: '#93AAB7',
  ochre: '#D4A857',
  skin: '#F2D0B1',
});

function hex(value) {
  const n = value.replace('#', '');
  return [0, 2, 4].map((i) => Number.parseInt(n.slice(i, i + 2), 16));
}

/** Blend two palette colors. `t` 0 is `a`, 1 is `b`. */
export function mix(a, b, t) {
  const pa = hex(a);
  const pb = hex(b);
  const u = Math.min(1, Math.max(0, t));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * u));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const edge = (mid) => mix(mid, WOOD.walnut, 0.42);

/** The six hunt colors, as wood stains. */
export const STAIN = Object.freeze({
  pink: { light: WOOD.paper, mid: WOOD.clay, deep: edge(WOOD.clay) },
  lilac: { light: WOOD.paper, mid: mix(WOOD.clay, WOOD.sky, 0.42), deep: edge(mix(WOOD.clay, WOOD.sky, 0.42)) },
  peach: { light: WOOD.paper, mid: mix(WOOD.birch, WOOD.clay, 0.55), deep: edge(WOOD.clay) },
  mint: { light: WOOD.paper, mid: WOOD.sage, deep: edge(WOOD.sage) },
  sky: { light: WOOD.paper, mid: WOOD.sky, deep: edge(WOOD.sky) },
  lemon: { light: WOOD.paper, mid: WOOD.ochre, deep: edge(WOOD.ochre) },
});

export const BUBBLE_COLORS = Object.freeze(
  Object.entries(STAIN).map(([id, stain]) => ({ id, ...stain })),
);

export const GOLD = Object.freeze({
  id: 'gold',
  light: WOOD.paper,
  mid: WOOD.ochre,
  deep: edge(WOOD.ochre),
});
