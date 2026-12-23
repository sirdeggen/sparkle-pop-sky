// Sound: a glockenspiel and celesta world in D major pentatonic, quiet, soft attacks. Everything goes through
// the shared mixer (withMix / audio.tone) and may be silent: the Sound toggle turns effects and the ambient bed off.
import { withMix } from '../../sound.js';

export const SCALE = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98, 1760];
export const MAX_GAIN = 0.08;
export const sparkNote = (k) => SCALE[Math.max(0, Math.min(8, k - 1))];
const RED = SCALE[0];
const GREEN = SCALE[2];
const BLUE = SCALE[3];
/** The chord of a light vector: each channel with any light plays its own voice. */
export const colorChord = (v) => [v[0] > 0 ? RED : 0, v[1] > 0 ? GREEN : 0, v[2] > 0 ? BLUE : 0].filter(Boolean);
export const freeNote = (height) => SCALE[Math.min(8, Math.max(0, Math.floor(height * 8.99)))];

/** At most four tones at once: the limiter drops the oldest. */
export function createLimiter(max = 4) {
  const live = [];
  return {
    take(now, dur) {
      for (let i = live.length - 1; i >= 0; i -= 1) if (live[i] <= now) live.splice(i, 1);
      const dropped = live.length >= max;
      if (dropped) live.shift();
      live.push(now + dur);
      return !dropped || true;
    },
    get size() { return live.length; },
  };
}

export function createSfx(audio, { enabled = () => true, now = () => performance.now() } = {}) {
  const limiter = createLimiter(4);
  let lastFree = -1e9;
  const tone = (o) => {
    if (!enabled()) return;
    const gain = Math.min(MAX_GAIN, o.gain ?? 0.04);
    limiter.take(now() + (o.delay || 0) * 1000, (o.dur || 0.2) * 1000);
    audio.tone?.({ type: 'sine', ...o, gain });
  };
  /** A glass bell: the fundamental, a 2.76x partial and a 5.4x partial, soft attack. */
  const bell = (freq, { dur = 0.6, gain = 0.045, delay = 0, soft = false } = {}) => {
    tone({ freq, dur, gain, delay });
    if (!soft) {
      tone({ freq: freq * 2.76, dur: dur * 0.5, gain: gain * 0.18, delay });
      tone({ freq: freq * 5.4, dur: dur * 0.3, gain: gain * 0.05, delay });
    }
  };
  const api = {
    bell,
    pick() { tone({ freq: 880, dur: 0.08, gain: 0.04, slideTo: 906 }); },
    spark(k, delay = 0) { bell(sparkNote(k), { dur: 0.14, gain: 0.05, delay, soft: true }); },
    full() { [0, 2, 4].forEach((i, n) => bell(SCALE[i], { dur: 0.5, gain: 0.05, delay: n * 0.12 })); tone({ freq: 146.83, dur: 0.9, gain: 0.03, delay: 0.1 }); },
    light(v) { colorChord(v).forEach((f) => bell(f, { dur: 0.5, gain: 0.035 })); },
    lensClick(v) { colorChord(v).forEach((f) => bell(f, { dur: 0.6, gain: 0.035 })); tone({ freq: 1760, dur: 0.25, gain: 0.02, slideTo: 2093, delay: 0.2 }); },
    softNo() { tone({ freq: 196, dur: 0.2, gain: 0.03, slideTo: 180 }); },
    threadStar(k) {
      if (!enabled()) return;
      const f = SCALE[(k * 2) % 9];
      tone({ freq: f, dur: 0.32, gain: 0.04 });
      tone({ freq: f * 1.0035, dur: 0.32, gain: 0.015 });
    },
    stuck() { bell(659.25, { dur: 0.3, gain: 0.025, soft: true }); bell(523.25, { dur: 0.3, gain: 0.025, delay: 0.12, soft: true }); },
    bloom(n) { for (let i = 0; i < Math.min(n, 8); i += 1) bell(SCALE[i % 9], { dur: 0.25, gain: 0.03, delay: i * 0.06, soft: true }); [0, 2, 3].forEach((i) => tone({ freq: SCALE[i], dur: 1.2, gain: 0.03, delay: 0.5 })); },
    moonMatch(i) { bell(SCALE[i % 9], { dur: 0.6, gain: 0.045 }); },
    lamp(frac) { tone({ freq: 196 + frac * 196, dur: 0.12, gain: 0.02 }); },
    hint() { [1318.51, 1760, 1987.77].forEach((f, i) => tone({ freq: f, dur: 0.12, gain: 0.02, delay: i * 0.04 })); },
    solved() { [0, 2, 4, 5, 7].forEach((i, n) => bell(SCALE[i], { dur: 0.7, gain: 0.05, delay: n * 0.11 })); },
    choice() { tone({ freq: 293.66, dur: 0.6, gain: 0.04 }); },
    button() { tone({ freq: 880, dur: 0.06, gain: 0.02 }); },
    /** A free-play bubble opens: pitch follows height. A tap within 140 ms of the last adds no sound. */
    freeBubble(height) {
      const t = now();
      if (t - lastFree < 140) { lastFree = t; return false; }
      lastFree = t;
      bell(freeNote(height), { dur: 0.7, gain: 0.045 });
      return true;
    },
  };
  return api;
}

/** The quiet bed: two detuned sines through a low-pass, a chapter flavour on top. Off with Sound. */
export function createBed(audio) {
  let nodes = null;
  let timer = null;
  let want = false;
  let chapter = 1;
  const roots = { 1: 146.83, 2: 110, 3: 123.47, 4: 98, 5: 146.83 };
  function start() {
    if (nodes || !want) return;
    withMix(audio, (ctx, dest) => {
      if (nodes || !want) return;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.018, ctx.currentTime + 2);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 0.03;
      lg.gain.value = 250;
      lfo.connect(lg);
      lg.connect(lp.frequency);
      const root = roots[chapter] || 146.83;
      const oscs = [[root, -4], [root, 4], [root * 1.5, 0]].map(([f, c]) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        o.detune.value = c;
        o.connect(lp);
        o.start();
        return o;
      });
      lp.connect(gain);
      gain.connect(dest);
      lfo.start();
      nodes = { ctx, gain, oscs, lfo };
    });
  }
  function stop() {
    if (!nodes) return;
    const { ctx, gain, oscs, lfo } = nodes;
    nodes = null;
    try {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      setTimeout(() => { oscs.forEach((o) => { try { o.stop(); } catch { /* ended */ } }); try { lfo.stop(); } catch { /* ended */ } }, 800);
    } catch { /* closed */ }
  }
  return {
    set(on, ch = chapter) {
      want = on;
      if (ch !== chapter) { chapter = ch; if (nodes) { stop(); } }
      if (on) start(); else stop();
    },
    destroy() { want = false; stop(); clearTimeout(timer); },
  };
}
