// The play script the acceptance gate runs: real pointer input only, through the test hook's `steps`.
// export async function play({ page, shot, reload, assert, tap, drag, viewport, browser }) -> { solved, continued, reset }
const wait = (page, ms) => page.waitForTimeout(ms);

export async function play({ page, shot, reload, assert, tap, drag }) {
  const S = () => page.evaluate(() => window.__sparkleTest.state());
  const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
  const act = async (step) => {
    if (step.type === 'tap') await tap(step.x, step.y);
    else if (step.type === 'drag') await drag(step.from.x, step.from.y, step.to.x, step.to.y);
    else if (step.type === 'hold') {
      await page.mouse.move(step.x, step.y); await page.mouse.down(); await wait(page, step.ms); await page.mouse.up();
    } else if (step.type === 'path') {
      const [p0, ...rest] = step.points;
      await page.mouse.move(p0.x, p0.y); await page.mouse.down();
      for (const p of rest) await page.mouse.move(p.x, p.y, { steps: 8 });
      await wait(page, 40); await page.mouse.up();
    }
  };
  const settle = () => wait(page, 450);
  const waitFor = async (fn, ms = 6000) => { const t0 = Date.now(); for (;;) { const s = await S(); if (fn(s)) return s; if (Date.now() - t0 > ms) return s; await wait(page, 100); } };
  const live = new Set(['title', 'vignette', 'ritual', 'puzzle', 'solved', 'choice', 'rest']);
  const shots = new Set();
  const once = async (name) => { if (!shots.has(name)) { shots.add(name); await shot(name); } };

  let s = await S();
  assert(s.screen === 'title' && !s.hasSave, `expected a fresh title, got ${s.screen} (save ${s.hasSave})`);
  await once('title');
  await act(s.steps[0]);

  const stepOnce = async () => {
    s = await S();
    if (!live.has(s.screen) || !s.steps.length) { await wait(page, 150); return s; }
    if (s.screen === 'vignette') await once('vignette');
    if (s.screen === 'ritual') await once('ritual');
    const before = `${s.screen}|${s.puzzleId}|${s.placed}|${s.done.length}|${s.line?.id}`;
    await act(s.steps[0]);
    for (let i = 0; i < 25; i += 1) { await wait(page, 60); const n = await S(); if (`${n.screen}|${n.puzzleId}|${n.placed}|${n.done.length}|${n.line?.id}` !== before) break; }
    const n = await S();
    if (n.screen === 'solved' && !shots.has(`${n.puzzleId}-solved`)) { await waitFor((q) => q.steps.length > 0, 4000); await once(`${n.puzzleId}-solved`); }
    return n;
  };

  for (let i = 0; i < 160; i += 1) {
    s = await S();
    if (s.screen === 'puzzle' && s.puzzleId === 'p03') break;
    if (s.done.length >= 3) break;
    await stepOnce();
  }
  s = await S();
  assert(s.screen === 'puzzle' && s.puzzleId === 'p03', `expected puzzle p03, got ${s.screen} ${s.puzzleId}`);
  await act(s.steps[0]);
  await waitFor((q) => q.placed === 1, 3000);
  s = await S();
  assert(s.placed === 1, `p03 should have one piece placed, has ${s.placed}`);
  await once('p03-half');
  await settle();
  await reload();
  s = await S();
  assert(s.screen === 'title' && s.hasSave, `after reload expected the title with a save, got ${s.screen} ${s.hasSave}`);
  await once('title-continue');
  await act(s.steps[0]);
  s = await waitFor((q) => q.screen === 'puzzle' || q.screen === 'vignette', 6000);
  assert(s.screen === 'puzzle' && s.puzzleId === 'p03' && s.placed === 1, `continue should restore p03 with one piece, got ${s.screen} ${s.puzzleId} ${s.placed}`);
  await once('p03-restored');
  for (let i = 0; i < 40; i += 1) { s = await S(); if (s.done.length >= 3) break; await stepOnce(); }
  s = await S();
  const solved = s.done.length;
  assert(solved >= 3, `expected three puzzles done, got ${solved}`);
  await settle();
  await reload();
  s = await S();
  assert(s.hasSave, 'a save should exist after play');
  await tap(...mid(s.rects.newGame));
  s = await waitFor((q) => q.screen === 'dialog', 3000);
  assert(s.screen === 'dialog', `expected the new game dialog, got ${s.screen}`);
  await once('new-game');
  await tap(...mid(s.rects.startAgain));
  s = await waitFor((q) => q.screen === 'title' && !q.hasSave, 6000);
  assert(s.screen === 'title' && s.done.length === 0 && !s.hasSave, `expected a fresh title after start again, got ${s.screen}`);
  return { solved, continued: true, reset: true };
}
