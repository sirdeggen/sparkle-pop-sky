// The grown-ups note: what the game teaches, a question, something to do away from the screen, and credits.
import { dragScroll, openDialog } from '../hud.js';
import { VOICE_CREDIT } from '../../../sound.js';

export function buildGrownups(G) {
  const html = `<div class="scroll">
  <h3>What it teaches</h3>
  <ul>
    <li>Chapter 1: counting, number bonds to 5 and 10, and that 4 + 1 and 1 + 4 are the same way.</li>
    <li>Chapter 2: light adds (red + green = yellow), paint takes away, patterns of colour.</li>
    <li>Chapter 3: real constellations (Cassiopeia, the Big Dipper, the Pole Star), and tracing every line once.</li>
    <li>Chapter 4: why the moon changes shape, and the order of its phases.</li>
    <li>Chapter 5: all of it together.</li>
  </ul>
  <h3>A question to talk about</h3>
  <p>Which star would you give to someone near you, and which would you send up for everyone? Why?</p>
  <h3>Away from the screen</h3>
  <p>After dark, find the Big Dipper's two pointer stars and follow them to the Pole Star. Look at the moon each night for a week and draw its shape.</p>
  <h3>Good to know</h3>
  <p>The moon is drawn for the northern hemisphere: a growing moon shines on its right. In the southern hemisphere it is the other way round. The game never uses a timer, a score or a reward. Progress is saved after every move, on this device only. To start again, use New game on the title.</p>
  <h3>Credits</h3>
  <p>Words, pictures and music made for Audrey. Fonts: Comfortaa and Andika (SIL Open Font Licence). Star positions are catalogue values, drawn for small fingers. ${VOICE_CREDIT}</p>
  </div>`;
  const d = openDialog(G.ui, { title: 'For grown-ups', cls: 'grown', html, buttons: [{ id: 'close-grown', icon: 'close', label: 'Close' }], onClose: () => { G.dialogOpen = null; } });
  G.dialogOpen = d;
  // a plain cue that there is more to read, until she reaches the end
  const sc = d.dlg.querySelector('.scroll');
  dragScroll(sc);
  const more = document.createElement('div'); more.className = 'more'; more.setAttribute('aria-hidden', 'true'); more.textContent = 'More below \u2193';
  d.dlg.appendChild(more);
  const sync = () => { more.hidden = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 6; };
  sc.addEventListener('scroll', sync, { passive: true });
  requestAnimationFrame(sync);
}
