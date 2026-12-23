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
| gen.stuck | narrator | That thread is stuck. Take it back and start elsewhere. | a thread puzzle can no longer be finished |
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

## 3. Core interaction

### 3.1 Principles

- Everything she touches is a **physical thing that tells her what is wrong**: a bubble that is too big
  does not fit and floats back; a lantern with a gap stays dim; a thread cannot be pulled where no line
  exists; a ring of moons has a dark link where two moons do not belong together.
- **Drag and tap-tap both work** for every placement. **Undo** (Wick takes the last thing back) is on
  every puzzle. Snapping is generous; nothing needs precision.
- No wrong sound exists. The "no" is always a soft, low, short, quiet note (sine, 196 to 180 Hz, 0.2 s,
  gain 0.03) with a visible reason beside it.
- Units. `u = clamp(min(W, H) / 768, 0.62, 1.4)` (W and H are the CSS size of the stage). Sizes below
  are in CSS px at u = 1 and are multiplied by `u`, except that **no target is ever smaller than 64 px
  and main actions are never smaller than 84 px**. Safe-area insets are respected at all four edges.

### 3.2 Input layer

One `input.js` listens on the stage root (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`,
`lostpointercapture`), `touch-action: none`, `setPointerCapture` in a try/catch (some iOS builds refuse).

- The first pointer that lands on a movable thing owns the gesture. A second finger is ignored until the
  first ends (it never cancels anything, never penalises).
- A move under 10 px is still a tap. A tap on a thing selects it (tap-tap); a tap on a socket places the
  selected thing there; a tap on empty sky clears the selection. Selection has no time limit.
- `pointercancel` and a finger lifting outside the stage count as "released over nothing".
- Buttons (DOM `<button>`) use `bindPress` from `src/press.js`, never raw `click`.
- Hit order: HUD buttons, then movable things (topmost first, hit radius = visual radius + 12 px), then
  sockets (to take a thing back), then the stage.
- The canvas draws everything in the stage. For each movable thing and each socket there is also a
  transparent `<button>` positioned by `transform` each frame, with an `aria-label` ("Bubble with 3 sparks",
  "Lantern, needs 4, has 2"). These give focus, a screen-reader name, Switch Control, and the test hook
  something real to find. They are at least 64 px; they have `pointer-events: none` (the stage handles
  the pointers) but are focusable, and Enter or Space on one acts as a tap.

### 3.3 Carrying a bubble (kinds `bond`, `light`, `moon` order and ring, `bridge`)

| Moment | What happens | Numbers |
|---|---|---|
| Pick up | the bubble scales to 1.08, a warm halo opens, its shadow on the ground lengthens, a soft rising note plays | 120 ms ease-out |
| Carry | the bubble follows the finger on a spring with a little lag; it squashes along its velocity up to 9 percent and sheds one spark per 40 px of fast travel; moving slowly (under 160 px/s) makes the halo warmer and the bubble clearer | spring k = 170, damping ratio 0.8 |
| Over a socket that can take it | the socket opens a little and glows "open for you"; the other sockets stay as they are | within socket radius + 48 px |
| Over a socket that cannot take it | the socket stays calm; no highlight | |
| Release over a socket that can take it | the bubble glides in, opens with a soft ring "pop", its sparks fly in one by one (a note per spark) | 260 ms glide, 90 ms per spark |
| Release over a socket that cannot take it | the bubble hovers at the rim and shivers once, the reason shows (the lantern's free slots flicker, or the lens glares), then it drifts back to where it was picked up | 700 ms |
| Release anywhere else | the bubble stays there, bobbing; she may arrange bubbles as she likes | nothing is returned or teleported |
| Tap-tap | tap a bubble: halo pulses; every socket that can take it glows softly; tap a socket: the bubble floats there along a gentle arc | 420 ms |
| Take back | drag or tap a placed bubble's sparks in a socket: they gather, a new bubble is blown from the socket and floats out | 400 ms |

The pop sound is a soft glass note (7.2). Nothing explodes. The star inside is never "destroyed".

### 3.4 Sockets by kind

| Kind | Socket | Shows | Accepts |
|---|---|---|---|
| `bond` | **Lantern** (paper lantern with a brass cap, a hanging tag with the target numeral) | ghost sparks in a ten-frame style grid (two rows of five; 1 to 11 slots), a brass **clasp** ring per allowed bubble when `clasps` is set | a bubble whose sparks fit in the free slots (and a free clasp) |
| `light` add | **Lens** (a round lake window of dark glass) | each light a soft disc, overlapping additively; the sum in the middle; a ring swatch of the target colour and its name | a bubble whose light keeps every channel at 2 or below (the lens "holds only so much") and a free clasp |
| `light` garland | **Gap lanterns** (small lenses) | as the lens; the finished garland ribbon runs through all lanterns | same, with `clasps` |
| `light` paint | **Paper lantern** (white) | a coat per paint, multiplied (min per channel) | a paint pot; up to `clasps` coats |
| `moon` order | **Hook** on a string | a moon; a gold link between neighbours when the second follows the first in the cycle | any moon bubble |
| `moon` ring | **Slot** in a ring of eight | as above; given moons are fixed | any moon bubble in a gap |
| `bridge` | **Bridge lantern** with a colour rim and a spark grid | sparks and mixed colour; target numeral and colour swatch with name | as `bond` plus the `light` capacity rule, up to `maxPer` bubbles |

Colour is never the only cue: every light bubble and every swatch carries its name in a small pill (16 px
Andika bold); every moon has its shape; every constellation has its name chip.

### 3.5 Threads (kinds `thread` and `pointer`)

Stars are sleeping star-bubbles on the sky. The figure is shown as a faint dotted outline (dash 2 on 10,
3 u wide, lilac at 50 percent). A traced line is a 5 u line of light (gold core `#FFE08A`, halo `#FFB86B`
at 40 percent) with a slow shimmer running along it.

- **Start.** Touch within 56 px of a star (nearest star wins: a Voronoi rule, so there is never a gap
  between hit areas). The star opens with a soft ring (its bubble thins and a star shows) and the thread
  starts there.
- **Drag.** A live thread runs from the end star to the finger as a gentle curve (a control point sags
  by 12 percent of the length and settles on a spring). When the finger comes within 56 px of a star that
  is joined to the end star by an **untraced** line, the thread snaps to that star, the line fills with
  light along its length (200 ms) and the finger may carry on. A line that does not exist cannot be
  drawn: the live thread stretches to 1.6 times the distance and springs back, with no sound.
- **Lift.** The live thread retracts to the last star. Traced lines stay.
- **Continue or begin again.** Touch the end star to carry on. Touch any other star to begin a new thread
  if a spool is left; if none is left the star shivers and Wick hops towards Undo.
- **Spools.** Only puzzles with more than one spool show them: a row of small reels (icon + "Threads: 2 left"),
  top of the chart zone.
- **Stuck.** After a lift, if lines remain that can no longer all be traced (`canFinish` is false), the end
  star dims softly, Wick hops to Undo, and `gen.stuck` is spoken once per puzzle. Undo takes back the last line (and, if a
  thread has no line left, the thread).
- **Solved.** Every line traced: the figure blooms (stars open, lines brighten for 1.2 s), its name rises
  in Comfortaa as a chip, and the `s` line is spoken.
- **Pointer puzzle** (`pointer`, p10). Touch Merak or Dubhe and drag along the line. The thread leaves
  the pointers locked to their line; the finger only chooses its length (the finger is projected onto
  the line). Small gold beads mark each gap, measured from Dubhe, numbered 1, 2, 3 in tiny circles. A tag at
  the tip says "about 3 gaps". On release the tip snaps to the nearest loose bubble within `snap` (60 chart
  units, scaled to the screen): if it is Polaris within `accept` (4.7 to 5.7 gaps) the Pole Star opens and the
  puzzle is solved; any other bubble wobbles, shows its gap count for two seconds, and the thread retracts.
  Only Polaris is a named real star; the other bubbles are loose bubbles with no name.

### 3.6 The lamp and the moon (kind `moon`, mode `lamp`)

Audrey stands at the bottom of the stage looking up; the moon hangs above her; a ring of 150 u radius runs
round the moon; a lamp (a lantern, 48 px hit) rides the ring. Lamp angle `theta` is 0 at the top (the lamp
behind the moon), 90 on her right, 180 at the bottom (behind her), 270 on her left. The moon is drawn lit by
the lamp: lit fraction `(1 - cos theta) / 2`, lit on the right for theta below 180 and on the left above 180
(the terminator is an ellipse of half-width `|cos theta|` times the radius). Drag the lamp round the ring;
a tap on the ring sends the lamp there in 400 ms. Three target moons wait as thumbnails at the top, one after
another. A target is met when she releases (or rests for 1.0 s) within the tolerance (25 degrees). Eight small
tick marks on the ring (one per 45 degrees) are drawn but not labelled.

### 3.7 Feedback matrix

| Event | Sees | Hears |
|---|---|---|
| bubble picked up | halo, lift | soft rise (A5 sine, 0.08 s) |
| bubble opens in a socket | ring, sparks fly in | one note per spark, rising up the scale; a lens or lantern chime when it is exactly right |
| exact fit | lantern glows warm, light spills onto the ground | three-note chime (7.2) |
| does not fit | hover, shiver, reason | the soft low note |
| thread snaps to a star | line fills with light | one glass note per star, pitch by position |
| thread stuck | end star dims, Wick hops | two-note soft fall (E5, C5, quiet) |
| puzzle solved | the made thing blooms (lantern, ribbon, figure, ring, bridge); the `s` line; the Next button | the solved chime, then the line |
| hint | see 3.8 | a small star-twinkle |
| choice made | the mark appears in the scene | one low warm note |

No effect lasts longer than 2.4 s. No screen shake, flash or confetti. Light never flashes faster than twice
a second.

### 3.8 Hint ladder

One **Hint** button (Wick's face, the word "Hint") on every puzzle screen, always visible.

| Press | What happens | Text |
|---|---|---|
| Idle for 25 s | Wick hops softly beside the first element of the next useful step, three hops, then rests. At most one wiggle per 25 s; it stops after three until she acts. | none |
| 1 | **Look here.** A soft pulse of light on the area that matters (a socket, a star, the ring) for 2.5 s. | the puzzle's `h1` line |
| 2 | **A partial step.** Wick glows the one thing to use next (one bubble, one star, one slot). | `gen.h2`, and the puzzle's `h2` where it has one (p10) |
| 3 | **Show me.** Wick performs that one step, slowly, with the same animation as the player's own; it counts as a normal move and can be undone. | `gen.h3` |

The ladder resets after any move of hers. A fourth press repeats level 3 for the next step. Hints are not
counted anywhere and nothing is ever said about them.

**How the next step is found** (`hints.js`, pure, tested). Given the current state:

1. If the state is on a path to a solution, the step is the next move of the nearest solution (the stored
   one if it is still consistent, otherwise any found by the solver, which is exhaustive at these sizes).
2. If it is not, the step is `take` of the placed thing which breaks all solutions (last placed first).
   Wick takes it back, which is itself the lesson.
3. For `thread`: the next line of a legal trail from the current end star, or `take` if stuck.
4. For `lamp`: the angle of the current target. For `pointer`: the ray and the 5th bead. For `ring` and
   `order`: the moon for the first empty slot.

Level 1 targets (what glows): `bond` the lantern; `light` the lens or gap lanterns; `thread` the star at the
start of the next line; `lamp` the ring; `ring` the first gap; `bridge` the lantern named by `h1`.

### 3.9 Puzzle life cycle

`intro` (the puzzle slides in; its `i` line is spoken once; she can already act) then `play` then
`solved` (the beat in 3.7, 2.4 s, then the Next button, 84 px, icon + "Next") then `done`. A puzzle she
has finished is kept in the save; replaying it later never changes progress. A reload mid-puzzle restores
the puzzle and every piece (8.3). The speaker button beside the caption repeats the current line, and so
does a tap on the caption.

## 4. The puzzles

Seventeen puzzles in five chapters. Data below is copied from `docs/puzzle-data.mjs` (the canonical copy); `docs/verify-puzzles.mjs` has proved each one solvable, has checked the stored solution, and prints the counts quoted here. Difficulty is 1 (a four-year-old can) to 10 (an adult will pause).

| Id | Chapter | Puzzle | Kind | New idea | d |
|---|---|---|---|---|---|
| p01 | 1 Lantern Hill | Mia's lantern | bond | sparks add up to a number | 1 |
| p02 | 1 Lantern Hill | Two lanterns, one pool | bond | two lanterns share one pool; every bubble is used | 2 |
| p03 | 1 Lantern Hill | Friends of ten | bond | friends of ten: a lantern with exactly two clasps | 3 |
| p04 | 1 Lantern Hill | Five ways | bond | five different ways: no two lanterns the same | 4 |
| p05 | 2 Mirror Lake | Yellow light | light / add | light adds to light: red and green make yellow | 4 |
| p06 | 2 Mirror Lake | Rose light | light / add | a dim light and white make a pale colour; the lens holds only so much | 5 |
| p07 | 2 Mirror Lake | The colour garland | light / garland | a pattern of colours: red, yellow, green, cyan, blue, magenta, and round again | 5 |
| p08 | 2 Mirror Lake | Paint the lanterns | light / paint | paint takes light away: yellow paint and cyan paint make green paint | 6 |
| p09 | 3 Pine Ridge | Cassiopeia | thread | a thread of light joins the stars of a real constellation | 4 |
| p10 | 3 Pine Ridge | The Pole Star | pointer | the two pointer stars show where the Pole Star is: about five gaps on | 5 |
| p11 | 3 Pine Ridge | The Big Dipper | thread | trace every line once: start at a star with an odd number of lines | 6 |
| p12 | 4 Moon Meadow | The moon string | moon / order | the moon goes round and round: new, growing, full, shrinking, new | 5 |
| p13 | 4 Moon Meadow | The lamp and the moon | moon / lamp | the moon is always half lit; the lamp shows how much of the lit half we see | 6 |
| p14 | 4 Moon Meadow | The ring of eight moons | moon / ring | eight moons in a ring: growing on the right, shrinking on the left | 7 |
| p15 | 5 The Long Way Home | Orion | thread | some figures need two threads: count the stars with an odd number of lines | 7 |
| p16 | 5 The Long Way Home | The Great Thread | thread | the Great Thread from the Bear to the Queen: three threads, no more | 9 |
| p17 | 5 The Long Way Home | Three lanterns on the bridge | bridge | three lanterns need a count and a colour; one bubble stays behind | 10 |

### 4.1 Rules shared by every kind

- **Capacity, never clamping.** A lantern shows its free spark slots; a lens and a gap lantern hold at most 2 in each of red, green and blue. A bubble that would overflow does not fit (it hovers, shivers and returns). Light is therefore always exact: red + dim white glares, it does not quietly become rose.
- **Colour values.** A light is `[r, g, b]` with each 0, 1 (dim) or 2 (full). Drawn level: 0 is off, 1 is 55 percent, 2 is 100 percent of the channel, composited with `lighter` onto a dark lens (`#0B0F2A`). Paint is the opposite: each coat keeps, per channel, the smaller of the light and the paint's own value (so yellow `[2,2,0]` over cyan `[0,2,2]` keeps `[0,2,0]`, green).
- **Names for every mix** (the tag under a lens, and in the star book). `LIGHT_NAMES`, by `rgb` digits: 200 red, 020 green, 002 blue, 220 yellow, 022 cyan, 202 magenta, 222 white, 100 dim red, 010 dim green, 001 dim blue, 110 dim yellow, 011 dim cyan, 101 dim magenta, 111 dim white, 210 orange, 120 lime, 021 mint, 012 sky blue, 102 violet, 201 raspberry, 211 rose, 121 pale green, 112 periwinkle, 221 cream, 122 ice, 212 pink, 000 dark.
- **Charts.** A chart has a box `[w, h]` and is fitted to its zone with "contain" (zones in 6.10). Positions are real right ascension and declination projected flat, then rotated to read the familiar way up; spacing between stars is stretched so a finger can reach each one (so the shapes are true, the distances are not). p10 alone keeps the pointer geometry honest: Dubhe to Polaris is 5.2 gaps. The verifier checks, in screen pixels, that stars are at least 64 px apart on landscape and portrait (the smallest is p10's pointer gap, 65 px).
- **Stars have real names**, shown in the star book only: Alkaid, Mizar, Alioth, Megrez, Phecda, Merak, Dubhe (the Big Dipper); Caph, Schedar, Gamma (the middle one, called only "the middle star"), Ruchbah, Segin (Cassiopeia); Meissa, Betelgeuse, Bellatrix, Alnitak, Alnilam, Mintaka, Saiph, Rigel (Orion).
- **Seeds.** Starting positions of bubbles come from `hash(puzzleId)` so a reload and the test hook find the same layout.

### 4.2 Chapter 1: Lantern Hill

#### p01 Mia's lantern (difficulty 1)

- **New idea:** sparks add up to a number.
- **Board:** One lantern with four ghost sparks. Four bubbles drift: 1, 3, 2, 2 sparks.
- **Discovery and solutions:** Two answers: 3 + 1 or 2 + 2. Putting 1 and 2 first leaves a gap that nothing fills, so she takes one back and discovers the other road.
- **Adds to My Sky:** The first lamp post on the hill path lights (warm gold).
- **Data and stored solution:**

```js
kind: "bond",
lanterns: [{"need":4}],
bubbles: [1,3,2,2],
solution: [[1,0],[0,0]],
```

#### p02 Two lanterns, one pool (difficulty 2)

- **New idea:** two lanterns share one pool; every bubble is used.
- **Board:** Lanterns needing 5 and 6. Five bubbles: 1, 2, 2, 3, 3 (11 sparks, exactly the two needs).
- **Discovery and solutions:** Every bubble is used. Two splits work: the 5-lantern takes 2 + 3 and the 6-lantern 1 + 2 + 3, or the 5-lantern takes 1 + 2 + 2 and the 6-lantern 3 + 3 (five arrangements, counting which of the two 2s or two 3s). She meets both by moving things round.
- **Adds to My Sky:** Lamp posts two and three light.
- **Data and stored solution:**

```js
kind: "bond",
lanterns: [{"need":5},{"need":6}],
bubbles: [1,2,2,3,3],
solution: [[1,0],[3,0],[0,1],[2,1],[4,1]],
```

#### p03 Friends of ten (difficulty 3)

- **New idea:** friends of ten: a lantern with exactly two clasps.
- **Board:** One lantern needing 10, with two clasps (it takes exactly two bubbles). Seven bubbles: 2 to 8.
- **Discovery and solutions:** Three pairs work: 2 + 8, 3 + 7, 4 + 6. The 5 has no partner (there is only one 5): a lovely thing to notice.
- **Adds to My Sky:** Lamp post four lights, brighter than the rest.
- **Data and stored solution:**

```js
kind: "bond",
lanterns: [{"need":10,"clasps":2}],
bubbles: [2,3,4,5,6,7,8],
solution: [[1,0],[5,0]],
```

#### p04 Five ways (difficulty 4)

- **New idea:** five different ways: no two lanterns the same.
- **Board:** Four lanterns, each needing 5. An endless fountain of bubbles of 1, 2, 3 and 4 sparks (a bubble fountain at the foot of the screen blows a fresh bubble of any size when she touches it).
- **Discovery and solutions:** There are exactly six ways to make five from 1 to 4 (4+1, 3+2, 3+1+1, 2+2+1, 2+1+1+1, 1+1+1+1+1). Any four different ones solve it. A lantern that repeats an earlier one dims, and the two identical sets of sparks are drawn in the same pattern so she can see the match; 4 + 1 and 1 + 4 are the same way ("same friends").
- **Adds to My Sky:** Lamp post five lights; the hill path is complete.
- **Data and stored solution:**

```js
kind: "bond",
lanterns: [{"need":5},{"need":5},{"need":5},{"need":5}],
supply: {"sizes":[1,2,3,4],"endless":true},
distinct: true,
solution: [[4,1],[3,2],[3,1,1],[2,2,1]],
```

### 4.3 Chapter 2: Mirror Lake

#### p05 Yellow light (difficulty 4)

- **New idea:** light adds to light: red and green make yellow.
- **Board:** The lens (target ring: yellow). Three light bubbles: red, green, blue. Two clasps.
- **Discovery and solutions:** Red and green make yellow. The other two pairs show magenta and cyan on the way, so she meets all three secondary colours by exploring.
- **Adds to My Sky:** A yellow aurora ribbon appears in the sky above the lake.
- **Data and stored solution:**

```js
kind: "light",
mode: "add",
lens: {"target":"Y","clasps":2},
bubbles: ["R","G","B"],
solution: [0,1],
```

#### p06 Rose light (difficulty 5)

- **New idea:** a dim light and white make a pale colour; the lens holds only so much.
- **Board:** The lens (target ring: rose, light vector 2,1,1). Seven bubbles: red, dim red, dim green, dim blue, dim white, green, blue. Three clasps.
- **Discovery and solutions:** Two roads to rose: dim red + dim white (a tint: a colour with white in it), or red + dim green + dim blue (the same three channels). Red + dim white glares: the lens holds only 2 in each channel.
- **Adds to My Sky:** A rose ribbon.
- **Data and stored solution:**

```js
kind: "light",
mode: "add",
lens: {"target":[2,1,1],"clasps":3},
bubbles: ["R","r","g","b","w","G","B"],
solution: [1,4],
```

#### p07 The colour garland (difficulty 5)

- **New idea:** a pattern of colours: red, yellow, green, cyan, blue, magenta, and round again.
- **Board:** A string of seven lanterns across the bay: red, ?, green, cyan, blue, ?, red. Two gap lanterns (small lenses, two clasps each). Six bubbles: red, red, green, blue, dim white, dim green.
- **Discovery and solutions:** The colours go round a wheel: red, yellow, green, cyan, blue, magenta, red. Yellow is red + green; magenta is red + blue (which is why there are two reds). The pattern is the clue: nothing tells her the missing colours in words.
- **Adds to My Sky:** A ribbon of all six colours (a small rainbow wheel in the lake).
- **Data and stored solution:**

```js
kind: "light",
mode: "garland",
row: ["R","Y","G","C","B","M","R"],
given: {"0":"R","2":"G","3":"C","4":"B","6":"R"},
gaps: [1,5],
clasps: 2,
bubbles: ["R","R","G","B","w","g"],
solution: {"1":[0,2],"5":[1,3]},
```

#### p08 Paint the lanterns (difficulty 6)

- **New idea:** paint takes light away: yellow paint and cyan paint make green paint.
- **Board:** Three white paper lanterns whose targets are red, green, blue. Six paint pots: yellow, cyan, magenta, yellow, cyan, magenta (two coats at most per lantern).
- **Discovery and solutions:** Paint takes light away: yellow over cyan lets only green through, yellow over magenta only red, cyan over magenta only blue. All six pots are needed. A single pot shows its own colour first so she sees the stacking.
- **Adds to My Sky:** Three painted lanterns (red, green, blue) hang from the jetty.
- **Data and stored solution:**

```js
kind: "light",
mode: "paint",
lanterns: [{"target":"R"},{"target":"G"},{"target":"B"}],
clasps: 2,
paints: ["Y","C","M","Y","C","M"],
solution: [[0,2],[1,3],[4,5]],
```

### 4.4 Chapter 3: Pine Ridge

#### p09 Cassiopeia (difficulty 4)

- **New idea:** a thread of light joins the stars of a real constellation.
- **Board:** Five stars in a W. One thread.
- **Discovery and solutions:** Start at either end. Starting in the middle leaves a line behind; she feels why with the first dead end.
- **Adds to My Sky:** Cassiopeia is added to the Pine Ridge sky.
- **Data and stored solution:**

```js
kind: "thread",
name: "Cassiopeia",
box: [1000,600],
spools: 1,
stars: {
  caph: [60,440],
  schedar: [226,160],
  gamma: [460,362],
  ruchbah: [676,261],
  segin: [940,440],
},
edges: [["caph","schedar"],["schedar","gamma"],["gamma","ruchbah"],["ruchbah","segin"]],
solution: [["caph","schedar","gamma","ruchbah","segin"]],
```

#### p10 The Pole Star (difficulty 5)

- **New idea:** the two pointer stars show where the Pole Star is: about five gaps on.
- **Board:** The Big Dipper in its place near the bottom, the two pointer stars (Merak and Dubhe) marked, four loose bubbles far above; Polaris is one of them.
- **Discovery and solutions:** Follow the pointers. One bubble sits about 2.5 gaps along, another beside the line at 5 gaps but far to the side, one far to the right; only the one at about five gaps on the line is the Pole Star (the thread tip passes within 60 units of it between 4.7 and 5.7 gaps).
- **Adds to My Sky:** Polaris is added, with a faint line down to the pointers.
- **Data and stored solution:**

```js
kind: "pointer",
name: "The Pole Star",
box: [1000,700],
stars: {
  alkaid: [257,585],
  mizar: [375,542],
  alioth: [447,565],
  megrez: [539,586],
  phecda: [572,660],
  merak: [708,635],
  dubhe: [708,539],
},
lonely: {
  polaris: [743,40],
  bright: [690,300],
  lamp: [520,90],
  far: [900,170],
},
from: "merak",
through: "dubhe",
answer: "polaris",
accept: [4.7,5.7],
snap: 60,
solution: {"ratio":5.2},
```

#### p11 The Big Dipper (difficulty 6)

- **New idea:** trace every line once: start at a star with an odd number of lines.
- **Board:** Seven stars, seven lines (a bowl of four lines and a handle of three). One thread.
- **Discovery and solutions:** Megrez has three lines and Alkaid one: those are the only two places a single thread can begin and end. Four solutions (two starts, and the bowl either way round). Starting at any other star fails, and she sees the dead end.
- **Adds to My Sky:** The Big Dipper is added.
- **Data and stored solution:**

```js
kind: "thread",
name: "The Big Dipper",
box: [1000,640],
spools: 1,
stars: {
  alkaid: [90,294],
  mizar: [303,216],
  alioth: [435,258],
  megrez: [602,296],
  phecda: [662,430],
  merak: [910,384],
  dubhe: [910,210],
},
edges: [["alkaid","mizar"],["mizar","alioth"],["alioth","megrez"],["megrez","phecda"],["phecda","merak"],["merak","dubhe"],["dubhe","megrez"]],
solution: [["alkaid","mizar","alioth","megrez","phecda","merak","dubhe","megrez"]],
```

### 4.5 Chapter 4: Moon Meadow

#### p12 The moon string (difficulty 5)

- **New idea:** the moon goes round and round: new, growing, full, shrinking, new.
- **Board:** A string with five hooks. Five moon bubbles: full, new, last quarter, first quarter, new.
- **Discovery and solutions:** The moon comes round: new, first quarter, full, last quarter, and new again. Only one order links all four gaps; the two new moons may swap.
- **Adds to My Sky:** Four moons on a string join the meadow sky.
- **Data and stored solution:**

```js
kind: "moon",
mode: "order",
moons: [4,0,6,2,0],
slots: [0,2,4,6,0],
solution: [1,3,0,2,4],
```

#### p13 The lamp and the moon (difficulty 6)

- **New idea:** the moon is always half lit; the lamp shows how much of the lit half we see.
- **Board:** The ring, the lamp, the moon, three target thumbnails: a growing half, a full moon, a thin shrinking crescent.
- **Discovery and solutions:** She finds, by moving the lamp, that the moon is always half lit and what we see depends on where the lamp is. Targets at 90, 180 and 315 degrees, tolerance 25.
- **Adds to My Sky:** A small lamp joins the ring of moons.
- **Data and stored solution:**

```js
kind: "moon",
mode: "lamp",
targets: [90,180,315],
tol: 25,
solution: [90,180,315],
```

#### p14 The ring of eight moons (difficulty 7)

- **New idea:** eight moons in a ring: growing on the right, shrinking on the left.
- **Board:** A ring of eight slots with five moons in place (new, first quarter, full, waning gibbous, last quarter) and gaps at 1, 3 and 7. Five bubbles: waning crescent, waxing crescent, waning gibbous, waxing gibbous, first quarter.
- **Discovery and solutions:** The two decoys (a second waning gibbous and a second first quarter) are the right shapes in the wrong places. The mirror pair (waxing and waning crescent, waxing and waning gibbous) is the heart of it: growing on the right, shrinking on the left.
- **Adds to My Sky:** The ring of eight moons is complete, and the real moon of tonight appears at its centre.
- **Data and stored solution:**

```js
kind: "moon",
mode: "ring",
given: {"0":0,"2":2,"4":4,"5":5,"6":6},
gaps: [1,3,7],
bubbles: [7,1,5,3,2],
solution: {"1":1,"3":3,"7":7},
```

### 4.6 Chapter 5: The Long Way Home

#### p15 Orion (difficulty 7)

- **New idea:** some figures need two threads: count the stars with an odd number of lines.
- **Board:** Eight stars, ten lines (a head, shoulders, a belt, a hourglass), two threads. Betelgeuse is a little red, Rigel a little blue-white.
- **Discovery and solutions:** Four stars have three lines (Betelgeuse, Bellatrix, Alnitak, Mintaka), so two threads are needed and enough: 480 sequences solve it. One thread cannot (she will try).
- **Adds to My Sky:** Orion is added.
- **Data and stored solution:**

```js
kind: "thread",
name: "Orion",
box: [700,900],
spools: 2,
stars: {
  meissa: [347,80],
  betelgeuse: [160,175],
  bellatrix: [441,216],
  alnitak: [235,566],
  alnilam: [337,500],
  mintaka: [431,419],
  saiph: [229,820],
  rigel: [540,765],
},
edges: [["meissa","betelgeuse"],["meissa","bellatrix"],["betelgeuse","bellatrix"],["betelgeuse","alnitak"],["bellatrix","mintaka"],["alnitak","alnilam"],["alnilam","mintaka"],["alnitak","saiph"],["mintaka","rigel"],["saiph","rigel"]],
solution: [["betelgeuse","meissa","bellatrix","betelgeuse","alnitak","alnilam","mintaka","bellatrix"],["alnitak","saiph","rigel","mintaka"]],
```

#### p16 The Great Thread (difficulty 9)

- **New idea:** the Great Thread from the Bear to the Queen: three threads, no more.
- **Board:** The Great Bear, the Pole Star and Cassiopeia on one chart, 13 lines, three threads. Dubhe is joined to Polaris and Polaris to the middle star of the W.
- **Discovery and solutions:** Six stars have an odd number of lines, so three threads are the least possible, and 1,152 sequences solve it. Two threads never do. Adults pause here: a thread may pass through a star many times.
- **Adds to My Sky:** The Great Thread glows from the Bear through the Pole Star to the Queen.
- **Data and stored solution:**

```js
kind: "thread",
name: "The Great Thread",
box: [1000,900],
spools: 3,
stars: {
  alkaid: [207,715],
  mizar: [388,649],
  alioth: [500,684],
  megrez: [642,717],
  phecda: [693,831],
  merak: [904,791],
  dubhe: [904,644],
  polaris: [864,304],
  caph: [247,203],
  schedar: [350,29],
  gamma: [495,155],
  ruchbah: [629,92],
  segin: [793,203],
},
edges: [["alkaid","mizar"],["mizar","alioth"],["alioth","megrez"],["megrez","phecda"],["phecda","merak"],["merak","dubhe"],["dubhe","megrez"],["dubhe","polaris"],["polaris","gamma"],["caph","schedar"],["schedar","gamma"],["gamma","ruchbah"],["ruchbah","segin"]],
solution: [["alkaid","mizar","alioth","megrez","phecda","merak","dubhe","megrez"],["dubhe","polaris","gamma","schedar","caph"],["gamma","ruchbah","segin"]],
```

#### p17 Three lanterns on the bridge (difficulty 10)

- **New idea:** three lanterns need a count and a colour; one bubble stays behind.
- **Board:** The bridge with three lanterns: 10 sparks of white light, 6 of magenta, 7 of blue. Eight bubbles. One must stay behind. Each lantern holds up to three bubbles; no channel may pass 2.
- **Discovery and solutions:** Exactly one arrangement works. The full white bubble (5 sparks) is a trap: nothing can complete the white lantern around it, so it is the one left over. White comes from a dim red, cyan and a second dim red (1 + 5 + 4 = 10). Twenty-five groups have the right count and wrong colour; five have the right colour and wrong count.
- **Adds to My Sky:** Three lit lanterns on the bridge; the spare white star becomes her first star.
- **Data and stored solution:**

```js
kind: "bridge",
lanterns: [{"need":10,"target":"W"},{"need":6,"target":"M"},{"need":7,"target":"B"}],
maxPer: 3,
bubbles: [{"n":1,"l":"r"},{"n":5,"l":"b"},{"n":5,"l":"C"},{"n":2,"l":"R"},{"n":4,"l":"r"},{"n":2,"l":"b"},{"n":4,"l":"B"},{"n":5,"l":"W"}],
solution: {"0":[0,2,4],"1":[3,6],"2":[1,5],"spare":7},
```



## 5. What she builds, how it is kept, how it is visited

### 5.1 My Sky (the thing that grows)

One illustrated night scene, always the same place, which fills as she plays. It is **a pure function of the
save**: `skyModel(save) -> elements[]`. Nothing in it is stored separately, so it cannot drift out of step.
It is reached from the title ("My Sky"), from every resting scene ("Stay and look" shows the same elements
of that chapter), and from the chapter list. Nothing is locked: a thing she has not made is simply not there
yet, and its place is left plain night, not a grey outline or a padlock.

Elements, what makes each appear, and where (stage fractions `x0 y0 x1 y1`; L is landscape, P portrait):

| Element | Appears when | L | P |
|---|---|---|---|
| Hill with five lamp posts; a post lights per puzzle p01 (1 post), p02 (2 and 3), p03 (4), p04 (5) | the puzzle is done | `.02 .52 .30 .92` | `.00 .62 .46 .93` |
| Lake and its reflection (always); jetty with three painted lanterns | p08 | `.28 .68 .60 .90` | `.00 .74 1.0 .90` |
| Aurora ribbons: one per puzzle p05, p06, p07 (a six-colour wheel ribbon), p08 (red, green, blue strands); the colour is the colour she mixed | each puzzle done | `.00 .02 1.0 .30` | `.00 .02 1.0 .28` |
| The Great Chart: Cassiopeia (p09), Polaris (p10), Big Dipper (p11), Great Thread (p16), drawn with the p16 coordinates | each puzzle done | `.29 .05 .71 .52` | `.30 .05 .98 .45` |
| Orion | p15 | `.03 .06 .27 .50` | `.03 .08 .29 .42` |
| Ring of eight moons (four moons on a string from p12, a lamp from p13, the full ring from p14); real moon of tonight at the centre once p14 is done | p12, p13, p14 | ring, `.73 .06 .97 .40` | arc garland of eight moons, `.06 .47 .94 .60` |
| Bridge with three lit lanterns, river, farm window (home) | p17 | `.55 .60 .97 .80` | `.30 .62 .98 .80` |
| The spare-star marks, one per chapter 1 to 4 | the choice was made (5.3) | near its place | near its place |
| Her own star picture, with its name in Comfortaa | she finished and named it | centre of the sky, over the chart: `.30 .05 .70 .26` | `.20 .02 .80 .16` |
| Old bubbles: one small drifting bubble per sky she finished in the old game, at most 30 | a migrated save with `legacy.skies` | anywhere low, drifting | |
| Travellers' windows: a lit window per traveller, small, on the hill, lake shore, ridge, meadow and farm | the chapter is done | near their place | |

Tap an element to hear its `tell` line (2.10). Wick hops with her finger. The scene drifts very slowly
(clouds, a firefly or two, ripples). Nothing in My Sky can be dragged or lost.

### 5.2 Resting scenes

At the end of each chapter (after the choice) the scene crossfades to its **resting version**: same place
at its quietest, with what she made lit, Audrey and Nell and the traveller in front, three equal buttons at the
bottom (landscape: a row, 3 x 108 px with 24 px gaps; portrait: same row, 3 x 96 px). The text line
(`chN.c3`) is spoken once and stays on screen. There are no more than three buttons and nothing
animates faster than a slow drift. Chapter 5's resting scene is dawn.

### 5.3 The spare star and mending

Chapters 1 to 4 end with a left-over bubble and a choice (2.2, point 3). Marks:

| Chapter | Give it (`a`) | Send it up (`b`) |
|---|---|---|
| 1 | a cottage window glows at the top of the path, and Mia's small figure stands at the door | a bright star above the hilltop with a faint trail of sparks |
| 2 | the boat's lantern burns, boat moored at the jetty | a lantern floats alone in mid-lake, doubled in the water |
| 3 | the cabin window is lit, far along the ridge | a single bright star beside the Big Dipper's handle |
| 4 | a small bike lamp shines on the meadow path | a star hangs beside the moon ring |

**Mending.** In My Sky, a tap on a mark offers "Choose again" (two picture buttons, the other mark glowing); the
choice changes at once, Nell says `gen.change`, and the mark in the scene swaps with a slow dissolve.
She can do this as often as she likes. Nothing else in the story depends on which she chose; the choice
shows and is remembered.

### 5.4 Her own star picture (the end of chapter 5)

After the bridge, the leftover bubble from p17 (the full white star) opens into seven small stars. The same
editor as free play, limited: seven stars to place (drag from the tray, or tap a star then tap the sky),
**Threads** between any two (free, no rules), Undo, a "Done" button that wakes when there are at least three
stars and two threads. Then **naming** (5.6). The finished picture is saved as `sky.own` and copied into the
free-play gallery. She can edit it later in My Sky ("Change it"), which reopens the editor.

### 5.5 Free play: Sky Studio

Open from the first minute: title button "Free play" (picture: a star with a brush), every resting scene, the
chapter list. Scene: the quiet night sky of Mirror Lake (aurora, lake, hills), no characters in the way
(Wick drifts, Nell sits small on a branch and reacts). Four tools in a rail (left edge in landscape,
bottom edge in portrait; each 92 x 84, icon + word), plus Undo, Keep, Gallery and New sky.

| Tool | What she does | Rules |
|---|---|---|
| **Bubbles** | taps or drags on the sky to blow bubbles, each holding a star of the chosen colour (a row of six colour chips under the rail: red, green, blue, yellow, cyan, magenta, each with its word); bubbles rise slowly; a tap on a bubble opens it: a soft note whose pitch follows the bubble's height, and a star settles where it was | at most 12 bubbles drifting; a tap within 140 ms of the last note adds no sound; the star is placed in the picture |
| **Threads** | drags from any star to any other: a thread of light; tap a thread to take it away | at most 60 threads; no rule about which stars |
| **Lights** | taps on the sky to place a soft coloured light (the chosen colour chip); overlapping lights add and show the mixed colour's name when she holds still on an overlap; a tap on a light removes it | additive, capped at 2 per channel; at most 12 lights |
| **Moon** | taps to place the moon, then drags a small lamp round it to set the phase | one moon per picture |

The picture is auto-saved after every action as `free.current`. **Keep** names it (5.6) and adds it to the
gallery, which is a grid of up to 12 thumbnails drawn from the data (each thumbnail is a tiny canvas);
tapping one opens a copy to edit. **New sky** first keeps the current picture (if it has anything in it) and
then clears the stage, so nothing is ever lost. Removing a gallery picture asks once with a picture and voice
("Let this one drift away?"), two equal buttons.

Free play has no goal, no counter, no unlocking, and no end.

### 5.6 Naming a picture

A tray of letters in Andika bold caps, each key 64 x 64 px with 8 px gaps (landscape: three rows of 9, 9, 8; portrait:
four rows of 7, 7, 7, 5), plus **Space**, **Back** and **Done**. Above the keys, six picture-word chips for
quick names (Kite, Dragon, Cupcake, Whale, Crown, Boat), each a 96 x 84 chip with a small drawing and the word. The name is
at most 16 letters and shows large in Comfortaa as she types. A key press speaks its letter softly (the
voice reads the letter, so she hears the sound she is making). **Done** speaks the whole name, then
`ch5.named`. An empty name becomes "My star picture". Stored names pass through
`name.replace(/[^A-Za-z' -]/g, '').slice(0, 16).trim()`.

### 5.7 Tonight's real moon

The centre of the moon ring in My Sky shows the real moon phase for today's date, computed locally (no
network): age in days is `((daysSince(2000-01-06T18:14Z)) mod 29.530588853)`, phase index
`round(age / 29.530588853 * 8) mod 8`. It changes nothing, unlocks nothing and is never mentioned unless she
taps it. The grown-ups' note suggests looking out of the window and comparing. Test: 2000-01-06 is index 0
(new); 2024-12-15 is index 4 (full), allowing one index of error.
