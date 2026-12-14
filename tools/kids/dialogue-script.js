#!/usr/bin/env node
/* Writes kids/DIALOGUE-FI.md: every line Pöllö-ope says, grouped by when it is
   said, as copyable text (for review, translation or voice recording).
   The dialogue data stays the source of truth: run this again after editing
   kids/js/dialogue-fi.js or kids/js/lessons.js.
     node tools/kids/dialogue-script.js            write the file
     node tools/kids/dialogue-script.js --check    fail if the file is out of date */
"use strict";
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const K = f => path.join(ROOT, 'kids', 'js', f);
const OUT = path.join(ROOT, 'kids', 'DIALOGUE-FI.md');

const ctx = { console, Math, Date, window: undefined };
vm.createContext(ctx);
['dialogue.js', 'dialogue-fi.js', 'lessons.js'].forEach(f => vm.runInContext(fs.readFileSync(K(f), 'utf8'), ctx, { filename: f }));
const get = n => vm.runInContext(n, ctx);
const Dialogue = get('Dialogue'), LESSONS = get('LESSONS');
Dialogue.setLanguage('fi');
const entries = Dialogue.all();

const PIECE = { p: 'pawn (sotilas)', n: 'knight (ratsu)', b: 'bishop (lähetti)', r: 'rook (torni)', q: 'queen (kuningatar)', k: 'king (kuningas)' };

/* When each trigger is said. Order = order in the document. */
const GROUPS = [
  ['Greetings and starting a game', [
    ['welcome', 'Home screen, when the app opens. The first line on the very first visit, the second on later visits.'],
    ['home', 'Home screen, when the child comes back to it from another screen.'],
    ['game_start', 'A new game starts. The "friend" line is for two children playing on one device.'],
    ['your_turn', 'Two-player game (one device): after each move the owl says whose turn it is (white / black), unless it already said something about the move. The first line is not used yet.']
  ]],
  ['Touching pieces', [
    ['piece_touched', 'The child picks up one of their own pieces: the owl names it. In lessons only the first time; in games less often as the child gets more experienced. Also when the child taps the big piece picture on a lesson\'s "meet" screen.'],
    ['piece_moves', 'Explains how the selected piece moves: after the hint button with a piece selected, sometimes in games instead of just the name, and in lesson exercises together with the picture card of how the piece moves (after 2 wrong tries or a pause).'],
    ['opponent_touched', 'The child taps an opponent\'s piece while it is their turn.'],
    ['not_your_turn', 'The child taps or asks for a hint while the computer is thinking.'],
    ['lesson_wrong_piece', 'In a lesson exercise, the child tries to move a different piece than the one being practised.']
  ]],
  ['During a game', [
    ['move_good', 'Sometimes after a good move (games only, less often over time).'],
    ['move_explain', 'Sometimes after a move, explaining why it was good: center = a move to the middle squares, develop = a knight or bishop leaves its starting row, pawn2 = the first time a pawn jumps two squares.'],
    ['capture', 'The child captures a piece (games and lessons). The queen line is for capturing a queen.'],
    ['captured_by_opponent', 'The computer captures one of the child\'s pieces.'],
    ['check_given', 'The child gives check.'],
    ['check_received', 'The child\'s king is in check (also repeated as an idle nudge while in check).'],
    ['checkmate_win', 'Checkmate, the child wins. The "friend" line ends a two-player game.'],
    ['checkmate_loss', 'Checkmate, the computer wins.'],
    ['stalemate', 'Stalemate.'],
    ['game_over', 'Another kind of draw (for example only kings left).'],
    ['promotion', 'A pawn reaches the last row and becomes a queen.'],
    ['castle', 'The child castles.']
  ]],
  ['Explaining a move that is not allowed', [
    ['illegal', 'The child tries a move that is not allowed. The owl says WHY (the reason is also drawn on the board). Also used by the hint button to explain the red "not here" squares.']
  ]],
  ['A piece that cannot move at all', [
    ['stuck', 'The child selects a piece that has no legal moves; the owl explains why.']
  ]],
  ['The hint button', [
    ['hint_select', 'Hint pressed with no piece selected: the movable pieces glow.'],
    ['hint_demo', 'Hint pressed a second time, or a lesson exercise after 4 wrong tries (or a long pause): a ghost piece shows one possible move.'],
    ['hint_selected', 'Not used yet (the piece_moves lines are used instead).'],
    ['hint_illegal', 'Not used yet (the illegal lines are used instead).']
  ]],
  ['When the child has not done anything for a while', [
    ['idle_none', 'In games: about 13–20 seconds without a move, no piece selected. At most 3 nudges, further apart each time. (Lessons give their own help instead: see the lesson exercises.)'],
    ['idle_selected', 'The same, but a piece is selected.'],
    ['idle_after_illegal', 'The same, shortly after a move that was not allowed.']
  ]],
  ['The menus', [
    ['map', 'The lesson map opens.'],
    ['map_soon', 'The child taps a greyed-out lesson that is not ready yet.'],
    ['setup', 'The game-choice screen opens (computer or a friend).'],
    ['album', 'The sticker book opens. The "empty" line when no stickers have been earned yet.']
  ]],
  ['Lesson exercises', [
    ['star_collected', 'A star is collected in a lesson exercise.'],
    ['stars_done', 'All stars of an exercise are collected (when the exercise has no line of its own).'],
    ['tap_right', 'Lesson 1 tap exercises: the right kind of square.'],
    ['tap_wrong', 'Lesson 1 tap exercises: the wrong kind of square.'],
    ['dead_end', 'A piece can no longer reach a star (a pawn walked past it): the remaining stars blink and the exercise starts again.'],
    ['lesson_done', 'A lesson is finished (with the reward screen).'],
    ['master', 'Instead of lesson_done, when the last unfinished lesson is completed and the Shakkimestari (chess master) sticker is earned.'],
    ['sticker', 'Not used yet (the reward screen shows the sticker text).']
  ]],
  ['Quizzes (the last step of each piece lesson, with no dots)', [
    ['test_help', 'The child made 3 wrong tries in a row (or sat still through 2 nudges): the dots come back.'],
    ['test_idle', 'During a quiz while the dots are still hidden: after 2 wrong tries or a pause, with the picture card of how the piece moves.'],
    ['test_done', 'The quiz is finished. The first line when done without help (3rd star), the "help" line when the dots had to be shown.']
  ]]
];

const STEP = {
  talk: 'The owl explains; the child presses Jatka',
  meet: 'Meet the piece: its big picture fills the screen and the owl introduces it',
  demo: 'Animated example (can be replayed)',
  setup: 'The pieces walk to their starting squares',
  tap: 'Tap exercise',
  stars: 'Exercise: move the piece to the stars',
  test: 'QUIZ: collect the stars without the dots'
};

const esc = t => t.replace(/\n/g, ' ');
const lineOf = e => e.id + '\t' + esc(e.text);
const note = e => {
  const bits = [];
  if (e.piece) bits.push(PIECE[e.piece]);
  if (e.reason) bits.push('when: ' + e.reason);
  return bits.length ? '   [' + bits.join(', ') + ']' : '';
};

let md = '';
const w = s => { md += s + '\n'; };
w('# Pöllö-ope: every Finnish line');
w('');
w('Generated from `kids/js/dialogue-fi.js` and `kids/js/lessons.js` by');
w('`node tools/kids/dialogue-script.js`. Do not edit by hand: change the data and run it again.');
w('');
w('Only the owl speaks. The pieces never talk; the owl introduces them.');
w('Each line is `id<TAB>text`. The id is also the name for a recorded voice file');
w('(`kids/assets/audio/fi/<id>.mp3`). When several lines share a moment, the owl picks one');
w('at random and avoids repeating itself. Notes in [brackets] say which piece or');
w('situation a line is for.');
w('');
w('Total: ' + entries.length + ' lines.');
w('');

const used = new Set();
GROUPS.forEach(([title, triggers]) => {
  w('## ' + title);
  w('');
  triggers.forEach(([trig, when]) => {
    const list = entries.filter(e => e.trigger === trig);
    if (!list.length) return;
    w('**' + trig + '**: ' + when);
    w('');
    w('```');
    list.forEach(e => { used.add(e.id); w(lineOf(e) + note(e)); });
    w('```');
    w('');
  });
});

w('## Lessons, step by step');
w('');
w('In the order the child hears them. Lines said at the start of a step stay on screen; "done" lines are said when the step is completed. A tap exercise\'s line is said again, with a picture of what to look for, when the child is stuck (2 wrong taps or a pause).');
w('');
LESSONS.forEach((l, n) => {
  w('### Lesson ' + (n + 1) + ': ' + l.title);
  w('');
  w('```');
  l.steps.forEach((s, k) => {
    const ids = [].concat(s.say || []);
    if (s.done) ids.push(s.done);
    ids.forEach((id, j) => {
      const e = Dialogue.line(id);
      if (!e) return;
      used.add(id);
      const ctxt = j === 0 ? (STEP[s.type] || s.type) : 'step completed';
      w(lineOf(e) + '   [step ' + (k + 1) + ': ' + ctxt + ']');
    });
  });
  w('```');
  w('');
});

const rest = entries.filter(e => !used.has(e.id));
if (rest.length){
  w('## Other lines');
  w('');
  w('```');
  rest.forEach(e => w(lineOf(e) + note(e)));
  w('```');
  w('');
}

if (process.argv.includes('--check')){
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== md){ console.error('kids/DIALOGUE-FI.md is out of date: run node tools/kids/dialogue-script.js'); process.exit(1); }
  console.log('kids/DIALOGUE-FI.md is up to date');
} else {
  fs.writeFileSync(OUT, md);
  console.log('wrote kids/DIALOGUE-FI.md (' + entries.length + ' lines)');
}
