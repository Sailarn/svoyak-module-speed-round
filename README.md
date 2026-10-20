# Самий Умний — a S.V.O.Y.A.K module

The picker — or whoever the picker hands it to — answers as many of the set's questions as they
can before one timer runs out. The host reads each one and marks it right or wrong; a pass costs
nothing. Right answers × the cell's price.

## On screen

- **The stage** (every screen alike): the title and who plays, then the set's timer, "3 / 10"
  and the question, and at the end the whole list marked ✓ ✗ — and the points.
- **The game's controls:** the player's answer field and «Пас»; the host's «Правильно» /
  «Неправильно» with the answer to go by, and «Далі» to start the set. With "picker hands it
  over", the picker first chooses who plays.

## Content and settings

- **Content:** `questions` — a list of `{ text, answer }`. `module.json`'s `example` has ten.
- **Settings:** `seconds` — the time for the whole set (60 by default); `who` — `picker`, or
  `picker-hands` to let the picker give it to someone else; `music` — one of the pack's audio
  files, looped from the timer's start to the set's end (none by default).

## Testing

Pack editor → «Тест модуля» → drop this folder. The example fills the content; «Запустити».

## Licence

MIT.
