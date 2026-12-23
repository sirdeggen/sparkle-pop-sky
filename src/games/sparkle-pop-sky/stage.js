// The stage: four stacked canvases (sky, slow, land, live) and a DOM layer above them.
// sky and land are painted once per place and size; slow (half resolution) redraws a few times a
// second for twinkle, aurora and mist; live redraws every frame while something moves and
// idles at about twelve frames a second. Every loop stops while the page is hidden.
import { CHART, orient, rect } from './layout.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createStage(root) {
  const el = document.createElement('div');
  el.className = 'sps-stage';
  const mk = (name) => { const c = document.createElement('canvas'); c.className = `cv cv-${name}`; el.appendChild(c); return c; };
  const sky = mk('sky');
  const slow = mk('slow');
  const land = mk('land');
  const live = mk('live');
  const ui = document.createElement('div');
  ui.className = 'sps-ui';
  const wash = document.createElement('div');
  wash.className = 'sps-wash';
  el.append(ui, wash);
  root.appendChild(el);

  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  el.appendChild(probe);

  const ctx = { sky: sky.getContext('2d'), slow: slow.getContext('2d'), land: land.getContext('2d'), live: live.getContext('2d') };
  const mq = globalThis.matchMedia ? globalThis.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const S = {
    el, ui, wash, canvases: { sky, slow, land, live }, ctx,
    W: 0, H: 0, dpr: 1, u: 1, port: false, phone: false, insets: { top: 0, right: 0, bottom: 0, left: 0 },
    reduced: Boolean(mq && mq.matches),
    place: null, opts: {}, t: 0, scene: null, hidden: false,
  };
  let paintTimer = null;
  let skyDirty = true;
  let landDirty = true;
  let lastSlow = 0;
  let lastLive = 0;
  let busyUntil = 0;
  let raf = 0;
  let last = performance.now();
  let alive = true;
  const listeners = new Set();

  function measure() {
    const r = root.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width));
    const H = Math.max(1, Math.round(r.height));
    const cs = getComputedStyle(probe);
    S.insets = { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
    const cap = W > 1366 ? 1.5 : 2;
    const dpr = Math.min(globalThis.devicePixelRatio || 1, cap);
    if (W === S.W && H === S.H && dpr === S.dpr) return false;
    S.W = W; S.H = H; S.dpr = dpr;
    S.port = H > W;
    S.phone = Math.min(W, H) < 500;
    S.u = clamp(Math.min(W, H) / 768, 0.62, 1.4);
    for (const [name, c] of Object.entries(S.canvases)) {
      const k = name === 'slow' ? 0.5 : 1;
      c.width = Math.round(W * dpr * k);
      c.height = Math.round(H * dpr * k);
      c.style.width = `${W}px`;
      c.style.height = `${H}px`;
    }
    return true;
  }

  function paintStatic() {
    const { W, H, dpr, place, opts } = S;
    if (!place) return;
    if (skyDirty) {
      const c = ctx.sky;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      place.sky(c, W, H, opts);
      skyDirty = false;
    }
    if (landDirty) {
      const c = ctx.land;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      place.land(c, W, H, opts);
      landDirty = false;
    }
  }

  function repaintSoon(delay = 120) {
    skyDirty = true; landDirty = true;
    clearTimeout(paintTimer);
    paintTimer = setTimeout(() => { paintStatic(); S.wake(); }, delay);
  }

  S.setPlace = (place, opts = {}, { immediate = true } = {}) => {
    S.place = place;
    S.opts = opts;
    skyDirty = true; landDirty = true;
    if (immediate && S.W) paintStatic();
    S.wake();
  };
  S.repaint = () => { skyDirty = true; landDirty = true; if (S.W) paintStatic(); S.wake(); };
  S.wake = (ms = 1500) => { busyUntil = Math.max(busyUntil, performance.now() + ms); };
  S.on = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  S.zones = () => {
    const phone = Math.min(S.W, S.H) < 500;
    const key = phone ? 'phone' : orient(S.W, S.H);
    return { chart: rect(CHART[key], S.W, S.H) };
  };
  S.rect = (fr) => rect(fr, S.W, S.H);
  S.clear = () => { ctx.live.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); ctx.live.clearRect(0, 0, S.W, S.H); };

  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (S.hidden) return;
    const busy = now < busyUntil;
    if (!busy && now - lastLive < (S.calm ? 33 : 80)) return;
    const dt = Math.min(50, now - last);
    last = now;
    lastLive = now;
    S.t += S.reduced ? 0 : dt / 1000;
    if (now - lastSlow > 66) {
      lastSlow = now;
      if (S.place?.slow && S.W) {
        const c = ctx.slow;
        c.setTransform(S.dpr * 0.5, 0, 0, S.dpr * 0.5, 0, 0);
        c.clearRect(0, 0, S.W, S.H);
        S.place.slow(c, S.W, S.H, S.t, S.opts);
      }
    }
    if (S.scene?.frame) {
      ctx.live.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      ctx.live.clearRect(0, 0, S.W, S.H);
      const keep = S.scene.frame(ctx.live, dt, S.t, now);
      S.calm = keep === 'calm';
      if (keep === true) busyUntil = Math.max(busyUntil, now + 120);
    }
    for (const fn of listeners) fn(dt);
  }

  const onVis = () => { S.hidden = document.hidden; last = performance.now(); if (!S.hidden) S.wake(); };
  document.addEventListener('visibilitychange', onVis);
  const onResize = () => { if (measure()) { repaintSoon(); S.wake(); for (const fn of listeners) fn(0, 'resize'); } };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
  ro?.observe(root);
  globalThis.addEventListener('resize', onResize);
  const onMq = () => { S.reduced = Boolean(mq.matches); S.wake(); };
  mq?.addEventListener?.('change', onMq);
  measure();
  raf = requestAnimationFrame(frame);

  S.destroy = () => {
    alive = false;
    cancelAnimationFrame(raf);
    clearTimeout(paintTimer);
    document.removeEventListener('visibilitychange', onVis);
    globalThis.removeEventListener('resize', onResize);
    mq?.removeEventListener?.('change', onMq);
    ro?.disconnect();
    el.remove();
  };
  S.wash.addEventListener('transitionend', () => {});
  return S;
}
