/* ============================================================================
   KIDS BOARD — a big, touch-first chessboard. View layer only.
   ----------------------------------------------------------------------------
   Draws a position with the sprite pieces, takes taps and drags, animates
   moves and captures, and shows indicators. It never decides what is legal on
   its own: it asks Rules.moves(), and reports everything else to its owner.

   Callbacks (all optional):
     onPress(sq)          finger down on any square (tutor: name the piece)
     onSelect(sq)         an own piece became selected (sq) or deselected (-1)
     onMove({from,to})    a legal move was chosen — the OWNER commits it
     onIllegal(from,to)   a move Rules refused (owner explains why)
     onSquare(sq)         raw tap mode for square exercises
     canSelect(sq)        return false to refuse selecting this piece
   Indicator layers (sets of squares, each a CSS class): see MARKS.
   ========================================================================== */
"use strict";
const PIECE_SRC = p => 'assets/sprites/' + (p === p.toUpperCase() ? 'w' : 'b') + p.toUpperCase() + '.png';

function KidsBoard(el, opts){
  this.el = el;
  this.opts = opts || {};
  this.pos = null;
  this.sel = -1;
  this.legal = [];
  this.showDests = true;          /* false in quizzes: legal squares still work, but are not drawn */
  this.flip = false;
  this.interactive = true;
  this.squareMode = false;
  this.marks = {};          /* class → Set(squares) */
  this.stars = new Set();
  this.last = null;
  this.busy = false;
  this.build();
}
KidsBoard.prototype = {
  MARKS: ['movable', 'bad', 'blocker', 'attacker', 'check', 'demo', 'pulse', 'good', 'path'],

  build(){
    this.el.classList.add('kb');
    this.el.innerHTML = '';
    this.grid = document.createElement('div');
    this.grid.className = 'kb__grid';
    this.cells = [];
    for (let v = 0; v < 64; v++){
      const c = document.createElement('div');
      c.className = 'kb__sq';
      this.grid.appendChild(c);
      this.cells.push(c);
    }
    this.fx = document.createElement('div');
    this.fx.className = 'kb__fx';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'kb__arrows');
    this.svg.setAttribute('viewBox', '0 0 100 100');
    this.el.appendChild(this.grid);
    this.el.appendChild(this.svg);
    this.el.appendChild(this.fx);
    this.bindPointer();
  },

  /* ---------- geometry ---------- */
  view(i){ return this.flip ? 63 - i : i; },
  cellOf(i){ return this.cells[this.view(i)]; },
  sqFromPoint(x, y){
    const r = this.grid.getBoundingClientRect();
    if (x < r.left || y < r.top || x >= r.right || y >= r.bottom) return -1;
    const v = Math.floor((y - r.top) / (r.height / 8)) * 8 + Math.floor((x - r.left) / (r.width / 8));
    return this.flip ? 63 - v : v;
  },
  center(i){
    const v = this.view(i);
    return { x: (v % 8) * 12.5 + 6.25, y: (v >> 3) * 12.5 + 6.25 };
  },

  /* ---------- state ---------- */
  set(pos){ this.pos = pos; this.sel = -1; this.legal = []; this.render(); },
  setMarks(cls, squares){ this.marks[cls] = new Set(squares || []); this.render(); },
  clearMarks(keep){
    const k = keep || [];
    Object.keys(this.marks).forEach(c => { if (k.indexOf(c) < 0) delete this.marks[c]; });
    this.arrows([]);
    this.render();
  },
  flash(cls, squares, ms){
    this.setMarks(cls, squares);
    clearTimeout(this['_t' + cls]);
    this['_t' + cls] = setTimeout(() => { delete this.marks[cls]; this.render(); }, ms || 2600);
  },
  select(i){
    this.sel = i;
    this.legal = i >= 0 ? Rules.moves(this.pos, i) : [];
    this.render();
    if (this.opts.onSelect) this.opts.onSelect(i);
  },

  /* ---------- drawing ---------- */
  render(){
    if (!this.pos) return;
    for (let v = 0; v < 64; v++){
      const i = this.flip ? 63 - v : v;
      const c = this.cells[v];
      const p = this.pos.board[i];
      const light = ((i >> 3) + (i % 8)) % 2 === 0;
      let cls = 'kb__sq ' + (light ? 'is-light' : 'is-dark');
      if (i === this.sel) cls += ' is-sel';
      if (this.showDests && this.legal.indexOf(i) >= 0) cls += p ? ' is-dest is-capture' : ' is-dest';
      if (this.last && (i === this.last.from || i === this.last.to)) cls += ' is-last';
      for (const m in this.marks) if (this.marks[m].has(i)) cls += ' is-' + m;
      if (this.stars.has(i)) cls += ' is-star';
      if (p) cls += ' has-piece';
      if (c.className !== cls) c.className = cls;
      const want = p || '';
      if (c.dataset.p !== want){
        c.dataset.p = want;
        c.innerHTML = (p ? '<img class="kb__pc kb__pc--' + p.toLowerCase() + '" alt="" draggable="false" src="' + PIECE_SRC(p) + '">' : '') +
                      '<i class="kb__dot"></i>';
      }
      if (this.stars.has(i) && !c.querySelector('.kb__star')){
        const s = document.createElement('img');
        s.className = 'kb__star'; s.src = 'assets/sprites/star.png'; s.alt = '';
        c.appendChild(s);
      } else if (!this.stars.has(i)){
        const s = c.querySelector('.kb__star'); if (s) s.remove();
      }
    }
  },
  arrows(list){
    const COL = { green: '#22C55E', red: '#EF4444', blue: '#3B82F6', orange: '#F97316', yellow: '#EAB308' };
    if (!list || !list.length){ this.svg.innerHTML = ''; return; }
    const defs = Object.keys(COL).map(k =>
      '<marker id="kah-' + k + '" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">' +
      '<path d="M0,0 L4,2 L0,4 z" fill="' + COL[k] + '"/></marker>').join('');
    this.svg.innerHTML = '<defs>' + defs + '</defs>' + list.map(a => {
      const pts = a.via ? [a.from].concat(a.via, [a.to]) : [a.from, a.to];
      const c = pts.map(s => this.center(s));
      const last = c[c.length - 1], prev = c[c.length - 2];
      const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
      c[c.length - 1] = { x: last.x - Math.cos(ang) * 3.4, y: last.y - Math.sin(ang) * 3.4 };
      const col = COL[a.color] || COL.green;
      return '<polyline class="kb__arrow' + (a.dashed ? ' is-dashed' : '') + '" points="' + c.map(p => p.x + ',' + p.y).join(' ') +
        '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#kah-' + (COL[a.color] ? a.color : 'green') + ')"/>';
    }).join('');
  },

  /* ---------- input: tap-tap and drag-and-drop ---------- */
  bindPointer(){
    let down = null;
    const el = this.el;
    el.addEventListener('pointerdown', e => {
      if (!this.pos || this.busy) return;
      const i = this.sqFromPoint(e.clientX, e.clientY);
      if (i < 0) return;
      e.preventDefault();
      if (this.opts.onPress) this.opts.onPress(i);
      if (!this.interactive) return;
      if (this.squareMode){ if (this.opts.onSquare) this.opts.onSquare(i); return; }
      down = { i, x: e.clientX, y: e.clientY, id: e.pointerId, drag: null, wasSel: this.sel };
      const p = this.pos.board[i];
      const own = p && Rules.isW(p) === (this.pos.turn === 'w');
      /* touching an own piece selects it straight away, so its moves show while the finger is down */
      if (own && this.sel !== i && this.legal.indexOf(i) < 0){
        if (this.opts.canSelect && this.opts.canSelect(i) === false){ down = null; return; }
        this.select(i);
      }
      try { el.setPointerCapture(e.pointerId); } catch(err){}
    });
    el.addEventListener('pointermove', e => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.drag && Math.hypot(dx, dy) > 10 && this.sel === down.i && this.pos.board[down.i]){
        const cell = this.cellOf(down.i);
        const img = cell.querySelector('.kb__pc');
        if (img){
          const g = img.cloneNode();
          g.className = 'kb__pc kb__ghost';
          const size = cell.offsetWidth;
          g.style.width = g.style.height = size + 'px';
          this.fx.appendChild(g);
          img.style.opacity = '0.35';
          down.drag = { g, img, size };
        }
      }
      if (down.drag){
        const r = this.el.getBoundingClientRect();
        const s = down.drag.size;
        down.drag.g.style.transform = 'translate(' + (e.clientX - r.left - s / 2) + 'px,' + (e.clientY - r.top - s * 0.75) + 'px) scale(1.25)';
        const over = this.sqFromPoint(e.clientX, e.clientY);
        this.cells.forEach(c => c.classList.remove('is-hover'));
        if (over >= 0) this.cellOf(over).classList.add('is-hover');
      }
    });
    const end = e => {
      if (!down || e.pointerId !== down.id) return;
      const d = down; down = null;
      this.cells.forEach(c => c.classList.remove('is-hover'));
      const to = this.sqFromPoint(e.clientX, e.clientY);
      if (d.drag){
        d.drag.g.remove(); d.drag.img.style.opacity = '';
        if (to >= 0 && to !== d.i) return this.attempt(d.i, to);
        return;
      }
      if (e.type === 'pointercancel') return;
      this.tapped(d.i, d.wasSel);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  },
  tapped(i, wasSel){
    const p = this.pos.board[i];
    const own = p && Rules.isW(p) === (this.pos.turn === 'w');
    if (wasSel >= 0 && wasSel !== i && this.sel === wasSel && !own) return this.attempt(wasSel, i);
    if (wasSel >= 0 && wasSel !== i && this.legal.indexOf(i) >= 0) return this.attempt(wasSel, i);
    if (own){
      if (wasSel === i) this.select(-1);         /* second tap on the same piece: put it down */
      return;
    }
    /* empty square / enemy piece with nothing selected */
    if (this.sel >= 0) this.select(-1);
  },
  attempt(from, to){
    if (Rules.moves(this.pos, from).indexOf(to) >= 0){
      if (this.opts.onMove) this.opts.onMove({ from, to });
      return;
    }
    const p = this.pos.board[to];
    if (p && Rules.isW(p) === (this.pos.turn === 'w')){
      /* dropping on another own piece: just pick that one up instead,
         unless it is clearly a move attempt along the piece's pattern */
      const t = this.pos.board[from].toLowerCase();
      if (!Diagnose.pattern(t, Rules.isW(this.pos.board[from]), from, to) || t === 'p'){
        if (!this.opts.canSelect || this.opts.canSelect(to) !== false) this.select(to);
        return;
      }
    }
    if (this.opts.onIllegal) this.opts.onIllegal(from, to);
  },

  /* ---------- animation ---------- */
  reduced(){ try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } },
  /** Animate a move and commit it. Resolves with the new position. */
  play(mv, opts){
    opts = opts || {};
    return new Promise(resolve => {
      const before = this.pos;
      const after = Rules.apply(before, mv);
      const captured = before.board[mv.to] || (before.board[mv.from] && before.board[mv.from].toLowerCase() === 'p' && mv.to === before.ep ? 'ep' : null);
      const commit = () => {
        this.pos = after;
        this.last = { from: mv.from, to: mv.to };
        this.sel = -1; this.legal = [];
        this.render();
        if (captured) this.poof(mv.to === before.ep && captured === 'ep' ? mv.to + (Rules.isW(before.board[mv.from]) ? 8 : -8) : mv.to, captured === 'ep' ? null : captured);
        this.busy = false;
        resolve(after);
      };
      const a = this.cellOf(mv.from), b = this.cellOf(mv.to);
      const img = a.querySelector('.kb__pc');
      if (!img || this.reduced()){ commit(); return; }
      this.busy = true;
      const fly = img.cloneNode();
      fly.className = 'kb__pc kb__fly';
      /* keep the piece's own size (pawns are drawn smaller than kings) */
      const ox = img.offsetLeft, oy = img.offsetTop;
      fly.style.width = img.offsetWidth + 'px'; fly.style.height = img.offsetHeight + 'px';
      fly.style.transform = 'translate(' + (a.offsetLeft + ox) + 'px,' + (a.offsetTop + oy) + 'px)';
      this.fx.appendChild(fly);
      img.style.visibility = 'hidden';
      const ms = opts.slow ? 650 : 360;
      fly.style.transition = 'transform ' + ms + 'ms cubic-bezier(.3,1.35,.5,1)';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fly.style.transform = 'translate(' + (b.offsetLeft + ox) + 'px,' + (b.offsetTop + oy) + 'px)';
      }));
      setTimeout(() => {
        fly.remove();
        commit();
        /* castling: the rook follows instantly (it is re-rendered in place) */
      }, ms + 20);
    });
  },
  /** A captured piece pops and leaves a burst of stars, friendly not violent. */
  poof(sq, piece){
    if (this.reduced()) return;
    const c = this.cellOf(sq);
    const s = c.offsetWidth;
    const box = document.createElement('div');
    box.className = 'kb__poof';
    box.style.width = box.style.height = s + 'px';
    box.style.transform = 'translate(' + c.offsetLeft + 'px,' + c.offsetTop + 'px)';
    box.innerHTML = (piece ? '<img class="kb__poof-pc" src="' + PIECE_SRC(piece) + '" alt="">' : '') +
      [0, 1, 2, 3, 4, 5].map(k => '<img class="kb__spark" style="--a:' + (k * 60 + 15) + 'deg" src="assets/sprites/star.png" alt="">').join('');
    this.fx.appendChild(box);
    setTimeout(() => box.remove(), 900);
  },
  /** Show a move without making it: a ghost glides there and fades. */
  ghost(mv){
    return new Promise(resolve => {
      const a = this.cellOf(mv.from), b = this.cellOf(mv.to);
      const img = a.querySelector('.kb__pc');
      if (!img || this.reduced()){ this.flash('demo', [mv.to], 1500); resolve(); return; }
      const g = img.cloneNode();
      g.className = 'kb__pc kb__demo';
      const ox = img.offsetLeft, oy = img.offsetTop;
      g.style.width = img.offsetWidth + 'px'; g.style.height = img.offsetHeight + 'px';
      g.style.transform = 'translate(' + (a.offsetLeft + ox) + 'px,' + (a.offsetTop + oy) + 'px)';
      this.fx.appendChild(g);
      this.arrows([{ from: mv.from, to: mv.to, color: 'yellow', dashed: true }]);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        g.style.transform = 'translate(' + (b.offsetLeft + ox) + 'px,' + (b.offsetTop + oy) + 'px)';
      }));
      setTimeout(() => { g.classList.add('is-out'); }, 1100);
      setTimeout(() => { g.remove(); this.arrows([]); resolve(); }, 1700);
    });
  },
  shake(sq){
    const c = sq >= 0 ? this.cellOf(sq) : this.el;
    c.classList.remove('is-shake'); void c.offsetWidth; c.classList.add('is-shake');
    setTimeout(() => c.classList.remove('is-shake'), 500);
  },
  /** Bounce the legal-destination dots, to draw the eye. */
  wiggleDests(){
    this.el.classList.remove('is-wiggle'); void this.el.offsetWidth; this.el.classList.add('is-wiggle');
    setTimeout(() => this.el.classList.remove('is-wiggle'), 1400);
  },
  collect(sq){
    const c = this.cellOf(sq);
    const s = c.offsetWidth;
    const star = document.createElement('img');
    star.src = 'assets/sprites/star.png'; star.alt = '';
    star.className = 'kb__collect';
    star.style.width = star.style.height = s + 'px';
    star.style.transform = 'translate(' + c.offsetLeft + 'px,' + c.offsetTop + 'px)';
    this.fx.appendChild(star);
    setTimeout(() => star.remove(), 1000);
  }
};
