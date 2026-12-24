// Sparkle Pop Sky: the router. One stage, one active scene at a time, a save that follows every meaningful move.
// mount(root, { audio, onHome }) returns { destroy }.
import './game.css';
import { createVoice, VOICE_CREDIT } from '../../sound.js';
import { hushPointers, bindPress } from '../../press.js';
import { CHAPTERS, byId } from './puzzles/data.js';
import { createLadder } from './puzzles/hints.js';
import { newState, restore, serialize } from './puzzles/engines.js';
import { createStage } from './stage.js';
import { createActors } from './actors.js';
import { bubbleButton, createCaption, el, openDialog, toggle } from './hud.js';
import { createBed, createSfx } from './sfx.js';
import { continueLabel, createSaver, getStorage, hasProgress, loadSave, startAgain } from './save.js';
import { LINES, PLACES, RITUAL, RITUAL_MS, TRAVELLERS, UP_LABEL, chapterVoiceIds, giveLabel, hintLine, opening, speakerName, tell } from './story.js';
import { SCENES, fixedControls, oriOf, rect as rectOf, shapeKey } from './layout.js';
import { installTestHook } from './testhook.js';
import { placeFor } from './art/placeset.js';
import { createCarryBoard } from './boards/carry.js';
import { createThreadBoard } from './boards/thread.js';
import { createLampBoard } from './boards/lamp.js';
import { drawBubbleShell, drawStar, drawSpark } from './art/bubble.js';
import { glow } from './art/glow.js';
import { icon } from './art/icons.js';
import { buildTitle } from './scenes/title.js';
import { buildGrownups } from './scenes/grownups.js';
import { buildMySky } from './scenes/mysky.js';
import { buildStudio, buildGallery, buildNaming } from './scenes/studio.js';
import { buildChapters } from './scenes/chapters.js';
import { buildOwn } from './scenes/own.js';
import { drawMade } from './art/made.js';
import { skyModel } from './skymodel.js';
import { skyRibbons } from './scenes/mysky.js';
import { TAU } from './art/util.js';

const BOARD_SCENE = (def) => (def.kind === 'bond' ? 'bond' : def.kind === 'bridge' ? 'bridge'
  : def.kind === 'thread' || def.kind === 'pointer' ? 'thread'
    : def.kind === 'light' ? (def.mode === 'add' ? 'lens' : def.mode === 'garland' ? 'garland' : 'paint')
      : def.mode === 'order' ? 'moonOrder' : def.mode === 'ring' ? 'moonRing' : 'moonLamp');
const FIRST_SCENE = { 1: 'bond', 2: 'lens', 3: 'thread', 4: 'moonOrder', 5: 'bridge' };

export function mount(root, { audio, onHome }) {
  root.classList.add('sps-root');
  const storage = getStorage();
  const stage = createStage(root);
  const S = stage;
  const save = { v: loadSave(storage) };
  const saver = createSaver(storage);
  const voice = createVoice({ audio, game: 'sparkle-pop-sky' });
  const sfx = createSfx(audio, { enabled: () => save.v.opts.sound });
  const bed = createBed(audio);
  const actors = createActors(S);
  const ui = S.ui;
  const G = { S, stage, save: save.v, root, audio, voice, sfx, bed, actors, ui, onHome, qa: false, sitting: 0, restOffered: false };
  const alive = { v: true };
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive.v) fn(); }, ms); timers.add(id); return id; };
  G.later = later;
  const cancelLater = (id) => { clearTimeout(id); timers.delete(id); };
  G.cancelLater = cancelLater;

  // ---------------------------------------------------------------- saving
  const touch = (now = false) => { if (G.qa) return; saver.queue(G.save); if (now) saver.flush(); };
  G.update = (fn, now = true) => { fn(G.save); touch(now); };
  G.touch = touch;
  const onHide = () => { if (document.hidden) saver.flush(); };
  document.addEventListener('visibilitychange', onHide);
  globalThis.addEventListener('pagehide', onHide);
  G.replaceSave = (v) => { Object.keys(G.save).forEach((k) => delete G.save[k]); Object.assign(G.save, v); };

  // ---------------------------------------------------------------- layout classes
  const classes = () => {
    const key = shapeKey(S.W, S.H);
    S.el.classList.toggle('port', S.port);
    S.el.classList.toggle('land', !S.port);
    S.el.classList.toggle('phone', key === 'phone');
    S.el.classList.toggle('side', key === 'side');
    S.el.classList.toggle('reduced', S.reduced);
  };
  classes();
  S.on((dt, kind) => { if (kind === 'resize') { classes(); G.scene?.resize?.(); } });

  // ---------------------------------------------------------------- caption and speech
  const caption = createCaption(ui, { onRepeat: () => G.repeat() });
  G.caption = caption;
  G.line = null;
  G.say = (idOrLine, { speak = true, show = true } = {}) => {
    const l = typeof idOrLine === 'string' ? LINES[idOrLine] : idOrLine;
    if (!l) return;
    const id = typeof idOrLine === 'string' ? idOrLine : l.id || '';
    const text = l.text.replace('{name}', '');
    G.line = { id, text, who: l.who };
    if (show) caption.set(speakerName(l.who), text, id);
    if (speak && G.save.opts.voice) { try { voice.cancel(); voice.speak(text, { who: l.who }); } catch { /* the voice is never required */ } }
  };
  G.repeat = () => { if (G.line && G.save.opts.voice) { try { voice.cancel(); voice.speak(G.line.text, { who: G.line.who }); } catch { /* quiet */ } } };
  G.hideCaption = () => { caption.hide(); G.line = null; };

  // ---------------------------------------------------------------- permanent buttons
  const homeBtn = bubbleButton({ id: 'home', icon: 'home', label: 'Home', cls: 'pos-home', on: () => { saver.flush(); onHome(); } });
  const soundBtn = bubbleButton({ id: 'sound', icon: 'speaker', label: 'Sound', cls: 'pos-sound', on: () => openSoundSheet() });
  ui.append(homeBtn, soundBtn);
  function openSoundSheet() {
    const h = openDialog(ui, { title: 'Sound', cls: 'sheet', buttons: [{ id: 'close-sound', icon: 'check', label: 'Done' }], closeOnShade: true, onClose: () => { G.dialogOpen = null; } });
    const row = el('div', 'toggles');
    row.append(
      toggle({ id: 'voice', label: 'Voice', iconOn: 'voice', iconOff: 'speaker-off', on: G.save.opts.voice, set: (on) => { G.update((s) => { s.opts.voice = on; }); if (!on) voice.cancel(); } }),
      toggle({ id: 'sfx', label: 'Sound', iconOn: 'speaker', iconOff: 'speaker-off', on: G.save.opts.sound, set: (on) => { G.update((s) => { s.opts.sound = on; }); applyBed(); } }),
    );
    h.dlg.insertBefore(row, h.row);
    G.dialogOpen = h;
  }
  const applyBed = () => bed.set(G.save.opts.sound && !document.hidden, G.chapterNow || 1);
  document.addEventListener('visibilitychange', applyBed);
  G.applyBed = applyBed;

  // ---------------------------------------------------------------- screens
  G.layer = null;
  G.scene = null;
  G.screen = 'title';
  G.chapterNow = 0;
  G.info = { screen: 'transition' };
  const clearScreen = () => {
    G.scene?.destroy?.();
    G.scene = null;
    G.layer?.remove();
    G.layer = el('div', 'layer');
    ui.appendChild(G.layer);
    S.scene = null;
    ui.querySelectorAll('.shade').forEach((n) => n.remove());
    G.dialogOpen = null;
    voice.cancel();
  };
  G.newLayer = () => G.layer;

  /** Wash to ink and back around a change of screen. */
  G.go = (fn, { wash = true, ms = 350 } = {}) => {
    const run = () => { clearScreen(); G.screen = 'transition'; fn(); S.wake(); };
    if (!wash || G.first) { run(); G.first = false; return; }
    G.screen = 'transition';
    S.wash.style.transitionDuration = `${S.reduced ? 250 : ms}ms`;
    S.wash.classList.add('on');
    G.washing = true;
    later(async () => { run(); await actors.preload?.(); later(() => { S.wash.classList.remove('on'); later(() => { G.washing = false; }, (S.reduced ? 250 : ms) + 40); }, 60); }, (S.reduced ? 250 : ms) + 30);
  };
  G.first = true;

  G.setPlace = (place, opts = {}) => {
    S.setPlace(place, { port: S.port, phone: S.phone, reduced: S.reduced, ...opts });
    S.opts.reduced = S.reduced;
  };

  G.sceneFrame = (frameFn) => {
    S.scene = { frame: (ctx, dt, t, now) => frameFn(ctx, dt, t, now) };
  };

  // pointer hub: the stage listens, the active scene decides
  let downSeen = false;
  const pt = (e) => ({ x: e.clientX, y: e.clientY, id: e.pointerId });
  let activeId = null;
  const onDown = (e) => {
    if (e.target.closest?.('button, .shade, .dlg')) return;
    if (activeId != null) return;
    activeId = e.pointerId;
    downSeen = true;
    audio.unlockFromGesture?.();
    try { S.el.setPointerCapture(e.pointerId); } catch { /* some iOS builds refuse */ }
    G.scene?.down?.(pt(e), e);
  };
  const onMove = (e) => { if (e.pointerId !== activeId) return; G.scene?.move?.(pt(e), e); };
  const onUp = (e) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    if (!downSeen) return;
    downSeen = false;
    G.scene?.up?.(pt(e), e);
  };
  S.el.addEventListener('pointerdown', onDown);
  S.el.addEventListener('pointermove', onMove);
  S.el.addEventListener('pointerup', onUp);
  S.el.addEventListener('pointercancel', onUp);
  S.el.addEventListener('lostpointercapture', (e) => { if (e.pointerId === activeId) onUp(e); });
  S.el.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------------------------------------------------------------- helpers shared by screens
  G.placeKey = (chapter) => placeFor(chapter);
  G.at = () => G.save.story.at;
  G.setAt = (at) => G.update((s) => { s.story.at = { ...s.story.at, ...at }; s.story.furthest = Math.max(s.story.furthest, s.story.at.chapter); });
  G.restBg = 1;
  G.chapterOf = (id) => CHAPTERS.find((c) => c.puzzles.includes(id));
  G.position = (name) => {
    const fr = SCENES[name]?.[oriOf(S)];
    return fr;
  };
  G.rectIn = (scene, key) => { const fr = SCENES[scene]?.[oriOf(S)]?.[key]; return fr ? rectOf(fr, S.W, S.H) : null; };
  G.button = (o) => { const b = bubbleButton(o); G.layer.appendChild(b); return b; };

  G.startOpening = (chapter, item = 0) => {
    G.chapterNow = chapter;
    G.setAt({ chapter, scene: 'opening', item, puzzle: null });
    G.sitting += 0;
    const list = opening(chapter, G.save.legacy.skies);
    const id = list[item];
    if (id === RITUAL) showRitual(chapter, item); else showVignette(chapter, item);
  };

  function showVignette(chapter, item, opts = {}) {
    const list = opening(chapter, G.save.legacy.skies);
    const lineId = list[item];
    const go = () => {
      G.screen = 'vignette';
      G.chapterNow = chapter;
      G.setPlace(placeFor(chapter), { chapter, state: 'vignette', postsLit: 0 });
      actors.setup({ chapter, scene: FIRST_SCENE[chapter], mode: 'vignette', rim: rimOf(chapter) });
      actors.showWick = list.indexOf(RITUAL) < item;
      actors.wick.dim = 1;
      G.sceneFrame((ctx, dt, t, now) => { placeFor(chapter).live?.(ctx, S.W, S.H, t, S.opts); actors.frame(ctx, dt, t, now); return 'calm'; });
      G.say(lineId);
      applyBed();
      const shownAt = performance.now();
      const next = () => {
        const n = item + 1;
        G.update((s) => { s.story.at.item = n; });
        if (n >= list.length) { G.startFirstPuzzle(chapter); return; }
        // the story turns its page without washing to ink: the next scene is drawn straight away
        if (list[n] === RITUAL) showRitual(chapter, n, { wash: false }); else showVignette(chapter, n, { wash: false });
      };
      const nextBtn = G.button({ id: 'next', icon: 'next', label: 'Next', cls: 'pos-next corner', on: next, repeat: true });
      const skip = G.button({ id: 'skip', icon: 'skip', label: 'Skip', cls: 'pos-skip', on: () => { const r = list.indexOf(RITUAL); const target = r > item ? r : list.length; G.update((s) => { s.story.at.item = Math.min(target, list.length - 1); }); if (r > item) showRitual(chapter, r, { wash: false }); else G.startFirstPuzzle(chapter); }, repeat: true });
      void nextBtn; void skip;
      G.scene = {
        down() {},
        // a poke at a figure makes her glad; a tap in the open sky turns the page, but not in the first breath of a line
        up(p) {
          const inR = (q) => q && p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h;
          if (inR(actors.rect('audrey'))) { actors.react('glad'); return; }
          if (inR(actors.rect('nell'))) { actors.react('nellGlad'); return; }
          if (inR(actors.travellerRect())) return;
          if (performance.now() - shownAt > 1400) next();
        },
        info: () => ({ screen: 'vignette', chapter, steps: [{ type: 'tap', ...center(btnRect('next')) }] }),
      };
    };
    G.go(go, { wash: opts.wash ?? (G.screen !== 'vignette' && G.screen !== 'ritual') });
  }
  G.showVignette = showVignette;

  function showRitual(chapter, item, opts = {}) {
    const go = () => {
      G.screen = 'ritual';
      G.chapterNow = chapter;
      G.setPlace(placeFor(chapter), { chapter, state: 'vignette', postsLit: 0 });
      actors.setup({ chapter, scene: FIRST_SCENE[chapter], mode: 'vignette', rim: rimOf(chapter) });
      actors.showWick = false;
      const need = RITUAL_MS[chapter];
      G.say(`ch${chapter}.ritual`);
      const star = { x: S.W * 0.5, y: S.H * (S.port ? 0.46 : 0.5), r: S.H * 0.13 };
      let holding = null; let progress = 0; let shiver = 0; let softSaid = false; let woke = 0; const born = performance.now(); let lastTouch = born;
      G.sceneFrame((ctx, dt, t, now) => {
        placeFor(chapter).live?.(ctx, S.W, S.H, t, S.opts);
        actors.frame(ctx, dt, t, now);
        if (holding) progress = Math.min(1, (now - holding) / need);
        else if (!woke) progress = Math.max(0, progress - dt / 900);
        shiver = Math.max(0, shiver - dt / 600);
        const sx = star.x + Math.sin(shiver * 40) * 8 * shiver;
        const sc = 1 + 0.25 * progress + (woke ? Math.min(0.6, (now - woke) / 800) : 0);
        const fade = woke ? Math.max(0, 1 - (now - woke) / 900) : 1;
        ctx.save(); ctx.globalAlpha = fade;
        const bob = S.reduced ? 0 : Math.sin(t * 1.6) * 6;
        glow(ctx, sx, star.y + bob, star.r * (2.2 + progress), '#FFC857', 0.18 + 0.5 * progress);
        drawStar(ctx, sx, star.y + bob, star.r * sc * 0.95, { t, awake: 0.3 + 0.7 * progress, a: 0.55 + 0.45 * progress });
        drawBubbleShell(ctx, sx, star.y + bob, star.r * sc, { t, seed: 2, halo: progress });
        if (progress > 0) { ctx.strokeStyle = 'rgba(255,224,138,0.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(sx, star.y + bob, star.r * sc * 1.18, -Math.PI / 2, -Math.PI / 2 + TAU * progress); ctx.stroke(); }
        ctx.restore();
        // before the first try: a slow ring breathes round the star, and after a quiet moment a soft fingertip shows the hold
        if (!woke && !holding && progress === 0) {
          const k = 0.5 + 0.5 * Math.sin(t * 2.2);
          ctx.strokeStyle = `rgba(255,224,138,${0.25 + 0.35 * k})`; ctx.lineWidth = 3; ctx.setLineDash([2, 14]); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(sx, star.y + bob, star.r * (1.35 + 0.08 * k), t * 0.3, t * 0.3 + TAU); ctx.stroke(); ctx.setLineDash([]);
          if (now - lastTouch > 4000) {
            const c = ((now - lastTouch - 4000) % 4200) / 4200;
            const slide = Math.min(1, c / 0.4); const e = slide * slide * (3 - 2 * slide);
            const fx0 = star.x + star.r * 2.4; const fy0 = star.y + star.r * 2.2;
            const fxp = fx0 + (star.x + star.r * 0.1 - fx0) * e; const fyp = fy0 + (star.y + bob + star.r * 0.2 - fy0) * e;
            const press = c > 0.4 && c < 0.92 ? 1 : 0;
            const a = c < 0.05 ? c / 0.05 : c > 0.92 ? Math.max(0, 1 - (c - 0.92) / 0.08) : 1;
            ctx.save(); ctx.globalAlpha = 0.85 * a;
            ctx.fillStyle = press ? 'rgba(255,240,200,0.55)' : 'rgba(255,250,235,0.4)';
            ctx.beginPath(); ctx.arc(fxp, fyp, S.u * (press ? 34 : 28), 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(255,250,235,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.beginPath(); ctx.arc(fxp, fyp, S.u * (press ? 34 : 28), 0, TAU); ctx.stroke();
            ctx.restore();
          }
        }
        if (woke && now - woke > 900 && !G.ritualDone) { G.ritualDone = true; finish(); }
        return true;
      });
      const finish = () => {
        G.update((s) => { if (!s.story.woke.includes(chapter)) s.story.woke.push(chapter); });
        sfx.bell(880, { dur: 0.9, gain: 0.05 });
        actors.showWick = true;
        const list = opening(chapter, G.save.legacy.skies);
        const n = item + 1;
        G.update((s) => { s.story.at.item = n; });
        if (n >= list.length) G.startFirstPuzzle(chapter); else showVignette(chapter, n, { wash: false });
      };
      G.ritualDone = false;
      const wake = () => {
        if (woke) return;
        woke = performance.now(); holding = null;
        G.say(`ch${chapter}.woke`); sfx.bell(1174.66, { dur: 1, gain: 0.05 }); actors.react('glad');
      };
      const slip = (held) => {
        holding = null; shiver = 1; sfx.softNo();
        if (!softSaid && held < 700) { softSaid = true; G.say(`ch${chapter}.soft`); }
      };
      G.scene = {
        down(p) { lastTouch = performance.now(); if (!woke && Math.hypot(p.x - star.x, p.y - star.y) <= star.r * 1.5 + 30) { holding = performance.now(); sfx.pick(); } },
        up() {
          lastTouch = performance.now();
          if (!holding || woke) return;
          const held = performance.now() - holding;
          // the 50 ms tick may not have fired yet when the finger lifts at exactly the right moment
          if (held >= need) { wake(); return; }
          slip(held);
        },
        // the hand must stay on the star: sliding away lets it go back to sleep, gently
        move(p) { lastTouch = performance.now(); if (holding && !woke && Math.hypot(p.x - star.x, p.y - star.y) > star.r * 1.8 + 40) slip(performance.now() - holding); },
        resize() { star.x = S.W * 0.5; star.y = S.H * (S.port ? 0.46 : 0.5); star.r = S.H * 0.13; },
        update() {},
        info: () => ({ screen: 'ritual', chapter, ritualMs: need, steps: [{ type: 'hold', x: star.x, y: star.y, ms: need + 250 }] }),
      };
      // the hold completes by itself: check each frame
      const tick = setInterval(() => { if (!alive.v || G.screen !== 'ritual') { clearInterval(tick); return; } if (holding && !woke && performance.now() - holding >= need) wake(); }, 50);
      timers.add(tick);
      applyBed();
    };
    G.go(go, { wash: opts.wash ?? G.screen !== 'vignette' });
  }

  // rim light colours per chapter
  function rimOf(chapter) { return { 1: '#FFC9D8', 2: '#9FE3C8', 3: '#BCD4FF', 4: '#E8EEFF', 5: '#F6B1CC' }[chapter]; }
  G.rimOf = rimOf;

  // ---------------------------------------------------------------- puzzles
  G.startFirstPuzzle = (chapter) => {
    const ch = CHAPTERS.find((c) => c.n === chapter);
    const done = G.save.story.done;
    const id = ch.puzzles.find((p) => !done.includes(p)) || ch.puzzles[0];
    G.showPuzzle(id);
  };
  const btnRect = (id) => { const b = ui.querySelector(`[data-id="${id}"]`); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const center = (r) => (r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : { x: 0, y: 0 });
  G.btnRect = btnRect;
  G.center = center;

  /** Where the fixed buttons and the caption sit, in pixels (from the layout table): bubbles are never homed or dropped there. */
  const hudRects = () => {
    const c = fixedControls(S.W, S.H, S.insets && { l: S.insets.left, r: S.insets.right, t: S.insets.top, b: S.insets.bottom });
    const rail = c.rail; const x0 = Math.min(...rail.map((q) => q.x)); const y0 = Math.min(...rail.map((q) => q.y));
    // under a home indicator (a bottom safe-area inset) no bubble is homed either
    const strip = c.safe.b > 8 ? [{ x: 0, y: S.H - c.safe.b - 20, w: S.W, h: c.safe.b + 20 }] : [];
    return [c.home, c.sound, c.caption, { x: x0, y: y0, w: Math.max(...rail.map((q) => q.x + q.w)) - x0, h: Math.max(...rail.map((q) => q.y + q.h)) - y0 }, ...strip];
  };
  G.showPuzzle = (id, { replay = false } = {}) => {
    const def = byId(id);
    const chapter = def.ch;
    const go = () => {
      G.screen = 'puzzle';
      G.chapterNow = chapter;
      const idx = CHAPTERS.find((c) => c.n === chapter).puzzles.indexOf(id);
      const doneCount = G.save.story.done.filter((d) => byId(d)?.ch === chapter).length;
      G.setPlace(placeFor(chapter), { chapter, state: 'puzzle', puzzleId: id, postsLit: chapter === 1 ? litPosts(replay ? 99 : G.save.story.done) : 0, progress: doneCount });
      const sceneName = BOARD_SCENE(def);
      actors.setup({ chapter, scene: sceneName, mode: 'board', rim: rimOf(chapter) });
      actors.showWick = true;
      if (!replay) G.setAt({ chapter, scene: 'puzzle', puzzle: id, item: 0 });
      const saved = !replay && G.save.cur && G.save.cur.id === id ? G.save.cur.s : null;
      const ladder = createLadder();
      let board;
      let replayBack = null;
      const onChange = (s) => {
        ladder.reset();
        replayBack?.(); replayBack = null;
        actors.lastAct = performance.now();
        if (!replay) G.update((sv) => { sv.cur = { id, s: serialize(def, s) }; }, false);
      };
      const onSolved = () => solvedBeat(def, replay, board);
      const ctx0 = { S, def, state: saved ? restore(def, saved) : null, sfx, say: (x) => G.say(x), onChange, onSolved, undoPoint: () => { const r = btnRect('undo'); return r ? center(r) : null; } };
      let undone = false;
      if (def.kind === 'thread' || def.kind === 'pointer') board = createThreadBoard({ ...ctx0, actors });
      else if (def.kind === 'moon' && def.mode === 'lamp') board = createLampBoard({ ...ctx0, actors });
      else board = createCarryBoard({ ...ctx0, actors, hudRects });
      G.board = board;
      G.say(`${id}.i`);
      if (replay && !G.qa) {
        // the offer is spoken once; the instruction is back in the caption the moment she moves a piece (or after a breath)
        G.say('gen.again');
        const back = () => { if (G.screen === 'puzzle' && G.board === board && G.line?.id === 'gen.again') G.say(`${id}.i`, { speak: false }); };
        replayBack = back;
        later(back, 3600);
      }
      applyBed();
      G.sceneFrame((ctx, dt, t, now) => {
        const pl = placeFor(chapter);
        pl.live?.(ctx, S.W, S.H, t, S.opts);
        const busy = board.frame(ctx, dt, t, now);
        actors.frame(ctx, dt, t, now);
        const w = board.wick?.();
        if (w) actors.wickTo(w.x, w.y, 600, w.hop);
        const carrying = board.carrying?.();
        if (carrying && actors.audrey.state !== 'carry') actors.react('carry');
        if (!carrying && actors.audrey.state === 'carry') actors.react('idle');
        if (ladder.idleDue()) board.idleHint?.();
        return busy;
      });
      // rail: Undo, Hint, Hear
      const rail = el('div', 'rail');
      rail.append(
        bubbleButton({ id: 'undo', icon: 'undo', label: 'Undo', repeat: true, on: () => { if (board.undo()) { if (!undone) { undone = true; if (!G.undoSaid?.[chapter]) { (G.undoSaid ||= {})[chapter] = true; G.say('gen.undo'); } } } } }),
        bubbleButton({ id: 'hint', icon: 'hint', label: 'Hint', repeat: true, on: () => hintPress() }),
        bubbleButton({ id: 'hear', icon: 'hear', label: 'Hear', repeat: true, on: () => G.say(`${id}.i`) }),
      );
      G.layer.appendChild(rail);
      G.rail = rail;
      let hintPresses = 0;
      const hintPress = () => {
        const level = ladder.press();
        sfx.hint();
        hintPresses += 1;
        const how = board.hint(level);
        if (level === 1) { G.say(hintLine(id, 1)); actors.react('nellPoint', 2600); }
        else if (level === 2) G.say(hintLine(id, 2));
        else G.say('gen.h3');
        void how;
      };
      G.hintPress = hintPress;
      S.canvases.live.style.touchAction = 'none';
      G.scene = {
        down: (p) => { if (G.solvedShown) return; ladder.touch(); board.down(p); }, move: (p) => { if (!G.solvedShown) board.move(p); }, up: (p) => { if (!G.solvedShown) board.up(p); },
        resize: () => board.compute?.(),
        destroy: () => { board.destroy?.(); G.board = null; },
        info: () => {
          const st = board.step?.() || [];
          const solved = G.solvedShown;
          return { screen: solved ? 'solved' : 'puzzle', chapter, puzzleId: id, kind: def.kind, placed: board.placedCount?.() ?? 0, steps: solved ? [] : st, extra: board.rects?.() };
        },
      };
      G.solvedShown = false;
      G.hintsLevel = () => ladder.level;
      G.scene.hits = board.hits;
      mountHits(board);
    };
    G.go(go, { wash: false });
  };

  const litPosts = (done) => {
    if (done === 99) return 5;
    const has = (id) => done.includes(id);
    return has('p04') ? 5 : has('p03') ? 4 : has('p02') ? 3 : has('p01') ? 1 : 0;
  };

  function mountHits(board) {
    // accessible buttons for each bubble and socket; they are focusable and Enter or Space taps them
    const wrap = el('div', 'hits');
    G.layer.appendChild(wrap);
    const mk = new Map();
    const place = () => {
      if (!alive.v || G.board !== board) return;
      const hs = board.hits?.() || [];
      const seen = new Set();
      for (const h of hs) {
        const key = `${h.kind}${h.id}`;
        seen.add(key);
        let b = mk.get(key);
        if (!b) {
          b = el('button', 'hit');
          b.type = 'button';
          b.addEventListener('click', () => { if (h.kind === 'item') board.tapItem?.(h.id); else board.tapSocket?.(h.id); });
          wrap.appendChild(b);
          mk.set(key, b);
        }
        b.setAttribute('aria-label', h.label);
        b.style.transform = `translate(${h.x - 32}px, ${h.y - 32}px)`;
      }
      for (const [k, b] of mk) if (!seen.has(k)) { b.remove(); mk.delete(k); }
      requestAnimationFrame(() => { if (Math.random() < 0.2) place(); });
    };
    place();
    const iv = setInterval(() => { if (!alive.v || G.board !== board) { clearInterval(iv); return; } place(); }, 400);
    timers.add(iv);
  }

  function solvedBeat(def, replay, board) {
    G.solvedShown = true;
    G.rail?.remove(); G.rail = null; // Undo, Hint and Hear go at once: nothing on the board can be changed now
    G.screen = 'solved';
    sfx.solved();
    actors.react('glad', 2400);
    actors.react('travellerGlad');
    const chap = CHAPTERS.find((c) => c.n === def.ch);
    if (!replay) {
      G.update((s) => {
        if (!s.story.done.includes(def.id)) s.story.done.push(def.id);
        s.cur = null;
        const nextId = chap.puzzles.find((p) => !s.story.done.includes(p));
        s.story.at = nextId ? { ...s.story.at, scene: 'puzzle', puzzle: nextId } : { ...s.story.at, scene: 'choice', puzzle: null };
      });
    }
    board.celebrate?.();
    G.setPlace(placeFor(def.ch), { ...S.opts, postsLit: def.ch === 1 ? litPosts(replay ? 99 : G.save.story.done) : 0, state: 'puzzle', puzzleId: def.id, solved: true });
    later(() => G.say(`${def.id}.s`), 700);
    later(() => {
      if (G.screen !== 'solved') return;
      const next = bubbleButton({ id: 'next', icon: 'next', label: 'Next', cls: 'pos-next solved', repeat: true, on: () => advance(def, replay) });
      G.layer.appendChild(next);
    }, 1700);
    G.scene.info = () => ({ screen: 'solved', chapter: def.ch, puzzleId: def.id, kind: def.kind, placed: board.placedCount?.() ?? 0, steps: btnRect('next') ? [{ type: 'tap', ...center(btnRect('next')) }] : [] });
  }

  function advance(def, replay) {
    G.solvedShown = false;
    const chap = CHAPTERS.find((c) => c.n === def.ch);
    const idx = chap.puzzles.indexOf(def.id);
    if (replay) { G.showMyChapters?.(); return; }
    const nextId = chap.puzzles[idx + 1];
    if (nextId) G.showPuzzle(nextId); else G.showChoice(def.ch);
  }

  // ---------------------------------------------------------------- choice and rest
  G.showChoice = (chapter) => {
    G.setAt({ chapter, scene: 'choice', puzzle: null });
    if (chapter === 5) { buildOwn(G); return; }
    G.go(() => {
      G.screen = 'choice';
      G.chapterNow = chapter;
      G.setPlace(placeFor(chapter), { chapter, state: 'rest', postsLit: 5, rest: true });
      actors.setup({ chapter, scene: 'choice', mode: 'choice', rim: rimOf(chapter) });
      actors.showNell = false;
      G.say(`ch${chapter}.c1`);
      later(() => { if (G.screen === 'choice') G.say(`ch${chapter}.c2`); }, 2600);
      let chosen = false;
      const bub = G.rectIn('choice', 'bubble');
      const spare = { y0: bub.y + bub.h / 2 + bub.h * 0.3, born: performance.now() };
      G.sceneFrame((ctx, dt, t, now) => {
        const pl = placeFor(chapter);
        pl.live?.(ctx, S.W, S.H, t, S.opts);
        actors.frame(ctx, dt, t, now);
        const b = G.rectIn('choice', 'bubble');
        const k = Math.min(1, (now - spare.born) / 1400);
        const r = S.H * 0.13;
        const cy = b.y + b.h / 2 + (1 - k) * 80;
        glow(ctx, b.x + b.w / 2, cy, r * 2.6, '#FFC857', 0.3 * k);
        drawStar(ctx, b.x + b.w / 2, cy + Math.sin(t * 1.4) * 5, r * 0.95, { t, awake: 1, a: k });
        drawBubbleShell(ctx, b.x + b.w / 2, cy + Math.sin(t * 1.4) * 5, r, { t, seed: 4, halo: 0.8, alpha: k });
        return 'calm';
      });
      const place = (key, sub) => { const r = G.rectIn('choice', key); return { left: `${r.x + r.w / 2 - 60}px`, top: `${r.y + r.h / 2 - 70}px` }; };
      const mkBtn = (id, ic, label, key, a) => {
        const b = bubbleButton({ id, icon: ic, label, cls: 'primary', style: { position: 'absolute' }, on: () => choose(a) });
        G.layer.appendChild(b);
        const pos = () => { const r = G.rectIn('choice', key); b.style.left = `${r.x + r.w / 2 - b.offsetWidth / 2}px`; b.style.top = `${r.y + r.h / 2 - 76}px`; };
        pos();
        requestAnimationFrame(pos);
        G.scene.resize = () => { pos(); };
        resizers.push(pos);
        return b;
      };
      const resizers = [];
      G.scene = { down() {}, up() {}, resize: () => resizers.forEach((f) => f()), info: () => ({ screen: 'choice', chapter, steps: btnRect('choiceA') ? [{ type: 'tap', ...center(btnRect('choiceA')) }] : [] }) };
      mkBtn('choiceA', 'give', giveLabel(chapter), 'giveBtn', 'a');
      mkBtn('choiceB', 'up', UP_LABEL, 'upBtn', 'b');
      const choose = (a) => {
        if (chosen) return;
        chosen = true;
        sfx.choice();
        G.update((s) => { s.story.choices[`c${chapter}`] = a; s.story.rested = [...new Set([...s.story.rested, chapter])].sort(); s.story.at = { chapter, scene: 'rest', item: 0, puzzle: null }; });
        G.say(`ch${chapter}.${a === 'a' ? 'give' : 'up'}`);
        actors.react('glad');
        later(() => G.showRest(chapter), 2600);
      };
      applyBed();
    }, { wash: false });
  };

  G.showRest = (chapter, { fromMySky = false } = {}) => {
    // a visit to a chapter she has finished must not move her place in the story
    const here = G.at();
    const visit = fromMySky && !(here.scene === 'rest' && here.chapter === chapter);
    G.go(() => {
      G.screen = 'rest';
      G.chapterNow = chapter;
      G.setPlace(placeFor(chapter), { chapter, state: 'rest', postsLit: 5, rest: true, ribbons: chapter === 2 ? skyRibbons(skyModel(G.save, new Date())) : undefined });
      actors.setup({ chapter, scene: 'rest', mode: 'rest', rim: rimOf(chapter) });
      actors.showNell = true;
      if (!visit) G.setAt({ chapter, scene: 'rest', puzzle: null });
      G.say(`ch${chapter}.c3`);
      if (chapter === 5) for (const [id, ms] of [['ch5.c5', 3400], ['ch5.c6', 6600], ['ch5.c7', 9800]]) later(() => { if (G.screen === 'rest' && !G.dialogOpen) G.say(id); }, ms);
      let folded = false;
      const bar = el('div', 'restbar');
      const rb = [
        bubbleButton({ id: 'stay', icon: 'eye', label: 'Stay and look', cls: 'primary', on: () => stay() }),
        bubbleButton({ id: 'nextChapter', icon: chapter >= 5 ? 'chapters' : 'path', label: chapter >= 5 ? 'Chapters' : 'Next chapter', cls: 'primary', on: () => { if (chapter >= 5) G.showMyChapters(); else if (visit) { if (G.save.story.rested.includes(chapter + 1)) G.showRest(chapter + 1, { fromMySky: true }); else G.continueGame(); } else G.startChapter(chapter + 1); } }),
        bubbleButton({ id: 'free', icon: 'star-brush', label: 'Free play', cls: 'primary', on: () => G.showStudio() }),
      ];
      bar.append(...rb);
      G.layer.appendChild(bar);
      const back = bubbleButton({ id: 'back', icon: 'back', label: 'Back', cls: 'pos-back', on: () => { folded = false; bar.hidden = false; back.hidden = true; } });
      back.hidden = true;
      G.layer.appendChild(back);
      const stay = () => { folded = true; bar.hidden = true; back.hidden = false; };
      const made = [];
      G.sceneFrame((ctx, dt, t, now) => { placeFor(chapter).live?.(ctx, S.W, S.H, t, S.opts); drawMade(ctx, S, chapter, G.save, t, made); actors.frame(ctx, dt, t, now); return 'calm'; });
      G.scene = {
        down(p) { if (!folded) return; tapThing(p); }, up() {},
        info: () => ({ screen: 'rest', chapter, steps: chapter >= 5 || !btnRect('nextChapter') ? [] : [{ type: 'tap', ...center(btnRect('nextChapter')) }] }),
      };
      const tapThing = (p) => {
        const tr = actors.travellerRect();
        const r = (name) => actors.rect(name);
        const inR = (q) => q && p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h;
        if (inR(tr)) G.say({ who: TRAVELLERS[chapter].ids[0], text: tell('home', { name: TRAVELLERS[chapter].names }) });
        else if (inR(r('nell'))) { actors.react('nellGlad'); }
        else if (inR(r('audrey'))) actors.react('glad');
        else { const h = made.slice().reverse().find((q) => inR(q.r)); if (h) G.say({ who: 'narrator', text: h.tell }); }
      };
      // after three chapters in a sitting: a soft pause offer, once
      if (chapter >= 1 && !fromMySky) {
        G.sitting += 1;
        if (G.sitting === 3 && !G.restOffered) {
          later(() => {
            if (G.screen !== 'rest') return;
            G.restOffered = true;
            G.say('rest.offer');
            const d = openDialog(ui, { title: null, lines: [LINES['rest.offer'].text], buttons: [
              { id: 'rest', icon: 'rest', label: 'Rest', on: () => { saver.flush(); G.showTitle(); } },
              { id: 'keepgoing', icon: 'going', label: 'Keep going' },
            ], onClose: () => { G.dialogOpen = null; } });
            G.dialogOpen = d;
          }, 3200);
        }
      }
      applyBed();
    }, { wash: G.screen !== 'choice' });
  };

  G.startChapter = (chapter) => {
    // the title card: a wash to ink, the place and its traveller named, then the opening
    G.go(() => {
      G.screen = 'transition';
      const card = el('div', 'card');
      card.innerHTML = `<div class="stars"></div><h1>${PLACES[chapter]}</h1><p>${TRAVELLERS[chapter].names}</p>`;
      G.layer.appendChild(card);
      S.setPlace(placeFor(chapter), { port: S.port, phone: S.phone, reduced: S.reduced, chapter, state: 'vignette', postsLit: 0 });
      later(() => { G.startOpening(chapter, 0); }, 1500);
    }, { ms: 900 });
  };

  G.continueGame = () => {
    const at = G.save.story.at;
    const ch = at.chapter;
    G.sitting += 0;
    if (at.scene === 'opening') G.startOpening(ch, at.item);
    else if (at.scene === 'puzzle' && at.puzzle) G.showPuzzle(at.puzzle);
    else if (at.scene === 'choice') G.showChoice(ch);
    else if (at.scene === 'rest') G.showRest(ch, { fromMySky: true });
    else G.startOpening(ch, 0);
  };

  G.showTitle = () => {
    G.go(() => buildTitle(G), { wash: G.screen !== 'title' });
  };
  G.showGrownups = () => buildGrownups(G);
  G.showMySky = () => G.go(() => buildMySky(G));
  G.showStudio = (o) => G.go(() => buildStudio(G, o || {}));
  G.showGallery = (o) => G.go(() => buildGallery(G, o || {}), { wash: false });
  G.showNaming = (o) => G.go(() => buildNaming(G, o), { wash: false });
  G.voiceSay = (t) => { try { voice.cancel(); voice.speak(t, { who: 'narrator' }); } catch { /* quiet */ } };
  G.showMyChapters = () => G.go(() => buildChapters(G));

  G.newGame = () => {
    // the sentence is spoken once and shown once, in the dialog; the caption bar stays quiet
    G.say('newgame.q', { show: false });
    // the second line is only voiced (the dialog already shows it) and never outlives the dialog
    const second = later(() => { if (G.dialogOpen) G.say('newgame.keep', { show: false }); }, 2800);
    const closeUp = () => { cancelLater(second); G.dialogOpen = null; G.hideCaption(); };
    const d = openDialog(ui, {
      title: null,
      pic: `<svg class="pic" width="260" height="170" viewBox="0 0 260 170" aria-hidden="true"><defs><radialGradient id="ng1" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC857" stop-opacity=".75"/><stop offset="1" stop-color="#FFC857" stop-opacity="0"/></radialGradient><radialGradient id="ng2" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#FFF6D0"/><stop offset=".6" stop-color="#FFC768"/><stop offset="1" stop-color="#E88A3B"/></radialGradient><linearGradient id="ng3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE3F0"/><stop offset=".4" stop-color="#CDB8FF"/><stop offset=".7" stop-color="#FFC2E0"/><stop offset="1" stop-color="#FFF1A8"/></linearGradient></defs><path d="M0 150 Q60 104 130 130 T260 112 V170 H0Z" fill="#241A66"/><path d="M0 160 Q70 128 140 150 T260 138 V170 H0Z" fill="#150F42"/><circle cx="130" cy="78" r="96" fill="url(#ng1)"/><circle cx="130" cy="78" r="62" fill="rgba(205,184,255,.1)" stroke="url(#ng3)" stroke-width="5"/><path d="M92 50 A50 50 0 0 1 120 30" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><rect x="118" y="32" width="24" height="7" rx="3" fill="#C9A24A"/><ellipse cx="130" cy="78" rx="26" ry="32" fill="url(#ng2)"/><path d="M130 46 Q114 78 130 110 M130 46 Q146 78 130 110 M108 66 Q130 60 152 66" stroke="#B8651E" stroke-width="2" fill="none" opacity=".5"/><rect x="118" y="108" width="24" height="7" rx="3" fill="#C9A24A"/><path d="M125 115 l-2 12 M130 115 v14 M135 115 l2 12" stroke="#E8B04A" stroke-width="2.4"/><path d="M62 148 C70 118 92 108 112 122 C108 134 100 146 84 156 Z" fill="#E8A93B"/><path d="M198 148 C190 118 168 108 148 122 C152 134 160 146 176 156 Z" fill="#E8A93B"/><path d="M96 112 q-6 10 -2 22 M164 112 q6 10 2 22" stroke="#C8454B" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="38" cy="30" r="2.6" fill="#FFE08A"/><circle cx="224" cy="22" r="3" fill="#FFE08A"/><circle cx="206" cy="64" r="2" fill="#FFE08A"/><circle cx="52" cy="76" r="2" fill="#FFE08A"/></svg>`,
      lines: [LINES['newgame.q'].text, LINES['newgame.keep'].text],
      buttons: [
        { id: 'keepGame', icon: 'lantern', label: 'Keep my game', on: () => { closeUp(); voice.cancel(); } },
        { id: 'startAgain', icon: 'star', label: 'Start again', on: () => { closeUp(); G.replaceSave(startAgain(G.save)); G.sitting = 0; touch(true); G.showTitle(); } },
      ],
      onClose: () => { G.dialogOpen = null; },
    });
    G.dialogOpen = d;
  };

  // ---------------------------------------------------------------- the test hook
  const info = () => {
    const base = G.dialogOpen ? { screen: 'dialog', steps: [] } : (G.scene?.info?.() || { screen: G.screen, steps: [] });
    const rects = {};
    for (const b of ui.querySelectorAll('[data-id]')) { const r = b.getBoundingClientRect(); if (r.width) rects[b.dataset.id] = { x: r.left, y: r.top, w: r.width, h: r.height }; }
    const state = G.washing || base.screen === 'transition' || G.screen === 'transition' ? { screen: 'transition', steps: [] } : base;
    return {
      screen: state.screen, chapter: state.chapter ?? G.chapterNow ?? 0, puzzleId: state.puzzleId ?? null, kind: state.kind ?? null,
      done: G.save.story.done.slice(), solved: G.save.story.done.length, hasSave: hasProgress(G.save),
      placed: state.placed ?? 0, line: G.line, ritualMs: state.ritualMs ?? null, steps: state.steps || [], rects: { ...rects, ...(state.extra || {}) },
    };
  };
  const removeHook = installTestHook({ info, stage: S, qa: () => buildQa(G) });

  // first screen
  G.showTitle();
  // voice preparation: the first lines are made ready quietly
  setTimeout(() => { try { voice.prepare([LINES['title.begin'], LINES['title.back'], ...chapterVoiceIds(1).map((id) => LINES[id])].filter(Boolean).map((l) => ({ text: l.text, who: l.who }))); } catch { /* quiet */ } }, 1500);

  return {
    destroy() {
      alive.v = false;
      saver.flush();
      for (const id of timers) { clearTimeout(id); clearInterval(id); }
      document.removeEventListener('visibilitychange', onHide);
      document.removeEventListener('visibilitychange', applyBed);
      globalThis.removeEventListener('pagehide', onHide);
      bed.destroy();
      voice.cancel();
      voice.destroy();
      G.scene?.destroy?.();
      removeHook();
      S.destroy();
    },
  };
}

function buildQa(G) {
  return {
    lines: () => Object.keys(LINES),
    show(scene, arg) {
      G.qa = true;
      if (scene === 'title') G.showTitle();
      else if (scene === 'vignette') { const [c, i] = String(arg).split(':').map(Number); G.startOpening(c, i || 0); }
      else if (scene === 'board') { G.showPuzzle(arg, { replay: true }); }
      else if (scene === 'rest') G.showRest(Number(arg), { fromMySky: true });
      else if (scene === 'choice') G.showChoice(Number(arg));
      else if (scene === 'mysky') G.showMySky();
      else if (scene === 'studio') G.showStudio();
      else if (scene === 'grownups') G.showGrownups();
      else if (scene === 'chapters') G.showMyChapters();
      else if (scene === 'newgame') G.newGame();
    },
    G,
  };
}
