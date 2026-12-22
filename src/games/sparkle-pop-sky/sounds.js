import { withMix } from '../../sound.js';
import { PENTATONIC, comboNote } from './journey.js';

/**
 * What a pop is allowed to sound like.
 * A tap still inside the last note adds nothing, so a flurry cannot stack.
 * A quick follow-up is one soft note. A rested tap is a note plus a quiet overtone.
 */
export function popNotes(step, sinceMs) {
  if (!(sinceMs >= 48)) return [];
  const freq = PENTATONIC[comboNote(step)];
  if (sinceMs < 140) return [{ freq, dur: 0.12, gain: 0.046, type: 'sine' }];
  return [
    { freq, dur: 0.16, gain: 0.068, type: 'sine', slideTo: freq * 0.86 },
    { freq: freq * 2, dur: 0.08, gain: 0.016, type: 'triangle' },
  ];
}

function makeNoise(ctx) {
  const dur = 0.06;
  const rate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(rate * dur));
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    const env = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * env * env;
  }
  return buffer;
}

/** Pop Sky's voices. Every note goes through the shared mixer, and a flurry stays small. */
export function createPopSounds(audio, now = () => globalThis.performance?.now?.() ?? Date.now()) {
  let lastPop = -Infinity;
  let lastKnock = -Infinity;
  let noise = null;

  const tone = (freq, dur, type, gain, delay = 0, slideTo = 0) => {
    audio?.tone?.({ freq, dur, type, gain, delay, slideTo });
  };

  const woodTap = (gain, freq = 480) => {
    withMix(audio, (ctx, dest, time) => {
      if (!noise || noise.sampleRate !== (ctx.sampleRate || 44100)) noise = makeNoise(ctx);
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, time);
      filter.Q.setValueAtTime(0.8, time);
      const amp = ctx.createGain();
      const peak = Math.max(0.0001, gain);
      amp.gain.setValueAtTime(peak, time);
      amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
      src.connect(filter);
      filter.connect(amp);
      amp.connect(dest);
      src.start(time);
      src.stop(time + 0.08);
    });
  };

  const phrase = (freqs, { dur = 0.18, gain = 0.04, step = 0.09, type = 'sine' } = {}) => {
    freqs.forEach((freq, index) => {
      tone(freq, dur, type, gain, index * step);
    });
  };

  return {
    pop(step) {
      const t = now();
      const notes = popNotes(step, t - lastPop);
      if (!notes.length) return;
      lastPop = t;
      if (notes.length > 1) woodTap(0.035, 520);
      for (const note of notes) tone(note.freq, note.dur, note.type, note.gain, 0, note.slideTo || 0);
    },
    /** Two beads met. Quiet, and never on top of a pop. */
    knock() {
      const t = now();
      if (t - lastKnock < 180 || t - lastPop < 110) return;
      lastKnock = t;
      woodTap(0.022, 340);
      tone(196, 0.07, 'sine', 0.03, 0, 150);
    },
    callNew() {
      if (now() - lastPop < 90) return;
      tone(784, 0.14, 'sine', 0.04);
      tone(1046.5, 0.22, 'sine', 0.036, 0.1);
    },
    lullaby() {
      [523.25, 440, 392, 329.63].forEach((freq, index) => {
        tone(freq, 0.5, 'sine', 0.04, index * 0.34);
      });
    },
    giantHit(left) {
      const base = 180 + (3 - left) * 40;
      woodTap(0.04, 280);
      tone(base, 0.2, 'sine', 0.06, 0, base * 1.35);
    },
    giantPop() {
      woodTap(0.045, 240);
      phrase([196, 392, 523.25], { dur: 0.22, gain: 0.045, step: 0.08 });
    },
    wand() {
      phrase([880, 1174.66, 1567.98], { dur: 0.14, gain: 0.032, step: 0.06 });
    },
    split() {
      phrase([659.25, 880], { dur: 0.12, gain: 0.04, step: 0.05, type: 'triangle' });
    },
    hop(index) {
      const freq = PENTATONIC[index % PENTATONIC.length] / 2;
      tone(freq, 0.16, 'sine', 0.045, 0, freq * 1.08);
    },
    gold() {
      phrase([523.25, 659.25, 784], { dur: 0.18, gain: 0.04, step: 0.06, type: 'triangle' });
    },
    /** The sky is finished. Three quiet notes, not a fanfare. */
    done() {
      phrase([523.25, 659.25, 784], { dur: 0.28, gain: 0.042, step: 0.11 });
    },
  };
}
