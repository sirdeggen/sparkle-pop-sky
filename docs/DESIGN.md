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

## 2. Story bible

### 2.1 Cast and voices

All lines are spoken with `voice.speak(text, { who })` and shown as text. `who` comes from the table.
Nell is the narrator voice, so a speaker chip shows her name in the caption (a small owl face, the word "Nell").

| Who | Id for `who` | Age and look (details in 6.9) | Where |
|---|---|---|---|
| **Nell**, barn owl, keeper of the sky | `narrator` | old, wise, a little dry; round brass spectacles | every chapter, on a perch near Audrey |
| **Audrey** | `audrey` | 5 to 6, golden blonde ponytail, mustard coat | the player |
| **Wick**, a small star | silent | warm gold, rides the wand tip, the hint helper | always |
| **Mia** | `mia` | 7, long black hair, teal duffle coat | chapter 1 |
| **Luke** | `luke` | 7, dark brown swept hair, in a rowing boat | chapter 2 |
| **Hugh** | `hugh` | 6, short auburn hair, yellow rain jacket | chapter 2 |
| **Olivia** | `olivia` | 6, pale blonde bun, grey earmuffs | chapter 3 |
| **Bella** | `bella` | 5, chestnut plait, red bobble hat | chapter 3 |
| **Tristan** | `tristan` | 7, sandy hair, teal bike helmet | chapter 4 |
| **Mommy**, **Daddy** | `mommy`, `daddy` | long green coat, long light-brown hair; grey parka, short blond hair | chapter 5 |

### 2.2 How the virtue shows in play

1. **The waking ritual.** Each chapter opens with one sleepy star in a bubble. She must *hold* a
   finger on it, still and calm, for 1.0, 1.2, 1.4, 1.6, 1.8 seconds. A hurried tap makes it shiver
   and bob; Nell says "Softly. Stay with it a little longer." and nothing is lost. Only a gentle hand
   wakes it. The woken star joins Wick and glows brighter in each later chapter.
2. **Carrying softly.** A bubble carried fast squashes along its path and trails sparks; carried
   slowly it glows warmer and rings a clearer note. It makes no difference to success. It makes a
   difference to how the hand feels, which is the lesson.
3. **The spare star.** Chapters 1 to 4 each end with one bubble left over. She chooses, with two equal
   picture buttons, to *give it to the traveller* (kindness to the one beside you) or *send it up* (hope
   for everyone further off). Both are right. Each leaves a different, visible mark in My Sky, and she
   can change her mind at any time ("mending", 5.3).
4. **Mending is part of the work.** Undo is shown as Wick taking a bubble back. The first time she uses it
   in a chapter Nell says "Taking one back is fine. Mending is part of the work."
5. **No hurry, no loss.** After 25 quiet seconds Wick hops softly beside the next useful thing. Hints are
   free and never counted. A solved puzzle can always be played again.

### 2.3 Rules for every line

At most 12 words (the longest are marked and tested). Active, plain, a little witty. No baby talk.
One idea a line. Ids are `chN.xxx` or `pNN.xxx`; they are used by `story.js`, by voice prefetch and by
tests. Praise names the effect.

Line kinds per puzzle: `i` instruction (spoken when the puzzle opens), `s` solved, `h1` hint level 1.
Generic lines are in 2.8.

### 2.4 Chapter 1: Lantern Hill (dusk)

Scene: the porch at the foot of the hill, a path of five dark lamp posts climbing to the pines, fireflies,
a rose horizon. Mia stands halfway up with a dark lantern. The sleepy star is in a firefly jar on the fence.

| Id | Who | Line |
|---|---|---|
| ch1.legacy | narrator | You popped so many bubbles before. Now we set them free. *(only if the old save had any sky done)* |
| ch1.o1 | narrator | Good evening, Audrey. I am Nell, keeper of the sky. |
| ch1.o2 | narrator | A wind shook the stars loose tonight. |
| ch1.o3 | narrator | They fell softly, each one inside a bubble. |
| ch1.o4 | narrator | Without stars, travellers cannot find their way home. |
| ch1.o5 | audrey | I will be very careful with them. |
| ch1.o6 | narrator | Stars wake for a calm, warm hand. Try this one. |
| ch1.ritual | narrator | Hold your finger on the sleepy star. |
| ch1.soft | narrator | Softly. Stay with it a little longer. *(a short tap; once per ritual)* |
| ch1.woke | narrator | There. It trusts you. This little one is Wick. |
| ch1.hello | audrey | Hello, Wick. |
| ch1.o7 | narrator | Up the hill, a lantern has gone out. |
| ch1.o8 | mia | My lantern is dark. I cannot see the path home. |
| ch1.o9 | narrator | A lantern shines when it holds enough sparks. |
| p01.i | narrator | Carry bubbles to Mia's lantern. Make four sparks. |
| p01.h1 | narrator | Which bubbles have sparks that add up to four? |
| p01.s | narrator | Four sparks! The lantern is glowing. |
| p02.i | narrator | Two lanterns share one pool. Use every bubble. |
| p02.h1 | narrator | Which two bubbles make five? |
| p02.s | mia | Two lanterns! Now I can see the whole path. |
| p03.i | narrator | This lantern has two clasps. Make exactly ten. |
| p03.h1 | narrator | Look for a pair of bubbles that makes ten. |
| p03.s | narrator | Ten! Those two bubbles are friends of ten. |
| p04.i | narrator | Light four lanterns. Each needs five, a different way. |
| p04.h1 | narrator | Try one big bubble first. Then fill the gap. |
| p04.same | narrator | Same friends, same way. Try another mix. *(a lantern copies an earlier one)* |
| p04.s | narrator | Four different ways to make five. |
| ch1.c1 | mia | Thank you, Audrey! I can see the whole hill now. |
| ch1.c2 | narrator | One star is left over. Where should it go? |
| ch1.give | mia | I will keep it close all the way home. |
| ch1.up | narrator | It rises and settles above the hill, for others to see. |
| ch1.c3 | narrator | The hill is bright again. Look at what you made. |

Choice buttons (chapter 1): "Give it to Mia" (picture: a hand giving a bubble) and "Send it up" (picture:
a bubble rising). Chapters 2 to 4 use the same pictures with the traveller's name.

### 2.5 Chapter 2: Mirror Lake (deep night, aurora)

Scene: a black lake with a faint aurora, a small wooden jetty, a rowing boat with Luke at the oars and Hugh
at the bow, a dark lamp on the boat, a string of pale paper lanterns across the bay. The sleepy star floats
on the water.

| Id | Who | Line |
|---|---|---|
| ch2.o1 | narrator | Next comes the lake, so still it holds the sky. |
| ch2.o2 | narrator | Tonight the sky in the water is empty. |
| ch2.o3 | luke | Hugh, I cannot see the shore anywhere. |
| ch2.o4 | hugh | Our boat lantern will not shine. It needs light. |
| ch2.o5 | narrator | Light comes in colours. First, wake this star. |
| ch2.ritual | narrator | Hold still while the ripples settle. |
| ch2.soft | narrator | Softly. Keep your finger still. |
| ch2.woke | narrator | Good. Even the water is calm now. |
| p05.i | narrator | Make yellow light. Carry two colours to the lens. |
| p05.h1 | narrator | What do red and green make together? |
| p05.s | narrator | Red light plus green light makes yellow. |
| p06.i | narrator | Make rose light. The lens holds only so much. |
| p06.h1 | narrator | A pale colour is a bright colour with white in it. |
| p06.s | narrator | Rose! A dim red and dim white make it. |
| p06.big | narrator | Too bright. That light will not fit. *(a bubble overflows the lens; once per puzzle)* |
| p07.i | narrator | Finish the garland. Which colours are missing? |
| p07.h1 | narrator | What comes after red? Look at the neighbours. |
| p07.s | hugh | It goes back to red. It is a wheel! |
| p08.i | narrator | Paint the paper lanterns. Paint takes light away. |
| p08.h1 | narrator | Two paints together can make a new colour. |
| p08.s | narrator | Yellow paint and cyan paint make green paint. |
| ch2.c1 | luke | Three bright lanterns! Now I can see the shore. |
| ch2.c2 | narrator | One light is left over. Where should it shine? |
| ch2.give | hugh | We will hang it on the bow. |
| ch2.up | narrator | It floats out, and the whole lake glows softly. |
| ch2.c3 | narrator | The lake is shining. Your colours are in the sky. |

### 2.6 Chapter 3: Pine Ridge (midnight, cold, flurries clearing)

Scene: a ridge track between dark pines, snow lying, a few flakes still falling, the Milky Way a pale band, a
cabin window glowing far off. Olivia and Bella lean into a sledge rope. The sleepy star is frosted on a pine
bough.

| Id | Who | Line |
|---|---|---|
| ch3.o1 | narrator | Now the ridge, where the pines touch the stars. |
| ch3.o2 | bella | Which way is north? The cabin is north. |
| ch3.o3 | olivia | We have walked so far. Which way now? |
| ch3.o4 | narrator | Some star shapes have guided people for thousands of years. |
| ch3.o5 | narrator | Wake this frosty star. It needs a long, warm hold. |
| ch3.ritual | narrator | Hold your finger on the frosty star. |
| ch3.soft | narrator | Softly. Warm it a little longer. |
| ch3.woke | narrator | The frost melts. Wick is glad. |
| p09.i | narrator | Join the stars with one thread. Follow each line once. |
| p09.h1 | narrator | Begin at one end of the W. |
| p09.s | narrator | Cassiopeia. In old stories, a queen on her chair. |
| p10.i | narrator | Find the Pole Star. Measure the pointers' gap along the line. |
| p10.h1 | narrator | Follow the pointers upward. Count the gaps. |
| p10.h2 | narrator | The Pole Star is about five gaps along. |
| p10.s | narrator | The Pole Star shows north. It hardly moves. |
| p11.i | narrator | Trace every line of the Big Dipper, once only. |
| p11.h1 | narrator | Some stars have an odd number of lines. Start at one. |
| p11.stuck | narrator | That thread is stuck. Take it back and start elsewhere. |
| p11.s | narrator | The Dipper is the Great Bear's body and tail. |
| ch3.c1 | bella | North! Now we know the way to the cabin. |
| ch3.c2 | narrator | One star is left over. Where should it go? |
| ch3.give | olivia | We will light the cabin window with it. |
| ch3.up | narrator | It joins the Great Bear and shines for the whole ridge. |
| ch3.c3 | narrator | The ridge is clear. Look at the stars you set. |

After chapter 3, once per sitting: `rest.offer` (narrator) "That was a long walk. The stars will wait for you." with two
equal buttons "Rest" (goes to the title; saved) and "Keep going".

### 2.7 Chapter 4: Moon Meadow (moonrise, mist) and Chapter 5: The Long Way Home

**Chapter 4 scene:** a frosty meadow, bare birches, ground mist in bands, a large dark moon disc low over the
hedge that makes no light yet, Tristan walking his bike. The sleepy star sits in a dandelion clock.

| Id | Who | Line |
|---|---|---|
| ch4.o1 | narrator | Now the meadow, where the moon should be rising. |
| ch4.o2 | tristan | The moon is hiding. It is different every night! |
| ch4.o3 | narrator | The moon makes no light of its own. |
| ch4.o4 | narrator | It borrows light from the sun, like a mirror. |
| ch4.o5 | tristan | Then why does it change shape? |
| ch4.o6 | narrator | Let us find out. First, wake this star. |
| ch4.ritual | narrator | Hold your finger on the dandelion star. |
| ch4.soft | narrator | Softly. Dandelions are easily startled. |
| ch4.woke | narrator | It is awake. Wick is dancing. |
| p12.i | narrator | Put the moons in order along the string. |
| p12.h1 | narrator | Begin with the dark moon. It grows a little each night. |
| p12.s | narrator | New, growing, full, shrinking, new. The moon goes round. |
| p13.i | narrator | Turn the lamp to show the moon asked for. |
| p13.t1 | narrator | A half moon, growing. |
| p13.t2 | narrator | A full moon. |
| p13.t3 | narrator | A thin moon, shrinking. |
| p13.right | narrator | From here, a growing moon shines on its right side. *(after t1)* |
| p13.h1 | narrator | Where must the lamp be for a half moon? |
| p13.s | narrator | Half the moon is always lit. We see some of that half. |
| p14.i | narrator | Fill the ring. Growing on the right, shrinking on the left. |
| p14.h1 | narrator | Which moon is thin and shines on the right? |
| p14.s | narrator | Eight moons make a ring. Then it begins again. |
| ch4.c1 | tristan | Now I know why the moon changes. Thank you! |
| ch4.c2 | narrator | One star is left over. Where should it go? |
| ch4.give | tristan | Perfect for my bike lamp! |
| ch4.up | narrator | It hangs near the moon, where the owls will like it. |
| ch4.c3 | narrator | Moonlight on the meadow. Look at your ring of moons. |

**Chapter 5 scene:** a wide white valley, a river with a dark stone bridge, a farm window with a lamp (home),
cloud breaking up, a rose line on the horizon. Two small figures far off on the snow path. The sleepy star is
in the bare apple tree by the gate.

| Id | Who | Line |
|---|---|---|
| ch5.o1 | narrator | Last, the valley. The longest way home. |
| ch5.o2 | narrator | Two travellers are crossing the snow, slowly. |
| ch5.o3 | audrey | That is Mommy and Daddy! |
| ch5.o4 | mommy | Audrey! We can see our house, but not the bridge. |
| ch5.o5 | daddy | Is there a star we can steer by? |
| ch5.o6 | audrey | Wait for me. I am bringing the stars. |
| ch5.o7 | narrator | Wake this last star. Take your time. |
| ch5.ritual | narrator | Hold your finger on the sleepy star. |
| ch5.soft | narrator | Softly. This one is the shyest. |
| ch5.woke | narrator | Wick is brighter than ever. |
| p15.i | narrator | Draw Orion. You have two threads. |
| p15.h1 | narrator | Count the lines at each star. Which are odd? |
| p15.s | daddy | I see Orion! Now I know where we are. |
| p16.i | narrator | Draw the Great Thread. Only three threads. |
| p16.h1 | narrator | Threads start and end at the odd stars. |
| p16.s | narrator | The Bear and the Queen share one thread of light. |
| p17.i | narrator | Light the bridge. Each lantern needs sparks and a colour. |
| p17.h1 | narrator | Which lantern is the easiest to finish first? |
| p17.s | narrator | All three lanterns glow. The bridge is safe. |
| ch5.c1 | mommy | We can see the bridge! We are coming across. |
| ch5.c2 | daddy | We followed your stars the whole way, Audrey. |
| ch5.c3 | narrator | Dawn is coming. The sky is steady again. |
| ch5.c4 | narrator | One bubble is left, and it is yours. |
| ch5.make | narrator | Place up to seven stars. Join them with threads. |
| ch5.name | narrator | What will you call your star picture? |
| ch5.named | narrator | A new star picture for the sky. |
| ch5.c5 | narrator | Every star is home. Every traveller is home too. |
| ch5.c6 | mommy | Come inside, star keeper. Breakfast is ready. |
| ch5.c7 | narrator | Come back whenever the sky needs a gentle hand. |

`ch5.named` is spoken after the name itself, which the voice reads alone first (`voice.speak(name)`).

### 2.8 Generic lines (kinds of puzzle share them)

| Id | Who | Line | When |
|---|---|---|---|
| gen.nofit | narrator | There is not enough room for that bubble. | a bubble would overfill a lantern (once per puzzle) |
| gen.gap | narrator | The lantern has a gap. Take a bubble back out. | all placed, wrong total |
| gen.h2 | narrator | This one will help. | hint level 2 |
| gen.h3 | narrator | Watch. I will show you one step. | hint level 3 |
| gen.undo | narrator | Taking one back is fine. Mending is part of the work. | first Undo in a chapter |
| gen.again | narrator | Would you like to play this one again? | a solved puzzle is reopened |
| gen.change | narrator | Of course. Stars can move. | she changes a spare-star choice |
| gen.next | narrator | Ready for the next one? | after a puzzle's solved beat, with the Next button |
| gen.wait | narrator | Take your time. The stars will wait. | only if she presses Hint twice in a row |

### 2.9 Resting scenes and what is said in them

Every chapter ends at a resting scene, the chapter's place at night with what she made glowing: no puzzle
on screen, Audrey, Nell, Wick and the traveller (now glad) in the picture. Three equal-weight buttons (same
size, same style, side by side): **Stay and look** (picture: an eye), **Next chapter** (picture: a path),
**Free play** (picture: a star with a brush). Nothing starts by itself. After the last chapter the middle
button reads **Chapters** and opens the chapter list.

*Stay and look*: the buttons fold away and the scene drifts very slowly. Tapping any made thing makes Nell
speak its `tell` line (2.10); tapping a traveller makes them say their `home` line; tapping Wick makes him hop.
A small **Back** button (icon + word) brings the three buttons back.

### 2.10 What Nell says about each thing she made (the star book)

Spoken and shown when a thing in My Sky or a resting scene is tapped. They hold the facts, so each was
checked: a growing moon shines on its right only north of the equator (Nell says "from here"); Cassiopeia
circles the Pole Star; Betelgeuse is a cool red star and Rigel a hot blue-white one; the Big Dipper is a
group of seven stars inside the constellation of the Great Bear.

| Thing | Line |
|---|---|
| lantern (ch1) | This lantern holds {n} sparks. |
| ribbon from p05 | Red and green light make yellow. |
| ribbon from p06 | Red with a little white makes rose. |
| ribbon from p07 | The colours go round like a wheel. |
| ribbon from p08 | Yellow paint and cyan paint make green paint. |
| Cassiopeia | Cassiopeia, a queen on her chair. She circles the Pole Star. |
| Pole Star | The Pole Star shows north. It stays almost still. |
| Big Dipper | The Big Dipper is the Great Bear's body and tail. |
| moon ring, whole | Eight moons, then round again. |
| new | New moon. Its lit side faces away from us. |
| waxing crescent | A thin curve of light, growing. A crescent is a thin curve. |
| first quarter | First quarter. A quarter of the way round, and half lit. |
| waxing gibbous | Gibbous means bulging: more than half lit, not yet full. |
| full | Full moon. The sun lights all the side we see. |
| waning gibbous | Shrinking, and still bulging. |
| last quarter | Last quarter. Half lit, on the left. |
| waning crescent | A thin curve of light, shrinking. |
| Orion | Orion the hunter. His belt is three stars in a row. |
| Betelgeuse | Betelgeuse glows red. Red stars are cooler. |
| Rigel | Rigel glows blue-white. Blue stars are hotter. |
| Great Thread | A thread from the Bear to the Queen, through the Pole Star. |
| bridge | Three lanterns lit the bridge home. |
| own picture | {name}, a star picture by Audrey. |
| traveller home line | {Name} is home, warm and safe. |
| tonight's moon | Tonight's real moon looks like this. |

The word "cyan" is explained once (ribbon line, and the hint text under the cyan paint pot: "cyan, a bright
blue-green").
