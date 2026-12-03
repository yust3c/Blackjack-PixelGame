(function () {
  'use strict';
  const { W, H, BW, wallY, wallScale, sideCols, wallBand, wallLine, floor3d, hash, ease, shaft, vignette, ring } = HD;
  const C = { s0: '#2a2e38', s1: '#4a505e', s2: '#6a7080', s3: '#8a90a0', wh: '#c8c4b8', wh2: '#a8a498', wd0: '#2a1a10', wd1: '#4a2e1a', wd2: '#6a4426', wd3: '#8a5a32', br: '#c9a24a', br2: '#ffd75e', sea0: '#060c16', sea1: '#0c1a2a', sea2: '#14283c', sea3: '#24445a', foam: '#c8dce8' };
  // round-topped window behind the dealer
  const winW = (y) => (y < 8 ? 0 : y < 18 ? 27 * Math.sqrt(Math.max(0, 1 - ((18 - y) / 10) ** 2)) : y < 36 ? 27 : 0);
  function clipWin(p, fn) { p.g.save(); p.g.beginPath(); for (let y = 8; y < 36; y += 0.5) { const w = winW(y); if (w > 0) p.g.rect(96 - w, y, 2 * w, 0.5); } p.g.clip(); fn(); p.g.restore(); }
  function bolt(p, x0, y0, len, seed, c, o) { let x = x0, y = y0; for (let i = 0; i < len; i++) { const nx = x + (hash(i, seed) - 0.5) * 4, ny = y + 1.5; p.line(x, y, nx, ny, c, o, 0.5); if (hash(i, seed + 1) < 0.15) p.line(nx, ny, nx + (hash(i, seed + 2) - 0.5) * 6, ny + 3, c, o * 0.7, 0.5); x = nx; y = ny; } }
  // ---- The Signal: a lamp far out at sea spells B-L-A-C-K-J-A-C-K in morse; each letter appears traced in the fog on the glass
  const MORSE = { B: '-...', L: '.-..', A: '.-', C: '-.-.', K: '-.-', J: '.---' };
  const SIG = (() => { const on = [], done = []; let u = 0; [...'BLACKJACK'].forEach((ch, li) => { [...MORSE[ch]].forEach((m, j) => { const d = m === '-' ? 3 : 1; on.push([u, u + d]); u += d + 1; }); done.push(u - 1); u += 2; }); return { on, done, len: u }; })();
  function signal(p, k, t) {
    const UNIT = 0.105, sec = k * 14.5 - 1.2, un = sec / UNIT;
    const e = ease(k, 0.06, 0.1);
    clipWin(p, () => {
      // a small boat far out on the right, its lamp blinking
      const x = 76, y = 28.5;
      p.rect(x - 4, y, 8, 1.2, '#24343c', e); p.rect(x - 3, y + 1.2, 6, 0.5, '#1a262c', e); p.rect(x - 0.25, y - 5, 0.5, 5, '#24343c', e); p.rect(x - 2, y - 1.5, 3, 1.5, '#2e4048', e); p.rect(x - 4, y, 8, 0.5, '#4a5a64', e);
      const lit = SIG.on.some(([a, b]) => un >= a && un < b);
      if (lit) { p.disc(x, y - 5.5, 1.1, '#c8ffe0', e); p.disc(x, y - 5.5, 3.5, '#9affc8', 0.22 * e); for (let i = 0; i < 6; i++) p.hp(x - 3 + i, y + 2 + (i % 2) * 0.5, '#9affc8', 0.5 * e); }
      else p.hp(x - 0.25, y - 5.75, '#2a5a48', e);
    });
  }
  function signalGlass(p, k) {
    const sec = k * 14.5 - 1.2, un = sec / 0.105, e = ease(k, 0.06, 0.1);
    clipWin(p, () => {
      // condensation on the left pane, letters traced as they are spelled
      p.dith(108.5, 11.5, 14.5, 10.5, '#c8dce8', 0.35 * e); p.rect(108.5, 11.5, 14.5, 10.5, '#c8dce8', 0.08 * e);
      [...'BLACKJACK'].forEach((ch, i) => {
        if (un < SIG.done[i]) return;
        const row = i < 5 ? 0 : 1, col = i < 5 ? i : i - 5;
        const lx = 110.5 + col * 2.25 + row * 1, ly = 13 + row * 4;
        HD.text(p, ch, lx, ly, '#eef8ff', 0.5, 0.9 * e);
        const drip = Math.min(2.5, (un - SIG.done[i]) * 0.04); if (i % 2 === 0) p.rect(lx + 0.5, ly + 2.5, 0.5, drip, '#eef8ff', 0.6 * e);
      });
    });
  }
  const LIGHTHOUSE = {
    id: 'f-lighthouse', name: 'The Lighthouse', stop: 6, place: 'The keeper\'s room',
    pitch: 'A lighthouse on a rock in the middle of a storm. The table stands in the keeper\'s round room under the lamp, and every few seconds the great beam sweeps across the sea and through the room. Old Silas has kept the light, and the cards, for fifty years.',
    looks: [
      ['Room', 'Curved whitewashed stone walls with ship\'s-timber beams, a spiral iron stair climbing to the lamp room with its glow spilling down, shelves of oil cans and lamp glass, a barometer, a ship in a bottle, a chart pinned to the wall, an oilskin coat and sou\'wester on a peg and a lifebuoy.'],
      ['Through the window', 'A black storm sea: rolling waves with foam, rocks breaking the swell, rain driving across, a far ship\'s lights, lightning in the clouds.'],
      ['Corners', 'A pot-bellied stove with a kettle and a glowing grate on the left. A coil of rope, a lobster pot and a crate of lamp oil on the right.'],
      ['Floor', 'Worn planks with a braided rag rug and a trapdoor ring.'],
      ['Ambient', 'The lamp beam sweeping through the room, rain streaming down the glass, waves rolling, far lightning, the stove fire flickering, the hanging lamp swinging, drips from the ceiling.'],
      ['Table', 'Navy felt with brass print, oiled teak rail with brass fittings.'],
    ],
    felt: { felt: '#14305a', line: '#e9d27a' }, rail: { rail: '#7a4a24', light: '#a86a36', dark: '#3a1e0c', metal: '#c9a24a' }, cardBack: '#8a2a22',
    dealer: HD.SILAS, dealerNote: 'Old Silas. Red knit cap, white beard, fifty years on the rock.',
    events: [
      { name: 'Lightning strikes', dur: 1800, shake: true, shakeUntil: 0.3, bg(p, k) { if (k < 0.5) clipWin(p, () => { bolt(p, 112, 8, 18, 7, '#ffffff', k < 0.1 || (k > 0.18 && k < 0.3) ? 1 : 0.4); }); }, fg(p, k) { const f = k < 0.08 ? 1 : k < 0.15 ? 0.2 : k < 0.24 ? 0.8 : Math.max(0, 0.6 - k); p.rect(0, 0, W, H, '#e8f0ff', 0.45 * f); } },
      { name: 'A wave hits the glass', dur: 3000, bg(p, k, st) { st.wave = k; }, fg(p, k) { if (k < 0.18) return; const u = (k - 0.18) / 0.82; clipWin(p, () => { p.rect(66, 8 + u * 30, 60, 30, '#3a6a8a', 0.75 * (1 - u)); for (let i = 0; i < 40; i++) { const x = 68 + hash(i, 1) * 56, y = 8 + u * (20 + hash(i, 2) * 26); p.rect(x, y, 0.5, 2 + hash(i, 3) * 3, C.foam, 0.8 * (1 - u)); } }); }, end(st) { st.wave = null; } },
      { name: 'A ship sounds its horn', dur: 5000, bg(p, k, st, t) { clipWin(p, () => { const x = 60 + k * 50, y = 25; p.rect(x, y, 10, 1.5, '#0a0e14'); p.rect(x + 2, y - 2, 5, 2, '#0a0e14'); p.rect(x + 4, y - 4, 1, 2, '#0a0e14'); [1, 3, 5, 7].forEach((d) => p.hp(x + d + 1, y - 1, '#ffd75e')); p.hp(x + 9.5, y, '#ff3a3a'); if (k > 0.3 && k < 0.7) for (let r = 0; r < 3; r++) { const rr = ((k - 0.3) * 30 + r * 3) % 9; ring(p, x + 4.5, y - 4, rr, '#e8f0ff', 0.5 * (1 - rr / 9)); } }); } },
      { name: 'The Signal', secret: true, dur: 14500, bg(p, k, st, t) { signal(p, k, t); }, fg(p, k) { p.dith(0, 0, W, H, '#3affa0', 0.05 * ease(k, 0.06, 0.1)); signalGlass(p, k); } },
    ],
    room(p, st) {
      p.rect(0, 0, W, H, C.s0);
      // ---- back wall: whitewashed stone blocks
      for (let y = 6; y < 42; y += 3) { const row = (y - 6) / 3; for (let x = 48 - (row % 2) * 3.5; x < 144; x += 7) { const a = Math.max(48, x), b = Math.min(144, x + 6.5); const n = hash(Math.round(x), row); p.rect(a, y, b - a, 2.5, n < 0.4 ? C.wh : n < 0.8 ? '#bcb8ac' : '#d4d0c4'); p.rect(a, y, b - a, 0.5, '#e4e0d4', 0.7); if (n > 0.85) p.rect(a + 1, y + 1, 2, 1, C.s2, 0.5); if (n < 0.12) p.rect(a + 2, y + 0.5, 0.5, 2, '#5a6a50', 0.5); } p.rect(48, y + 2.5, 96, 0.5, C.wh2); }
      // damp streaks
      for (let i = 0; i < 10; i++) { const x = 50 + hash(i, 7) * 92; const L = 3 + hash(i, 8) * 10; p.rect(x, 6, 0.5, L, '#7a8070', 0.35); }
      // window: deep stone reveal, iron mullions
      for (let y = 6; y < 38; y += 0.5) { const w = winW(Math.max(8, y)) + 3; if (y > 36.5) continue; p.rect(96 - w, y, 2 * w, 0.5, C.s2); p.rect(96 - w, y, 1, 0.5, C.s3); p.rect(96 + w - 1, y, 1, 0.5, C.s1); }
      clipWin(p, () => {
        p.vgrad(68, 8, 56, 28, ['#0a0e18', '#121a28', '#1a2434', '#222e3e', '#1a2838']);
        // storm clouds
        for (let i = 0; i < 26; i++) { const x = 66 + hash(i, 1) * 60, y = 9 + hash(i, 2) * 9; p.ell(x, y, 4 + hash(i, 3) * 5, 1.5 + hash(i, 4) * 1.5, i % 3 ? '#1e2836' : '#2a3646'); }
        p.rect(68, 24, 56, 12, C.sea1);
        // rocks
        [[76, 26, 4], [118, 27, 5]].forEach(([x, y, w]) => { p.ell(x, y + 1, w, 2.5, '#0a0c10'); p.ell(x - 0.5, y, w * 0.7, 1.5, '#1a1e26'); });
      });
      p.rect(64, 36, 64, 2, C.s3); p.rect(64, 36, 64, 0.5, '#b8bcc8'); p.rect(64, 37.5, 64, 0.5, C.s0);
      // ---- ceiling: plank boards and beams converging, the lamp-room hatch glow
      HD.ceiling(p, (xw, zw) => { if (((zw * 3) % 1 + 1) % 1 < 0.15) return C.wd0; const pl = Math.floor(xw / 6); return hash(pl, 3) < 0.5 ? C.wd1 : '#3e2614'; });
      p.rect(48, 5, 96, 1, C.wd0);
      // ---- side walls: curved stone with beams, shelves and things
      wallBand(p, BW.top, BW.bottom, (x) => { const k = Math.floor(x / 3.5); return hash(k, 30) < 0.5 ? C.wh : '#bcb8ac'; });
      for (let yb = 9; yb < 42; yb += 3) wallLine(p, yb, C.wh2);
      sideCols((x, xm, s) => { [x, xm].forEach((xx) => { const a = wallY(BW.top, x); const b = wallY(BW.bottom, x); p.rect(xx, a, 0.5, b - a, '#000', 0.1 * (1 - (x / 48))); }); });
      // beams
      [8, 26, 42].forEach((bx) => sideCols((x, xm) => { const a = Math.max(0, wallY(BW.top, x)), b = wallY(BW.bottom, x); [x, xm].forEach((xx) => p.rect(xx, a, 0.5, b - a, x - bx < 0.5 ? C.wd3 : C.wd1)); }, bx, bx + 1.6 * wallScale(bx) * 0.7));
      // wainscot
      wallBand(p, 31, BW.bottom, C.wd1); wallLine(p, 31, C.wd3); wallLine(p, 31.5, C.wd0);
      sideCols((x, xm) => { if (Math.round(x * 2) % 7) return; const a = wallY(32, x), b = wallY(41, x); p.rect(x, a, 0.5, b - a, C.wd0); p.rect(xm, a, 0.5, b - a, C.wd0); });
      // left wall: shelves with oil cans + lamp glass, barometer, ship in a bottle
      [17, 23].forEach((yb) => { wallLine(p, yb, C.wd3, 1, 12, 25); wallLine(p, yb + 0.5, C.wd0, 1, 12, 25); });
      for (let i = 0; i < 6; i++) { const x = 13 + i * 2; const s = wallScale(x); const y = wallY(17, x); const c = ['#8a2a22', '#3a5a3a', '#c9a24a'][i % 3]; p.rect(x, y - 2.4 * s, 1.4 * s, 2.4 * s, c); p.rect(x, y - 2.4 * s, 1.4 * s, 0.5, '#fff', 0.25); p.rect(x + 0.4 * s, y - 3 * s, 0.6 * s, 0.6 * s, '#3a3a40'); }
      for (let i = 0; i < 3; i++) { const x = 14 + i * 3.5; const s = wallScale(x); const y = wallY(23, x); p.ell(x + s, y - 1.6 * s, 1.2 * s, 1.6 * s, '#cfe8f4', 0.6); p.rect(x + 0.4 * s, y - 3.4 * s, 1.2 * s, 0.6 * s, C.br); }
      { const x = 30, s = wallScale(30), y = wallY(16, 30); p.disc(x, y, 2.4 * s, C.br); p.disc(x, y, 1.9 * s, '#f4ecd8'); p.line(x, y, x + 1.2 * s, y - 1 * s, '#20202a', 1); p.rect(x - 0.25, y + 2.4 * s, 0.5, 2 * s, C.br); }
      { const x = 38, s = wallScale(38), y = wallY(23, 38); p.ell(x, y, 3 * s, 1.2 * s, '#a8d8c8', 0.6); p.rect(x + 2.8 * s, y - 0.4 * s, 1.2 * s, 0.8 * s, '#a8d8c8', 0.6); p.rect(x - 1.5 * s, y - 1.8 * s, 0.4, 1.8 * s, '#5a3a22'); p.rect(x - 0.2 * s, y - 2.2 * s, 0.4, 2.2 * s, '#5a3a22'); p.rect(x - 2 * s, y - 1.6 * s, 1.4 * s, 1 * s, '#f4f0e8'); p.rect(x - 0.6 * s, y - 2 * s, 1.4 * s, 1.2 * s, '#f4f0e8'); p.rect(x - 2.4 * s, y + 0.2 * s, 4.6 * s, 0.6 * s, '#6a3a1e'); p.rect(x - 2 * s, y + 0.9 * s, 4.4 * s, 0.5, C.wd0); }
      // right wall: chart pinned up, coat + sou'wester, lifebuoy
      { const xb = 14, s = wallScale(xb), y = wallY(12, xb), x = W - xb - 6 * s; p.rect(x, y, 7 * s, 7 * s, '#e8dcb8'); p.rect(x, y, 7 * s, 0.5, '#fff8e0'); p.rect(x + 1 * s, y + 2 * s, 2.5 * s, 2 * s, '#a8c8d8'); p.line(x + 1 * s, y + 5 * s, x + 6 * s, y + 1.5 * s, '#8a2a22', 0.8); p.ell(x + 4.5 * s, y + 4.5 * s, 1.2 * s, 0.8 * s, '#c8b888'); [[0, 0], [6.5, 0], [0, 6.5], [6.5, 6.5]].forEach(([dx, dy]) => p.hp(x + dx * s, y + dy * s, '#d8323a')); }
      { const xb = 33, s = wallScale(xb), y = wallY(15, xb), x = W - xb; p.rect(x - 0.5, y, 1, 1, C.br); p.rect(x - 2.2 * s, y + 0.8, 4.4 * s, 9 * s, '#e8b020'); p.rect(x - 2.2 * s, y + 0.8, 0.8 * s, 9 * s, '#c89010'); p.rect(x - 0.3, y + 1.5, 0.6, 8 * s, '#a87a10'); p.ell(x, y - 0.5, 2.8 * s, 1 * s, '#e8b020'); p.ell(x, y - 1.2 * s, 1.6 * s, 1.2 * s, '#e8b020'); }
      { const xb = 43, s = wallScale(xb), y = wallY(22, xb), x = W - xb; p.disc(x, y, 3 * s, '#f4f0e8'); p.disc(x, y, 1.6 * s, C.wh); for (let a = 0; a < 4; a++) { const ang = a * Math.PI / 2 + 0.785; p.line(x + Math.cos(ang) * 1.6 * s, y + Math.sin(ang) * 1.6 * s, x + Math.cos(ang) * 3 * s, y + Math.sin(ang) * 3 * s, '#d8323a', 1, 1); } ring(p, x, y, 3 * s, '#8a8a80'); }
      // spiral stair rising on the left behind the shelves (iron)
      for (let i = 0; i < 12; i++) { const y = 41 - i * 3.2; const a = i * 0.7; const x = 4 + Math.cos(a) * 3.5; p.rect(x - 2.5, y, 5, 0.8, '#2a2e36'); p.rect(x - 2.5, y, 5, 0.4, '#5a6070'); }
      p.rect(3.5, 0, 1, 42, '#1a1e26');
      // ---- floor: worn planks, braided rug, trapdoor
      floor3d(p, (xw, zw, x, y) => {
        const pl = Math.floor(xw / 5); if (Math.abs(xw / 5 - Math.round(xw / 5)) < 0.05) return C.wd0;
        const n = hash(pl, Math.floor(zw * 7 + hash(pl, 2) * 3)); const g = hash(Math.round(x * 2), Math.round(y)) < 0.08;
        return g ? C.wd1 : n < 0.35 ? C.wd1 : n < 0.8 ? C.wd2 : '#5a3820';
      });
      for (let r = 0; r < 12; r++) { const rx = 62 - r * 4.6, ry = 10.5 - r * 0.8; p.ell(96, 96, rx, ry, ['#8a3a2a', '#3a5a7a', '#c8b078', '#5a4a3a'][r % 4]); for (let a = 0; a < Math.PI * 2; a += 0.05) if (Math.floor(a * 20) % 2) p.hp(96 + Math.cos(a) * rx, 96 + Math.sin(a) * ry, '#000', 0.25); }
      { const x = 22, y = 98; p.rect(x, y, 14, 7, '#3e2614'); p.rect(x, y, 14, 0.5, C.wd3); p.rect(x, y + 6.5, 14, 0.5, C.wd0); [2, 7, 12].forEach((d) => p.rect(x + d, y, 0.5, 7, C.wd0)); ring(p, x + 10, y + 3.5, 1.3, '#5a5a60'); }
      // ---- left corner: pot-bellied stove
      { const x = 12, y = 66;
        p.rect(x - 0.5, 0, 2, y - 18, '#1a1a1e'); p.rect(x - 0.5, 0, 0.5, y - 18, '#4a4a54');
        p.rect(x - 4, y - 18, 9, 2, '#26262c'); p.ell(x, y - 6, 8, 10, '#1e1e24'); p.ell(x - 2, y - 7, 4, 7, '#2e2e36'); p.rect(x - 9, y - 1, 18, 2, '#2a2a30'); p.rect(x - 9, y - 1, 18, 0.5, '#5a5a64');
        p.rect(x - 7, y + 1, 1.5, 6, '#1a1a1e'); p.rect(x + 5.5, y + 1, 1.5, 6, '#1a1a1e');
        st.grate = [x - 4, y - 7, 8, 5];
        p.rect(x - 4.5, y - 7.5, 9, 6, '#3a3a44');
        // kettle on top
        p.ell(x, y - 18.5, 4, 2.5, '#5a6a7a'); p.ell(x - 1, y - 19, 2, 1.2, '#8a9aaa'); p.rect(x + 3.5, y - 20, 2.5, 0.8, '#5a6a7a'); p.line(x - 2.5, y - 21, x + 2.5, y - 21, '#2a2e36', 1); p.rect(x - 2.5, y - 21, 0.5, 1.5, '#2a2e36'); p.rect(x + 2, y - 21, 0.5, 1.5, '#2a2e36');
        p.rect(x + 10, y + 2, 5, 6, '#4a2e1a'); for (let k = 0; k < 4; k++) p.ell(x + 12.5, y + 1.5 - k * 1.2, 2.4, 0.8, k % 2 ? '#6a4426' : '#8a5a32'); // log basket
      }
      // ---- right corner: rope coil, lobster pot, oil crate
      { const x = W - 22, y = 72;
        p.rect(x, y - 8, 12, 10, '#6a4426'); p.rect(x, y - 8, 12, 0.5, C.wd3); p.rect(x, y - 3, 12, 0.5, C.wd0); HD.text(p, 'OIL', x + 3, y - 6.5, '#e8dcb8', 0.6);
        p.ell(x + 16, y - 2, 6, 6, '#3a2a1a'); for (let k = 0; k < 6; k++) { p.ell(x + 16, y - 4 + k * 0.4, 6 - k * 0.5, 4.5 - k * 0.4, '#4a3a24'); for (let a = 0; a < 6.28; a += 0.12) p.hp(x + 16 + Math.cos(a) * (6 - k * 0.5), y - 4 + k * 0.4 + Math.sin(a) * (4.5 - k * 0.4), '#2a1a10'); }
        for (let r = 0; r < 4; r++) ring(p, x + 4, y + 6, 6 - r, r % 2 ? '#c8b078' : '#a89058'); p.disc(x + 4, y + 6, 2, '#5a4a2a');
      }
    },
    bg(p, t, st) {
      clipWin(p, () => {
        // rolling waves in three rows
        for (let row = 0; row < 4; row++) { const y0 = 24 + row * 3; const sp = 1 + row * 0.6; for (let x = 68; x < 124; x += 0.5) { const h = Math.sin(x / (3 + row) - t * sp) * (0.6 + row * 0.4) + Math.sin(x / 1.7 + t * 2) * 0.3; p.rect(x, y0 + h, 0.5, 3.5, [C.sea2, C.sea3, '#1a3448', C.sea2][row]); if (Math.sin(x / (3 + row) - t * sp) > 0.85) p.hp(x, y0 + h, C.foam); } }
        // spray on the rocks
        [[76, 25], [118, 26]].forEach(([x, y], i) => { const ph = (t * 0.7 + i * 0.5) % 1; if (ph < 0.4) for (let k = 0; k < 6; k++) p.hp(x - 3 + k * 1.2, y - Math.sin(ph / 0.4 * Math.PI) * (2 + k % 3), '#e8f0f8', 0.8); });
        // far ship lights
        p.hp(106 + Math.sin(t * 0.2) * 2, 23.5, '#ffd75e'); p.hp(107 + Math.sin(t * 0.2) * 2, 23.5, '#ff4a3a', Math.sin(t * 3) > 0 ? 1 : 0.2);
        // lightning far away
        const ph = t % 7; if (ph < 0.15 || (ph > 0.25 && ph < 0.32)) { p.rect(68, 8, 56, 14, '#c8d8f0', 0.25); bolt(p, 74 + (Math.floor(t / 7) % 3) * 14, 9, 7, Math.floor(t / 7), '#e8f0ff', 0.8); }
        // the beam sweeping over the sea
        const a = (t * 0.6) % (Math.PI * 2); const bx = 96 + Math.cos(a) * 60; if (Math.sin(a) > 0) shaft(p, 96, 97, 6, bx - 10, bx + 10, 30, '#fff4c0', 0.22 * Math.sin(a));
        if (st.wave != null && st.wave < 0.2) { const u = st.wave / 0.2; p.rect(68, 36 - u * 28, 56, u * 28, '#2a5a7a', 0.9); for (let x = 68; x < 124; x += 0.5) p.hp(x, 36 - u * 28 + Math.sin(x) * 0.5, C.foam); }
        // rain streaks on the glass
        for (let i = 0; i < 40; i++) { const x = 68 + hash(i, 1) * 56 + ((t * 6) % 2); const y = 8 + ((t * (14 + hash(i, 2) * 8) + hash(i, 3) * 28) % 28); p.rect(x, y, 0.5, 1.5, '#9ab8d0', 0.55); }
        for (let i = 0; i < 8; i++) { const x = 70 + hash(i, 5) * 52, y = 8 + ((t * 2 + hash(i, 6) * 28) % 28); p.rect(x, y, 0.5, 2.5, '#c8dcec', 0.5); p.hp(x, y + 2.5, '#ffffff', 0.7); }
      });
      // iron frame (drawn over the sea and the rain on the glass) on top of the glass
      p.g.save(); clipWin(p, () => { [80, 96, 112].forEach((x) => p.rect(x - 0.5, 8, 1, 28, '#1a1e26')); [18, 27].forEach((y) => p.rect(69, y - 0.5, 54, 1, '#1a1e26')); }); p.g.restore();
      for (let a = 0; a <= Math.PI; a += 0.01) { p.hp(96 - Math.cos(a) * 27.5, 18 - Math.sin(a) * 10.3, '#1a1e26'); p.hp(96 - Math.cos(a) * 28, 18 - Math.sin(a) * 10.6, '#1a1e26'); }
      // stove grate fire
      if (st.grate) { const [x, y, w, h] = st.grate; p.rect(x, y, w, h, '#3a0a04'); for (let i = 0; i < w * 2; i++) { const fh = h * (0.4 + 0.5 * Math.abs(Math.sin(t * 7 + i * 1.3))); p.rect(x + i * 0.5, y + h - fh, 0.5, fh, i % 3 ? '#e8602a' : '#ffb040'); p.hp(x + i * 0.5, y + h - 0.5, '#ffe08a'); } for (let k = 0; k < 4; k++) p.rect(x + 1 + k * 2, y, 0.5, h, '#1e1e24'); }
      // steam from the kettle
      for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i * 0.2) % 1; p.disc(16 + ph * 3 + Math.sin(t * 2 + i) * 0.8, 46 - ph * 10, 0.6 + ph * 1.2, '#d8dce4', 0.45 * (1 - ph)); }
      // hanging oil lamp
      { const sw = Math.sin(t * 1.1) * 1.4; const x = 72 + sw, y = 13; p.line(72, 0, x, y - 2, '#2a2e36', 1, 0.5); p.rect(x - 1.5, y - 2, 3, 1, C.br); p.ell(x, y + 1, 2, 2.5, '#fff0c0', 0.8); p.rect(x - 0.5, y, 1, 1.5, '#ffd75e'); p.rect(x - 2, y + 3.5, 4, 1, C.br); }
      // drip from the ceiling
      { const ph = (t * 0.8) % 1; p.rect(132, 6 + ph * 34, 0.5, 1, '#9ab8d0', 0.8); }
    },
    fg(p, t, st) {
      // the beam sweeps through the room
      const a = (t * 0.6) % (Math.PI * 2); const s = Math.sin(a);
      if (s < -0.2) { const x = 96 - Math.cos(a) * 150; const o = (-s - 0.2) * 0.22; shaft(p, 96 - 4, 96 + 4, 0, x - 26, x + 26, H, '#fff4c0', o); }
      // stove glow on the floor
      p.dith(2, 62, 22, 10, '#ff8a3a', 0.12 + Math.sin(t * 9) * 0.03);
      if (st.signal) { const code = '1011011101000101'; if (code[Math.floor(t * 5) % code.length] === '1') p.dith(0, 0, W, H, '#9affc8', 0.05 * st.signal); }
    },
    over(p) { vignette(p, '#04060c', 1); },
  };
  HD.SCENES.push(LIGHTHOUSE);
})();
