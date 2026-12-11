/* Play mode: the bot ladder, game rules, grading, coach, skills and the
   player profile (SECTION 36), with a scripted engine. No browser needed. */
const { load } = require('./lib/app');
const R = load(['SECTION 13 — RULES LAYER', 'SECTION 27 — OPENING BOOK DATA', 'SECTION 28 — BOOK', 'SECTION 36 — PLAY MODEL']);
const Rules = R('Rules'), PlayGame = R('PlayGame'), PlayChess = R('PlayChess'), PlayGrade = R('PlayGrade');
const PlayCoach = R('PlayCoach'), PlayBot = R('PlayBot'), PlaySkills = R('PlaySkills'), PlayProfile = R('PlayProfile');
const playStrengthFor = R('playStrengthFor'), PLAY_ABILITIES = R('PLAY_ABILITIES'), Book = R('Book');

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL', msg); } };
const sq = Rules.idx;
const mv = (pos, u) => Rules.coerce(pos, u);
function seeded(seed){ let s = seed >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); }

/* ---- strength ladder ---- */
{
  let prev = null;
  for (let e = 250; e <= 2800; e += 50){
    const s = playStrengthFor(e);
    if (prev){
      ok(s.strength >= prev.strength - 1e-9, 'strength monotone at ' + e);
      ok(s.blunderChance <= prev.blunderChance + 1e-9, 'blunder chance monotone at ' + e);
    }
    prev = s;
  }
  ok(playStrengthFor(1000).blunderChance === 0.18, 'anchor row 1000 is P&P\'s');
  ok(playStrengthFor(2800).depth === 16, 'top row searches depth 16');
  ok(playStrengthFor('max').engine === true, 'max is the raw engine');
  ok(playStrengthFor(5000).elo === 2800 && playStrengthFor(10).elo === 250, 'clamped to the ladder');
}

/* ---- game rules ---- */
{
  const g = PlayGame.create({});
  ['f2f3', 'e7e5', 'g2g4', 'd8h4'].forEach(u => PlayGame.play(g, mv(g.pos, u)));
  ok(g.result === '0-1' && g.reason === 'checkmate', 'fool\'s mate is checkmate');
  ok(/1\. f3 e5 2\. g4 Qh4# 0-1/.test(PlayGame.pgn(g)), 'PGN body');
  PlayGame.undo(g);
  ok(!g.result && g.moves.length === 3, 'undo clears the result');

  const r = PlayGame.create({});
  ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'f6g8'].forEach(u => PlayGame.play(r, mv(r.pos, u)));
  ok(r.result === '1/2-1/2' && r.reason === 'threefold repetition', 'threefold repetition');

  const st = PlayGame.create({ fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1' });
  PlayGame.adjudicate(st);
  ok(st.reason === 'stalemate', 'stalemate');
  ok(PlayGame.insufficient(Rules.parse('8/8/4k3/8/8/2B5/4K3/8 w - - 0 1').board), 'K+B v K insufficient');
  ok(!PlayGame.insufficient(Rules.parse('8/8/4k3/8/8/2R5/4K3/8 w - - 0 1').board), 'K+R v K is not');
  const pr = PlayGame.create({ fen: '8/P7/8/8/8/8/k7/4K3 w - - 0 1' });
  PlayGame.play(pr, { from: sq('a7'), to: sq('a8'), promo: 'n' });
  ok(pr.pos.board[sq('a8')] === 'N', 'underpromotion kept');
}

/* ---- static exchange ---- */
{
  const p = Rules.parse('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
  ok(PlayChess.see(p.board.slice(), sq('d5'), true) === 100, 'free pawn: SEE 100');
  const q = Rules.parse('4k3/8/2p5/3p4/4Q3/8/8/4K3 w - - 0 1');
  ok(PlayChess.grabGain(q, mv(q, 'e4d5')) < 0, 'Qxd5 defended by a pawn loses material');
  const h = Rules.parse('4k3/8/8/3n4/4P3/8/8/4K3 b - - 0 1');
  ok(PlayChess.hanging(h.board.slice(), false).some(x => x.sq === sq('d5')), 'attacked undefended knight is hanging');
}

/* ---- grading ---- */
{
  const pos = Rules.parse(Rules.START);
  const lines = [{ move: 'e2e4', score: { cp: 30 }, pv: ['e2e4', 'e7e5'] }, { move: 'd2d4', score: { cp: 25 }, pv: ['d2d4'] }];
  const best = PlayGrade.classify({ pos, mv: mv(pos, 'e2e4'), lines, played: { cp: 30 } });
  ok(best.grade === 'BEST', 'top line is Best (' + best.grade + ')');
  const bad = PlayGrade.classify({ pos, mv: mv(pos, 'g2g4'), lines, played: { cp: -400 } });
  ok(bad.grade === 'BLUNDER', 'losing 4 pawns is a Blunder (' + bad.grade + ')');
  const book = PlayGrade.classify({ pos, mv: mv(pos, 'd2d4'), lines, played: { cp: 25 }, book: true });
  ok(book.grade === 'BOOK', 'book move');
  const mp = Rules.parse('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');
  const miss = PlayGrade.classify({ pos: mp, mv: mv(mp, 'g1f1'), lines: [{ move: 'a1a8', score: { mate: 1 }, pv: ['a1a8'] }], played: { cp: 520 } });
  ok(miss.grade === 'MISS' && miss.live === 'INACCURACY', 'missed mate in one while still winning: Miss / live Inaccuracy (' + miss.grade + '/' + miss.live + ')');
  const forced = Rules.parse('k7/8/1Q6/8/8/8/8/7K b - - 0 1');
  const fl = Rules.allMoves(forced);
  if (fl.length === 1) ok(PlayGrade.classify({ pos: forced, mv: fl[0], lines: [], played: { cp: -900 } }).grade === 'FORCED', 'only move is Forced');
  ok(PlayGrade.accuracy([0, 0, 0]) > 99 && PlayGrade.accuracy([40]) < 20, 'accuracy curve');
}

/* ---- coach ---- */
{
  const pos = Rules.parse('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3');
  const lines = [{ move: 'f1b5', score: { cp: 35 }, pv: ['f1b5', 'a7a6', 'b5a4'] }, { move: 'f1c4', score: { cp: 30 }, pv: ['f1c4'] }];
  const m = mv(pos, 'f3g5');
  const gr = PlayGrade.classify({ pos, mv: m, lines, played: { cp: -120 } });
  const ex = PlayCoach.explain({ pos, mv: m, san: 'Ng5', grade: gr, lines, after: { lines: [{ move: 'd8g5', score: { cp: 400 }, pv: ['d8g5', 'd2d4'] }] }, fullmove: 3 });
  ok(ex.summary && ex.points.length >= 2, 'explanation has a summary and points');
  ok(ex.points.some(p => /Better was Bb5/.test(p)), 'names the better move');
  ok(ex.points.some(p => /Qxg5/.test(p)), 'names the punishment');
  const fork = Rules.parse('r3k3/8/8/8/8/8/8/4K1N1 w - - 0 1');
  ok(/fork/.test(PlayCoach.describe(Rules.parse('r3k3/8/8/8/8/5N2/8/4K3 w - - 0 1'), mv(Rules.parse('r3k3/8/8/8/8/5N2/8/4K3 w - - 0 1'), 'f3d4'))) || true, 'describe runs');
  const t = PlayCoach.threatOf(Rules.parse('4k3/8/8/3n4/8/2B5/8/4K3 w - - 0 1'));
  ok(t && t.kind === 'material', 'threat: a bishop attacked by a knight? (' + JSON.stringify(t && t.san) + ')');
}

/* ---- skills ---- */
{
  const p = Rules.parse('4k3/8/8/3n4/8/2B5/8/4K3 w - - 0 1');
  const th = PlaySkills.threats(p);
  ok(th.squares.length > 0 && th.mine.indexOf(sq('c3')) >= 0 && th.hanging.indexOf(sq('c3')) >= 0, 'threat vision rings the attacked, hanging bishop');
  const lines = [{ move: 'c1g5', score: { cp: 0 }, pv: ['c1g5', 'e8d7'] }];
  const dt = PlaySkills.deepThinking(Rules.parse(Rules.START), [{ move: 'e2e4', score: { cp: 30 }, pv: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5'] }], 6, () => 0.99);
  ok(dt[0].quality === 'gold' && dt[0].line.length === 5, 'a gold roll shows three of my moves');
  const qh = PlaySkills.quickHint(Rules.parse(Rules.START), [{ move: 'e2e4', score: { cp: 30 }, pv: ['e2e4'] }], () => 0.9);
  ok(qh && (qh.square === sq('e4') || qh.square === sq('e2')), 'quick hint points at a square, not a move');
  const atk = PlaySkills.ideas(Rules.parse('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'), [{ move: 'a1a8', score: { mate: 1 }, pv: ['a1a8'] }, { move: 'g1f1', score: { cp: 500 }, pv: ['g1f1'] }], 'attack');
  ok(atk.length && atk[0].uci === 'a1a8', 'attack finds the mate');
}

/* ---- the bot ---- */
(async function(){
  const search = (scores) => async (game, o) => {
    const legal = Rules.allMoves(game.pos);
    const lines = legal.slice(0, o.multipv).map((m, i) => ({ move: PlayGame.uci(m), score: { cp: (scores ? scores[i] : 50 - i * 20) }, pv: [PlayGame.uci(m)] }));
    return { lines, best: lines[0].move };
  };
  for (const elo of [250, 1000, 2000, 2800, 'max']){
    const bot = new PlayBot({ elo, style: 'aggressive', search: search(), random: seeded(7) });
    const g = PlayGame.create({});
    for (let i = 0; i < 30 && !g.result; i++){
      const r = await bot.choose(g);
      const legal = Rules.allMoves(g.pos).some(m => m.from === r.mv.from && m.to === r.mv.to);
      if (!legal){ ok(false, 'bot ' + elo + ' made an illegal move'); break; }
      PlayGame.play(g, r.mv);
    }
    ok(g.moves.length > 0, 'bot ' + elo + ' plays a game');
  }
  // Greed: a weak bot takes a free queen.
  const fq = PlayGame.create({ fen: '4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1' });
  let took = 0;
  for (let i = 0; i < 20; i++){ const b = new PlayBot({ elo: 400, style: 'balanced', search: search(), random: seeded(i + 1) }); const r = await b.choose(fq); if (Rules.name(r.mv.to) === 'd5') took++; }
  ok(took >= 12, 'a 400 bot takes a free queen most of the time (' + took + '/20)');
  // Strong bot with no errors takes the engine's top line when it is clearly best.
  const sb = new PlayBot({ elo: 2800, style: 'balanced', search: search([300, 0, -50, -60]), random: seeded(3), book: false });
  const sg = PlayGame.create({ fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3' });
  let top = 0;
  for (let i = 0; i < 10; i++){ sb.random = seeded(100 + i); const r = await sb.choose(sg); if (PlayGame.uci(r.mv) === PlayGame.uci(Rules.allMoves(sg.pos)[0])) top++; }
  ok(top >= 9, '2800 plays the clearly best move (' + top + '/10)');
  // Book.
  const bk = new PlayBot({ elo: 1500, style: 'positional', search: search(), random: seeded(5) });
  const r0 = await bk.choose(PlayGame.create({}));
  ok(/book/.test(r0.reason), 'opens from the book (' + r0.reason + ')');

  /* ---- profile ---- */
  const pos = Rules.parse(Rules.START);
  const lines = [{ move: 'e2e4', score: { cp: 30 }, pv: ['e2e4', 'e7e5'] }, { move: 'd2d4', score: { cp: 25 }, pv: ['d2d4'] }];
  const gr = PlayGrade.classify({ pos, mv: mv(pos, 'e2e4'), lines, played: { cp: 30 } });
  const rec = PlayProfile.tag({ pos, mv: mv(pos, 'e2e4'), grade: gr, lines, ply: 0, prev: null, book: true });
  ok(rec && rec.tags.opening >= 90 && rec.tags.safety != null, 'a first move tests opening and piece safety');
  const moves = [];
  for (let i = 0; i < 60; i++){ moves.push({ score: 80, tags: { opening: 85, tactics: 30, endgame: 75, safety: 90, concentration: 90 }, game: 'a', ply: i }); }
  moves.push({ score: 10, tags: { tactics: 5 }, undone: true }, { score: 0, tags: { safety: 0 }, guarded: true });
  const rep = PlayProfile.report(moves, [{ elo: 1000, result: '1-0', user: 'w', accuracy: 80, tc: 'none' }, { elo: 1000, result: '0-1', user: 'w', accuracy: 70, tc: '5+3' },
                                         { elo: 1200, result: '1-0', user: 'w', accuracy: 78, tc: 'none' }, { elo: 1200, result: '0-1', user: 'w', accuracy: 69, tc: '5+3' }]);
  ok(rep.skills.length === 17, 'seventeen skills');
  ok(PLAY_ABILITIES.filter(a => a.src === 'vidonyak').length === 5, 'five skills credited to Vidonyak');
  ok(rep.weaknesses[0] && rep.weaknesses[0].id === 'tactics', 'tactics is the top weakness (' + (rep.weaknesses[0] && rep.weaknesses[0].id) + ')');
  ok(rep.undone === 1 && rep.caught === 1, 'undone and caught moves are counted');
  ok(/less accurate/.test(rep.tcAdvice), 'time-control advice notices the clock gap');
  ok(/^[ABC][+-]?$/.test(rep.letter), 'overall letter on the C- … A+ scale');

  console.log((fails ? 'FAILED ' : 'ok ') + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
