/* ============================================================================
   APP — screens, progress, the game, the lesson runner, rewards.
   ========================================================================== */
"use strict";
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const SPR = n => 'assets/sprites/' + n + '.png';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------------------------
   PROGRESS — stars, lessons, stickers. No ratings, no statistics.
   ------------------------------------------------------------------------- */
const Store = {
  KEY: 'gambit-kids-v1',
  d: null,
  load(){
    try { this.d = JSON.parse(localStorage.getItem(this.KEY)) || null; } catch(e){ this.d = null; }
    this.d = Object.assign({ stars: 0, lessons: {}, stickers: [], newStickers: [], games: 0, wins: 0, sound: true, visits: 0 }, this.d || {});
    const ren = id => STICKER_RENAMES[id] || id;
    this.d.stickers = Array.from(new Set(this.d.stickers.map(ren)));
    this.d.newStickers = Array.from(new Set(this.d.newStickers.map(ren)));
    this.d.visits++;
    this.save();
  },
  save(){ try { localStorage.setItem(this.KEY, JSON.stringify(this.d)); } catch(e){} },
  get lessonsDone(){ return Object.keys(this.d.lessons).filter(k => this.d.lessons[k].done).length; },
  /** How chatty the tutor is in games: it steps back as the child grows. */
  verbosity(){ return Math.max(0.3, Math.min(1, 1 - 0.1 * this.d.games - 0.05 * this.lessonsDone)); },
  addStars(n){ this.d.stars += n; this.save(); App.refreshStars(); },
  giveSticker(id){
    if (this.d.stickers.indexOf(id) >= 0) return false;
    this.d.stickers.push(id); this.d.newStickers.push(id); this.save(); return true;
  },
  completeLesson(id, stars){
    const first = !(this.d.lessons[id] && this.d.lessons[id].done);
    const prev = (this.d.lessons[id] && this.d.lessons[id].stars) || 0;
    this.d.lessons[id] = { done: true, stars: Math.max(prev, stars) };
    this.save();
    return first;
  }
};

/* ---------------------------------------------------------------------------
   APP SHELL
   ------------------------------------------------------------------------- */
const App = {
  current: 'home',
  stack: [],
  show(id, opts){
    if (this.current === id) return this.enter(id);
    if (!(opts && opts.noPush)) this.stack.push(this.current);
    this.leave(this.current);
    $$('.scr').forEach(s => s.classList.toggle('is-active', s.id === id));
    this.current = id;
    this.enter(id);
  },
  back(){
    const to = this.stack.pop() || 'home';
    this.show(to === this.current ? 'home' : to, { noPush: true });
  },
  leave(id){
    if (id === 'game' || id === 'lesson') Tutor.unbind();
    if (id === 'lesson'){ Lesson.stop(); Picture.hide(); }
    Voice.stop();
  },
  enter(id){
    const scr = $('#' + id);
    Tutor.mount(scr);
    if (id === 'home') Home.enter();
    if (id === 'map'){ MapView.render(); Tutor.sayT('map', {}, { force: true }); }
    if (id === 'setup') Tutor.sayT('setup', {}, { force: true });
    if (id === 'stickers'){
      Album.render();
      const empty = !Store.d.stickers.length;
      Tutor.sayT('album', { reason: empty ? 'empty' : null }, { force: true });
    }
    requestAnimationFrame(fitBoards);
  },
  refreshStars(){ $$('[data-stars]').forEach(e => e.textContent = Store.d.stars); },
  refreshSound(){
    $$('[data-act="sound"]').forEach(b => b.classList.toggle('is-off', !Store.d.sound));
    Voice.enabled = Store.d.sound;
  }
};

/* Keep every board square and as large as the space allows. */
function fitBoards(){
  $$('.scr.is-active .stage__board').forEach(area => {
    const kb = area.querySelector('.kb');
    if (!kb) return;
    const w = area.clientWidth, h = area.clientHeight;
    if (!w || !h) return;
    const size = Math.floor(Math.min(w, h - 14));
    kb.style.width = kb.style.height = Math.max(200, size) + 'px';
    kb.style.setProperty('--sq', (size * 0.94 / 8) + 'px');
  });
}

/* ---------------------------------------------------------------------------
   HOME
   ------------------------------------------------------------------------- */
const Home = {
  greeted: false,
  enter(){
    Tutor.unbind();
    const owl = $('#home [data-owl]');
    if (!this.greeted){
      this.greeted = true;
      Tutor.say(Store.d.visits > 1 ? Dialogue.line('welcome_2') : Dialogue.line('welcome_1'), { sticky: true, force: true });
    } else Tutor.sayT('home', {}, { sticky: true, force: true });
  }
};

/* ---------------------------------------------------------------------------
   LESSON MAP
   ------------------------------------------------------------------------- */
const MapView = {
  render(){
    const el = $('#mapList');
    const nextId = (LESSONS.find(l => !(Store.d.lessons[l.id] && Store.d.lessons[l.id].done)) || {}).id;
    el.innerHTML = LESSONS.map((l, n) => {
      const st = Store.d.lessons[l.id] || {};
      const stars = [0, 1, 2].map(k => '<img src="' + SPR('star') + '" alt="" class="' + (k < (st.stars || 0) ? '' : 'is-empty') + '">').join('');
      return '<button class="node' + (st.done ? ' is-done' : '') + (l.id === nextId ? ' is-next' : '') + '" data-lesson="' + l.id + '" style="--c:' + l.color + '">' +
        '<span class="node__pic"><img src="' + SPR(l.icon) + '" alt=""></span>' +
        '<span class="node__body"><span class="node__num">Oppitunti ' + (n + 1) + '</span><br><span class="node__title">' + l.title + '</span>' +
        '<span class="node__stars">' + stars + '</span></span></button>';
    }).join('') +
    (LESSONS.every(l => Store.d.lessons[l.id] && Store.d.lessons[l.id].done)
      ? '<button class="node node--grad" data-act="parents" data-target="../#academy"><span class="node__pic"><img src="' + SPR('ic-trophy') + '" alt=""></span>' +
        '<span class="node__body"><span class="node__num">Kaikki nappulat osattu!</span><br><span class="node__title">Isompaan akatemiaan</span>' +
        '<br><span class="node__soon">Yhdessä aikuisen kanssa</span></span></button>' : '') +
    '<div class="map__head">Tulossa pian</div>' +
    LESSONS_SOON.map(l => '<div class="node is-soon" data-act="soon"><span class="node__pic"><img src="' + SPR(l.icon) + '" alt=""></span>' +
      '<span class="node__body"><span class="node__title">' + l.title + '</span><br><span class="node__soon">Pian!</span></span></div>').join('');
  }
};

/* ---------------------------------------------------------------------------
   STICKER BOOK
   ------------------------------------------------------------------------- */
const Album = {
  render(){
    const fresh = Store.d.newStickers.slice();
    $('#album').innerHTML = STICKERS.map(s => {
      const have = Store.d.stickers.indexOf(s.id) >= 0;
      return '<div class="sticker' + (have ? '' : ' is-locked') + (fresh.indexOf(s.id) >= 0 ? ' is-new' : '') + '">' +
        '<img src="' + SPR(s.id) + '" alt=""><div class="sticker__t">' + (have ? s.title : '?') + '</div></div>';
    }).join('');
    Store.d.newStickers = []; Store.save();
  }
};

/* ---------------------------------------------------------------------------
   CELEBRATION
   ------------------------------------------------------------------------- */
const Party = {
  open(o){
    return new Promise(resolve => {
      $('#partyPic').src = SPR(o.pic || 'chest');
      $('#partyTitle').textContent = o.title || 'Hienoa!';
      $('#partyText').textContent = o.text || '';
      $('#partyStars').innerHTML = o.stars ? Array.from({ length: o.stars }, () => '<img src="' + SPR('star') + '" alt="">').join('') : '';
      const btns = $('#partyBtns');
      btns.innerHTML = '';
      (o.buttons || [{ label: 'Jatka', cls: 'btn--green', value: 'ok' }]).forEach(b => {
        const el = document.createElement('button');
        el.className = 'btn ' + (b.cls || '');
        el.textContent = b.label;
        el.addEventListener('click', () => { $('#party').classList.remove('is-open'); resolve(b.value); });
        btns.appendChild(el);
      });
      $('#party').classList.add('is-open');
      if (o.rain !== false) this.rain();
    });
  },
  rain(){
    const r = $('#rain');
    const pics = ['star', 'star', 'star', 'coin', 'glow-star'];
    for (let k = 0; k < 26; k++){
      const img = document.createElement('img');
      img.src = SPR(pics[k % pics.length]);
      img.style.left = (Math.random() * 100) + 'vw';
      img.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
      img.style.animationDelay = (Math.random() * .8) + 's';
      img.style.width = (24 + Math.random() * 26) + 'px';
      r.appendChild(img);
      setTimeout(() => img.remove(), 4600);
    }
  }
};

/* ---------------------------------------------------------------------------
   PARENT GATE — the only ways out to the adult app go through here.
   Hold for 2.5 s: easy for a grown-up, unlikely by accident.
   ------------------------------------------------------------------------- */
const Gate = {
  target: '../', t0: 0, raf: 0, HOLD: 2500,
  open(target){
    this.target = target || '../';
    this.reset();
    $('#gate').classList.add('is-open');
  },
  close(){ this.reset(); $('#gate').classList.remove('is-open'); },
  reset(){ cancelAnimationFrame(this.raf); this.t0 = 0; $('#gateRing').style.strokeDashoffset = 276.5; },
  start(){
    this.t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - this.t0) / this.HOLD);
      $('#gateRing').style.strokeDashoffset = 276.5 * (1 - k);
      if (k >= 1){ Voice.stop(); location.href = this.target; return; }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  },
  bind(){
    const h = $('#gateHold');
    h.addEventListener('pointerdown', e => { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch(err){} this.start(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => h.addEventListener(ev, () => this.reset()));
    h.addEventListener('contextmenu', e => e.preventDefault());
  }
};

/* ---------------------------------------------------------------------------
   BOT — gentle opponents. Pure functions over Rules.
   ------------------------------------------------------------------------- */
const Bot = {
  VAL: { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 },
  value(p){ return p ? this.VAL[p.toLowerCase()] : 0; },
  pick(pos, level){
    const moves = Rules.allMoves(pos);
    if (!moves.length) return null;
    const mates = moves.filter(m => Diagnose.status(Rules.apply(pos, m)).mate);
    if (mates.length && (level !== 'easy' || Math.random() < 0.5)) return mates[0];
    if (level === 'easy'){
      const caps = moves.filter(m => pos.board[m.to]);
      if (caps.length && Math.random() < 0.55){
        caps.sort((a, b) => this.value(pos.board[b.to]) - this.value(pos.board[a.to]));
        return caps[0];
      }
      const calm = moves.filter(m => pos.board[m.from].toLowerCase() !== 'k');
      const pool = calm.length ? calm : moves;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    /* medium: take what is free, keep its own pieces safe, like the centre */
    let best = null, bestScore = -1e9;
    for (const m of moves){
      const after = Rules.apply(pos, m);
      let score = this.value(pos.board[m.to]);
      let threat = 0;
      for (const r of Rules.allMoves(after)) if (after.board[r.to]) threat = Math.max(threat, this.value(after.board[r.to]));
      score -= threat * 0.9;
      const f = m.to % 8, rk = m.to >> 3;
      score += (3.5 - Math.abs(3.5 - f)) * 0.05 + (3.5 - Math.abs(3.5 - rk)) * 0.05;
      if (Rules.inCheck(after, after.turn === 'w')) score += 0.2;
      score += Math.random() * 0.35;
      if (score > bestScore){ bestScore = score; best = m; }
    }
    return best;
  }
};

/* ---------------------------------------------------------------------------
   GAME — a real game with the tutor alongside
   ------------------------------------------------------------------------- */
const Game = {
  board: null, mode: 'easy', history: [], caps: { w: [], b: [] }, over: false, plies: 0,
  init(){
    this.board = new KidsBoard($('#gmBoard'), {
      onPress: sq => Tutor.pressed(sq),
      onSelect: sq => Tutor.selected(sq),
      onMove: mv => this.human(mv),
      onIllegal: (f, t) => Tutor.illegal(f, t),
      canSelect: () => !this.over && (this.mode === 'friend' || this.board.pos.turn === 'w')
    });
  },
  start(mode){
    this.mode = mode;
    this.history = []; this.caps = { w: [], b: [] }; this.over = false; this.plies = 0;
    App.show('game');
    const friend = mode === 'friend';
    $('#gmTitle').textContent = friend ? 'Kaveripeli' : (mode === 'easy' ? 'Helppo peli' : 'Vähän vaikeampi');
    $('#gmOppName').textContent = friend ? 'Musta' : 'Tietokone';
    $('#gmOppAv').src = SPR(friend ? 'av-girl' : (mode === 'easy' ? 'char-opp' : 'char-bking'));
    $('#gmMeName').textContent = friend ? 'Valkoinen' : 'Sinä';
    this.board.last = null; this.board.marks = {}; this.board.stars = new Set();
    this.board.interactive = true;
    this.board.set(Rules.parse(Rules.START));
    Tutor.bind(this.board, { mode: 'game', verbosity: Store.verbosity(), myColor: friend ? null : 'w' });
    Tutor.sayT('game_start', { reason: friend ? 'friend' : null }, { force: true });
    this.paint();
    requestAnimationFrame(fitBoards);
  },
  paint(){
    const pos = this.board.pos, friend = this.mode === 'friend';
    const capsHtml = list => list.map(p => '<img src="' + PIECE_SRC(p) + '" alt="">').join('');
    $('#gmMeCaps').innerHTML = capsHtml(this.caps.w);
    $('#gmOppCaps').innerHTML = capsHtml(this.caps.b);
    const tw = $('#gmTurnW'), tb = $('#gmTurnB');
    const wTurn = pos.turn === 'w';
    tw.hidden = !wTurn || this.over; tb.hidden = wTurn || this.over;
    tw.textContent = friend ? 'Valkoisen vuoro' : 'Sinun vuorosi';
    tb.textContent = friend ? 'Mustan vuoro' : 'Miettii…';
    tw.classList.add('is-me'); tb.classList.toggle('is-me', friend);
    $('#gmUndo').disabled = !this.history.length || this.over;
  },
  snapshot(){ return { pos: Rules.clone(this.board.pos), last: this.board.last, caps: { w: this.caps.w.slice(), b: this.caps.b.slice() } }; },
  capturedOf(pos, mv){
    const p = pos.board[mv.from];
    if (pos.board[mv.to]) return pos.board[mv.to];
    if (p && p.toLowerCase() === 'p' && mv.to === pos.ep) return Rules.isW(p) ? 'p' : 'P';
    return null;
  },
  async human(mv){
    if (this.over) return;
    const before = this.board.pos;
    const captured = this.capturedOf(before, mv);
    this.history.push(this.snapshot());
    const after = await this.board.play(mv);
    this.plies++;
    if (captured) this.caps[Rules.isW(before.board[mv.from]) ? 'w' : 'b'].push(captured);
    const said = Tutor.moved({ mv, before, after, captured });
    this.paint();
    if (this.checkEnd(after)) return;
    if (this.mode === 'friend'){
      const st = Diagnose.status(after);
      if (st.check){ this.markCheck(after); Tutor.sayT('check_received', {}, { force: true }); Tutor.setHint(true); }
      else if (!said) Tutor.sayT('your_turn', { reason: after.turn }, { force: true });   /* "Mustan vuoro." */
      return;
    }
    this.board.interactive = false;
    await sleep(650 + Math.random() * 550);
    if (App.current !== 'game' || this.over) return;
    this.botMove();
  },
  async botMove(){
    const pos = this.board.pos;
    const mv = Bot.pick(pos, this.mode);
    if (!mv){ this.board.interactive = true; return; }
    const captured = this.capturedOf(pos, mv);
    const after = await this.board.play(mv, { slow: true });
    this.plies++;
    if (captured) this.caps.b.push(captured);
    this.board.interactive = true;
    this.paint();
    if (this.checkEnd(after)) return;
    const st = Diagnose.status(after);
    if (st.check){
      this.markCheck(after);
      Tutor.sayT('check_received', {}, { force: true });
      Tutor.setHint(true);
    } else if (captured){
      Tutor.sayT('captured_by_opponent', { piece: captured.toLowerCase() });
    }
    Tutor.activity();
  },
  markCheck(pos){
    const k = Diagnose.kingSq(pos, pos.turn === 'w');
    if (k >= 0) this.board.setMarks('check', [k]);
  },
  onlyKings(pos){ return pos.board.filter(Boolean).every(p => p.toLowerCase() === 'k'); },
  checkEnd(pos){
    const st = Diagnose.status(pos);
    const draw = st.stalemate || this.onlyKings(pos) || this.plies >= 300;
    if (!st.mate && !draw) return false;
    this.over = true;
    this.board.interactive = false;
    this.paint();
    Store.d.games++;
    const friend = this.mode === 'friend';
    const whiteWon = st.mate && pos.turn === 'b';
    const stickers = [];
    if (Store.giveSticker('st-coin')) stickers.push('st-coin');
    if (Store.d.games >= 5 && Store.giveSticker('st-chest')) stickers.push('st-chest');
    let o;
    if (st.mate){
      this.markCheck(pos);
      if (friend){
        Tutor.sayT('checkmate_win', { reason: 'friend' }, { force: true });
        o = { pic: 'owl-party', title: 'Shakkimatti!', text: (whiteWon ? 'Valkoinen' : 'Musta') + ' voitti. Hyvä peli molemmille!', stars: 2 };
        Store.addStars(2);
      } else if (whiteWon){
        Store.d.wins++;
        if (Store.giveSticker('st-medal')) stickers.push('st-medal');
        Tutor.sayT('checkmate_win', {}, { force: true });
        o = { pic: 'owl-party', title: 'Voitit!', text: 'Shakkimatti! Olet oikea shakkisankari.', stars: 3 };
        Store.addStars(3);
      } else {
        Tutor.sayT('checkmate_loss', {}, { force: true });
        o = { pic: 'char-opp', title: 'Hyvä peli!', text: 'Tällä kertaa tietokone voitti. Harjoitellaan lisää!', stars: 1 };
        Store.addStars(1);
      }
    } else {
      Tutor.sayT(st.stalemate ? 'stalemate' : 'game_over', {}, { force: true });
      o = { pic: 'owl-think', title: st.stalemate ? 'Patti!' : 'Tasapeli', text: st.stalemate ? 'Kukaan ei voinut siirtää. Tasapeli!' : 'Peli päättyi tasan.', stars: 1 };
      Store.addStars(1);
    }
    Store.save();
    if (stickers.length) o.text += ' Sait uuden tarran!';
    o.buttons = [{ label: 'Uusi peli', cls: 'btn--green', value: 'again' }, { label: 'Kotiin', cls: 'btn--ghost', value: 'home' }];
    setTimeout(() => Party.open(o).then(v => { if (v === 'again') this.start(this.mode); else App.show('home'); }), 1600);
    return true;
  },
  undo(){
    if (!this.history.length || this.over || this.board.busy) return;
    let snap = this.history.pop();
    this.board.pos = snap.pos; this.board.last = snap.last; this.caps = snap.caps;
    this.board.sel = -1; this.board.legal = []; this.board.marks = {};
    this.board.interactive = true;
    this.board.render();
    this.paint();
    Tutor.activity();
  }
};

/* ---------------------------------------------------------------------------
   LESSON RUNNER
   ------------------------------------------------------------------------- */
/* ---------------------------------------------------------------------------
   PICTURE HINTS — a card over the board showing what to look for.
   ------------------------------------------------------------------------- */
const Picture = {
  timer: 0,
  el(){ return $('#lsPic'); },
  show(html, ms){
    const el = this.el();
    if (!el) return;
    el.innerHTML = html;
    el.hidden = false;
    el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), ms || 7000);
  },
  hide(){ clearTimeout(this.timer); const el = this.el(); if (el) el.hidden = true; },
  /** Both kings, with a glowing ring around the cross on their crowns. */
  kings(){
    return '<div class="pic__row">' + ['K', 'k'].map(p =>
      '<div class="pic__king"><img src="' + PIECE_SRC(p) + '" alt=""><i class="pic__ring"></i></div>').join('') + '</div>';
  },
  /** A little board where the light (or dark) squares glow. */
  squares(which){
    let h = '<div class="pic__grid" style="grid-template-columns:repeat(4,auto)">';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++){
      const light = (r + c) % 2 === 0;
      h += '<i class="' + (light ? '' : 'd') + ((which === 'light' && light) || (which === 'dark' && !light) ? ' t' : '') + '"></i>';
    }
    return h + '</div>';
  },
  /** How a piece moves: the piece in the middle of a little board, green dots
      where it can go. Pawn: forward (the 2-square first step paler), or its
      diagonal capture when the exercise is about capturing. */
  pattern(t, capture){
    const n = (t === 'n' || t === 'k' || t === 'p') ? 5 : 7, c = (n - 1) / 2;
    const pr = t === 'p' ? n - 2 : c;                       /* the pawn stands near the bottom */
    const dots = {}, enemy = {};
    const add = (r, f, cls) => { if (r >= 0 && r < n && f >= 0 && f < n && !(r === pr && f === c)) dots[r + ',' + f] = cls || ''; };
    const ray = (dr, df) => { for (let k = 1; k < n; k++) add(pr + dr * k, c + df * k); };
    if (t === 'n') [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([a, b]) => add(pr + a, c + b));
    if (t === 'k') for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) add(pr + a, c + b);
    if (t === 'r' || t === 'q') [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a, b]) => ray(a, b));
    if (t === 'b' || t === 'q') [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a, b]) => ray(a, b));
    if (t === 'p'){
      if (capture){ enemy[(pr - 1) + ',' + (c - 1)] = 1; enemy[(pr - 1) + ',' + (c + 1)] = 1; add(pr - 1, c - 1, 'x'); add(pr - 1, c + 1, 'x'); }
      else { add(pr - 1, c); add(pr - 2, c, 'soft'); }
    }
    let h = '<div class="pic__grid" style="grid-template-columns:repeat(' + n + ',auto)">', k = 0;
    for (let r = 0; r < n; r++) for (let f = 0; f < n; f++){
      const key = r + ',' + f;
      h += '<i class="' + ((r + f) % 2 ? 'd' : '') + '">';
      if (r === pr && f === c) h += '<img src="' + PIECE_SRC(t.toUpperCase()) + '" alt="">';
      else if (enemy[key]) h += '<img src="' + PIECE_SRC('p') + '" alt="">';
      if (key in dots) h += '<b class="' + dots[key] + '" style="--k:' + (k++) + '"></b>';
      h += '</i>';
    }
    return h + '</div>';
  }
};

const Lesson = {
  board: null, lesson: null, i: 0, step: null, token: 0, pieceSq: -1, finished: false, tapped: null,
  /* quiz ('test' step) state: legal squares stay hidden until the child keeps missing */
  TEST_MISTAKES: 3,          /* wrong tries in a row before the dots appear */
  TEST_STALLS: 2,            /* …or this many idle nudges without a move */
  mistakes: 0, revealed: false, testHelped: false,
  /* Help for a child who is stuck, in two steps (consecutive wrong tries, or idle nudges):
       1  a picture card of what to look for (the crosses on the kings, a light or
          dark square, how the piece moves) while the owl repeats the task
       2  the board shows it: the target squares glow, or a ghost piece makes the
          next move toward a star. In a quiz, step 2 is bringing the dots back. */
  HELP1: 2, HELP2: 4,
  isMoveStep(s){ s = s || this.step; return !!s && (s.type === 'stars' || s.type === 'test'); },
  isQuiz(){ return !!this.step && this.step.type === 'test' && !this.revealed && !this.finished; },
  init(){
    this.board = new KidsBoard($('#lsBoard'), {
      onPress: sq => { if (this.isMoveStep()) Tutor.pressed(sq); },
      onSelect: sq => Tutor.selected(sq),
      onMove: mv => this.move(mv),
      onIllegal: (f, t) => Tutor.illegal(f, t),
      onSquare: sq => this.square(sq),
      canSelect: sq => {
        if (this.finished) return false;
        if (sq !== this.pieceSq){ Tutor.sayT('lesson_wrong_piece', {}, { force: true }); this.board.flash('movable', [this.pieceSq], 2500); this.mistake(); return false; }
        return true;
      }
    });
  },
  start(id){
    this.lesson = LESSONS.find(l => l.id === id);
    this.i = 0;
    this.testHelped = false;
    App.show('lesson');
    this.render();
  },
  stop(){ this.token++; },
  dots(){
    $('#lsDots').innerHTML = this.lesson.steps.map((s, n) => '<i class="' + (n < this.i ? 'is-done' : n === this.i ? 'is-now' : '') + '"></i>').join('');
  },
  render(){
    const tok = ++this.token;
    const s = this.step = this.lesson.steps[this.i];
    this.finished = false;
    this.mistakes = 0; this.revealed = false;
    Picture.hide();
    this.dots();
    $('#lsDots').classList.toggle('is-quiz', s.type === 'test');
    const b = this.board;
    b.el.classList.remove('is-setup');
    b.marks = {}; b.stars = new Set(); b.last = null; b.arrows([]);
    b.squareMode = false; b.interactive = false;
    b.showDests = s.type !== 'test';
    b.el.classList.toggle('is-quiz', s.type === 'test');
    $('#lsNext').hidden = true; $('#lsNext').classList.remove('is-go');
    $('#lsReplay').hidden = true;
    $('#lsHint').hidden = !(s.type === 'stars' || s.type === 'tap');   /* quizzes: only after repeated mistakes */
    const isChar = s.type === 'meet' || (s.type === 'talk' && s.char);
    $('#lsChar').hidden = !isChar;
    b.el.hidden = isChar;
    Tutor.bind(b, {
      mode: 'lesson', verbosity: 1, myColor: 'w',
      restrict: () => this.isMoveStep() ? this.pieceSq : -1,
      canHint: () => this.isMoveStep() && !this.finished && !this.isQuiz(),
      quiz: () => this.isQuiz(),
      onMistake: () => this.mistake(),
      onIdle: n => this.idle(n),
      towards: (from, legal) => this.towards(from, legal),
      quiet: !this.isMoveStep(s) && s.type !== 'tap'
    });
    const say = () => Tutor.sayId(s.say, {}, { sticky: true, force: true });
    if (isChar){
      $('#lsCharImg').src = SPR(s.char);
      $('#lsCharName').textContent = s.name || '';
      say();
      this.ready(900);
      return;
    }
    requestAnimationFrame(fitBoards);
    if (s.type === 'talk'){ b.set(Rules.parse(s.fen)); say(); this.ready(900); }
    else if (s.type === 'demo'){ say(); this.demo(tok); }
    else if (s.type === 'setup'){ say(); this.setup(tok); }
    else if (s.type === 'tap'){
      b.set(Rules.parse(s.fen));
      b.squareMode = true; b.interactive = true;
      this.tapped = new Set();
      say();
    }
    else if (s.type === 'stars' || s.type === 'test'){
      const pos = Rules.parse(s.fen);
      b.set(pos);
      this.pieceSq = Rules.idx(s.piece);
      b.stars = new Set(s.stars.map(Rules.idx));
      b.interactive = true;
      b.render();
      say();
      if (s.type === 'stars') Tutor.setHint(true);  /* help is there from the start */
      b.flash('movable', [this.pieceSq], 3000);
    }
  },
  ready(ms){
    const tok = this.token;                          /* a step that has been left must not show its button */
    setTimeout(() => { if (this.step && tok === this.token) { $('#lsNext').hidden = false; $('#lsNext').classList.add('is-go'); } }, ms || 0);
  },
  next(){
    Voice.stop();
    if (this.i + 1 >= this.lesson.steps.length) return this.finish();
    this.i++;
    this.render();
  },
  async demo(tok){
    const s = this.step, b = this.board;
    let pos = Rules.parse(s.fen);
    b.set(pos);
    $('#lsReplay').hidden = true;
    await sleep(1200);
    for (const u of s.moves){
      if (tok !== this.token) return;
      const mv = Rules.coerce(pos, u);
      b.sel = mv.from; b.legal = Rules.moves(b.pos, mv.from); b.render();
      if (s.lshape) b.arrows([{ from: mv.from, to: mv.to, color: 'green', via: [Tutor.lCorner(mv.from, mv.to)] }]);
      else b.arrows([{ from: mv.from, to: mv.to, color: 'yellow', dashed: true }]);
      await sleep(1300);
      if (tok !== this.token) return;
      b.arrows([]);
      const after = await b.play(mv, { slow: true });
      after.turn = 'w'; after.ep = -1;
      pos = after;
      await sleep(700);
    }
    if (tok !== this.token) return;
    $('#lsReplay').hidden = false;
    this.ready(0);
  },
  async setup(tok){
    const b = this.board;
    const full = Rules.parse(Rules.START);
    const pos = Rules.parse('8/8/8/8/8/8/8/8 w - - 0 1');
    b.el.classList.add('is-setup');
    b.set(pos);
    await sleep(900);
    const order = [];
    for (let i = 56; i < 64; i++) order.push(i);
    for (let i = 48; i < 56; i++) order.push(i);
    for (let i = 0; i < 8; i++) order.push(i);
    for (let i = 8; i < 16; i++) order.push(i);
    for (const i of order){
      if (tok !== this.token) return;
      pos.board[i] = full.board[i];
      b.render();
      await sleep(110);
    }
    if (tok !== this.token) return;
    $('#lsReplay').hidden = false;
    this.ready(400);
  },
  replay(){
    const s = this.step;
    if (s.type === 'demo'){ $('#lsNext').hidden = true; this.demo(++this.token); }
    if (s.type === 'setup'){ $('#lsNext').hidden = true; this.setup(++this.token); }
    Tutor.sayId(s.say, {}, { sticky: true, force: true });
  },
  /* tap exercises */
  isTarget(sq){
    const t = this.step.target;
    const light = ((sq >> 3) + (sq % 8)) % 2 === 0;
    if (t === 'light') return light;
    if (t === 'dark') return !light;
    return t.map(Rules.idx).indexOf(sq) >= 0;
  },
  square(sq){
    Tutor.activity();
    if (this.finished) return;
    if (this.tapped.has(sq)) return;
    if (this.isTarget(sq)){
      this.tapped.add(sq);
      this.board.setMarks('good', Array.from(this.tapped));
      this.board.collect(sq);
      this.mistakes = 0;
      Picture.hide();
      if (this.tapped.size >= this.step.count){
        this.finished = true;
        this.board.interactive = false;
        $('#lsHint').hidden = true;
        Tutor.sayId(this.step.done, {}, { sticky: true, force: true });
        this.ready(700);
      } else Tutor.sayT('tap_right');
    } else {
      this.board.shake(sq);
      this.board.flash('bad', [sq], 1200);
      Tutor.sayT('tap_wrong', {}, { force: true });
      Tutor.setHint(true);
      this.mistake();
    }
  },
  hintTap(){
    const all = [];
    for (let i = 0; i < 64; i++) if (this.isTarget(i) && !this.tapped.has(i)) all.push(i);
    const pick = this.step.target === 'light' || this.step.target === 'dark' ? all.filter((_, k) => k % 5 === 0).slice(0, 4) : all;
    this.board.flash('movable', pick, 3000);
    Tutor.setHint(false);
    Tutor.sayId(this.step.say, {}, { sticky: true, force: true });
  },
  /* star exercises */
  async move(mv){
    if (this.finished) return;
    const s = this.step;
    const before = this.board.pos;
    const captured = before.board[mv.to];
    const after = await this.board.play(mv);
    after.turn = 'w'; after.ep = -1;                  /* the opponent stands still in lessons */
    this.pieceSq = mv.to;
    Tutor.activity();
    Tutor.setHint(false);
    this.conceal();                                  /* a correct move: back to no dots in a quiz */
    Picture.hide();
    this.board.clearMarks();
    if (this.board.stars.has(mv.to)){
      this.board.stars.delete(mv.to);
      this.board.collect(mv.to);
      this.board.render();
      if (!this.board.stars.size){
        this.finished = true;
        this.board.interactive = false;
        $('#lsHint').hidden = true;
        const done = Dialogue.line(s.done) ||
          (s.type === 'test' ? Dialogue.pick('test_done', { reason: this.testHelped ? 'help' : null }) : Dialogue.pick('stars_done'));
        Tutor.say(done, { sticky: true, force: true });
        this.ready(800);
        return;
      }
      Tutor.sayT(captured ? 'capture' : 'star_collected', {}, { force: true });
    } else if (captured){
      Tutor.sayT('capture');
    }
    if (this.towards(this.pieceSq, Rules.moves(this.board.pos, this.pieceSq)) == null) this.deadEnd();
  },
  /** The piece can no longer reach a star (a pawn walked past it): say so
      kindly and start the exercise again, instead of leaving the child stuck. */
  deadEnd(){
    const tok = this.token;
    this.finished = true;
    this.board.interactive = false;
    this.board.flash('bad', Array.from(this.board.stars), 2600);
    setTimeout(() => {
      if (tok !== this.token) return;
      const p = this.board.pos.board[this.pieceSq];
      Tutor.sayT('dead_end', { piece: p ? p.toLowerCase() : null }, { force: true });
      const wait = Math.max(3200, Tutor.speakUntil - Date.now() + 400);
      setTimeout(() => { if (tok === this.token) this.render(); }, wait);
    }, 1400);
  },
  /* quiz help */
  mistake(){
    if (this.finished || !this.step) return;
    this.mistakes++;
    const n = this.mistakes;
    if (this.isQuiz()){
      if (n >= this.TEST_MISTAKES) return this.reveal();
      if (n === this.HELP1) this.helpLater(1);
      return;
    }
    if (n >= this.HELP1 && n % 2 === 0) this.helpLater(n >= this.HELP2 ? 2 : 1);
  },
  /** An idle nudge is due (Tutor counts them: 1, 2, 3). */
  idle(n){
    if (!this.step || this.finished || !(this.isMoveStep() || this.step.type === 'tap')) return false;
    if (this.isQuiz()){
      if (n >= this.TEST_STALLS) this.reveal(); else this.help(1);
      return true;
    }
    this.help(Math.min(n, 2));
    return true;
  },
  /** Wait until the owl has finished explaining the mistake, then help. */
  helpLater(level){
    const tok = this.token, at = this.mistakes;
    setTimeout(() => { if (tok === this.token && !this.finished && this.mistakes >= at) this.help(level); },
      Math.max(700, Tutor.speakUntil - Date.now() + 300));
  },
  help(level){
    const s = this.step, b = this.board;
    if (!s || this.finished) return;
    Tutor.activity();
    if (s.type === 'tap'){
      if (level >= 2) return this.hintTap();
      Picture.show(this.tapPicture());
      return Tutor.sayId(s.say, {}, { sticky: true, force: true });
    }
    const t = (b.pos.board[this.pieceSq] || 'P').toLowerCase();
    if (level >= 2 && !this.isQuiz()){
      const mv = Tutor.suggest(this.pieceSq);
      if (!mv) return;
      Tutor.sayT('hint_demo', {}, { force: true });
      return b.ghost(mv);
    }
    const capture = t === 'p' && Array.from(b.stars).some(sq => b.pos.board[sq]);
    Picture.show(Picture.pattern(t, capture));
    if (this.isQuiz()) Tutor.sayId('test_idle_1', {}, { force: true });
    else Tutor.sayT('piece_moves', { piece: t, reason: capture ? 'capture' : null }, { force: true });
  },
  tapPicture(){
    const t = this.step.target;
    if (t === 'light' || t === 'dark') return Picture.squares(t);
    const kings = t.map(Rules.idx).every(sq => (Rules.parse(this.step.fen).board[sq] || '').toLowerCase() === 'k');
    return kings ? Picture.kings() : Picture.squares(null);
  },
  reveal(){
    if (!this.isQuiz()) return;
    this.revealed = true;
    this.testHelped = true;
    const b = this.board;
    b.showDests = true;
    b.el.classList.remove('is-quiz');
    b.render();
    $('#lsHint').hidden = false;
    Tutor.setHint(true);
    setTimeout(() => {
      Tutor.sayT('test_help', {}, { force: true });
      if (b.sel >= 0) b.wiggleDests(); else b.flash('movable', [this.pieceSq], 3000);
    }, 1200);                                      /* let the "why not" explanation be read first */
  },
  conceal(){
    this.mistakes = 0;
    if (!this.step || this.step.type !== 'test' || !this.revealed) return;
    this.revealed = false;
    this.board.showDests = false;
    this.board.el.classList.add('is-quiz');
    $('#lsHint').hidden = true;
  },
  /** First step of a shortest route to the nearest star (opponent still), or
      null if no star can be reached (the piece is not allowed to promote on the way). */
  towards(from, legal){
    const stars = this.board.stars;
    if (!stars.size) return null;
    const step = (pos, a, b) => { const n = Rules.apply(pos, { from: a, to: b }); n.turn = 'w'; n.ep = -1; return n; };
    const kind = (this.board.pos.board[from] || '').toLowerCase();
    const same = n => (n.pos.board[n.sq] || '').toLowerCase() === kind;   /* no detours through promotion */
    const seen = new Set([from]);
    let frontier = legal.map(to => ({ sq: to, first: to, pos: step(this.board.pos, from, to) })).filter(same);
    for (let depth = 0; depth < 10 && frontier.length; depth++){
      const next = [];
      for (const n of frontier){
        if (stars.has(n.sq)) return n.first;
        if (seen.has(n.sq)) continue;
        seen.add(n.sq);
        for (const t of Rules.moves(n.pos, n.sq)){ const m = { sq: t, first: n.first, pos: step(n.pos, n.sq, t) }; if (same(m)) next.push(m); }
      }
      frontier = next;
    }
    return null;
  },
  async finish(){
    const l = this.lesson;
    const hasQuiz = l.steps.some(x => x.type === 'test');
    const earned = hasQuiz && this.testHelped ? 2 : 3;   /* the third star = the quiz without help */
    const first = Store.completeLesson(l.id, earned);
    Store.addStars(first ? 3 : 1);
    const got = Store.giveSticker(l.sticker);
    Store.giveSticker('st-owl');
    let crown = false;
    if (LESSONS.every(x => Store.d.lessons[x.id] && Store.d.lessons[x.id].done)) crown = Store.giveSticker('st-crown');
    Tutor.sayId(crown ? 'master_1' : 'lesson_done_1', {}, { sticky: true, force: true });
    const v = await Party.open({
      pic: l.cheer || l.sticker, title: 'Hienoa!',
      text: l.title + ' on opittu!' + (got ? ' Uusi tarra tarrakirjaan.' : '') + (crown ? ' Ja kaikki nappulat osattu: Shakkimestari-tarra!' : ''),
      stars: earned,
      buttons: [{ label: 'Seuraava', cls: 'btn--green', value: 'map' }, { label: 'Pelaa peli', cls: 'btn--ghost', value: 'play' }]
    });
    if (v === 'play') Game.start('easy'); else App.show('map', { noPush: true });
  }
};

/* ---------------------------------------------------------------------------
   EVENTS + BOOT
   ------------------------------------------------------------------------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-go],[data-lesson],[data-play]');
  if (!t) return;
  if (t.dataset.go) return App.show(t.dataset.go);
  if (t.dataset.lesson) return Lesson.start(t.dataset.lesson);
  if (t.dataset.play) return Game.start(t.dataset.play);
  switch (t.dataset.act){
    case 'back': return App.back();
    case 'parents': return Gate.open(t.dataset.target);
    case 'gate-close': return Gate.close();
    case 'sound':
      Store.d.sound = !Store.d.sound; Store.save(); App.refreshSound();
      if (Store.d.sound && Tutor.speaking) Voice.speak(Tutor.speaking);
      return;
    case 'hint':
      if (App.current === 'lesson' && Lesson.step && Lesson.step.type === 'tap') return Lesson.hintTap();
      return Tutor.hint();
    case 'undo': return Game.undo();
    case 'newgame': return Game.start(Game.mode);
    case 'soon': return Tutor.sayT('map_soon', {}, { force: true });
    case 'next': return Lesson.next();
    case 'replay': return Lesson.replay();
  }
});
$('#lsPic').addEventListener('click', () => Picture.hide());
$('#lsCharImg').addEventListener('click', () => {
  const s = Lesson.step;
  if (!s) return;
  const img = $('#lsCharImg');
  img.classList.remove('is-hop'); void img.offsetWidth; img.classList.add('is-hop');
  const piece = (Lesson.lesson && Lesson.lesson.piece) || null;
  if (piece) Tutor.sayT('piece_touched', { piece }, { force: true }); else Tutor.sayId(s.say, {}, { force: true, sticky: true });
});
document.addEventListener('pointerdown', () => Tutor.activity(), true);
window.addEventListener('resize', fitBoards);
window.addEventListener('orientationchange', () => setTimeout(fitBoards, 150));
if (window.ResizeObserver) new ResizeObserver(fitBoards).observe(document.body);
document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });

Store.load();
Voice.init();
App.refreshStars();
App.refreshSound();
Game.init();
Lesson.init();
Gate.bind();
App.enter('home');
