# Gambit-akatemia: the children's chess academy

**A separate app from Gambit Academy** (the adult trainer in the repository
root). It has its own name, screens, storage, icon and web-app manifest, so it
installs as its own app. It never loads a file from the adult app at runtime.

A Finnish chess school for ages 4–8, served at `/kids/`. Pöllö-ope (the owl
teacher) stays with the child in lessons and in real games. The owl names
pieces, explains moves, and explains *why* a move is not allowed.

**When a child is stuck** in a lesson exercise (wrong tries in a row, or a pause),
help comes in two steps. After 2 wrong tries or the first pause, a **picture card**
shows what to look for: the crosses on the kings' crowns, glowing light or dark
squares, or a little board with green dots where the piece can go. The owl says
the task again. After 4 wrong tries or a second pause, the board shows it: the
target squares glow, or a ghost piece makes the next move toward a star. If a
piece can no longer reach a star (a pawn walked past it), the owl says so kindly
and the exercise starts again, so a child is never left without a way forward.
The thresholds are `Lesson.HELP1` and `Lesson.HELP2` in `js/app.js`.

The owl's speech bubble has a fixed size on the play and lesson screens.
Longer lines get a smaller font, so the board and the buttons never move.

Each piece lesson ends with a **quiz** (*Koe*): the child collects the stars
without the legal-move dots and without the hint button. Help appears only if
the child keeps getting it wrong: 3 refused moves in a row (or 2 idle nudges).
Then the dots and the hint button come back until the next correct move. A
quiz finished without help gives the lesson's third star. To change the
thresholds, edit `Lesson.TEST_MISTAKES` and `Lesson.TEST_STALLS` in `js/app.js`.

It is plain HTML, CSS and JS with no build step. It also works from `file://`,
because nothing is fetched at runtime.

## Files

| File | What it is |
|---|---|
| `index.html` | Screens: home, lesson map, game choice, game, lesson, sticker book |
| `css/kids.css` | All styling. Phone portrait first, with board-left/owl-right for landscape and desktop |
| `js/rules.js` | **Generated** copy of the main app's `Rules` layer (`node tools/build-kids.js`). Never edit by hand |
| `js/diagnose.js` | Diagnostic layer: *why* a move is illegal. Sits next to `Rules`, never inside it |
| `js/dialogue.js` | Dialogue engine (pick by trigger/piece/reason, priorities, no repeats) and `Voice` |
| `js/dialogue-fi.js` | Every Finnish line, each with a unique id |
| `js/lessons.js` | Lessons 1–7 as data, plus stickers and the "coming soon" topics |
| `js/board.js` | The touch board: tap or drag, indicators, move, capture and demo animations |
| `js/tutor.js` | The tutor: when to speak, the hint button, inactivity, illegal-move explanations |
| `js/app.js` | Screens, progress (localStorage), the gentle bots, the lesson runner, rewards |
| `assets/sprites/` | Transparent sprites cut from `assets/source/sprite-sheet.png` by `tools/kids/cut-sprites.py` |

## Legality is never compromised

`Rules.moves()` alone decides what is legal. `Diagnose.explain(pos, from, to)`
first asks `Rules`; only moves `Rules` refuses get a reason:

`blocked` (own or opponent piece in the way) · `own_piece` · `wrong_pattern`
(knight shape, bishop diagonal, pawn backwards or sideways, double step after
the first move, …) · `pawn_blocked` · `pawn_capture_empty` ·
`king_attacked_square` · `pinned` · `in_check` · castling reasons.

The king-safety reasons carry the attacking squares, so the board can draw the
arrow from the attacker to the king. `Diagnose.examples()` gives at most three
*relevant* red squares for a selected piece (the square just beyond a blocker,
attacked king squares, the squares a pinned piece cannot leave to). It never
marks every impossible square. `tools/kids.test.js` checks the diagnosis
against `Rules` on about 1.6 million (position, from, to) pairs from random
games, and requires zero disagreements.

## Connections with the adult app (deliberately few)

| Direction | What | How |
|---|---|---|
| kids → adult | "Aikuisille" button (top left) | Goes through the **parent gate** (hold 2.5 s), then `../` |
| kids → adult | "Isompaan akatemiaan" card after all 7 lessons | Parent gate, then `../#academy` (opens the adult Academy screen) |
| adult → kids | Blue banner at the top of the learning path | Plain link to `kids/` |
| adult reads kids | The banner shows the child's lessons, stars and games | Reads localStorage key `gambit-kids-v1` (read-only, same site) |
| shared code | Chess rules | `js/rules.js` is a generated snapshot of the adult app's Rules layer; `tools/kids.test.js` fails if they drift |

The progress record `gambit-kids-v1` is the only shared data. Its shape is
`{ stars, lessons: { <id>: { done, stars } }, stickers: [], games, wins, sound }`.
Add fields freely, but don't rename these: the adult app reads them.

## Dialogue and voice (ready for ElevenLabs)

Every line is an entry:

```js
{ id: 'knight_touched_1', language: 'fi', trigger: 'piece_touched', piece: 'n',
  text: 'Hei, tämä on ratsu!', expression: 'happy', priority: 2, audio: null }
```

`Voice.speak(entry)` plays, in order:

1. the entry's `audio` file, or a file listed for its id in
   `Dialogue.audioManifest`;
2. otherwise the device's own Finnish speech voice, if it has one;
3. otherwise nothing (the speech bubble always shows).

Browsers do not allow sound before the first tap. A line refused for that
reason (usually the welcome) plays on the child's first tap. All clips use one
shared audio element, which that tap unlocks, so iPhone and iPad Safari also
play the lines that come after animations.

All 166 lines are recorded (ElevenLabs, one voice). Each line is its own clip in
`assets/audio/fi/<id>.mp3`, listed in `js/audio-fi.js` together with the text it
was recorded for. If you edit a line in `dialogue-fi.js`, its old clip stops
playing and the device voice reads the new text until that line is recorded
again. `npm run kids` lists the lines that need a new recording.

To record (or re-record) lines:

1. Generate the speech in ElevenLabs in the order of `DIALOGUE-FI.md`, as one
   file. Bracketed delivery notes are fine; they are not spoken.
2. Find each line in it. This transcribes the recording with Whisper and
   matches the words to the script:
   `pip install faster-whisper` and then
   `python3 tools/kids/align-voice.py voice.mp3 cuts.json`
   (lines it could not match well are printed: listen to those).
3. Cut the clips and write the manifest:
   `python3 tools/kids/split-voice.py voice.mp3 cuts.json`

For only a few lines, put their files in `assets/audio/fi/` by hand and add
them to `js/audio-fi.js`.

Only the owl speaks; the pieces are introduced by the owl, never in their own
voice. [`DIALOGUE-FI.md`](DIALOGUE-FI.md) lists every line with its id and when
it is said: it is the recording script. It is generated, so after editing the
lines run `node tools/kids/dialogue-script.js` (`npm run kids` checks it is up to date).

A list of every id and its text is `Dialogue.all('fi')`. Another language is a
new `dialogue-<lang>.js` that calls `Dialogue.register('<lang>', [...])` with
the same ids, followed by `Dialogue.setLanguage('<lang>')`. The lesson titles
and UI labels in `index.html` / `lessons.js` are still Finnish-only.

## The tutor in normal games

It names touched pieces, explains illegal moves, reacts to captures, check,
castling, promotion and mate, and nudges after about 13 s without a move (at
most three times until the child acts again). It talks less as the child plays
more games and finishes more lessons (`Store.verbosity()`).

## Testing

```
node tools/kids.test.js       # rules sync, diagnostics, dialogue data, every lesson solvable
npm test                      # the whole repository, including the above
```

## Artwork notes

The brief for the missing art is in [`ART-PROMPT.md`](ART-PROMPT.md).


Two sheets are cut by the same script. **Sheet 2** (flat magenta, keyed with
soft edges) supplies the queens and kings, the bishop character, the black-team
characters (the computer opponent), the celebrating poses, five more owl busts
(neutral, explain, listen, celebrate, giggle) plus the full-body party owl, the
lesson icons, stickers, face stickers, three backgrounds and the app icon. The
fire "streak" stickers are cut but not used yet.

Board pieces are drawn at real chess proportions (a pawn is shorter than a
king): see `.kb__pc--p` … `.kb__pc--k` in the CSS. Old saves keep their
stickers through `STICKER_RENAMES`.

**Sheet 3** adds the sad and sleepy owl, the queen face sticker, and slightly
larger backgrounds and icon (they replace sheet 2's).

**Sheet 1** has a real alpha channel, with faint glow noise in its empty
areas. `cut-sprites.py` crops each sprite, removes that noise and any slivers
of neighbouring sprites, and trims without scaling. The sheet has **no queen
piece** (its fifth piece is a king with crown and cross), so `wQ`/`bQ` are
made from the king by removing the cross and adding a top ball, but only when
sheet 2 is missing. Re-cutting needs Pillow, NumPy and SciPy.
