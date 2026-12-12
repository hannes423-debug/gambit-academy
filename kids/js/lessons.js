/* ============================================================================
   LESSONS — the piece tutorials. Data only.
   ----------------------------------------------------------------------------
   Every lesson follows the same arc: meet the character → hear its name →
   watch it move → try it → small exercises → reward. Text lives in the
   dialogue data; steps refer to it by id (`say`, `done`).

   Step types
     talk   { say, fen?, char? }                 owl explains, "Jatka" button
     meet   { char, name, say }                  the character says hello
     demo   { fen, moves:[uci...], say }         animated example, can replay
     setup  { say }                              pieces walk to the start position
     tap    { fen, target:'light'|'dark'|[sq], count, say, done }
     stars  { fen, piece, stars:[sq], say, done? }
            Move `piece` (others stay still, the opponent never moves) to every
            star. A star on an enemy piece means: capture it.
   tools/kids.test.js proves every `stars` exercise can be completed legally.
   ========================================================================== */
"use strict";
const LESSONS = [
  {
    id: 'board', title: 'Shakkilauta', icon: 'map', cheer: 'owl-party', sticker: 'map', color: '#3B82F6',
    steps: [
      { type: 'talk', fen: '8/8/8/8/8/8/8/8 w - - 0 1', say: 'l1_intro' },
      { type: 'talk', fen: '8/8/8/8/8/8/8/8 w - - 0 1', say: 'l1_squares' },
      { type: 'tap', fen: '8/8/8/8/8/8/8/8 w - - 0 1', target: 'light', count: 3, say: 'l1_tap_light', done: 'l1_tap_light_done' },
      { type: 'tap', fen: '8/8/8/8/8/8/8/8 w - - 0 1', target: 'dark', count: 3, say: 'l1_tap_dark', done: 'l1_tap_dark_done' },
      { type: 'setup', say: 'l1_setup' },
      { type: 'tap', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', target: ['e1', 'e8'], count: 2, say: 'l1_kings', done: 'l1_kings_done' }
    ]
  },
  {
    id: 'pawn', title: 'Sotilas', icon: 'face-pawn', cheer: 'cel-pawn', piece: 'p', sticker: 'char-pawn', color: '#22C55E',
    steps: [
      { type: 'meet', char: 'char-pawn', name: 'Sotilas', say: 'l2_meet' },
      { type: 'demo', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', moves: ['e2e4', 'e4e5', 'e5e6'], say: 'l2_demo' },
      { type: 'stars', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', piece: 'e2', stars: ['e4', 'e6'], say: 'l2_try' },
      { type: 'demo', fen: '8/8/8/4p3/3P4/8/8/8 w - - 0 1', moves: ['d4e5'], say: 'l2_capture_demo' },
      { type: 'stars', fen: '8/8/8/5p2/3pp3/3P4/8/8 w - - 0 1', piece: 'd3', stars: ['e4', 'f5'], say: 'l2_capture_try' }
    ]
  },
  {
    id: 'rook', title: 'Torni', icon: 'face-rook', cheer: 'cel-rook', piece: 'r', sticker: 'char-rook', color: '#F97316',
    steps: [
      { type: 'meet', char: 'char-rook', name: 'Torni', say: 'l3_meet' },
      { type: 'demo', fen: '8/8/8/8/8/8/8/R7 w - - 0 1', moves: ['a1a6', 'a6f6', 'f6f1'], say: 'l3_demo' },
      { type: 'stars', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', piece: 'd4', stars: ['d7', 'g7', 'g2'], say: 'l3_try' },
      { type: 'stars', fen: '8/8/8/8/P7/8/8/R2P4 w - - 0 1', piece: 'a1', stars: ['a3', 'c3', 'c8'], say: 'l3_blocked' },
      { type: 'stars', fen: '1n6/8/8/1n2n3/8/8/8/4R3 w - - 0 1', piece: 'e1', stars: ['e5', 'b5', 'b8'], say: 'l3_capture' }
    ]
  },
  {
    id: 'bishop', title: 'Lähetti', icon: 'face-bishop', cheer: 'cel-bishop', piece: 'b', sticker: 'char-bishop', color: '#A855F7',
    steps: [
      { type: 'meet', char: 'char-bishop', name: 'Lähetti', say: 'l4_meet' },
      { type: 'demo', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', moves: ['c1f4', 'f4c7', 'c7a5'], say: 'l4_demo' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', piece: 'c1', stars: ['e3', 'g5', 'd8'], say: 'l4_try' },
      { type: 'stars', fen: '8/8/8/8/8/8/3P4/2B5 w - - 0 1', piece: 'c1', stars: ['a3', 'e7'], say: 'l4_blocked' },
      { type: 'stars', fen: '8/6p1/8/4p3/8/8/1B6/8 w - - 0 1', piece: 'b2', stars: ['e5', 'g7', 'h8'], say: 'l4_capture' }
    ]
  },
  {
    id: 'knight', title: 'Ratsu', icon: 'face-knight', cheer: 'cel-knight', piece: 'n', sticker: 'char-knight', color: '#EAB308',
    steps: [
      { type: 'meet', char: 'char-knight', name: 'Ratsu', say: 'l5_meet' },
      { type: 'demo', fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', moves: ['d4f5', 'f5e7', 'e7c6'], say: 'l5_demo', lshape: true },
      { type: 'stars', fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', piece: 'b1', stars: ['c3', 'd5', 'f6'], say: 'l5_try' },
      { type: 'stars', fen: '8/8/8/8/8/8/PPPP4/1N6 w - - 0 1', piece: 'b1', stars: ['c3', 'e4'], say: 'l5_jump' },
      { type: 'stars', fen: '8/3p4/8/4p3/8/5p2/8/6N1 w - - 0 1', piece: 'g1', stars: ['f3', 'e5', 'd7'], say: 'l5_capture' }
    ]
  },
  {
    id: 'queen', title: 'Kuningatar', icon: 'face-queen', cheer: 'cel-queen', piece: 'q', sticker: 'char-queen', color: '#EC4899',
    steps: [
      { type: 'meet', char: 'char-queen', name: 'Kuningatar', say: 'l6_meet' },
      { type: 'demo', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', moves: ['d1d5', 'd5h1', 'h1a8'], say: 'l6_demo' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', piece: 'd1', stars: ['d6', 'a3', 'h3'], say: 'l6_try' },
      { type: 'stars', fen: '4r3/8/8/r7/8/8/8/Q3b3 w - - 0 1', piece: 'a1', stars: ['a5', 'e1', 'e8'], say: 'l6_capture' }
    ]
  },
  {
    id: 'king', title: 'Kuningas', icon: 'face-king', cheer: 'cel-king', piece: 'k', sticker: 'char-king', color: '#0EA5E9',
    steps: [
      { type: 'meet', char: 'char-king', name: 'Kuningas', say: 'l7_meet' },
      { type: 'demo', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', moves: ['e1e2', 'e2f3', 'f3e4'], say: 'l7_demo' },
      { type: 'stars', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', piece: 'e1', stars: ['e3', 'g3'], say: 'l7_try' },
      { type: 'stars', fen: '3r4/8/8/8/8/8/8/4K3 w - - 0 1', piece: 'e1', stars: ['e3', 'e5'], say: 'l7_danger' },
      { type: 'stars', fen: '8/8/8/8/3p4/3K4/8/8 w - - 0 1', piece: 'd3', stars: ['d4', 'e5'], say: 'l7_capture' }
    ]
  }
];

/* Shown on the map, not yet playable. */
const LESSONS_SOON = [
  { title: 'Syöminen', icon: 'les-capture' },
  { title: 'Shakki', icon: 'les-check' },
  { title: 'Shakkimatti', icon: 'les-mate' },
  { title: 'Linnoitus', icon: 'les-castle' },
  { title: 'Korotus', icon: 'les-promo' },
  { title: 'Ohestalyönti', icon: 'les-ep' },
  { title: 'Koko peli', icon: 'les-game' }
];

/* Stickers you can collect. */
const STICKERS = [
  { id: 'map', title: 'Lautakartta', from: 'lesson' },
  { id: 'char-pawn', title: 'Sotilas', from: 'lesson' },
  { id: 'char-rook', title: 'Torni', from: 'lesson' },
  { id: 'char-bishop', title: 'Lähetti', from: 'lesson' },
  { id: 'char-knight', title: 'Ratsu', from: 'lesson' },
  { id: 'char-queen', title: 'Kuningatar', from: 'lesson' },
  { id: 'char-king', title: 'Kuningas', from: 'lesson' },
  { id: 'st-owl', title: 'Pöllö-ope', from: 'first lesson' },
  { id: 'st-coin', title: 'Ensimmäinen peli', from: 'game' },
  { id: 'st-medal', title: 'Ensimmäinen matti', from: 'win' },
  { id: 'st-chest', title: 'Viisi peliä', from: 'games5' },
  { id: 'st-crown', title: 'Shakkimestari', from: 'all' }
];
/* Sticker ids renamed when the second art sheet arrived: old saves are migrated. */
const STICKER_RENAMES = { coin: 'st-coin', medal: 'st-medal', chest: 'st-chest', 'char-crown': 'st-crown', wB: 'char-bishop' };
if (typeof module !== 'undefined') module.exports = { LESSONS, LESSONS_SOON, STICKERS, STICKER_RENAMES };
