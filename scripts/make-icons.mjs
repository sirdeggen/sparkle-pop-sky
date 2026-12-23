import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');

function create(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

function blend(img, x, y, r, g, b, a) {
  if (a <= 0 || x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  const sa = a / 255;
  const da = img.data[i + 3] / 255;
  const out = sa + da * (1 - sa);
  if (out <= 0) return;
  img.data[i] = (r * sa + img.data[i] * da * (1 - sa)) / out;
  img.data[i + 1] = (g * sa + img.data[i + 1] * da * (1 - sa)) / out;
  img.data[i + 2] = (b * sa + img.data[i + 2] * da * (1 - sa)) / out;
  img.data[i + 3] = out * 255;
}

const INK = [20, 16, 61];
const VIOLET = [78, 55, 160];
const ROSE = [212, 94, 152];
const GOLD = [255, 200, 87];
const GOLD_LIGHT = [255, 246, 200];
const HILL = [26, 37, 80, 255];
const PINE = [12, 22, 48, 255];
const LILAC = [205, 184, 255];
const AURORA_GREEN = [95, 224, 168];
const AURORA_VIOLET = [164, 123, 219];

/** A vertical three-stop gradient over the whole image. */
function fillGradientRect(img, stops) {
  for (let y = 0; y < img.h; y += 1) {
    const t = y / (img.h - 1);
    let k = 0;
    while (k + 2 < stops.length && t > stops[k + 1][0]) k += 1;
    const [t0, c0] = stops[k];
    const [t1, c1] = stops[k + 1];
    const f = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    for (let x = 0; x < img.w; x += 1) {
      const i = (y * img.w + x) * 4;
      for (let c = 0; c < 3; c += 1) img.data[i + c] = c0[c] + (c1[c] - c0[c]) * f;
      img.data[i + 3] = 255;
    }
  }
}

function fillCircle(img, cx, cy, rad, color) {
  const [r, g, b, a] = color;
  const y0 = Math.max(0, Math.floor(cy - rad - 1));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + rad + 1));
  const x0 = Math.max(0, Math.floor(cx - rad - 1));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + rad + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cov = Math.max(0, Math.min(1, rad + 0.75 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov);
    }
  }
}

function fillEllipse(img, cx, cy, rx, ry, color, rot = 0) {
  const [r, g, b, a] = color;
  const pad = Math.max(rx, ry) + 2;
  const y0 = Math.max(0, Math.floor(cy - pad));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + pad));
  const x0 = Math.max(0, Math.floor(cx - pad));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + pad));
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = Math.hypot(lx / rx, ly / ry);
      const cov = Math.max(0, Math.min(1, 1.08 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov * 0.92 + (d < 1 ? a * 0.08 : 0));
    }
  }
}

function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPoly(img, pts, color) {
  const [r, g, b, a] = color;
  let minX = img.w;
  let minY = img.h;
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const x0 = Math.max(0, Math.floor(minX));
  const y0 = Math.max(0, Math.floor(minY));
  const x1 = Math.min(img.w - 1, Math.ceil(maxX));
  const y1 = Math.min(img.h - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      let hits = 0;
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        if (pointInPoly(x + ox, y + oy, pts)) hits += 1;
      }
      if (hits) blend(img, x, y, r, g, b, a * (hits / 4));
    }
  }
}

function strokeCircle(img, cx, cy, rad, width, color) {
  const x0 = Math.floor(cx - rad - width);
  const x1 = Math.ceil(cx + rad + width);
  for (let y = Math.floor(cy - rad - width); y <= Math.ceil(cy + rad + width); y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const edge = Math.abs(d - rad) - width / 2;
      const a = Math.max(0, Math.min(1, 0.5 - edge)) * color[3];
      if (a > 0) blend(img, x, y, color[0], color[1], color[2], a);
    }
  }
}

function starPoly(cx, cy, r) {
  const pts = [];
  for (let k = 0; k < 10; k += 1) {
    const rr = k % 2 ? r * 0.45 : r;
    const a = (k * Math.PI) / 5 - Math.PI / 2;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
}

function drawScene(img, pad) {
  const s = img.w;
  const span = s - pad * 2;
  const u = (n) => pad + (n / 100) * span;
  // two ribbons of aurora across the top third
  for (let x = 0; x < s; x += 1) {
    const t = x / s;
    const y1 = u(18) + Math.sin(t * 6 + 0.4) * span * 0.05;
    const y2 = u(30) + Math.sin(t * 5 + 2.2) * span * 0.05;
    for (let d = -span * 0.09; d < span * 0.09; d += 1) {
      const fall = 1 - Math.abs(d) / (span * 0.09);
      blend(img, x, Math.round(y1 + d), AURORA_GREEN[0], AURORA_GREEN[1], AURORA_GREEN[2], 120 * fall * fall);
      blend(img, x, Math.round(y2 + d), AURORA_VIOLET[0], AURORA_VIOLET[1], AURORA_VIOLET[2], 140 * fall * fall);
    }
  }
  for (const [x, y, r] of [[14, 12, 0.9], [34, 8, 1.2], [78, 10, 1], [88, 26, 1.3], [8, 34, 1], [62, 22, 0.9]]) fillCircle(img, u(x), u(y), span * 0.006 * r + 0.8, [255, 247, 230, 255]);
  // hills and pines
  fillEllipse(img, u(50), u(108), span * 0.75, span * 0.26, [40, 30, 96, 255]);
  fillEllipse(img, u(50), u(114), span * 0.8, span * 0.2, HILL);
  for (const [x, h] of [[12, 30], [24, 20], [88, 28], [76, 18]]) {
    const w = (h / 100) * span * 0.34;
    fillPoly(img, [[u(x), u(96) - (h / 100) * span], [u(x) + w, u(96)], [u(x) - w, u(96)]], PINE);
  }
  // the big bubble with a star in it
  const cx = u(46); const cy = u(52); const R = span * 0.26;
  fillCircle(img, cx, cy, R * 1.5, [255, 200, 87, 12]);
  fillCircle(img, cx, cy, R, [205, 184, 255, 70]);
  strokeCircle(img, cx, cy, R * 0.9, R * 0.16, [143, 227, 240, 150]);
  strokeCircle(img, cx, cy, R * 0.9, R * 0.08, [255, 194, 224, 150]);
  strokeCircle(img, cx, cy, R, Math.max(1.5, R * 0.03), [255, 255, 255, 160]);
  fillPoly(img, starPoly(cx, cy, R * 0.52), [...GOLD, 255]);
  fillPoly(img, starPoly(cx, cy, R * 0.26), [...GOLD_LIGHT, 255]);
  fillCircle(img, cx - R * 0.45, cy - R * 0.5, R * 0.07, [255, 255, 255, 230]);
  // two small bubbles
  fillCircle(img, u(78), u(60), span * 0.05, [205, 184, 255, 80]);
  strokeCircle(img, u(78), u(60), span * 0.05, 2, [255, 255, 255, 150]);
  fillCircle(img, u(70), u(78), span * 0.033, [205, 184, 255, 80]);
  strokeCircle(img, u(70), u(78), span * 0.033, 1.5, [255, 255, 255, 150]);
}

function render(size, maskable) {
  const img = create(size, size);
  fillGradientRect(img, [[0, INK], [0.55, VIOLET], [1, ROSE]]);
  drawScene(img, maskable ? size * 0.18 : size * 0.04);
  return img;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePNG(img) {
  const stride = img.w * 4 + 1;
  const raw = Buffer.alloc(stride * img.h);
  for (let y = 0; y < img.h; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(img.data.buffer, img.data.byteOffset + y * img.w * 4, img.w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0);
  ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outputs = [
  ['public/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];

for (const [file, size, maskable] of outputs) {
  const png = encodePNG(render(size, maskable));
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, png);
  console.log(file, png.length);
}
