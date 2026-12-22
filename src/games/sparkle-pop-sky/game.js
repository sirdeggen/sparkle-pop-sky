import { svgDataUrl } from '../../art/friends.js';
import { clampFrame, ease } from '../../kit/motion.js';
import { portrait } from '../../kit/wood.js';
import { bindPress } from '../../press.js';
import { createVoice } from '../../sound.js';
import { AGAIN, BIG_STAR, CLOSE, FREE, HOME, JAR, MAP, NEXT, STAR, WORLD_ICONS } from './art.js';
import { BUBBLE_COLORS, WOOD } from './colors.js';
import { createBackdrop } from './decor.js';
import { createFloat, densityFor } from './float.js';
import { FRIEND_IDS, skyFriendSvg } from './friends.js';
import './game.css';
import {
  HUNT_STEP,
  applyPop,
  comboStep,
  createGoal,
  goalFraction,
  goalTarget,
  hitResult,
  isUnlocked,
  loadProgress,
  nextHuntColor,
  nextSkyIndex,
  pickSpawn,
  saveProgress,
  spawnPlan,
  splitSpawns,
  wandTargets,
  worldStars,
} from './journey.js';
import {
  MAX_PARTICLES,
  ROUND_MS,
  actionGate,
  clearLaneX,
  fillLevel,
  goalFillLevel,
  hitBubble,
  maxBubblesForHeight,
  nextSpawnDelay,
  paradeHit,
  paradeY,
  pickSpawnX,
  touchesZone,
} from './physics.js';
import { CLASSIC, SKIES, SPECIALS, WORLDS, skiesOfWorld, skyIndexById } from './skies.js';
import { createPopSounds } from './sounds.js';
import { GIANT_HEART, buildSprites } from './sprites.js';

const POP_TIME = 0.2;
const WORLD_FADE = 0.8;
const MINI_R = 42;
const ZONE_PAD = 10;
const STEER_AHEAD = 240;
const HUES = Object.fromEntries(BUBBLE_COLORS.map((color) => [color.id, color]));
const SPECIAL_HUES = {
  gold: { mid: WOOD.ochre, deep: WOOD.walnut },
  rainbow: { mid: WOOD.clay, deep: WOOD.sage },
  wand: { mid: WOOD.clay, deep: WOOD.sky },
  sleepy: { mid: WOOD.sky, deep: WOOD.walnut },
  giant: { mid: WOOD.birch, deep: WOOD.oak },
};
const COLOR_WORD = {
  pink: 'Pink',
  lilac: 'Lilac',
  peach: 'Peach',
  mint: 'Mint',
  sky: 'Sky',
  lemon: 'Lemon',
};
const FRIEND_WORD = {
  unicorn: 'unicorn',
  star: 'star',
  heart: 'heart',
  cupcake: 'cupcake',
  rainbow: 'rainbow',
  flower: 'flower',
  butterfly: 'butterfly',
  moon: 'moon',
  fish: 'fish',
  lollipop: 'lollipop',
  owl: 'owl',
  penguin: 'penguin',
};
const SPECIAL_LINE = {
  gold: 'A gold bead.',
  rainbow: 'A rainbow bead.',
  wand: 'The little wand.',
  sleepy: 'The sleepy moon.',
  giant: 'The big bead.',
};
const HIDE_FRIEND = new Set(['wand', 'sleepy']);

export function mount(root, { audio, onHome }) {
  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  let storage = null;
  try {
    storage = window.localStorage;
  } catch {
    storage = null;
  }
  const progress = loadProgress(storage);
  const sounds = createPopSounds(audio);
  const modeButtons = `
    <button class="color-mode ps-mode" data-mode="colors" type="button" aria-label="Color hunt">
      <span class="mini-bubbles" aria-hidden="true"><i></i><i></i><i></i></span>
      <span>Colors</span>
    </button>
    <button class="color-mode ps-mode" data-mode="free" type="button" aria-label="Pop for as long as you like">
      <span class="ps-mode-icon" aria-hidden="true">${FREE}</span>
      <span>Free</span>
    </button>
  `;

  root.innerHTML = `
    <section class="screen" data-game="sparkle-pop-sky">
      <canvas class="sky" aria-hidden="true"></canvas>
      <div class="jar-wrap" aria-hidden="true">
        <div class="jar-cloud"></div>
        <div class="jar-lip"></div>
        <div class="jar">
          <div class="jar-fill"></div>
          <div class="jar-friends"></div>
          <div class="jar-shine"></div>
        </div>
      </div>
      <div class="timer" hidden>
        <div class="pips">
          ${Array.from({ length: 6 }, () => `<span class="pip out">${STAR}</span>`).join('')}
        </div>
        <div class="bar"><div class="bar-fill"></div></div>
      </div>
      <div class="ps-meter" hidden aria-hidden="true">
        <div class="ps-meter-bar"><div class="ps-meter-fill"></div></div>
        <span class="ps-meter-star">${BIG_STAR}</span>
      </div>
      <div class="color-call" hidden aria-hidden="true">
        <div class="color-orb"></div>
        <div class="ps-dots"></div>
      </div>
      <div class="ps-intro" hidden aria-hidden="true">
        <div class="ps-intro-card">
          <div class="ps-intro-pic"></div>
          <div class="ps-intro-count"></div>
        </div>
      </div>
      <div class="splash">
        <div class="splash-card">
          <p class="game-kicker">Pop Sky</p>
          <div class="ps-stage">
            <button class="play-heart" type="button" aria-label="Play the next sky">
              <span class="ps-audrey"></span>
              <span class="play-label">Tap to play</span>
              <span class="ps-heart-badge" aria-hidden="true"></span>
            </button>
          </div>
          <div class="ps-modes">${modeButtons}</div>
        </div>
      </div>
      <div class="celebrate" hidden>
        <div class="yay-block">
          <div class="ps-done-audrey" aria-hidden="true"></div>
          <div class="ps-stars" aria-hidden="true"></div>
        </div>
        <div class="ps-actions">
          <button class="again ps-again" type="button" aria-label="Again">${AGAIN}<span>Again</span></button>
          <button class="again ps-next" type="button" aria-label="Next sky">${NEXT}</button>
        </div>
      </div>
      <div class="ps-map" hidden>
        <div class="ps-map-card">
          <div class="ps-worlds"></div>
          <div class="ps-modes ps-map-modes">${modeButtons}</div>
        </div>
      </div>
      <button class="ps-map-btn" type="button" aria-label="Sky map">${MAP}</button>
      <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
    </section>
  `;

  const screen = root.querySelector('.screen');
  const canvas = screen.querySelector('.sky');
  const ctx = canvas.getContext('2d', { alpha: false });
  const jar = screen.querySelector('.jar');
  const jarWrap = screen.querySelector('.jar-wrap');
  const fillEl = screen.querySelector('.jar-fill');
  const jarFriends = screen.querySelector('.jar-friends');
  const timerEl = screen.querySelector('.timer');
  const pips = [...screen.querySelectorAll('.pip')];
  const barFill = screen.querySelector('.bar-fill');
  const meterEl = screen.querySelector('.ps-meter');
  const meterFill = screen.querySelector('.ps-meter-fill');
  const callEl = screen.querySelector('.color-call');
  const orbEl = screen.querySelector('.color-orb');
  const dotsEl = screen.querySelector('.ps-dots');
  const intro = screen.querySelector('.ps-intro');
  const introPic = screen.querySelector('.ps-intro-pic');
  const introCount = screen.querySelector('.ps-intro-count');
  const splash = screen.querySelector('.splash');
  const playBtn = screen.querySelector('.play-heart');
  const heartBadge = screen.querySelector('.ps-heart-badge');
  const celebrateEl = screen.querySelector('.celebrate');
  const starsEl = screen.querySelector('.ps-stars');
  const doneAudrey = screen.querySelector('.ps-done-audrey');
  const againBtn = screen.querySelector('.ps-again');
  const nextBtn = screen.querySelector('.ps-next');
  const mapEl = screen.querySelector('.ps-map');
  const worldsEl = screen.querySelector('.ps-worlds');
  const mapBtn = screen.querySelector('.ps-map-btn');
  const homeBtn = screen.querySelector('.home-btn');

  const friendImages = {};
  const friendUrls = {};
  for (const id of FRIEND_IDS) {
    friendUrls[id] = svgDataUrl(skyFriendSvg(id));
    const image = new Image();
    image.onload = () => {
      friendImages[id] = image;
    };
    image.src = friendUrls[id];
  }
  const friendUrl = (id) => friendUrls[id] || svgDataUrl(skyFriendSvg(id));

  const art = buildSprites();
  const { sprites } = art;
  for (const id of Object.keys(sprites)) {
    const url = art.url(id);
    if (url) screen.style.setProperty(`--ps-${id}`, `url("${url}")`);
  }
  const backdrop = createBackdrop(ctx, { still: reduced });
  const voice = createVoice({ audio, game: 'sparkle-pop-sky' });
  voice.prepare([
    { text: 'Fill the jar.', who: 'audrey' },
    { text: 'Pink.', who: 'audrey' },
    { text: 'Pop any bead.', who: 'audrey' },
    { text: 'The jar is full.', who: 'mommy' },
  ]);
  screen.querySelector('.ps-audrey').innerHTML = portrait('audrey', { id: 'ps-play-audrey' });
  doneAudrey.innerHTML = portrait('audrey', { id: 'ps-done-audrey' });
  screen.querySelector('.game-kicker').after(heartBadge);
  const stage = screen.querySelector('.ps-stage');
  const doll = (id) => {
    const el = document.createElement('span');
    el.className = 'ps-doll';
    el.dataset.who = id;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = portrait(id, { id: `ps-doll-${id}` });
    return el;
  };
  stage.insertBefore(doll('daddy'), playBtn);
  stage.insertBefore(doll('mia'), stage.firstChild);
  const mommy = doll('mommy');
  playBtn.after(mommy);
  mommy.after(doll('luke'));

  let roundMs = ROUND_MS;
  if (import.meta.env.DEV) {
    const custom = Number(new URLSearchParams(location.search).get('round'));
    if (custom > 0) roundMs = custom * 1000;
  }

  const bubbles = [];
  const particles = [];
  const rings = [];
  const tumblers = [];
  const floaters = [];
  const parade = [];
  const collected = [];
  const met = [];
  const later = [];
  const pointers = new Map();

  let viewW = 1;
  let viewH = 1;
  let phase = 'splash';
  let mode = 'sky';
  let skyIndex = nextSkyIndex(progress);
  let sky = SKIES[skyIndex];
  let goal = createGoal(sky.goal);
  let plan = spawnPlan(sky, goal);
  let worldId = sky.world;
  let prevWorld = null;
  let worldBlend = 1;
  let huntColor = 'pink';
  let huntGot = 0;
  let remaining = roundMs;
  let lastLit = -1;
  let spawnWait = 0.35;
  let sinceSpecial = 0;
  let combo = 0;
  let lastPopAt = -10;
  let slowT = 0;
  let jarLevel = 7;
  let orbKey = '';
  let newStar = -1;
  let zones = [];
  let time = 0;
  let last = 0;
  let raf = 0;
  let alive = true;
  let clearSplashGesture = () => {};
  let gate = actionGate(0);
  let actionsAwake = false;
  let float = null;
  let unbump = () => {};
  let shelfCenter = 0;

  function press(el, fn) {
    bindPress(el, (event) => {
      if (!alive) return;
      audio.unlockFromGesture();
      fn(event);
    });
  }

  function schedule(delay, fn) {
    const at = time + delay;
    let index = later.length;
    while (index > 0 && later[index - 1].at > at) index -= 1;
    later.splice(index, 0, { at, fn });
  }

  function runLater() {
    while (later.length && later[0].at <= time) {
      const item = later.shift();
      item.fn();
    }
  }

  function resize() {
    viewW = Math.max(1, screen.clientWidth);
    viewH = Math.max(1, screen.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const bubble of bubbles) {
      bubble.baseX = clamp(bubble.baseX, bubble.r + 4, Math.max(bubble.r + 4, viewW - bubble.r - 4));
    }
    float?.resize(viewW, viewH);
    refreshZones();
  }

  /** Home, the map button and the call orb are no-pop corners: bubbles drifting there float home. */
  function refreshZones() {
    const base = screen.getBoundingClientRect();
    const next = [];
    const add = (el) => {
      if (!el || el.hidden || el.closest('[hidden]')) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      next.push({
        left: rect.left - base.left,
        top: rect.top - base.top,
        right: rect.right - base.left,
        bottom: rect.bottom - base.top,
      });
    };
    add(homeBtn);
    add(mapBtn);
    add(callEl);
    add(playBtn);
    for (const button of splash.querySelectorAll('.color-mode')) add(button);
    if (dotsEl.childElementCount) add(dotsEl);
    zones = next;
  }

  const observer = new ResizeObserver(() => resize());
  observer.observe(screen);
  resize();
  float = createFloat(viewW, viewH);
  unbump = float.onContact((pair) => {
    const a = pair.bodyA?.plugin?.kind;
    const b = pair.bodyB?.plugin?.kind;
    if (a === 'bead' && b === 'bead') sounds.knock();
  });

  function say(text, who = 'audrey') {
    if (!text) return;
    voice.cancel();
    voice.speak(text, { who });
  }

  function sayGoal(def) {
    if (!def) return;
    if (def.kind === 'jar') say('Fill the jar.');
    else if (def.kind === 'color') say(`${COLOR_WORD[def.colors[0]] || 'This color'}.`);
    else if (def.kind === 'friend') say(`Find the ${FRIEND_WORD[def.friend] || 'friend'}.`);
    else if (def.kind === 'special') say(SPECIAL_LINE[def.special]);
  }

  function eventPos(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onPointerDown(event) {
    if (!alive) return;
    audio.unlockFromGesture();
    if (event.target.closest('button') || !mapEl.hidden) return;
    const pos = eventPos(event);
    if (phase === 'celebrate') {
      if (event.cancelable) event.preventDefault();
      const pal = paradeHit(parade, pos.x, pos.y, roadY(), time);
      if (pal) hop(pal);
      return;
    }
    if (phase === 'splash') {
      if (!hitBubble(bubbles, pos.x, pos.y)) return;
      beginFromSplash(() => startSky(skyIndex, { keep: true }), event);
    }
    if (phase !== 'play' && phase !== 'finish') return;
    if (event.cancelable) event.preventDefault();
    pointers.set(event.pointerId, pos);
    try {
      screen.setPointerCapture(event.pointerId);
    } catch {
      // Some iOS builds reject capture; move events still arrive on the element.
    }
    tryPop(pos.x, pos.y, false);
  }

  function onPointerMove(event) {
    if (!pointers.has(event.pointerId)) return;
    if (phase !== 'play' && phase !== 'finish') return;
    const pos = eventPos(event);
    pointers.set(event.pointerId, pos);
    tryPop(pos.x, pos.y, true);
  }

  function onPointerEnd(event) {
    pointers.delete(event.pointerId);
  }

  // Every finger during the party counts, even one a button is ignoring.
  function onAnyDown() {
    if (phase === 'celebrate') gate.tap(performance.now());
  }

  screen.addEventListener('pointerdown', onAnyDown, true);
  screen.addEventListener('pointerdown', onPointerDown, { passive: false });
  screen.addEventListener('pointermove', onPointerMove, { passive: false });
  screen.addEventListener('pointerup', onPointerEnd);
  screen.addEventListener('pointercancel', onPointerEnd);
  screen.addEventListener('lostpointercapture', onPointerEnd);

  function beginFromSplash(start, event) {
    audio.unlockFromGesture();
    clearSplashGesture();
    if (event && event.type === 'pointerdown') {
      const pointerId = event.pointerId;
      const onUp = (upEvent) => {
        if (upEvent.pointerId !== pointerId) return;
        clearSplashGesture();
        audio.unlockFromGesture();
      };
      const onCancel = (cancelEvent) => {
        if (cancelEvent.pointerId !== pointerId) return;
        clearSplashGesture();
      };
      clearSplashGesture = () => {
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        clearSplashGesture = () => {};
      };
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    }
    start();
  }

  press(playBtn, (event) => {
    if (phase !== 'splash') return;
    beginFromSplash(() => startSky(skyIndex, { keep: true }), event);
  });
  for (const button of screen.querySelectorAll('.ps-mode')) {
    press(button, (event) => {
      const kind = button.dataset.mode === 'colors' ? 'colors' : 'free';
      if (phase === 'splash') {
        beginFromSplash(() => startClassic(kind, { keep: true }), event);
        return;
      }
      if (mapEl.hidden) return;
      startClassic(kind);
    });
  }
  press(againBtn, () => {
    if (phase !== 'celebrate' || !gate.awake(performance.now())) return;
    if (mode === 'sky') startSky(skyIndex);
    else startClassic(mode);
  });
  press(nextBtn, () => {
    if (phase !== 'celebrate' || mode !== 'sky' || !gate.awake(performance.now())) return;
    if (skyIndex + 1 >= SKIES.length) {
      openMap();
      return;
    }
    startSky(skyIndex + 1);
  });
  press(mapBtn, () => {
    if (phase === 'play' || phase === 'finish') return;
    if (mapEl.hidden) openMap();
    else closeMap();
  });
  press(homeBtn, () => onHome());

  orbEl.addEventListener('animationend', (event) => {
    if (event.animationName === 'ding' || event.animationName === 'swap') {
      orbEl.classList.remove('ding', 'swap');
    }
  });
  intro.addEventListener('animationend', (event) => {
    if (!event.animationName.startsWith('ps-intro')) return;
    intro.hidden = true;
    intro.classList.remove('go');
  });
  meterEl.addEventListener('animationend', () => meterEl.classList.remove('bump'));

  function onVisibility() {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      return;
    }
    if (alive && !raf) raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', onVisibility);

  function setWorld(id, instant = false) {
    if (id === worldId) return;
    prevWorld = instant ? null : worldId;
    worldBlend = instant || reduced ? 1 : 0;
    worldId = id;
    screen.dataset.world = id;
  }

  function activeGoal() {
    if (mode === 'sky') return goal;
    if (mode === 'colors') {
      return { kind: 'color', colors: [huntColor], each: HUNT_STEP, total: HUNT_STEP, got: huntGot };
    }
    return null;
  }

  function currentPlan() {
    if (mode === 'sky') return plan;
    return { palette: CLASSIC.colors, friends: CLASSIC.friends, rates: CLASSIC.rates, maxSpecials: 2 };
  }

  function showSplash() {
    phase = 'splash';
    mode = 'sky';
    skyIndex = nextSkyIndex(progress);
    sky = SKIES[skyIndex];
    goal = createGoal(sky.goal);
    plan = spawnPlan(sky, goal);
    setWorld(sky.world, true);
    screen.dataset.world = sky.world;
    heartBadge.innerHTML = WORLD_ICONS[sky.world] || '';
    splash.hidden = false;
    mapBtn.hidden = false;
    fillEl.style.height = `${jarLevel}%`;
    refreshZones();
    seedSky(true);
  }

  function resetRound(keep) {
    later.length = 0;
    particles.length = 0;
    rings.length = 0;
    tumblers.length = 0;
    floaters.length = 0;
    parade.length = 0;
    collected.length = 0;
    met.length = 0;
    jarFriends.replaceChildren();
    jarLevel = 7;
    fillEl.classList.add('ps-still');
    fillEl.style.height = `${jarLevel}%`;
    void fillEl.offsetHeight;
    fillEl.classList.remove('ps-still');
    jarWrap.classList.remove('is-full');
    celebrateEl.hidden = true;
    celebrateEl.classList.remove('is-awake');
    actionsAwake = false;
    screen.classList.remove('is-celebrate');
    splash.hidden = true;
    intro.hidden = true;
    closeMap();
    mapBtn.hidden = true;
    meterEl.classList.remove('is-full', 'bump');
    combo = 0;
    lastPopAt = -10;
    slowT = 0;
    sinceSpecial = 0;
    spawnWait = 0.2;
    newStar = -1;
    orbKey = '';
    float?.clearDolls();
    if (keep) {
      for (const bubble of bubbles) {
        if (bubble.state === 'float') float?.push(bubble, bubble.vx || 0, -70);
      }
    } else {
      for (const bubble of bubbles) if (bubble.state === 'float') fadeOut(bubble, 2.6);
    }
  }

  function startSky(index, { keep = false } = {}) {
    mode = 'sky';
    skyIndex = clamp(index, 0, SKIES.length - 1);
    sky = SKIES[skyIndex];
    goal = createGoal(sky.goal);
    plan = spawnPlan(sky, goal);
    setWorld(sky.world);
    resetRound(keep);
    phase = 'play';
    timerEl.hidden = true;
    meterEl.hidden = false;
    paintMeter();
    paintCall(true);
    refreshZones();
    if (!keep) seedSky(false);
    showIntro();
    sayGoal(sky.goal);
    schedule(0.45, () => sounds.callNew());
  }

  function startClassic(kind, { keep = false } = {}) {
    mode = kind;
    goal = null;
    resetRound(keep);
    phase = 'play';
    timerEl.hidden = true;
    meterEl.hidden = true;
    if (kind === 'colors') {
      huntColor = nextHuntColor('', floatingColors(), CLASSIC.colors);
      huntGot = 0;
      say(`${COLOR_WORD[huntColor]}.`);
    } else {
      say('Pop any bead.');
    }
    paintCall(true);
    refreshZones();
    if (!keep) seedSky(false);
  }

  /** Bubbles still low enough to pop, or with `all`, every bubble in the sky. */
  function floatingInfo(all = false) {
    const out = [];
    for (const bubble of bubbles) {
      if (bubble.state !== 'float' || (!all && bubble.y < viewH * 0.28)) continue;
      out.push({ color: bubble.color, friend: bubble.friend, special: bubble.special });
    }
    return out;
  }

  function floatingColors() {
    return bubbles.filter((bubble) => bubble.state === 'float' && !bubble.special).map((bubble) => bubble.color);
  }

  function countFloating() {
    let count = 0;
    for (const bubble of bubbles) if (bubble.state === 'float' && !bubble.mini) count += 1;
    return count;
  }

  function makeBubble(choice, { x, y, speed, mini = false, grow = 1 } = {}) {
    const spec = choice.special ? SPECIALS[choice.special] : null;
    const r = mini ? MINI_R : spec ? spec.r : 52 + Math.random() * 14;
    const bx = x ?? pickSpawnX(viewW, r, bubbles, viewH);
    const heavy = spec && (spec.id === 'giant' || spec.id === 'sleepy');
    const bubble = {
      x: bx,
      y: y ?? viewH + r + 6,
      r,
      baseR: r,
      color: choice.color,
      friend: choice.friend,
      special: choice.special || null,
      hp: spec?.hp || 1,
      state: 'float',
      speed: speed ?? (spec ? spec.speed : 48 + Math.random() * 30),
      wobblePhase: Math.random() * Math.PI * 2,
      wobble: heavy ? 6 : 10 + Math.random() * 12,
      freq: heavy ? 0.6 + Math.random() * 0.3 : 1.2 + Math.random() * 0.9,
      baseX: bx,
      vx: 0,
      popT: 0,
      fade: 1,
      fadeRate: 1.8,
      hitT: 0,
      graceT: 0,
      grow,
      mini,
      angle: 0,
      density: densityFor(choice.special),
      restitution: heavy ? 0.28 : 0.62,
    };
    bubbles.push(bubble);
    float?.adopt(bubble);
    return bubble;
  }

  function spawnBubble() {
    const floating = countFloating();
    const choice = pickSpawn({
      ...currentPlan(),
      goal: activeGoal(),
      floating: floatingInfo(),
      onScreen: floatingInfo(true),
      sinceSpecial,
    });
    sinceSpecial = choice.special ? 0 : sinceSpecial + 1;
    const spec = choice.special ? SPECIALS[choice.special] : null;
    let speed;
    if (phase === 'splash') speed = spec ? spec.speed * 0.8 : 34 + Math.random() * 30;
    else speed = (spec ? spec.speed : 48 + Math.random() * 30) + (!spec && floating <= 2 ? 20 : 0);
    makeBubble(choice, { speed });
  }

  /**
   * Six bubbles to start a sky. A special goal's own bubble starts low and
   * beside the goal card, with the whole sky still to rise through, and every
   * seed starts in a lane that floats past the corner buttons.
   */
  function seedSky(onSplash) {
    const count = Math.min(6, maxBubblesForHeight(viewH));
    const target = goalTarget(activeGoal());
    const hunted = mode === 'sky' && target && target.kind === 'special' ? target.special : null;
    const lead = hunted ? 5 : 2;
    for (let i = 0; i < count; i += 1) {
      let choice = pickSpawn({
        ...currentPlan(),
        goal: activeGoal(),
        floating: floatingInfo(),
        specials: false,
      });
      if (i === lead) {
        if (hunted) {
          const spec = SPECIALS[hunted];
          choice = { special: hunted, color: hunted, friend: spec.friend || choice.friend };
        } else if (onSplash || Math.random() < 0.5) {
          choice = { special: 'gold', color: 'gold', friend: choice.friend };
        }
      }
      const spec = choice.special ? SPECIALS[choice.special] : null;
      const r = spec ? spec.r : 56;
      let x;
      let y;
      if (onSplash) {
        x = viewW * (i % 2 === 0 ? 0.2 : 0.8);
        y = viewH * [0.3, 0.5, 0.78][Math.floor(i / 2) % 3];
      } else {
        x = viewW * (0.2 + (i % 3) * 0.3);
        y = viewH * (0.36 + Math.floor(i / 3) * 0.24);
      }
      y += (Math.random() - 0.5) * 30;
      const min = r + 4;
      const max = Math.max(min, viewW - r - 4);
      x = clearLaneX({ x: clamp(x, min, max), y, reach: r * 0.8 + 28 }, zones, {
        min,
        max,
        pad: ZONE_PAD,
        ahead: STEER_AHEAD + r,
      });
      const bubble = makeBubble(choice, {
        x,
        y,
        speed: onSplash ? 30 + Math.random() * 20 : undefined,
        grow: onSplash ? 1 : 0,
      });
      if (bubble.special) sinceSpecial = 0;
    }
  }

  function fadeOut(bubble, rate = 1.8) {
    if (bubble.state !== 'float') return;
    bubble.state = 'fade';
    bubble.fade = 1;
    bubble.fadeRate = rate;
    float?.drop(bubble);
  }

  function tryPop(x, y, fromMove) {
    const bubble = hitBubble(bubbles, x, y);
    if (!bubble) return;
    if (fromMove && bubble.graceT > 0) return;
    const result = hitResult(bubble, fromMove);
    if (result === 'ignore') return;
    if (result === 'hit') {
      hitGiant(bubble);
      return;
    }
    popBubble(bubble);
  }

  function hitGiant(bubble) {
    bubble.hp -= 1;
    bubble.hitT = 1;
    bubble.r = bubble.baseR * (1 - 0.08 * (SPECIALS.giant.hp - bubble.hp));
    sounds.giantHit(bubble.hp);
    burst(bubble.x, bubble.y + bubble.r * 0.4, SPECIAL_HUES.giant, false, 8);
    rings.push({ x: bubble.x, y: bubble.y, r: bubble.r * 0.8, life: 1, color: '#ffffff' });
  }

  function hueOf(bubble) {
    return bubble.special ? SPECIAL_HUES[bubble.special] : HUES[bubble.color] || HUES.pink;
  }

  function popBubble(bubble) {
    if (bubble.state !== 'float') return;
    bubble.state = 'pop';
    bubble.popT = 0;
    float?.drop(bubble);
    const spec = bubble.special ? SPECIALS[bubble.special] : null;
    combo = comboStep(combo, time - lastPopAt);
    lastPopAt = time;
    sounds.pop(combo);
    burst(bubble.x, bubble.y, hueOf(bubble), Boolean(spec));
    rings.push({ x: bubble.x, y: bubble.y, r: bubble.r * 0.8, life: 1, color: hueOf(bubble).mid });
    if (rings.length > 16) rings.shift();

    const value = spec ? spec.value : 1;
    let toJar = true;
    if (phase === 'play' && mode === 'sky') {
      const result = applyPop(goal, { color: bubble.color, friend: bubble.friend, special: bubble.special, value });
      if (result.matched) {
        goal = result.goal;
        onGoalProgress(result);
      } else {
        toJar = false;
      }
    } else if (phase === 'play' && mode === 'colors') {
      huntPop(bubble);
    }
    met.push(bubble.friend);
    releaseFriends(bubble, value, toJar);

    if (!spec) return;
    const lively = phase === 'play' || phase === 'splash';
    if (spec.id === 'gold') {
      sounds.gold();
      starShower(bubble.x, bubble.y, 8);
    } else if (spec.id === 'giant') {
      sounds.giantPop();
      starShower(bubble.x, bubble.y, 24);
    } else if (spec.id === 'rainbow' && lively) {
      splitRainbow(bubble);
    } else if (spec.id === 'wand' && lively) {
      wandCascade(bubble);
    } else if (spec.id === 'sleepy' && lively) {
      slowT = spec.slowFor;
      sounds.lullaby();
      snooze(bubble.x, bubble.y);
    } else {
      starShower(bubble.x, bubble.y, 10);
    }
  }

  function releaseFriends(bubble, count, toJar) {
    const fill = mode === 'sky' ? goalFillLevel(goalFraction(goal)) : null;
    const { x, y, friend } = bubble;
    for (let i = 0; i < count; i += 1) {
      const go = () => {
        if (toJar) launchFriend(friend, x + (i ? (Math.random() - 0.5) * 60 : 0), y, fill);
        else floatHome(friend, x, y);
      };
      if (i === 0) go();
      else schedule(i * 0.09, go);
    }
  }

  function onGoalProgress(result) {
    paintMeter(true);
    if (goal.kind !== 'jar') dingOrb();
    if (result.done) {
      finishGoal();
      return;
    }
    if (result.stepDone) {
      sounds.callNew();
      const target = goalTarget(goal);
      if (target?.kind === 'color') say(`${COLOR_WORD[target.color]}.`);
    }
    paintCall(result.stepDone);
  }

  function huntPop(bubble) {
    if (!bubble.special && bubble.color !== huntColor) return;
    huntGot += 1;
    dingOrb();
    if (huntGot >= HUNT_STEP) {
      huntColor = nextHuntColor(huntColor, floatingColors(), CLASSIC.colors);
      huntGot = 0;
      sounds.callNew();
      say(`${COLOR_WORD[huntColor]}.`);
      paintCall(true);
      return;
    }
    paintCall(false);
  }

  function splitRainbow(bubble) {
    sounds.split();
    const minis = splitSpawns({
      palette: currentPlan().palette,
      friends: currentPlan().friends,
      goal: activeGoal(),
      count: SPECIALS.rainbow.split,
    });
    const pushes = [-170, 170, 0];
    minis.forEach((mini, index) => {
      const baby = makeBubble(
        { color: mini.color, friend: mini.friend, special: null },
        { x: bubble.x, y: bubble.y + 10, speed: 58 + Math.random() * 20, mini: true, grow: 0 },
      );
      baby.vx = pushes[index % pushes.length] * 0.55;
      baby.graceT = 0.3;
      float?.push(baby, baby.vx, -40);
    });
  }

  function wandCascade(bubble) {
    sounds.wand();
    const targets = wandTargets(bubbles, bubble.x, bubble.y, {
      max: SPECIALS.wand.cascade,
      reach: 340,
      height: viewH,
    });
    targets.forEach((target, index) => {
      const delay = 0.12 * (index + 1);
      comet(bubble.x, bubble.y, target.x, target.y, delay);
      schedule(delay, () => {
        if (target.state !== 'float') return;
        if (target.special === 'giant' && target.hp > 1) hitGiant(target);
        else popBubble(target);
      });
    });
  }

  function snooze(x, y) {
    for (let i = 0; i < 5; i += 1) {
      if (particles.length >= MAX_PARTICLES) break;
      particles.push({
        x: x + (i - 2) * 22,
        y: y - 10,
        vx: (Math.random() - 0.5) * 20,
        vy: -40 - Math.random() * 30,
        life: 1,
        decay: 0.34,
        size: 12 + Math.random() * 8,
        kind: 'z',
        color: '#ffffff',
        gravity: 0,
      });
    }
  }

  function launchFriend(id, x, y, fill) {
    if (tumblers.length >= 10) {
      addToJar(id, fill);
      return;
    }
    const target = jarTarget();
    tumblers.push({ id, t: 0, x0: x, y0: y, x1: target.x, y1: target.y, fill });
  }

  function floatHome(id, x, y) {
    if (floaters.length >= 12) floaters.shift();
    floaters.push({ id, x, y, t: 0, sway: Math.random() * Math.PI * 2 });
  }

  function jarTarget() {
    const jarRect = jar.getBoundingClientRect();
    const screenRect = screen.getBoundingClientRect();
    return {
      x: jarRect.left - screenRect.left + jarRect.width / 2,
      y: jarRect.top - screenRect.top + 16,
    };
  }

  function addToJar(id, fill) {
    collected.push(id);
    const level = fill ?? fillLevel(collected.length);
    jarLevel = Math.max(jarLevel, level);
    fillEl.style.height = `${jarLevel}%`;
    if (jarLevel >= 100) jarWrap.classList.add('is-full');
    if (jarFriends.children.length >= 12) jarFriends.firstElementChild.remove();
    const el = document.createElement('span');
    el.className = 'jar-friend';
    const slot = collected.length - 1;
    const col = slot % 3;
    const row = Math.floor(slot / 3) % 4;
    const jitterX = ((slot * 17) % 7) - 3;
    const jitterY = ((slot * 13) % 5) - 2;
    el.style.left = `${6 + col * 30 + jitterX}%`;
    el.style.bottom = `${6 + row * 22 + jitterY}%`;
    el.style.setProperty('--rot', `${slot % 2 === 0 ? -10 : 10}deg`);
    el.innerHTML = skyFriendSvg(id);
    jarFriends.appendChild(el);
    jar.classList.remove('glug');
    void jar.offsetWidth;
    jar.classList.add('glug');
  }

  function finishGoal() {
    if (phase !== 'play' || mode !== 'sky') return;
    phase = 'finish';
    slowT = 0;
    const wasDone = progress.done.has(sky.id);
    progress.done.add(sky.id);
    saveProgress(storage, progress);
    newStar = wasDone ? -1 : skiesOfWorld(sky.world).findIndex((item) => item.id === sky.id);
    meterEl.classList.add('is-full');
    callEl.hidden = true;
    dotsEl.replaceChildren();
    refreshZones();
    say('The jar is full.', 'mommy');
    const left = bubbles
      .filter((bubble) => bubble.state === 'float' && bubble.y < viewH + bubble.r && bubble.y > -bubble.r)
      .sort((a, b) => a.y - b.y)
      .slice(0, 14);
    left.forEach((bubble, index) => {
      schedule(0.3 + index * 0.09, () => {
        if (bubble.state === 'float') popBubble(bubble);
      });
    });
    schedule(0.3 + left.length * 0.09 + 0.8, beginCelebration);
  }

  function beginCelebration() {
    if (phase === 'celebrate') return;
    phase = 'celebrate';
    slowT = 0;
    later.length = 0;
    // Again and Next fade in once the fingers that finished the sky settle.
    gate = actionGate(performance.now());
    actionsAwake = false;
    celebrateEl.classList.remove('is-awake');
    pointers.clear();
    callEl.hidden = true;
    timerEl.hidden = true;
    meterEl.hidden = true;
    intro.hidden = true;
    for (const bubble of bubbles) fadeOut(bubble);
    if (mode === 'sky') {
      paintStars();
      starsEl.hidden = false;
      nextBtn.hidden = false;
      nextBtn.setAttribute('aria-label', skyIndex + 1 >= SKIES.length ? 'Sky map' : 'Next sky');
    } else {
      starsEl.hidden = true;
      nextBtn.hidden = true;
    }
    buildParade();
    layShelf();
    celebrateEl.hidden = false;
    screen.classList.add('is-celebrate');
    mapBtn.hidden = false;
    refreshZones();
    sounds.done();
  }

  function paintStars() {
    const stars = worldStars(progress, sky.world);
    starsEl.innerHTML = stars
      .map((on, index) => {
        const classes = ['ps-star'];
        if (on) classes.push('is-on');
        if (index === newStar) classes.push('is-new');
        return `<span class="${classes.join(' ')}">${BIG_STAR}</span>`;
      })
      .join('');
    const badge = document.createElement('span');
    badge.className = 'ps-stars-world';
    badge.innerHTML = WORLD_ICONS[sky.world] || '';
    starsEl.prepend(badge);
  }

  function paintMeter(bump = false) {
    meterFill.style.transform = `scaleX(${goalFraction(goal)})`;
    if (bump && !reduced) {
      meterEl.classList.remove('bump');
      void meterEl.offsetWidth;
      meterEl.classList.add('bump');
    }
  }

  function paintTimer() {
    const elapsed = clamp(1 - remaining / roundMs, 0, 1);
    barFill.style.transform = `scaleX(${elapsed})`;
    const lit = Math.min(pips.length, Math.floor(elapsed * pips.length + 0.0001));
    if (lit === lastLit) return;
    lastLit = lit;
    pips.forEach((pip, index) => {
      const wasOut = pip.classList.contains('out');
      pip.classList.toggle('out', index >= lit);
      if (index >= lit) pip.classList.remove('ps-lit');
      else if (wasOut) pip.classList.add('ps-lit');
    });
  }

  function dingOrb() {
    if (callEl.hidden) return;
    orbEl.classList.remove('swap', 'ding');
    void orbEl.offsetWidth;
    orbEl.classList.add('ding');
  }

  function paintCall(swap) {
    const target = goalTarget(activeGoal());
    if (!target || target.kind === 'jar') {
      callEl.hidden = true;
      dotsEl.replaceChildren();
      orbKey = '';
      return;
    }
    const wasHidden = callEl.hidden;
    callEl.hidden = false;
    let key;
    if (target.kind === 'color') key = `color:${target.color}`;
    else if (target.kind === 'friend') key = `friend:${target.friend}`;
    else key = `special:${target.special}`;
    if (key !== orbKey) {
      orbKey = key;
      paintPic(orbEl, target);
      swap = true;
    }
    let total;
    let lit;
    let hue;
    if (target.kind === 'color') {
      total = target.each;
      lit = target.stepGot;
      hue = HUES[target.color]?.deep || '#ff8ec8';
    } else {
      const active = activeGoal();
      total = active.total;
      lit = active.got;
      hue = WOOD.ochre;
    }
    const rebuilt = dotsEl.childElementCount !== total;
    if (rebuilt) {
      dotsEl.innerHTML = Array.from({ length: total }, () => '<i></i>').join('');
      dotsEl.classList.toggle('is-tall', total > 4);
    }
    dotsEl.style.setProperty('--dot', hue);
    [...dotsEl.children].forEach((dot, index) => dot.classList.toggle('is-lit', index < lit));
    if (swap) {
      orbEl.classList.remove('swap', 'ding');
      void orbEl.offsetWidth;
      orbEl.classList.add('swap');
    }
    if (wasHidden || rebuilt) refreshZones();
  }

  function paintPic(el, target) {
    if (target.kind === 'color') {
      el.style.backgroundImage = `var(--ps-${target.color})`;
      el.innerHTML = '';
    } else if (target.kind === 'friend') {
      el.style.backgroundImage = 'var(--ps-pearl)';
      el.innerHTML = `<img class="ps-orb-friend" src="${friendUrl(target.friend)}" alt="">`;
    } else {
      el.style.backgroundImage = `var(--ps-${target.special})`;
      el.innerHTML = '';
    }
  }

  function picHtml(def) {
    if (def.kind === 'color') {
      return `<span class="ps-pic ps-pic-colors">${def.colors
        .map((id) => `<i style="background-image: var(--ps-${id})"></i>`)
        .join('')}</span>`;
    }
    if (def.kind === 'friend') {
      return `<span class="ps-pic ps-pic-bubble" style="background-image: var(--ps-pearl)"><img src="${friendUrl(def.friend)}" alt=""></span>`;
    }
    if (def.kind === 'special') {
      return `<span class="ps-pic ps-pic-bubble" style="background-image: var(--ps-${def.special})"></span>`;
    }
    return `<span class="ps-pic ps-pic-jar">${JAR}</span>`;
  }

  function goalCount(def) {
    return def.kind === 'color' ? def.each : def.count;
  }

  function showIntro() {
    const def = sky.goal;
    introPic.innerHTML = picHtml(def);
    introCount.textContent = `× ${goalCount(def)}`;
    intro.classList.toggle('to-jar', def.kind === 'jar');
    intro.hidden = false;
    intro.classList.remove('go');
    void intro.offsetWidth;
    intro.classList.add('go');
  }

  function openMap() {
    renderMap();
    mapEl.hidden = false;
    mapBtn.innerHTML = CLOSE;
    mapBtn.classList.add('is-open');
    mapBtn.setAttribute('aria-label', 'Close the map');
  }

  function closeMap() {
    mapEl.hidden = true;
    mapBtn.innerHTML = MAP;
    mapBtn.classList.remove('is-open');
    mapBtn.setAttribute('aria-label', 'Sky map');
  }

  function renderMap() {
    const now = nextSkyIndex(progress);
    worldsEl.replaceChildren();
    for (const world of WORLDS) {
      const row = document.createElement('div');
      row.className = 'ps-world';
      row.dataset.world = world.id;
      const first = skyIndexById(skiesOfWorld(world.id)[0].id);
      if (!isUnlocked(progress, first)) row.classList.add('is-locked');
      row.innerHTML = `<span class="ps-world-badge">${WORLD_ICONS[world.id]}</span>`;
      for (const item of skiesOfWorld(world.id)) {
        const index = skyIndexById(item.id);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ps-sky';
        button.dataset.sky = item.id;
        button.setAttribute('aria-label', item.id);
        const open = isUnlocked(progress, index);
        if (progress.done.has(item.id)) button.classList.add('is-done');
        if (index === now && open) button.classList.add('is-now');
        if (item.party) button.classList.add('is-party');
        if (!open) {
          button.classList.add('is-locked');
          button.setAttribute('aria-disabled', 'true');
        }
        button.innerHTML = `${picHtml(item.goal)}<span class="ps-sky-count">${goalCount(item.goal)}</span><span class="ps-sky-star">${STAR}</span>`;
        if (open) {
          press(button, () => {
            if (mapEl.hidden) return;
            startSky(index);
          });
        }
        row.appendChild(button);
      }
      worldsEl.appendChild(row);
    }
  }

  function roadY() {
    return clamp(viewH * 0.52, 220, viewH - 210);
  }

  function hop(pal) {
    pal.hopT = 0.001;
    float?.poke(pal.body, (Math.random() - 0.5) * 40, -480);
    sounds.hop(parade.indexOf(pal));
    const y = paradeY(pal, roadY(), time) - 30;
    for (let i = 0; i < 6; i += 1) {
      if (particles.length >= MAX_PARTICLES) break;
      const angle = -Math.PI / 2 + (i - 2.5) * 0.45;
      particles.push({
        x: pal.x,
        y,
        vx: Math.cos(angle) * 110,
        vy: Math.sin(angle) * 110,
        life: 1,
        decay: 1.2,
        size: 5 + Math.random() * 3,
        kind: 'dot',
        color: i % 2 ? WOOD.clay : WOOD.ochre,
        gravity: 280,
      });
    }
  }

  function burst(x, y, hue, big, count = big ? 8 : 6) {
    for (let i = 0; i < count; i += 1) {
      if (particles.length >= MAX_PARTICLES) break;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const speed = (big ? 70 : 48) + Math.random() * 36;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.45 - 10,
        life: 1,
        decay: big ? 1.1 : 1.4,
        size: (big ? 6 : 4) + Math.random() * 2,
        kind: 'dot',
        color: i % 2 ? WOOD.paper : hue.mid,
        gravity: 360,
      });
    }
  }

  function starShower(x, y, count) {
    const n = Math.min(count, 8);
    for (let i = 0; i < n; i += 1) {
      if (particles.length >= MAX_PARTICLES) break;
      particles.push({
        x: x + (Math.random() - 0.5) * 36,
        y,
        vx: (Math.random() - 0.5) * 50,
        vy: -40 - Math.random() * 50,
        life: 1,
        decay: 0.9,
        size: 4 + Math.random() * 3,
        kind: 'dot',
        color: i % 2 ? WOOD.ochre : WOOD.birch,
        gravity: 340,
      });
    }
  }

  function comet(x0, y0, x1, y1, duration) {
    for (let i = 0; i < 3; i += 1) {
      if (particles.length >= MAX_PARTICLES) break;
      const lag = i * 0.03;
      const dur = Math.max(0.05, duration - lag);
      particles.push({
        x: x0,
        y: y0,
        vx: (x1 - x0) / dur,
        vy: (y1 - y0) / dur,
        life: 1,
        decay: 1 / dur,
        size: 10 - i * 2.5,
        kind: 'dot',
        color: i === 0 ? WOOD.paper : WOOD.ochre,
        gravity: 0,
      });
    }
  }

  function update(dt) {
    runLater();
    const pace = slowT > 0 ? SPECIALS.sleepy.slow : 1;
    if (slowT > 0) slowT = Math.max(0, slowT - dt);
    if (worldBlend < 1) worldBlend = Math.min(1, worldBlend + dt / WORLD_FADE);

    if (phase === 'splash' || phase === 'play') {
      spawnWait -= dt * pace;
      const floating = countFloating();
      const max = maxBubblesForHeight(viewH) + (mode === 'sky' && sky.party ? 1 : 0);
      if (spawnWait <= 0 && floating < max) {
        spawnBubble();
        spawnWait = phase === 'splash' ? 1.05 : nextSpawnDelay(floating + 1, max);
      }
    }

    const guard = phase !== 'celebrate' && zones.length > 0;
    const splashPace = phase === 'splash' ? 0.72 : 1;
    float?.step(dt * 1000, {
      pace: pace * splashPace,
      lift: phase !== 'celebrate',
      steer: guard ? laneFor : null,
    });
    for (let i = bubbles.length - 1; i >= 0; i -= 1) {
      const bubble = bubbles[i];
      if (bubble.grow < 1) bubble.grow = Math.min(1, bubble.grow + dt / 0.3);
      if (bubble.hitT > 0) bubble.hitT = Math.max(0, bubble.hitT - dt * 2.5);
      if (bubble.graceT > 0) bubble.graceT -= dt;
      if (bubble.state === 'float') {
        if (guard) {
          const visible = { x: bubble.x, y: bubble.y, r: bubble.r * 0.8 };
          if (zones.some((zone) => touchesZone(visible, zone, ZONE_PAD))) fadeOut(bubble, 1.4);
        }
        if (bubble.y < -bubble.r - 20 || bubble.y > viewH + bubble.r * 5) {
          float?.drop(bubble);
          bubbles.splice(i, 1);
        }
      } else if (bubble.state === 'pop') {
        bubble.popT += dt;
        if (bubble.popT >= POP_TIME) bubbles.splice(i, 1);
      } else if (bubble.state === 'fade') {
        bubble.fade -= dt * bubble.fadeRate;
        bubble.y -= 28 * dt;
        if (bubble.fade <= 0) bubbles.splice(i, 1);
      }
    }

    for (let i = tumblers.length - 1; i >= 0; i -= 1) {
      const tumbler = tumblers[i];
      tumbler.t += dt / 0.62;
      if (tumbler.t >= 1) {
        addToJar(tumbler.id, tumbler.fill);
        tumblers.splice(i, 1);
      }
    }

    for (let i = floaters.length - 1; i >= 0; i -= 1) {
      const floater = floaters[i];
      floater.t += dt / 1.3;
      floater.y -= 70 * dt;
      if (floater.t >= 1) floaters.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += particle.gravity * dt;
      particle.life -= particle.decay * dt;
      if (particle.life <= 0) particles.splice(i, 1);
    }

    for (let i = rings.length - 1; i >= 0; i -= 1) {
      rings[i].life -= dt * 1.7;
      if (rings[i].life <= 0) rings.splice(i, 1);
    }

  }

  /** A clear x for a rising bead, so the corner buttons stay easy to reach. */
  function laneFor(bubble) {
    return clearLaneX(
      { x: bubble.x, y: bubble.y, reach: bubble.r * 0.86 + 8 },
      zones,
      { min: bubble.r + 6, max: Math.max(bubble.r + 6, viewW - bubble.r - 6), pad: ZONE_PAD, ahead: STEER_AHEAD + bubble.r },
    );
  }

  function buildParade() {
    parade.length = 0;
    const defaults = ['unicorn', 'star', 'heart', 'cupcake', 'flower', 'moon'];
    const lineup = (met.length ? met.slice(-8) : defaults).slice(0, 8);
    lineup.forEach((id) => {
      parade.push({ id, x: viewW / 2, y: roadY(), bob: 0, hopT: 0, angle: 0 });
    });
  }

  /** Dolls drop onto a wooden shelf and come to rest. A tap hops one. */
  function layShelf() {
    if (!float || !parade.length) return;
    const r = 34;
    const gap = Math.max(r * 2 + 18, Math.min(104, (viewW * 0.8) / parade.length));
    const total = (parade.length - 1) * gap;
    const start = viewW / 2 - total / 2;
    shelfCenter = roadY() + 86;
    float.beginShelf({
      centerY: shelfCenter,
      width: viewW,
      pieces: parade.map((pal, index) => ({
        pal,
        x: start + index * gap,
        y: shelfCenter - 22 - r - (reduced ? 2 : 130),
        r,
      })),
    });
  }

  function isTarget(bubble, target) {
    if (bubble.state !== 'float' || phase !== 'play') return false;
    if (!target || target.kind === 'jar') return false;
    if (target.kind === 'color') return !bubble.special && bubble.color === target.color;
    if (target.kind === 'friend') return bubble.friend === target.friend;
    return bubble.special === target.special;
  }

  function draw() {
    if (prevWorld && worldBlend < 1) {
      backdrop.draw(prevWorld, viewW, viewH, time);
      backdrop.draw(worldId, viewW, viewH, time, worldBlend);
    } else {
      prevWorld = null;
      backdrop.draw(worldId, viewW, viewH, time);
    }
    if (slowT > 0) {
      ctx.fillStyle = `rgba(94, 70, 50, ${(0.08 * Math.min(1, slowT)).toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    const target = goalTarget(activeGoal());
    for (const bubble of bubbles) drawBubble(bubble, target);
    for (const ring of rings) drawRing(ring);
    for (const floater of floaters) drawFloater(floater);
    for (const tumbler of tumblers) drawTumbler(tumbler);
    for (const particle of particles) drawParticle(particle);
    if (phase === 'celebrate') drawParade();
  }

  function drawBubble(bubble, target) {
    let scale = bubble.grow < 1 ? ease.outBack(bubble.grow) : 1;
    let alpha = 1;
    if (bubble.state === 'pop') {
      const t = bubble.popT / POP_TIME;
      scale *= 1 + 0.28 * Math.sin(Math.min(1, t) * Math.PI);
      alpha = 1 - t;
    } else if (bubble.state === 'fade') {
      alpha = Math.max(0, bubble.fade);
    }
    if (bubble.hitT > 0) scale *= 1 + Math.sin(bubble.hitT * Math.PI * 3) * 0.08 * bubble.hitT;
    if (alpha <= 0 || scale <= 0) return;
    const sprite = sprites[bubble.special || bubble.color] || sprites.pink;
    const { x, y, r } = bubble;
    const diameter = r * 2 * scale;
    ctx.save();
    ctx.globalAlpha = alpha * 0.2;
    ctx.fillStyle = WOOD.walnut;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.86, r * 0.62, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(bubble.angle || 0);
    ctx.drawImage(sprite, -diameter / 2, -diameter / 2, diameter, diameter);
    ctx.rotate(-(bubble.angle || 0));
    if (!HIDE_FRIEND.has(bubble.special)) {
      const image = friendImages[bubble.friend];
      if (image) {
        const size = r * (bubble.special === 'giant' ? 0.78 : 0.86) * scale;
        ctx.drawImage(image, -size / 2, -size / 2 + r * 0.04, size, size);
      }
    }
    if (isTarget(bubble, target)) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.06 * scale, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(94, 70, 50, 0.22)';
      ctx.stroke();
    }
    ctx.restore();
    if (bubble.state === 'float') drawSpecialBits(bubble, scale);
  }

  function drawSpecialBits(bubble, scale) {
    const { x, y, r } = bubble;
    ctx.save();
    if (bubble.special === 'sleepy') {
      const t = (time * 0.45) % 1;
      ctx.globalAlpha = 1 - t;
      drawZ(x + r * 0.5 + t * 14, y - r * 0.65 - t * 28, 11 + t * 4);
    } else if (bubble.special === 'giant') {
      const reach = r * scale;
      for (let i = bubble.hp; i < SPECIALS.giant.hp; i += 1) {
        drawHeart(
          x + (i - 1) * GIANT_HEART.gap * reach,
          y + GIANT_HEART.drop * reach,
          GIANT_HEART.size * reach * 1.15,
          WOOD.paper,
        );
      }
    }
    ctx.restore();
  }

  function drawRing(ring) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ring.life);
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r + (1 - ring.life) * 40, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = ring.color;
    ctx.stroke();
    ctx.restore();
  }

  function drawTumbler(tumbler) {
    const u = ease.inOutCubic(tumbler.t);
    const cx = (tumbler.x0 + tumbler.x1) / 2;
    const cy = Math.min(tumbler.y0, tumbler.y1) - 110;
    const a = 1 - u;
    const x = a * a * tumbler.x0 + 2 * a * u * cx + u * u * tumbler.x1;
    const y = a * a * tumbler.y0 + 2 * a * u * cy + u * u * tumbler.y1;
    const image = friendImages[tumbler.id];
    if (!image) return;
    const size = 64 * (1 - 0.35 * u);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(u * 2.4);
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function drawFloater(floater) {
    const image = friendImages[floater.id];
    if (!image) return;
    const size = 60;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - floater.t) * 0.9;
    ctx.translate(floater.x + Math.sin(floater.t * 6 + floater.sway) * 16, floater.y);
    ctx.rotate(Math.sin(floater.t * 8 + floater.sway) * 0.25);
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function drawParticle(particle) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life));
    if (particle.kind === 'star') drawStar(particle.x, particle.y, particle.size, particle.color);
    else if (particle.kind === 'heart') drawHeart(particle.x, particle.y, particle.size * 2.2, particle.color);
    else if (particle.kind === 'z') drawZ(particle.x, particle.y, particle.size);
    else {
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParade() {
    const top = (shelfCenter || roadY() + 86) - 20;
    ctx.save();
    ctx.fillStyle = 'rgba(94, 70, 50, 0.16)';
    ctx.beginPath();
    ctx.ellipse(viewW / 2, top + 28, viewW * 0.38, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = WOOD.oak;
    ctx.fillRect(viewW * 0.06, top, viewW * 0.88, 22);
    ctx.fillStyle = WOOD.birch;
    ctx.fillRect(viewW * 0.08, top + 4, viewW * 0.84, 6);
    for (const pal of parade) {
      if (!Number.isFinite(pal.x)) continue;
      const y = paradeY(pal, roadY(), time);
      ctx.fillStyle = 'rgba(94, 70, 50, 0.18)';
      ctx.beginPath();
      ctx.ellipse(pal.x, top + 6, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      const image = friendImages[pal.id];
      if (!image) continue;
      ctx.save();
      ctx.translate(pal.x, y);
      ctx.rotate(pal.angle || 0);
      ctx.drawImage(image, -40, -34, 80, 80);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawStar(x, y, r, fill) {
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const outer = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const inner = outer + Math.PI / 5;
      ctx.lineTo(x + Math.cos(outer) * r, y + Math.sin(outer) * r);
      ctx.lineTo(x + Math.cos(inner) * r * 0.42, y + Math.sin(inner) * r * 0.42);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawTwinkle(x, y, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawZ(x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x - size / 2, y - size / 2);
    ctx.lineTo(x + size / 2, y - size / 2);
    ctx.lineTo(x - size / 2, y + size / 2);
    ctx.lineTo(x + size / 2, y + size / 2);
    ctx.lineWidth = Math.max(2.5, size * 0.2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }

  function drawHeart(x, y, size, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-11, -2, -8, -12, 0, -6);
    ctx.bezierCurveTo(8, -12, 11, -2, 0, 6);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function loop(now) {
    if (!alive) return;
    if (!last) last = now;
    const dt = clampFrame(now - last) / 1000;
    last = now;
    time += dt;
    update(dt);
    draw();
    if (phase === 'celebrate' && !actionsAwake && gate.awake(performance.now())) {
      actionsAwake = true;
      celebrateEl.classList.add('is-awake');
    }
    raf = requestAnimationFrame(loop);
  }

  showSplash();

  if (import.meta.env.DEV) {
    const wanted = new URLSearchParams(location.search).get('sky');
    const index = wanted ? skyIndexById(wanted) : -1;
    if (index >= 0) startSky(index);
  }

  raf = requestAnimationFrame(loop);

  if (import.meta.env.DEV) {
    window.__sparkle = {
      celebrate: beginCelebration,
      popAt(x, y) {
        tryPop(x, y, false);
      },
      swipeAt(x, y) {
        tryPop(x, y, true);
      },
      bubbles() {
        return bubbles
          .filter((bubble) => bubble.state === 'float')
          .map((bubble) => ({
            x: bubble.x,
            y: bubble.y,
            r: bubble.r,
            color: bubble.color,
            friend: bubble.friend,
            special: bubble.special,
            golden: bubble.special === 'gold',
            hp: bubble.hp,
            mini: bubble.mini,
          }));
      },
      pointerCount() {
        return pointers.size;
      },
      phase() {
        return phase;
      },
      mode() {
        return mode;
      },
      goal() {
        const active = activeGoal();
        return active ? { ...active, target: goalTarget(active), sky: mode === 'sky' ? sky.id : null } : null;
      },
      finishGoal() {
        if (mode !== 'sky' || phase !== 'play') return;
        goal = { ...goal, got: goal.total };
        paintMeter(true);
        finishGoal();
      },
      startSky(id) {
        const at = skyIndexById(id);
        if (at >= 0) startSky(at);
      },
      startClassic,
      openMap,
      progress() {
        return [...progress.done];
      },
      world() {
        return { worldId, prevWorld, worldBlend, time, slowT };
      },
      parade() {
        return parade.map((pal) => ({ id: pal.id, x: pal.x, y: paradeY(pal, roadY(), time) - 6, hopT: pal.hopT }));
      },
      spawn(special) {
        if (!SPECIALS[special]) return;
        makeBubble({ special, color: special, friend: SPECIALS[special].friend || 'star' }, { y: viewH * 0.6, x: viewW / 2 });
      },
    };
  }

  return {
    destroy() {
      alive = false;
      clearSplashGesture();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      later.length = 0;
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      screen.removeEventListener('pointerdown', onAnyDown, true);
      screen.removeEventListener('pointerdown', onPointerDown);
      screen.removeEventListener('pointermove', onPointerMove);
      screen.removeEventListener('pointerup', onPointerEnd);
      screen.removeEventListener('pointercancel', onPointerEnd);
      screen.removeEventListener('lostpointercapture', onPointerEnd);
      pointers.clear();
      unbump();
      float?.destroy();
      voice.destroy();
      if (import.meta.env.DEV) delete window.__sparkle;
      root.replaceChildren();
    },
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
