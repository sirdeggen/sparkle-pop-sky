// Saving. One payload under one key, version 2. Loading never throws: anything unreadable becomes a
// fresh game, anything half-right is mended field by field. Storage may be missing or may throw; the
// game then keeps its state in memory and plays on.
import { CHAPTERS, PUZZLES, byId } from './puzzles/data.js';
import { newState, restore, serialize } from './puzzles/engines.js';
import { opening, PLACES } from './story.js';

export const STORAGE_KEY = 'sparkle-games:pop-sky';
export const BACKUP_KEY = 'sparkle-games:pop-sky:backup';
export const MAX_CHARS = 200000;
const SCENES = ['opening', 'puzzle', 'choice', 'rest'];
const KNOWN = new Set(PUZZLES.map((p) => p.id));
const chapterOf = (n) => CHAPTERS.find((c) => c.n === n);

export const fresh = () => ({
  v: 2,
  story: { at: { chapter: 1, scene: 'opening', item: 0, puzzle: null }, done: [], woke: [], rested: [], choices: { c1: null, c2: null, c3: null, c4: null }, furthest: 1 },
  cur: null,
  sky: { own: null, draft: null },
  free: { current: null, gallery: [] },
  opts: { voice: true, sound: true },
  legacy: { skies: 0 },
});

export const getStorage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

const int = (x) => Number.isInteger(x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = (x, a, b, d = 0) => (typeof x === 'number' && Number.isFinite(x) ? clamp(x, a, b) : d);
const r3 = (x) => Math.round(x * 1000) / 1000;

export const sanitizeName = (name) => (typeof name === 'string' ? name.replace(/[^A-Za-z' -]/g, '').slice(0, 16).trim() : '');
export const MAX_GALLERY = 12;

/** A picture (free play or her own) or null. Every number is clamped and every index checked. */
export function sanitizePicture(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const stars = (Array.isArray(raw.stars) ? raw.stars : []).slice(0, 40).filter((s) => s && typeof s === 'object').map((s) => ({
    x: r3(num(s.x, 0, 1, 0.5)), y: r3(num(s.y, 0, 1, 0.5)), s: num(s.s, 0, 2, 1), c: int(s.c) ? clamp(s.c, 0, 5) : 3,
  }));
  const seen = new Set();
  const edges = [];
  for (const e of Array.isArray(raw.edges) ? raw.edges : []) {
    if (edges.length >= 60) break;
    if (!Array.isArray(e) || !int(e[0]) || !int(e[1]) || e[0] === e[1] || e[0] < 0 || e[1] < 0 || e[0] >= stars.length || e[1] >= stars.length) continue;
    const k = e[0] < e[1] ? `${e[0]}-${e[1]}` : `${e[1]}-${e[0]}`;
    if (seen.has(k)) continue;
    seen.add(k);
    edges.push([e[0], e[1]]);
  }
  const lights = (Array.isArray(raw.lights) ? raw.lights : []).slice(0, 12).filter((l) => l && typeof l === 'object').map((l) => ({
    x: r3(num(l.x, 0, 1, 0.5)), y: r3(num(l.y, 0, 1, 0.5)), c: int(l.c) ? clamp(l.c, 0, 5) : 0,
  }));
  const m = raw.moon && typeof raw.moon === 'object' ? { x: r3(num(raw.moon.x, 0, 1, 0.8)), y: r3(num(raw.moon.y, 0, 1, 0.2)), phase: int(raw.moon.phase) ? clamp(raw.moon.phase, 0, 7) : 2 } : null;
  const id = typeof raw.id === 'string' ? raw.id.replace(/[^a-z0-9]/gi, '').slice(0, 12) : '';
  return {
    id: id || 'k0',
    name: sanitizeName(raw.name),
    at: typeof raw.at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.at) ? raw.at : '',
    stars, edges, lights, moon: m,
  };
}

const sanitizeGallery = (list) => {
  const out = [];
  const ids = new Set();
  for (const raw of Array.isArray(list) ? list : []) {
    const p = sanitizePicture(raw);
    if (!p) continue;
    while (ids.has(p.id)) p.id = `${p.id.slice(0, 10)}${Math.floor(Math.random() * 90 + 10)}`;
    ids.add(p.id);
    out.push(p);
    if (out.length >= MAX_GALLERY) break;
  }
  return out;
};

/** Mend a v2 payload field by field. */
export function sanitize(raw) {
  const f = fresh();
  const r = raw && typeof raw === 'object' ? raw : {};
  const st = r.story && typeof r.story === 'object' ? r.story : {};
  const done = [];
  for (const id of Array.isArray(st.done) ? st.done : []) if (typeof id === 'string' && KNOWN.has(id) && !done.includes(id)) done.push(id);
  const ints15 = (list) => [...new Set((Array.isArray(list) ? list : []).filter((x) => int(x) && x >= 1 && x <= 5))].sort();
  const choices = { c1: null, c2: null, c3: null, c4: null };
  const sc = st.choices && typeof st.choices === 'object' ? st.choices : {};
  for (const k of Object.keys(choices)) choices[k] = sc[k] === 'a' || sc[k] === 'b' ? sc[k] : null;
  const legacy = { skies: int(r.legacy?.skies) ? clamp(r.legacy.skies, 0, 30) : 0 };
  // chapters are finished only if every puzzle is done, in story order
  const finished = (n) => chapterOf(n).puzzles.every((id) => done.includes(id));
  const rested = [];
  for (const n of ints15(st.rested)) if (finished(n) && (n === 1 || rested.includes(n - 1))) rested.push(n);
  const woke = ints15(st.woke);
  const at0 = st.at && typeof st.at === 'object' ? st.at : {};
  let chapter = int(at0.chapter) ? clamp(at0.chapter, 1, 5) : 1;
  // she cannot be in a chapter whose one before is unfinished
  while (chapter > 1 && !rested.includes(chapter - 1)) chapter -= 1;
  const ch = chapterOf(chapter);
  let scene = SCENES.includes(at0.scene) ? at0.scene : 'opening';
  let puzzle = typeof at0.puzzle === 'string' ? at0.puzzle : null;
  let item = int(at0.item) ? clamp(at0.item, 0, opening(chapter, legacy.skies).length - 1) : 0;
  if (at0.chapter !== chapter) { scene = 'opening'; item = 0; puzzle = null; }
  const left = ch.puzzles.filter((id) => !done.includes(id));
  if (scene === 'puzzle') {
    if (!puzzle || !ch.puzzles.includes(puzzle) || done.includes(puzzle)) puzzle = left[0] || null;
    if (!puzzle) scene = rested.includes(chapter) ? 'rest' : 'choice';
  }
  if ((scene === 'choice' || scene === 'rest') && left.length) { scene = 'puzzle'; puzzle = left[0]; }
  if (scene === 'rest' && !rested.includes(chapter)) scene = 'choice';
  if (scene === 'opening') puzzle = null;
  if (scene !== 'puzzle') puzzle = scene === 'opening' ? null : null;
  // a chapter that is rested is complete: she may sit in its resting scene
  let cur = null;
  if (r.cur && typeof r.cur === 'object' && typeof r.cur.id === 'string' && KNOWN.has(r.cur.id)) {
    const def = byId(r.cur.id);
    if (def.ch === chapter && !done.includes(def.id) && scene === 'puzzle') cur = { id: def.id, s: serialize(def, restore(def, r.cur.s)) };
  }
  if (cur && puzzle !== cur.id) { puzzle = cur.id; }
  f.story = {
    at: { chapter, scene, item, puzzle },
    done, woke, rested, choices,
    furthest: int(st.furthest) ? clamp(Math.max(st.furthest, chapter), 1, 5) : chapter,
  };
  f.cur = cur;
  f.sky = { own: sanitizePicture(r.sky?.own), draft: sanitizePicture(r.sky?.draft) };
  f.free = { current: sanitizePicture(r.free?.current), gallery: sanitizeGallery(r.free?.gallery) };
  f.opts = { voice: r.opts?.voice !== false, sound: r.opts?.sound !== false };
  f.legacy = legacy;
  return f;
}

/** Old arcade payload: nothing carries over except the number of skies, for a kind word from Nell. */
export function migrateV1(raw) {
  const f = fresh();
  const ids = new Set((Array.isArray(raw.done) ? raw.done : []).filter((id) => typeof id === 'string' && /^(morning|sea|candy|night|snow)-[1-6]$/.test(id)));
  f.legacy.skies = Math.min(30, ids.size);
  return f;
}

function backup(storage, text) {
  if (!storage || typeof text !== 'string' || !text) return;
  try {
    if (storage.getItem(BACKUP_KEY) == null) storage.setItem(BACKUP_KEY, text);
  } catch {
    // The backup is a courtesy.
  }
}

/** Read the save. Never throws. */
export function loadSave(storage = getStorage()) {
  let text = null;
  try { text = storage ? storage.getItem(STORAGE_KEY) : null; } catch { return fresh(); }
  if (typeof text !== 'string' || !text) return fresh();
  if (text.length > MAX_CHARS) { backup(storage, text.slice(0, 1000)); return fresh(); }
  let raw;
  try { raw = JSON.parse(text); } catch { backup(storage, text); return fresh(); }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !int(raw.v)) return fresh();
  if (raw.v === 1) return migrateV1(raw);
  if (raw.v === 2) return sanitize(raw);
  backup(storage, text);
  return fresh();
}

export function saveSave(storage, save) {
  if (!storage) return false;
  try {
    const text = JSON.stringify(save);
    if (text.length > MAX_CHARS) return false;
    storage.setItem(STORAGE_KEY, text);
    return true;
  } catch {
    return false;
  }
}

/** Debounced writes: 250 ms trailing, flushed at once when the page hides. */
export function createSaver(storage, { setTimer = (fn, ms) => setTimeout(fn, ms), clearTimer = (id) => clearTimeout(id), wait = 250 } = {}) {
  let pending = null;
  let timer = null;
  const flush = () => {
    if (timer != null) { clearTimer(timer); timer = null; }
    if (pending) { const s = pending; pending = null; saveSave(storage, s); }
  };
  return {
    queue(save) {
      pending = save;
      if (timer == null) timer = setTimer(() => { timer = null; flush(); }, wait);
    },
    flush,
    get pending() { return pending != null; },
  };
}

export const hasProgress = (save) => {
  const a = save.story.at;
  return save.story.done.length > 0 || a.chapter > 1 || a.scene !== 'opening' || a.item > 0 || Boolean(save.cur);
};

/** "Pine Ridge · puzzle 2", "Pine Ridge · resting", "Opening of Moon Meadow". */
export function continueLabel(save) {
  const a = save.story.at;
  const place = PLACES[a.chapter];
  if (a.scene === 'opening') return `Opening of ${place}`;
  if (a.scene === 'puzzle') return `${place} · puzzle ${chapterOf(a.chapter).puzzles.indexOf(a.puzzle) + 1}`;
  if (a.scene === 'choice') return `${place} · one star left`;
  return `${place} · resting`;
}

/** Start again: story, cur and choices reset; her own picture, free play, options and legacy stay. */
export function startAgain(save) {
  const f = fresh();
  f.sky = save.sky;
  f.free = save.free;
  f.opts = save.opts;
  f.legacy = save.legacy;
  return f;
}

export { newState };
