// node docs/layout-rects.mjs  (the tables live in src/games/sparkle-pop-sky/layout.js; this prints LAYOUT OK or the problems)
import { CHART, HUD, NEXT, SCENES } from '../src/games/sparkle-pop-sky/layout.js';
export { CHART, HUD, NEXT, SCENES };
const S = SCENES;
const overlap = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.0005 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.0005;
const solvedHud = (o) => ({ ...HUD[o], rail: NEXT[o] });
const main = import.meta.url === new URL(`file://${process.argv[1]}`).href;
let bad = 0;
if (main) for (const [scene, byO] of Object.entries(S)) {
  for (const o of ['L', 'P', 'phone']) {
    if (o === 'phone' && byO.phone === byO.P) continue; // title, rest and choice keep their own phone styling
    const items = { ...(scene === 'title' || scene === 'rest' || scene === 'choice' ? { home: HUD[o].home, sound: HUD[o].sound, ...(scene === 'title' ? {} : { caption: HUD[o].caption }) } : HUD[o]), ...byO[o] };
    const list = [['', items]];
    if (!['title', 'rest', 'choice'].includes(scene)) list.push([' (solved)', { ...solvedHud(o), ...byO[o] }]);
    for (const [tag, set] of list) {
      const names = Object.keys(set);
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
        if (overlap(set[names[i]], set[names[j]]) && !(names[i] === 'pool' && names[j] === 'fountain')) { bad += 1; console.log(`OVERLAP ${scene}${tag} ${o}: ${names[i]} x ${names[j]}`); }
      }
      for (const n of names) { const r = set[n]; if (r[0] < 0 || r[1] < 0 || r[2] > 1.0001 || r[3] > 1.0001) { bad += 1; console.log(`OFF-STAGE ${scene} ${o}: ${n}`); } }
    }
  }
}
// character heights (fraction of H) the BIBLE asks for: Audrey .30 L / .26 P on boards
if (main) for (const scene of ['bond', 'lens', 'garland', 'paint', 'thread', 'moonOrder', 'moonRing', 'moonLamp', 'bridge']) {
  for (const o of ['L', 'P', 'phone']) { const a = S[scene][o].audrey; const h = a[3] - a[1]; const need = o === 'L' ? 0.30 : o === 'P' ? 0.26 : 0.15; if (h < need - 0.001) { bad += 1; console.log(`AUDREY TOO SMALL ${scene} ${o}: ${h.toFixed(2)} < ${need}`); } }
}
if (main) { console.log(bad ? `LAYOUT PROBLEMS: ${bad}` : 'LAYOUT OK'); process.exit(bad ? 1 : 0); }
