// window.__sparkleTest: a small read-only window onto the game for play scripts and screenshots.
// It never changes anything for a player; `steps` are ready-made pointer actions for the next move that carries the story forward.
export function installTestHook(api) {
  const hook = {
    state() {
      const s = api.info();
      return { ...s, viewport: { w: api.stage.W, h: api.stage.H }, reducedMotion: api.stage.reduced };
    },
  };
  if (new URLSearchParams(globalThis.location?.search || '').get('qa') === '1') hook.qa = api.qa();
  globalThis.__sparkleTest = hook;
  return () => { if (globalThis.__sparkleTest === hook) delete globalThis.__sparkleTest; };
}
