// The end of chapter 5: the bubble that is hers opens into seven stars, and she makes and names a star picture.
import { bubbleButton } from '../hud.js';
import { placeFor } from '../art/placeset.js';
import { drawBubbleShell, drawStar } from '../art/bubble.js';
import { glow } from '../art/glow.js';
import { emptyPicture, today } from '../art/pictureart.js';
import { createEditor, buildNaming } from './studio.js';
import { sanitizePicture } from '../save.js';

export function buildOwn(G) {
  const { S, actors } = G;
  G.go(() => {
    G.screen = 'choice';
    G.chapterNow = 5;
    G.setPlace(placeFor(5), { chapter: 5, state: 'rest', postsLit: 5, rest: true, lanternsLit: true });
    actors.setup({ chapter: 5, scene: 'choice', mode: 'choice', rim: G.rimOf(5) });
    actors.showNell = false;
    actors.traveller.state = 'glad';
    G.say('ch5.c1');
    G.later(() => { if (G.screen === 'choice') G.say('ch5.c2'); }, 2800);
    G.later(() => { if (G.screen === 'choice') G.say('ch5.c3'); }, 5400);
    G.later(() => { if (G.screen === 'choice') G.say('ch5.c4'); }, 7600);
    const born = performance.now();
    G.sceneFrame((ctx, dt, t, now) => {
      placeFor(5).live?.(ctx, S.W, S.H, t, S.opts);
      actors.frame(ctx, dt, t, now);
      const cx = S.W / 2; const cy = S.H * 0.4; const r = S.H * 0.13;
      const k = Math.min(1, (now - born) / 1500);
      glow(ctx, cx, cy, r * 2.6, '#FFFFFF', 0.3 * k);
      drawStar(ctx, cx, cy, r * 0.95, { t, awake: 1, a: k });
      drawBubbleShell(ctx, cx, cy, r, { t, seed: 9, halo: 0.8, alpha: k });
      return true;
    });
    const b = bubbleButton({ id: 'choiceA', icon: 'star', label: 'Open my bubble', cls: 'primary', style: { position: 'absolute', left: '50%', bottom: '16px', transform: 'translateX(-50%)' }, on: () => editor() });
    G.layer.appendChild(b);
    G.scene = { down() {}, up() {}, info: () => ({ screen: 'choice', chapter: 5, steps: G.btnRect('choiceA') ? [{ type: 'tap', ...G.center(G.btnRect('choiceA')) }] : [] }) };
    G.applyBed();
  }, { wash: false });

  function editor() {
    G.go(() => {
      G.screen = 'studio';
      G.hideCaption();
      G.setPlace(placeFor('studio'), { state: 'studio' });
      actors.setup({ chapter: 2, scene: 'studio', mode: 'studio' });
      actors.showAudrey = false; actors.showTraveller = false; actors.showNell = false;
      G.say('ch5.make');
      const pic = G.save.sky.own ? sanitizePicture(G.save.sky.own) : G.save.sky.draft ? sanitizePicture(G.save.sky.draft) : emptyPicture('own');
      pic.id = 'own';
      const ed = createEditor(G, { mode: 'own', picture: pic, onDone: (name) => {
        const p = sanitizePicture({ ...pic, name, at: today() });
        G.update((s) => { s.story.rested = [...new Set([...s.story.rested, 5])].sort(); s.sky.own = p; s.sky.draft = null; s.free.gallery = [...s.free.gallery.filter((q) => q.id !== 'own'), p].slice(-12); });
        G.later(() => G.showRest(5), 3800);
      } });
      G.scene = ed;
      G.showOwnEditor = editor;
      G.sceneFrame((ctx, dt, t, now) => { actors.frame(ctx, dt, t, now); return ed.frame(ctx, dt, t, now); });
    }, { wash: false });
  }
}
void buildNaming;
