/* The seven Tournament Circuit casinos as game scenes (ids circuit_train ... circuit_inferno).
   Each casino is painted on a canvas (js/circuit/engine.js and s1-s7) that js/scenarios.js mounts behind the
   game's own HTML table, instead of the SVG rooms of the other scenes. The dealers, betting spots, music, sounds
   and lines come from the other files in js/circuit/.
   CircuitEvents plays each casino's events now and then while you play (one of them a rare secret), like
   js/sceneevents.js does for the other casinos. Sightings are kept in the scene events save under the circuit ids
   and reported with the document event 'circuit:event' { scene, id, secret, seen, total, secretsSeen, totalSecrets }.
   ui.js calls CircuitEvents.start(game, sceneId) when a Circuit table starts and stop() on the way out. */
(function (root) {
  'use strict';
  const doc = root.document;
  const HD = root.HD;
  if (!HD || !root.Scenarios) return;
  const { W, H, S, mk, P, drawTable } = HD;
  const NAMES = { train: 'Conductor Otto', galleon: 'Nerissa', desert: 'Amira', frost: 'Ingrid', carnival: 'The Ringmaster', lighthouse: 'Old Silas', inferno: 'Mr. Scratch' };
  const LIST = HD.SCENES.slice().sort((a, b) => a.stop - b.stop);
  const idOf = (d) => 'circuit_' + d.id.replace('f-', '');
  const byId = {}; LIST.forEach((d) => { byId[idOf(d)] = d; });
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (c) => Math.max(0, Math.min(255, Math.round(c + (k < 0 ? c * k : (255 - c) * k)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join(''); };
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const reduce = () => HD.reduce || !!(root.Prefs && root.Prefs.reduceMotion && root.Prefs.reduceMotion());

  // ---------------------------------------------------------------- register the scenes and dealers with the game
  LIST.forEach((d) => {
    const id = idOf(d), f = d.felt, r = d.rail;
    d.events.forEach((e) => { e.id = slug(e.name); });
    root.Scenarios.SCENES[id] = {
      name: d.name, subtitle: d.place, wall: '#000', floor: '#000', top: '#000', circuit: true,
      vars: { '--bg': '#0a0606', '--felt': f.felt, '--felt-dot': shade(f.felt, -0.08), '--felt-dark': shade(f.felt, -0.25), '--felt-line': f.line, '--rail': r.rail, '--rail-light': r.light, '--rail-dark': r.dark, '--gold': r.metal || '#ffd75e' },
      room3d() {}, draw() {},
    };
    if (root.ScenarioDealers) root.ScenarioDealers.DEALERS[id] = { name: NAMES[d.id.replace('f-', '')], circuit: true };
  });

  // ---------------------------------------------------------------- the painted room, table and dealer (one canvas, animated)
  const items = {};
  let cur = null;
  function item(id) {
    if (items[id]) return items[id];
    const d = byId[id]; if (!d) return null;
    const st = {};
    const it = { id, d, st, ev: null };
    it.room = mk(W * S, H * S); d.room(P(it.room.getContext('2d')), st);
    paintTable(it);
    it.over = mk(W * S, H * S); if (d.over) d.over(P(it.over.getContext('2d')), st);
    it.cvs = mk(W * S, H * S); it.cvs.className = 'circuit-art'; it.p = P(it.cvs.getContext('2d')); it.g = it.p.g;
    items[id] = it;
    return it;
  }
  // The table is painted in the equipped felt's colours, so the felt around the edges of the game's own felt matches it.
  const feltKey = () => (doc.documentElement.dataset.cosFelt || '');
  function paintTable(it) {
    const { d, st } = it;
    const v = root.Cosmetics && root.Cosmetics.feltVars ? root.Cosmetics.feltVars() : null;
    const dd = v && v['--felt'] ? Object.assign({}, d, { felt: Object.assign({}, d.felt, { felt: v['--felt'], line: v['--felt-line'] || d.felt.line }) }) : d;
    it.table = mk(W * S, H * S); drawTable(P(it.table.getContext('2d')), dd); if (d.tableExtra) d.tableExtra(P(it.table.getContext('2d')), st);
    it.bare = mk(W * S, H * S); drawTable(P(it.bare.getContext('2d')), dd, true); if (d.tableExtra) d.tableExtra(P(it.bare.getContext('2d')), st);
    it.felt = feltKey();
  }
  function draw(it, t) {
    const { d, st, g, p } = it;
    let k = null; let e = it.ev && it.ev.e;
    if (it.ev) { k = (root.performance.now() - it.ev.at) / e.dur; if (k > 1) { if (e.end) e.end(st); it.ev = null; k = null; e = null; } }
    g.save();
    const sx = e && e.shake && k < (e.shakeUntil || 0.6) ? (Math.floor(k * 30) % 2 ? 0.5 : -0.5) * (e.shakeAmp || 1) : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W * S, H * S);
    g.setTransform(S, 0, 0, S, sx * S, 0);
    g.drawImage(it.room, 0, 0, W, H);
    if (e && e.bg) e.bg(p, k, st, t);
    d.bg(p, t, st);
    g.drawImage(it === cur ? it.bare : it.table, 0, 0, W, H);   // at the game's table, no sample cards on the felt
    d.fg(p, t, st);
    if (e && e.fg) e.fg(p, k, st, t);
    g.drawImage(it.over, 0, 0, W, H);
    if (e && e.top) e.top(p, k, st, t);
    g.restore();
  }
  let last = 0;
  const loop = (now) => {
    if (cur && cur.cvs.isConnected && !doc.hidden && now - last > 83) {
      last = now;
      // reduced motion: the room holds still, but an event still plays out
      if (!reduce() || cur.ev || !cur.drawn) { draw(cur, reduce() ? 0 : now / 1000); cur.drawn = true; }
    }
    root.requestAnimationFrame(loop);
  };
  root.requestAnimationFrame(loop);

  // The printed betting spot under a seat that holds cards dims, so totals and results read clearly.
  root.setInterval(() => {
    if (!cur || !cur.cvs.isConnected) return;
    const spots = doc.querySelectorAll('#seat-spots .seat-spot');
    doc.querySelectorAll('#seats > .seat').forEach((s, i) => { if (spots[i]) spots[i].classList.toggle('busy', !!s.querySelector('.hand .card, .hand .result')); });
  }, 250);

  root.CircuitArt = {
    LIST, idOf, has: (id) => !!byId[id],
    /** Called by js/scenarios.js: puts the casino's canvas (and an invisible box where the dealer's head is, for the speech bubbles) into the scene layer. */
    mount(id, art) {
      const it = item(id); if (!it) return;
      if (it.felt !== feltKey()) paintTable(it);
      art.innerHTML = '';
      art.appendChild(it.cvs);
      const a = doc.createElement('div'); a.className = 'dl-body circuit-dl'; art.appendChild(a);
      cur = it; it.drawn = false;
      draw(it, reduce() ? 0 : root.performance.now() / 1000);
    },
    /** A canvas with the casino as it looks at time t (seconds): for thumbnails and the Circuit page. */
    still(id, w, h, t) {
      const it = item(id); if (!it) return null;
      draw(it, t == null ? 2.3 : t);
      const c = mk(w, h); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(it.cvs, 0, 0, w, h);
      return c;
    },
    /** Redraws `canvas` with the casino at time t (the live slide on the Circuit page). */
    paint(id, canvas, t) {
      const it = item(id); if (!it) return;
      draw(it, reduce() ? 2.3 : t);
      const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(it.cvs, 0, 0, canvas.width, canvas.height);
    },
    /** The dealer's head and shoulders, cut from the casino picture. */
    dealer(id, w, h) {
      const it = item(id); if (!it) return null;
      draw(it, 1);
      const T = HD.T3, k = it.cvs.width / W;
      const c = mk(w, h); const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(it.cvs, (T.cx - 12) * k, (T.cy - 25) * k, 24 * k, 27.4 * k, 0, 0, w, h);
      return c;
    },
    /** Leaving the table: the canvas stops drawing. */
    stop() { if (cur && cur.ev && cur.ev.e.end) cur.ev.e.end(cur.st); if (cur) cur.ev = null; cur = null; },
  };

  // ---------------------------------------------------------------- events
  const KEY = (root.SaveData && root.SaveData.KEYS.sceneevents) || 'blackjack-sceneevents-v1';
  const FIRST_MS = [90e3, 180e3];       // same pace as js/sceneevents.js: first event after 1.5-3 minutes
  const EVERY_MS = [180e3, 360e3];      // then one every 3-6 minutes
  const SECRET_CHANCE = 1 / 30;         // share of events that are the casino's secret one
  const SAY_CHANCE = 0.6;               // how often the dealer comments (when they have a line for it)
  const between = ([a, b]) => a + Math.random() * (b - a);
  function load() {
    try { const v = JSON.parse(root.localStorage.getItem(KEY) || 'null'); return v && typeof v.seen === 'object' && v.seen ? v : { seen: {} }; } catch (e) { return { seen: {} }; }
  }
  function progress(s, scene) {
    s = s || load();
    const normal = byId[scene].events.filter((e) => !e.secret).map((e) => e.id);
    const ids = Object.keys(byId);
    const secretsSeen = ids.filter((k) => { const sec = byId[k].events.find((e) => e.secret); return sec && (s.seen[k] || []).includes(sec.id); });
    return { seen: normal.filter((id) => (s.seen[scene] || []).includes(id)).length, total: normal.length, secretsSeen: secretsSeen.length, totalSecrets: ids.length };
  }
  function markSeen(scene, ev) {
    const s = load();
    const list = s.seen[scene] = Array.isArray(s.seen[scene]) ? s.seen[scene] : [];
    if (!list.includes(ev.id)) list.push(ev.id);
    try { root.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
    doc.dispatchEvent(new CustomEvent('circuit:event', { detail: Object.assign({ scene, id: ev.id, secret: !!ev.secret }, progress(s, scene)) }));
  }
  let st = null;
  function play(ev, scene) {
    if (!cur || cur.id !== scene || !cur.cvs.isConnected) return false;
    if (cur.ev && cur.ev.e.end) cur.ev.e.end(cur.st);
    cur.ev = { e: ev, at: root.performance.now() };
    if (root.CircuitSounds) root.CircuitSounds.event(ev.name);
    markSeen(scene, ev);
    const D = root.DealerTalk; const lines = root.DealerPhrases && root.DealerPhrases[scene];
    if (D && D.say && lines && lines['fx_' + ev.id] && Math.random() < (ev.secret ? 1 : SAY_CHANCE)) root.setTimeout(() => D.say('fx_' + ev.id), Math.min(1600, ev.dur / 3));
    return true;
  }
  function pick(scene) {
    const list = byId[scene].events;
    const secret = list.find((e) => e.secret);
    if (secret && Math.random() < SECRET_CHANCE) return secret;
    const seen = load().seen[scene] || [];
    const pool = [];
    list.filter((e) => !e.secret).forEach((e) => { pool.push(e); if (!seen.includes(e.id)) pool.push(e); });   // unseen ones twice as likely
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function busy() {
    const overlay = doc.getElementById('overlay');
    return doc.hidden || (overlay && !overlay.hidden) || reduce() || (cur && cur.ev) || doc.body.classList.contains('scene-intro') || !!doc.querySelector('.tr-ov:not([hidden])');
  }
  function schedule(ms) { root.clearTimeout(st.timer); st.timer = root.setTimeout(tick, ms); }
  function tick() {
    if (!st) return;
    if (busy()) { schedule(20e3); return; }
    play(pick(st.scene), st.scene);
    schedule(between(EVERY_MS));
  }
  function start(game, sceneId) {
    stop();
    if (!sceneId || !byId[sceneId]) return;
    st = { game, scene: sceneId, timer: null };
    schedule(between(FIRST_MS));
  }
  function stop() { if (st) root.clearTimeout(st.timer); st = null; }

  root.CircuitEvents = {
    start, stop,
    /** Every casino's events: { [sceneId]: [{ id, name, secret }] } */
    list: () => Object.fromEntries(Object.keys(byId).map((k) => [k, byId[k].events.map((e) => ({ id: e.id, name: e.name, secret: !!e.secret }))])),
    /** { seen, total, secretsSeen, totalSecrets } for a casino. */
    progress: (scene) => progress(null, scene),
    seen: () => load().seen,
    /** Plays an event now (testing): CircuitEvents.play('ghost_train'). */
    play: (id, scene) => { scene = scene || (st && st.scene) || (cur && cur.id); const ev = scene && byId[scene] && byId[scene].events.find((e) => e.id === id || e.name === id); return ev ? play(ev, scene) : false; },
  };
})(window);
