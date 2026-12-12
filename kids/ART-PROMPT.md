# Art brief: artwork for Gambit-akatemia

Sheets 2 and 3 (`assets/source/sprite-sheet-2.png`, `sprite-sheet-3.png`) delivered
this brief and the follow-up below; everything is in the app. The only thing
still worth redoing is the backgrounds and icon at full size, as separate files
(sheet 3's are about 400 px wide).

Paste the prompt below into the image generator, together with the existing
sprite sheet (`assets/source/sprite-sheet.png`) as the style reference. Each
numbered sheet can be generated on its own.

```
STYLE REFERENCE: match the attached sprite sheet exactly: the same friendly cartoon style, thick dark-brown outlines, soft cel shading, warm cream "ivory" pieces and charcoal-black pieces, navy-blue capes with gold trim, the same owl teacher (brown owl, navy mortarboard with gold tassel, navy cape with gold medallion). Children's educational game for ages 4–8. Bright, warm, gentle. No text, letters or numbers anywhere in the artwork.

TECHNICAL REQUIREMENTS (important):
- Every item is a separate sprite on ONE flat, solid #FF00FF magenta background. No gradients, no glow, no shadows or light effects on the background.
- Leave at least 40 px of empty magenta between sprites. Nothing may touch or overlap.
- Glows and sparkles only where the item itself needs them, kept close to the item.
- Front-facing or 3/4 view, centred, upright, nothing cropped at the edges.
- High resolution: each sprite at least 400 px tall (board pieces at least 300 px tall).
- Arrange sprites in a clear grid, in the order listed.

SHEET 1 – MISSING CHESS PIECES (same set and proportions as the existing pawn, rook, knight, bishop and king)
1. White (ivory) queen: crown of 5–7 ball-tipped points with one larger ball on top, NO cross (the king has the cross). Same base, collar and height as the existing king, slightly slimmer.
2. Black (charcoal) queen, identical shape.
3. White king and black king redrawn in the same pass, so the four royals clearly match (the king keeps its cross).
The queen and king must be instantly distinguishable at 40 px: queen = ball on top, king = cross on top.

SHEET 2 – CHARACTER CAST (same style as the existing waving king, queen, rook, knight and pawn characters: chess piece body, cartoon face, white gloves, navy cape)
1. Bishop character: ivory bishop body with its slanted mitre slit, cheerful face, waving.
2. Black-team friendly opponent mascot: a charcoal pawn character with a small grey cape and a cheeky, kind smile (it is the computer opponent, never scary).
3. Black king character and black queen character, friendly, matching the white ones.
4. Each white character (pawn, rook, bishop, knight, queen, king) in a second "celebrating" pose: both arms up, eyes closed with joy, a few small gold sparkles.

SHEET 3 – OWL TEACHER EXPRESSIONS (head-and-shoulders busts, same framing and size as the existing happy, surprised, thinking and winking busts)
1. Neutral, friendly, listening (default face).
2. Explaining: one wing pointing to the side (towards a board out of frame).
3. Encouraging: gentle smile, thumbs-up with the wing.
4. Gently sad / "oops": small sympathetic frown, never upset or angry.
5. Celebrating: both wings up, beak open laughing, small confetti.
6. Sleepy / waiting: one eye half closed, little yawn (used when the child has been idle).
Plus one full-body owl in the celebrating pose, same size as the existing full-body pointing owl.

SHEET 4 – LESSON ICONS (round-friendly objects, each fits inside a circle, no text)
1. Capturing: a pawn happily "bopping" a tiny dark piece with a star burst.
2. Check: a worried little king with a small red exclamation bubble.
3. Checkmate: a king lying down asleep with a gold trophy beside it (gentle, funny, not violent).
4. Castling: a king and a rook swapping places with a curved arrow.
5. Promotion: a pawn growing into a queen with sparkles.
6. En passant: a pawn hopping diagonally past another pawn, dotted path.
7. Playing a full game: a small chessboard with a gold star above it.

SHEET 5 – STICKERS AND REWARDS (die-cut sticker look: thick white border around each item)
1. Gold "first game" coin with an owl face.
2. "First checkmate" medal with ribbon.
3. Treasure chest open, overflowing with stars.
4. Chess-master crown on a cushion.
5. Owl-teacher badge.
6. Five "streak" stickers: one to five little flames or stars in a row.
7. Six piece stickers: each white character's face in a circle (pawn, rook, bishop, knight, queen, king).

SHEET 6 – BACKGROUNDS (these are full illustrations, NOT on magenta; 2048 × 1536 px, soft and low-contrast so UI can sit on top; keep the central 60 % calm and empty)
1. Home: a sunny cartoon chess-castle academy on a green hill, blue sky, soft clouds.
2. Lesson map: a winding path across hills with seven round stepping-stone spots, seen from above at an angle.
3. Classroom: a cosy owl classroom with a big wooden chessboard on the wall, softly blurred.

SHEET 7 – APP ICON (separate image, 1024 × 1024 px, square, NOT on magenta)
The owl teacher's head and mortarboard, large and centred, on a bright sky-blue rounded background, with a small ivory knight peeking from the lower right. Must read clearly at 48 px. Keep important details inside the central 80 % (safe zone for rounded-corner masks).
```

## After generating

Save each sheet into `assets/source/`, add the rectangles to `RECTS` in
`tools/kids/cut-sprites.py` (backgrounds and the icon go in as they are), and
run `python3 tools/kids/cut-sprites.py`. With a flat #FF00FF background, change
`clean()` to key out magenta instead of relying on the alpha channel. Once real
queen sprites exist, delete the derived-queen step.

## Follow-up prompt (what sheet 2 did not deliver)

```
STYLE REFERENCE: match the two attached sprite sheets exactly (same owl teacher, same ivory/charcoal chess characters, thick dark-brown outlines, soft cel shading). No text anywhere.

TECHNICAL: transparent sprites on ONE flat solid #FF00FF magenta background, at least 40 px of empty magenta between items, nothing touching. Each sprite at least 400 px tall.

1. Owl teacher bust, gently sad / "oops": small sympathetic frown, one wing on its cheek. Kind, never upset. Same framing as the existing busts.
2. Owl teacher bust, sleepy / waiting: one eye half closed, small yawn, a tiny "z".
3. Queen face sticker: the ivory queen character's face in a round die-cut sticker with a thick white border, matching the existing pawn/rook/bishop/knight/king face stickers. Her crown has ball tips and NO cross.

SEPARATE IMAGES (not on magenta, delivered as their own files at full size):
4. The three backgrounds again (castle academy, winding lesson path, owl classroom) at 2048 × 1536 px each, landscape, soft and low-contrast, calm and empty in the middle.
5. The app icon again at 1024 × 1024 px, square, owl head with the knight peeking in, important details inside the central 80 %.
```

These need their own files because sheet 2 squeezed the backgrounds and icon
into a 1536 × 1024 canvas (about 390 px wide each). They are used now, but they
look soft on large screens.
