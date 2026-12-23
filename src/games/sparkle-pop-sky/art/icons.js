// Icons as inline SVG strokes (36 x 36, 3.2 wide, round caps), cream on a bubble.
const I = {
  home: '<path d="M6 17 L18 6 L30 17"/><path d="M9 15 V30 H27 V15"/><path d="M15 30 V21 H21 V30"/>',
  speaker: '<path d="M6 14 H12 L20 8 V28 L12 22 H6 Z"/><path d="M25 13 Q29 18 25 23"/><path d="M28 9 Q35 18 28 27"/>',
  'speaker-off': '<path d="M5 14 H11 L19 8 V28 L11 22 H5 Z"/><path d="M25 13 L33 23 M33 13 L25 23"/>',
  hint: '<path d="M18 4 L22 13 L32 14 L24.5 21 L27 31 L18 25.5 L9 31 L11.5 21 L4 14 L14 13 Z"/><circle cx="14.5" cy="18" r="1.3" fill="currentColor"/><circle cx="21.5" cy="18" r="1.3" fill="currentColor"/><path d="M15 22 Q18 24.5 21 22"/>',
  undo: '<path d="M7 13 H21 Q30 13 30 21 Q30 29 21 29 H12"/><path d="M12 7 L6 13 L12 19"/>',
  hear: '<path d="M5 13 H11 L18 8 V28 L11 23 H5 Z"/><path d="M23 13 Q27 18 23 23"/><path d="M26 9 Q33 18 26 27"/>',
  next: '<path d="M6 18 H28"/><path d="M20 9 L29 18 L20 27"/>',
  skip: '<path d="M6 9 L16 18 L6 27 M17 9 L27 18 L17 27"/><path d="M31 8 V28"/>',
  eye: '<path d="M3 18 Q18 4 33 18 Q18 32 3 18 Z"/><circle cx="18" cy="18" r="5"/>',
  path: '<path d="M6 31 C6 22 26 24 26 14 C26 8 18 7 14 10"/><path d="M12 5 L15 10 L9 12"/><circle cx="6" cy="31" r="2"/>',
  'star-brush': '<path d="M14 5 L17 12 L24 13 L19 18 L20 25 L14 21.5 L8 25 L9.5 18 L4.5 13 L11.5 12 Z"/><path d="M20 30 L31 19"/><path d="M29 17 L33 21"/>',
  give: '<path d="M3 26 H11 L18 29 H27 Q30 29 30 26 Q30 24 27 24 H20"/><circle cx="21" cy="12" r="7"/><path d="M18.5 12 L20.5 9.5 L22 13"/>',
  up: '<circle cx="18" cy="21" r="8"/><path d="M16 21 L18 18 L20.5 22"/><path d="M18 5 V10 M13 7 L18 3 L23 7"/>',
  lantern: '<path d="M13 5 H23 M15 8 H21"/><path d="M13 8 Q5 18 13 29 H23 Q31 18 23 8"/><path d="M12 31 H24"/><path d="M18 8 V29"/>',
  star: '<path d="M18 4 L21.5 13 L31 14 L24 20.5 L26 30 L18 25 L10 30 L12 20.5 L5 14 L14.5 13 Z"/>',
  i: '<circle cx="18" cy="18" r="13"/><path d="M18 16 V25"/><circle cx="18" cy="11.5" r="1.4" fill="currentColor"/>',
  bubble: '<circle cx="18" cy="18" r="11"/><path d="M12 14 Q14 10 18 9.5"/><circle cx="23" cy="22" r="2"/>',
  thread: '<circle cx="7" cy="27" r="3"/><circle cx="18" cy="8" r="3"/><circle cx="30" cy="22" r="3"/><path d="M9 25 L16 11 M20 10 L28 20"/>',
  light: '<path d="M18 4 Q28 16 28 22 A10 10 0 0 1 8 22 Q8 16 18 4Z"/><path d="M13 22 Q13 26 17 27"/>',
  moon: '<path d="M25 6 A13 13 0 1 0 31 24 A10 10 0 0 1 25 6Z"/>',
  keep: '<path d="M18 4 L21.5 13 L31 14 L24 20.5 L26 30 L18 25 L10 30 L12 20.5 L5 14 L14.5 13 Z"/><path d="M13 17 L17 21 L24 12"/>',
  gallery: '<rect x="5" y="7" width="26" height="22" rx="3"/><path d="M5 24 L13 16 L19 22 L24 17 L31 24"/><circle cx="24" cy="12" r="2"/>',
  newsky: '<circle cx="18" cy="18" r="13"/><path d="M18 8 L20 15 L27 16 L22 20.5 L23.5 27 L18 23.5 L12.5 27 L14 20.5 L9 16 L16 15Z"/>',
  delete: '<circle cx="14" cy="20" r="8"/><path d="M22 14 Q27 8 31 6 M26 20 Q30 17 33 17"/>',
  back: '<path d="M30 18 H8"/><path d="M16 9 L7 18 L16 27"/>',
  close: '<path d="M8 8 L28 28 M28 8 L8 28"/>',
  chapters: '<rect x="5" y="6" width="12" height="24" rx="3"/><rect x="20" y="6" width="12" height="24" rx="3"/><path d="M8 24 L11 20 L14 23 M23 24 L26 19 L29 24"/>',
  rest: '<path d="M26 6 A13 13 0 1 0 31 24 A10 10 0 0 1 26 6Z"/><path d="M5 8 H11 L5 14 H11"/>',
  going: '<path d="M6 18 H24"/><path d="M17 9 L26 18 L17 27"/><path d="M30 10 V26"/>',
  sound: '<path d="M6 14 H12 L20 8 V28 L12 22 H6 Z"/><path d="M25 13 Q29 18 25 23"/><path d="M28 9 Q35 18 28 27"/>',
  voice: '<rect x="13" y="4" width="10" height="17" rx="5"/><path d="M8 17 Q8 27 18 27 Q28 27 28 17"/><path d="M18 27 V32"/>',
  check: '<path d="M7 19 L15 27 L30 9"/>',
  space: '<path d="M6 17 V25 H30 V17"/>',
  sun: '<circle cx="18" cy="18" r="6"/><path d="M18 4 V8 M18 28 V32 M4 18 H8 M28 18 H32 M8 8 L11 11 M25 25 L28 28 M28 8 L25 11 M8 28 L11 25"/>',
};

/** The svg markup of an icon, 36 px by default. */
export function icon(name, size = 36) {
  return `<svg class="ic" viewBox="0 0 36 36" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || ''}</svg>`;
}
export const ICON_NAMES = Object.keys(I);
