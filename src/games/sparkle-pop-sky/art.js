const ink = '#5E4632';
const paper = '#F5EFE4';
const birch = '#E6D5B8';
const oak = '#C9A77C';
const sage = '#9DB08F';
const clay = '#C98A6A';
const sky = '#93AAB7';
const ochre = '#D4A857';

export const STAR = `
<svg viewBox="0 0 24 24" aria-hidden="true">
  <path fill="${ochre}" stroke="${paper}" stroke-width="1.2" stroke-linejoin="round" d="M12 2.4 14.6 8.4 21.2 9 16.2 13.4 17.7 20 12 16.6 6.3 20 7.8 13.4 2.8 9 9.4 8.4Z"/>
</svg>`;

export const BIG_STAR = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path fill="${ochre}" stroke="${paper}" stroke-width="3" stroke-linejoin="round" d="M32 6 L38.2 22.2 L56 24.2 L42.6 35.6 L46.8 52.8 L32 43.6 L17.2 52.8 L21.4 35.6 L8 24.2 L25.8 22.2 Z"/>
</svg>`;

export const MAP = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <rect x="8" y="10" width="48" height="40" rx="8" fill="${birch}" stroke="${ink}" stroke-width="3"/>
  <path d="M16 42 L26 28 L36 36 L48 18" fill="none" stroke="${sage}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="26" cy="28" r="3.5" fill="${clay}"/>
  <circle cx="48" cy="18" r="3.5" fill="${ochre}"/>
</svg>`;

export const CLOSE = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M20 20 L44 44 M44 20 L20 44" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
</svg>`;

export const NEXT = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M14 32 H48 M36 18 L50 32 L36 46" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const AGAIN = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M46 22 A18 18 0 1 0 50 36" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
  <path d="M38 12 L48 22 L36 28" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const JAR = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <rect x="20" y="8" width="24" height="8" rx="3" fill="${oak}"/>
  <path d="M16 18 H48 V46 Q48 58 36 58 H28 Q16 58 16 46 Z" fill="${paper}" stroke="${ink}" stroke-width="3"/>
  <path d="M20 34 H44 V46 Q44 54 34 54 H30 Q20 54 20 46 Z" fill="${sage}" opacity="0.85"/>
  <rect x="22" y="22" width="5" height="18" rx="2" fill="${paper}" opacity="0.8"/>
</svg>`;

export const FREE = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="22" cy="36" r="12" fill="${clay}"/>
  <circle cx="40" cy="28" r="12" fill="${sage}"/>
  <circle cx="46" cy="44" r="10" fill="${ochre}"/>
  <ellipse cx="18" cy="32" rx="4" ry="2.4" fill="${paper}" opacity="0.7"/>
</svg>`;

const badge = (body) => `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="26" fill="${paper}" stroke="${birch}" stroke-width="3"/>
  ${body}
</svg>`;

export const WORLD_ICONS = {
  morning: badge(`
    <path d="M10 46 H54" stroke="${sage}" stroke-width="4" stroke-linecap="round"/>
    <path d="M14 46 Q32 18 50 46" fill="${sky}" opacity="0.35"/>
    <circle cx="44" cy="22" r="7" fill="${ochre}"/>
  `),
  sea: badge(`
    <path d="M12 30 Q20 24 28 30 T44 30 T60 30" fill="none" stroke="${sky}" stroke-width="4" stroke-linecap="round"/>
    <path d="M12 40 Q20 34 28 40 T44 40 T60 40" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
    <circle cx="22" cy="22" r="6" fill="${ochre}"/>
  `),
  candy: badge(`
    <rect x="30" y="34" width="4" height="16" rx="2" fill="${birch}"/>
    <circle cx="32" cy="26" r="12" fill="${clay}"/>
    <circle cx="28" cy="22" r="3" fill="${paper}" opacity="0.7"/>
  `),
  night: badge(`
    <path d="M34 14 A16 16 0 1 0 50 36 A12 12 0 1 1 34 14 Z" fill="${ochre}"/>
    <circle cx="20" cy="22" r="2" fill="${ink}" opacity="0.35"/>
    <circle cx="18" cy="32" r="1.5" fill="${ink}" opacity="0.35"/>
  `),
  snow: badge(`
    <path d="M32 14 V50 M18 22 L46 42 M18 42 L46 22" stroke="${sky}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="32" cy="32" r="4" fill="${paper}" stroke="${sky}" stroke-width="2"/>
  `),
};

export const HOME = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 28 V50 H48 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M28 50 V38 H36 V50" fill="${clay}"/>
</svg>`;
