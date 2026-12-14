/* ============================================================================
   TUTOR — Pöllö-ope, who watches the board and helps.
   ----------------------------------------------------------------------------
   The same tutor runs in lessons and in normal games. It never decides chess:
   Rules says what is legal, Diagnose says why something is not, Dialogue
   says it in Finnish. The tutor decides WHEN to speak and WHAT to show.

   Hint button states
     normal     blue, still
     available  green glow, gently pulsing (after inactivity, an illegal try,
                a check, or the first exercise of a lesson)
   Hint behaviour by situation
     A  nothing selected  → movable pieces glow; 2nd press demonstrates a move
     B  piece selected    → destinations bounce, the pattern is explained, and a
                            few RELEVANT red squares show why others are not
                            allowed; 2nd press demonstrates one legal move
     C  after an illegal  → the refused square is red, the reason is drawn
                            (blocker, attacker, path) and explained
   ========================================================================== */
"use strict";
const Tutor = {
  board: null, cfg: null, ui: null,
  speaking: null, speakUntil: 0, hideTimer: 0,
  lastActivity: Date.now(), nudges: 0, lastIllegal: 0,
  hintPresses: 0, hintSel: -2, idleTimer: 0,
  named: {},
  NAMES: { p: 'sotilas', n: 'ratsu', b: 'lähetti', r: 'torni', q: 'kuningatar', k: 'kuningas' },

  /* ---------- wiring ---------- */
  mount(scope){
    this.ui = {
      owl: scope.querySelector('[data-owl]'),
      bubble: scope.querySelector('[data-bubble]'),
      text: scope.querySelector('[data-bubble-text]'),
      hint: scope.querySelector('[data-hint]')
    };
    if (this.ui.bubble && !this.ui.bubble._bound){
      this.ui.bubble._bound = true;
      this.ui.bubble.addEventListener('click', () => this.replay());
    }
  },
  /** cfg: { mode:'game'|'lesson', verbosity, myColor:'w'|'b'|null (null = whoever is to move),
             restrict: () => square|-1, canHint: () => bool, quiet,
             quiz: () => bool      true while a quiz hides the legal squares: the tutor
                                   then explains refusals but never points at a legal move
             onMistake: ()         a refused move (the controller counts them)
             onIdle: (nudges)      an idle nudge is due; return true if the controller
                                   handled it (lessons show their own help) } */
  bind(board, cfg){
    this.board = board;
    this.cfg = Object.assign({ mode: 'game', verbosity: 1, myColor: 'w' }, cfg || {});
    this.named = {};
    this.nudges = 0; this.hintPresses = 0; this.hintSel = -2;
    this.activity();
    this.setHint(false);
    clearInterval(this.idleTimer);
    this.idleTimer = setInterval(() => this.idleTick(), 1000);
  },
  unbind(){
    clearInterval(this.idleTimer);
    this.board = null;
    Voice.stop();
  },
  activity(){ this.lastActivity = Date.now(); },

  /* ---------- speaking ---------- */
  /** Show a dialogue entry. Lower-priority chatter never cuts off a more
      important line that is still being read. opts: { sticky, force } */
  say(entry, opts){
    if (!entry || !this.ui || !this.ui.text) return false;
    opts = opts || {};
    const now = Date.now();
    if (!opts.force && this.speaking && now < this.speakUntil && (entry.priority || 2) < (this.speaking.priority || 2)) return false;
    this.speaking = entry;
    const voiced = entry.dur ? entry.dur * 1000 + 300 : 0;     /* a recorded line is not cut off */
    const read = Math.max(Math.min(9000, 1800 + entry.text.length * 65), voiced + 1500);
    this.speakUntil = now + Math.max(Math.min(read, 4000), voiced);
    const t = this.ui.text;
    t.textContent = entry.text;
    this.fit();
    const b = this.ui.bubble;
    b.classList.remove('is-hidden', 'is-pop'); void b.offsetWidth; b.classList.add('is-pop');
    this.express(entry.expression);
    Voice.speak(entry);
    clearTimeout(this.hideTimer);
    if (!opts.sticky) this.hideTimer = setTimeout(() => this.quietBubble(), read + 2500);
    return true;
  },
  sayT(trigger, ctx, opts){ return this.say(Dialogue.pick(trigger, ctx), opts); },
  sayId(id, ctx, opts){ return this.say(Dialogue.line(id, ctx), opts); },
  /** Shrink the font until the line fits the bubble (its height is fixed on
      the play and lesson screens, so nothing around it moves). */
  fit(){
    const b = this.ui && this.ui.bubble;
    if (!b) return;
    const t = this.ui.text;
    b.style.fontSize = '';
    const cs = getComputedStyle(b);
    const room = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (!t || room <= 0 || cs.overflow !== 'hidden') return;      /* only the fixed-height bubbles */
    let size = parseFloat(cs.fontSize) || 18;
    while (t.offsetHeight > room + 1 && size > 12){ size -= 1; b.style.fontSize = size + 'px'; }
  },
  replay(){ if (this.speaking) Voice.speak(this.speaking); this.activity(); },
  quietBubble(){ if (this.ui && this.ui.bubble) this.ui.bubble.classList.add('is-dim'); setTimeout(() => this.ui && this.ui.bubble && this.ui.bubble.classList.remove('is-dim'), 10); },
  express(x){
    const owl = this.ui && this.ui.owl;
    if (!owl) return;
    const src = 'assets/sprites/owl-' + (Dialogue.EXPRESSIONS.indexOf(x) >= 0 ? x : 'neutral') + '.png';
    if (!owl.src.endsWith(src)) owl.src = src;
    owl.classList.remove('is-bob'); void owl.offsetWidth; owl.classList.add('is-bob');
  },
  setHint(on){
    if (!this.ui || !this.ui.hint) return;
    this.ui.hint.classList.toggle('is-available', !!on);
    this.ui.hint.setAttribute('aria-label', on ? 'Vinkki saatavilla' : 'Vinkki');
  },

  /* ---------- helpers ---------- */
  pos(){ return this.board && this.board.pos; },
  myTurn(){
    const pos = this.pos();
    if (!pos || !this.board.interactive || this.board.busy) return false;
    return !this.cfg.myColor || pos.turn === this.cfg.myColor;
  },
  reasonKey(e){
    if (e.kind === 'blocked') return e.blockerOwn ? 'blocked_own' : 'blocked_opp';
    if (e.kind === 'wrong_pattern') return e.sub;
    return e.kind;
  },
  chance(p){ return Math.random() < p; },
  quiz(){ return !!(this.cfg && this.cfg.quiz && this.cfg.quiz()); },
  movable(){
    const pos = this.pos();
    let list = Diagnose.movable(pos);
    const only = this.cfg.restrict && this.cfg.restrict();
    if (only != null && only >= 0) list = list.filter(s => s === only);
    return list;
  },
  /* ---------- events from the board / controllers ---------- */
  /** Finger down on a square (before selection logic). */
  pressed(sq){
    this.activity();
    const pos = this.pos();
    if (!pos) return;
    const p = pos.board[sq];
    if (!p) return;
    const mineToMove = Rules.isW(p) === (pos.turn === 'w');
    if (!mineToMove && this.board.sel < 0){
      if (this.cfg.myColor && pos.turn !== this.cfg.myColor) return this.sayT('not_your_turn');
      this.sayT('opponent_touched', { piece: p.toLowerCase() });
    }
  },
  /** An own piece was selected (or -1: deselected). */
  selected(sq){
    this.activity();
    this.board.clearMarks(['check']);
    if (sq < 0) return;
    const pos = this.pos();
    const t = pos.board[sq].toLowerCase();
    const stuck = Diagnose.whyStuck(pos, sq);
    if (stuck){
      this.showReason(stuck, sq);
      this.sayT('stuck', { piece: t, reason: this.reasonKey(stuck) }, { force: true });
      this.setHint(true);
      return;
    }
    const seen = this.named[t] || 0;
    this.named[t] = seen + 1;
    const v = this.cfg.verbosity;
    if (this.cfg.mode === 'lesson'){
      if (!seen) this.sayT('piece_touched', { piece: t });
    } else if ((!seen && v > 0.45) || this.chance(0.25 * v)){
      this.sayT(seen && this.chance(0.5) ? 'piece_moves' : 'piece_touched', { piece: t });
    }
  },
  /** The child's move was committed. info: { mv, before, after, captured, piece } */
  moved(info){
    this.activity();
    this.nudges = 0;
    this.setHint(false);
    this.board.clearMarks();
    const { before, after, mv } = info;
    const t = before.board[mv.from].toLowerCase();
    const white = Rules.isW(before.board[mv.from]);
    const st = Diagnose.status(after);
    if (st.mate || st.stalemate) return;                     /* the controller celebrates */
    if (st.check) return this.sayT('check_given', {}, { force: true });
    if (t === 'p' && ((mv.to >> 3) === 0 || (mv.to >> 3) === 7)) return this.sayT('promotion', {}, { force: true });
    if (t === 'k' && Math.abs((mv.to % 8) - (mv.from % 8)) === 2) return this.sayT('castle');
    if (info.captured) return this.sayT('capture', { piece: info.captured.toLowerCase() });
    if (this.cfg.mode !== 'game') return;
    const v = this.cfg.verbosity;
    if (t === 'p' && Math.abs((mv.to >> 3) - (mv.from >> 3)) === 2 && !this.named.pawn2){
      this.named.pawn2 = 1; return this.sayT('move_explain', { reason: 'pawn2' });
    }
    if ((t === 'n' || t === 'b') && (mv.from >> 3) === (white ? 7 : 0) && this.chance(0.5 * v)) return this.sayT('move_explain', { reason: 'develop' });
    if ([27, 28, 35, 36].indexOf(mv.to) >= 0 && this.chance(0.4 * v)) return this.sayT('move_explain', { reason: 'center' });
    if (this.chance(0.3 * v)) return this.sayT('move_good');
    return false;
  },
  /** A move Rules refused. Explain it, show it, never scold. */
  illegal(from, to){
    this.activity();
    this.lastIllegal = Date.now();
    const pos = this.pos();
    const e = Diagnose.explain(pos, from, to);
    if (e.kind === 'legal' || e.kind === 'no_piece' || e.kind === 'not_yours' || e.kind === 'same_square') return;
    this.board.select(from);                                  /* keep the piece in hand, dots visible */
    this.showReason(e, from);
    this.board.shake(from);
    this.sayT('illegal', { reason: this.reasonKey(e), piece: e.piece }, { force: true });
    if (!this.quiz()) this.setHint(true);
    this.hintSel = from; this.hintPresses = 0;
    if (this.cfg.onMistake) this.cfg.onMistake();
  },
  /** Draw the reason for a refusal on the board. */
  showReason(e, from){
    const b = this.board;
    const bad = [], blockers = [], attackers = [], arrows = [];
    if (e.to != null) bad.push(e.to);
    if (e.blocker != null){ blockers.push(e.blocker); if (e.to != null && e.to !== e.blocker) arrows.push({ from, to: e.to, color: 'red', dashed: true }); }
    if (e.attackers && e.attackers.length){
      attackers.push(...e.attackers);
      const target = e.kind === 'king_attacked_square' || e.kind === 'castle_through_attack' ? (e.square != null ? e.square : e.to) : e.king;
      if (target != null) e.attackers.slice(0, 2).forEach(a => arrows.push({ from: a, to: target, color: 'red' }));
      if (e.king != null) blockers.push(e.king);
    }
    if (e.kind === 'wrong_pattern' && e.piece === 'n' && !this.quiz()){
      const legal = Rules.moves(this.pos(), from);
      if (legal.length){ const to = legal[0]; arrows.push({ from, to, color: 'green', via: [this.lCorner(from, to)] }); }
    }
    b.flash('bad', bad, 3200);
    b.flash('blocker', blockers, 3200);
    b.flash('attacker', attackers, 3200);
    b.arrows(arrows);
    clearTimeout(this._arrowT);
    this._arrowT = setTimeout(() => this.board && this.board.arrows([]), 3400);
  },
  lCorner(from, to){
    const df = (to % 8) - (from % 8), dr = (to >> 3) - (from >> 3);
    return Math.abs(dr) === 2 ? from + dr * 8 : from + df;
  },

  /* ---------- the hint button ---------- */
  hint(){
    this.activity();
    const b = this.board, pos = this.pos();
    if (!b || !pos) return;
    if (this.cfg.canHint && !this.cfg.canHint()) return;
    if (!this.myTurn()) return this.sayT('not_your_turn');
    this.setHint(false);
    if (this.hintSel !== b.sel){ this.hintSel = b.sel; this.hintPresses = 0; }
    this.hintPresses++;
    const inCheck = Rules.inCheck(pos, pos.turn === 'w');

    /* STATE A: nothing selected */
    if (b.sel < 0){
      const list = this.movable();
      b.flash('movable', list, 5000);
      if (this.hintPresses >= 2 && list.length){
        const from = this.cfg.restrict && this.cfg.restrict() >= 0 ? this.cfg.restrict() : list[Math.floor(Math.random() * list.length)];
        const mv = this.suggest(from);
        if (mv){ this.sayT('hint_demo', {}, { force: true }); b.ghost(mv); return; }
      }
      this.sayT('hint_select', { reason: inCheck ? 'check' : null }, { force: true });
      return;
    }

    /* STATE B: a piece is selected */
    const from = b.sel, t = pos.board[from].toLowerCase();
    const stuck = Diagnose.whyStuck(pos, from);
    if (stuck){
      this.showReason(stuck, from);
      this.sayT('stuck', { piece: t, reason: this.reasonKey(stuck) }, { force: true });
      b.flash('movable', this.movable(), 4000);
      return;
    }
    if (this.hintPresses >= 2){
      const mv = this.suggest(from);
      if (mv){ this.sayT('hint_demo', {}, { force: true }); b.ghost(mv).then(() => b.wiggleDests()); return; }
    }
    b.wiggleDests();
    const capture = Rules.moves(pos, from).some(s => pos.board[s]);
    this.sayT('piece_moves', { piece: t, reason: t === 'p' && capture ? 'capture' : null }, { force: true });
    if (t === 'n'){
      const legal = Rules.moves(pos, from).slice(0, 2);
      b.arrows(legal.map(to => ({ from, to, color: 'green', via: [this.lCorner(from, to)] })));
      setTimeout(() => this.board && this.board.arrows([]), 3500);
    }
    /* STATE C: show why some squares are NOT possible — a few relevant ones only */
    const ex = Diagnose.examples(pos, from, 3);
    if (ex.length){
      clearTimeout(this._exT);
      this._exT = setTimeout(() => {
        if (!this.board || this.board.sel !== from) return;
        const first = ex[0];
        this.board.flash('bad', ex.map(x => x.sq), 4500);
        this.board.flash('blocker', ex.filter(x => x.blocker != null).map(x => x.blocker), 4500);
        const att = [].concat(...ex.filter(x => x.attackers).map(x => x.attackers));
        this.board.flash('attacker', att, 4500);
        if (first.attackers && first.attackers.length){
          const target = first.kind === 'king_attacked_square' ? first.sq : first.king;
          this.board.arrows(first.attackers.slice(0, 2).map(a => ({ from: a, to: target, color: 'red' })));
          setTimeout(() => this.board && this.board.arrows([]), 4000);
        }
        this.sayT('illegal', { reason: this.reasonKey(first), piece: t }, { force: true });
      }, 3600);
    }
  },
  /** One good legal move to demonstrate: a star in a lesson, else a capture, else any. */
  suggest(from){
    const pos = this.pos();
    const legal = Rules.moves(pos, from);
    if (!legal.length) return null;
    const stars = this.board.stars;
    let to = legal.find(s => stars.has(s));
    if (to == null && this.cfg.towards){ to = this.cfg.towards(from, legal); }
    if (to == null) to = legal.find(s => pos.board[s]);
    if (to == null) to = legal[Math.floor(Math.random() * legal.length)];
    return { from, to };
  },

  /* ---------- inactivity ---------- */
  idleTick(){
    if (!this.board || this.cfg.quiet || document.hidden) return;
    if (!this.myTurn()) { this.activity(); return; }
    const v = this.cfg.verbosity;
    const wait = (13000 + (1 - v) * 9000) * (1 + this.nudges * 0.8);
    if (Date.now() - this.lastActivity < wait || this.nudges >= 3) return;
    if (Date.now() < this.speakUntil) return;
    this.nudges++;
    this.lastActivity = Date.now();
    if (this.cfg.onIdle && this.cfg.onIdle(this.nudges)) return;   /* the lesson gives its own help */
    this.setHint(true);
    const pos = this.pos();
    const sel = this.board.sel;
    if (Date.now() - this.lastIllegal < 30000) return this.sayT('idle_after_illegal');
    if (Rules.inCheck(pos, pos.turn === 'w')) return this.sayT('check_received');
    if (sel >= 0) return this.sayT('idle_selected', { piece: pos.board[sel].toLowerCase() });
    this.sayT('idle_none');
  }
};
