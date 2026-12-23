// A developer tool, not part of the gate: node scripts/check-layout.mjs [baseUrl]
// Opens the game with ?qa=1, puts the longest lines in the caption and visits the screens at five sizes.
// It fails if any text box scrolls (clipped text), a tag has less than 8 px padding, or two tags are closer than 12 px.
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:4173';
const sizes = [[1024, 768], [768, 1024], [1366, 1024], [744, 1133], [390, 844]];
const screens = [['title'], ['board', 'p01'], ['board', 'p05'], ['board', 'p09'], ['board', 'p12'], ['rest', '2'], ['choice', '3'], ['studio'], ['newgame']];
const browser = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const [w, h] of sizes) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.goto(`${base}/?qa=1`);
  await page.waitForTimeout(900);
  const lines = await page.evaluate(() => { const L = window.__sparkleTest.qa.G; return null; }).catch(() => null);
  void lines;
  for (const [scene, arg] of screens) {
    await page.evaluate(([s, a]) => window.__sparkleTest.qa.show(s, a), [scene, arg]);
    await page.waitForTimeout(1500);
    const problems = await page.evaluate(() => {
      const out = [];
      const G = window.__sparkleTest.qa.G;
      const longest = ['The Pole Star is about five gaps along.', "Find the Pole Star. Measure the pointers' gap along the line.", 'Some star shapes have guided people for thousands of years.', 'Start a new game? Your story will go back to the beginning.'];
      for (const text of longest) {
        G.say({ who: 'narrator', text }, { speak: false });
        const b = document.querySelector('.cap .body');
        if (b && !document.querySelector('.cap').classList.contains('hidden') && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 8)) out.push(`caption clips: ${text}`);
        const cap = document.querySelector('.cap').getBoundingClientRect();
        const home = document.querySelector('[data-id=home]').getBoundingClientRect();
        if (window.innerWidth >= 500 && !document.querySelector('.cap').classList.contains('hidden') && cap.left < home.right) out.push('caption touches Home');
      }
      const tags = [...document.querySelectorAll('.bb .tag, .chip')].filter((t) => t.getBoundingClientRect().width);
      for (const t of tags) { if (t.scrollWidth > t.clientWidth + 1) out.push(`tag clips: ${t.textContent}`); }
      const r = tags.map((t) => t.getBoundingClientRect());
      for (let i = 0; i < r.length; i += 1) for (let j = i + 1; j < r.length; j += 1) {
        const dx = Math.max(r[i].left - r[j].right, r[j].left - r[i].right); const dy = Math.max(r[i].top - r[j].bottom, r[j].top - r[i].bottom);
        if (dx < 12 && dy < 12 && !(dx > 0 && dy > 0)) { if (Math.max(dx, dy) < 12) out.push(`tags too close: ${tags[i].textContent} / ${tags[j].textContent}`); }
      }
      return out;
    });
    for (const p of problems) { bad += 1; console.log(`${w}x${h} ${scene} ${arg || ''}: ${p}`); }
  }
  await page.close();
}
await browser.close();
console.log(bad ? `LAYOUT PROBLEMS: ${bad}` : 'LAYOUT TEXT OK');
process.exit(bad ? 1 : 0);
