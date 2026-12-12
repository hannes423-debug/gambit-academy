/* ============================================================================
   DIALOGUE + VOICE
   ----------------------------------------------------------------------------
   Every word the owl says is a data entry (dialogue-fi.js), never a string in
   the board or tutor code. An entry:

     { id:'knight_touched_1', language:'fi', trigger:'piece_touched',
       piece:'n', reason:null, text:'Hei! Minä olen ratsu!',
       expression:'happy', priority:2, audio:null }

   - trigger    what kind of moment it answers (Dialogue.TRIGGERS)
   - piece      optional: only for this piece type (p n b r q k)
   - reason     optional: only for this illegal-move reason / sub-reason
   - priority   1 chatter … 5 must be heard (check, mate, lesson lines)
   - audio      a file path, or null. Voice plays it when present. Recorded
                files (e.g. ElevenLabs) can also be listed in
                Dialogue.audioManifest = { id: 'path.mp3' } without touching
                the entries or the game logic.

   Lines can use {name} placeholders filled from the pick context.
   Pure apart from Voice (which no-ops outside a browser).
   ========================================================================== */
"use strict";
const Dialogue = (function(){
  const TRIGGERS = [
    'welcome', 'home', 'game_start', 'your_turn',
    'piece_touched', 'piece_moves', 'opponent_touched', 'not_your_turn', 'lesson_wrong_piece',
    'move_good', 'move_explain', 'capture', 'captured_by_opponent',
    'check_given', 'check_received', 'checkmate_win', 'checkmate_loss', 'stalemate',
    'promotion', 'castle', 'illegal', 'stuck',
    'hint_select', 'hint_selected', 'hint_illegal', 'hint_demo',
    'idle_none', 'idle_selected', 'idle_after_illegal',
    'star_collected', 'stars_done', 'test_help', 'test_done', 'test_idle', 'tap_right', 'tap_wrong',
    'lesson_done', 'lesson', 'sticker', 'game_over'
  ];
  const EXPRESSIONS = ['teach', 'neutral', 'explain', 'listen', 'happy', 'celebrate', 'giggle', 'wow', 'think', 'wink', 'sad', 'sleepy'];

  const store = {};            /* language → entries */
  const recent = [];           /* last ids spoken, to avoid repeats */
  const RECENT_MAX = 8;
  let lang = 'fi';

  function register(language, entries){
    store[language] = (store[language] || []).concat(entries.map(e => Object.assign({
      language, piece: null, reason: null, priority: 2, audio: null, expression: 'neutral'
    }, e)));
  }
  function all(language){ return (store[language || lang] || []).slice(); }
  function byId(id, language){ return (store[language || lang] || []).find(e => e.id === id) || null; }
  function setLanguage(l){ if (store[l]) lang = l; }

  function fill(text, ctx){
    return text.replace(/\{(\w+)\}/g, (m, k) => (ctx && ctx[k] != null) ? ctx[k] : m);
  }

  /** Best line for a moment. Specific beats generic (a knight line beats a
      generic piece line), and a line said recently is skipped if any other
      will do. Returns a resolved copy (placeholders filled) or null. */
  function pick(trigger, ctx){
    ctx = ctx || {};
    const pool = (store[lang] || []).filter(e => e.trigger === trigger &&
      (!e.piece || e.piece === ctx.piece) &&
      (!e.reason || e.reason === ctx.reason || e.reason === ctx.sub));
    if (!pool.length) return null;
    const score = e => (e.piece ? 2 : 0) + (e.reason ? (e.reason === ctx.sub ? 4 : 3) : 0);
    const best = Math.max(...pool.map(score));
    let top = pool.filter(e => score(e) === best);
    const fresh = top.filter(e => recent.indexOf(e.id) < 0);
    if (fresh.length) top = fresh;
    else top.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id)), top = [top[0]];
    const e = top[Math.floor(Math.random() * top.length)];
    return resolve(e, ctx);
  }
  function resolve(e, ctx){
    if (!e) return null;
    remember(e.id);
    return Object.assign({}, e, { text: fill(e.text, ctx), audio: e.audio || Dialogue.audioManifest[e.id] || null });
  }
  function line(id, ctx){ return resolve(byId(id), ctx || {}); }
  function remember(id){
    const i = recent.indexOf(id);
    if (i >= 0) recent.splice(i, 1);
    recent.push(id);
    while (recent.length > RECENT_MAX) recent.shift();
  }

  return { TRIGGERS, EXPRESSIONS, register, all, byId, pick, line, setLanguage,
           get language(){ return lang; }, audioManifest: {} };
})();

/* ----------------------------------------------------------------------------
   VOICE — the one place sound is made.
   Order: a recorded file for the line (entry.audio / Dialogue.audioManifest),
   else the browser's own Finnish speech voice if the device has one, else
   silence (the speech bubble still shows). No external API is required.
   -------------------------------------------------------------------------- */
const Voice = {
  enabled: true,
  tts: true,             /* use the device's speech synthesis when no file exists */
  base: 'assets/audio/',
  current: null,
  voice: null,
  init(){
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const choose = () => {
      const vs = window.speechSynthesis.getVoices() || [];
      this.voice = vs.find(v => /^fi(-|_|$)/i.test(v.lang)) || null;
    };
    choose();
    window.speechSynthesis.onvoiceschanged = choose;
  },
  get canSpeak(){ return !!this.voice; },
  stop(){
    if (this.current){ try { this.current.pause(); } catch(e){} this.current = null; }
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
  },
  speak(entry){
    this.stop();
    if (!this.enabled || !entry || typeof window === 'undefined') return;
    if (entry.audio){
      const src = /^(https?:|\/|\.)/.test(entry.audio) ? entry.audio : this.base + entry.audio;
      try { this.current = new Audio(src); this.current.play().catch(() => this.say(entry)); return; }
      catch(e){ /* fall through to speech */ }
    }
    this.say(entry);
  },
  say(entry){
    if (!this.tts || !this.voice || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(entry.text.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ''));
    u.voice = this.voice; u.lang = this.voice.lang; u.rate = 0.95; u.pitch = 1.15;
    window.speechSynthesis.speak(u);
  }
};
if (typeof module !== 'undefined') module.exports = { Dialogue, Voice };
