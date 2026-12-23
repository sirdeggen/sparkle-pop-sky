// Soap bubbles (R8), star seeds and sparks (R9). Everything is drawn from code, nothing is an image.
import { TAU, hex, rgbCss } from './util.js';
import { glow, flare } from './glow.js';

const hasConic = typeof CanvasRenderingContext2D !== 'undefined' && 'createConicGradient' in CanvasRenderingContext2D.prototype;

/** Positions of n sparks in the dice and ten-frame patterns, as [x, y] in -1..1 units. */
export function sparkLayout(n) {
  const L = {
    1: [[0, 0]],
    2: [[-0.42, -0.42], [0.42, 0.42]],
    3: [[-0.5, -0.5], [0, 0], [0.5, 0.5]],
    4: [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]],
    5: [[-0.45, -0.45], [0.45, -0.45], [0, 0], [-0.45, 0.45], [0.45, 0.45]],
    6: [[-0.4, -0.55], [-0.4, 0], [-0.4, 0.55], [0.4, -0.55], [0.4, 0], [0.4, 0.55]],
    7: [[-0.4, -0.55], [-0.4, 0], [-0.4, 0.55], [0.4, -0.55], [0.4, 0], [0.4, 0.55], [0, 0]],
    8: [[-0.36, -0.66], [-0.36, -0.22], [-0.36, 0.22], [-0.36, 0.66], [0.36, -0.66], [0.36, -0.22], [0.36, 0.22], [0.36, 0.66]],
    9: [[-0.5, -0.5], [0, -0.5], [0.5, -0.5], [-0.5, 0], [0, 0], [0.5, 0], [-0.5, 0.5], [0, 0.5], [0.5, 0.5]],
    10: [[-0.7, -0.3], [-0.35, -0.3], [0, -0.3], [0.35, -0.3], [0.7, -0.3], [-0.7, 0.3], [-0.35, 0.3], [0, 0.3], [0.35, 0.3], [0.7, 0.3]],
  };
  return L[n] || L[10];
}

/** A four-point spark of radius r with a little glow. */
export function drawSpark(ctx, x, y, r, a = 1, color = '#FFE08A') {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= a;
  glow(ctx, 0, 0, r * 3.2, '#FFC857', 0.55);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let k = 0; k < 8; k += 1) {
    const rr = k % 2 ? r * 0.36 : r * 1.25;
    const ang = (k * Math.PI) / 4 - Math.PI / 2;
    (k ? ctx.lineTo : ctx.moveTo).call(ctx, Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFBEA';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** The star seed: a five-point rounded star, warm at the centre, with a slowly turning flare. */
export function drawStar(ctx, x, y, r, { t = 0, a = 1, tint = null, awake = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= a;
  glow(ctx, 0, 0, r * 2.4, '#FFC857', 0.5 * awake);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.4);
  g.addColorStop(0, tint?.[0] || '#FFF6C8');
  g.addColorStop(1, tint?.[1] || '#FFC857');
  ctx.fillStyle = g;
  ctx.strokeStyle = tint?.[1] || '#FFC857';
  ctx.lineWidth = r * 0.1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let k = 0; k < 10; k += 1) {
    const rr = k % 2 ? r * 0.15 : r * 0.34;
    const ang = (k * Math.PI) / 5 - Math.PI / 2;
    (k ? ctx.lineTo : ctx.moveTo).call(ctx, Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  flare(ctx, 0, 0, r * 0.9, 0.4 * awake, '#FFF1C8', t * (TAU / 40));
  ctx.restore();
}

/**
 * A soap bubble at (x, y) of radius r. opts: t (seconds), seed, tint (hex of the film body), halo (0..1 warm glow),
 * squash { s, ang }, alpha, clear (0..1 how clear the film looks when carried slowly).
 */
export function drawBubbleShell(ctx, x, y, r, { t = 0, seed = 0, tint = '#CDB8FF', halo = 0, squash = null, alpha = 1, clear = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  if (squash && squash.s > 0.001) {
    ctx.rotate(squash.ang);
    ctx.scale(1 + squash.s, 1 - squash.s);
    ctx.rotate(-squash.ang);
  }
  if (halo > 0) glow(ctx, 0, 0, r * (1.7 + 0.3 * halo), '#FFC857', 0.5 * halo);
  // body
  const [tr, tg, tb] = hex(tint);
  const body = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  body.addColorStop(0, `rgba(${tr},${tg},${tb},0)`);
  body.addColorStop(0.55, `rgba(${tr},${tg},${tb},0.05)`);
  body.addColorStop(0.9, `rgba(${tr},${tg},${tb},${0.14 - clear * 0.04})`);
  body.addColorStop(1, `rgba(${tr},${tg},${tb},${0.32 - clear * 0.08})`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  // thin film
  ctx.lineWidth = r * 0.2;
  if (hasConic) {
    const film = ctx.createConicGradient(t * 0.15 + seed, 0, 0);
    film.addColorStop(0, 'rgba(143,227,240,0.4)');
    film.addColorStop(0.25, 'rgba(205,184,255,0.4)');
    film.addColorStop(0.5, 'rgba(255,194,224,0.4)');
    film.addColorStop(0.75, 'rgba(255,241,168,0.36)');
    film.addColorStop(1, 'rgba(143,227,240,0.4)');
    ctx.strokeStyle = film;
  } else {
    ctx.strokeStyle = 'rgba(205,184,255,0.38)';
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.89, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, r * 0.03);
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.995, 0, TAU);
  ctx.stroke();
  // highlights
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = r * 0.075;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, (200 * Math.PI) / 180, (262 * Math.PI) / 180);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(Math.cos((295 * Math.PI) / 180) * r * 0.72, Math.sin((295 * Math.PI) / 180) * r * 0.72, r * 0.07, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = r * 0.05;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.7, (20 * Math.PI) / 180, (70 * Math.PI) / 180);
  ctx.stroke();
  ctx.restore();
}

/** Inner light of a bubble that holds something: a warm glow behind the contents. */
export function bubbleInner(ctx, x, y, r, a = 0.5, color = '#FFE08A') {
  glow(ctx, x, y, r * 0.95, color, a);
}

/** A bubble holding n sparks (R9 patterns). */
export function drawSparkBubble(ctx, x, y, r, n, opts = {}) {
  bubbleInner(ctx, x, y, r, 0.38);
  const k = r * 0.62;
  const sr = n <= 4 ? r * 0.17 : n <= 6 ? r * 0.15 : r * 0.12;
  for (const [dx, dy] of sparkLayout(n)) drawSpark(ctx, x + dx * k, y + dy * k, sr, opts.a ?? 1, opts.color);
  drawBubbleShell(ctx, x, y, r, opts);
}

/** A little pill with a word in it (colour names, chips). */
export function pill(ctx, x, y, text, { size = 16, pad = 10, fill = 'rgba(23,18,68,0.88)', line = 'rgba(227,200,255,0.5)', color = '#FFF7E6', font = 'Andika', dot = null } = {}) {
  ctx.save();
  ctx.font = `700 ${size}px ${font}, system-ui, sans-serif`;
  // a colour dot may sit before the words (the words still say the colour)
  const dotW = dot ? size * 0.9 + 8 : 0;
  const w = Math.max(size * 3, ctx.measureText(text).width + pad * 2 + 4 + dotW);
  const h = size + 12;
  ctx.fillStyle = fill;
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const rr = h / 2;
  ctx.moveTo(x - w / 2 + rr, y - h / 2);
  ctx.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, rr);
  ctx.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, rr);
  ctx.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, rr);
  ctx.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, rr);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (dot) { const dx = x - w / 2 + pad + size * 0.45 + 2; glow(ctx, dx, y, size * 1.1, dot, 0.5); ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(dx, y, size * 0.45, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,247,230,0.85)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = color;
  ctx.textAlign = dot ? 'left' : 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, dot ? x - w / 2 + pad + dotW + 2 : x, y + 1);
  ctx.restore();
  return { w, h };
}
void rgbCss;
