import { WOOD, mix } from './palette.js';

const SKY_STOPS = {
  morning: [[0, mix(WOOD.sky, WOOD.paper, 0.35)], [0.55, WOOD.paper], [1, WOOD.birch]],
  sea: [[0, mix(WOOD.sky, WOOD.paper, 0.2)], [0.62, WOOD.paper], [1, mix(WOOD.sky, WOOD.birch, 0.4)]],
  candy: [[0, mix(WOOD.clay, WOOD.paper, 0.55)], [0.5, WOOD.paper], [1, mix(WOOD.ochre, WOOD.birch, 0.45)]],
  night: [[0, mix(WOOD.walnut, WOOD.sky, 0.35)], [0.55, mix(WOOD.walnut, WOOD.sky, 0.15)], [1, WOOD.walnut]],
  snow: [[0, mix(WOOD.sky, WOOD.paper, 0.25)], [0.5, WOOD.paper], [1, WOOD.birch]],
};

const seed = (n) => {
  let a = n >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
};

/**
 * Each world's painted backdrop. Motion comes from game time, so a pause
 * holds still. Reduced motion keeps the shapes and skips the travel.
 */
export function createBackdrop(ctx, { still = false } = {}) {
  const rng = seed(20260926);
  const clouds = [
    { x: 0.14, y: 0.16, s: 1, v: 6 },
    { x: 0.62, y: 0.22, s: 0.82, v: 4 },
    { x: 0.4, y: 0.42, s: 1.05, v: 5 },
  ];
  const flakes = Array.from({ length: 22 }, () => ({
    x: rng(),
    y: rng(),
    r: 2.2 + rng() * 2.4,
    fall: 16 + rng() * 18,
    sway: 8 + rng() * 12,
    phase: rng() * Math.PI * 2,
  }));
  const stars = Array.from({ length: 18 }, () => ({
    x: rng(),
    y: rng() * 0.72,
    r: 1.4 + rng() * 1.8,
    speed: 0.6 + rng() * 0.8,
    phase: rng() * Math.PI * 2,
  }));
  const grads = new Map();
  let base = 1;

  function skyGradient(world, h) {
    const key = `${world}:${Math.round(h)}`;
    let grad = grads.get(key);
    if (!grad) {
      grad = ctx.createLinearGradient(0, 0, 0, h);
      for (const [at, color] of SKY_STOPS[world] || SKY_STOPS.morning) grad.addColorStop(at, color);
      grads.set(key, grad);
      if (grads.size > 16) grads.delete(grads.keys().next().value);
    }
    return grad;
  }

  function cloud(x, y, scale) {
    ctx.fillStyle = mix(WOOD.walnut, WOOD.paper, 0.82);
    ctx.globalAlpha = base * 0.18;
    const blobs = [[0, 10, 36], [-30, 16, 24], [32, 16, 26], [-6, -4, 22]];
    for (const [ox, oy, r] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x + ox * scale, y + oy * scale + 8, r * scale, r * 0.62 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = base * 0.92;
    ctx.fillStyle = WOOD.paper;
    for (const [ox, oy, r] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x + ox * scale, y + oy * scale, r * scale, r * 0.7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = base * 0.55;
    ctx.fillStyle = WOOD.birch;
    ctx.beginPath();
    ctx.ellipse(x - 8 * scale, y + 6 * scale, 22 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = base;
  }

  function drift(item, w, time) {
    const span = 1.6;
    let x = (item.x + (item.v * time) / Math.max(w, 1) + 0.3) % span;
    if (x < 0) x += span;
    return (x - 0.3) * w;
  }

  function sun(x, y, r) {
    ctx.fillStyle = mix(WOOD.walnut, WOOD.ochre, 0.7);
    ctx.globalAlpha = base * 0.16;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.15, r * 1.15, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = base;
    const grad = ctx.createRadialGradient(x - r * 0.28, y - r * 0.3, r * 0.1, x, y, r);
    grad.addColorStop(0, WOOD.paper);
    grad.addColorStop(0.45, WOOD.ochre);
    grad.addColorStop(1, mix(WOOD.ochre, WOOD.walnut, 0.35));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function hill(w, h, rise, fill, shade) {
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.5, h - rise - 18, w, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, h + 8);
    ctx.quadraticCurveTo(w * 0.5, h - rise, w, h + 8);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = base * 0.22;
    ctx.strokeStyle = WOOD.walnut;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i += 1) {
      const y = h - rise * (0.32 + i * 0.14);
      const x0 = w * (0.18 + (i % 2) * 0.36);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.quadraticCurveTo(x0 + 46, y - 5, x0 + 92, y + 2);
      ctx.stroke();
    }
    ctx.globalAlpha = base;
  }

  function bands(cx, cy, radius) {
    const colors = [WOOD.clay, WOOD.ochre, WOOD.sage, WOOD.sky];
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    colors.forEach((color, index) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.globalAlpha = base * 0.9;
      ctx.arc(cx, cy, radius - index * 18, Math.PI, 0);
      ctx.stroke();
    });
    ctx.globalAlpha = base;
  }

  function tree(x, ground, size) {
    ctx.fillStyle = mix(WOOD.oak, WOOD.walnut, 0.25);
    ctx.fillRect(x - 6, ground - size * 0.28, 12, size * 0.28);
    ctx.fillStyle = WOOD.sage;
    for (let i = 0; i < 3; i += 1) {
      const top = ground - size * (0.95 - i * 0.24);
      const half = size * (0.22 + i * 0.1);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + half, top + size * 0.32);
      ctx.lineTo(x - half, top + size * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = mix(WOOD.sage, WOOD.paper, 0.45);
      ctx.beginPath();
      ctx.moveTo(x, top + 4);
      ctx.lineTo(x + half * 0.35, top + size * 0.16);
      ctx.lineTo(x - half * 0.35, top + size * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = WOOD.sage;
    }
  }

  const painters = {
    morning(w, h, time, move) {
      sun(w * 0.78, h * 0.16, 46);
      bands(w * 0.5, h * 1.02, Math.min(w * 0.42, 280));
      hill(w, h, h * 0.16, mix(WOOD.sage, WOOD.birch, 0.35), mix(WOOD.sage, WOOD.walnut, 0.25));
      for (const item of clouds) cloud(drift(item, w, move), item.y * h * 0.7, item.s);
    },
    sea(w, h, time, move) {
      const horizon = h * 0.62;
      sun(w * 0.22, horizon - 10, 40);
      for (const item of clouds.slice(0, 2)) cloud(drift(item, w, move), item.y * h * 0.55, item.s);
      ctx.fillStyle = mix(WOOD.sky, WOOD.paper, 0.35);
      ctx.fillRect(0, horizon, w, h - horizon);
      ctx.fillStyle = WOOD.sky;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 36);
      for (let x = 0; x <= w + 20; x += 20) {
        ctx.lineTo(x, horizon + 28 + Math.sin(x / 70 + move * 0.7) * 6);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = mix(WOOD.sky, WOOD.walnut, 0.28);
      ctx.beginPath();
      ctx.moveTo(0, horizon + 78);
      for (let x = 0; x <= w + 24; x += 24) {
        ctx.lineTo(x, horizon + 70 + Math.sin(x / 90 - move * 0.5) * 8);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    },
    candy(w, h, time, move) {
      sun(w * 0.8, h * 0.14, 36);
      for (const item of clouds) cloud(drift(item, w, move), item.y * h * 0.62, item.s * 0.9);
      hill(w, h, h * 0.2, mix(WOOD.clay, WOOD.birch, 0.4), mix(WOOD.clay, WOOD.walnut, 0.3));
      const ground = h - h * 0.04;
      [0.12, 0.86].forEach((at, index) => {
        const x = w * at;
        const stick = h * (index ? 0.16 : 0.12);
        ctx.fillStyle = WOOD.birch;
        ctx.fillRect(x - 5, ground - stick, 10, stick);
        ctx.beginPath();
        ctx.arc(x, ground - stick, index ? 28 : 22, 0, Math.PI * 2);
        ctx.fillStyle = index ? WOOD.sky : WOOD.clay;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 6, ground - stick - 6, 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 239, 228, 0.55)';
        ctx.fill();
      });
    },
    night(w, h, time, move) {
      hill(w, h, h * 0.18, mix(WOOD.walnut, WOOD.sky, 0.2), WOOD.walnut);
      sun(w * 0.2, h * 0.2, 28);
      for (const star of stars) {
        const alpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
        ctx.globalAlpha = base * alpha;
        ctx.fillStyle = WOOD.paper;
        ctx.beginPath();
        ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = base;
      cloud(drift(clouds[1], w, move), h * 0.34, 0.9);
    },
    snow(w, h, time, move) {
      sun(w * 0.78, h * 0.14, 34);
      for (const item of clouds.slice(0, 2)) cloud(drift(item, w, move), item.y * h * 0.55, item.s);
      hill(w, h, h * 0.14, WOOD.paper, mix(WOOD.sky, WOOD.birch, 0.4));
      tree(w * 0.12, h - h * 0.08, h * 0.2);
      tree(w * 0.88, h - h * 0.06, h * 0.24);
      ctx.fillStyle = WOOD.paper;
      for (const flake of flakes) {
        const y = ((flake.y * (h + 16) + flake.fall * move) % (h + 16)) - 8;
        const x = flake.x * w + Math.sin(move * 0.8 + flake.phase) * flake.sway;
        ctx.globalAlpha = base * 0.85;
        ctx.beginPath();
        ctx.arc(x, y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = base;
    },
  };

  return {
    draw(world, w, h, time, alpha = 1) {
      base = alpha;
      ctx.save();
      ctx.globalAlpha = base;
      ctx.fillStyle = skyGradient(world, h);
      ctx.fillRect(0, 0, w, h);
      (painters[world] || painters.morning)(w, h, time, still ? 0 : time);
      ctx.restore();
      base = 1;
    },
  };
}
