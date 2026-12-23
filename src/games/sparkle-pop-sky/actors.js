// Audrey, Nell, Wick and the travellers in a scene. Sizes and places come from the layout rectangles; poses
// react to what she does (carrying, a fit, a long quiet). Everything is drawn from cached sprites.
import { SCENES, oriOf, rect as rectOf } from './layout.js';
import { boatSprite, childSprite, drawSprite, drawWick, nellSprite, onSpriteReady, parentsSprite, sledgeSprite, tristanSprite, whenReady } from './art/characters.js';
import { TAU } from './art/util.js';
import { drawPerch } from './art/perch.js';

const BOARD_SCENE = { 1: 'bond', 2: 'lens', 3: 'thread', 4: 'moonOrder', 5: 'bridge' };

export function sceneName(kindOrChapter) { return BOARD_SCENE[kindOrChapter] || kindOrChapter; }

export function createActors(S) {
  const A = {
    scene: 'bond', chapter: 1, mode: 'board', rim: '#FFC9D8', rimN: '#FFC9D8',
    audrey: { state: 'idle', until: 0 }, nell: { state: 'idle', until: 0, blinkAt: 0 }, traveller: { state: 'idle' },
    wick: { x: 0, y: 0, vx: 0, vy: 0, target: null, hop: 0, mode: 'wand', alpha: 1, dim: 1, spin: 0 },
    showAudrey: true, showNell: true, showTraveller: true, showWick: true, audreyBack: false,
    lastAct: performance.now(),
  };
  onSpriteReady(() => S.wake());

  const O = () => oriOf(S);
  const R = (name) => {
    const sc = SCENES[A.scene]?.[O()];
    const fr = sc?.[name];
    const r = fr ? rectOf(fr, S.W, S.H) : null;
    // on the valley's resting scene Nell sits right of the first bridge lamp, so no lamp is hidden behind her
    if (r && name === 'nell' && A.chapter === 5 && A.mode === 'rest' && O() === 'L') return { ...r, x: r.x + S.W * 0.13 };
    return r;
  };
  A.rect = R;

  A.setup = ({ chapter, scene, mode = 'board', rim, rimN } = {}) => {
    A.showAudrey = true; A.showNell = true; A.showTraveller = true; A.showWick = true;
    if (chapter) A.chapter = chapter;
    if (scene) A.scene = scene;
    A.mode = mode;
    if (rim) A.rim = rim;
    A.rimN = rimN || rim || A.rim;
    A.audrey.state = 'idle';
    A.traveller.state = mode === 'rest' || mode === 'choice' ? 'glad' : 'idle';
    A.wick.mode = 'wand';
    A.lastAct = performance.now();
  };
  A.react = (what, ms = 1600) => {
    const now = performance.now();
    A.lastAct = now;
    if (what === 'glad') { A.audrey.state = 'glad'; A.audrey.until = now + ms; A.wick.spin = now + 600; }
    else if (what === 'carry') { A.audrey.state = 'carry'; A.audrey.until = 0; }
    else if (what === 'idle') { A.audrey.state = 'idle'; A.audrey.until = 0; }
    else if (what === 'wonder') { A.audrey.state = 'wonder'; A.audrey.until = now + ms; }
    else if (what === 'thinking') { A.audrey.state = 'thinking'; A.audrey.until = now + ms; }
    else if (what === 'travellerGlad') A.traveller.state = 'glad';
    else if (what === 'nellPoint') { A.nell.state = 'pointing'; A.nell.until = now + ms; }
    else if (what === 'nellGlad') { A.nell.state = 'glad'; A.nell.until = now + ms; }
    S.wake();
  };
  A.wickTo = (x, y, ms = 2400, hop = false) => { A.wick.target = { x, y, until: performance.now() + ms, hop }; };

  const dpr = () => S.dpr;
  const hp = (r) => r.h * 0.98;
  const sprites = () => {
    const out = [];
    const a = R('audrey');
    if (a && A.showAudrey) out.push(['audrey', a]);
    return out;
  };
  A.preload = async () => {
    A.frame(null, 0, 0, performance.now(), true);
    await Promise.race([whenReady(), new Promise((r) => setTimeout(r, 900))]);
  };

  const tipOf = (a, h) => {
    const k = h / 380;
    return { x: a.x + a.w / 2 + 107 * k, y: a.y + a.h - 405 * k };
  };

  A.frame = (ctx, dt, t, now, dry = false) => {
    const rim = A.rim;
    const draw = (sp, x, y, o) => { if (!dry) drawSprite(ctx, sp, x, y, o); };
    // travellers and Nell are behind Audrey in the picture
    const tr = A.showTraveller ? travellerRect() : null;
    if (tr) {
      // the boat, the sledge and the parents are drawn from the width of their place, so on story and resting pages they are given more
      const vs = A.mode === 'vignette' && A.chapter !== 4 ? 1.22 : (A.mode === 'rest' || A.mode === 'choice') && A.chapter !== 4 && A.chapter !== 5 && !S.port ? 1.35 : 1;
      const h = hp(tr) * vs;
      const cx = tr.x + tr.w / 2 - (A.chapter === 5 && !S.port ? S.W * 0.025 : 0); const fy = tr.y + tr.h;
      const bob = S.reduced ? 0 : Math.sin(t * 1.7) * 0.004;
      // a traveller waiting while she thinks looks thoughtful too
      const st = A.traveller.state === 'glad' ? 'glad' : A.mode === 'board' && now - A.lastAct > 14000 ? 'thinking' : 'idle';
      let sp = null;
      const d = dpr();
      switch (A.chapter) {
        case 1: sp = childSprite('mia', st, h, d, A.rim); break;
        case 2: sp = boatSprite(Math.min(h, tr.w * 0.58 * vs), d, A.rim); break;
        case 3: sp = sledgeSprite(Math.min(h, tr.w * 0.62 * vs), d, A.rim); break;
        case 4: sp = tristanSprite(st, h, d, A.rim); break;
        default: sp = parentsSprite(Math.min(h, tr.w * 0.9 * vs), d, A.rim);
      }
      if (sp) draw(sp, cx, fy, { scale: 1 + bob });
    }
    const n = A.showNell ? R('nell') : null;
    if (n) {
      if (A.nell.until && now > A.nell.until) { A.nell.state = 'idle'; A.nell.until = 0; }
      if (now > A.nell.blinkAt) { A.nell.blinkAt = now + 4000 + Math.random() * 3000; A.nell.blink = now + 150; }
      const st = A.nell.state !== 'idle' ? A.nell.state : now < (A.nell.blink || 0) ? 'blink' : 'idle';
      const sp = nellSprite(st, n.h * 1.02, dpr(), A.rimN);
      if (!dry) drawPerch(ctx, n.x + n.w / 2, n.y + n.h + 4, { chapter: A.chapter, W: S.W, H: S.H, port: S.port, phone: S.phone, t });
      if (sp) draw(sp, n.x + n.w / 2, n.y + n.h + 4, {});
    }
    const a = A.showAudrey ? R('audrey') : null;
    let tip = null;
    if (a) {
      if (A.audrey.until && now > A.audrey.until) { A.audrey.state = 'idle'; A.audrey.until = 0; }
      if (A.audrey.state === 'idle' && now - A.lastAct > 20000) A.audrey.state = 'thinking';
      const h = hp(a) * (A.mode === 'vignette' ? 1.22 : 1);
      const sp = childSprite('audrey', A.audrey.state, h, dpr(), rim);
      const bob = S.reduced ? 0 : Math.sin(t * 1.6) * 0.006;
      // on a story page she steps a little left so her wand never reaches Nell's perch
      const ax = a.x + a.w / 2 - (A.mode === 'vignette' && !S.port ? S.W * 0.025 : 0);
      if (sp) draw(sp, ax, a.y + a.h, { scale: 1 + bob });
      tip = tipOf({ ...a, x: ax - a.w / 2 }, h);
    }
    // Wick
    if (A.showWick) {
      const w = A.wick;
      if (w.target && now > w.target.until) w.target = null;
      const tx = w.target ? w.target.x : tip ? tip.x : S.W * 0.5;
      const ty = w.target ? w.target.y : tip ? tip.y - 8 : S.H * 0.2;
      const hover = S.reduced ? 0 : Math.sin(t * 2.1) * 5;
      const k = 1 - Math.exp(-6 * Math.min(0.05, dt / 1000 || 0.016));
      if (!w.init) { w.x = tx; w.y = ty; w.init = true; }
      w.x += (tx - w.x) * k;
      w.y += (ty + hover - w.y) * k;
      let hop = 0;
      if (w.target?.hop) hop = -Math.abs(Math.sin(t * 5)) * 18;
      const r = Math.max(14, S.H * 0.03);
      if (!dry) {
        if (w.target && A.carryLine) { /* a thin line of light to the bubble */ }
        drawWick(ctx, w.x, w.y + hop, r, { t, state: now < w.spin ? 'spin' : 'idle', dim: w.dim, alpha: w.alpha });
      }
    }
    A.tip = tip;
    return true;
  };

  function travellerRect() {
    const sc = SCENES[A.scene]?.[O()];
    if (!sc) return null;
    if (A.scene === 'choice' && (A.chapter === 2 || A.chapter === 3 || A.chapter === 5)) return { x: S.W * 0.68, y: S.H * 0.7, w: S.W * 0.31, h: S.H * 0.22 };
    // on the story page the two children on the sledge have the whole snowy bank to the left
    if (A.mode === 'vignette' && A.chapter === 3 && O() === 'L') return { x: S.W * 0.05, y: S.H * 0.6, w: S.W * 0.3, h: S.H * 0.32 };
    const name = sc.traveller ? 'traveller' : sc.boat ? 'boat' : sc.travellers ? 'travellers' : sc.tristan ? 'tristan' : sc.parents ? 'parents' : null;
    const r = name ? R(name) : null;
    // Tristan's bike reaches far to the left: on the resting scene he stands higher up the meadow, so it clears the three buttons
    if (r && A.chapter === 4 && (A.mode === 'rest' || A.mode === 'choice') && O() === 'L') return { ...r, y: r.y - S.H * 0.12 };
    return r;
  }
  A.travellerRect = travellerRect;
  void sprites; void TAU;
  return A;
}
