// The title: a living illustration, the name lettered in light, and the big picture buttons.
import { SCENES, oriOf, rect as rectOf } from '../layout.js';
import { bubbleButton, el } from '../hud.js';
import { continueLabel, hasProgress } from '../save.js';
import { placeFor } from '../art/placeset.js';
import { drawBubbleShell, drawStar } from '../art/bubble.js';
import { glow } from '../art/glow.js';
import { rng, TAU } from '../art/util.js';

const LOGO = `<span class="l1">Sparkle</span><span class="l2">P<svg class="ob" viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ob1" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#FFE08A" stop-opacity="0"/><stop offset="1" stop-color="#FFE08A"/></radialGradient></defs><circle cx="20" cy="20" r="17" fill="url(#ob1)" stroke="#FFF1D6" stroke-width="3"/><path d="M20 10 L22.6 16.6 L29.6 17 L24.2 21.4 L26 28.2 L20 24.4 L14 28.2 L15.8 21.4 L10.4 17 L17.4 16.6Z" fill="#FFC857"/></svg>p Sky</span>`;

export function buildTitle(G) {
  const { S, actors } = G;
  G.screen = 'title';
  G.chapterNow = 0;
  const has = hasProgress(G.save);
  G.setPlace(placeFor('title'), { state: 'title', postsLit: 0 });
  actors.setup({ chapter: 0, scene: 'title', mode: 'title', rim: '#FFC9D8' });
  actors.showTraveller = false;
  actors.showNell = true;
  actors.showWick = true;
  G.hideCaption();
  G.say(has ? 'title.back' : 'title.begin', { show: false });
  G.applyBed();

  const logo = el('div', 'logo', LOGO);
  logo.setAttribute('aria-label', 'Sparkle Pop Sky');
  G.layer.appendChild(logo);
  const btns = el('div', 'tbtns');
  G.layer.appendChild(btns);
  const primary = has
    ? bubbleButton({ id: 'continue', icon: 'path', label: 'Continue', sub: continueLabel(G.save), cls: 'primary', on: () => G.continueGame() })
    : bubbleButton({ id: 'begin', icon: 'path', label: 'Begin', cls: 'primary', on: () => G.startOpening(1, 0) });
  primary.classList.add('tprimary');
  const others = [];
  if (has) others.push(bubbleButton({ id: 'newGame', icon: 'star', label: 'New game', on: () => G.newGame() }));
  others.push(bubbleButton({ id: 'mysky', icon: 'moon', label: 'My Sky', on: () => G.showMySky() }));
  others.push(bubbleButton({ id: 'free', icon: 'star-brush', label: 'Free play', on: () => G.showStudio() }));
  const row = el('div', 'trow');
  row.append(...others);
  btns.append(primary, row);
  const grown = bubbleButton({ id: 'grownups', icon: 'i', label: 'Grown-ups', cls: 'pos-grown', on: () => G.showGrownups() });
  G.layer.appendChild(grown);

  const place = () => {
    const o = oriOf(S);
    const t = SCENES.title[o];
    const n = rectOf(t.name, S.W, S.H);
    for (const e of [btns, primary, row]) e.removeAttribute('style');
    Object.assign(logo.style, { left: `${n.x}px`, top: `${n.y + (o === 'phone' ? 44 : 0)}px`, width: `${n.w}px`, height: `${n.h}px` });
    const b = rectOf(t.buttons, S.W, S.H);
    if (o === 'side') {
      // a phone on its side: the main button at the bottom left, the others in a row at the bottom right, both on the window's edges
      Object.assign(btns.style, { left: '0px', right: '0px', bottom: 'var(--mb)', top: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 var(--mr) 0 var(--ml)', pointerEvents: 'none' });
      Object.assign(primary.style, { position: 'relative' });
      Object.assign(row.style, { position: 'relative' });
    } else if (S.port) {
      const p = rectOf(t.primary, S.W, S.H);
      Object.assign(btns.style, { left: '0px', top: '0px', width: '100%', height: '100%' });
      Object.assign(primary.style, { left: `${p.x + p.w / 2 - primary.offsetWidth / 2}px`, top: `${p.y - (Math.min(S.W, S.H) < 500 ? 56 : 10)}px`, bottom: 'auto', position: 'absolute' });
      Object.assign(row.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
    } else {
      Object.assign(btns.style, { left: `${b.x}px`, top: `${b.y - 60}px`, width: `${b.w}px`, height: `${b.h + 60}px` });
      Object.assign(primary.style, { left: '0px', bottom: '0px', top: 'auto', position: 'absolute' });
      Object.assign(row.style, { left: `${primary.offsetWidth + 34}px`, bottom: '0px', width: `${b.w - primary.offsetWidth - 34}px`, height: 'auto' });
    }
  };
  place();
  requestAnimationFrame(place);

  const r = rng(77);
  const rising = [];
  let nextAt = 0;
  G.sceneFrame((ctx, dt, t, now) => {
    placeFor('title').live?.(ctx, S.W, S.H, t, S.opts);
    const tb = rectOf(SCENES.title[oriOf(S)].bubble, S.W, S.H);
    const cx = tb.x + tb.w / 2; const cy = tb.y + tb.h / 2 + (S.reduced ? 0 : Math.sin(t * 0.9) * 8);
    const R = Math.min(tb.w, tb.h) / 2;
    glow(ctx, cx, cy, R * 2.4, '#FFC857', 0.26);
    drawStar(ctx, cx, cy, R * 0.95, { t, awake: 1 });
    drawBubbleShell(ctx, cx, cy, R, { t, seed: 1.7, halo: 0.7 });
    actors.frame(ctx, dt, t, now);
    if (actors.tip && now > nextAt && rising.length < 10 && !S.reduced) {
      nextAt = now + 900 + r() * 700;
      rising.push({ x: actors.tip.x, y: actors.tip.y, r: 10 + r() * 16, vx: 20 + r() * 40, vy: -(30 + r() * 30), t0: now, ph: r() * TAU });
    }
    for (let i = rising.length - 1; i >= 0; i -= 1) {
      const b = rising[i];
      const age = (now - b.t0) / 1000;
      const x = b.x + b.vx * age + Math.sin(age * 1.5 + b.ph) * 14;
      const y = b.y + b.vy * age - age * age * 6;
      if (y < -40 || age > 12) { rising.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, age * 2) * Math.max(0, 1 - age / 12);
      drawStar(ctx, x, y, b.r * 0.9, { t, awake: 0.6 });
      drawBubbleShell(ctx, x, y, b.r, { t, seed: b.ph });
      ctx.globalAlpha = 1;
    }
    return 'calm';
  });
  G.scene = {
    down() {}, up() {}, resize: place,
    info: () => ({ screen: 'title', chapter: 0, steps: [{ type: 'tap', ...G.center(G.btnRect(has ? 'continue' : 'begin')) }] }),
  };
}
