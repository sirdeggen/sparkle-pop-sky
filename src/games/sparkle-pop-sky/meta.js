export const meta = {
  id: 'sparkle-pop-sky',
  name: 'Sparkle Pop Sky',
  hue: '#6B4FB5',
  icon: `
    <svg viewBox="0 0 160 150" aria-hidden="true">
      <defs>
        <linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14103D"/><stop offset=".55" stop-color="#4E37A0"/><stop offset="1" stop-color="#D45E98"/></linearGradient>
        <radialGradient id="ps-bub" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#CDB8FF" stop-opacity=".1"/><stop offset="1" stop-color="#CDB8FF" stop-opacity=".5"/></radialGradient>
        <linearGradient id="ps-film" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE3F0"/><stop offset=".5" stop-color="#CDB8FF"/><stop offset="1" stop-color="#FFC2E0"/></linearGradient>
      </defs>
      <rect x="4" y="4" width="152" height="142" rx="22" fill="url(#ps-sky)"/>
      <path d="M4 40 Q40 14 80 36 T156 30 V54 Q120 40 80 58 T4 62Z" fill="#5FE0A8" fill-opacity=".5"/>
      <path d="M4 62 Q44 40 84 60 T156 52 V72 Q120 62 84 78 T4 84Z" fill="#A47BDB" fill-opacity=".55"/>
      <g fill="#FFF7E6"><circle cx="24" cy="20" r="1.6"/><circle cx="58" cy="14" r="1.3"/><circle cx="104" cy="16" r="1.6"/><circle cx="136" cy="26" r="1.4"/><circle cx="14" cy="50" r="1.2"/><circle cx="144" cy="52" r="1.2"/></g>
      <circle cx="62" cy="76" r="40" fill="url(#ps-bub)"/>
      <circle cx="62" cy="76" r="35" fill="none" stroke="url(#ps-film)" stroke-width="7" stroke-opacity=".7"/>
      <path d="M40 58 A28 28 0 0 1 58 46" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>
      <path d="M62 56 L67 69 L81 70 L70 79 L74 93 L62 85 L50 93 L54 79 L43 70 L57 69Z" fill="#FFC857" stroke="#FFC857" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="116" cy="82" r="14" fill="url(#ps-bub)" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
      <circle cx="104" cy="108" r="9" fill="url(#ps-bub)" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
      <path d="M4 124 Q50 104 100 118 T156 112 V132 Q156 146 140 146 H20 Q4 146 4 132Z" fill="#1A2550"/>
      <path d="M20 128 L28 96 L36 128Z M132 130 L141 90 L150 130Z" fill="#0C1630"/>
    </svg>
  `,
};
