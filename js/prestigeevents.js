/* Secret prestige events: one ultra-rare event per table at Rank III (js/prestige.js), with the same odds as the
   scene's own secret event. Each event is a function of time (ms) that returns its pixels on the scene's 192x108 grid,
   redrawn 12 times a second like the game's stepped art. Anything outside a window is clipped to that window and the
   dealer is drawn again on top, so nothing passes between the dealer and the player.
   js/sceneevents.js picks and plays them (stage layout only), with their sounds and the dealer's comment. */
(function (root) {
  'use strict';
  const R = (x, y, w, h, c, o) => `<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${w}" height="${h}" fill="${c}"${o != null && o < 1 ? ` fill-opacity="${Math.max(0, o).toFixed(2)}"` : ''}/>`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const on = (t, a, b) => t >= a && t < b;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const bits = (rows, x, y, c, k = 1) => { let s = ''; rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'x') s += R(x + i * k, y + j * k, k, k, c); }); return s; };
  const glint = (x, y, c, big) => R(x, y, 1, 1, '#ffffff') + R(x - 1, y, 1, 1, c) + R(x + 1, y, 1, 1, c) + R(x, y - 1, 1, 1, c) + R(x, y + 1, 1, 1, c) + (big ? R(x - 2, y, 1, 1, c, 0.6) + R(x + 2, y, 1, 1, c, 0.6) + R(x, y - 2, 1, 1, c, 0.6) + R(x, y + 2, 1, 1, c, 0.6) : '');
  // the dealer again, on top of the event and only inside the window (the table already hides the rest)
  const dealer = (id, clip) => (root.ScenarioDealers ? `<g clip-path="url(#${clip})">${root.ScenarioDealers.inline(id, 84, 24)}</g>` : '');

  // ---------------- Orbit · The Golden Ring: "Jackpot Orbit"
  const RING = (() => { const pts = []; for (let x = 54; x < 138; x++) { const tt = (x + 0.5 - 112) / 34; if (Math.abs(tt) >= 1) continue; const y = Math.round(23 + 7 * Math.sqrt(1 - tt * tt) + (x - 112) * 0.09); if (y >= 9 && y < 35) pts.push([x, y]); } return pts; })();
  const SEVEN = ['xxxx', '...x', '..x.', '..x.', '.x..', '.x..'];
  const REEL = ['#d8323a', '#fbf6e6', '#ffd75e', '#3a8a4a', '#fbf6e6', '#d8323a'];
  function jackpot(t) {
    let win = ''; let s = '';
    // a comet of light races along the ring and leaves glints behind it
    if (t < 1600) {
      const head = Math.floor((t / 1350) * RING.length);
      RING.forEach(([x, y], i) => { const d = head - i; if (d >= 0 && d < 12) win += R(x - 1, y - 1, 3, 4, '#ffd75e', 0.45 * (1 - d / 12)) + R(x, y, 1, 2, d < 2 ? '#ffffff' : d < 6 ? '#fff4d0' : '#ffd75e'); });
      for (let k = 0; k < 7; k++) { const i = head - 8 - k * 7; if (i < 0 || i >= RING.length) continue; const [x, y] = RING[i]; if ((Math.floor(t / 83) + k) % 3) win += glint(x, y - 2 - (k % 3), '#ffd75e'); }
    }
    // the ring flashes, glints pop all along it
    if (on(t, 1600, 2400)) {
      const ph = Math.floor((t - 1600) / 120);
      win += RING.map(([x, y]) => R(x, y, 1, 2, ph % 2 ? '#ffd75e' : '#ffffff')).join('');
      for (let k = 0; k < 6; k++) { const [x, y] = RING[Math.floor(hash(k + ph * 7) * RING.length)]; win += glint(x, y - 1, '#fff4d0', k % 2); }
    }
    // both terminals spin up, stop on 7 7 7 one reel at a time, then blink, shine a beam and spill coins into a pile
    if (on(t, 2200, 6400)) {
      const blink = t >= 3200 && Math.floor((t - 3200) / 180) % 2 === 0;
      [1, 169].forEach((x, side) => {
        s += R(x + 2, 24, 18, 14, blink ? '#fff4d0' : t >= 3200 ? '#ffd75e' : '#1a1408');
        [0, 6, 12].forEach((k, j) => {
          const stop = 2700 + j * 250;
          if (t < stop) { const sh = Math.floor(t / 60) + j * 2; for (let r = 0; r < 6; r++) s += R(x + 4 + k, 26 + r * 2, 4, 2, REEL[(r + sh) % REEL.length], 0.85); s += R(x + 4 + k, 26, 4, 1, '#000', 0.4) + R(x + 4 + k, 36, 4, 1, '#000', 0.4); }
          else s += bits(SEVEN, x + 4 + k, 28, t >= 3200 && blink ? '#d8323a' : '#b0202a') + (t - stop < 120 ? R(x + 3 + k, 26, 6, 10, '#ffffff', 0.6) : '');
        });
        if (t >= 3200 && t < 5600) {
          s += R(x + 6, 0, 10, 18, '#ffd75e', blink ? 0.4 : 0.25) + R(x + 9, 0, 4, 18, '#fff4d0', 0.55);
          for (let k = 0; k < 5; k++) { const yy = 17 - ((t / 40 + k * 5) % 18); s += R(x + 7 + ((k * 3) % 8), yy, 1, 1, '#ffffff'); }
        }
        // coins pour out of the tray at the bottom of the cabinet and pile up on the floor in front of it
        let landed = 0; const tray = x + 11;
        s += R(tray - 4, 50, 8, 2, '#1a1408') + (t >= 3300 && t < 5800 ? R(tray - 3, 50, 6, 1, '#ffd75e', 0.6) : '');
        for (let k = 0; k < 26; k++) {
          const t0 = 3300 + k * 95; if (t < t0) continue;
          const u = (t - t0) / 1000; const vx = ((k * 7) % 9 - 4) * 3.2;
          const cx = tray - 1 + vx * u; const y = 50 - 14 * u + 90 * u * u; const floor = 61 + (k % 4);
          if (y >= floor) { landed++; continue; }
          const edge = Math.floor((t - t0) / 83) % 3 === 1;
          s += edge ? R(cx + 1, y, 1, 3, '#c9a24a') : R(cx, y, 3, 3, '#ffd75e') + R(cx, y, 2, 1, '#fff4d0') + R(cx + 2, y + 2, 1, 1, '#8a6a20');
        }
        if (landed) {
          const n = Math.min(16, landed); const W = [7, 5, 3, 1];
          let i = 0; for (let row = 0; row < 4 && i < n; row++) for (let c = 0; c < W[row] && i < n; c++, i++) { const px = tray - W[row] * 1.5 + c * 3; const py = 64 - row * 2; s += R(px, py, 3, 2, (i + Math.floor(t / 160)) % 5 ? '#ffd75e' : '#fff4d0') + R(px, py + 2, 3, 1, '#8a6a20'); }
          if (Math.floor(t / 250) % 2) s += glint(tray - 6 + (Math.floor(t / 250) % 3) * 5, 60, '#fff4d0');
        }
      });
      if (on(t, 3200, 3450)) s += R(0, 0, 192, 108, '#ffd75e', 0.18);
    }
    return `<g clip-path="url(#ev-win-orbit)">${win}</g>${win ? dealer('orbit_p3', 'ev-win-orbit') : ''}${s}`;
  }

  // ---------------- Star Liner · Grand Arrival: "Star Whale"
  // A whale far bigger than the panorama window glides past the ship, right to left. Only the part inside the
  // window is drawn, and Captain Odette is drawn again in front of it.
  const MULL = '#c9a24a'; const WL = 124; const WSPD = 0.037; const WT0 = 500;
  const whaleH = (s) => (s < 12 ? 9.5 * Math.sqrt(s / 12) : s < 62 ? 9.5 + Math.sin(((s - 12) / 50) * Math.PI) * 1.2 : s < 106 ? 1.6 + 8 * Math.pow(1 - (s - 62) / 44, 0.85) : 0);
  // where the head is: glides in, slows right of the Captain so its eye can look in, then swims off
  const whaleX = (t) => (t < 1700 ? 150 - (t - WT0) * (46 / 1200) : t < 3400 ? 104 - (t - 1700) * (6 / 1700) : 98 - (t - 3400) * (t - 3400) * 0.0000085 - (t - 3400) * 0.03);
  function starWhale(t) {
    let s = ''; const xh = whaleX(t); // head tip
    let cover = 0;
    // stardust drifting in the window before and after
    for (let i = 0; i < 14; i++) { const x = 140 - ((t * 0.012 + i * 23) % 92); const y = 15 + ((i * 7) % 21) + Math.sin(t / 400 + i) * 1.2; if ((Math.floor(t / 166) + i) % 3) s += R(x, y, 1, 1, i % 4 ? '#bfe8ff' : '#ffd75e', 0.7); }
    if (t >= WT0) {
      const lid = on(t, 2650, 2770) ? 1 : 0; const near = on(t, 1800, 3500) ? 1 : 0;
      for (let x = 52; x < 140; x++) {
        const sd = x - xh; if (sd < 0 || sd > WL) continue; cover++;
        const cy = 26 + Math.sin(x * 0.045 + t * 0.0016) * 1.6;
        if (sd >= 106) { // the tail fluke, spread up and down and flapping
          const k = (sd - 106) / 18; const flap = Math.sin(t * 0.004) * 3; const sp = 2 + k * 9;
          for (let y = Math.round(cy - sp + flap * k); y <= Math.round(cy + sp + flap * k); y++) { const e = Math.abs(y - cy - flap * k) / sp; if (e > 1 - k * 0.5 || (k > 0.75 && e < 0.3)) continue; s += R(x, y, 1, 1, e > 0.8 ? '#3a5a9a' : '#1a2a5a'); }
          continue;
        }
        const h = whaleH(sd); const top = Math.round(cy - h); const bot = Math.round(cy + h * 0.85);
        for (let y = top; y <= bot; y++) {
          const rel = (y - cy) / h; let c;
          if (y === top) c = '#4a6ab0'; // moonlight along the back
          else if (rel < 0.15) c = (x + y) % 9 === 0 ? '#22346a' : '#1a2a5a';
          else c = sd > 6 && sd < 48 && y % 2 === 0 ? '#6a8ac0' : '#3a5a8a'; // throat grooves on the belly
          if (y === bot) c = '#2a4070';
          s += R(x, y, 1, 1, c);
        }
        // the mouth line and the pectoral fin
        if (sd > 1 && sd < 18) s += R(x, cy + 1.5 + sd * 0.08, 1, 1, '#0a1430');
        if (sd > 34 && sd < 46) { const k = (sd - 34) / 12; for (let i = 0; i < 6 * (1 - k * 0.6); i++) s += R(x + i * 0.4, bot + 1 + i, 1, 1, i ? '#2a4070' : '#3a5a8a'); }
        // glowing spots in two rows along the flank, a wave of light running down the body
        if (sd > 20 && sd < 100 && sd % 6 === 0) { const glow = (Math.sin(sd * 0.25 - t * 0.008) + 1) / 2; const c2 = glow > 0.6 ? '#ffffff' : '#7ff0ff'; s += R(x, cy - h * 0.45, 2, 1, c2, 0.5 + glow * 0.5) + R(x + 3, cy + h * 0.15, 2, 1, '#7ff0ff', 0.4 + glow * 0.6); }
      }
      // the eye: opens wide and looks down at the table as it passes, blinks once
      const ex = xh + 16; const ey = 26 + Math.sin(ex * 0.045 + t * 0.0016) * 1.6 - 1;
      if (ex > 50 && ex < 141) {
        if (lid) s += R(ex - 1, ey + 1, 4, 1, '#0a1430');
        else { s += R(ex - 1, ey - 1, 4, 3, '#ffd75e') + R(ex, ey - 1, 2, 1, '#fff4d0') + R(ex + (near > 0.5 ? 0 : 1), ey + (near > 0.3 ? 0 : -1), 2, 2, '#0a0a14'); if (near > 0.4 && Math.floor(t / 250) % 2) s += glint(ex + 3, ey - 2, '#ffd75e'); }
      }
      // it sings: rings of light pulse out from its head across the window
      if (on(t, 1900, 3500)) for (let n = 0; n < 3; n++) { const k = ((t - 1900 - n * 520) / 900); if (k < 0 || k > 1) continue; const r = 4 + k * 26; for (let a = 0; a < 40; a++) { const an = (a / 40) * Math.PI * 2; const x = xh + 4 + Math.cos(an) * r; const y = 26 + Math.sin(an) * r * 0.5; if ((a + n) % 2) s += R(x, y, 1, 1, '#bfe8ff', 0.8 * (1 - k)); } }
    }
    cover /= 88;
    s += [74, 96, 118].map((x) => R(x, 14, 1, 23, MULL)).join(''); // the window bars stay in front
    let room = '';
    if (cover > 0) {
      room += R(0, 0, 192, 108, '#06102e', 0.28 * cover);
      // the whale's glow ripples across the floor through the window
      for (let i = 0; i < 18; i++) { const x = (i * 41 + t * 0.018) % 200 - 4; const y = 62 + ((i * 17) % 42) + Math.sin(t / 300 + i) * 1.5; room += R(x, y, 3, 1, '#7ff0ff', 0.22 * cover) + R(x + 1, y - 1, 1, 1, '#bfe8ff', 0.18 * cover); }
    }
    return `<g clip-path="url(#ev-win-liner)">${R(52, 14, 88, 23, '#02040c', 0.25 * Math.min(1, cover * 3))}${s}</g>${dealer('liner_p3', 'ev-win-liner')}${room}`;
  }

  // ---------------- Mars · Dust Storm: "Blackout"
  const BOLT = (() => { let s = ''; let x = 118; for (let y = 6; y < 42; y++) { s += R(x - 1, y, 3, 1, '#bfe4ff', 0.5) + R(x, y, 1, 1, '#ffffff'); x += [0, 1, -1, 1, 0, -1, -1, 1][y % 8]; if (y === 16) for (let k = 1; k < 7; k++) s += R(x - k, y + k, 1, 1, '#ffffff'); if (y === 26) for (let k = 1; k < 5; k++) s += R(x + k, y + k, 1, 1, '#bfe4ff'); } return s; })();
  const BOLT2 = (() => { let s = ''; let x = 66; for (let y = 10; y < 34; y++) { s += R(x, y, 1, 1, '#dff0ff'); x += [1, 0, -1, 0, 1, 1, 0, -1][y % 8]; } return s; })();
  const BEACON = [177, 25];
  function beam(t) { // a rotating emergency light, its red beam sweeping the room in 2x2 cells
    const a = (t / 900) * Math.PI * 2; const dx = Math.cos(a); if (dx > 0.2) return { s: '', face: dx > 0.85 };
    const dir = Math.atan2(0.35 + 0.25 * Math.sin(a), dx); let s = '';
    for (let y = 12; y < 108; y += 2) for (let x = 0; x < 192; x += 2) {
      const vx = x + 1 - BEACON[0], vy = y + 1 - BEACON[1]; const d = Math.hypot(vx, vy); if (d < 4 || d > 170) continue;
      let da = Math.atan2(vy, vx) - dir; da = Math.atan2(Math.sin(da), Math.cos(da));
      const w = 0.16 + 6 / d; if (Math.abs(da) > w) continue;
      s += R(x, y, 2, 2, '#ff2a1a', (Math.abs(da) > w * 0.6 ? 0.1 : 0.2) * (1 - d / 190));
      if (hash(x * 13 + y * 7 + Math.floor(t / 166)) > 0.985) s += R(x, y, 1, 1, '#ffb0a0', 0.8); // dust caught in the beam
    }
    return { s, face: false };
  }
  function blackout(t) {
    let s = '';
    if (on(t, 0, 150) || on(t, 280, 420)) s += `<g clip-path="url(#ev-win-mars)">${BOLT}</g>` + R(0, 0, 192, 108, '#ffffff', 0.72);
    // the lights cut out in three sections, left, right, then the middle. Holes in the dark keep Vinnie X's eye,
    // the STORM sign and (when lightning strikes outside) the window lit.
    const sign = Math.floor(t / 250) % 2 === 0; let flash = null;
    [[1700, BOLT], [2550, BOLT2]].forEach(([at, bolt]) => { if (on(t, at, at + 110) || on(t, at + 200, at + 270)) flash = bolt; });
    const holes = R(97, 32, 3, 4, '#000') + (sign ? R(146, 18, 23, 9, '#000') : '') + (flash ? R(48, 10, 96, 32, '#000') : '');
    let dk = '';
    const DARK = 0.86; const bands = [[0, 64, 520, 3700], [128, 64, 640, 3850], [64, 64, 760, 3550]];
    bands.forEach(([x, w, off, back]) => { if (t < off || t >= back + 450) return; let o = DARK; const k = t - back; if (k >= 0) o = [0, 120, 240].some((q) => k >= q && k < q + 70) ? DARK : k < 360 ? 0.35 : 0; if (t < off + 80) o = 0.5; if (o) dk += R(x, 0, w, 108, '#020104', o); });
    const dark = on(t, 760, 3550);
    if (dk) s += `<mask id="ev-m-dark"><rect x="0" y="0" width="192" height="108" fill="#fff"/>${dark ? holes : ''}</mask><g mask="url(#ev-m-dark)">${dk}</g>`;
    if (dark) {
      // lightning outside: the storm lights up and Vinnie X stands out against it as a silhouette
      if (flash) s += `<g clip-path="url(#ev-win-mars)">${R(48, 10, 96, 32, '#dfe8ff', 0.35)}${flash}</g><g filter="url(#ev-sil)">${dealer('mars_p3', 'ev-win-mars')}</g>`;
      const b = beam(t); s += b.s;
      s += R(BEACON[0] - 2, BEACON[1] + 2, 5, 2, '#2a2a30') + R(BEACON[0] - 1, BEACON[1], 3, 2, b.face ? '#ffffff' : '#ff2a1a') + (b.face ? R(BEACON[0] - 4, BEACON[1] - 2, 9, 6, '#ff2a1a', 0.35) : '');
      s += R(96, 31, 5, 6, '#ff3a2a', 0.18);
      if (sign) s += R(144, 16, 27, 13, '#ff3a2a', 0.12);
    }
    return s;
  }

  // ---------------- Event Horizon · Beyond: "Full House"
  const GLYPH = { A: ['.x.', 'x.x', 'xxx', 'x.x', 'x.x'], K: ['x.x', 'x.x', 'xx.', 'x.x', 'x.x'], Q: ['.x.', 'x.x', 'x.x', 'xx.', '.xx'], J: ['..x', '..x', '..x', 'x.x', '.x.'], 7: ['xxx', '..x', '.x.', '.x.', '.x.'] };
  const SUIT = { h: ['xx.xx', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], d: ['..x..', '.xxx.', 'xxxxx', '.xxx.', '..x..'], s: ['..x..', '.xxx.', 'xxxxx', '..x..', '.xxx.'], c: ['.xxx.', 'xxxxx', 'xxxxx', '..x..', '.xxx.'] };
  const RED = { h: 1, d: 1 };
  // [dx, dy, rank, suit]: where each card ends up off screen
  const CARDS = [[-70, -40, 'A', 's'], [70, -38, 'K', 'h'], [-92, 10, 'A', 'h'], [92, 14, 'Q', 'c'], [-50, 62, 'J', 'd'], [56, 64, 'A', 'd'], [-12, 82, '7', 's'], [24, -52, 'K', 'c'], [112, 60, 'A', 'c']];
  const CROWN = '<g transform="translate(84 24)"><rect x="9" y="1" width="6" height="2" fill="#ffd75e"/><rect x="9" y="0" width="1" height="1" fill="#ffd75e"/><rect x="11" y="-1" width="2" height="2" fill="#ffd75e"/><rect x="14" y="0" width="1" height="1" fill="#ffd75e"/><rect x="11" y="1" width="2" height="1" fill="#ff3ac8"/><rect x="11" y="-1" width="1" height="1" fill="#fff4d0"/></g>';
  function card(x, y, w, h, rank, suit, back, sc) {
    if (back) return R(x, y, w, h, '#2a0f40') + R(x, y, w, 1, '#ffd75e') + R(x, y + h - 1, w, 1, '#ffd75e') + R(x, y, 1, h, '#ffd75e') + R(x + w - 1, y, 1, h, '#ffd75e') + (w > 4 ? R(x + w / 2 - 1, y + h / 2 - 1, 2, 2, '#fff0c0') : '');
    let s = R(x, y, w, h, '#fbf6e6') + R(x, y + h - 1, w, 1, '#c8c2ae') + R(x + w - 1, y, 1, h, '#c8c2ae');
    const ink = RED[suit] ? '#d8323a' : '#20202a'; const k = Math.max(1, Math.floor(sc / 1.4));
    if (w >= 8 && h >= 10) { s += bits(GLYPH[rank], x + k, y + k, ink, k); if (h >= 12 * k + 2) s += bits(SUIT[suit], x + Math.round(w / 2 - 2.5 * k), y + h - 6 * k, ink, k); }
    else if (w > 2) s += R(x + w / 2 - 1, y + h / 2 - 1, 2, 2, ink);
    return s;
  }
  const HAND = [['A', 's'], ['A', 'h'], ['A', 'd'], ['K', 'c'], ['K', 'h']];
  function fullHouse(t) {
    let s = ''; let behind = '';
    CARDS.forEach(([dx, dy, rank, suit], i) => {
      const k = t - i * 240; if (k < 0 || k > 1800) return;
      const far = k < 520; // still inside the window, so behind Zyx
      let c = '';
      const u = k / 1800; const e = u * u; const pos = (q) => [96 + dx * q * q, 21 + dy * q * q];
      for (let j = 1; j <= 4; j++) { const q = Math.max(0, u - j * 0.035); const [tx, ty] = pos(q); c += R(tx + hash(i + j) * 2 - 1, ty, 1, 1, j % 2 ? '#fff4d0' : '#ffd75e', 0.9 - j * 0.18); }
      const [x, y] = pos(u); const sc = 0.4 + 3.2 * e;
      const turn = Math.cos(u * 8 + i); const w = Math.max(1, Math.round(6 * sc * Math.abs(turn))); const h = Math.round(8 * sc);
      c += card(x - w / 2, y - h / 2, w, h, rank, suit, turn < 0, sc);
      if (far) behind += c; else s += c;
    });
    if (behind) s = `<g clip-path="url(#ev-win-horizon)">${behind}</g>${dealer('horizon_p3', 'ev-win-horizon')}${CROWN}` + s;
    // the hand that came out of the white hole lands in front of you: three aces and two kings
    if (on(t, 2500, 4100)) {
      const k = t - 2500; const fade = k > 1400 ? 0 : 1;
      HAND.forEach(([rank, suit], i) => {
        const p = clamp((k - i * 90) / 300, 0, 1); if (!p || !fade) return;
        const x = 96 + (i - 2) * 13 * p - 6; const y = 66 - Math.abs(i - 2) * 1.5 * p + (1 - p) * -30;
        s += R(x + 1, y + 1, 12, 17, '#000', 0.4) + card(x, y, 12, 17, rank, suit, p < 0.5, 2.2);
      });
      if (k > 700 && k < 1400) { s += `<text x="96" y="92" text-anchor="middle" font-family="monospace" font-size="7" font-weight="bold" fill="#ffd75e" stroke="#000" stroke-width="0.6" paint-order="stroke">FULL HOUSE</text>`; for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2 + k / 300; s += glint(96 + Math.cos(a) * 40, 74 + Math.sin(a) * 16, '#ffd75e', j % 2); } }
    }
    if (on(t, 3700, 4800)) { const u = (t - 3700) / 1100; const r = 4 + u * 120; let ring = ''; for (let a = 0; a < 120; a++) { const an = (a / 120) * Math.PI * 2; ring += R(96 + Math.cos(an) * r, 50 + Math.sin(an) * r * 0.7, 2, 2, a % 3 ? '#fff4d0' : '#ffd75e', 1 - u); } s += ring; if (u < 0.12) s += R(0, 0, 192, 108, '#fff4d0', 0.6); }
    return s;
  }

  const DEFS = '<defs><clipPath id="ev-win-liner"><rect x="52" y="14" width="88" height="23"/></clipPath><clipPath id="ev-win-orbit"><rect x="52" y="10" width="88" height="27"/></clipPath><clipPath id="ev-win-horizon"><rect x="56" y="8" width="80" height="30"/></clipPath><clipPath id="ev-win-mars"><rect x="48" y="10" width="96" height="32"/></clipPath>'
    + '<filter id="ev-sil" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 0 0.05  0 0 0 1 0"/></filter></defs>';
  const EV = {
    orbit: { id: 'jackpot', name: 'Jackpot Orbit', dur: 6400, sound: 'jackpot', frame: jackpot },
    liner: { id: 'whale', name: 'Star Whale', dur: 7000, sound: 'whalesong', frame: starWhale },
    mars: { id: 'blackout', name: 'Blackout', dur: 4400, sound: 'blackout', frame: blackout },
    horizon: { id: 'fullhouse', name: 'Full House', dur: 4800, sound: 'fullhouse', frame: fullHouse },
  };
  let raf = 0;
  const layer = () => `<svg viewBox="0 0 192 108" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${DEFS}<g></g></svg>`;
  function stop() { root.cancelAnimationFrame(raf); raf = 0; }
  root.PrestigeEvents = {
    EVENTS: EV,
    IDS: Object.values(EV).map((e) => e.id),
    /** The secret event of a scene at Rank III ('orbit_p3' -> Jackpot Orbit), or null. */
    forScene(lookId) {
      const P = root.Prestige; const o = P ? P.of(lookId) : null;
      return o && o.rank === P.MAX && EV[o.base] ? Object.assign({ secret: true, prestige: true, scene: o.base }, EV[o.base]) : null;
    },
    /** Plays scene `base`'s event into `host` (a layer over the scene picture). */
    play(base, host) {
      stop();
      const ev = EV[base]; if (!ev || !host) return;
      host.innerHTML = layer();
      const g = host.querySelector('svg > g'); const t0 = root.performance.now(); let last = -1;
      const tick = (now) => {
        const t = now - t0; const step = Math.floor(t / 83);
        if (t > ev.dur || !g.isConnected) { stop(); return; }
        if (step !== last) { last = step; g.innerHTML = ev.frame(step * 83); }
        raf = root.requestAnimationFrame(tick);
      };
      raf = root.requestAnimationFrame(tick);
    },
    /** One still frame at time t (for checking). */
    still(base, host, t) { stop(); host.innerHTML = layer(); host.querySelector('svg > g').innerHTML = EV[base].frame(t); },
    stop,
  };
})(window);
