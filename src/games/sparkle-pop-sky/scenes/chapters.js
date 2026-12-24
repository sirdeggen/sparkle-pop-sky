// The chapter list: a window for each chapter she has reached. Chapters not yet reached are open sky.
import { bubbleButton, dragScroll, el } from '../hud.js';
import { bindPress } from '../../../press.js';
import { CHAPTERS, byId } from '../puzzles/data.js';
import { PLACES, TRAVELLERS } from '../story.js';
import { placeFor } from '../art/placeset.js';

const SKIES = {
  1: 'linear-gradient(#1B1650, #6B3FA0 45%, #F58FA8 80%, #FFC49A)', 2: 'linear-gradient(#0A0826, #14246A 60%, #1F5C7A)',
  3: 'linear-gradient(#080A24, #12205A 60%, #DCEBFF 62%, #8FA8D8)', 4: 'linear-gradient(#101A3C, #1F3F66 60%, #4F8A9A)', 5: 'linear-gradient(#0F1240, #37267A 45%, #F4A9C4 85%, #FFCDB0)',
};

// each puzzle shows what it is about: a lantern for counting, a lens for light, a star for threads, a moon for moons
const GLYPH = {
  lantern: '<rect x="7" y="6" width="10" height="12" rx="5"/><path d="M12 6v12M9 3h6M10 18v3M14 18v3"/>',
  lens: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  moon: '<path d="M16 4a8 8 0 1 0 4 12A7 7 0 0 1 16 4z"/>',
};
const kindOf = (id) => { const k = byId(id).kind; return k === 'bond' || k === 'bridge' ? 'lantern' : k === 'light' ? 'lens' : k === 'moon' ? 'moon' : 'star'; };

export function buildChapters(G) {
  G.screen = 'chapters';
  G.chapterNow = 1;
  G.setPlace(placeFor('mysky'), { state: 'mysky' });
  G.actors.setup({ chapter: 2, scene: 'studio', mode: 'studio' });
  G.actors.showAudrey = false; G.actors.showTraveller = false; G.actors.showNell = false;
  G.hideCaption();
  const row = el('div', 'chlist');
  const st = G.save.story;
  for (const c of CHAPTERS) {
    const reached = c.n <= Math.max(st.furthest, 1) && (c.n === 1 || st.rested.includes(c.n - 1));
    if (!reached) continue;
    const finished = st.rested.includes(c.n);
    const card = el('div', 'chcard');
    const pic = el('button', 'chpic'); pic.type = 'button'; pic.dataset.id = `chapter-${c.n}`; pic.setAttribute('aria-label', `${PLACES[c.n]}${finished ? ', resting' : ', where you were'}`);
    pic.style.background = SKIES[c.n];
    // a postcard: the place itself, painted small (sky and land of that chapter), lit the way she left it
    try {
      const cv = document.createElement('canvas'); cv.width = 300; cv.height = 360; cv.className = 'chcv'; cv.setAttribute('aria-hidden', 'true');
      const cx = cv.getContext('2d'); const pl = placeFor(c.n); const o = { port: true, phone: false, reduced: true, chapter: c.n, state: 'rest', postsLit: finished ? 5 : st.done.some((d) => d === 'p01') ? 3 : 0, rest: finished };
      pl.sky(cx, 300, 360, o); pl.land(cx, 300, 360, o); pic.appendChild(cv);
    } catch (e) { console.warn('postcard', e.message); }
    pic.insertAdjacentHTML('beforeend', `<span class="chn">${PLACES[c.n]}</span><span class="cht">${TRAVELLERS[c.n].names}</span>`);
    bindPress(pic, () => { if (finished) G.showRest(c.n, { fromMySky: true }); else G.continueGame(); });
    const dots = el('div', 'chdots');
    c.puzzles.forEach((id, i) => {
      const done = st.done.includes(id);
      const d = el('button', `chdot${done ? ' on' : ''}`); d.type = 'button'; d.dataset.id = `replay-${id}`;
      d.setAttribute('aria-label', done ? `Play puzzle ${i + 1} again` : `Puzzle ${i + 1}, not done yet`);
      d.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[kindOf(id)]}</svg><b>${i + 1}</b>`;
      if (done) bindPress(d, () => G.showPuzzle(id, { replay: true }));
      dots.appendChild(d);
    });
    card.append(pic, dots);
    row.appendChild(card);
  }
  G.layer.appendChild(row);
  // on a tall or narrow window the chapters may not all fit: the list scrolls, with a plain cue until she reaches the end
  dragScroll(row);
  const more = el('div', 'chmore', 'More below \u2193'); more.setAttribute('aria-hidden', 'true'); G.layer.appendChild(more);
  const sync = () => { more.hidden = row.scrollTop + row.clientHeight >= row.scrollHeight - 6; };
  row.addEventListener('scroll', sync, { passive: true }); requestAnimationFrame(sync);
  G.layer.appendChild(bubbleButton({ id: 'back', icon: 'back', label: 'Back', cls: 'pos-back', on: () => G.showTitle() }));
  G.sceneFrame((ctx, dt, t, now) => { placeFor('mysky').live?.(ctx, G.S.W, G.S.H, t, G.S.opts); return false; });
  G.scene = { resize: sync, info: () => ({ screen: 'chapters', steps: [] }) };
}
