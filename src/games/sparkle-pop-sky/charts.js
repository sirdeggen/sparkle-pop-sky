// Charts: stars live in a box of chart units and are fitted into a zone of the screen.
/** Fit a chart into a zone. `lift` is where spare height goes: 0.5 centres it, a small number keeps it high, in the open sky. */
export function fitChart(box, zone, lift = 0.5) {
  const [bw, bh] = box;
  const s = Math.min(zone.w / bw, zone.h / bh);
  return { s, ox: zone.x + (zone.w - bw * s) / 2, oy: zone.y + (zone.h - bh * s) * lift, box };
}
export const toScreen = (fit, [x, y]) => ({ x: fit.ox + x * fit.s, y: fit.oy + y * fit.s });
export const toChart = (fit, p) => [(p.x - fit.ox) / fit.s, (p.y - fit.oy) / fit.s];

/** The nearest star within `radius` of p (screen points), or null. Nearest wins, so there are no dead zones. */
export function nearestStar(p, stars, radius) {
  let best = null;
  let bd = radius;
  for (const [id, q] of Object.entries(stars)) {
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d <= bd) { bd = d; best = id; }
  }
  return best;
}

/** Project p onto the ray from a through b. t is in gaps measured from b (0 at b, 1 one gap on). */
export function projectOnRay(a, b, p) {
  const gap = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const ux = (b.x - a.x) / gap;
  const uy = (b.y - a.y) / gap;
  const along = (p.x - b.x) * ux + (p.y - b.y) * uy;
  return { t: along / gap, gap, point: { x: b.x + ux * along, y: b.y + uy * along }, ux, uy };
}
export const gapsAlong = (a, b, p) => projectOnRay(a, b, p).t;

/** The nearest loose bubble within `snap` of the thread tip at `ratio` gaps on from the through star. */
export function pointerHit(def, ratio) {
  const A = def.stars[def.from];
  const B = def.stars[def.through];
  const gap = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const ux = (B[0] - A[0]) / gap;
  const uy = (B[1] - A[1]) / gap;
  const tip = [B[0] + ux * gap * ratio, B[1] + uy * gap * ratio];
  let best = null;
  let bd = def.snap;
  for (const [id, pos] of Object.entries(def.lonely)) {
    const d = Math.hypot(pos[0] - tip[0], pos[1] - tip[1]);
    if (d <= bd) { bd = d; best = id; }
  }
  return best;
}
export const pointerSolved = (def, ratio) => pointerHit(def, ratio) === def.answer && ratio >= def.accept[0] && ratio <= def.accept[1];
