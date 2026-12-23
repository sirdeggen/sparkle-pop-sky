// The hint ladder as a small state machine. The clock is injected so it can be tested.
// Press 1: look here. 2: the next piece. 3: show me (and again on every further press).
// Idle for 25 s: Wick hops beside the next useful thing, three times at most until she acts.
export const IDLE_MS = 25000;
export const MAX_WIGGLES = 3;

export function createLadder({ now = () => performance.now() } = {}) {
  let level = 0;
  let last = now();
  let wiggles = 0;
  return {
    get level() { return level; },
    get wiggles() { return wiggles; },
    /** One press of the Hint button. Returns the level to show: 1, 2, or 3 (repeating). */
    press() {
      last = now();
      level = Math.min(3, level + 1);
      return level;
    },
    /** She made a move: the ladder starts again and the quiet clock restarts. */
    reset() {
      level = 0;
      wiggles = 0;
      last = now();
    },
    /** Any touch counts as activity for the idle clock. */
    touch() { last = now(); },
    /** True once when it is time for Wick to hop; then not again for another 25 s, and not after three. */
    idleDue() {
      if (wiggles >= MAX_WIGGLES) return false;
      if (now() - last < IDLE_MS) return false;
      wiggles += 1;
      last = now();
      return true;
    },
  };
}
