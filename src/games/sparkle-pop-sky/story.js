// Every spoken and shown line of the story, in its final wording (docs/DESIGN.md section 2).
// Data only. Ids are used by the save (item positions), voice preparation and the tests.
import { CAST } from '../../cast.js';
import { CHAPTERS } from './puzzles/data.js';

const L = (who, text) => ({ who, text });
const N = (text) => L('narrator', text);

export const LINES = {
  // chapter 1
  'ch1.legacy': N('You popped so many bubbles before. Now we set them free.'),
  'ch1.o1': N('Good evening, Audrey. I am Nell, keeper of the sky.'),
  'ch1.o2': N('A wind shook the stars loose tonight.'),
  'ch1.o3': N('They fell softly, each one inside a bubble.'),
  'ch1.o4': N('Without stars, travellers cannot find their way home.'),
  'ch1.o5': L('audrey', 'I will be very careful with them.'),
  'ch1.o6': N('Stars wake for a calm, warm hand. Try this one.'),
  'ch1.ritual': N('Hold your finger on the sleepy star.'),
  'ch1.soft': N('Softly. Stay with it a little longer.'),
  'ch1.woke': N('There. It trusts you. This little one is Wick.'),
  'ch1.hello': L('audrey', 'Hello, Wick.'),
  'ch1.o7': N('Up the hill, a lantern has gone out.'),
  'ch1.o8': L('mia', 'My lantern is dark. I cannot see the path home.'),
  'ch1.o9': N('A lantern shines when it holds enough sparks.'),
  'p01.i': N("Carry bubbles to Mia's lantern. Make four sparks."),
  'p01.h1': N('Which bubbles have sparks that add up to four?'),
  'p01.s': N('Four sparks! The lantern is glowing.'),
  'p02.i': N('Two lanterns share one pool. Use every bubble.'),
  'p02.h1': N('Which two bubbles make five?'),
  'p02.s': L('mia', 'Two lanterns! Now I can see the whole path.'),
  'p03.i': N('This lantern has two clasps. Make exactly ten.'),
  'p03.h1': N('Look for a pair of bubbles that makes ten.'),
  'p03.s': N('Ten! Those two bubbles are friends of ten.'),
  'p04.i': N('Light four lanterns. Each needs five, a different way.'),
  'p04.h1': N('Try one big bubble first. Then fill the gap.'),
  'p04.same': N('Same friends, same way. Try another mix.'),
  'p04.s': N('Four different ways to make five.'),
  'ch1.c1': L('mia', 'Thank you, Audrey! I can see the whole hill now.'),
  'ch1.c2': N('One star is left over. Where should it go?'),
  'ch1.give': L('mia', 'I will keep it close all the way home.'),
  'ch1.up': N('It rises and settles above the hill, for others to see.'),
  'ch1.c3': N('The hill is bright again. Look at what you made.'),
  // chapter 2
  'ch2.o1': N('Next comes the lake, so still it holds the sky.'),
  'ch2.o2': N('Tonight the sky in the water is empty.'),
  'ch2.o3': L('luke', 'Hugh, I cannot see the shore anywhere.'),
  'ch2.o4': L('hugh', 'Our boat lantern will not shine. It needs light.'),
  'ch2.o5': N('Light comes in colours. First, wake this star.'),
  'ch2.ritual': N('Hold still while the ripples settle.'),
  'ch2.soft': N('Softly. Keep your finger still.'),
  'ch2.woke': N('Good. Even the water is calm now.'),
  'p05.i': N('Make yellow light. Carry two colours to the lens.'),
  'p05.h1': N('What do red and green make together?'),
  'p05.s': N('Red light plus green light makes yellow.'),
  'p06.i': N('Make rose light. The lens holds only so much.'),
  'p06.h1': N('Pale colours have white in them. Try the dim lights.'),
  'p06.s': N('Rose! Those lights add up to just enough.'),
  'p06.big': N('Too bright. That light will not fit.'),
  'p07.i': N('Finish the garland. Which colours are missing?'),
  'p07.h1': N('What comes after red? Look at the neighbours.'),
  'p07.s': L('hugh', 'It goes back to red. It is a wheel!'),
  'p08.i': N('Paint the paper lanterns. Paint takes light away.'),
  'p08.h1': N('Two paints together can make a new colour.'),
  'p08.s': N('Yellow paint and cyan paint make green paint.'),
  'ch2.c1': L('luke', 'Three bright lanterns! Now I can see the shore.'),
  'ch2.c2': N('One light is left over. Where should it shine?'),
  'ch2.give': L('hugh', 'We will hang it on the bow.'),
  'ch2.up': N('It floats out, and the whole lake glows softly.'),
  'ch2.c3': N('The lake is shining. Your colours are in the sky.'),
  // chapter 3
  'ch3.o1': N('Now the ridge, where the pines touch the stars.'),
  'ch3.o2': L('bella', 'Which way is north? The cabin is north.'),
  'ch3.o3': L('olivia', 'We have walked so far. Which way now?'),
  'ch3.o4': N('Some star shapes have guided people for thousands of years.'),
  'ch3.o5': N('Wake this frosty star. It needs a long, warm hold.'),
  'ch3.ritual': N('Hold your finger on the frosty star.'),
  'ch3.soft': N('Softly. Warm it a little longer.'),
  'ch3.woke': N('The frost melts. Wick is glad.'),
  'p09.i': N('Find the W among the stars. Trace it with one thread.'),
  'p09.d': N('That star is not in the W. Look for the zigzag.'),
  'p09.h1': N('Begin at one end of the W.'),
  'p09.s': N('Cassiopeia. In old stories, a queen on her chair.'),
  'p10.i': N("Find the Pole Star. Measure the pointers' gap along the line."),
  'p10.h1': N('Follow the pointers upward. Count the gaps.'),
  'p10.h2': N('The Pole Star is about five gaps along.'),
  'p10.s': N('The Pole Star shows north. It hardly moves.'),
  'p11.i': N('Trace every line of the Big Dipper, once only.'),
  'p11.h1': N('Some stars have an odd number of lines. Start at one.'),
  'p11.s': N("The Dipper is the Great Bear's hip and long tail."),
  'ch3.c1': L('bella', 'North! Now we know the way to the cabin.'),
  'ch3.c2': N('One star is left over. Where should it go?'),
  'ch3.give': L('olivia', 'We will light the cabin window with it.'),
  'ch3.up': N('It joins the Great Bear and shines for the whole ridge.'),
  'ch3.c3': N('The ridge is clear. Look at the stars you set.'),
  // chapter 4
  'ch4.o1': N('Now the meadow, where the moon should be rising.'),
  'ch4.o2': L('tristan', 'The moon is hiding. It is different every night!'),
  'ch4.o3': N('The moon makes no light of its own.'),
  'ch4.o4': N('It borrows light from the sun, like a mirror.'),
  'ch4.o5': L('tristan', 'Then why does it change shape?'),
  'ch4.o6': N('Let us find out. First, wake this star.'),
  'ch4.ritual': N('Hold your finger on the dandelion star.'),
  'ch4.soft': N('Softly. Dandelions are easily startled.'),
  'ch4.woke': N('It is awake. Wick is dancing.'),
  'p12.i': N('Put the moons in order along the string.'),
  'p12.h1': N('Begin with the dark moon. It grows a little each night.'),
  'p12.s': N('New, growing, full, shrinking, new. The moon goes round.'),
  'p13.i': N('Turn the lamp to show the moon asked for.'),
  'p13.t1': N('A half moon, growing.'),
  'p13.t2': N('A full moon.'),
  'p13.t3': N('A thin moon, shrinking.'),
  'p13.right': N('From here, a growing moon shines on its right side.'),
  'p13.h1': N('Where must the lamp be for a half moon?'),
  'p13.s': N('Half the moon is always lit. We see some of that half.'),
  'p14.i': N('Fill the ring. Growing on the right, shrinking on the left.'),
  'p14.h1': N('Which moon is thin and shines on the right?'),
  'p14.s': N('Eight moons make a ring. Then it begins again.'),
  'ch4.c1': L('tristan', 'Now I know why the moon changes. Thank you!'),
  'ch4.c2': N('One star is left over. Where should it go?'),
  'ch4.give': L('tristan', 'Perfect for my bike lamp!'),
  'ch4.up': N('It hangs near the moon, where the owls will like it.'),
  'ch4.c3': N('Moonlight on the meadow. Look at your ring of moons.'),
  // chapter 5
  'ch5.o1': N('Last, the valley. The longest way home.'),
  'ch5.o2': N('Two travellers are crossing the snow, slowly.'),
  'ch5.o3': L('audrey', 'That is Mommy and Daddy!'),
  'ch5.o4': L('mommy', 'Audrey! We can see our house, but not the bridge.'),
  'ch5.o5': L('daddy', 'Is there a star we can steer by?'),
  'ch5.o6': L('audrey', 'Wait for me. I am bringing the stars.'),
  'ch5.o7': N('Wake this last star. Take your time.'),
  'ch5.ritual': N('Hold your finger on the sleepy star.'),
  'ch5.soft': N('Softly. This one is the shyest.'),
  'ch5.woke': N('Wick is brighter than ever.'),
  'p15.i': N('Draw Orion. You have two threads.'),
  'p15.h1': N('Count the lines at each star. Which are odd?'),
  'p15.s': L('daddy', 'I see Orion! Now I know where we are.'),
  'p16.i': N('Draw the Great Thread. Only three threads.'),
  'p16.h1': N('Threads start and end at the odd stars.'),
  'p16.s': N('The Bear and the Queen share one thread of light.'),
  'p17.i': N('Light the bridge. Each lantern needs sparks and a colour.'),
  'p17.h1': N('Which lantern is the easiest to finish first?'),
  'p17.s': N('All three lanterns glow. The bridge is safe.'),
  'ch5.c1': L('mommy', 'We can see the bridge! We are coming across.'),
  'ch5.c2': L('daddy', 'We followed your stars the whole way, Audrey.'),
  'ch5.c3': N('Dawn is coming. The sky is steady again.'),
  'ch5.c4': N('One bubble is left, and it is yours.'),
  'ch5.make': N('Place up to seven stars. Join them with threads.'),
  'ch5.name': N('What will you call your star picture?'),
  'ch5.named': N('A new star picture for the sky.'),
  'ch5.c5': N('Every star is home. Every traveller is home too.'),
  'ch5.c6': L('mommy', 'Come inside, star keeper. Breakfast is ready.'),
  'ch5.c7': N('Come back whenever the sky needs a gentle hand.'),
  // generic
  'gen.nofit': N('There is not enough room for that bubble.'),
  'gen.gap': N('The lantern has a gap. Take a bubble back out.'),
  'p12.gap': N('Some moons are in the wrong place. Take one back.'),
  'p14.gap': N('Some moons are in the wrong place. Take one back.'),
  'gen.clasp': N('This one has no more clasps. Take one back.'),
  'own.need': N('Place three stars and join two threads first.'),
  'gen.h2': N('This one will help.'),
  'gen.h3': N('Watch. I will show you one step.'),
  'gen.stuck': N('That thread is stuck. Take it back and start elsewhere.'),
  'gen.undo': N('Taking one back is fine. Mending is part of the work.'),
  'gen.again': N('Would you like to play this one again?'),
  'gen.change': N('Of course. Stars can move.'),
  'gen.next': N('Ready for the next one?'),
  'title.begin': N('Hello, star keeper. Shall we begin?'),
  'title.back': N('Welcome back, star keeper.'),
  'newgame.q': N('Start a new game? Your story will go back to the beginning.'),
  'newgame.keep': N('Your free-play pictures stay.'),
  'gallery.drift': N('Let this one drift away?'),
  'gallery.full': N('The gallery is full. Let one drift away?'),
  'rest.offer': N('That was a long walk. The stars will wait for you.'),
  'gen.wait': N('Take your time. The stars will wait.'),
  // free play
  'free.hello': N('Blow bubbles, join stars, mix lights. There is no right answer.'),
};

/** The opening of each chapter, in order. 'RITUAL' is the waking ritual. */
const OPENINGS = {
  1: ['ch1.o1', 'ch1.o2', 'ch1.o3', 'ch1.o4', 'ch1.o5', 'ch1.o6', 'RITUAL', 'ch1.woke', 'ch1.hello', 'ch1.o7', 'ch1.o8', 'ch1.o9'],
  2: ['ch2.o1', 'ch2.o2', 'ch2.o3', 'ch2.o4', 'ch2.o5', 'RITUAL', 'ch2.woke'],
  3: ['ch3.o1', 'ch3.o2', 'ch3.o3', 'ch3.o4', 'ch3.o5', 'RITUAL', 'ch3.woke'],
  4: ['ch4.o1', 'ch4.o2', 'ch4.o3', 'ch4.o4', 'ch4.o5', 'ch4.o6', 'RITUAL', 'ch4.woke'],
  5: ['ch5.o1', 'ch5.o2', 'ch5.o3', 'ch5.o4', 'ch5.o5', 'ch5.o6', 'ch5.o7', 'RITUAL', 'ch5.woke'],
};
export const RITUAL = 'RITUAL';
export const RITUAL_MS = { 1: 1000, 2: 1200, 3: 1400, 4: 1600, 5: 1800 };

/** Opening items of a chapter. A save migrated from the old arcade gets Nell's legacy line first in chapter 1. */
export function opening(chapter, legacySkies = 0) {
  const list = (OPENINGS[chapter] || OPENINGS[1]).slice();
  if (chapter === 1 && legacySkies > 0) list.unshift('ch1.legacy');
  return list;
}

/** Where the ritual item sits, and what she is asked to do. */
export const ritualIndex = (chapter, legacySkies = 0) => opening(chapter, legacySkies).indexOf(RITUAL);

export const TRAVELLERS = {
  1: { ids: ['mia'], names: 'Mia' },
  2: { ids: ['luke', 'hugh'], names: 'Luke and Hugh' },
  3: { ids: ['olivia', 'bella'], names: 'Olivia and Bella' },
  4: { ids: ['tristan'], names: 'Tristan' },
  5: { ids: ['mommy', 'daddy'], names: 'Mommy and Daddy' },
};

export const PLACES = { 1: 'Lantern Hill', 2: 'Mirror Lake', 3: 'Pine Ridge', 4: 'Moon Meadow', 5: 'The Long Way Home' };

export const line = (id) => LINES[id] || null;
export const hintLine = (puzzleId, level) => {
  if (level === 1) return `${puzzleId}.h1`;
  if (level === 2) return LINES[`${puzzleId}.h2`] ? `${puzzleId}.h2` : 'gen.h2';
  return 'gen.h3';
};

/** What Nell says about each thing she made (the star book). {n}, {name} are filled by the caller. */
export const TELLS = {
  lantern: 'This lantern holds {n} sparks.',
  'ribbon.p05': 'Red and green light make yellow.',
  'ribbon.p06': 'Red with a little white makes rose.',
  'ribbon.p07': 'The colours go round like a wheel.',
  'ribbon.p08': 'Yellow paint and cyan paint make green paint.',
  cassiopeia: 'Cassiopeia, a queen on her chair. She circles the Pole Star.',
  polaris: 'The Pole Star shows north. It stays almost still.',
  dipper: "The Big Dipper is the Great Bear's hip and long tail.",
  moonring: 'Eight moons, then round again.',
  'moon.0': 'New moon. Its lit side faces away from us.',
  'moon.1': 'A thin curve of light, growing. A crescent is a thin curve.',
  'moon.2': 'First quarter. A quarter of the way round, and half lit.',
  'moon.3': 'Gibbous means bulging: more than half lit, not yet full.',
  'moon.4': 'Full moon. The sun lights all the side we see.',
  'moon.5': 'Shrinking, and still bulging.',
  'moon.6': 'Last quarter. Half lit, on the left.',
  'moon.7': 'A thin curve of light, shrinking.',
  orion: 'Orion the hunter. His belt is three stars in a row.',
  betelgeuse: 'Betelgeuse glows red. Red stars are cooler.',
  rigel: 'Rigel glows blue-white. Blue stars are hotter.',
  greatthread: 'A thread from the Bear to the Queen, through the Pole Star.',
  bridge: 'Three lanterns lit the bridge home.',
  own: '{name}, a star picture by Audrey.',
  home: '{name} is home, warm and safe.',
  tonight: "Tonight's real moon looks like this.",
  cyan: 'Cyan is a bright blue-green.',
};
export const tell = (key, vars = {}) => (TELLS[key] || '').replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/** The spare-star choice buttons. */
export const giveLabel = (chapter) => `Give it to ${TRAVELLERS[chapter].names}`;
export const UP_LABEL = 'Send it up';

export const speakerName = (who) => (who === 'narrator' ? 'Nell' : CAST[who]?.name || 'Nell');

/** Every line id the voice should have ready when a chapter begins. */
export function chapterVoiceIds(chapter) {
  const ids = opening(chapter).filter((x) => x !== RITUAL).concat([`ch${chapter}.ritual`, `ch${chapter}.soft`]);
  const ch = CHAPTERS.find((c) => c.n === chapter);
  for (const pid of ch.puzzles) ids.push(`${pid}.i`, `${pid}.s`);
  return ids;
}
