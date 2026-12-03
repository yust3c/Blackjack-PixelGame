(function () {
  'use strict';
  const { W, H, BW, T3, wallY, wallScale, sideCols, wallBand, wallLine, floor3d, hash, ease, shaft, vignette, text } = HD;
  const C = { wd: '#24110a', w1: '#3e1f0e', w2: '#5a2e16', w3: '#6e3a1c', w4: '#8a4c26', w5: '#a8622e', g: '#c9a24a', g2: '#ffd75e', g3: '#fff0c0', gd: '#7a5a24', v1: '#5a1018', v2: '#7a1a26', v3: '#9a2a36', sky: '#0b1130' };
  const WINS = [[2.5, 12.5], [16.5, 26], [29.5, 37], [39.5, 45]];
  const WIN_T = 12, WIN_B = 25;
  const inWin = (x) => WINS.some(([a, b]) => x >= a && x < b);
  // world position along the train for a side-wall column (bigger = closer to the camera)
  const along = (x) => 60 * (1 - 1 / wallScale(x + 0.25));

  function lamp(p, x, y, sw) {
    const lx = x + sw;
    p.rect(x, 0, 0.5, y - 3, C.gd); p.line(x, y - 3, lx, y - 1, C.g, 1);
    p.rect(lx - 2.5, y - 1.5, 5, 1, C.g); p.rect(lx - 2.5, y - 1.5, 5, 0.5, C.g3, 0.6);
    p.rect(lx - 3, y - 0.5, 6, 3, '#f0b860'); p.rect(lx - 3, y - 0.5, 1, 3, '#c07a30'); p.rect(lx + 2, y - 0.5, 1, 3, '#d8963e');
    p.rect(lx - 2, y, 2, 2, C.g3); p.rect(lx - 3, y + 2.5, 6, 0.5, C.g); p.hp(lx - 0.5, y + 3, C.g2);
  }
  function teacup(p, x, y, j) { p.rect(x, y - j, 2.5, 2, '#fbf6e6'); p.rect(x, y - j, 2.5, 0.5, '#c8c2ae'); p.rect(x + 2.5, y + 0.5 - j, 0.5, 1, '#fbf6e6'); p.rect(x - 0.5, y + 2, 3.5, 0.5, '#e8e0d0'); p.hp(x + 0.5, y + 1 - j, '#2a4a8a'); }

  const TRAIN = {
    id: 'f-train', name: 'Midnight Express', stop: 1, place: 'The dining car',
    pitch: 'The Circuit starts on an overnight train. The dining car has been cleared for one table, brass lamps sway with the rails, and the countryside rushes past in the dark. Conductor Otto punches your ticket before every tournament.',
    looks: [
      ['Room', 'A mahogany dining car seen down its length: clerestory roof with lit glass panes, marquetry panels, brass luggage racks with suitcases and hat boxes, curtained windows, velvet banquettes, a red diamond runner, and the door to the next car with a glowing round window and the route board above it.'],
      ['Through the windows', 'A moonlit valley with three layers rushing past at different speeds: far mountains, hills with farmhouse windows, then telegraph poles and sagging wires right at the glass. Steam from the engine drifts by.'],
      ['Corners', 'Two laid dining tables at the window, white cloths, pink-shaded lamps, a champagne bucket and a tea set.'],
      ['Ambient', 'Three-speed parallax outside, swaying lamps, the carriage rocking, curtain tassels, smoke puffs, the cups trembling on every rail joint.'],
      ['Table', 'Bottle-green felt with gold print, padded mahogany rail with brass studs.'],
    ],
    felt: { felt: '#1f5a3a', line: '#e9d27a' }, rail: { rail: '#6a3a1e', light: '#9a5a2c', dark: '#3a1d0c', metal: '#c9a24a' }, cardBack: '#1e2a4a',
    dealer: HD.OTTO, dealerNote: 'Conductor Otto. Forty years on the same line, still punches every ticket by hand.',
    events: [
      { name: 'Into a tunnel', dur: 3600,
        bg(p, k, st) { st.tunnel = ease(k, 0.12, 0.15); },
        fg(p, k) { const e = ease(k, 0.12, 0.15); p.rect(0, 0, W, H, '#05030a', 0.55 * e); const fl = Math.floor(k * 40) % 7 === 0; if (!fl) [64, 128].forEach((x) => p.dith(x - 8, 13, 16, 10, '#ffd75e', 0.25 * e)); },
        end(st) { st.tunnel = 0; } },
      { name: 'The whistle blows', dur: 3400,
        bg(p, k, st) { st.steam = Math.sin(Math.min(1, k * 1.3) * Math.PI); },
        top(p, k) { if (k < 0.5) { const e = ease(k / 0.5, 0.1, 0.3); HD.text(p, 'WOOO', 88, 3 - k * 4, '#fbf6e6', 1, 0.0 * e); } },
        end(st) { st.steam = 0; } },
      { name: 'The cups rattle', dur: 2000, shake: true, shakeUntil: 0.7, bg(p, k, st) { st.cup = Math.floor(k * 24) % 2 ? 0.5 : 0; st.rock = Math.sin(k * 50) * 0.5; }, end(st) { st.cup = 0; st.rock = 0; } },
      { name: 'Ghost Train', secret: true, dur: 7500,
        bg(p, k, st) { st.ghost = ease(k, 0.12, 0.15); st.ghostK = k; },
        fg(p, k) { const e = ease(k, 0.12, 0.15); p.rect(0, 0, W, H, '#7affc8', 0.06 * e); },
        end(st) { st.ghost = 0; } },
    ],

    room(p, st) {
      p.rect(0, 0, W, H, C.wd);
      // ---- ceiling: clerestory roof, ribs running to the vanishing point
      HD.ceilingFill(p, '#1a0c06');
      sideCols((x, xm) => { const y = wallY(BW.top, x); for (let r = 0; r < 3; r++) { const yy = y * (0.35 + r * 0.22); p.rect(x, yy, 0.5, 0.5, C.w2); p.rect(xm, yy, 0.5, 0.5, C.w2); } });
      p.rect(BW.x0, 0, BW.x1 - BW.x0, BW.top, '#2a1408');
      p.rect(70, 0, 52, 4.5, '#140a06'); for (let x = 71; x < 121; x += 5) { p.rect(x, 0.5, 4, 3, '#2a3a5a'); p.rect(x, 0.5, 4, 0.5, '#4a6a9a'); p.rect(x + 0.5, 1, 1, 2, '#6a8aba', 0.5); }
      p.rect(70, 4.5, 52, 0.5, C.g); p.rect(48, 5.5, 96, 0.5, C.gd);
      for (let i = 0; i < 9; i++) { const x0 = 6 + i * 22; p.line(x0 < 96 ? Math.max(0, x0) : x0, 0, 96 + (x0 - 96) * 0.5, BW.top, '#140a06'); }

      // ---- back wall: the end of the car
      p.rect(BW.x0, BW.top, 96, 36, C.w3);
      p.rect(BW.x0, BW.top, 96, 1, C.w1);
      // marquetry panels either side of the door
      [[50, 30], [112, 30]].forEach(([x0, w]) => {
        for (let k = 0; k < 2; k++) {
          const x = x0 + k * (w / 2), pw = w / 2 - 1.5;
          p.rect(x, 9, pw, 19, C.w2); p.rect(x, 9, pw, 0.5, C.g, 0.7); p.rect(x, 27.5, pw, 0.5, C.w1); p.rect(x, 9, 0.5, 19, C.g, 0.5); p.rect(x + pw - 0.5, 9, 0.5, 19, C.w1);
          p.rect(x + 1.5, 10.5, pw - 3, 16, C.w3); for (let gy = 11; gy < 26; gy += 1) if (hash(gy, x) < 0.5) p.rect(x + 1.5, gy, pw - 3, 0.5, C.w4, 0.25);
          const mx = x + pw / 2, my = 18.5; // inlaid diamond
          for (let r = 0; r < 4; r++) { p.rect(mx - r, my - 3 + r, 2 * r + 0.5, 0.5, C.gd); p.rect(mx - r, my + 3 - r, 2 * r + 0.5, 0.5, C.gd); }
          p.rect(mx - 1, my - 0.5, 2.5, 1.5, C.w5); p.hp(mx, my, C.g2);
        }
      });
      // dado rail and lower panels
      p.rect(BW.x0, 30, 96, 1, C.g); p.rect(BW.x0, 30, 96, 0.5, C.g3, 0.5); p.rect(BW.x0, 31, 96, 0.5, '#000', 0.4);
      p.rect(BW.x0, 31, 96, 11, C.w1); for (let x = 50; x < 144; x += 6) { p.rect(x, 33, 4.5, 7, C.w2); p.rect(x, 33, 4.5, 0.5, C.w4); p.rect(x, 39.5, 4.5, 0.5, C.wd); }
      // sconces
      [62, 130].forEach((x) => { p.rect(x - 0.5, 14, 1.5, 4, C.g); p.rect(x - 2, 11, 4.5, 3, '#f0b860'); p.rect(x - 2, 11, 4.5, 0.5, C.g3); p.rect(x - 2, 13.5, 4.5, 0.5, C.g); p.rect(x - 1, 11.5, 2, 2, C.g3); });
      // door
      p.rect(83, 8, 26, 34, C.w1); p.rect(84, 9, 24, 33, C.g); p.rect(85, 10, 22, 32, C.w2);
      p.rect(85, 10, 22, 0.5, C.w4); p.rect(85.5, 26, 9.5, 13, C.w3); p.rect(97, 26, 9.5, 13, C.w3);
      [85.5, 97].forEach((x) => { p.rect(x, 26, 9.5, 0.5, C.w4); p.rect(x + 1, 27, 7.5, 11, C.w2); p.rect(x + 1, 38, 7.5, 0.5, C.w4, 0.6); });
      p.disc(96, 17.5, 6, C.g); p.disc(96, 17.5, 5, '#3a2210');
      p.disc(96, 17.5, 4.5, '#ffb050'); p.disc(96, 18.5, 3.5, '#f09a3a'); p.rect(91.5, 20, 9, 2.5, '#c06a28');
      p.rect(93, 14, 1, 7, '#3a2210', 0.5); p.rect(98, 14, 1, 7, '#3a2210', 0.5); p.rect(94.5, 15.5, 1.5, 4, '#2a1808', 0.6); // a figure in the far corridor
      p.disc(94.5, 15.5, 1.2, C.g3, 0.7);
      p.rect(103, 28, 2, 1, C.g2); p.rect(103, 29, 0.5, 2, C.g); p.rect(89, 39, 14, 1, C.g, 0.7);
      // route board above the door
      p.rect(80, 2.5, 32, 5, '#1a0e08'); p.rect(80, 2.5, 32, 0.5, C.g); p.rect(80, 7, 32, 0.5, C.g);
      HD.text(p, 'EXPRESS', 82.5, 3.5, C.g2, 0.6);
      // clock
      p.disc(73, 9.5, 2.5, C.g); p.disc(73, 9.5, 2, '#fbf6e6'); p.rect(73, 8, 0.5, 1.5, '#20202a'); p.rect(73, 9.5, 1.5, 0.5, '#20202a');

      // ---- side walls: upper panels, windows, luggage racks, wainscot
      wallBand(p, BW.top, 30, (x) => (hash(Math.floor(x / 1.5), 2) < 0.5 ? C.w3 : '#663519'));
      wallBand(p, 30, 31, C.g); wallBand(p, 30, 30.5, C.g3, 0, 48, 0.4);
      wallBand(p, 31, BW.bottom, C.w1);
      sideCols((x, xm, s) => { if (Math.round(x * 2) % 9 < 1) { const a = wallY(32, x), b = wallY(41, x); p.rect(x, a, 0.5, b - a, C.wd); p.rect(xm, a, 0.5, b - a, C.wd); } });
      // marquetry pilasters between windows
      sideCols((x, xm) => { if (inWin(x)) return; const a = wallY(13, x), b = wallY(24, x); const m = (a + b) / 2; p.rect(x, m - 0.5, 0.5, 1, C.gd); p.rect(xm, m - 0.5, 0.5, 1, C.gd); });
      // windows: frame, sky (static part)
      st.sky = [];
      WINS.forEach(([a, b]) => {
        sideCols((x, xm, s) => {
          const t0 = wallY(WIN_T, x), t1 = wallY(WIN_B, x);
          [x, xm].forEach((xx) => {
            const hgt = t1 - t0;
            p.rect(xx, t0, 0.5, hgt * 0.4, '#0b1130'); p.rect(xx, t0 + hgt * 0.4, 0.5, hgt * 0.6, '#15204a');
            p.dith(xx, t0 + hgt * 0.32, 0.5, hgt * 0.16, '#15204a', 1, (Math.round(x * 2)) & 1);
            if (hash(Math.round(x * 2), 41) < 0.18) p.hp(xx, t0 + hash(Math.round(x * 2), 7) * hgt * 0.45, '#fbf6e6', 0.5 + hash(Math.round(x * 2), 8) * 0.5);
          });
        }, a, b);
        // brass frames, rounded top corners
        [a - 0.5, b].forEach((x) => { const t0 = wallY(WIN_T - 0.5, x), t1 = wallY(WIN_B + 0.5, x); [x, W - 0.5 - x].forEach((xx) => p.rect(xx, t0, 0.5, t1 - t0, C.g)); });
        sideCols((x, xm) => { [[WIN_T - 0.5, C.g], [WIN_T, C.gd], [WIN_B, C.g], [WIN_B + 0.5, C.gd]].forEach(([yb, c]) => { const y = wallY(yb, x); p.rect(x, y, 0.5, 0.5, c); p.rect(xm, y, 0.5, 0.5, c); }); }, a - 0.5, b + 0.5);
      });
      // the moon sits in the far left window
      const mw = WINS[3]; const mx = (mw[0] + mw[1]) / 2, my = wallY(15, mx);
      p.disc(mx, my, 1.6, '#fff6d8'); p.disc(mx + 0.6, my - 0.4, 1.1, '#15204a', 0.0); p.hp(mx - 0.5, my, '#e0d6b0');
      p.disc(W - 0.5 - mx, my, 1.6, '#fff6d8'); p.hp(W - 1 - mx + 0.5, my, '#e0d6b0');
      // luggage racks: brass rods with goods on top
      wallLine(p, 9.5, C.g); wallLine(p, 10, C.gd); wallLine(p, 8, C.g, 0.6);
      sideCols((x, xm) => { if (Math.round(x * 2) % 7) return; const a = wallY(8, x), b = wallY(10, x); p.rect(x, a, 0.5, b - a, C.gd); p.rect(xm, a, 0.5, b - a, C.gd); });
      [[4, 4.5, 2.4, '#7a2a22', 1], [13, 3, 2.2, '#2a4a6a', 0], [22, 3.5, 1.9, '#5a4a2a', 1], [33, 2.5, 1.5, '#3a5a3a', 0], [40, 2, 1.3, '#6a3a5a', 1]].forEach(([x, w, s, c, strap]) => {
        const y = wallY(8, x); const ww = w * s * 0.9, hh = 1.6 * s;
        [x, W - x - ww].forEach((xx) => { p.rect(xx, y - hh, ww, hh, c); p.rect(xx, y - hh, ww, 0.5, '#fff', 0.2); p.rect(xx, y - 0.5, ww, 0.5, '#000', 0.4); if (strap) p.rect(xx + ww * 0.3, y - hh, 0.5, hh, '#3a2a1a'); p.rect(xx + ww * 0.45, y - hh - 0.5, ww * 0.12 + 0.5, 0.5, '#2a1a10'); });
      });
      [[8.5, 1.4], [28, 1.0]].forEach(([x, r]) => { const y = wallY(8, x); [x, W - x].forEach((xx) => { p.ell(xx, y - r * 1.4, r * 1.6, r * 1.3, '#c8b088'); p.rect(xx - r * 1.6, y - r * 1.6, r * 3.2, 0.5, '#7a2a22'); }); });
      // wall sconces between windows
      [14.5, 28, 38.2].forEach((x) => { const y = wallY(17, x), s = wallScale(x); [x, W - x].forEach((xx) => { p.rect(xx - 0.25, y, 0.5, 2 * s, C.g); p.rect(xx - s, y - 1.6 * s, 2 * s, 1.6 * s, '#f0b860'); p.rect(xx - s, y - 1.6 * s, 2 * s, 0.5, C.g3); p.hp(xx - 0.25, y - s, C.g3); }); });

      // ---- floor: wooden boards, red runner with a diamond pattern and brass edging
      floor3d(p, (xw, zw, x, y) => {
        const ax = Math.abs(xw);
        if (ax < 26) {
          if (ax > 25) return C.g; if (ax > 24) return '#3a0a10';
          const u = ((xw % 8) + 8) % 8, v = ((zw * 18) % 2 + 2) % 2;
          const dd = Math.abs(u - 4) / 4 + Math.abs(v - 1);
          if (Math.abs(dd - 0.9) < 0.12) return '#c9a24a';
          if (dd < 0.45) return '#8a2a2a';
          return ax > 21 ? '#5a1414' : '#6a1a1a';
        }
        const pl = Math.floor(xw / 6); if (Math.abs(xw / 6 - Math.round(xw / 6)) < 0.04) return C.wd;
        const n = hash(pl, Math.floor(zw * 6));
        return n < 0.3 ? C.w1 : n < 0.8 ? C.w2 : '#4e2812';
      });
      // banquettes along the lower side walls (velvet backs with buttons)
      sideCols((x, xm, s) => {
        if (x > 46) return; const a = wallY(32, x), b = wallY(40, x);
        const tone = Math.round(x * 2) % 10 < 1 ? C.v1 : C.v2;
        [x, xm].forEach((xx) => { p.rect(xx, a, 0.5, b - a, tone); p.rect(xx, a, 0.5, 0.5, C.v3); p.rect(xx, b - 0.5, 0.5, 0.5, '#2a0608'); });
        if (Math.round(x * 2) % 10 === 5) { const m = wallY(36, x); p.hp(x, m, C.g); p.hp(xm, m, C.g); }
      }, 0, 47);

      // ---- near corners: laid dining tables at the window
      [0, 1].forEach((side) => {
        const fx = (x) => (side ? W - x : x);
        const R = (x, y, w, h, c, o) => p.rect(side ? W - x - w : x, y, w, h, c, o);
        R(0, 66, 22, 14, '#000', 0.25);
        R(0, 54, 21, 3, '#fbf6e6'); R(0, 54, 21, 0.5, '#ffffff'); R(0, 57, 21, 9, '#e8e0d0'); for (let k = 2; k < 21; k += 4) R(k, 57, 1, 9, '#c8c2ae', 0.6); R(0, 65.5, 21, 0.5, '#a8a090');
        R(0, 66, 21, 10, C.w1); R(19, 66, 2, 10, C.wd);
        // lamp with a pink shade
        R(14, 45, 1, 9, C.g); R(11.5, 41, 6, 4.5, '#e88a9a'); R(11.5, 41, 6, 0.5, '#ffc0c8'); R(12, 45, 5, 0.5, '#b85a6a'); R(13.5, 44, 2, 1, '#fff0c0'); R(12.5, 53.5, 4, 0.5, C.g);
        if (!side) { // champagne bucket
          R(3, 49, 6, 5, '#c8ccd4'); R(3, 49, 6, 0.5, '#fff'); R(3, 51, 6, 0.5, '#8a8e98'); R(5, 43, 1.5, 6, '#1e3a24'); R(5, 42, 1.5, 1, C.g); R(4, 48.5, 4, 1, '#eef2f6');
          R(10, 49.5, 1, 4, '#fbf6e6', 0.7); R(9.5, 48.5, 2, 1, '#fbf6e6', 0.6);
        } else { // teapot
          R(4, 49, 5, 4.5, '#eef2f6'); R(4, 49, 5, 0.5, '#ffffff'); R(5.5, 48, 2, 1, '#eef2f6'); R(2.5, 50, 1.5, 0.5, '#eef2f6'); R(9, 50, 1, 2, '#eef2f6'); R(4, 51, 5, 0.5, '#2a4a8a', 0.6);
        }
        R(0, 53.5, 21, 0.5, '#000', 0.15);
      });
    },

    bg(p, t, st) {
      const rock = (st.rock || 0) + Math.sin(t * 9) * 0.15 * (Math.sin(t * 1.3) > 0.7 ? 1 : 0);
      // ---- outside: three parallax layers inside each window column
      const dark = st.tunnel || 0;
      sideCols((x, xm, s) => {
        if (!inWin(x)) return;
        const t0 = wallY(WIN_T, x), t1 = wallY(WIN_B, x), hgt = t1 - t0; const L = along(x);
        const farH = 0.5 + 0.12 * Math.sin((L * 0.25 + t * 0.6) * 0.6) + 0.05 * Math.sin((L * 0.25 + t * 0.6) * 1.9);
        const midP = L * 0.6 + t * 3.2; const midH = 0.68 + 0.08 * Math.sin(midP * 0.33) + 0.04 * Math.sin(midP * 1.1);
        const nearP = L + t * 14;
        [x, xm].forEach((xx) => {
          p.rect(xx, t0 + hgt * farH, 0.5, hgt * (1 - farH), '#1a2a4a');
          p.hp(xx, t0 + hgt * farH, '#3a5a7a', 0.8);
          p.rect(xx, t0 + hgt * midH, 0.5, hgt * (1 - midH), '#0e1a1c');
          p.hp(xx, t0 + hgt * midH, '#2a4a4a');
          const mi = Math.floor(midP / 7); if (hash(mi, 5) < 0.35 && ((midP % 7) + 7) % 7 < 0.6) p.hp(xx, t0 + hgt * (midH + 0.08), '#ffd75e');
          p.rect(xx, t0 + hgt * 0.9, 0.5, hgt * 0.1, '#070c0c');
          // telegraph poles + sagging wires right at the glass
          const ph = ((nearP % 16) + 16) % 16;
          if (ph < 1.2 * s) { p.rect(xx, t0, 0.5, hgt, '#05070a'); if (ph < 0.6) p.hp(xx, t0 + hgt * 0.14, '#3a3020'); }
          else { const sag = Math.sin((ph / 16) * Math.PI) * 0.06; p.hp(xx, t0 + hgt * (0.16 + sag), '#05070a', 0.9); p.hp(xx, t0 + hgt * (0.22 + sag), '#05070a', 0.7); }
          if (st.steam) { const sp = L * 0.8 + t * 9; const v = Math.sin(sp * 0.5) * 0.5 + 0.5; if (v > 0.35) p.dith(xx, t0, 0.5, hgt * (0.55 * v * st.steam + 0.1), '#d8dde6', 0.9 * st.steam, ((Math.round(xx * 2)) + Math.round(t * 12)) & 1); }
          else { const sp = L * 0.8 + t * 6; const v = Math.sin(sp * 0.35) * Math.sin(t * 0.4 + L * 0.05); if (v > 0.75) p.dith(xx, t0, 0.5, hgt * 0.22, '#9aa2b0', 0.5, (Math.round(xx * 2)) & 1); }
          if (st.ghost) {
            const gp = L * 0.9 + st.ghostK * 50; const car = ((gp % 18) + 18) % 18;
            if (car > 1) { p.rect(xx, t0 + hgt * 0.3, 0.5, hgt * 0.55, '#1a4a3a', 0.85 * st.ghost); if (car % 4 > 1 && car % 4 < 3.4) { p.rect(xx, t0 + hgt * 0.38, 0.5, hgt * 0.2, '#b8ffd8', 0.9 * st.ghost); if (car % 4 > 2 && car % 4 < 2.8) p.rect(xx, t0 + hgt * 0.42, 0.5, hgt * 0.16, '#2a6a4a', st.ghost); } }
            else p.rect(xx, t0 + hgt * 0.35, 0.5, hgt * 0.5, '#0a2a20', 0.7 * st.ghost);
          }
          if (dark) p.rect(xx, t0, 0.5, hgt, '#030204', dark * 0.95);
        });
      });
      // curtains on every window (over the glass edges) with tassels that swing
      WINS.forEach(([a, b], wi) => {
        sideCols((x, xm, s) => {
          const t0 = wallY(WIN_T - 0.5, x), t1 = wallY(WIN_B + 1, x);
          const fold = Math.floor((x - a) * 2) % 3 === 0;
          [x, xm].forEach((xx) => { p.rect(xx, t0, 0.5, t1 - t0, fold ? C.v1 : C.v2); });
          const ty = wallY(19, x); p.rect(x, ty, 0.5, 0.5, C.g); p.rect(xm, ty, 0.5, 0.5, C.g);
        }, a - 0.5, a + Math.max(1, (b - a) * 0.22));
        sideCols((x, xm, s) => {
          const t0 = wallY(WIN_T - 0.5, x), t1 = wallY(WIN_B + 1, x);
          const fold = Math.floor((b - x) * 2) % 3 === 0;
          [x, xm].forEach((xx) => p.rect(xx, t0, 0.5, t1 - t0, fold ? C.v1 : C.v2));
        }, b - Math.max(1, (b - a) * 0.22), b + 0.5);
        const vx = a + 0.5, sw = Math.sin(t * 2.2 + wi) * 0.4; const vy = wallY(20, vx), s = wallScale(vx);
        [vx + sw, W - vx - sw].forEach((xx) => { p.rect(xx, vy, 0.5, 1.5 * s, C.g); p.rect(xx - 0.25, vy + 1.5 * s, 1, 0.5 * s + 0.5, C.g2); });
        // valance
        sideCols((x, xm) => { const y = wallY(WIN_T - 1, x); [x, xm].forEach((xx) => { p.rect(xx, y, 0.5, 1.2 * wallScale(x), C.v2); p.hp(xx, y + 1.2 * wallScale(x), Math.round(x * 2) % 2 ? C.g : C.v1); }); }, a - 0.5, b + 0.5);
      });
      // swaying pendant lamps over the table
      const sw = Math.sin(t * 1.6) * 1.2 + rock;
      [64, 128].forEach((x) => lamp(p, x, 15, sw));
      // tea service on the corner tables rattles on the rail joints
      const j = st.cup || (Math.sin(t * 9) > 0.92 ? 0.5 : 0);
      teacup(p, 10.5, 50.5, j); teacup(p, W - 17, 50.5, 0); teacup(p, W - 13, 51, j);
      p.rect(W - 18, 52.5, 4, 0.5, '#e8e0d0');
    },
    fg(p, t, st) {
      // the lamps cast a pool of warm light on the felt
      const sw = Math.sin(t * 1.6) * 1.2;
      [64, 128].forEach((x) => p.dith(x + sw * 2 - 10, 54, 20, 6, '#ffd75e', st.tunnel ? 0.02 : 0.07));
    },
    over(p) {
      vignette(p, '#000', 0.9);
      p.dith(0, 0, W, 1.5, '#000', 0.4);
    },
  };
  HD.SCENES.push(TRAIN);
})();
