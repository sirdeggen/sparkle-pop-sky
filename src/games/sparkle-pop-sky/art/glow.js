// Glow comes from cached radial sprites drawn with `lighter`; there is no blur filter and no big shadowBlur.
import { canvas, hex } from './util.js';

const cache = new Map();

/** A 128 x 128 radial glow of one colour (hex), bright in the middle and gone at the edge. */
export function glowSprite(color) {
  let c = cache.get(color);
  if (c) return c;
  c = canvas(128, 128);
  const x = c.getContext('2d');
  const [r, g, b] = hex(color);
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
  gr.addColorStop(0.18, `rgba(${r},${g},${b},0.62)`);
  gr.addColorStop(0.45, `rgba(${r},${g},${b},0.22)`);
  gr.addColorStop(0.75, `rgba(${r},${g},${b},0.06)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr;
  x.fillRect(0, 0, 128, 128);
  cache.set(color, c);
  return c;
}

/** Draw a glow of radius r at (x, y) with the given alpha, added to what is below. */
export function glow(ctx, x, y, r, color = '#FFC857', a = 1) {
  if (a <= 0 || r <= 0) return;
  const prev = ctx.globalCompositeOperation;
  const pa = ctx.globalAlpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = pa * a;
  ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
  ctx.globalCompositeOperation = prev;
}

/** A four-point flare, thin and long, added to what is below. */
export function flare(ctx, x, y, len, a = 1, color = '#FFF1C8', rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= a;
  for (let k = 0; k < 2; k += 1) {
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, Math.max(0.5, len * 0.045), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(Math.PI / 2);
  }
  ctx.restore();
}
