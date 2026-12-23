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

Once per sitting, at the resting scene of the third chapter she has finished since the page opened (so usually chapter 3; counted in memory, not saved): `rest.offer` (narrator) "That was a long walk. The stars will wait for you." with two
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
| rest.offer | narrator | That was a long walk. The stars will wait for you. | the pause offer (2.6, S14) |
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

## 6. Art spec

The look is **luminous night-sky gouache**: opaque, matte, slightly streaky paint on toned paper, with real
light glowing out of it. Indigo to violet to rose. Glowing paper lanterns, iridescent soap bubbles, silhouettes
of hills and pines, a lake that holds the sky. The first rule is that the dark parts are *paint* (brush streaks,
grain, a wobbling hand-cut edge) and the light parts are *light* (additive glow). Never flat vector, never plastic.

### 6.1 Layers and the frame budget

Each scene is built from four stacked layers; only the top two are redrawn often.

| Layer | What | How | Refresh |
|---|---|---|---|
| L0 `bg` canvas | sky gradient, brush field, far and mid hills, pines, lake base, cabin and bridge, grain | rendered once per (scene, size) into an offscreen canvas, copied to the `bg` canvas | on resize or scene change |
| L1 `slow` canvas (half resolution, CSS-scaled up) | stars twinkling, aurora curtains, mist bands, lake ripples, snow, fireflies | redrawn with its own timer | 12 to 20 fps |
| L2 `live` canvas (full resolution) | bubbles, lanterns, lens, threads, moon, characters, particles, glow sprites | redrawn when something moves; idles at 12 fps; stops when the page is hidden | up to 60 fps |
| L3 DOM | caption, buttons, hit-area buttons, dialogs | CSS | n/a |

Rules: device pixel ratio capped at 2 (1.5 above 1366 px wide). **No `ctx.filter`** (Safari lacks it) and no
`shadowBlur` above 8; all glow comes from cached radial-gradient sprites drawn with `lighter`
(`glowSprite(colour, r)`: a 128 x 128 offscreen gradient, drawn scaled). No per-frame SVG filters: SVG filters
(characters, icons) are rasterised once to a bitmap and cached. At most 14 bubbles and 160 particles at a time.
Pause every loop on `visibilitychange` hidden; resume on visible. `prefers-reduced-motion` stops L1 and
ambient movement (6.13).

### 6.2 Fonts

Two families, both SIL OFL, Latin subset, bundled (no external requests):

| Use | Family | Package | Files to copy into `public/fonts/` |
|---|---|---|---|
| Display: titles, chip names, big labels, numerals on lantern tags | **Comfortaa** 700 | `@fontsource/comfortaa` 5.3.1 | `comfortaa-latin-700-normal.woff2` (13.4 kB) |
| Reading: captions, labels, instructions, grown-ups note | **Andika** 400 and 700 | `@fontsource/andika` 5.3.1 | `andika-latin-400-normal.woff2` (19.2 kB), `andika-latin-700-normal.woff2` (19.5 kB) |

Get them with `npm pack @fontsource/comfortaa @fontsource/andika` in a temporary folder and take the three
files from `package/files/`. Licence text from each package's `LICENSE` as `public/fonts/OFL-Comfortaa.txt` and
`public/fonts/OFL-Andika.txt`. Delete `fredoka-700.woff2` and the old `OFL.txt`; in `public/sw.js` replace the
REQUIRED entry `'/fonts/fredoka-700.woff2'` with the three new paths. `@font-face` rules (in `src/style.css`)
use `font-display: swap`. Fallbacks: Comfortaa then `"Avenir Next", system-ui`; Andika then `"Atkinson Hyperlegible", system-ui`.

Sizes (at u = 1, never below): caption and instruction 26 px Andika 400 (line height 1.3; the speaker's name chip 17 px bold);
button labels 16 px Andika 700; chip names and the chapter title card 40 px Comfortaa; the game name 112 px
(landscape) or 92 px (portrait) Comfortaa; lantern tag numerals 34 px Comfortaa; colour-name pills 16 px.
Text is always cream `#FFF7E6` on dark, with a 1 px `#0A0826` at 60 percent outline-shadow, never over busy art
without a panel.

### 6.3 Palette

| Name | Hex | Use |
|---|---|---|
| ink 950 | `#0A0826` | deepest sky, shadows |
| ink 900 | `#120E38` | night sky top |
| ink 800 | `#1B1650` | sky, panels' shadow |
| violet 700 | `#37267A` | mid sky |
| violet 600 | `#4E37A0` | upper horizon |
| violet 500 | `#6B4FB5` | hub tile, rim light |
| orchid 400 | `#A47BDB` | aurora violet, outlines |
| rose 500 | `#D45E98` | dusk band |
| rose 400 | `#E889B8` | aurora rose |
| rose 300 | `#F6B1CC` | dawn |
| peach 300 | `#FFCDB0` | horizon glow, dawn |
| gold 400 | `#FFC857` | lantern light, stars, wand |
| gold 300 | `#FFE08A` | thread core, bright stars |
| amber 500 | `#F59E3B` | lantern paper edge |
| aurora green | `#5FE0A8` | aurora |
| aurora teal | `#35B7B0` | aurora, lake glint |
| aurora cyan | `#7AE6F2` | bubble film, cyan light |
| bubble lilac | `#CDB8FF` | bubble film, glass rims |
| bubble pink | `#FFC2E0` | bubble film |
| bubble mint | `#B8F5E0` | bubble film |
| bubble sky | `#B5E3FF` | bubble film |
| snow | `#DCEBFF` | snow, moonlight, Milky Way |
| pine far / pine | `#1A2550` / `#0C1630` | silhouettes (far, near) |
| lake | `#0E1A52` | water |
| lens black | `#0B0F2A` | lens glass |
| paper | `#FFF1D6` | cream text, lantern core |
| panel | `#171244` | caption frames |
| panel line | `#E3C8FF` | frame hairlines |
| copper | `#C98A4B` | Audrey's wand, Nell's accents |
| brass | `#C9A24A` | lantern caps, clasps, spectacles |

Light colours (display of the `[r,g,b]` levels 0, 1, 2 -> 0, 55 percent, 100 percent): red `#FF4D5E`,
green `#4DE08A`, blue `#4D7CFF` as the 100 percent primaries (so that additive mixes land on yellow
`#FFF05A`-ish, cyan, magenta and white correctly after `lighter`; the lens baseline is `#0B0F2A`). Paint pots
(for the paint mode, subtractive): yellow `#FFD84A`, cyan `#2FC4E0`, magenta `#E8509A`.

Per chapter (sky from top to horizon; what lights the scene):

| Ch | Sky stops | Hills, snow, water | Key light | Mood word |
|---|---|---|---|---|
| 1 Hill, dusk | `#1B1650` 0, `#4E37A0` .38, `#D45E98` .72, `#FFB48A` 1.0 | hills `#2A2060` / `#1A1448` / `#0C0A2A`; grass edge `#3A5A4A` | afterglow rose, lantern gold | warm, hopeful |
| 2 Lake, deep night | `#0A0826` 0, `#14246A` .55, `#1F5C7A` 1.0 | lake `#0E1A52`, reflections `#2B6FA8` | aurora green `#5FE0A8` and orchid `#A47BDB` | calm, mirrored |
| 3 Ridge, midnight | `#080A24` 0, `#12205A` .55, `#2B4A96` 1.0; Milky Way `#DCEBFF` | snow `#DCEBFF`, shadows `#6F8CC8`; pines `#0C1630` | moon-blue from above, cabin window `#FFC857` | cold, clear |
| 4 Meadow, moonrise | `#101A3C` 0, `#1F3F66` .6, `#4F8A9A` 1.0; moon `#E8EEFF`, glow `#FFE6A8` | meadow `#1E3A4A`, mist `#9FD1D8` at 20 percent, birches `#E8EEFF` at 60 percent | moon silver, low and large | hushed |
| 5 Valley, before dawn | `#0F1240` 0, `#37267A` .45, `#F4A9C4` .85, `#FFCDB0` 1.0 | snow `#F6C3D6` lit rose, shadows `#6B4FB5`; river `#2B3F8A`; bridge stone `#1B1650` | dawn rose, bridge lantern gold | brave, tender |

### 6.4 Rendering recipes

Every number is a starting value; adjust by eye, but keep the idea. Write each recipe as one small module
function (`art/*.js`) that takes `(ctx, params, rng)` and is seeded, so the same scene is drawn twice the same.

**R1. Gouache grain and brush field.**
`makeGrain(seed)`: a 256 x 256 canvas of value noise (cell sizes 3, 9, 27 px, weights .5/.3/.2) mapped to grey
128 plus ±14 salt noise. Pattern-filled over every L0 scene twice: `overlay` at alpha .10, and `multiply` at alpha
.05 through the shadow areas. `strokeField(ctx, rect, gradient, seed)`: first fill the gradient; then draw 240
broad strokes, each a 14-segment polyline 180 to 420 px long at an angle of -6 to +6 degrees, 18 to 54 px wide
(width wobbling ±20 percent along the stroke), colour taken from the gradient at the stroke's y ±40 px with
lightness shifted -6 to +6, alpha .05 to .11. Finish each stroke with 3 to 5 "dry-brush" streaks erased
with `destination-out` at alpha .5, 1 to 2 px wide, along its edge. The sky must read as painted at 100 percent zoom.

**R2. Hand-cut edges.** `wobblePath(points, amp = 1.6, freq = .045, seed)` offsets each outline vertex by
smooth noise, so no edge is mathematically straight. Silhouettes get a 1 px lighter rim line
(`rgba(255,205,230,.25)`) on the side facing the scene's light.

**R3. Stars.** Poisson-disc scatter (minimum distances 22, 60, 160 px) of three classes: A, 90 dots of radius .6 to
1.1 px, alpha .5 to .8; B, 36 stars of radius 1.2 to 1.9 px with a four-point cross flare 5 to 8 px long; C, 8
bright stars of radius 2.4 to 3.2 px with a 14 px glow sprite and a flare 18 px long. B and C twinkle:
`alpha = .65 + .35 sin(t w + phase)`, `w` between .5 and 1.4 rad/s, on L1. Chapter 3 adds the Milky Way: a diagonal
band 220 px wide made from six stacked soft strokes (`snow` at alpha .05 each) drawn at quarter resolution and upscaled,
with 400 dust dots.

**R4. Aurora curtains** (L1, chapters 2, 5 gently, title, My Sky). Each ribbon has 9 control points across the
stage, a base height, an amplitude and a colour. For every 6 px of x draw a vertical gradient line from the
ribbon's top to its bottom (alpha 0 at the bottom, .5 a third of the way up, 0 at the top) with `screen`, onto an
offscreen canvas at quarter size, then upscale it with smoothing (a free blur) at alpha .85. Over it, 1 px
"ray" streaks every 14 px (random, alpha .4). Motion: `y += sin(t * .05 + phase + x * .004) * amp` (period
about two minutes, nothing faster). 3 to 6 ribbons; the colours are `aurora green`, `orchid 400`, `rose 400`,
`aurora cyan`. In My Sky each ribbon she mixed is tinted exactly with her colour.

**R5. Hills and pines.** Three hill layers (far `#1A2550`, mid `#121A42`, near `#0C1630`) from 1-D noise of
amplitude 40, 70 and 110 px; each is strokeFielded (R1) in its colour with lighter streaks near the top edge.
Pines: five tiers of ragged triangles, 60 to 200 px tall, drawn with `wobblePath`, a hundred of them in 3 depths
(smaller and bluer farther away); the near ones show a rim line on the lit side; in chapter 3 a snow cap
(`snow` at alpha .8) runs along the upper edge of each tier.

**R6. Mist.** Four long horizontal polygons (cream-teal `#9FD1D8` at alpha .12 to .2, vertical gradient soft
edges) drifting ±30 px over 60 s at different speeds (L1). Chapter 4 uses them heavily; chapters 1 and 5 lightly.

**R7. Lake and reflection.** Copy the L0 sky and far hills above the horizon line, flip vertically into
an offscreen at half size, darken with `multiply` `#1A2A70` at .55, then in L1 draw it in 3 px strips each
shifted by `sin(y * .09 + t * 1.2) * (1 + (y - horizon) * .02)` px. Every strip is cached; only the shift is
redone, at 10 fps. Forty dashes of cream (alpha .25, 14 to 60 px) drift across the water slowly as glints.
Bubbles and lanterns near the lake draw a dim copy below (scaleY -1, alpha .28).

**R8. Soap bubble** (the most-drawn object, so cache it per radius and tint in a sprite of 4 rotated film
phases, blend between them).
(a) Body: radial gradient, alpha 0 at the centre, .04 at .55 r, .12 at .9 r, .30 at r, tinted by the bubble's colour.
(b) Thin film: `createConicGradient(angle = t * .15 + seed)` with stops cyan `#8FE3F0`, lilac `#CDB8FF`, pink
`#FFC2E0`, yellow `#FFF1A8`, back to cyan, alpha .35; stroke a circle of radius .89 r with line width .22 r
using that gradient.
(c) Highlights: a white crescent top left (arc at .72 r from 200 to 262 degrees, line width .07 r, round caps,
alpha .75), a dot of radius .07 r at 295 degrees (alpha .9), a faint second window bottom right (alpha .25).
(d) Inner glow: radial gradient `#FFE08A` at alpha .5 down to 0 over .6 r, `lighter`.
(e) Squash: scale (1 + s, 1 - s) along the velocity angle, `s` up to .09.
Bubble text pills sit below (6.7).

**R9. The star seed and the spark.** Star seed: five-point rounded star (outer .34 r, inner .15 r, corner radius
.04 r), radial fill from `#FFF6C8` at the centre to `#FFC857`, a four-point flare .9 r long at alpha .4, gently
turning (one turn in 40 s). A **spark** is a four-point star of radius .085 r, fill `#FFE08A` with a 10 px glow.
`n` sparks sit in a bubble in dice-and-ten-frame patterns: 1 centre; 2 diagonal; 3 diagonal; 4 corners; 5 four
plus centre; 6 two columns of three; 7 six plus centre; 8 two columns of four; 9 3 x 3; 10 two rows of five (the
same grid the lantern uses, so she sees that the bubble "fits").

**R10. Paper lantern.** Body a superellipse with half-width 1 and half-height 1.12 (unit = lantern radius). Paper
fill: vertical gradient `#FFE9B0` at the core to `#F59E3B` at .8 to `#B8561F` at the rim (lit state) or `#5B4A63`
(unlit). Nine vertical ribs: arcs from top cap to bottom cap, 1.2 px `rgba(120,50,20,.25)` with `multiply`. Light: a
radial glow inside (`#FFF2C4` at alpha .9, radius .55), and a spill sprite of radius 2.6 r at alpha .35 in the
lantern's colour (`lighter`). Caps: brass `#C9A24A` rounded rectangles .5 wide and .12 tall with a 2 px highlight;
a hanging cord; a tassel of five threads `#E8B04A`, .35 long, on a spring. The target tag hangs under it on two
cords (a small paper rectangle `#FFF1D6`, numeral 34 px Comfortaa `#4A2E6B`). Ghost sparks: dashed circles, radius
.09, cream at alpha .35, laid out on the 5-column ten-frame grid. Light spills onto whatever is below (a 60 px
warm ellipse on the ground).

**R11. Thread of light.** Three passes, all `lighter`: halo (14 u, `#FFB86B`, alpha .18), mid (7 u, `#FFD98A`, alpha
.5), core (2.4 u, `#FFF8E0`, alpha .95); plus a moving shimmer: dashes 24 long with 90 gaps, white alpha .8, 3 u
wide, offset by `t * 60` px/s along the line. The dotted ghost line is lilac `#CDB8FF` at alpha .5, 3 u, dash 2 gap 10.

**R12. The moon.** Disc of radius R: base `#1D2552` (the dark side) with six soft maria blobs (fixed by seed,
alpha .12, `multiply`) and earthshine `#2A3470` at .5 near the dark edge. The lit part: clip to the path "lit
half circle plus terminator ellipse of half-width |cos theta| R" (lit side right if theta below 180, left above;
the ellipse bulges into the dark side when the lit fraction is under half and out of the lit side when over
half); fill radial `#FFF8E6` to `#E3E8FF` at the edge plus grain. A soft glow sprite of radius 2.2 R at alpha
.25 times the lit fraction. In chapter 4's meadow the real big low moon (R about 120 px) is drawn this way too.

**R13. The lens.** A disc of lens black `#0B0F2A`, a 6 u rim `#CDB8FF` at alpha .6 with an inner highlight
arc, and an outer ring painted in the target colour (the swatch, 10 u wide, with a small 16 px pill saying its
name). Each light is a radial disc (colour at alpha .9 in the centre to 0 at the edge, radius .62 of the lens,
set 120 degrees apart at .18 of the lens radius so they overlap) composited with `lighter`; the sum shows in the
middle exactly. The result's name sits below as a pill (`LIGHT_NAMES`).

**R14. Characters.** Built in code as SVG (6.9), with two filters rasterised once: *gouache edge*
(`feTurbulence` fractalNoise base .04, 2 octaves, seeded per character, then `feDisplacementMap` scale 2.4) and
*grain* (`feTurbulence` base .9, `feColorMatrix` to alpha .08, composited over). Each shape has a base colour, a
shade shape clipped inside it (offset down-left, 18 percent darker), and a rim light clipped along the edge
facing the scene's light (the scene's rim colour at alpha .5). Rasterised to an `ImageBitmap` per (character,
state, size) and cached; ponytail, scarf tail, lantern tassel and owl feathers are separate bitmaps rotated on springs
for secondary motion.

**R15. Glow and bloom.** Glows are cached radial sprites. On rest scenes and My Sky only, one soft bloom pass:
draw L2 to a quarter-size canvas with `lighter` twice, upscale, add at alpha .35.

### 6.5 Scenes, landscape and portrait

Stage fractions are of the stage `W x H` minus safe areas. L is 1024 x 768, P is 768 x 1024; the same
rules scale to 1366 x 1024 (landscape), 744 x 1133 (portrait) and 390 x 844 (phone, portrait rules with the
phone adjustments in 6.10). Characters keep these heights (fraction of H): **Audrey .30 (L) / .26 (P) on
puzzle screens, .42 / .34 on the title and in vignettes**, travellers .26 to .34, Nell .20, Wick .06.
Never place a bubble, lantern or button over a face, and keep the focal light (a lantern, the moon, the big
title bubble) clear of text.

**S1 Title.**
- L: sky with aurora in the top 60 percent (violet over rose, teal on the left), a hill and pines along the bottom
  third, a lake glimpsed at lower right. Light: the afterglow along the horizon right of centre. **Audrey** at
  `x .10 to .30`, feet on the hilltop at `y .94`, 0.42 H tall, wand raised right, a stream of bubbles rising from
  the wand across the sky. Nell on a fence post at `x .31 to .40, y .62 to .82`. Focal: one big bubble
  (radius .15 H) with a gold star at `(.70, .40)`, glowing. **Name lettering** at `x .38 to .97, y .05 to .27`:
  "Sparkle" in Comfortaa 700, 112 px, fill gradient `#FFE08A` to `#F6B1CC`, 3 px `#FFF1D6` outline, soft glow, set as
  though written in light; "Pop Sky" beneath at 72 px, with the "o" of "Pop" replaced by a small bubble holding a star; thin
  thread-lines join little stars at the ends of the letters, like a constellation. Buttons along the
  bottom right in a row `x .40 to .97, y .80 to .97`: the primary (**Continue** or **Begin**) 112 px bubble with its tag
  (Continue's tag also shows "Pine Ridge · puzzle 2" at 15 px); then New game, My Sky, Free play (96 x 92 each). Top
  left Home; top right Grown-ups and Sound.
- P: name lettering `y .04 to .20`, centred (92 px, 60 px); the big bubble `(.50, .34)` radius .11 H; Audrey
  `x .03 to .40, y .50 to .96` 0.38 H; Nell on a post `x .72 to .90, y .56 to .72`; the primary button
  `(.5, .79)`; the other three in a row at `y .90`.

**S2 Chapter vignette (the opening lines).** The chapter's place at its hour, full screen; Audrey, Nell and the
traveller in the middle ground as in the chapter's puzzle layout, so the picture does not change when play begins;
the caption panel at the top; the speaker for the line has a small speaker chip in the panel. Each line is
tapped to advance (the whole stage is the target, plus a visible **Next** arrow 92 x 92 at bottom right; Next also
works with Enter). Lines advance only when she taps: no auto-advance. A **Skip** button (icon + word, bottom left,
92 x 92) jumps to the ritual or, in a replay, to the puzzle. Opening lines are not repeated when she continues
mid-chapter.

**S3 The waking ritual.** The sleepy star's bubble floats in the middle of the open board area at radius .13 H,
slightly larger than other bubbles. A ring of light grows round it as she holds; the star brightens; the
bubble swells to 1.25; on waking it opens with a slow ring and Wick appears from it and flies to the wand tip.
(Chapter 1: the bubble sits in a firefly jar on the fence, which opens; 2: floats on the water; 3: hangs frosted on a pine
bough; 4: inside a dandelion clock; 5: in the bare apple tree.)

**S4a Board, chapter 1 (bond).** Lantern Hill, dusk.
- L: Audrey `x .03 to .20, y .62 to .96` (.30 H, on the path, wand lifted); Mia `x .80 to .95, y .56 to .94` (.34 H);
  Nell on a lamp post `x .22 to .30, y .46 to .66`. **Lanterns** hang from a pine branch crossing the top right,
  zone `x .46 to .97, y .12 to .44`; 1 to 4 lanterns, each r = 78 u (a row with 24 px gaps; four lanterns fill the
  zone). **Pool** (drifting bubbles) in `x .24 to .78, y .46 to .86`, which keeps clear of the three characters. The
  bubble fountain for p04 sits at `x .40 to .62, y .86 to .98`. Rail (Undo, Hint, Hear) bottom right.
- P: lanterns `x .06 to .94, y .12 to .36` (two rows of two for four); pool `x .06 to .94, y .40 to .72`; Audrey
  `x .02 to .30, y .70 to .96` (.26 H); Mia `x .70 to .98, y .66 to .95`; Nell `x .38 to .54, y .76 to .90` on a post;
  rail bottom centre.

**S4b Board, chapter 2 (light).** Mirror Lake, night.
- L: lake across `y .55 to 1.0`; Luke and Hugh in the boat `x .66 to .94, y .50 to .84` (they sit at the right);
  Audrey on the jetty `x .03 to .22, y .60 to .96`; Nell on a mooring post `x .24 to .32, y .52 to .72`. **Lens** (r = 110 u) at
  `(.46, .34)` over the water; for p07 the garland of seven lanterns runs along `y .12 to .30` across `x .10 to .90`
  with the two gap lenses (r = 62 u) among them; for p08 the three paper lanterns hang at `y .14 to .34` and the
  paint pots (bubbles) are in the pool. **Pool** `x .26 to .62, y .52 to .88`. Aurora across the top.
- P: lens at `(.5, .26)`; garland `y .10 to .26` (lanterns 80 px); boat `x .52 to .98, y .56 to .76`; Audrey and
  jetty `x .00 to .30, y .70 to .96`; pool `x .06 to .56, y .40 to .66` (kept clear of the boat); Nell `x .32 to .46, y .70 to .84`.

**S4c Board, chapter 3 (thread and pointer).** Pine Ridge, midnight.
- L: chart zone `x .05 to .71, y .12 to .90` (676 x 600 px at 1024 x 768; see 6.10) over the sky; Audrey
  `x .76 to .93, y .62 to .96` (.30 H) with the sledge behind; Olivia and Bella `x .72 to .98, y .34 to .66` (smaller, farther
  back, leaning on the rope, clear of the chart); Nell on a pine bough at the top right,
  `x .84 to .94, y .12 to .30`. Chart stars are bubbles; the pines frame the chart's edges.
- P: chart zone `x .03 to .97, y .14 to .76` (722 x 635); the girls and sledge `x .04 to .42, y .76 to .96`
  (.20 H); Audrey `x .56 to .84, y .72 to .96`.

**S4d Board, chapter 4 (moon).** Moon Meadow, moonrise.
- Order (p12): the string hangs across the sky at `y .14 to .30`, five hooks over `x .10 to .90`; the
  large dark moon sits behind, low, at `(.5, .62)` R .20 H, behind everything. Ring (p14): the ring
  `(.40, .42)` radius .30 H centred in the open sky, slots 72 px. Lamp (p13): the moon at `(.5, .36)` R 88 u, the ring
  radius 150 u, Audrey centred at the bottom of the stage `(.5, .90)` seen from behind (so she looks up at the moon)
  `y .66 to .98`, .32 H; the three target thumbnails in a row at the top `y .10 to .22`.
- L: Tristan and his bike `x .78 to .98, y .52 to .94`; Nell on a birch bough `x .05 to .16, y .50 to .70`; pool at
  `x .06 to .40, y .50 to .90` (for p12 and p14).
- P: Tristan `x .66 to .98, y .64 to .95`; pool `x .06 to .62, y .62 to .90`; Audrey `x .02 to .28, y .68 to .96`
  (except p13, where she is at bottom centre).

**S4e Board, chapter 5 (thread, bridge).** The valley before dawn.
- Orion (p15, chart 700 x 900) and the Great Thread (p16, chart 1000 x 900): chart zone as chapter 3
  (L `x .05 to .71, y .12 to .90`; P `x .03 to .97, y .14 to .76`), Mommy and Daddy as two small far figures walking
  on the snow path at `x .78 to .94, y .30 to .44` (L) or `x .06 to .30, y .78 to .90` (P), with a lantern, getting
  nearer after each puzzle (p15: far, p16: middle, p17: at the bridge).
- Bridge (p17): the dark stone bridge arcs across the lower middle `x .08 to .92, y .50 to .70`; three lanterns hang
  from it at `(.28, .44)`, `(.50, .40)`, `(.72, .44)` (r = 86 u); pool `x .08 to .92, y .72 to .94` (bubbles drifting
  over the snow, clear of Audrey) in L; in P lanterns `y .24 to .46` over the bridge `y .46 to .62` and pool `y .64 to .84`.
  Audrey on the near bank `x .02 to .22, y .62 to .96` (L).

**S5 The choice.** The resting-scene background of the chapter, dimmed 20 percent. The left-over bubble floats in
the middle at radius .13 H. Two equal bubble buttons (112 px bubbles, labels "Give it to Mia" and "Send it up",
tags up to 220 px wide) to its left and right, 40 px from it. The traveller and Audrey look at the bubble.

**S6 Resting scene.** The chapter place at its quietest, her made things lit; Audrey `x .08 to .28` `.32 H` glad;
Nell near; the traveller glad; the three buttons in a row `y .84 to .97` centred (landscape: `x .22 to .78`).

**S7 My Sky.** The scene of 5.1. Top left Home (as everywhere), top right Sound; **Back** (icon + word)
bottom left; **Chapters** and **Free play** buttons bottom right. Audrey and Nell tiny at the hill foot
(`x .02 to .10`), 0.20 H.

**S8 Free play and S15 (her own picture).** The Mirror Lake night with the aurora, no characters except Wick and a
small Nell on a branch at the top-left. Tool rail L: left edge `x .01 to .11, y .16 to .90` (four tools + Undo +
Keep + Gallery + New sky; if H is too short the rail becomes two columns); P: bottom edge `y .84 to .98`
(two rows of four). Colour chips for bubbles: a row at the bottom of the stage (L `y .90 to .98, x .16 to .70`; P
above the rail).

**S9 Gallery.** A deep indigo "sky chest" panel; thumbnails in a grid: L three rows of four (each 200 x 150
framed in a small lantern-wire frame), P six rows of two (each 300 x 170); a small delete bubble in each thumbnail's
corner; Back bottom left.

**S10 Naming.** The sky as background; the picture she made above the keys (L left half, keys right half; P picture
top, keys below). The name large in Comfortaa under the picture.

**S11 Chapter list.** Five large "windows" (each a framed little scene of the chapter's place, with its traveller,
its title in Comfortaa, and small dots for its puzzles: a lit dot for done, an empty ring for not yet): L a
row of five 180 x 300 panels, P a column of five 300 x 150 strips. Tapping a chapter goes to its opening (or to its
resting scene if finished). **All chapters are always enterable**; chapters she has not reached are shown in
colour and can be played too. (Nothing is locked; progress continues from the furthest she reached.)

**S12 Grown-ups note.** Opened by the small "Grown-ups" button on the title (top right, 96 x 92, an "i" in
a bubble). A dialog of a frame panel `x .08 to .92, y .10 to .92`, text in Andika 22 px (this is the one reading
panel for adults), sections: what it teaches (five lines), a question to talk about, one thing to do away
from the screen, how to reset, credits and the voice line, and a **Close** button. See 6.5a below for the text.

**S13 New game.** A frame dialog in the middle: a small picture (the hill with a snuffed lantern) and the line
"Start a new game? Your story will go back to the beginning." (spoken); two equal buttons **Keep my game**
(icon: a lantern) and **Start again** (icon: a fresh star). Free-play pictures and her own star picture are not
erased by Start again (the dialog says so in a second line: "Your free-play pictures stay."). Default focus
is Keep.

**S14 Rest offer.** The same dialog frame over the chapter-3 resting scene, `rest.offer` spoken, buttons **Rest**
and **Keep going**.

**6.5a Grown-ups note, final text.**
- *What it teaches.* Chapter 1: counting, number bonds to 5 and 10, and that 4 + 1 and 1 + 4 are the same way.
  Chapter 2: light adds (red + green = yellow), paint takes away, patterns of colour. Chapter 3: real
  constellations (Cassiopeia, the Big Dipper, the Pole Star), and tracing every line once. Chapter 4: why the moon
  changes shape, and the order of its phases. Chapter 5: all of it together.
- *A question to talk about.* "Which star would you give to someone near you, and which would you send up for
  everyone? Why?"
- *Away from the screen.* "After dark, find the Big Dipper's two pointer stars and follow them to the Pole Star. Look
  at the moon each night for a week and draw its shape."
- *Good to know.* The moon is drawn for the northern hemisphere: a growing moon shines on its right. In the
  southern hemisphere it is the other way round. The game never uses a timer, a score or a reward; progress is saved
  after every move on this device only.
- *Credits.* Words, pictures and music made for Audrey. Fonts: Comfortaa and Andika (SIL Open Font Licence). Star
  positions are catalogue values, drawn for small fingers. `VOICE_CREDIT` from `src/sound.js`
  ("The voices are made by a computer (Supertonic 3).").

### 6.6 Heads-up controls (every screen)

| Control | Place | Size | Notes |
|---|---|---|---|
| **Home** (house icon + "Home") | top left, `left/top = max(16, safe inset)` | 96 x 92 | always visible, always the same corner; calls `onHome` |
| **Sound** (speaker icon + "Sound") | top right | 96 x 92 | opens a small sheet with two 120 x 84 toggles: **Voice** (on/off) and **Sound** (on/off, covers ambient bed and effects) |
| **Caption panel** | top centre between the two | L: width `W - 2 x (16 + 96) - 24`, up to 3 lines at 26 px; P: width the same; phone: a second row under the top buttons | with the speaker chip, the line, and a speaker button (icon + "Hear", 64 x 64) that repeats it; tapping the text also repeats it |
| **Rail**: Undo, Hint, Hear | puzzle screens, bottom right (L) or bottom centre (P) | 96 x 92 each, 14 px gaps | Hint shows Wick's face; Hear repeats the instruction; Undo is a hand taking a bubble back |
| **Next** | takes the rail's place after a solved puzzle | 120 x 104 | icon + "Next" |
| **Spools** | thread puzzles with more than one spool, top of the chart zone | 64 high | icon + "Threads: 2 left" |

Everything is at least 64 px; nothing touches the screen edge (16 px margin plus safe-area); no two labels
touch (12 px minimum between tags). Home is never covered by the caption panel.

### 6.7 Buttons and frames

**Bubble button.** A circle (68 px diameter; primary actions 112 px) drawn with the bubble recipe (R8, simplified:
body, film ring, two highlights), the icon in the middle (an inline SVG 36 px, stroke 3.2 px, round caps, `#FFF7E6`, with a
darker inner shadow so it reads on any bubble), and below it a **paper tag**: a rounded rectangle (radius 10) in
panel `#171244` at alpha .88 with a 1.5 px `#E3C8FF` line at alpha .5, text Andika 700 16 px cream, padding 5 x 12,
width = measured text + 24, minimum 96. The tag overlaps the bottom of the bubble by 10 px. The whole thing is one
`<button>` (hit area at least 96 x 92). Pressed: scale .94 for 90 ms and a ring of light. Focus-visible: a 3 px
`#FFE08A` ring around the bubble. Disabled: bubble alpha .45, no glow.
Primary (Begin, Continue, Next, Done): 112 px bubble, tag text 20 px, a slow breathing glow (a 3.5 s cycle).
**Toggle:** a 120 x 84 pill in the same style with a bubble thumb that slides; text "Voice" with a small "on" or "off" word in the tag, plus an icon (speaker or speaker with a slash) so colour is not the only cue.
**Choice and resting buttons:** the same bubble button, 112 px, wide tags.

**Frames.** The **caption panel**: rounded rectangle (radius 26) in panel `#171244` at alpha .84, a hairline of
`#E3C8FF` at alpha .35 inset 6 px, four small four-point stars at the corners joined by thin arcs, a soft outer glow
(sprite) of `#6B4FB5`. Padding 14 x 22. The **dialog panel** is the same, 1.4 times the padding, with a title in Comfortaa
40 px. The **chart zone** has no frame (the scene is the frame). **Lantern tags** are paper (6.4, R10). The **choice
tray** has none.

**Icons** (all drawn as inline SVG strokes, 36 px, in `art/icons.js`): home, speaker, speaker-off, hint (Wick's face:
a star with two eye dots and a smile), undo (a hand taking a bubble), hear (a speaker with sound arcs), next (an arrow
in a path), skip (double arrow), eye (stay and look), path (next chapter), star-brush (free play), give (a hand giving a
bubble), up (a bubble rising), lantern (keep), star (fresh), i (grown-ups), tool icons (bubble, thread, light drop,
moon), keep (a star with a tick), gallery (a frame), new sky (a star in a circle), delete (a bubble drifting away).

### 6.8 Text holders

Every piece of text has a holder that grows to fit; nothing is ever cut with an ellipsis and nothing clips.

- **Caption panel:** `max-width` as 6.6, `min-height` for two lines, grows to four on a phone; the text wraps on word
  boundaries (`overflow-wrap: anywhere` only for a very long single word); `hyphens: manual`. The panel's height is
  measured after each line is set and the board zones below it keep their fractions (the caption sits over the sky, never over a
  character's face).
- **Tags** (button labels) size to `measureText` plus 24 px; if a tag would pass its neighbour's tag the row switches
  to two lines of buttons rather than shrinking type; type never goes below 16 px.
- **Chips** (speaker name, colour-name pills, constellation name) are one line; the longest is "Great Thread" (12 characters).
- **Numerals** on lantern tags are 34 px Comfortaa, two digits at most (10 and 11).
- **Test:** `scripts/check-layout.mjs` (a developer tool, not part of the gate) opens `?qa=1`, shows each line from `qa.lines()` in the
  caption and each button row at five viewports, and fails if any text element has `scrollWidth > clientWidth` or
  `scrollHeight > clientHeight`, if a tag has less than 8 px padding either side, or if two tags are within 12 px.

### 6.9 Characters

Drawn in code as SVG (R14), in a **storybook gouache** manner: simple big shapes, no black outlines, soft
shade, a rim of light. Every child has a natural round face, short neck, small hands as rounded mittens or
simple skin shapes. **Clothes are ordinary, practical and fully covering** for the place and weather
(coats, sleeves, trousers, boots; no bare midriffs, no short skirts). Hair colours come from `CAST[id].hair`,
skin from `SKIN` in `src/cast.js`.

**Face recipe** (head radius = 1 unit; head height is 29 percent of a child's body height): head ellipse rx 1.0, ry
.95, skin `#F2D0B1`, a shade crescent `#E2B592` lower left; round eyes: dark `#2B1E2E` ellipses rx .12, ry .16
at (±.36, 0) with a white highlight dot r .045 at (+.04, -.06); **no eyelashes**, no eyelid lines, no lip colour;
cheeks: circles r .17 at (±.50, .32) `#EE9C8A` at alpha .45; brows: short arcs 2.2 px in the hair colour darkened 30 percent;
a tiny nose arc `#D9A58A` at .7; ears small, behind the hair. Mouth by state below. A face never has anything
over it (no bubble, lantern or text may cover it).

| Person | Height (Audrey = 1) | Hair | Clothes (hex) | Pose in the scenes | Silhouette note |
|---|---|---|---|---|---|
| **Audrey** | 1.0 | `#E2BD5F`, shade `#C79C3E`, light `#F6E39B`; **ponytail high at the back with a rose ribbon `#D45E98`** | mustard quilted coat to the knee `#E8A93B` with cream trim `#FFF1D6` and moon-shaped buttons `#8A5A1F`; scarf teal `#3E8F9A` with cream stripes; plum trousers `#4A2E6B`; brown boots `#6B4630`; red mittens `#C8454B`; copper wand `#C98A4B` with a hoop | stands three-quarter to the board, wand raised or carrying | ponytail and scarf tails swing; mustard coat is the warmest shape on every screen |
| **Nell** | .75 | facial disc cream `#F6EBD3` rim `#CDB48A`; body cinnamon `#C98A4B` with cream speckles; wings `#A86E3A`; beak `#D8B079`; round brass spectacles `#C9A24A` | n/a | perched, leaning toward the board | tall oval, wide tail |
| **Wick** | .22 | star `#FFE08A` with a rose core `#FFB8D0` | n/a | rides the wand tip | tiny star, bubble halo |
| **Mia** | 1.15 | long black `#211B19` | teal duffle `#2E7F86` with toggles `#E9D8B0`; cream scarf `#F3E6C8`; navy trousers `#2B2F5E`; red wellies `#C8454B`; brass lantern | stands, lantern raised | tall, straight, coat flares |
| **Luke** | 1.15 | dark brown swept `#4A3224` | orange life jacket `#F28B3B` over navy jumper `#27386B`; waterproof trousers `#3B4A7A`; boots `#2E2E3E` | seated rowing, arms out | sideways, oar line |
| **Hugh** | 1.0 | auburn short `#9C5230` | yellow rain jacket `#F2C94C`, trousers `#2E4B7A`, green boots `#4F8F5A` | kneeling at the bow, pointing | low, angular |
| **Olivia** | 1.0 | pale blonde bun `#EDCF85` | mint snowsuit `#9ED8C2`, grey earmuffs `#9AA3B5`, white mittens, boots `#5B4A63` | leaning forward on a sledge rope | forward diagonal |
| **Bella** | .95 | chestnut plait `#6E4128` | plum puffer `#7A4A8C` with a red bobble hat `#D0454B`, trousers `#2F3A6A`, boots `#3B2E2A` | pulling, looking back | round and low |
| **Tristan** | 1.15 | sandy `#C29A62` | mustard waxed jacket `#D4A23A`, teal helmet `#2F9A9A`, trousers `#3A4A5A`, red bike frame `#C8454B` | walking beside his bike | diagonal, long |
| **Mommy** | 1.9 | long light brown `#A57C55` | long green coat `#4C7A5A`, cream scarf, brown boots | far figures: small, walking arm in arm | tall |
| **Daddy** | 2.1 | short blond `#D2AE58` | grey parka `#6F7A8C`, hood down, black boots | same | tall, broad |

**States.** Each child draws these with changes to brows, mouth, eyes and arms only (the body is cached):
*idle* (small smile arc width .34, rise .08; breathing), *glad* (open smile: a half ellipse `#8E3B45`, brows up; arms
lifted), *thinking* (small round mouth shifted left, eyes up-left, one hand at the chin), *wonder* (round mouth,
eyes up, both hands raised), *carry* (Audrey only: tongue at the corner of her mouth, wand held out low, eyes on the
bubble), *wave* (one arm up). Mommy and Daddy have idle and glad only. **Nell:** perched/idle (blinks every 4 to 7 s;
a blink is two eyelid frames), glad (eyes become two upward crescents; wing lifts), thinking (head tilt 20 degrees, one
foot lifted), pointing (a wing extended to the thing she means), sleepy (eyes half closed; only in the last
resting scene). **Wick:** idle bob (±5 px, 3 s), hop, glad spin (one turn in 600 ms), dim (alpha .5; sleepy ritual
star only), carry (a thin line of light to the bubble he is helping with). They react: Audrey is *carry* while she
holds a bubble, *glad* for 1.6 s after a fit, *thinking* after 20 s of nothing; the traveller is *glad* after
the chapter's last puzzle; Nell is *pointing* during hint level 1.

Size check before finishing (BIBLE defects): Audrey at least .30 H (L) or .26 H (P) on every board; she reads as the
same girl on every screen (golden blonde ponytail, mustard coat); no child has eyelash wings, make-up or lips; no
exposed skin beyond face and hands; her ponytail is visible in every pose, including carry.

### 6.10 Zones, units and phones

Stage `W x H` is the visible viewport; all positions are fractions (6.5). **Chart zones** (the rectangles a chart is
fitted into with "contain"; used by `verify-puzzles.mjs`): landscape `676 x 600` (`x .05 to .71, y .12 to .90` at
1024 x 768), portrait `722 x 635` (`x .03 to .97, y .14 to .76` at 768 x 1024), phone `366 x 440`. At 1366 x 1024 and
744 x 1133 the same fractions apply. Phone (390 x 844, portrait rules): captions move to a second row under the
two top buttons and take up to four lines; the rail (3 x 96) fits in one row; board objects scale with `u` but
keep the 64 px floor, so on a phone bubbles that would be smaller than 64 px are clamped to 64 px and the pool
may use two rows; chart puzzles keep every star at least 43 px from its neighbour and rely on the nearest-star hit
rule (3.5). Nothing may scroll the page: `html, body { overflow: hidden; position: fixed; inset: 0 }`, the stage
uses `100dvh`.

### 6.11 Motion list

All motion is slow and physical (spring, ease, gravity-like), with a soft arrival. 60 fps targets; nothing
exceeds two flashes a second.

| What | Motion | Period or time |
|---|---|---|
| Bubble idle | bob ±5 u vertical, ±2 u sideways, film hue turning | 3 to 4.5 s |
| Bubble carried | spring to the finger (k 170, ζ .8), squash ≤ 9 percent, spark shed per 40 px | live |
| Bubble opens | ring expands to 1.4 r and fades (360 ms), sparks arc into the socket (90 ms apart) | 600 ms |
| Lantern lit | glow rises from 0 to full, spill grows, tassel swings once | 900 ms |
| Lantern idle | ±1.5 degree sway, flame flicker ±4 percent | 6 s, random |
| Lens click | rim flashes once (alpha 0 to .8 to .3), the colour name pill rises 6 px | 700 ms |
| Thread fills | light runs along the line | 200 ms per line |
| Figure blooms | stars open one by one 90 ms apart, lines brighten, name rises 12 px and fades in | 1.2 s |
| Moon lamp | follows finger on ring with a spring (k 120, ζ .9); tap jumps along the ring | 400 ms |
| Wick idle, hop, spin | see 6.9 | |
| Nell blink, tilt, wing | see 6.9 | 4 to 7 s |
| Star twinkle | alpha .65 to 1 | 4.5 to 12 s |
| Aurora drift | see R4 | about 2 min |
| Mist | ±30 px | 60 s |
| Lake ripple, glints | see R7 | continuous, 10 fps |
| Fireflies (chapter 1, title) | slow Lissajous, glow pulse | 5 s |
| Snow (chapter 3) | 40 flakes falling 14 to 24 px/s with sway; nothing after the chapter's third puzzle (it clears) | |
| Cloud clearing (chapter 5) | the cloud layer slides off by 8 percent of W per puzzle done | slow, stepwise |
| Caption text | fade in 220 ms; no typewriter | |
| Button press | scale .94, ring | 90 ms |
| Hint pulse | a ring of light expands twice | 2.5 s |

### 6.12 Transitions

- **Lantern dissolve** (scene to scene inside a chapter): 700 ms crossfade of L0 with L1 continuing, a few bubbles
  drifting up through the dissolve.
- **Chapter change:** a 1.2 s wash to ink `#0A0826` with a slow rain of tiny stars falling from top to bottom, the chapter
  title card in Comfortaa 40 px (name, and the traveller's face in a bubble) held 1.4 s on tap (it also waits for a tap
  if the voice is still reading the title), then the new place dissolves in.
- **Title to game:** the big bubble swells and opens over 900 ms, the scene beyond it appears.
- **Puzzle to puzzle:** the board (sockets and pool) slides out sideways 400 ms and the next slides in; the backdrop stays.
- **Reduced motion:** every transition is a 250 ms crossfade, nothing slides, no wash of stars.

### 6.13 Accessibility

`aria-live="polite"` region holds the caption (so a screen reader reads each line once). Controls have
`aria-label`s; hit-area buttons for bubbles and sockets (3.2) have labels with their state. Colour is never the only
cue (names in pills, shapes for moons, the ghost outline of figures). Contrast: cream on `#171244` is 14:1. Focus
rings visible. `prefers-reduced-motion`: no ambient drift (aurora, mist, ripples, snow, fireflies hold still), no
twinkle, no bob, bubbles carried move without squash, transitions per 6.12; Wick's idle hop stays as a single 400 ms
hop, no spin. The game plays fully silent (voice and sound toggles) and fully without a pointer
precision beyond the 64 px rule. `lang="en"`.

### 6.14 Icon, favicon, manifest, index, README, hub tile

- **Hub tile** (`meta.js` `icon`, SVG 160 x 150, drawn like this): rounded rect `#14103D` to `#4E37A0` to `#D45E98`
  at the bottom (a night-to-dusk vertical gradient), two aurora ribbons (`#5FE0A8` at .5, `#A47BDB` at .55) as curved bands across
  the top third, six small stars, a large soap bubble at centre-left (r 40: radial body, conic film ring in
  cyan, lilac, pink, a white crescent highlight, a gold five-point star `#FFC857` inside), two smaller bubbles, and two pine
  silhouettes `#0C1630` at the bottom corners over a hill `#1A2550`. No text. `hue: '#6B4FB5'`, `name: 'Sparkle Pop Sky'`
  (the hub's tile has room), and drop the `tone` key (the hub treats it as optional; check
  `sparkle-games/src/hub.js` `tileTone` only by reading it).
- **`public/favicon.svg`:** a 64 x 64 circle `#120E38` with one bubble r 20 with a gold star, a thin lilac ring, two tiny stars.
- **`scripts/make-icons.mjs`:** replace the whole palette block (the wooden `PAPER`, `BIRCH`, `OAK`, `WALNUT`, `SAGE`,
  `OCHRE` and everything which draws with them) with the new drawing: a background vertical gradient
  `#14103D` to `#4E37A0` to `#D45E98`; two aurora bands; the big bubble with ring and star; hills and two pines. The rasteriser
  keeps its `fillCircle`, `blend`, `fillEllipse` helpers and adds a `fillGradientRect` and `strokeCircle`. Outputs as now:
  `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (artwork inside the safe 80 percent circle),
  `public/apple-touch-icon.png` (180 x 180, full-bleed square, no transparency). Re-run `npm run icons` and view the
  four PNGs.
- **`public/manifest.webmanifest`:** `name` "Sparkle Pop Sky", `short_name` "Pop Sky", `description` "A gentle night-sky puzzle story for
  little star keepers.", `background_color` and `theme_color` `#14103D`.
- **`index.html`:** `<meta name="theme-color" content="#14103D">`, `html, body { background: #0A0826 }`, description as the
  manifest's, `apple-mobile-web-app-title` "Sparkle Pop Sky", the status bar style stays `black-translucent`.
- **`README.md`:** what the game is, what is in it (5 chapters, 17 puzzles, free play, My Sky), how to run and test (`npm test`,
  `npm run build`, `node docs/verify-puzzles.mjs`), a pointer to `docs/DESIGN.md`, the licence notes for fonts and voice.

## 7. Sound spec

All sound goes through `withMix(audio, (ctx, dest, time) => ...)` or `audio.tone({ freq, dur, type, gain, delay,
slideTo })` (the shared mixer). Quiet, soft attacks (6 to 20 ms), no clipping, and every effect is allowed to be
silent: the **Sound** toggle in the top-right sheet turns off the ambient bed and the effects; the **Voice** toggle turns
off speech. Reduced loudness: no effect above gain .08 per tone; at most four tones at once (a `Voices` limiter
drops the oldest). The first pointer event calls `audio.unlockFromGesture()`.

### 7.1 The musical world

Key of D major pentatonic, in a glockenspiel and celesta register: **D5 587.33, E5 659.25, F#5 739.99, A5 880, B5
987.77, D6 1174.66, E6 1318.51, F#6 1479.98, A6 1760** (nine notes, `SCALE`). The timbre is a **glass bell**: a
sine at the fundamental (gain 1), a sine at 2.76 x (gain .18, decay in half the time), and a sine at 5.4 x (gain
.05), attack 8 ms, exponential decay 0.5 to 1.2 s depending on the note's length. A "soft" version (the tail of a
phrase) has no upper partials.

### 7.2 Effects

| Event | Sound |
|---|---|
| Bubble picked up | A5 sine, 80 ms, gain .04, slide up 3 percent |
| Bubble carried | nothing (silence is gentler); a very quiet airy noise burst (bandpass 2.4 kHz, gain .01, 60 ms) only when sparks shed |
| A spark enters a lantern | the k-th spark of the lantern plays `SCALE[k - 1]` (counting by ear: sparks 1 to 9 climb the scale; the tenth and eleventh repeat the top note), 140 ms, gain .05; they come 90 ms apart |
| A lantern is exactly full | three notes `SCALE[0], SCALE[2], SCALE[4]` as bells 120 ms apart, gain .05; plus the glow swell (a quiet sine D3 beneath it, gain .03, 900 ms) |
| A light enters a lens | each primary has its own voice: red D5, green F#5, blue A5 (all glass bells, gain .04); a mix plays its parts together as a chord, so yellow is D5 + F#5 and white is the full triad |
| Lens click | the chord of the target, then a rising shimmer (sine 1760 to 2093 Hz, 250 ms, gain .02) |
| A bubble does not fit | `softNo`: sine 196 sliding to 180 Hz, 200 ms, gain .03 |
| Thread to a star | star k of the figure plays `SCALE[(k * 2) % 9]` as a bowed-glass tone (sine plus a slow vibrato, 5 Hz, ±6 cents, attack 40 ms, 320 ms long, gain .04) |
| Thread stuck | `E5` then `C5` as soft bells, 120 ms apart, gain .025 |
| A figure blooms | the figure's stars play in order as a quick arpeggio (60 ms apart), then a sustained triad D5 F#5 A5, 1.2 s, gain .03 |
| Moon lamp moving | a soft sustained sine whose frequency follows the lit fraction, 196 to 392 Hz, gain .02, faded in and out with the drag |
| Moon match | a single bell `SCALE[(index of target) % 9]` |
| Hint | three tiny twinkle notes (E6, A6, B6), 40 ms apart, gain .02 |
| Puzzle solved | the chapter's solved chime: `SCALE[0, 2, 4, 5, 7]` ascending 110 ms apart, gain .05, then a pause and the line |
| Choice made | D4 sine, 600 ms, gain .04 (one low warm note) |
| Free play bubble opens | `SCALE[floor(height * 8.99)]`, height 0 (bottom) to 1 (top); a tap within 140 ms of the last note adds nothing; a tap within 48 ms is silent |
| Home and button presses | none, except the first button of a screen plays A5, 60 ms, gain .02 |

### 7.3 Ambient bed

A quiet pad, off with Sound: two detuned sines (root and fifth, ±4 cents) through a low-pass filter at 900 Hz whose
cutoff drifts slowly (LFO .03 Hz, ±250 Hz); gain .018. Per chapter: 1 root D3 (warm, a faint cricket texture: filtered
noise bursts at 4.6 kHz, gain .004, 4 per second); 2 root A2, a high airy shimmer (sine 2093 Hz with 0.2 Hz tremolo, gain
.006); 3 root B2, sparse high celesta notes every 7 to 15 s (`SCALE[3..8]`, gain .02) and a faint wind (pink noise low-passed
at 500 Hz, gain .006); 4 root G2, a distant owl once every 20 to 30 s (sine 330 sliding to 290 Hz over 450 ms, twice,
gain .015), only while the scene is in view; 5 root D3 brightening each puzzle (a third sine at A4, gain rising .004 per
puzzle done). The title and My Sky use the chapter 1 bed. Everything crossfades over 2 s on scene change. The bed
stops with the page (`visibilitychange`).

### 7.4 Voice

Narrator: add one entry to `src/voice/speakers.js`, `NARRATORS['sparkle-pop-sky'] = { voice: 'F4', speed: 0.76,
pitch: 1 }` (F4 is not used by any cast member and has not been taken by another game's narrator; speed 0.76 is a
little slower than the others for night). Everyone else comes from `CAST_VOICES` (`audrey`, `mia`, `luke`, `hugh`,
`olivia`, `bella`, `tristan`, `mommy`, `daddy`). Use `createVoice({ audio, game: 'sparkle-pop-sky' })`,
`voice.prepare([...])` with the title line, the first chapter's opening lines and every instruction line
(`i`) so they are cached on first run; `voice.cancel()` before each new line; `voice.destroy()` in `destroy()`. When
a line's text contains the player's own name for a picture the voice reads the name alone first. The voice is
never required: every line is also text.

## 8. Save schema and migration

### 8.1 Storage

- Key: `'sparkle-games:pop-sky'` (unchanged), written as a plain string literal in `src/games/sparkle-pop-sky/save.js`
  (the gate finds keys by scanning this folder for `'sparkle-...'` string literals; do not build the key from pieces).
  A backup key `'sparkle-games:pop-sky:backup'` receives the raw old string, once, before an unreadable or newer
  payload is overwritten.
- Access: `const storage = (() => { try { return window.localStorage; } catch { return null; } })();` Every
  `getItem` and `setItem` is inside `try/catch`. If storage is missing or throws, the game keeps its state in memory and plays
  normally; nothing is shown about it.
- Write: debounced 250 ms trailing, flushed immediately on `pagehide` and `visibilitychange` (hidden), and after
  choices, solves, scene changes and naming. Size cap: a payload over 200,000 characters is treated as broken.

### 8.2 Shape (version 2)

```js
{
  v: 2,
  story: {
    at: { chapter: 1, scene: 'intro', line: 0, puzzle: null },
    //  chapter 1..5; scene 'intro' | 'ritual' | 'puzzle' | 'choice' | 'rest'; line: index while in 'intro'; puzzle: id while in 'puzzle'
    done:  ['p01', 'p02'],           // solved ids, unique, only known ids
    woke:  [1],                      // chapters whose waking ritual is done
    rested:[1],                      // chapters finished (the choice was made and the resting scene reached)
    choices: { c1: 'a', c2: null, c3: null, c4: null },   // 'a' give, 'b' send up, null not yet
    furthest: 1                      // highest chapter she has entered (for the title's Continue label)
  },
  cur: null,                         // the puzzle in progress, or { id: 'p03', s: <state, see below> }
  sky: { own: null },                // or { name: 'Kite', stars: [[x, y], ...], edges: [[i, j], ...] }, x and y in 0..1
  free: { current: null, gallery: [] },   // pictures (8.4)
  opts: { voice: true, sound: true },
  legacy: { skies: 0 }               // old arcade skies finished (0..30), from migration
}
```

`cur.s` by kind (each is validated against the puzzle's own data on load; an illegal piece is dropped, never
trusted):

| kind and mode | `s` |
|---|---|
| `bond` | `{ placed: [[bubbleIndex, lanternIndex], ...] }`; p04: `{ lanterns: [[size, ...], ...] }` |
| `light` add | `{ placed: [bubbleIndex, ...] }` |
| `light` garland | `{ placed: [[bubbleIndex, slotIndex], ...] }` |
| `light` paint | `{ placed: [[paintIndex, lanternIndex], ...] }` |
| `thread` | `{ trails: [[starId, ...], ...] }` |
| `pointer` | `{}` |
| `moon` order | `{ slots: [bubbleIndex or null, ...] }` (five) |
| `moon` lamp | `{ target: 0, lamp: 0..359 }` |
| `moon` ring | `{ placed: [[bubbleIndex, slot], ...] }` |
| `bridge` | `{ placed: [[bubbleIndex, lanternIndex], ...] }` |

Bubble positions are never saved: they are regenerated from `hash(puzzleId)`, so a reload puts the same bubbles in
the same places and any placed piece is where the state says.

### 8.3 Load, sanitise, migrate (`loadSave(storage) -> save`, never throws)

1. `getItem` in `try/catch`; missing, not a string, over 200,000 characters, or invalid JSON: return `fresh()`
   (and keep the raw string in the backup key when it was non-empty and unreadable).
2. Not an object, or `v` not an integer: `fresh()`.
3. `v === 1` (the old arcade, `{ v: 1, done: [skyIds] }`): `fresh()` with `legacy.skies = count of unique ids in
   done matching /^(morning|sea|candy|night|snow)-[1-6]$/` (at most 30). The old progress cannot become puzzle progress:
   the games differ. Nell's `ch1.legacy` line and the old bubbles in My Sky honour it.
4. `v === 2`: sanitise every field independently with defaults; anything of the wrong type becomes its default.
   `story.at.chapter` clamps to 1..5 and `scene` must be one of the five (else `'intro'`); `done` keeps strings that
   are known puzzle ids, once each; `woke`, `rested` keep integers 1..5; `choices` keep `'a'`, `'b'` or null;
   `cur` must name a known puzzle that is not in `done`, and its state passes `restore(kind, def, raw)` or becomes an empty
   state; `sky.own` and every picture pass `sanitizePicture`; `opts` booleans; `legacy.skies` clamps to 0..30.
5. `v > 2` or `v < 1`: `fresh()` and back up the raw string.
6. Consistency pass: a chapter is "rested" only if its puzzles are all done; `story.at` points at a real place
   (if it names a puzzle that is done, it moves to the next one).
7. A save with no progress (nothing done, `at.scene === 'intro'` and `at.line === 0`, no `cur`) has no Continue; the title
   shows **Begin**.

Fixtures the tests and the gate rely on (must all load without throwing, give a playable state, and after loading a
save with garbage a new move must save cleanly):

| Fixture | Expected |
|---|---|
| `'{"v":99,"x":[1,'` (gate, invalid JSON) | fresh, backup written |
| `'{"v":2,"chapter":"zz","done":7,"progress":null}'` (gate) | fresh-like v2 (`story` missing: defaults) |
| `null`, `''`, `'0'`, `'[]'`, `'"x"'`, `'{}'` | fresh |
| `'{"v":1,"done":["morning-1","sea-2","bogus",7,"morning-1"]}'` | fresh with `legacy.skies = 2` |
| v2 with `story.done` containing `'p99'`, `3`, `null`, duplicates | cleaned |
| v2 with `cur.s.placed` out of range or duplicated | piece dropped |
| a 300,000 character string | fresh |
| `getItem` or `setItem` throwing | the game plays; no exception reaches the page |

### 8.4 Continue and New game

- **Continue** (primary on the title when there is progress): its tag shows where she was ("Pine Ridge · puzzle 2",
  or "Pine Ridge · resting", or "Opening of Moon Meadow"). Pressing it goes to `story.at`: intro at its line, the ritual,
  the puzzle with `cur` restored (pieces placed, thread trails drawn, lamp where she left it), the choice, or the resting
  scene. A reload in the middle of a puzzle therefore returns there.
- **New game** (shown only when there is progress): the S13 dialog. **Start again** resets `story`, `cur`, `choices`,
  `opts` stays, `legacy` stays, and **keeps** `sky.own` and `free` (her own star picture and all free-play pictures). It
  returns to the title with **Begin**.
- **Begin:** a new story (`at = { chapter: 1, scene: 'intro', line: 0 }`).
- **Chapters** (list, S11) can start any chapter's opening or resting scene without touching `done`; replayed puzzles
  do not alter `done`, `choices` or `rested`.

### 8.5 Pictures (free play and her own)

```js
{ id: 'k1',                          // unique in the gallery
  name: 'Kite',                      // up to 16 characters, [A-Za-z' -]
  at: '2026-12-23',                  // ISO date, display only
  stars:  [{ x: .31, y: .22, s: 1, c: 3 }, ...],   // at most 40; x, y in 0..1 (3 decimals); s size 0..2; c colour 0..5 (red, green, blue, yellow, cyan, magenta)
  edges:  [[0, 1], [1, 2]],          // at most 60; both indexes valid and different; no duplicates
  lights: [{ x: .7, y: .5, c: 1 }],  // at most 12
  moon:   null }                     // or { x: .8, y: .2, phase: 0..7 }
```
`sanitizePicture(raw)` returns a valid picture or null. A gallery holds at most 12 (the 13th is refused with the
dialog "The gallery is full. Let one drift away?" which opens the picker). `free.current` is one picture in progress.

## 9. Module plan and test plan

### 9.1 Modules (`src/games/sparkle-pop-sky/`)

Vanilla JS with Vite. No new runtime dependency (remove `matter-js`). `main.js` is unchanged: `mount(root, { audio, onHome })`.

| File | Responsibility (exports) |
|---|---|
| `meta.js` | `meta` (id, name, hue, icon) |
| `game.js` | `mount(root, { audio, onHome })` returning `{ destroy }`; builds the stage, router, HUD; `destroy` removes listeners, stops loops, `voice.destroy()`, observers |
| `save.js` | `STORAGE_KEY`, `fresh()`, `loadSave`, `saveSave`, `createSaver(storage)` (debounce and flush), `migrate`, `sanitizePicture`, `sanitizeName`, `hasProgress`, `continueLabel` |
| `story.js` | `LINES` (id to `{ who, text }`), `CHAPTER_LINES(n)`, `TELLS`, `whoVoice(who)`; no logic |
| `puzzles/data.js` | `PUZZLES`, `CHAPTERS`, `LIGHT`, `PHASES`, `byId` (moved from `docs/puzzle-data.mjs` unchanged) |
| `puzzles/engines.js` | one pure engine per kind: `newState(def)`, `canPlace(def, s, item, socket)` (capacity, clasps), `place`, `take`, `trailAdd`, `isSolved(def, s)`, `serialize`, `restore(def, raw)`; no DOM, no time |
| `puzzles/solve.js` | exhaustive solvers (the code of `docs/verify-puzzles.mjs`): `solutions`, `canFinish(def, s)`, `nextStep(def, s)` for hints |
| `puzzles/hints.js` | the ladder as a state machine: `createLadder({ now })` with `press()`, `reset()`, `idleDue()` (clock injected) |
| `colors.js` | `LIGHT`, `LIGHT_NAMES`, `fits`, `mixLight`, `paintOver`, display colours |
| `moon.js` | `litFraction`, `litSide`, `terminator`, `phaseOfDate(date)`, `angDiff`, `matches(theta, target, tol)` |
| `charts.js` | `fitChart(box, zone)`, `toScreen`, `nearestStar(p, stars, radius)`, `projectOnRay`, `gapsAlong` |
| `input.js` | pointer hub: tap, drag, tap-tap, hold; built on `kit/touch.js`; emits `pick`, `carry`, `drop`, `tap`, `hold` |
| `stage.js` | canvases, resize, device-pixel-ratio, loop (dirty flag, hidden pause), `u`, zones from 6.10, reduced-motion |
| `hitareas.js` | accessible `<button>` overlays and the test hook's rectangles |
| `scenes/*.js` | `title`, `vignette` (opening lines), `ritual`, `board` (with `bond`, `light`, `thread`, `moon`, `bridge` drawers), `choice`, `rest`, `mysky`, `studio` (free play and her own picture), `gallery`, `naming`, `chapters`, `grownups`, `dialogs` (new game, rest offer, delete) |
| `skymodel.js` | `skyModel(save, today)` -> elements (pure) |
| `art/*.js` | `grain`, `sky` (strokeField, stars, aurora, mist), `land` (hills, pines, lake, snow), `bubble`, `lantern`, `threadart`, `moonart`, `glow`, `characters` (SVG builders and cache), `icons`, `frames`, `palette` |
| `sfx.js` | `createSfx(audio)`, `createBed(audio)`; the limiter; the pure note tables (`SCALE`, `sparkNote(k)`, `colorChord(vec)`) |
| `testhook.js` | `installTestHook(api)` -> `window.__sparkleTest` (9.4) |
| `scripts/` | `play.mjs` (9.5), `check-layout.mjs` (6.8), `make-icons.mjs` (6.14), `stamp-sw.mjs` unchanged |
| `style.css` (`game.css`) | HUD, buttons, frames, caption, dialogs; `src/style.css` has fonts and the base |

Order of work (each bullet a commit or a few): **1** fonts, base CSS, palette, stage with `bg`/`slow`/`live` layers and
resize; **2** `puzzles/data.js` and `engines.js` with their tests, then `solve.js` and tests (all logic before any picture);
**3** `save.js` and tests; **4** `story.js` with its test; **5** art: grain, sky, hills and pines, one scene (chapter 1) drawn
and looked at; **6** bubble, lantern, glow, bubble buttons, frames; **7** input hub and the `bond` board (p01 to p04
playable) with hints and undo; **8** characters (Audrey first, all states), Nell, Wick; **9** title, vignettes, ritual, choice,
resting scene and routing for chapter 1; **10** `light` board and chapter 2 scenes; **11** `thread` and `pointer` and chapter 3;
**12** `moon` and chapter 4; **13** `bridge`, chapter 5, her own picture and naming; **14** My Sky and `skymodel`; **15** free play,
gallery; **16** sound (`sfx.js`, bed); **17** the test hook, `scripts/play.mjs`; **18** icon, favicon, manifest, README,
`sw.js`, `speakers.js` narrator entry; **19** polish rounds with screenshots (below); **20** delete the dead code and tests.

**Four looks-and-improve rounds minimum** (BIBLE): after steps 5, 9, 13 and 19 take screenshots of every scene at
1024 x 768 and 768 x 1024 (and a few at 1366 x 1024, 744 x 1133, 390 x 844), look at each with the Read tool, write down
what is wrong (clipped text, bare areas, faces covered, flat paint, muddy glow), fix, and screenshot again. Commit
one fix per commit.

### 9.2 Commits

The studio rule is one commit per real, finished step. For this game that means roughly: one per font set up, per
art recipe, per scene, per character, per character state, per puzzle kind, per puzzle chapter, per sound group, per
test file, per review finding. Expect 70 to 100. Messages say what changed for the player or the code. Never amend,
squash or rebase; never push.

### 9.3 Test plan (`npm test` is `node --test`; all pure logic is DOM-free)

| File | What it proves |
|---|---|
| `test/puzzles.test.js` | for every puzzle: the stored solution plays through the engine to `isSolved`; the solver finds the documented number of solutions (p01 2, p02 2 splits and 5 arrangements, p03 3, p04 six ways, p05 1, p06 2, p07 1 (2 with swapped reds), p08 1 (8 with swapped pots), p09 2, p11 4, p12 one chain (2 with swapped moons), p14 1, p15 480, p16 1152, p17 1); `canFinish` is false for known dead ends; capacity: red + dim white is refused in p06; clasps respected; thread: only existing, untraced lines accepted; spools respected; `spools` equals half the odd stars; every chart spaces stars at least 64 px apart on landscape and portrait zones; p10 window 4.7 to 5.7 holds only Polaris; p16's pointer angle within 20 degrees |
| `test/engines.test.js` | place, take, undo, serialize and restore round-trip for every state along each stored solution; restoring a state with an illegal piece drops the piece |
| `test/hints.test.js` | from every state reachable in the bond and light puzzles (breadth-first, depth up to 6), `nextStep` returns a move after which a solution is still reachable (or a `take` when none is); the ladder: idle at 25 s (injected clock) fires one wiggle then at most three; levels 1 to 3 in order; a move resets; level 3 carries out the step and it can be undone |
| `test/save.test.js` | every fixture in 8.3; 500 random garbage payloads (random JSON fragments and valid-ish objects with random fields) never throw and always give a valid save; `setItem` throwing is survived; backup key written once; migration counts; `continueLabel`; `hasProgress`; Start again keeps `sky.own` and `free`; size cap |
| `test/story.test.js` | line ids unique; every `who` in `SPEAKERS`; every line at most 12 words except the listed exceptions; no "..." or the ellipsis character; every puzzle has `i`, `s`, `h1`; every chapter has opening lines, `ritual`, `soft`, `woke`, `c1` and `c3`, and chapters 1 to 4 `c2`, `give`, `up`; the longest line's character count is exported (used by the layout script) |
| `test/moon.test.js` | `litFraction`, `litSide` for 0, 45, 90, 135, 180, 225, 270, 315; `matches` with wraparound (350 vs 10); `phaseOfDate` for 2000-01-06 (0) and 2024-12-15 (4, within one index) and a full 30-day sweep that returns 0 to 7 in order; ring and order rules (link rule) |
| `test/colors.test.js` | 27 names, none blank; `fits`; mixes of the primaries; paint stacks (yellow over cyan is green, over magenta red, cyan over magenta blue; one coat shows its own colour) |
| `test/charts.test.js` | fit, nearest star radius, ray projection onto Merak to Dubhe, gaps along ray |
| `test/skymodel.test.js` | each puzzle done adds exactly its element; choices change marks; migrated legacy adds old bubbles (at most 30); a plain save gives plain night |
| `test/pictures.test.js` | `sanitizePicture` limits and clamps; names sanitise; gallery of 12 refuses the 13th |
| `test/sfx.test.js` | note tables (`sparkNote(10)` repeats the top note), the limiter drops oldest, no gain above .08, `softNo` shape, free-play note rule (140 ms and 48 ms) with a fake clock and fake audio |
| `test/hit.test.js` | the nearest-star rule (no dead zones), carrying hit radius, and tap-tap selection (with the input hub driven by synthetic events) |
| kept | `kit-motion`, `kit-touch`, `press`, `audio-session`, `voice-*` |
| deleted | `pop-sky-float`, `pop-sky-journey`, `pop-sky-sound`, `kit-physics`, `kit-wood`, `physics` |

### 9.4 `window.__sparkleTest`

Installed by `testhook.js` always, small and read-only (nothing in it changes the game for a player; it does not
speed up or skip anything). A second part, `__sparkleTest.qa`, exists only when the URL has `?qa=1`: `qa.show(scene,
args)` draws any scene without touching the save (title, vignette line id, board puzzle id, rest chapter, mysky with
a fake save, studio, naming, dialogs) and `qa.lines()` lists every line id; they are for screenshot reviews and the
layout script.

```js
window.__sparkleTest = {
  state() {
    return {
      screen,      // 'title' | 'vignette' | 'ritual' | 'puzzle' | 'solved' | 'choice' | 'rest' | 'mysky' | 'studio' | 'gallery' | 'naming' | 'chapters' | 'grownups' | 'dialog' | 'transition'
      chapter,     // 1..5 or 0
      puzzleId,    // 'p03' or null
      kind,        // 'bond' | 'light' | 'thread' | 'pointer' | 'moon' | 'bridge' or null
      done,        // ['p01', 'p02']
      solved,      // done.length
      hasSave,     // the title would show Continue
      placed,      // number of pieces placed in the current puzzle (bubbles in sockets, lines traced, moons set)
      line,        // { id, text, who } currently in the caption, or null
      ritualMs,    // while screen === 'ritual': hold time needed
      steps,       // the next legal actions that lead to a solution, in viewport CSS px (see below); [] when none
      rects,       // { name: { x, y, w, h } } of every visible control: home, sound, hint, undo, hear, next, skip, begin, continue, newGame, startAgain, keepGame, choiceA, choiceB, stay, nextChapter, free, ...
      viewport,    // { w, h }
      reducedMotion,
    };
  },
};
```

`steps` is an array of ready-to-play pointer actions for the **next correct moves** (recomputed after each move;
if the state is a dead end the first step takes a piece back):

| `type` | Fields | Meaning |
|---|---|---|
| `tap` | `x, y` | tap here |
| `drag` | `from: {x, y}, to: {x, y}` | press, move in 12 steps, release (carry, take back, or turn the lamp) |
| `hold` | `x, y, ms` | press and hold (the ritual) |
| `path` | `points: [{x, y}, ...]` | press at the first, move through the rest, release at the last (a thread; for `pointer`, the points run from Merak through Dubhe to the fifth bead) |

Because every puzzle kind produces the same four action types, `scripts/play.mjs` has no puzzle-specific code.

### 9.5 `scripts/play.mjs` (the gate contract)

`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returns
`{ solved, continued, reset }`; the gate needs `solved >= 2`, `continued` and `reset` true. Uses real pointer input
only (`page.mouse`, through `tap` and `drag`, and `page.mouse.down/up` for holds and paths). Budget: under 60 s per cell
(the gate runs four cells at once and has a six-minute limit overall).

```text
S = () => page.evaluate(() => window.__sparkleTest.state())
mid = r => [r.x + r.w / 2, r.y + r.h / 2]
act(step):  tap -> tap(x, y);  drag -> drag(from, to);  hold -> mouse move, down, wait ms + 250, up;  path -> move, down, move through points, up
until(pred, max = 60): loop { s = S(); if pred(s) return s; do one thing; }

1. title: assert screen is 'title' and !hasSave; shot('title'); tap begin.
2. until screen is 'ritual' or 'puzzle': tap rects.next (advancing the opening lines); shot('vignette') once.
3. if 'ritual': hold at the star for ritualMs + 250; assert screen leaves 'ritual'.
4. until done.length >= 2: s = S(); if s.screen === 'solved' tap rects.next; else act(s.steps[0]) (one step, then re-read). shot('p01'), shot('p02') after the solves.
5. continue: tap rects.next to open p03; act(steps[0]) once; assert placed === 1; shot('p03-half'); mid-puzzle reload():
   assert screen 'title' and hasSave; shot('title-continue'); tap rects.continue; assert puzzleId === 'p03' and placed === 1; shot('p03-restored');
   finish p03 (loop of 4); solved = done.length (3).
6. New game: reload(); assert hasSave; tap rects.newGame; assert screen 'dialog'; shot('new-game'); tap rects.startAgain;
   assert screen 'title', done.length === 0, !hasSave (Begin is back). reset = true.
return { solved, continued: true, reset: true }
```

The script never presses Home (it would leave the origin). It does not rely on voice or timing beyond the hold.

### 9.6 Gate notes

`node qa/gate.mjs sparkle-pop-sky` needs a fresh `npm run build`. Things it will check that the build must satisfy: no page
scroll at 1024 x 768 and 768 x 1024; no request to another origin (fonts and everything same-origin; the voice model
files are blocked by the gate and must not break anything); no `pageerror`; every `<button>` at least 60 x 60 and inside the
viewport (the hit-area buttons count; they are at least 64); broken JSON and throwing storage must still render; the
service worker must activate (every `REQUIRED` path in `public/sw.js` must exist in `dist`: after the font swap, the three
new font files); and the offline reload must render. **Gate review:** read in full and found sound for this game; two
limits are worth knowing rather than faults: the broken-save test only checks that `#app` is non-empty, not that the UI is
correct (so `test/save.test.js` carries the real check), and it does not exercise 1366 x 1024, 744 x 1133, 390 x 844 or
reduced motion (so those are checked by hand in the polish rounds). It also writes junk to every `'sparkle-...'` literal
it finds in the game folder (including the voice game id string `'sparkle-pop-sky'` and the backup key), which is harmless.

### 9.7 Acceptance checklist (run before the last commit)

- [ ] `npm test`, `npm run build`, the gate pass (all four cells), `node docs/verify-puzzles.mjs` prints ALL PUZZLES OK.
- [ ] Every puzzle p01 to p17 played once by hand, in both orientations; each solves; each hint ladder works; undo works everywhere she builds.
- [ ] Title, 5 openings, 5 rituals, 4 choices, 5 resting scenes, My Sky, free play, gallery, naming, chapter list, grown-ups, new-game, rest offer: each screenshot looked at in landscape and portrait; none has a bare area, a clipped or touching label, a covered face, text over art without a panel.
- [ ] Longest line of the game (`story.test.js` exports it) shown in the caption at 1024 x 768, 768 x 1024, 1366 x 1024, 744 x 1133, 390 x 844: no ellipsis, no clip.
- [ ] Every button label measured inside its tag (padding at least 8 px each side) at every viewport.
- [ ] Audrey is at least .30 H (L) or .26 H (P) on boards, the same girl everywhere, ponytail visible in every pose.
- [ ] All children in practical clothes; no eyelash wings; no make-up look.
- [ ] No timer, score, streak, red, buzzer, lives, confetti, locked thing anywhere (search the source for `setInterval` with game meaning and `score`).
- [ ] Reload mid-puzzle restores the pieces; broken and throwing storage play; Start again keeps free-play pictures and her own picture.
- [ ] `prefers-reduced-motion` and hidden-page pauses verified; 60 fps on an iPad-class viewport (a frame under 8 ms in the profile on the busiest board, chapter 2 p07 with aurora).
- [ ] Voice off and sound off: playable and nothing breaks; voice on: each line speaks once, repeat works.
- [ ] Old code deleted (grep for each removed export), `matter-js` removed, fonts replaced and `sw.js` REQUIRED correct, icons regenerated and viewed, manifest, index, README, `meta.js` tile done.
