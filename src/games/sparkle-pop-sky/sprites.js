import { BUBBLE_COLORS, GOLD, WOOD, mix } from './colors.js';

const SIZE = 320;
const R = 128;

/** Where a giant's three hearts sit, as fractions of its radius. */
export const GIANT_HEART = { gap: 0.3, drop: 0.58, size: 0.22 };

function canvas() {
  const sprite = document.createElement('canvas');
  sprite.width = SIZE;
  sprite.height = SIZE;
  return sprite;
}

/** A turned wooden bead: stain, grain, a soft rim, a paper highlight. */
function bead(g, stain, radius = R) {
  const x = SIZE / 2;
  const y = SIZE / 2;
  g.save();
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.clip();

  const grad = g.createRadialGradient(x - radius * 0.32, y - radius * 0.38, radius * 0.08, x, y + radius * 0.08, radius);
  grad.addColorStop(0, WOOD.paper);
  grad.addColorStop(0.22, stain.light || WOOD.paper);
  grad.addColorStop(0.58, stain.mid);
  grad.addColorStop(1, stain.deep);
  g.fillStyle = grad;
  g.fillRect(0, 0, SIZE, SIZE);

  g.strokeStyle = mix(WOOD.walnut, stain.mid, 0.45);
  g.globalAlpha = 0.45;
  g.lineWidth = 7;
  g.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const gy = y - radius * 0.62 + i * radius * 0.2;
    g.beginPath();
    g.moveTo(x - radius, gy);
    g.quadraticCurveTo(x, gy + (i % 2 ? 7 : -6), x + radius, gy + 2);
    g.stroke();
  }
  g.globalAlpha = 1;

  const rim = g.createRadialGradient(x, y, radius * 0.72, x, y, radius);
  rim.addColorStop(0, 'rgba(94, 70, 50, 0)');
  rim.addColorStop(0.78, 'rgba(94, 70, 50, 0)');
  rim.addColorStop(1, 'rgba(94, 70, 50, 0.45)');
  g.fillStyle = rim;
  g.fillRect(0, 0, SIZE, SIZE);

  g.globalAlpha = 0.16;
  g.fillStyle = WOOD.walnut;
  g.beginPath();
  g.ellipse(x, y + radius * 0.55, radius * 0.72, radius * 0.34, 0, 0, Math.PI);
  g.fill();
  g.globalAlpha = 1;

  g.restore();

  g.beginPath();
  g.arc(x, y, radius - 1.5, 0, Math.PI * 2);
  g.lineWidth = 7;
  g.strokeStyle = mix(WOOD.paper, stain.mid, 0.25);
  g.globalAlpha = 0.85;
  g.stroke();
  g.globalAlpha = 1;

  g.beginPath();
  g.ellipse(x - radius * 0.28, y - radius * 0.34, radius * 0.28, radius * 0.16, -0.7, 0, Math.PI * 2);
  g.fillStyle = 'rgba(245, 239, 228, 0.72)';
  g.fill();
}

function star(g, x, y, r, fill) {
  g.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const outer = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const inner = outer + Math.PI / 5;
    g.lineTo(x + Math.cos(outer) * r, y + Math.sin(outer) * r);
    g.lineTo(x + Math.cos(inner) * r * 0.46, y + Math.sin(inner) * r * 0.46);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function heart(g, x, y, size, fill) {
  g.save();
  g.translate(x, y);
  g.scale(size / 20, size / 20);
  g.beginPath();
  g.moveTo(0, 6);
  g.bezierCurveTo(-11, -2, -8, -12, 0, -6);
  g.bezierCurveTo(8, -12, 11, -2, 0, 6);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.restore();
}

function plainSprite(stain) {
  const sprite = canvas();
  const g = sprite.getContext('2d');
  bead(g, stain);
  return sprite;
}

function goldSprite() {
  const sprite = canvas();
  const g = sprite.getContext('2d');
  bead(g, GOLD, R);
  g.save();
  g.beginPath();
  g.arc(SIZE / 2, SIZE / 2, R - 16, 0, Math.PI * 2);
  g.lineWidth = 8;
  g.strokeStyle = mix(WOOD.ochre, WOOD.paper, 0.35);
  g.stroke();
  star(g, SIZE / 2, SIZE / 2, 36, WOOD.paper);
  star(g, SIZE / 2, SIZE / 2, 28, WOOD.ochre);
  g.restore();
  return sprite;
}

function rainbowSprite() {
  const sprite = canvas();
  const g = sprite.getContext('2d');
  bead(g, { light: WOOD.paper, mid: WOOD.birch, deep: mix(WOOD.oak, WOOD.walnut, 0.35) });
  const x = SIZE / 2;
  const y = SIZE / 2 + 16;
  const bands = [WOOD.clay, WOOD.ochre, WOOD.sage, WOOD.sky];
  g.save();
  g.beginPath();
  g.arc(SIZE / 2, SIZE / 2, R - 18, 0, Math.PI * 2);
  g.clip();
  g.lineCap = 'round';
  bands.forEach((color, index) => {
    g.beginPath();
    g.strokeStyle = color;
    g.lineWidth = 16;
    g.arc(x, y, 78 - index * 18, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
  });
  g.restore();
  return sprite;
}

function wandSprite() {
  const sprite = canvas();
  const g = sprite.getContext('2d');
  bead(g, { light: WOOD.paper, mid: mix(WOOD.clay, WOOD.sky, 0.35), deep: WOOD.walnut });
  const x = SIZE / 2;
  const y = SIZE / 2;
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = WOOD.birch;
  g.lineWidth = 16;
  g.beginPath();
  g.moveTo(x - 46, y + 58);
  g.lineTo(x + 8, y - 4);
  g.stroke();
  g.strokeStyle = WOOD.oak;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(x - 40, y + 50);
  g.lineTo(x + 4, y + 2);
  g.stroke();
  star(g, x + 22, y - 24, 34, WOOD.ochre);
  star(g, x + 22, y - 24, 18, WOOD.paper);
  g.restore();
  return sprite;
}

function sleepySprite() {
  const sprite = canvas();
  const g = sprite.getContext('2d');
  bead(g, { light: WOOD.paper, mid: WOOD.sky, deep: mix(WOOD.sky, WOOD.walnut, 0.55) });
  const x = SIZE / 2 - 10;
  const y = SIZE / 2 + 4;
  g.save();
  g.fillStyle = WOOD.ochre;
  g.beginPath();
  g.arc(x, y, 56, 0.55, 5.7);
  g.arc(x + 22, y - 8, 40, 5.5, 0.85, true);
  g.closePath();
  g.fill();
  g.fillStyle = WOOD.walnut;
  g.beginPath();
  g.ellipse(x - 10, y - 2, 3, 3.2, 0, 0, Math.PI * 2);
  g.ellipse(x + 12, y + 4, 3, 3.2, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = WOOD.walnut;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 12, y + 16);
  g.quadraticCurveTo(x, y + 24, x + 14, y + 16);
  g.stroke();
  g.restore();
  return sprite;
}

function giantSprite() {
  const sprite = canvas();
  const g = sprite.getContext('2d');
  bead(g, { light: WOOD.paper, mid: mix(WOOD.birch, WOOD.clay, 0.35), deep: mix(WOOD.oak, WOOD.walnut, 0.4) }, 136);
  const x = SIZE / 2;
  const y = SIZE / 2;
  const unit = SIZE / 2;
  for (let i = 0; i < 3; i += 1) {
    const hx = x + (i - 1) * GIANT_HEART.gap * unit;
    heart(g, hx, y + GIANT_HEART.drop * unit, GIANT_HEART.size * unit, WOOD.clay);
  }
  return sprite;
}

export function buildSprites() {
  const sprites = {};
  for (const color of BUBBLE_COLORS) sprites[color.id] = plainSprite(color);
  sprites.pearl = plainSprite({ light: WOOD.paper, mid: WOOD.birch, deep: WOOD.oak });
  sprites.gold = goldSprite();
  sprites.rainbow = rainbowSprite();
  sprites.wand = wandSprite();
  sprites.sleepy = sleepySprite();
  sprites.giant = giantSprite();
  const urls = {};
  return {
    sprites,
    url(id) {
      if (!sprites[id]) return '';
      if (!urls[id]) {
        try {
          const small = document.createElement('canvas');
          small.width = 160;
          small.height = 160;
          small.getContext('2d').drawImage(sprites[id], 0, 0, 160, 160);
          urls[id] = small.toDataURL('image/png');
        } catch {
          urls[id] = '';
        }
      }
      return urls[id];
    },
  };
}
