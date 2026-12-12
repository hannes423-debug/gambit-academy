/* ============================================================================
   DIAGNOSE — why is a move not allowed?
   ----------------------------------------------------------------------------
   A diagnostic layer that sits NEXT TO the Rules layer, never inside it.
   Legality is always decided by Rules.moves(); this file only explains a
   refusal in terms a child can understand. If the two ever disagreed, Rules
   wins: explain() first asks Rules, and only diagnoses what Rules rejected.

   Kinds returned by explain(pos, from, to):
     legal                 Rules allows it
     no_piece / not_yours / same_square
     own_piece             your own piece stands on the target square
     wrong_pattern         the piece never moves like that (sub: see below)
     blocked               the path is blocked (blocker, blockerOwn)
     pawn_blocked          a pawn cannot move forward into / through a piece
     pawn_capture_empty    a pawn moves diagonally only to capture
     king_attacked_square  the king would step onto an attacked square
     pinned                moving this piece would expose your king
     in_check              your king is in check and this move does not help
     castle_no_rights / castle_blocked / castle_in_check / castle_through_attack

   wrong_pattern sub-kinds: pawn_backwards, pawn_sideways, pawn_double_not_start,
   pawn_too_far, king_too_far, knight_shape, bishop_diagonal, rook_straight,
   queen_lines.

   Pure: no DOM. Loaded in Node by tools/kids.test.js.
   ========================================================================== */
"use strict";
const Diagnose = (function(){
  const f = i => i % 8, r = i => i >> 3;
  const isW = p => !!p && p === p.toUpperCase();
  const type = p => p ? p.toLowerCase() : '';
  const onBoard = (ff, rr) => ff >= 0 && ff < 8 && rr >= 0 && rr < 8;
  const sq = (ff, rr) => rr * 8 + ff;

  /** Does the piece's movement pattern (on an empty board) reach `to`? */
  function pattern(t, white, from, to){
    const df = f(to) - f(from), dr = r(to) - r(from);
    const adf = Math.abs(df), adr = Math.abs(dr);
    if (!adf && !adr) return false;
    switch (t){
      case 'n': return (adf === 1 && adr === 2) || (adf === 2 && adr === 1);
      case 'b': return adf === adr;
      case 'r': return adf === 0 || adr === 0;
      case 'q': return adf === adr || adf === 0 || adr === 0;
      case 'k': return Math.max(adf, adr) === 1;
      case 'p': {
        const up = white ? -1 : 1, start = white ? 6 : 1;
        if (df === 0 && dr === up) return true;
        if (df === 0 && dr === 2 * up && r(from) === start) return true;
        return adf === 1 && dr === up;
      }
    }
    return false;
  }

  /** Squares strictly between two squares on a line (rook/bishop/queen). */
  function between(from, to){
    const df = Math.sign(f(to) - f(from)), dr = Math.sign(r(to) - r(from));
    const out = [];
    let ff = f(from) + df, rr = r(from) + dr;
    while (sq(ff, rr) !== to){ out.push(sq(ff, rr)); ff += df; rr += dr; }
    return out;
  }

  /** Does the piece on `i` attack `target` in `pos`? (Pawns attack diagonally only.) */
  function attacks(pos, i, target){
    const p = pos.board[i];
    if (!p || i === target) return false;
    const t = type(p), white = isW(p);
    const df = f(target) - f(i), dr = r(target) - r(i);
    if (t === 'p') return Math.abs(df) === 1 && dr === (white ? -1 : 1);
    if (t === 'n' || t === 'k') return pattern(t, white, i, target);
    if (!pattern(t, white, i, target)) return false;
    return between(i, target).every(s => !pos.board[s]);
  }

  /** Squares of `byWhite`'s pieces that attack `target`. */
  function attackersOf(pos, target, byWhite){
    const out = [];
    for (let i = 0; i < 64; i++){
      const p = pos.board[i];
      if (p && isW(p) === byWhite && attacks(pos, i, target)) out.push(i);
    }
    return out;
  }

  function kingSq(pos, white){
    const k = white ? 'K' : 'k';
    return pos.board.indexOf(k);
  }

  /** Squares holding the side-to-move's pieces that have at least one legal move. */
  function movable(pos){
    const out = [];
    for (let i = 0; i < 64; i++){
      const p = pos.board[i];
      if (p && isW(p) === (pos.turn === 'w') && Rules.moves(pos, i).length) out.push(i);
    }
    return out;
  }

  function wrongSub(t, white, from, to){
    const df = f(to) - f(from), dr = r(to) - r(from);
    if (t === 'p'){
      const up = white ? -1 : 1;
      if (dr === 0) return 'pawn_sideways';
      if (Math.sign(dr) !== up) return 'pawn_backwards';
      if (df === 0 && dr === 2 * up) return 'pawn_double_not_start';
      return 'pawn_too_far';
    }
    return { n:'knight_shape', b:'bishop_diagonal', r:'rook_straight', q:'queen_lines', k:'king_too_far' }[t];
  }

  function castle(pos, from, to, white){
    const home = white ? 60 : 4;
    if (from !== home || r(to) !== r(from) || Math.abs(f(to) - f(from)) !== 2) return null;
    const king = to > from;
    const right = white ? (king ? 'K' : 'Q') : (king ? 'k' : 'q');
    if (!(pos.castle || '').includes(right)) return { kind:'castle_no_rights', side: king ? 'king' : 'queen' };
    const path = king ? [home + 1, home + 2] : [home - 1, home - 2, home - 3];
    const blocker = path.find(s => pos.board[s]);
    if (blocker !== undefined) return { kind:'castle_blocked', blocker, blockerOwn: isW(pos.board[blocker]) === white };
    const checkers = attackersOf(pos, home, !white);
    if (checkers.length) return { kind:'castle_in_check', attackers: checkers, king: home };
    const cross = king ? home + 1 : home - 1;
    const crossAtt = attackersOf(pos, cross, !white);
    if (crossAtt.length) return { kind:'castle_through_attack', square: cross, attackers: crossAtt };
    const destAtt = attackersOf(Rules.apply(pos, { from, to }), to, !white);
    if (destAtt.length) return { kind:'king_attacked_square', attackers: destAtt, square: to };
    return { kind:'unknown' };
  }

  /** Explain why `from → to` is (not) allowed. Always consults Rules first. */
  function explain(pos, from, to){
    const p = pos.board[from];
    if (!p) return { kind:'no_piece' };
    const white = isW(p), t = type(p);
    const base = { piece: t, from, to };
    const out = o => Object.assign(base, o);
    if (white !== (pos.turn === 'w')) return out({ kind:'not_yours' });
    if (from === to) return out({ kind:'same_square' });
    if (Rules.moves(pos, from).indexOf(to) >= 0) return out({ kind:'legal' });

    if (t === 'k'){
      const c = castle(pos, from, to, white);
      if (c) return out(c);
    }
    const target = pos.board[to];
    if (target && isW(target) === white) return out({ kind:'own_piece', blocker: to, blockerOwn: true });

    if (!pattern(t, white, from, to)) return out({ kind:'wrong_pattern', sub: wrongSub(t, white, from, to) });

    if (t === 'p'){
      const df = f(to) - f(from);
      if (df === 0){
        const path = between(from, to).concat([to]);
        const blocker = path.find(s => pos.board[s]);
        if (blocker !== undefined) return out({ kind:'pawn_blocked', blocker, blockerOwn: isW(pos.board[blocker]) === white });
      } else if (!target && to !== pos.ep){
        return out({ kind:'pawn_capture_empty' });
      }
    }
    if (t === 'b' || t === 'r' || t === 'q'){
      const blocker = between(from, to).find(s => pos.board[s]);
      if (blocker !== undefined) return out({ kind:'blocked', blocker, blockerOwn: isW(pos.board[blocker]) === white });
    }

    /* The move fits the piece and its path is clear, yet Rules refused it:
       the only reason left in chess is the safety of the mover's own king. */
    const after = Rules.apply(pos, { from, to });
    const k = kingSq(after, white);
    if (k < 0) return out({ kind:'unknown' });
    const attackers = attackersOf(after, k, !white);
    if (t === 'k') return out({ kind:'king_attacked_square', attackers, square: to });
    const kBefore = kingSq(pos, white);
    if (kBefore >= 0 && attackersOf(pos, kBefore, !white).length){
      return out({ kind:'in_check', attackers, king: k, checkers: attackersOf(pos, kBefore, !white) });
    }
    return out({ kind:'pinned', attackers, king: k });
  }

  const RANK = { king_attacked_square: 0, pinned: 0, in_check: 1, castle_through_attack: 1,
                 blocked: 2, pawn_blocked: 2, pawn_capture_empty: 3, pawn_double_not_start: 4, own_piece: 5 };

  /** A few RELEVANT illegal examples for the piece on `from` — never the whole
      board. Each: { sq, kind, ... } with the same fields as explain(). */
  function examples(pos, from, max){
    max = max || 3;
    const p = pos.board[from];
    if (!p || isW(p) !== (pos.turn === 'w')) return [];
    const t = type(p), white = isW(p);
    const legal = Rules.moves(pos, from);
    const found = [];
    const seen = {};
    const add = (s, e) => { if (seen[s] || legal.indexOf(s) >= 0) return; seen[s] = 1; found.push(Object.assign({ sq: s }, e)); };

    /* Squares the piece's pattern reaches, judged one by one. */
    for (let s = 0; s < 64; s++){
      if (s === from || !pattern(t, white, from, s) || legal.indexOf(s) >= 0) continue;
      const e = explain(pos, from, s);
      if (e.kind === 'king_attacked_square' || e.kind === 'pinned' || e.kind === 'in_check') add(s, e);
      else if (e.kind === 'pawn_blocked' && t === 'p') add(s, e);
      else if (e.kind === 'pawn_capture_empty' && t === 'p') add(s, e);
      else if (e.kind === 'own_piece' && (t === 'n' || t === 'k')) add(s, e);
    }
    /* Sliders: the first square just beyond each blocker shows "blocked". */
    if (t === 'b' || t === 'r' || t === 'q'){
      const dirs = [];
      if (t !== 'r') dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
      if (t !== 'b') dirs.push([1,0],[-1,0],[0,1],[0,-1]);
      for (const [df, dr] of dirs){
        let ff = f(from) + df, rr = r(from) + dr;
        while (onBoard(ff, rr) && !pos.board[sq(ff, rr)]){ ff += df; rr += dr; }
        if (!onBoard(ff, rr)) continue;
        const blocker = sq(ff, rr);
        const nf = ff + df, nr = rr + dr;
        if (!onBoard(nf, nr)) continue;
        const beyond = sq(nf, nr);
        const e = explain(pos, from, beyond);
        if (e.kind === 'blocked') add(beyond, e);
        void blocker;
      }
    }
    /* A pawn that has already moved: show it cannot jump two any more. */
    if (t === 'p'){
      const up = white ? -1 : 1, start = white ? 6 : 1;
      const two = sq(f(from), r(from) + 2 * up);
      if (r(from) !== start && onBoard(f(from), r(from) + 2 * up) && !pos.board[two] && !pos.board[sq(f(from), r(from) + up)]){
        add(two, { kind:'wrong_pattern', sub:'pawn_double_not_start', piece:'p', from, to: two });
      }
    }
    const rank = e => (RANK[e.sub] !== undefined ? RANK[e.sub] : (RANK[e.kind] !== undefined ? RANK[e.kind] : 9)) - (e.blockerOwn ? 0.5 : 0);
    found.sort((a, b) => rank(a) - rank(b) || dist(from, a.sq) - dist(from, b.sq));
    return found.slice(0, max);
  }
  const dist = (a, b) => Math.max(Math.abs(f(a) - f(b)), Math.abs(r(a) - r(b)));

  /** Why can the selected piece not move at all? null if it can. */
  function whyStuck(pos, from){
    const p = pos.board[from];
    if (!p || isW(p) !== (pos.turn === 'w')) return null;
    if (Rules.moves(pos, from).length) return null;
    const t = type(p), white = isW(p);
    const kinds = {};
    let first = null;
    /* nearest squares first, so the example shown is the one right next to the piece */
    const targets = [];
    for (let s = 0; s < 64; s++) if (s !== from && pattern(t, white, from, s)) targets.push(s);
    targets.sort((a, b) => dist(from, a) - dist(from, b));
    for (const s of targets){
      const e = explain(pos, from, s);
      kinds[e.kind] = kinds[e.kind] || e;
      first = first || e;
    }
    const pick = kinds.in_check || kinds.pinned || kinds.king_attacked_square || kinds.pawn_blocked ||
                 kinds.blocked || kinds.own_piece || kinds.pawn_capture_empty || first;
    return pick ? Object.assign({}, pick, { stuck: true }) : { kind:'blocked', stuck: true, piece: t, from };
  }

  /** Is the side to move in check / mated / stalemated? */
  function status(pos){
    const white = pos.turn === 'w';
    const check = Rules.inCheck(pos, white);
    const any = Rules.allMoves(pos).length > 0;
    return { check, mate: check && !any, stalemate: !check && !any };
  }

  return { explain, examples, whyStuck, attackersOf, movable, status, pattern, between, kingSq };
})();
if (typeof module !== 'undefined') module.exports = Diagnose;
