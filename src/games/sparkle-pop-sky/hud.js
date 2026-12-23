// The DOM above the canvases: bubble buttons, the caption, sheets and dialogs. All presses go through bindPress.
import { bindPress } from '../../press.js';
import { icon } from './art/icons.js';

export function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

/**
 * A bubble button: an orb with an icon, and a paper tag with the word below it.
 * o: id, icon, label, sub (a smaller second line), cls, on (press handler), repeat, aria, style.
 */
export function bubbleButton(o) {
  const b = el('button', `bb ${o.cls || ''}`);
  b.type = 'button';
  b.dataset.id = o.id || '';
  b.setAttribute('aria-label', o.aria || o.label);
  b.innerHTML = `<span class="orb">${icon(o.icon, o.cls?.includes('primary') ? 52 : 36)}</span><span class="tag">${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</span>`;
  if (o.style) Object.assign(b.style, o.style);
  if (o.on) bindPress(b, (e) => { b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 120); o.on(e); }, { repeat: Boolean(o.repeat) });
  return b;
}

export function toggle({ id, label, iconOn, iconOff, on, set }) {
  const b = el('button', `toggle${on ? ' on' : ''}`);
  b.type = 'button';
  b.dataset.id = id;
  const paint = () => {
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${label} ${on ? 'on' : 'off'}`);
    b.innerHTML = `<span class="pill"><span class="thumb">${icon(on ? iconOn : iconOff, 26)}</span></span><span class="tag">${label}: ${on ? 'on' : 'off'}</span>`;
  };
  paint();
  bindPress(b, () => { on = !on; paint(); set(on); });
  return b;
}

const CORNER = '<svg class="corner %c" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 0 L8.6 5.4 L14 7 L8.6 8.6 L7 14 L5.4 8.6 L0 7 L5.4 5.4Z" fill="currentColor"/></svg>';

/** The caption panel: speaker chip, line, a Hear button. A tap on the text repeats the line. */
export function createCaption(parent, { onRepeat }) {
  const cap = el('div', 'cap hidden');
  cap.setAttribute('role', 'status');
  cap.innerHTML = ['a', 'b', 'c', 'd'].map((c) => CORNER.replace('%c', c)).join('');
  const body = el('div', 'body');
  body.setAttribute('aria-live', 'polite');
  const hear = el('button', 'hear');
  hear.type = 'button';
  hear.dataset.id = 'caption-hear';
  hear.setAttribute('aria-label', 'Hear this again');
  hear.innerHTML = icon('hear', 30);
  cap.append(body, hear);
  parent.appendChild(cap);
  bindPress(hear, () => onRepeat?.());
  bindPress(body, () => onRepeat?.());
  return {
    el: cap,
    set(who, text, id) {
      cap.classList.remove('hidden');
      const chip = who ? `<span class="who">${who}</span>` : '';
      body.innerHTML = `<span class="txt">${chip}${text}</span>`;
      cap.dataset.line = id || '';
    },
    hide() { cap.classList.add('hidden'); },
    get visible() { return !cap.classList.contains('hidden'); },
  };
}

/** A centred dialog over a dimmed shade. Returns { close, root, row }. */
export function openDialog(parent, { title, lines = [], pic = null, buttons = [], cls = '', onClose, closeOnShade = false, html = null }) {
  const shade = el('div', 'shade');
  const dlg = el('div', `dlg ${cls}`);
  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  if (title) dlg.setAttribute('aria-label', title);
  if (pic) dlg.insertAdjacentHTML('beforeend', pic);
  if (title) dlg.appendChild(el('h2', '', title));
  for (const l of lines) dlg.appendChild(el('p', '', l));
  if (html) dlg.insertAdjacentHTML('beforeend', html);
  const row = el('div', 'row');
  dlg.appendChild(row);
  const close = () => { shade.remove(); onClose?.(); };
  for (const b of buttons) row.appendChild(bubbleButton({ ...b, on: () => { if (b.close !== false) close(); b.on?.(); } }));
  shade.appendChild(dlg);
  if (closeOnShade) bindPress(shade, (e) => { if (e.target === shade) close(); });
  parent.appendChild(shade);
  return { close, root: shade, row, dlg };
}

/**
 * Drag-to-scroll for a scroller. The app blocks native touch scrolling (src/guards.js stops every touchmove), so a finger
 * that moves up or down on a list scrolls it here. A press that does not move stays a click; one that moves never is.
 */
export function dragScroll(el) {
  let y0 = null; let top0 = 0; let moved = false; let id = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    y0 = e.clientY; top0 = el.scrollTop; moved = false; id = e.pointerId;
  });
  el.addEventListener('pointermove', (e) => {
    if (y0 == null || e.pointerId !== id) return;
    const dy = e.clientY - y0;
    if (!moved && Math.abs(dy) > 9) { moved = true; try { el.setPointerCapture(id); } catch { /* the press is simply not captured */ } }
    if (moved) el.scrollTop = top0 - dy;
  });
  const end = (e) => { if (e.pointerId === id) { y0 = null; id = null; } };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
