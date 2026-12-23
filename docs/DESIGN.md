# Sparkle Pop Sky: design

Status: binding for the rebuild. Written by the lead designer and art director after playing the
current build and reading its source. It follows `sparkle-studio/docs/BIBLE.md` and the
`sparkle-pop-sky` brief in `BRIEFS.md`. Where this file is more specific, this file wins.

Companions in this folder (both verified, `node docs/verify-puzzles.mjs` prints ALL PUZZLES OK):

- `docs/puzzle-data.mjs`: the 17 puzzles, exact data and stored solutions. Move it unchanged to
  `src/games/sparkle-pop-sky/puzzles/data.js`.
- `docs/verify-puzzles.mjs`: solvers and checks. It becomes `test/puzzles.test.js`.

## 0. The game in one page

**Sparkle Pop Sky** is a night-sky puzzle story for Audrey (5, an early reader, iPad, a grown-up nearby).

- **Premise.** A wind shook the stars loose. They drifted down over the valley, each inside a soap
  bubble, and travellers can no longer find their way home. Audrey is the sky keeper's apprentice for
  one night. A barn owl, **Nell**, keeps the sky. A small star, **Wick**, rides on Audrey's bubble wand.
- **Virtue: gentleness and hope.** Stars wake only for a calm, steady hand, so the game asks for
  gentleness with the hand (hold still, carry softly) and gives hope back as light (every freed star
  lights someone's way). Nothing is ever lost, scolded or timed.
- **Five chapters, 17 puzzles, five places and hours.** Each chapter teaches one thing through
  one kind of puzzle:

| # | Place, hour, weather | Traveller | Learns | Puzzle kind | Puzzles |
|---|---|---|---|---|---|
| 1 | Lantern Hill, dusk, clear, fireflies | Mia | counting, number bonds to 5 and 10, "different ways" | `bond` | p01 to p04 |
| 2 | Mirror Lake, deep night, still water, aurora | Luke and Hugh | colour of light, tints, colour patterns, colour of paint | `light` | p05 to p08 |
| 3 | Pine Ridge, midnight, cold, snow flurries clearing | Olivia and Bella | real constellations and their stories, the Pole Star, one-stroke tracing | `thread`, `pointer` | p09 to p11 |
| 4 | Moon Meadow, moonrise, low mist, bare birches | Tristan | moon phases, the cycle, waxing and waning | `moon` | p12 to p14 |
| 5 | The valley, midwinter before dawn, cloud clearing to rose | Mommy and Daddy | everything, harder | `thread`, `bridge` | p15 to p17 |

- **Four verbs, one new per chapter.** *Carry* a bubble to a socket (chapters 1, 2, 4, 5), *thread*
  light from star to star (3 and 5), *turn* a lamp round the moon (4), *hold* a sleepy star until it
  wakes (the opening ritual of every chapter, and free play).
- **What she builds.** A persistent night sky, "My Sky": lanterns on the hill path, aurora ribbons in
  the colours she mixed, real constellations, a ring of moons, Orion, a bridge of lanterns, and at the
  end one constellation she invents and names. Free play (Sky Studio) is open from the first minute.
- **Look.** Luminous night-sky gouache on canvas: indigo to violet to rose, paper lanterns and iridescent
  soap bubbles that glow, pine and hill silhouettes, a lake that reflects. Display face Comfortaa,
  reading face Andika. Not one wooden bead, peg doll, cream button or beige pixel is kept.

Words used throughout: *socket* is anything a bubble or thread goes to; *lantern* is a socket that
holds sparks; *lens* is the lake socket that mixes light; *spool* is one thread of light.

## 1. Audit: what stays, what goes, and why

### 1.1 What the current build is

A one-minute arcade: wooden beads rise, Audrey pops them with a finger, a jar fills. Five worlds of six
"skies", a colour hunt, free popping, a parade of peg dolls at the end. It is sound technically (157
tests pass, the physics is tidy) and it is pretty in the way all the beige wooden games are. Played
at 1024x768 and 768x1024: the title is a floating card of peg people on a pastel rainbow; play is
beads on a flat gradient, a jar, a bar; the map is a grid of 30 tiny jar and picture buttons. There is
no story, no thinking, and no sky.

### 1.2 The audit against the Montessori and calm rules

| Present in the build | Rule it breaks | Decision |
|---|---|---|
| Round timer (`ROUND_MS` 60 s), timer bar and star pips | no timers under pressure | **Goes.** No clocks anywhere. |
| Combos (`comboStep`, 0.9 s gap, climbing scale) | streak mechanic, "just one more" | **Goes.** The pentatonic idea stays as sound design (7.2). |
| Random specials (gold, rainbow, wand, sleepy, giant) with pity rules | random rewards, luck over thought | **Goes.** Every bubble in a puzzle is placed by design. |
| Giant bubble with three hearts | a thing you attack | **Goes.** Nothing is struck in this game. |
| Locked skies (`unlockedCount`, `isUnlocked`) and stars per world | locked-thing teasing, star ratings | **Goes.** Chapters open in story order; a finished chapter is always replayable. Nothing is locked in free play or My Sky. |
| Jar fill, jar as the only goal | a goal with no meaning | **Goes.** Goals are a lantern, a colour, a constellation, a moon. |
| Pop-as-many-as-you-can (any bead, flick through a crowd) | speed and spam reward | **Goes.** Opening a bubble is deliberate (hold, or carry it to a place). |
| Parade of peg dolls hopping on a shelf, `gate.tap` party | peg people; confetti-like party | **Goes.** Replaced by the resting scene (5.2). |
| Colour hunt "Colors" mode, "Free" mode on the title | modes without story | **Adapt.** Free becomes Sky Studio (5.4). The colour hunt is absorbed by chapter 2. |
| Beige wood palette, Fredoka, cream rounded buttons | the look we are leaving | **Goes.** |
| `window.__sparkleTest`, `scripts/play.mjs` | absent | **New** (9.4, 9.5). |
| Two-layer voice use (`voice.speak` with `who`) | none, it is good | **Stays.** |
| Pentatonic pop notes through `withMix` | none | **Adapts** (7). |
| Press handling (`bindPress`, ghost-click guard) | none | **Stays.** |
| Cast data (`src/cast.js`) | none | **Stays.** |
| Save: key `sparkle-games:pop-sky`, `{v:1, done:[sky ids]}` | no resume, no story | **Migrates** (8). |

Calm check of the new design, so nobody re-adds a thing: no score, no stars as rating, no streak, no
daily anything, no random reward, no timer, no lives, no "wrong", no red, no buzzer, no notification,
no autoplay of the next chapter. Praise names the effect ("The lantern is glowing"), never the child.

### 1.3 File by file

Paths are relative to the repo. "Delete" means `git rm` in the commit that replaces it.

| File | Decision | Note |
|---|---|---|
| `src/games/sparkle-pop-sky/game.js` (1806 lines) | **Delete, rewrite** as the router and screens (9.1) | keep only the idea of one `mount(root, {audio, onHome})` and a `destroy` that stops voice and loops |
| `game.css` (884) | **Delete, rewrite** | |
| `float.js`, `physics.js` | **Delete** | bubble drift needs a 40-line spring, not matter-js |
| `journey.js`, `skies.js` | **Delete** | spawn, goal, unlock logic of the arcade |
| `sprites.js`, `charms.js`, `decor.js`, `art.js`, `colors.js`, `palette.js`, `friends.js` | **Delete** | wooden charms and rainbow decor |
| `sounds.js` | **Delete, rewrite** | keeps `popNotes` idea (a tap inside the last note adds nothing) |
| `meta.js` | **Rewrite** | new icon (6.14) |
| `src/art/friends.js` | **Delete** (used only by the old game) | check with grep first |
| `src/kit/wood.js`, `test/kit-wood.test.js` | **Delete** | peg portraits |
| `src/kit/physics.js`, `test/kit-physics.test.js`, `test/physics.test.js` | **Delete** | and remove `matter-js` from `package.json` |
| `src/kit/motion.js` (`ease`, `tween`, `approach`, `loop`, `clampFrame`) | **Keep** | used for all easing; `test/kit-motion.test.js` stays |
| `src/kit/touch.js` (`trackDrag`, `hits`, `FINGER`) | **Keep and extend** | `FINGER` 68 stays; the carry engine builds on `trackDrag` |
| `src/press.js`, `src/cast.js`, `src/sound.js`, `src/audio.js`, `src/gesture.js`, `src/guards.js`, `src/pwa.js`, `src/voice/**` | **Untouched** | except one new narrator entry in `src/voice/speakers.js` (7.4) |
| `src/main.js` | **Keep** | imports are unchanged |
| `src/style.css` | **Rewrite** | new fonts, new variables, no wooden tokens, no Fredoka |
| `test/pop-sky-float.test.js`, `pop-sky-journey.test.js`, `pop-sky-sound.test.js` | **Delete** | tests of deleted logic |
| `test/press.test.js`, `audio-session.test.js`, `voice-*.test.js` | **Keep** | |
| `public/fonts/fredoka-700.woff2`, `public/fonts/OFL.txt` | **Delete** | replaced (6.2); fix `public/sw.js` REQUIRED |
| `public/favicon.svg`, `scripts/make-icons.mjs`, icons, manifest, `index.html`, `README.md` | **Rewrite** | 6.14 |

Dead code rule: when the new game builds and the gate passes, grep the repo for every deleted export
name; nothing may remain.
