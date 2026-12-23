# Sparkle Pop Sky

A gentle night-sky puzzle story for a five-year-old star keeper, as an iPad web app (PWA). A wind shook the stars loose
and they drifted down in soap bubbles. Audrey, with Nell the barn owl and a small star called Wick, frees them softly and
puts them back so that travellers can find their way home.

What is in it:

- 5 chapters and 17 designed puzzles, each chapter in its own place and hour: counting and number bonds, the colour of
  light and of paint, real constellations and the Pole Star, the phases of the moon, and a last chapter that asks for all of it.
- The waking ritual (hold a finger still), hints that go from "look here" to "show me" with no penalty, Undo everywhere.
- "My Sky", a night scene that fills with what she makes; Sky Studio (free play) with a gallery; her own named star picture.
- Spoken lines for everyone (the shared voice), a quiet glass-bell sound world, no timers, scores or streaks.

The design is in [`docs/DESIGN.md`](docs/DESIGN.md), the puzzle data and proofs in `docs/`.

## Develop

```bash
npm install
npm run dev
```

## Test and build

```bash
npm test
npm run build
node docs/verify-puzzles.mjs   # every puzzle is solvable
node docs/layout-rects.mjs     # no two rectangles of a scene overlap
npm run icons                  # redraw the app icons
```

## Notes

Fonts: Comfortaa and Andika, SIL Open Font Licence (`public/fonts/OFL-*.txt`). The voices are made by a computer
(Supertonic 3). All art is drawn in code; nothing is downloaded.
