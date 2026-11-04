# Самий Умний — a S.V.O.Y.A.K module

The show's intro plays; then the player — the picker, or whoever the cell's question type (a cat,
an auction) gave it to — answers as many of
the set's questions as they can before one timer runs out, to the show's music. The host reads
each one and marks it right or wrong; a pass costs nothing. Right answers × the cell's price.
A right answer rings the show's sound (`assets/right.mp3`) over the music; a wrong one or a pass
is silent — the game's own verdict sounds are off for the set.

## On screen

- **The stage** (every screen alike), in order:
  1. the intro clip (`assets/intro.mp4`), no controls — the host's «Далі» skips it;
  2. the start screen: who plays and the full time on the timer, no question yet;
  3. on the host's «Далі», the timer runs, the show's music (`assets/music.mp3`) plays under
     the set, once, and the questions come: "3 / 10" and the question;
  4. when the time is up the timer stays at 0 and the music plays on to its end: the question
     on screen still gets its answer, and the set ends once the host marks it;
  5. at the end, the whole list marked ✓ ✗ — and the points.
- **The game's controls:** the player's answer field and «Пас»; the host's «Правильно» /
  «Неправильно» with the answer to go by, and «Далі».

## Content and settings

- **Sound:** needs a game that knows `game.media.cue` (S.V.O.Y.A.K after v2.0.1); an older one
  refuses the cue.
- **Content:** `questions` — a list of `{ text, answer }`. `module.json`'s `example` has ten.
- **Settings:** `seconds` — the time for the whole set (60 by default). Who plays is the cell's
  question type in the pack editor: an ordinary cell, the picker; a cat, whoever receives it.
- **Languages:** the editor's fields and the stage's words in Ukrainian, Russian and English,
  as the game is set.

## Testing

Pack editor → «Тест модуля» → drop this folder. The example fills the content; «Запустити».

## Licence

MIT.
