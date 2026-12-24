// Free play (Sky Studio), the gallery, naming, and the editor her own star picture uses.
import { bubbleButton, dragScroll, el, openDialog } from '../hud.js';
import { bindPress } from '../../../press.js';
import { COLOURS, drawPicture, emptyPicture, isEmptyPicture, today } from '../art/pictureart.js';
import { drawBubbleShell, drawStar, pill } from '../art/bubble.js';
import { drawLightDisc, drawMoon } from '../art/moonart.js';
import { glow } from '../art/glow.js';
import { placeFor } from '../art/placeset.js';
import { icon } from '../art/icons.js';
import { nearestPhase } from '../moon.js';
import { MAX_GALLERY, sanitizeName, sanitizePicture } from '../save.js';
import { LINES } from '../story.js';
import { shapeKey } from '../layout.js';
import { TAU } from '../art/util.js';
import { nameOf } from '../colors.js';

const newId = () => `k${Date.now().toString(36).slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
const NAMES = ['Kite', 'Dragon', 'Cupcake', 'Whale', 'Crown', 'Boat'];
const GLYPH = {
  Kite: '<path d="M18 4 L30 16 L18 30 L6 16Z M18 30 Q14 34 18 36"/>', Dragon: '<path d="M4 24 Q10 8 18 18 T32 10 M32 10 l-4 -3 M32 10 l-1 5"/>',
  Cupcake: '<path d="M9 17 L12 32 H24 L27 17Z M15 17 L16 32 M21 17 L20 32 M8 17 Q7 10 18 10 Q29 10 28 17Z M18 10 V7"/><circle cx="18" cy="5.5" r="2.4"/>', Whale: '<path d="M3 23 Q3 13 14 14 Q23 15 27 21 L34 12 M27 21 L34 29 M3 23 Q8 31 20 29 Q25 28 27 21 M11 14 V7 M11 7 Q8 5 6 7 M11 7 Q14 5 16 7"/><path d="M8 20 h.1"/>',
  Crown: '<path d="M6 28 V12 L13 20 L18 8 L23 20 L30 12 V28Z"/>', Boat: '<path d="M4 22 H32 L27 30 H9Z M18 22 V6 L28 18 H18"/>',
};

export function sanitizeKeep(G, pic, nameIn) {
  const p = sanitizePicture({ ...pic, id: pic.id || newId(), name: nameIn || pic.name || 'My star picture', at: today() });
  p.name = p.name || 'My star picture';
  return p;
}

/**
 * The editor. mode 'free': four tools; mode 'own': seven stars, threads, Done.
 * Returns the scene object. G.save.free.current holds the picture while she works (free play).
 */
export function createEditor(G, { mode = 'free', picture, onDone }) {
  const { S, sfx } = G;
  const pic = picture || emptyPicture(newId());
  let tool = mode === 'own' ? 'stars' : 'bubbles';
  let colour = 3;
  const bubbles = [];
  let live = null; let sel = null; let moonDrag = false; let downAt = null; let holdTimer = null; let holdName = null;
  const undoStack = [];
  const limit = mode === 'own' ? 7 : 40;
  const save = () => { G.update((s) => { if (mode === 'free') s.free.current = JSON.parse(JSON.stringify(pic)); else s.sky.draft = JSON.parse(JSON.stringify(pic)); }, false); };
  const snap = () => undoStack.push(JSON.stringify(pic));
  const P = (x, y) => ({ x: x * S.W, y: y * S.H });
  const nearStar = (p, r = 44) => { let b = -1; let bd = r; pic.stars.forEach((s, i) => { const d = Math.hypot(s.x * S.W - p.x, s.y * S.H - p.y); if (d < bd) { bd = d; b = i; } }); return b; };
  const addStar = (x, y, c = colour) => {
    if (pic.stars.length >= limit) { sfx.softNo(); return false; }
    snap(); pic.stars.push({ x: Math.round((x / S.W) * 1000) / 1000, y: Math.round((y / S.H) * 1000) / 1000, s: 1, c }); sfx.bell(880 + pic.stars.length * 60, { dur: 0.6, gain: 0.04 }); save(); return true;
  };
  const addEdge = (i, j) => {
    if (i === j || pic.edges.length >= 60 || pic.edges.some((e) => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i))) return false;
    snap(); pic.edges.push([i, j]); sfx.threadStar(pic.edges.length); save(); return true;
  };
  const lightSum = (extra) => { const v = [0, 0, 0]; for (const l of [...pic.lights, ...(extra ? [extra] : [])]) COLOURS[l.c].vec.forEach((q, k) => { v[k] += q / 2; }); return v; };
  const ui = { rail: null };

  function toolBtn(id, ic, label) {
    const b = bubbleButton({ id, icon: ic, label, on: () => { tool = id.replace('tool-', ''); sync(); } });
    b.dataset.tool = id.replace('tool-', '');
    return b;
  }
  function sync() { for (const b of ui.rail.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === tool); }
  function build() {
    const rail = el('div', 'srail');
    ui.rail = rail;
    const items = mode === 'own'
      ? [toolBtn('tool-stars', 'star', 'Stars'), toolBtn('tool-threads', 'thread', 'Threads'),
        bubbleButton({ id: 'undo', icon: 'undo', label: 'Undo', repeat: true, on: () => undo() })]
      : [toolBtn('tool-bubbles', 'bubble', 'Bubbles'), toolBtn('tool-threads', 'thread', 'Threads'), toolBtn('tool-lights', 'light', 'Lights'), toolBtn('tool-moon', 'moon', 'Moon'),
        bubbleButton({ id: 'undo', icon: 'undo', label: 'Undo', repeat: true, on: () => undo() }),
        bubbleButton({ id: 'keep', icon: 'keep', label: 'Keep', on: () => keep() }),
        bubbleButton({ id: 'gallery', icon: 'gallery', label: 'Gallery', on: () => G.showGallery() }),
        bubbleButton({ id: 'newsky', icon: 'newsky', label: 'New sky', on: () => newSky() })];
    rail.append(...items);
    if (mode === 'own') {
      const done = bubbleButton({ id: 'done', icon: 'check', label: 'Done', cls: 'primary', on: () => finishOwn() });
      done.classList.add('sdone');
      G.layer.appendChild(done);
      ui.done = done;
    }
    G.layer.appendChild(rail);
    const chips = el('div', 'schips');
    COLOURS.forEach((c, i) => {
      const b = el('button', 'chip');
      b.type = 'button'; b.dataset.id = `colour-${c.name}`; b.setAttribute('aria-label', c.name);
      b.innerHTML = `<span class="dot" style="background:${c.tint[1]}"></span><span class="w">${c.name}</span>`;
      bindPress(b, () => { colour = i; for (const q of chips.children) q.classList.toggle('on', q === b); });
      if (i === colour) b.classList.add('on');
      chips.appendChild(b);
    });
    if (mode === 'free') G.layer.appendChild(chips);
    sync();
  }
  function undo() { const j = undoStack.pop(); if (!j) return false; const o = JSON.parse(j); Object.assign(pic, o); save(); sfx.bell(659.25, { dur: 0.3, gain: 0.03, soft: true }); return true; }
  function finishOwn() {
    if (pic.stars.length < 3 || pic.edges.length < 2) { sfx.softNo(); G.say('own.need'); return; }
    G.showNaming({ picture: pic, own: true, onDone: (name) => onDone?.(name) });
  }
  function keep() {
    if (isEmptyPicture(pic)) return;
    if (G.save.free.gallery.length >= MAX_GALLERY) { galleryFull(G); return; }
    G.showNaming({ picture: pic, onDone: (name) => { addToGallery(G, sanitizeKeep(G, pic, name)); G.showStudio({ keepCurrent: true }); } });
  }
  function newSky() {
    if (!isEmptyPicture(pic)) {
      // a full gallery never loses a picture quietly: she is asked which one may drift away first
      if (G.save.free.gallery.length >= MAX_GALLERY) { galleryFull(G); return; }
      addToGallery(G, sanitizeKeep(G, pic, ''));
    }
    G.update((s) => { s.free.current = null; });
    G.showStudio({ fresh: true });
  }

  // pointer
  function down(p) {
    downAt = { x: p.x, y: p.y, moved: false, t0: performance.now() };
    if (tool === 'bubbles') {
      for (let i = bubbles.length - 1; i >= 0; i -= 1) { const b = bubbles[i]; if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + 14) { openBubble(i); downAt.used = true; return; } }
    } else if (tool === 'stars') { /* placed on release */ }
    else if (tool === 'threads') { const i = nearStar(p); if (i >= 0) { live = { from: i, x: p.x, y: p.y }; downAt.used = true; } }
    else if (tool === 'lights') {
      const li = pic.lights.findIndex((l) => Math.hypot(l.x * S.W - p.x, l.y * S.H - p.y) < 44);
      if (li >= 0) { holdName = null; holdTimer = setTimeout(() => { const others = pic.lights.filter((l, k) => k !== li && Math.hypot(l.x - pic.lights[li].x, l.y - pic.lights[li].y) < 0.18); const v = [0, 0, 0]; [pic.lights[li], ...others].forEach((l) => COLOURS[l.c].vec.forEach((q, k) => { v[k] += q / 2; })); holdName = { x: p.x, y: p.y, text: nameOf(v.map((q) => Math.min(2, q))) }; downAt.used = true; }, 450); }
    } else if (tool === 'moon' && pic.moon) { const m = P(pic.moon.x, pic.moon.y); if (Math.hypot(p.x - m.x, p.y - m.y) < 150 * S.u + 40) { moonDrag = true; setPhase(p); downAt.used = true; } }
    S.wake();
  }
  function setPhase(p) { const m = P(pic.moon.x, pic.moon.y); const th = ((Math.atan2(p.x - m.x, -(p.y - m.y)) * 180) / Math.PI + 360) % 360; pic.moon.phase = nearestPhase(th); sfx.lamp?.(0); }
  function move(p) {
    if (!downAt) return;
    if (Math.hypot(p.x - downAt.x, p.y - downAt.y) > 10) { downAt.moved = true; clearTimeout(holdTimer); }
    if (live) { live.x = p.x; live.y = p.y; }
    if (moonDrag) setPhase(p);
    if (tool === 'bubbles' && downAt.moved && !downAt.used && performance.now() - (downAt.lastBlow || 0) > 160) { blow(p.x, p.y); downAt.lastBlow = performance.now(); }
  }
  function up(p) {
    const d = downAt; downAt = null; clearTimeout(holdTimer);
    holdName = null;
    if (!d) return;
    if (live) {
      const j = nearStar(p, 56);
      if (j >= 0 && j !== live.from) { addEdge(live.from, j); sel = null; }
      else if (!d.moved) {
        // tap-tap: the second star joins the first, a second tap on the same star lets go of it
        if (sel != null && sel !== live.from && pic.stars[sel]) { addEdge(sel, live.from); sel = null; } else sel = sel === live.from ? null : live.from;
      }
      live = null;
      return;
    }
    if (moonDrag) { moonDrag = false; save(); return; }
    if (d.used) return;
    if (!d.moved || Math.hypot(p.x - d.x, p.y - d.y) < 14) {
      if (tool === 'bubbles') blow(p.x, p.y);
      else if (tool === 'stars') addStar(p.x, p.y);
      else if (tool === 'threads') {
        // tap a thread to take it away, or tap-tap two stars
        const j = nearStar(p);
        if (j >= 0) { if (sel != null && sel !== j) { addEdge(sel, j); sel = null; } else sel = j; return; }
        const e = pic.edges.findIndex(([a, b]) => { const A = P(pic.stars[a].x, pic.stars[a].y); const B = P(pic.stars[b].x, pic.stars[b].y); const l2 = (B.x - A.x) ** 2 + (B.y - A.y) ** 2 || 1; const t = Math.max(0, Math.min(1, ((p.x - A.x) * (B.x - A.x) + (p.y - A.y) * (B.y - A.y)) / l2)); return Math.hypot(p.x - (A.x + t * (B.x - A.x)), p.y - (A.y + t * (B.y - A.y))) < 16; });
        if (e >= 0) { snap(); pic.edges.splice(e, 1); save(); sfx.bell(523.25, { dur: 0.3, gain: 0.03, soft: true }); } else sel = null;
      } else if (tool === 'lights') {
        // a light is taken away only by its little centre dot; anywhere else on its glow a new colour mixes in
        const li = pic.lights.findIndex((l) => Math.hypot(l.x * S.W - p.x, l.y * S.H - p.y) < 22 * Math.max(1, S.u));
        if (li >= 0) { snap(); pic.lights.splice(li, 1); save(); return; }
        if (pic.lights.length >= 12) { sfx.softNo(); return; }
        const nl = { x: Math.round((p.x / S.W) * 1000) / 1000, y: Math.round((p.y / S.H) * 1000) / 1000, c: colour };
        const sum = lightSum(nl);
        // overlapping lights add: no channel may pass 2 where they overlap
        const near = pic.lights.filter((l) => Math.hypot(l.x - nl.x, l.y - nl.y) < 0.18);
        const v = [0, 0, 0]; [nl, ...near].forEach((l) => COLOURS[l.c].vec.forEach((q, k) => { v[k] += q; }));
        if (v.some((q) => q > 2) && near.length) { sfx.softNo(); return; }
        snap(); pic.lights.push(nl); sfx.light(COLOURS[colour].vec); save(); void sum;
      } else if (tool === 'moon') {
        if (!pic.moon) { snap(); pic.moon = { x: Math.round((p.x / S.W) * 1000) / 1000, y: Math.round((p.y / S.H) * 1000) / 1000, phase: 2 }; save(); }
      }
    }
  }
  function blow(x, y) {
    if (bubbles.length >= 12) bubbles.shift();
    bubbles.push({ x, y, c: colour, r: 34 * S.u, ph: Math.random() * 6, born: performance.now() });
    sfx.pick();
  }
  function openBubble(i) {
    const b = bubbles[i]; bubbles.splice(i, 1);
    sfx.freeBubble(1 - b.y / S.H);
    addStar(b.x, b.y, b.c);
  }

  function frame(ctx, dt, t, now) {
    placeFor('studio').live?.(ctx, S.W, S.H, t, S.opts);
    drawPicture(ctx, pic, { x: 0, y: 0, w: S.W, h: S.H }, { t });
    if (live) { const a = P(pic.stars[live.from].x, pic.stars[live.from].y); ctx.strokeStyle = 'rgba(255,224,138,0.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(live.x, live.y); ctx.stroke(); }
    if (sel != null && pic.stars[sel]) { const a = P(pic.stars[sel].x, pic.stars[sel].y); ctx.strokeStyle = 'rgba(255,224,138,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a.x, a.y, 30 + Math.sin(t * 4) * 2, 0, TAU); ctx.stroke(); }
    for (const b of bubbles) {
      b.y -= (S.reduced ? 0 : 14) * dt / 1000; b.x += Math.sin(t * 0.8 + b.ph) * 0.15;
      if (b.y < -40) b.y = S.H + 20;
      const c = COLOURS[b.c];
      glow(ctx, b.x, b.y, b.r, c.tint[1], 0.3);
      drawStar(ctx, b.x, b.y, b.r * 0.7, { t, awake: 1, tint: c.tint });
      drawBubbleShell(ctx, b.x, b.y, b.r, { t, seed: b.ph });
    }
    if (pic.moon) { const m = P(pic.moon.x, pic.moon.y); if (tool === 'moon') { const R = 150 * S.u; ctx.strokeStyle = 'rgba(205,184,255,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, TAU); ctx.stroke(); const th = pic.moon.phase * 45; const lp = { x: m.x + Math.sin((th * Math.PI) / 180) * R, y: m.y - Math.cos((th * Math.PI) / 180) * R }; glow(ctx, lp.x, lp.y, 40, '#FFC857', 0.7); ctx.fillStyle = '#FFD98A'; ctx.beginPath(); ctx.arc(lp.x, lp.y, 9, 0, TAU); ctx.fill(); } }
    // an empty sky invites her: a few ghost bubbles drift up, a faint star picture shows what a thread can do
    if (mode === 'free' && isEmptyPicture(pic) && !bubbles.length) {
      const cx0 = S.W * (S.port ? 0.5 : 0.56);
      const ex = [[-0.2, 0.0], [-0.08, -0.12], [0.06, -0.04], [0.18, -0.15], [0.0, 0.14]].map(([dx, dy]) => [cx0 + dx * S.W * 0.8, S.H * 0.4 + dy * S.H]);
      ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]); ctx.beginPath(); ex.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
      ex.forEach(([x, y]) => drawStar(ctx, x, y, 11, { t, awake: 0.6, a: 0.7 }));
      for (let k = 0; k < 3; k += 1) { const gy = S.H * 0.85 - ((t * 18 + k * 120) % (S.H * 0.6)); const gx = cx0 + (k - 1) * S.W * 0.2 + Math.sin(t * 0.7 + k) * 14; drawBubbleShell(ctx, gx, gy, 30 * S.u, { t, seed: k + 5, alpha: 0.7 }); }
      ctx.restore();
      pill(ctx, cx0, S.H * (S.W < 460 ? 0.34 : 0.7), 'Tap the sky to blow a bubble', { size: 18 });
    }
    if (tool === 'lights') { ctx.save(); for (const l of pic.lights) { const q = P(l.x, l.y); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, 11, 0, TAU); ctx.stroke(); } ctx.restore(); }
    if (holdName) pill(ctx, holdName.x, holdName.y - 50, holdName.text);
    if (mode === 'own') { ui.done?.classList.toggle('wait', pic.stars.length < 3 || pic.edges.length < 2); pill(ctx, S.W / 2, S.H - 24 - S.insets.bottom, `Stars: ${limit - pic.stars.length} left`, { size: 16 }); }
    return true;
  }
  build();
  const own = {
    down, move, up, frame, destroy() { clearTimeout(holdTimer); },
    pic, undo,
    info() {
      let steps = [];
      if (mode === 'own') {
        if (pic.stars.length < 3) { const k = pic.stars.length; steps = [{ type: 'tap', x: S.W * (0.4 + k * 0.1), y: S.H * (0.3 + (k % 2) * 0.12) }]; }
        else if (tool !== 'threads') { const b = G.btnRect('tool-threads'); steps = b ? [{ type: 'tap', ...G.center(b) }] : []; }
        else if (pic.edges.length < 2) { const a = pic.stars[pic.edges.length]; const b = pic.stars[pic.edges.length + 1]; steps = [{ type: 'path', points: [{ x: a.x * S.W, y: a.y * S.H }, { x: b.x * S.W, y: b.y * S.H }] }]; }
        else { const b = G.btnRect('done'); steps = b ? [{ type: 'tap', ...G.center(b) }] : []; }
      }
      return { screen: 'studio', chapter: mode === 'own' ? 5 : 0, steps, placed: pic.stars.length };
    },
  };
  return own;
}

export function galleryFull(G) {
  G.showGallery({ say: 'gallery.full' });
}

export function addToGallery(G, p) {
  if (G.save.free.gallery.length >= MAX_GALLERY) return false;
  G.update((s) => { s.free.gallery.push(p); });
  return true;
}

export function buildStudio(G, opts = {}) {
  const { S } = G;
  G.screen = 'studio';
  G.chapterNow = 2;
  G.setPlace(placeFor('studio'), { state: 'studio', postsLit: 0 });
  G.actors.setup({ chapter: 2, scene: 'studio', mode: 'studio' });
  G.actors.showAudrey = false; G.actors.showTraveller = false; G.actors.showNell = false; G.actors.showWick = true;
  G.hideCaption();
  G.say('free.hello', { show: true });
  const pic = opts.fresh ? emptyPicture(newId()) : (G.save.free.current ? sanitizePicture(G.save.free.current) : emptyPicture(newId()));
  if (opts.openPicture) Object.assign(pic, opts.openPicture);
  const ed = createEditor(G, { mode: 'free', picture: pic });
  G.scene = ed;
  G.sceneFrame((ctx, dt, t, now) => { G.actors.frame(ctx, dt, t, now); G.actors.wick.target = { x: S.W * 0.5 + Math.sin(t * 0.4) * 160, y: S.H * 0.3, until: now + 500 }; return ed.frame(ctx, dt, t, now); });
  G.applyBed();
}

export function buildGallery(G, opts = {}) {
  const { S } = G;
  G.screen = 'gallery';
  G.setPlace(placeFor('studio'), { state: 'studio' });
  G.hideCaption();
  if (opts.say) G.say(opts.say);
  const shade = el('div', 'chest');
  const grid = el('div', 'ggrid');
  dragScroll(grid);
  shade.appendChild(grid);
  G.layer.appendChild(shade);
  const items = G.save.free.gallery;
  const thumbs = [];
  items.forEach((p) => {
    const cell = el('div', 'gcell');
    const cv = document.createElement('canvas');
    cv.width = 300; cv.height = 190; cv.className = 'gthumb';
    cv.dataset.id = `pic-${p.id}`;
    // the picture is the button that opens it; the name and "Let go" stand under it, so that no control covers another
    const open = el('button', 'gopen'); open.type = 'button'; open.setAttribute('aria-label', `Open ${p.name}`);
    open.appendChild(cv);
    // a plain click, so a swipe to see more pictures scrolls and does not open one
    open.addEventListener('click', () => {
      const cur = G.save.free.current ? sanitizePicture(G.save.free.current) : null;
      if (cur && !isEmptyPicture(cur)) {
        // the sky she was making is never thrown away: it goes into the gallery first
        if (G.save.free.gallery.length >= MAX_GALLERY) { galleryFull(G); return; }
        G.update((sv) => { sv.free.gallery.push(sanitizeKeep(G, cur, '')); sv.free.current = null; });
      }
      G.go(() => buildStudio(G, { fresh: true, openPicture: { ...JSON.parse(JSON.stringify(p)), id: newId() } }), { ms: 300 });
    });
    cell.appendChild(open);
    const foot = el('div', 'gfoot');
    foot.appendChild(el('div', 'gname', p.name || 'My star picture'));
    foot.appendChild(bubbleButton({ id: `del-${p.id}`, icon: 'delete', label: 'Let go', cls: 'gdel', on: () => askDrift(p) }));
    cell.appendChild(foot);
    grid.appendChild(cell);
    thumbs.push([cv, p]);
  });
  if (!items.length) grid.appendChild(el('p', 'gempty', 'No pictures yet. Keep one from free play.'));
  // a plain cue that more pictures wait below, until she reaches the end
  const more = el('div', 'gmore', 'More below \u2193'); more.setAttribute('aria-hidden', 'true'); shade.appendChild(more);
  const sync = () => { more.hidden = grid.scrollTop + grid.clientHeight >= grid.scrollHeight - 6; };
  grid.addEventListener('scroll', sync, { passive: true }); requestAnimationFrame(sync);
  const back = bubbleButton({ id: 'back', icon: 'back', label: 'Back', cls: 'pos-back', on: () => G.showStudio() });
  G.layer.appendChild(back);
  G.sceneFrame(() => { for (const [cv, p] of thumbs) { const c = cv.getContext('2d'); c.clearRect(0, 0, 300, 190); c.fillStyle = '#120E38'; c.fillRect(0, 0, 300, 190); drawPicture(c, p, { x: 0, y: 0, w: 300, h: 190 }, { thumb: true }); } thumbs.length = 0; return false; });
  S.wake();
  G.scene = { resize: sync, info: () => ({ screen: 'gallery', steps: [] }) };
  function askDrift(p) {
    G.say('gallery.drift');
    const d = openDialog(G.ui, { title: null, lines: [LINES['gallery.drift'].text], buttons: [
      { id: 'keepit', icon: 'keep', label: 'Keep it' },
      { id: 'letgo', icon: 'delete', label: 'Let it drift', on: () => { G.update((s) => { s.free.gallery = s.free.gallery.filter((q) => q.id !== p.id); }); G.go(() => buildGallery(G), { wash: false }); } },
    ], onClose: () => { G.dialogOpen = null; } });
    G.dialogOpen = d;
  }
}

export function buildNaming(G, { picture, own = false, onDone }) {
  const { S } = G;
  G.screen = 'naming';
  G.hideCaption();
  G.say(own ? 'ch5.name' : 'ch5.name', { show: true });
  let name = '';
  const wrap = el('div', 'naming');
  const disp = el('div', 'nname', 'My star picture');
  disp.dataset.id = 'name-display';
  const prev = document.createElement('canvas');
  prev.className = 'nprev'; prev.width = 360; prev.height = 220;
  const quick = el('div', 'nquick');
  NAMES.forEach((n) => {
    const b = el('button', 'nchip'); b.type = 'button'; b.dataset.id = `quick-${n}`; b.setAttribute('aria-label', n);
    b.innerHTML = `<svg viewBox="0 0 36 36" width="40" height="40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${GLYPH[n]}</svg><span>${n}</span>`;
    bindPress(b, () => { name = n; paint(); G.voiceSay?.(n); }, { repeat: true });
    quick.appendChild(b);
  });
  const keys = el('div', 'nkeys');
  const rows = shapeKey(S.W, S.H) === 'phone' ? ['ABCDEF', 'GHIJKL', 'MNOPQR', 'STUVWX', 'YZ'] : S.port ? ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', 'VWXYZ'] : ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'];
  for (const row of rows) { const r = el('div', 'nrow'); for (const ch of row) { const k = el('button', 'nkey', ch); k.type = 'button'; k.dataset.id = `key-${ch}`; k.setAttribute('aria-label', ch); bindPress(k, () => { if (name.length < 16) { name += ch.toLowerCase() === ch ? ch : (name ? ch.toLowerCase() : ch); paint(); try { G.voice.cancel(); G.voice.speak(ch, { who: 'narrator' }); } catch { /* quiet */ } } }, { repeat: true }); r.appendChild(k); } keys.appendChild(r); }
  const ctl = el('div', 'nrow');
  const mkc = (id, label, fn) => { const k = el('button', 'nkey wide', label); k.type = 'button'; k.dataset.id = id; bindPress(k, fn, { repeat: true }); return k; };
  ctl.append(mkc('key-hear', 'Hear', () => G.repeat()), mkc('key-space', 'Space', () => { if (name && name.length < 16) { name += ' '; paint(); } }), mkc('key-back', 'Back', () => { name = name.slice(0, -1); paint(); }), mkc('key-done', 'Done', () => finish()));
  keys.appendChild(ctl);
  wrap.append(prev, disp, quick, keys);
  G.layer.appendChild(wrap);
  // on a phone on its side the words have no room beside the keys: the question stands in the name's place until she types
  const prompt = LINES['ch5.name'].text;
  function paint() { const side = ['side', 'phone'].includes(shapeKey(S.W, S.H)); disp.classList.toggle('prompt', side && !name); disp.textContent = name || (side ? prompt : 'My star picture'); }
  paint();
  function finish() {
    const clean = sanitizeName(name) || 'My star picture';
    G.cancelLater?.(0);
    try { G.voice.cancel(); G.voice.speak(clean, { who: 'narrator' }); } catch { /* quiet */ }
    G.later(() => G.say('ch5.named'), 1600);
    onDone?.(clean);
  }
  const back = bubbleButton({ id: 'back', icon: 'back', label: 'Back', cls: 'pos-back', on: () => (own ? G.go(() => G.showOwnEditor?.(), { wash: false }) : G.showStudio({ keepCurrent: true })) });
  G.layer.appendChild(back);
  G.sceneFrame(() => { const c = prev.getContext('2d'); c.clearRect(0, 0, 360, 220); c.fillStyle = 'rgba(18,14,56,0.8)'; c.fillRect(0, 0, 360, 220); drawPicture(c, picture, { x: 0, y: 0, w: 360, h: 220 }, { thumb: true }); return false; });
  S.wake();
  G.scene = { resize: paint, info: () => ({ screen: 'naming', steps: own && !name ? [{ type: 'tap', ...G.center(G.btnRect('quick-Kite') || { x: 0, y: 0, w: 0, h: 0 }) }] : own && G.btnRect('key-done') ? [{ type: 'tap', ...G.center(G.btnRect('key-done')) }] : [] }) };
}
void icon;
