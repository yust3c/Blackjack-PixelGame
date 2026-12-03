/* The Tournament Circuit: seven casinos played in order, one tournament each against six bots.
   - The menu gets one button; it opens the Circuit page (a slide per casino, locked until the stop before is won).
   - Entering a tournament costs a ticket. You hold up to 3. A win gives your ticket back plus one more; with none
     left, a free one arrives the next day. Win = finish 1st in chips after the stop's hands.
   - Bots bet in their own style (js/circuit/bots.js rosters) with their own chips, and play by their skill.
   - Once in a long while a secret bot sits down (seat 7). Meeting one fills its page in Lore > Rare Encounters.
   - The Inferno has the Devil's Bargain: +1,000 chips before the final stretch; lose and he keeps tomorrow's ticket.
   ui.js owns the game and the save; it calls Tournament.init() once, then begin / roundEnd / hud / decorate /
   leave, and saves a run between hands like a Challenge (Continue from the Circuit page).
   Results go out as the document events 'circuit:result' and 'circuit:met' (js/achievements.js listens). */
(function (root) {
  'use strict';
  const doc = root.document;
  const $ = (id) => doc.getElementById(id);
  const CB = root.CircuitBots;
  const A = () => root.CircuitArt;
  if (!CB) return;

  const TOURS = CB.TOURS;
  const SCN = { express: 'train', galleon: 'galleon', desert: 'desert', frost: 'frost', carnival: 'carnival', lighthouse: 'lighthouse', hell: 'inferno' };
  const sceneOf = (id) => (SCN[id] ? 'circuit_' + SCN[id] : null);
  const MAXT = 3;              // tickets you can hold
  const STRETCH = 5;           // the last 5 hands are the final stretch
  const SECRET_CHANCE = 1 / 40;
  const BARGAIN = 1000;
  const YOU = 3;               // the player's seat (the middle one); the bots take the other six
  const BOT_SEATS = [0, 1, 2, 4, 5, 6];
  const fmt = (n) => Math.round(n).toLocaleString('en');
  const ord = (k) => k + (k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const indexOf = (id) => TOURS.findIndex((t) => t.id === id);
  const limits = (t) => { const [a, b] = t.bets.split(/[–-]/).map((x) => +x.replace(/[^\d]/g, '')); return { min: a, max: b }; };

  // the first-win rewards of each tournament (all given on the first win; js/cosmetics.js has the items)
  const REWARDS = {
    express: [['Night Train', 'card back', 'rare']],
    galleon: [['Doubloons', 'chips', 'rare']],
    desert: [['Dune Sea', 'felt', 'epic']],
    frost: [['Northern Lights', 'card back', 'epic'], ['Frostbite', 'chips', 'epic']],
    carnival: [['Big Top', 'card back', 'epic'], ['Center Ring', 'felt', 'epic'], ['Ringleader', 'title', 'epic']],
    lighthouse: [['Message in a Bottle', 'animated card back', 'legendary'], ['Sea Glass', 'chips', 'legendary'], ['Lightkeeper', 'title', 'legendary']],
    hell: [['Lost Souls', 'legendary set', 'legendary']],
  };
  const rewList = (t, got, fresh) => REWARDS[t.id].map(([n, k, r]) => `<span class="rw ${r}${got ? ' got' : ''}"><b>${n}</b> ${k}${fresh ? '<em>NEW</em>' : ''}</span>`).join('');
  const ACC = { train: '#ffd75e', galleon: '#5af2ff', desert: '#f0b050', frost: '#9fd8ff', carnival: '#ff6a9a', lighthouse: '#ffd75e', inferno: '#ff6a3a' };
  const LINES = {
    train: ['Last stop, and it is yours. Your ticket, punched and returned.', 'End of the line, I am afraid. There is always the next train.'],
    galleon: ['The sea gives it back, just this once. Take your ticket.', 'Down here everything sinks eventually. Even you.'],
    desert: ['The sand bows to you tonight. Here, your ticket.', 'The dunes took it. They always take something.'],
    frost: ['Cold and clean. A worthy winner. Your ticket.', 'The ice melts under you. Come back with warmer hands.'],
    carnival: ['Ladies and gentlemen, your champion! Ring the bell!', 'The show is over, friend. The tent comes down.'],
    lighthouse: ['You made harbour. Your ticket, keeper\'s promise.', 'The storm wins tonight. The light will still be here.'],
    inferno: ['You beat the house of the Devil. He hates that. Take your ticket.', 'Your chips stay here. You may go. For now.'],
  };
  const MEDAL = ['#ffd75e', '#d8d8e0', '#d08a4a'];

  // ---------------------------------------------------------------- save (save.circuit, made by ui.js's save)
  let api = null;   // { save, store, start(id, run), menu(), savedRun(id), clearRun(id), overlay(title, html, buttons), hideOverlay(), render() }
  const today = () => (root.Modes ? root.Modes.localDay() : new Date().toISOString().slice(0, 10));
  function blank() { return { tickets: 1, wins: {}, best: {}, met: {}, chain: 0, empty: '', debt: false }; }
  function data() {
    const s = api.save();
    const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (!isObj(s.circuit)) s.circuit = blank();
    const c = s.circuit;
    ['wins', 'best', 'met'].forEach((k) => { if (!isObj(c[k])) c[k] = {}; });
    if (!Number.isInteger(c.tickets)) c.tickets = 1;
    c.tickets = Math.max(0, Math.min(MAXT, c.tickets));
    if (!Number.isInteger(c.chain)) c.chain = 0;
    if (typeof c.empty !== 'string') c.empty = '';
    c.debt = !!c.debt;
    return c;
  }
  // A free ticket arrives the day after you run out (the Devil's Bargain can take that one).
  function refill() {
    const c = data(), day = today();
    if (c.tickets > 0) { if (c.empty) { c.empty = ''; api.store(); } return c; }
    if (!c.empty) { c.empty = day; api.store(); return c; }
    if (day > c.empty) {
      if (c.debt) { c.debt = false; c.empty = day; } else { c.tickets = 1; c.empty = ''; }
      api.store();
    }
    return c;
  }
  const isOpen = (i) => i === 0 || (data().wins[TOURS[i - 1].id] | 0) > 0;
  function nextTicket() {
    const d = new Date(); const ms = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
    const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4);
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }

  // ---------------------------------------------------------------- pixel bits
  function cvs(w, h, cls) { const c = doc.createElement('canvas'); c.width = w; c.height = h; if (cls) c.className = cls; return c; }
  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function lockIcon() {
    const c = cvs(12, 15, 'cc-lock'); const g = c.getContext('2d');
    px(g, 3, 0, 6, 2, '#c8c2ae'); px(g, 2, 1, 2, 6, '#c8c2ae'); px(g, 8, 1, 2, 6, '#c8c2ae'); px(g, 0, 6, 12, 9, '#ffd75e'); px(g, 0, 14, 12, 1, '#c99a2a'); px(g, 5, 9, 2, 3, '#3a1d0c');
    return c;
  }
  function ticketIcon(full) {
    const c = cvs(18, 11, 'tix-ic'); const g = c.getContext('2d');
    const f = full ? '#ffd75e' : '#3a2a1c', e = full ? '#c99a2a' : '#6b4a2a';
    px(g, 0, 0, 18, 11, e); px(g, 1, 1, 16, 9, f); g.clearRect(0, 4, 1, 3); g.clearRect(17, 4, 1, 3);
    for (let y = 2; y < 9; y += 2) px(g, 12, y, 1, 1, e);
    if (full) { px(g, 4, 3, 5, 1, '#7a1a26'); px(g, 4, 5, 6, 1, '#7a1a26'); px(g, 4, 7, 4, 1, '#7a1a26'); }
    return c;
  }
  function fillTix(el, n) { const r = el && el.querySelector('.tix-row'); if (!r) return; r.innerHTML = ''; for (let i = 0; i < MAXT; i++) r.appendChild(ticketIcon(i < n)); }
  const tixHTML = (n) => `<span class="tix-row" aria-label="${n} of ${MAXT} tickets"></span><span class="tix-txt">${n} / ${MAXT}</span>`;

  // ---------------------------------------------------------------- 1. the menu button
  function menuButton() {
    const c = refill();
    return `<div class="circuit-row"><button class="btn btn-primary circuit-btn" data-circuit-open>Tournament Circuit <span class="btn-count">${c.tickets}/${MAXT} tickets</span></button></div>`;
  }

  // ---------------------------------------------------------------- 2. the Circuit page
  const sel = doc.createElement('section'); sel.id = 'circuit-sel'; sel.className = 'menu circuit-sel'; sel.hidden = true; sel.setAttribute('aria-label', 'Tournament Circuit');
  let cur = 0, slides = [], busyUntil = 0, live = null, giveUpArmed = -1, drag = null;
  function buildSel() {
    const c = refill();
    sel.innerHTML = `
      <div class="cs-top"><button class="btn btn-ghost" data-cs-back>‹ Menu</button><h1>TOURNAMENT CIRCUIT</h1><div class="cs-tix">${tixHTML(c.tickets)}</div></div>
      <div class="cs-track" tabindex="0" aria-label="Casinos"></div>
      <div class="cs-nav"><button class="btn btn-ghost" data-cs-prev aria-label="Previous casino">‹</button><div class="cs-dots"></div><button class="btn btn-ghost" data-cs-next aria-label="Next casino">›</button></div>
      <p class="cs-note">${c.tickets ? `Win a tournament: your ticket back plus one more (up to ${MAXT}). Run out and a free ticket arrives the next day.`
        : `No tickets left. A free one arrives in ${nextTicket()}${c.debt ? ' (Mr. Scratch keeps that one, so the day after)' : ''}.`}</p>`;
    fillTix(sel.querySelector('.cs-tix'), c.tickets);
    const track = sel.querySelector('.cs-track'), dots = sel.querySelector('.cs-dots');
    slides = TOURS.map((t, i) => {
      const w = c.wins[t.id] | 0, locked = !isOpen(i), run = api.savedRun(t.id);
      const sl = doc.createElement('article'); sl.className = 'cs-slide' + (locked ? ' locked' : '') + (t.id === 'hell' ? ' hell' : '');
      const pic = doc.createElement('div'); pic.className = 'cs-pic';
      const cv = A() ? A().still(sceneOf(t.id), 384, 216) : cvs(384, 216); pic.appendChild(cv);
      if (locked) { const l = doc.createElement('div'); l.className = 'cs-lock'; l.appendChild(lockIcon()); l.insertAdjacentHTML('beforeend', `<span>LOCKED<br>Win ${esc(TOURS[i - 1].name)} to unlock</span>`); pic.appendChild(l); }
      sl.appendChild(pic);
      const lim = limits(t);
      let btns;
      if (run) {
        btns = `<p class="cs-rec">Tournament in progress: hand ${Math.min(t.hands, (run.handNumber | 0) + 1)} of ${t.hands}, ${fmt(run.bankroll)} chips.</p>
          <div class="tr-btns"><button class="btn btn-primary" data-cs-continue="${i}">Continue</button><button class="btn btn-ghost" data-cs-giveup="${i}">${giveUpArmed === i ? 'Click again to give up' : 'Give up'}</button></div>`;
      } else {
        btns = `<button class="btn btn-primary" data-cs-enter="${i}" ${c.tickets ? '' : 'disabled'}>Enter · 1 ticket</button>`;
      }
      sl.insertAdjacentHTML('beforeend', `<div class="cs-info">
        <span class="cs-k">STOP ${i + 1} / ${TOURS.length} · ${esc(t.skill.toUpperCase())} TABLE</span>
        <h2>${esc(t.name)}</h2>
        ${locked ? `<p class="cs-meta">${t.id === 'hell' ? 'Something is waiting at the end of the Circuit.' : 'A new place, a new dealer.'}</p><div class="cs-rew"><span class="rw-h">Rewards</span>${rewList(t, false, false)}</div>`
          : `<p class="cs-meta">${esc(t.place)}. Dealer: <b>${esc(t.dealer)}</b>.</p>
        <div class="cs-facts"><span><b>${fmt(t.chips)}</b> chips</span><span><b>${t.hands}</b> hands</span><span>Bets <b>${lim.min}–${fmt(lim.max)}</b></span><span><b>6</b> bots</span></div>
        <p class="cs-rec">${w > 0 ? `Won ${w}× · Best ${fmt(c.best[t.id] || 0)}` : 'Not won yet'}</p>
        <div class="cs-rew"><span class="rw-h">${w > 0 ? 'Rewards owned' : 'Rewards'}</span>${rewList(t, w > 0, false)}</div>
        ${t.twist ? `<p class="cs-twist">${esc(t.twist)}</p>` : ''}
        ${btns}`}
      </div>`);
      track.appendChild(sl);
      const d = doc.createElement('button'); d.type = 'button'; d.className = locked ? 'lk' : ''; d.setAttribute('aria-label', t.name); d.dataset.csDot = i; dots.appendChild(d);
      return { sl, c: cv, t, locked };
    });
    track.addEventListener('scroll', () => { if (Date.now() < busyUntil) return; const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); if (i !== cur && slides[i]) { cur = i; mark(); } });
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; drag = { x: e.clientX, left: track.scrollLeft, track }; track.style.scrollSnapType = 'none'; });
  }
  root.addEventListener('pointermove', (e) => { if (drag) drag.track.scrollLeft = drag.left - (e.clientX - drag.x); });
  root.addEventListener('pointerup', (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.track.style.scrollSnapType = ''; drag = null; go(cur + (dx < -40 ? 1 : dx > 40 ? -1 : 0)); });
  function go(i) {
    const track = sel.querySelector('.cs-track'); if (!track) return;
    busyUntil = Date.now() + 700; cur = Math.max(0, Math.min(TOURS.length - 1, i));
    track.scrollTo({ left: track.children[cur].offsetLeft - track.offsetLeft, behavior: 'smooth' }); mark();
  }
  function mark() { sel.querySelectorAll('.cs-dots button').forEach((d, k) => d.classList.toggle('on', k === cur)); }
  function open(at) {
    if (!sel.isConnected) doc.body.insertBefore(sel, $('game'));
    const start = at == null ? Math.max(0, TOURS.map((t, i) => i).filter(isOpen).pop() || 0) : at;   // opens on the furthest open stop (or the one you just left)
    cur = start; buildSel();
    $('menu').hidden = true; $('lore').hidden = true; sel.hidden = false;
    const track = sel.querySelector('.cs-track');
    root.requestAnimationFrame(() => { track.scrollLeft = track.children[start].offsetLeft - track.offsetLeft; mark(); track.focus({ preventScroll: true }); });
    root.scrollTo(0, 0);
    // the slide on screen plays its casino live
    root.clearInterval(live);
    live = root.setInterval(() => {
      if (sel.hidden) { root.clearInterval(live); live = null; return; }
      const s = slides[cur]; if (!s || s.locked || !A()) return;
      A().paint(sceneOf(s.t.id), s.c, root.performance.now() / 1000);
    }, 90);
  }
  function close(toMenu) { sel.hidden = true; giveUpArmed = -1; root.clearInterval(live); live = null; if (toMenu !== false) api.menu(); }
  function enter(i) {
    const t = TOURS[i]; if (!t || !isOpen(i)) return;
    const run = api.savedRun(t.id);
    if (run) { close(false); api.start(t.id, run); return; }
    const c = refill();
    if (c.tickets <= 0) { const n = sel.querySelector('.cs-note'); if (n) n.classList.add('warn'); return; }
    c.tickets--;
    if (c.tickets === 0) c.empty = today();
    api.store();
    close(false);
    api.start(t.id, null);
  }
  // Giving up a tournament in progress counts as a loss.
  function giveUp(i) {
    if (giveUpArmed !== i) { giveUpArmed = i; const k = cur; buildSel(); cur = k; jump(k); return; }
    giveUpArmed = -1;
    const t = TOURS[i], run = api.savedRun(t.id);
    api.clearRun(t.id);
    const c = data();
    c.chain = 0;
    if (run && run.circuit && run.circuit.bargain) c.debt = true;
    api.store();
    doc.dispatchEvent(new CustomEvent('circuit:result', { detail: { id: t.id, index: i, won: false, gaveUp: true, chain: 0 } }));
    const k = cur; buildSel(); jump(k);
  }
  function jump(k) { const track = sel.querySelector('.cs-track'); if (!track) return; cur = k; track.scrollLeft = track.children[k].offsetLeft - track.offsetLeft; mark(); }
  sel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.csBack !== undefined) close();
    else if (d.csPrev !== undefined) go(cur - 1);
    else if (d.csNext !== undefined) go(cur + 1);
    else if (d.csDot !== undefined) go(+d.csDot);
    else if (d.csEnter !== undefined || d.csContinue !== undefined) enter(+(d.csEnter !== undefined ? d.csEnter : d.csContinue));
    else if (d.csGiveup !== undefined) giveUp(+d.csGiveup);
  });
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sel.hidden && (!$('overlay') || $('overlay').hidden)) close(); });

  // ---------------------------------------------------------------- 3. a tournament in play
  let run = null;   // { t, i, g, bots: [{ seat, name, tier, style, skill, seed, chips, lastBet, lastNet, secret, look }], ... }
  const tierCol = (b) => (b.secret ? '#ff5a6a' : CB.TIERS[b.tier].col);
  const tierName = (b) => (b.secret ? 'Secret' : CB.TIERS[b.tier].name);
  const bySeat = (i) => (run ? run.bots.find((b) => b.seat === i) : null);
  const finalStretch = (g) => run && g.handNumber > run.t.hands - STRETCH;

  function rules(id) {
    const t = TOURS[indexOf(id)]; const l = limits(t);
    return { startingBankroll: t.chips, minBet: l.min, maxBet: l.max, maxBots: 6 };
  }
  // Two Epic-or-better faces at every table: 1 Legendary, 1 Epic, 2 Rare, 2 Common, a new draw each time you enter.
  function pickBots(i) {
    const R = CB.ROSTERS[i];
    const of = (tier, k) => { const l = R.filter((b) => b.tier === tier).slice(); for (let a = l.length - 1; a > 0; a--) { const j = Math.floor(Math.random() * (a + 1)); [l[a], l[j]] = [l[j], l[a]]; } return l.slice(0, k); };
    const list = [].concat(of('legend', 1), of('star', 1), of('skilled', 2), of('regular', 2));
    for (let a = list.length - 1; a > 0; a--) { const j = Math.floor(Math.random() * (a + 1)); [list[a], list[j]] = [list[j], list[a]]; }
    return list;
  }
  /** Called by ui.js right after the game is made. `saved` is run.circuit from a saved run (Continue), or null. */
  function begin(g, id, saved) {
    const i = indexOf(id), t = TOURS[i];
    picCache = {};
    run = { t, i, g, bots: [], lost: false, bargain: false, offered: false, secret: false, lastYou: g.bankroll, done: false };
    if (saved && Array.isArray(saved.bots)) {
      Object.assign(run, { lost: !!saved.lost, bargain: !!saved.bargain, offered: !!saved.offered, secret: !!saved.secret });
      run.bots = saved.bots.map((b) => Object.assign({}, b));
      run.bots.forEach((b) => { const s = g.seats[b.seat]; if (s && s.type === 'bot') s.name = b.name; });
    } else {
      g.sitPlayer(YOU);
      const picked = pickBots(i);
      BOT_SEATS.forEach((s, k) => {
        g.addBot(s);
        const p = picked[k];
        g.seats[s].name = p.name;
        run.bots.push({ seat: s, name: p.name, tier: p.tier, style: p.style, skill: p.stats.Skill, seed: p.seed, chips: t.chips, lastBet: 0, lastNet: 0 });
      });
      // once in a long while a stranger takes the last seat
      if (Math.random() < SECRET_CHANCE) seatSecret(g);
    }
    run.lastYou = g.bankroll;
    doc.body.classList.add('in-circuit');
    ensureHud(); hud.hidden = false; hud.style.setProperty('--tr-acc', ACC[SCN[t.id]]);
    root.clearInterval(barTimer); barTimer = root.setInterval(drawBar, 110);
    if (!saved) g.say(`${t.hands} hands. Finish 1st in chips to win.`);
  }
  function seatSecret(g) {
    const S = CB.TOURS[run.i].secret, b = run.bots.find((x) => x.seat === 6); if (!b || !S) return;
    Object.assign(b, { name: S.name, secret: true, look: S.look, tier: 'secret', style: 'secret', skill: 100 });
    g.seats[6].name = S.name;
    run.secret = true;
    const c = data();
    const first = !c.met[run.t.id];
    c.met[run.t.id] = true; api.store();
    doc.dispatchEvent(new CustomEvent('circuit:met', { detail: { id: run.t.id, name: S.name, first, met: Object.keys(c.met).length, total: TOURS.length } }));
    // the dealer greets the stranger in a speech bubble (only the quoted words, not the name or stage notes)
    const q = (S.meet.match(/“([^”]+)”/) || [])[1];
    const at = run;
    if (q) root.setTimeout(() => { if (run === at && root.DealerTalk && root.DealerTalk.line) root.DealerTalk.line(q); }, 2600);
  }
  /** What a saved run keeps of the tournament (ui.js puts it in save.runs['circuit:<id>'].circuit). */
  function state() {
    if (!run) return null;
    return { bots: run.bots.map((b) => Object.assign({}, b)), lost: run.lost, bargain: run.bargain, offered: run.offered, secret: run.secret };
  }

  // ---------- the bots' brains (the engine asks through options.bots) ----------
  const step5 = (v, g) => Math.floor(v / g.rules.betStep) * g.rules.betStep;
  function leaderOf(g, b) {
    // the chip leader among everyone else at the table: { you, chips, bet }
    let best = { you: true, chips: g.bankroll, bet: g.seats[YOU] ? g.seats[YOU].bet : 0 };
    run.bots.forEach((o) => { if (o !== b && o.chips > best.chips) best = { you: false, chips: o.chips, bet: o.lastBet }; });
    return best;
  }
  const brain = {
    bet(seat, g) {
      const b = bySeat(seat.index);
      const min = g.rules.minBet, max = g.rules.maxBet;
      if (!b) return min;
      const cap = Math.min(max, step5(b.chips, g));
      if (cap < min) { b.lastBet = 0; return 0; }   // out of chips: sits the hand out
      const lead = leaderOf(g, b), ahead = b.chips >= lead.chips, fs = finalStretch(g), r = Math.random();
      let want = min;
      if (b.secret) {
        want = b.look === 'yeti' ? max : b.look === 'faceless' ? (g.seats[YOU].bet || min) : min * Math.max(1, Math.floor(g.trueCount) * 2);
      } else {
        switch (b.style) {
          case 'rock': want = min; break;
          case 'hothead': want = b.lastNet < 0 && b.lastBet ? b.lastBet * 2 : min * 2; break;
          case 'mirror': want = lead.bet || min; break;
          case 'counter': want = min * Math.max(1, Math.floor(g.trueCount) * 2); break;
          case 'shark': want = ahead ? min : fs ? cap : min * 2; break;
          case 'closer': want = fs ? max : min; break;
          case 'hunch': want = r < 0.06 ? cap : min * (1 + Math.floor(Math.random() * 6)); break;
          case 'tourist': want = min * (1 + Math.floor(r * 3)); break;
          case 'climber': want = b.chips / 10; break;
          case 'chicken': want = ahead ? min : max / 2; break;
          default: want = min * 2;
        }
      }
      want = Math.max(min, Math.min(cap, step5(want, g)));
      b.lastBet = want;
      return want;
    },
    act(seat, h, can, g) {
      const BJ = root.Blackjack, hand = seat.hands[h], b = bySeat(seat.index);
      const best = BJ.basicStrategy(hand.cards, g.dealerUpCard(), can);
      if (!b) return best;
      const v = BJ.handValue(hand.cards);
      if (b.secret) {
        if (b.look === 'keeper') return v.total >= 12 ? 'stand' : (best === 'stand' ? 'hit' : best);   // never looks, never busts
        return best;
      }
      if (b.style === 'tourist') {
        if (can.split && hand.cards.length === 2 && BJ.cardValue(hand.cards[0]) === 10 && Math.random() < 0.5) return 'split';
        if (!v.soft && v.total === 17 && Math.random() < 0.5) return 'hit';
      }
      const slip = b.style === 'counter' ? 0 : ((100 - (b.skill || 60)) / 100) * 0.45;
      if (Math.random() >= slip) return best;
      if (best === 'double') return 'hit';
      if (best === 'split' || best === 'surrender') return v.total >= 13 ? 'stand' : 'hit';
      if (best === 'hit') return v.total >= 12 ? 'stand' : 'hit';
      if (best === 'stand') return v.total <= 16 ? 'hit' : 'stand';
      return best;
    },
    afford(seat, h, g) {
      const b = bySeat(seat.index); if (!b) return true;
      const out = seat.hands.reduce((s, x) => s + x.bet, 0);
      return b.chips - out >= seat.hands[h].bet;
    },
  };

  /** Called by ui.js after every hand. Returns true when the tournament is over (the run is then not saved). */
  function roundEnd(g) {
    if (!run || run.g !== g || run.done) return false;
    run.bots.forEach((b) => {
      const s = g.seats[b.seat];
      const net = s && s.hands.length ? s.hands.reduce((sum, x) => sum + (typeof x.net === 'number' ? x.net : 0), 0) : 0;
      b.lastNet = net;
      b.chips = Math.max(0, b.chips + net);
    });
    g.playerSeats().forEach((s) => s.hands.forEach((x) => { if (x.result === 'lose' || x.result === 'bust') run.lost = true; }));
    run.lastYou = g.bankroll;
    const n = run.t.hands;
    if (g.handNumber >= n || g.broke) { finish(g); return true; }
    if (g.handNumber === n - STRETCH) {
      g.say(`Final stretch: ${STRETCH} hands left.`);
      if (run.t.id === 'hell' && !run.offered) offerBargain(g);
    } else if (g.handNumber === n - 1) g.say('Last hand of the tournament.');
    return false;
  }
  function offerBargain(g) {
    run.offered = true;
    const at = run;
    root.setTimeout(() => {
      if (run !== at || run.g !== g || g.phase !== 'betting') return;
      api.overlay("The Devil's Bargain", `<p>Mr. Scratch slides a stack across the felt: <b>+${fmt(BARGAIN)} chips</b>, right now, for the final stretch.</p>
        <p>Win, and they are yours. Don't, and he keeps tomorrow's free ticket.</p>`, [
        { label: 'Take the deal', primary: true, run: () => { if (run === at) { g.bankroll += BARGAIN; run.bargain = true; run.lastYou = g.bankroll; g.say(`Mr. Scratch smiles. +${fmt(BARGAIN)} chips.`); } api.hideOverlay(); api.store(true); api.render(); } },
        { label: 'No deal', run: () => { g.say('Mr. Scratch shrugs. "Suit yourself."'); api.hideOverlay(); api.render(); } },
      ]);
    }, 900);
  }

  // ---------- the side panel: hand bar and standings ----------
  let hud = null, lbOpen = false, hudKey = '', barTimer = null, tk = 0;
  function ensureHud() {
    if (hud && hud.isConnected) return;
    hud = doc.createElement('div'); hud.id = 'circuit-hud'; hud.hidden = true;
    hud.innerHTML = `<div class="ch-bar"><div class="ch-row"><span class="ch-hand"></span><span class="ch-fs">FINAL STRETCH</span></div><canvas width="160" height="22" aria-hidden="true"></canvas></div>
      <button type="button" class="ch-tog" aria-expanded="false"><span class="ch-k">STANDINGS</span><span class="ch-me"></span><span class="ch-car">▸</span></button>
      <div class="ch-lb" hidden><ol></ol></div>`;
    hud.querySelector('.ch-tog').addEventListener('click', () => {
      lbOpen = !lbOpen; hud.querySelector('.ch-lb').hidden = !lbOpen;
      hud.querySelector('.ch-tog').setAttribute('aria-expanded', String(lbOpen)); hud.querySelector('.ch-car').textContent = lbOpen ? '▾' : '▸';
    });
    hud.querySelector('.ch-lb').hidden = !lbOpen;
    hud.querySelector('.ch-car').textContent = lbOpen ? '▾' : '▸';
    hud.querySelector('.ch-tog').setAttribute('aria-expanded', String(lbOpen));
    $('game').insertBefore(hud, $('game').querySelector('main'));
  }
  const handNow = (g) => Math.max(1, Math.min(run.t.hands, g.handNumber + (g.phase === 'betting' ? 1 : 0)));
  function drawBar() {
    if (!run || !hud || hud.hidden || !root.CircuitBars) return;
    tk++;
    root.CircuitBars.draw(SCN[run.t.id], hud.querySelector('canvas').getContext('2d'), tk, handNow(run.g), run.t.hands);
  }
  function standings(g, final) {
    const you = final || !g || g.phase === 'betting' ? (g ? g.bankroll : run.lastYou) : run.lastYou;
    return run.bots.map((b) => ({ name: b.name, b, c: b.chips })).concat([{ name: 'You', c: you, you: true }])
      .sort((a, b) => b.c - a.c || (a.you ? -1 : b.you ? 1 : 0));   // a tie goes to you
  }
  /** Called by ui.js on every render while a tournament is on. */
  function hudRender(g) {
    if (!run || run.g !== g) return;
    ensureHud();
    const n = run.t.hands, h = handNow(g);
    const ppl = standings(g);
    const key = `${h}:${g.phase === 'betting'}:${ppl.map((p) => p.name + p.c).join(',')}`;
    hud.classList.toggle('fs', g.handNumber >= n - STRETCH && !run.done);
    if (key === hudKey) return; hudKey = key;
    hud.querySelector('.ch-hand').innerHTML = `HAND <b>${h}</b> / ${n}`;
    const yi = ppl.findIndex((p) => p.you);
    hud.querySelector('.ch-me').innerHTML = `You <b>${ord(yi + 1)}</b>${yi ? ` <em>${fmt(ppl[0].c - ppl[yi].c)} behind 1st</em>` : ''}`;
    hud.querySelector('ol').innerHTML = ppl.map((p, k) => `<li class="${p.you ? 'me' : ''}${k === 0 ? ' lead' : ''}"><b>${k + 1}</b><span class="cb-mini" data-k="${p.you ? '' : esc(p.name)}"></span><span>${esc(p.name)}</span><i>${fmt(p.c)}</i>${k && !p.you && p.c < run.t.chips / 4 ? '<em>low</em>' : ''}</li>`).join('');
    fillMinis(hud);
  }

  // ---------- portraits ----------
  let picCache = {};
  function botPic(b, size) {
    const key = `${b.name}:${size}`;
    if (picCache[key]) return picCache[key];
    const c = b.secret ? CB.secretPortrait(b.look, 2) : CB.botPortrait(run.t.id, b.seed, 2, b.tier, b.name);
    c.classList.add('cb-cv'); picCache[key] = c; return c;
  }
  function fillMinis(el) {
    el.querySelectorAll('.cb-mini').forEach((m) => {
      const b = run && run.bots.find((x) => x.name === m.dataset.k);
      if (!b) { m.classList.add('you'); return; }
      m.style.setProperty('--tc', tierCol(b)); m.title = `${b.name} · ${tierName(b)}`;
      m.appendChild(botPic(b, 'mini-' + (el === hud ? 'hud' : 'res')));
    });
  }
  /** Called by ui.js after the seats are drawn: each bot gets its portrait beside the name plate. */
  function decorate(seatsEl) {
    if (!run || !seatsEl) return;
    seatsEl.querySelectorAll('.seat.bot').forEach((el) => {
      const b = bySeat(+el.dataset.seat); if (!b) return;
      const head = el.querySelector('.seat-head'); if (!head) return;
      const f = doc.createElement('div'); f.className = 'cb-frame' + (b.secret ? ' secret' : ''); f.style.setProperty('--tc', tierCol(b));
      f.title = `${b.name} · ${tierName(b)} · ${fmt(b.chips)} chips`;
      f.appendChild(botPic(b, 'seat'));
      head.insertBefore(f, head.firstChild);
      if (b.chips < run.g.rules.minBet && run.g.phase === 'betting') el.classList.add('cb-out');
    });
  }

  // ---------- the end: win or lose window ----------
  const resOv = doc.createElement('div'); resOv.className = 'tr-ov'; resOv.hidden = true;
  function confetti(c, col) {
    const g = c.getContext('2d'); const W = c.width, H = c.height; const r = CB.rng(7);
    const bits = Array.from({ length: 70 }, () => ({ x: r() * W, y: -r() * H, v: 0.6 + r() * 1.4, c: [col, '#ffffff', '#f05a4f', '#5fd068', '#9fd8ff'][Math.floor(r() * 5)], s: r() < 0.3 ? 2 : 1 }));
    const still = root.Prefs && root.Prefs.reduceMotion && root.Prefs.reduceMotion();
    const step = () => {
      if (resOv.hidden || !c.isConnected) return;
      g.clearRect(0, 0, W, H);
      bits.forEach((b) => { if (!still) { b.y += b.v; b.x += Math.sin(b.y / 9) * 0.4; if (b.y > H) b.y = -4; } g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s); });
      if (!still) root.requestAnimationFrame(step);
    };
    if (still) bits.forEach((b) => { b.y = r() * H; });
    step();
  }
  function finish(g) {
    run.done = true;
    const t = run.t, i = run.i, c = data();
    const ppl = standings(g, true);
    const pos = ppl.findIndex((p) => p.you) + 1, won = pos === 1;
    const first = won && !(c.wins[t.id] > 0);
    let gain = 0;
    if (won) {
      c.wins[t.id] = (c.wins[t.id] | 0) + 1;
      const before = c.tickets; c.tickets = Math.min(MAXT, c.tickets + 2); gain = c.tickets - before;
      if (c.tickets > 0) c.empty = '';
      if (c.chain === i) c.chain = i + 1;
    } else {
      c.chain = 0;
      if (run.bargain) c.debt = true;
      if (c.tickets === 0 && !c.empty) c.empty = today();
    }
    c.best[t.id] = Math.max(c.best[t.id] || 0, g.bankroll);
    api.store();
    const detail = { id: t.id, index: i, won, first, pos, bankroll: g.bankroll, hands: g.handNumber, flawless: !run.lost && g.handNumber >= t.hands,
      bargain: run.bargain, secret: run.secret, chain: c.chain, wins: Object.assign({}, c.wins) };
    doc.dispatchEvent(new CustomEvent('circuit:result', { detail }));
    if (root.GameAudio) root.setTimeout(() => root.GameAudio.play(won ? 'goal' : 'lose'), 900);
    const at = run;
    root.setTimeout(() => { if (run === at) showResult(g, ppl, pos, won, first, gain); }, 1100);
  }
  function showResult(g, ppl, pos, won, first, gain) {
    const t = run.t, i = run.i, scene = SCN[t.id], n = t.hands, c = data();
    const next = TOURS[i + 1];
    const played = g.handNumber;
    if (!resOv.isConnected) doc.body.appendChild(resOv);
    resOv.style.setProperty('--tr-acc', ACC[scene]);
    // Mr. Nobody's name is gone from the leaderboard after the last hand
    const nm = (p) => (p.b && p.b.secret && p.b.look === 'nobody' ? '. . .' : esc(p.name));
    resOv.innerHTML = `<div class="tr-box ${won ? 'win' : 'lose'}" role="dialog" aria-modal="true" aria-label="${won ? 'Tournament won' : 'Tournament over'}">
      ${won ? '<canvas class="tr-conf" width="240" height="160" aria-hidden="true"></canvas>' : ''}
      <span class="tr-k">STOP ${i + 1} · ${esc(t.name.toUpperCase())}</span>
      <h2>${won ? 'TOURNAMENT WON' : 'TOURNAMENT OVER'}</h2>
      <p class="tr-sub">${won ? `You beat all six bots after ${played} hands.`
        : `${played < n ? `Out of chips after ${played} hands. ` : ''}You finished <b>${ord(pos)}</b> of 7${played >= n ? ` after ${n} hands` : ''}.${pos === 2 || pos === 3 ? ` That's a ${pos === 2 ? 'silver' : 'bronze'} medal.` : ''}`}</p>
      <div class="tr-mid">
        <div class="tr-dealer"></div>
        <ol class="tr-table">${ppl.map((p, k) => `<li class="${p.you ? 'me' : ''}">${k < 3 ? `<i style="background:${MEDAL[k]}"></i>` : `<b>${k + 1}</b>`}<span class="cb-mini" data-k="${p.you ? '' : esc(p.name)}"></span><span>${nm(p)}</span><em>${fmt(p.c)}</em></li>`).join('')}</ol>
      </div>
      <div class="tr-tix ${won ? 'back' : 'spent'}"><span class="tr-tixic"></span><span>${won ? `${gain >= 2 ? '+1 ticket' : 'Ticket kept (you hold the max)'} · ${c.tickets} / ${MAXT}` : `Ticket spent · ${c.tickets} / ${MAXT}`}${!won && run.bargain ? ' · Mr. Scratch keeps tomorrow\'s' : ''}</span></div>
      ${first ? `<div class="tr-rew"><span class="tr-rh">REWARDS UNLOCKED</span>${rewList(t, true, true)}</div>` : ''}
      ${first && next ? `<div class="tr-unlock"><span class="tr-k">NEXT STOP UNLOCKED</span><div class="tr-unl"></div><b>${i + 2} · ${esc(next.name)}</b></div>` : ''}
      <div class="tr-btns">
        <button class="btn btn-primary" data-tr="circuit">Back to the Circuit</button>
        ${won ? '' : `<button class="btn btn-ghost" data-tr="again" ${c.tickets ? '' : 'disabled'}>Try again · 1 ticket</button>`}
        <button class="btn btn-ghost" data-tr="menu">Menu</button>
      </div></div>`;
    fillMinis(resOv);
    const dl = resOv.querySelector('.tr-dealer');
    const pic = A() && A().dealer(sceneOf(t.id), 56, 64); if (pic) { pic.classList.add('tr-dl'); dl.appendChild(pic); }
    dl.insertAdjacentHTML('beforeend', `<p><b>${esc(t.dealer)}</b>“${esc(LINES[scene][won ? 0 : 1])}”</p>`);
    resOv.querySelector('.tr-tixic').appendChild(ticketIcon(true));
    if (first && next && A()) { const u = A().still(sceneOf(next.id), 192, 108); if (u) resOv.querySelector('.tr-unl').appendChild(u); }
    resOv.hidden = false;
    const btn = resOv.querySelector('[data-tr]'); if (btn) btn.focus();
    if (won) confetti(resOv.querySelector('.tr-conf'), ACC[scene]);
  }
  resOv.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tr]'); if (!b || b.disabled) return;
    const i = run ? run.i : 0;
    resOv.hidden = true; resOv.innerHTML = '';
    api.menu();
    if (b.dataset.tr === 'circuit') open(i);
    else if (b.dataset.tr === 'again') { open(i); enter(i); }
  });

  /** Called by ui.js when the table closes (showMenu). */
  function leave() {
    run = null; hudKey = '';
    root.clearInterval(barTimer); barTimer = null;
    if (hud) hud.hidden = true;
    resOv.hidden = true;
    doc.body.classList.remove('in-circuit');
    if (root.CircuitEvents) root.CircuitEvents.stop();
    if (A()) A().stop();
  }

  // ---------------------------------------------------------------- Lore > Rare Encounters
  function rareHTML() {
    const met = data().met, n = TOURS.filter((t) => met[t.id]).length;
    return `<div class="cb-rare"><p class="tagline">Strangers who sit down at the Circuit tables once in a long while. Meet one and their story is written here, and their card back is yours. <b>${n} / ${TOURS.length}</b> met.</p>
      ${TOURS.map((t) => (met[t.id]
        ? `<article class="cb-entry"><div class="cb-frame big secret" data-look="${t.secret.look}"></div><div class="cb-txt"><h2>${esc(t.secret.name)}</h2><span class="cb-where">${esc(t.name)} · secret bot</span><p class="cb-lore">${esc(t.secret.lore)}</p><p class="cb-tell">${esc(t.secret.tell)}</p></div></article>`
        : `<article class="cb-entry unknown"><div class="cb-frame big secret"><b class="cb-q">?</b></div><div class="cb-txt"><h2>???</h2><span class="cb-where">${esc(t.name)} · secret bot</span><p class="cb-lore">Someone sits at the ${esc(t.name)} tables once in a long while. Nobody remembers them arriving.</p></div></article>`)).join('')}</div>`;
  }
  function fillRare(el) { if (el) el.querySelectorAll('.cb-frame[data-look]').forEach((f) => { const c = CB.secretPortrait(f.dataset.look, 4); c.classList.add('cb-cv'); f.appendChild(c); }); }

  root.Tournament = {
    TOURS, REWARDS, MAXT, sceneOf, rules, brain, YOU,
    init(o) { api = o; },
    menuButton, open, isOpen: (id) => isOpen(indexOf(id)),
    begin, roundEnd, state, hud: hudRender, decorate, leave,
    rareHTML, fillRare,
    data: () => data(),
    active: () => !!run,
    over: () => !!(run && run.done),
  };
})(window);
