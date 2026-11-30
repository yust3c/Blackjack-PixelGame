/* Endless prestige ranks: clear all 8 objectives of an Endless table and you can prestige, which restarts the run at
   the starting chips one rank higher (up to Rank III). Every rank changes the table's scenery: each draws on top of
   the base room in the stage layout, changes the table colours and dresses up the dealer. Gold pips on the front of
   the table show the rank. The ranks are saved in the progress save (js/modes.js, prestige: { easy: 0..3, ... }).
   Registers scenes orbit_p1..3, liner_p1..3, mars_p1..3 and horizon_p1..3 in js/scenarios.js; the stacked layout
   (phones) keeps the base room with the rank's colours. */
(function (root) {
  'use strict';
  const W = 192; const H = 108;
  const VP = { x: 96, y: 24 };
  const BW = { x0: 48, x1: 144, top: 6, bottom: 42 };
  const T3 = { cx: 96, cy: 46, rx: 66, ry: 44, frx: 61, fry: 39, apron: 4 };
  const wallY = (yb, x) => VP.y + (yb - VP.y) * (x < VP.x ? (VP.x - x) / (VP.x - BW.x0) : (x - VP.x) / (BW.x1 - VP.x));
  const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
  const rnd = (x, y, s) => hash(x, y, s) / 4294967296;
  // smooth value noise
  function vnoise(seed, sc) {
    return (x, y) => {
      const fx = x / sc; const fy = y / sc; const ix = Math.floor(fx); const iy = Math.floor(fy);
      const tx = fx - ix; const ty = fy - iy; const sx = tx * tx * (3 - 2 * tx); const sy = ty * ty * (3 - 2 * ty);
      const a = rnd(ix, iy, seed); const b = rnd(ix + 1, iy, seed); const c = rnd(ix, iy + 1, seed); const d = rnd(ix + 1, iy + 1, seed);
      return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
    };
  }

  // tiny extra glyphs for signs
  const FONT = {
    A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'], C: ['.XX', 'X..', 'X..', 'X..', '.XX'], E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'],
    S: ['.XX', 'X..', '.X.', '..X', 'XX.'], I: ['XXX', '.X.', '.X.', '.X.', 'XXX'], V: ['X.X', 'X.X', 'X.X', 'X.X', '.X.'],
    G: ['.XX', 'X..', 'X.X', 'X.X', '.XX'], M: ['X.X', 'XXX', 'XXX', 'X.X', 'X.X'], R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'], T: ['XXX', '.X.', '.X.', '.X.', '.X.'], O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'], B: ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'], 2: ['XX.', '..X', '.X.', 'X..', 'XXX'], 1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'], ' ': ['...', '...', '...', '...', '...'],
  };
  function text(p, s, x, y, c, glow) {
    let cx = x;
    for (const ch of s) {
      (FONT[ch] || FONT[' ']).forEach((row, gy) => [...row].forEach((v, gx) => {
        if (v !== 'X') return;
        if (glow) p.rect(cx + gx - 1, y + gy - 1, 3, 3, glow, 0.18);
        p.px(cx + gx, y + gy, c);
      }));
      cx += 4;
    }
  }

  // a run of marker lights along a line, alternating colours, in two blink groups
  function bulbs(p, pts, cols) {
    [0, 1].forEach((k) => p.g(k ? 'sc-blink2' : 'sc-blink', () => pts.forEach(([x, y], i) => { if (i % 2 === k) p.px(x, y, cols[i % cols.length]); })));
  }

  // ---------- room repaint helpers (same geometry as scenarios.js) ----------
  function ceiling(p, c) {
    p.rect(0, 0, W, BW.top, c);
    for (let x = 0; x < BW.x0; x++) { const t = Math.round(wallY(BW.top, x)); if (t > 0) { p.rect(x, 0, 1, t, c); p.rect(W - 1 - x, 0, 1, t, c); } }
  }
  function sideWalls(p, o) {
    const planks = [0, 13, 24, 32, 38, 43, 48];
    for (let x = 0; x < BW.x0; x++) {
      const top = Math.max(0, Math.round(wallY(BW.top, x))); const bot = Math.round(wallY(BW.bottom, x));
      const k = planks.findIndex((b) => b > x) - 1; const wain = Math.round(wallY(o.railAt || 30, x));
      [x, W - 1 - x].forEach((xx) => { p.rect(xx, top, 1, wain - top, o.upper[k % o.upper.length]); p.rect(xx, wain, 1, 2, o.rail); p.rect(xx, wain + 2, 1, bot - wain - 2, o.lower); });
    }
    if (o.seam) planks.slice(1, -1).forEach((x) => [x, W - 1 - x].forEach((xx) => { const t = Math.max(0, Math.round(wallY(BW.top, x))); p.rect(xx, t, 1, Math.round(wallY(o.railAt || 30, x)) - t, o.seam); }));
    if (o.ceilingEdge) for (let x = 0; x < BW.x0; x++) { const y = Math.round(wallY(BW.top, x)); if (y >= 0) { p.px(x, y, o.ceilingEdge); p.px(W - 1 - x, y, o.ceilingEdge); } }
  }
  function floor(p, fn) {
    for (let y = BW.bottom; y < H; y++) {
      const s = (y + 0.5 - VP.y) / (BW.bottom - VP.y); const zw = 1 / s;
      let run = null; let rx = 0;
      const flush = (x) => { if (run) p.rect(rx, y, x - rx, 1, run[0], run[1]); run = null; };
      for (let x = 0; x <= W; x++) {
        let c = null;
        if (x < W && y + 0.5 >= wallY(BW.bottom, x)) { c = fn((x + 0.5 - VP.x) / s, zw, x, y); if (c && !Array.isArray(c)) c = [c, null]; }
        if (!c || !run || c[0] !== run[0] || c[1] !== run[1]) { flush(x); if (c) { run = c; rx = x; } }
      }
    }
    p.rect(BW.x0, BW.bottom, BW.x1 - BW.x0, 1, '#000000', 0.35);
    for (let x = 0; x < BW.x0; x++) { const y = Math.round(wallY(BW.bottom, x)); p.px(x, y, '#000000', 0.35); p.px(W - 1 - x, y, '#000000', 0.35); }
  }
  const near = (p, fn) => { p.out.push('<g transform="translate(0 -22)">'); fn(); p.out.push('</g>'); p.rect(0, 58, 24, 2, '#000000', 0.3); p.rect(W - 24, 58, 24, 2, '#000000', 0.3); };
  function sign(p, s, x, y, c, glow, cls) { p.out.push('<g class="sc-sign">'); p.rect(x - 2, y - 2, s.length * 4 + 3, 9, '#05030a'); p.g(cls || 'sc-flicker', () => text(p, s, x, y, c, glow)); p.out.push('</g>'); }

  // ======================================================== ORBIT STATION (Easy)
  function terminal(p, x, i, k) {
    p.rect(x, 40, 22, 40, k.body); p.rect(x, 40, 22, 2, k.top); p.rect(x + 1, 42, 1, 38, k.hi); p.rect(x + 20, 42, 1, 38, k.shade);
    p.rect(x + 2, 46, 18, 14, k.screen); p.rect(x + 2, 46, 18, 14, k.glow, 0.12);
    for (let j = 0; j < 3; j++) p.rect(x + 3 + j * 6, 48, 4, 9, k.glow, 0.22);
    p.text('777', x + 4, 50, k.digits);
    p.rect(x + 4, 64, 14, 2, k.glow, 0.7);
    k.buttons.forEach((c, j) => p.rect(x + 4 + j * 5, 68, 4, 3, c));
    p.g(i ? 'sc-pulse' : 'sc-pulse2', () => { p.rect(x + 3, 36, 16, 4, k.glow, 0.2); p.rect(x + 6, 37, 10, 2, k.top, 0.6); });
  }
  const GOLD_T = { body: '#5a4a20', top: '#ffe9a0', hi: '#8a7030', shade: '#3a2e12', screen: '#1a1206', glow: '#ffd75e', digits: '#fff4d0', buttons: ['#fff4d0', '#ffd75e', '#c9a24a'] };
  const WHITE_T = { body: '#d8dee8', top: '#7ff0ff', hi: '#ffffff', shade: '#9aa4b4', screen: '#06131a', glow: '#3fe0e0', digits: '#7ff0ff', buttons: ['#5fd068', '#f05a4f', '#ffd75e'] };
  function earth(p, cx, cy, rr, seed) {
    const n = vnoise(seed, 4);
    p.circle(cx, cy, rr, (x, y, dx, dy, d) => {
      if (d > rr - 1) return '#8fd0ff';
      const land = n(x, y) > 0.55; const shade = dx + dy * 0.5 > rr * 0.35;
      if (vnoise(seed + 3, 2)(x, y) > 0.78) return shade ? '#b8c0cc' : '#fbf6e6';
      return land ? (shade ? '#2a7a3a' : '#3fae5a') : (shade ? '#1a4aa0' : '#2a6fd8');
    });
  }
  function sunrise(p) {
    const ecx = 76; const ecy = 52; const sunAng = Math.atan2(-24, 18);
    for (let y = 11; y < 33; y++) for (let x = 58; x < 134; x++) {
      const dx = x + 0.5 - ecx; const dy = y + 0.5 - ecy; const d = Math.sqrt(dx * dx + dy * dy); const nr = Math.abs(Math.atan2(dy, dx) - sunAng);
      if (d >= 29 && d < 32.5 && nr < 0.9) p.px(x, y, d < 30 ? '#ffd27a' : d < 31 ? '#ff9a3a' : '#c84a1a', nr < 0.35 ? 1 : 0.55);
      else if (d >= 32.5 && d < 34.5 && nr < 0.45) p.px(x, y, '#c84a1a', 0.35);
    }
    const sx = 94; const sy = 28;
    p.disc(sx + 0.5, sy + 0.5, 2.2, '#fff4d0');
    p.rect(sx - 12, sy, 25, 1, '#fff4d0', 0.85); p.rect(sx - 6, sy - 1, 13, 1, '#ffe9a0', 0.6); p.rect(sx - 6, sy + 1, 13, 1, '#ffe9a0', 0.6); p.rect(sx, sy - 5, 1, 11, '#fff4d0', 0.6);
    p.g('sc-twinkle', () => { p.px(sx - 3, sy - 3, '#ffffff'); p.px(sx + 3, sy + 3, '#ffffff'); });
  }
  function ceilingBulbs(p, cols) {
    const pts = [];
    for (let x = BW.x0 + 3; x < BW.x1; x += 5) pts.push([x, BW.top + 2]);
    for (let x = 2; x < BW.x0; x += 4) { const y = Math.round(wallY(BW.top + 2, x)); if (y >= 0) { pts.push([x, y]); pts.push([W - 1 - x, y]); } }
    bulbs(p, pts, cols);
  }
  function orbit(p, r) {
    if (r === 1) {
      // Orbital Sunrise: the sun comes up over Earth, warm light, a shuttle docks, marker lights
      sunrise(p);
      const sx = 104; const sy = 14;
      p.rect(sx + 14, sy + 2, 8, 1, '#5a6880'); p.rect(sx, sy + 1, 12, 3, '#e8ecf4'); p.rect(sx + 12, sy + 2, 2, 1, '#e8ecf4');
      p.rect(sx - 2, sy + 2, 2, 1, '#e8ecf4'); p.rect(sx + 3, sy, 5, 1, '#bfc8d8'); p.rect(sx + 3, sy + 4, 5, 1, '#bfc8d8'); p.rect(sx + 1, sy + 3, 11, 1, '#9aa8c0');
      p.px(sx + 1, sy + 2, '#3fe0e0'); p.px(sx + 2, sy + 2, '#3fe0e0'); p.g('sc-blink', () => p.px(sx + 11, sy + 1, '#ff3a2a'));
      // the window bars stay in front of the sunrise and the shuttle: both are outside
      for (let x = 76; x < 134; x += 19) p.rect(x, 11, 1, 22, '#5a6880');
      p.rect(57, 33, 78, 1, '#ffd27a'); p.rect(BW.x0, 36, BW.x1 - BW.x0, 1, '#ffb347', 0.8);
      sideWalls(p, { upper: ['#3a3440', '#342f3a'], rail: '#ffb347', lower: '#221e28', seam: '#1a1620', ceilingEdge: '#ffb347' });
      ceilingBulbs(p, ['#ffd75e', '#ffb347', '#fff4d0']);
      floor(p, (xw, zw) => { if (zw > 0.93) return Math.floor(xw / 3) % 2 ? '#20202a' : '#ffb347'; const gx = ((xw % 6) + 6) % 6; const gz = (zw * 20) % 1; if (Math.abs(Math.abs(xw) - 62) < 0.6) return '#ffd75e'; return gx < 0.7 ? '#3a3440' : gz < 0.12 ? '#1a1620' : '#28232e'; });
      near(p, () => { terminal(p, 1, 0, { ...WHITE_T, body: '#4a4050', hi: '#6a6070', shade: '#2a2430', top: '#ffb347', glow: '#ffb347', digits: '#ffd75e' }); terminal(p, W - 23, 1, { ...WHITE_T, body: '#4a4050', hi: '#6a6070', shade: '#2a2430', top: '#ffb347', glow: '#ffb347', digits: '#ffd75e' }); });
    }
    if (r === 2) {
      // Moon Base: the casino moves down to the Moon. White station, a cratered horizon, Earth rising.
      ceiling(p, '#6a7480');
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, BW.bottom - BW.top, '#c8d0dc');
      for (let x = BW.x0; x < BW.x1; x += 12) { p.rect(x, BW.top, 1, 36, '#9aa4b4'); p.rect(x + 1, BW.top, 1, 36, '#ffffff'); }
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, 1, '#7ff0ff');
      const x0 = 56; const x1 = 136; const y0 = 9; const y1 = 35;
      p.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, '#8a94a4');
      const n = vnoise(21, 5); const cr = vnoise(22, 2.5);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const hz = 25 + Math.round(Math.sin(x / 11) * 1.5 + n(x, 0) * 2);
        let c;
        if (y >= hz) {
          c = n(x, y * 2) > 0.5 ? '#b8b8c0' : '#a4a4ae';
          if (y > hz + 2 && (x + y) % 9 === 0 && n(x * 3, y) > 0.6) c = '#c8c8d0';
          if (y === hz) c = '#ffffff';
        } else c = hash(x, y, 31) % 31 === 0 ? '#ffffff' : '#04050c';
        p.px(x, y, c);
      }
      earth(p, 112, 15, 6.5, 4);
      p.circle(112, 15, 7.5, (x, y, dx, dy, d) => (d > 6.6 ? ['#8fd0ff', 0.5] : null));
      // a little lander and a lit dome out on the surface
      p.rect(70, 27, 5, 2, '#d8dee8'); p.px(69, 29, '#9aa4b4'); p.px(75, 29, '#9aa4b4'); p.g('sc-blink', () => p.px(72, 26, '#ff3a2a'));
      [[88, 30, 3.5], [100, 33, 2.5], [62, 32, 2]].forEach(([cx, cy, cr2]) => p.circle(cx, cy, cr2, (x, y, dx, dy, d) => (d > cr2 - 1 ? (dy < 0 ? '#7a7a84' : '#e8e8ec') : '#8a8a94')));
      p.circle(124, 29, 4, (x, y, dx, dy, d) => (dy > 0 ? null : d > 3 ? ['#bfe4ff', 0.9] : ['#3fe0e0', 0.35]));
      for (let x = x0 + 20; x < x1; x += 20) p.rect(x, y0, 1, y1 - y0, '#8a94a4');
      p.rect(BW.x0, 38, BW.x1 - BW.x0, 1, '#7ff0ff', 0.7);
      sideWalls(p, { upper: ['#c8d0dc', '#bcc4d0'], rail: '#7ff0ff', lower: '#8a94a4', seam: '#9aa4b4', ceilingEdge: '#ffffff' });
      floor(p, (xw, zw) => { if (zw > 0.93) return Math.floor(xw / 3) % 2 ? '#20202a' : '#ffd75e'; const gx = ((xw % 12) + 12) % 12; const gz = (zw * 10) % 1; return gx < 0.6 || gz < 0.08 ? ['#7ff0ff', 0.55] : (Math.floor(xw / 12) + Math.floor(zw * 10)) % 2 ? '#9aa4b4' : '#a4aebe'; });
      near(p, () => { terminal(p, 1, 0, WHITE_T); terminal(p, W - 23, 1, WHITE_T); });
    }
    if (r === 3) {
      // The Golden Ring: a gold ring station around Earth, seen from inside the ring itself
      ceiling(p, '#0c0a06');
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, BW.bottom - BW.top, '#1a1408');
      for (let x = BW.x0; x < BW.x1; x += 8) p.rect(x, BW.top, 1, 36, '#3a2e12');
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, 1, '#ffd75e');
      const x0 = 54; const x1 = 138; const y0 = 9; const y1 = 35;
      p.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, '#c9a24a'); p.rect(x0 - 2, y0 - 2, x1 - x0 + 4, 1, '#ffe9a0');
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) p.px(x, y, hash(x, y, 41) % 27 === 0 ? '#ffffff' : '#03040c');
      p.disc(64.5, 14.5, 2, '#d0d0d4'); p.px(65, 15, '#9a9aa4');
      // Earth with a gold ring station around it, like a planet's ring: the back half passes behind, the front half in front
      const ecx = 112; const ecy = 23; const er = 9;
      const ring = (front) => {
        for (let x = x0; x < x1; x++) {
          const t = (x + 0.5 - ecx) / 34;
          if (Math.abs(t) >= 1) continue;
          const h = 7 * Math.sqrt(1 - t * t); const tilt = (x - ecx) * 0.09;
          const y = Math.round(ecy + (front ? h : -h) + tilt);
          const thick = 2;
          for (let k = 0; k < thick; k++) {
            if (y + k < y0 || y + k >= y1) continue;
            if (!front && Math.hypot(x + 0.5 - ecx, y + k + 0.5 - ecy) < er + 0.5) continue;
            const c = k === 0 ? (front ? '#ffe9a0' : '#a08030') : (front ? '#c9a24a' : '#5a4410');
            p.px(x, y + k, c);
          }
          if (front && x % 6 === 2 && y + 1 >= y0 && y + 1 < y1) p.g(x % 12 === 2 ? 'sc-blink' : 'sc-blink2', () => p.px(x, y + 1, '#7ff0ff'));
        }
      };
      ring(false);
      earth(p, ecx, ecy, er, 7);
      p.circle(ecx, ecy, er + 1, (x, y, dx, dy, d) => (d > er - 0.2 ? ['#8fd0ff', 0.55] : null));
      ring(true);
      // a shuttle flying in toward the ring
      p.rect(72, 24, 6, 2, '#e8ecf4'); p.rect(78, 25, 1, 1, '#e8ecf4'); p.px(71, 24, '#ffb347'); p.px(71, 25, '#ff7a2a'); p.px(70, 25, '#ff7a2a', 0.5);
      p.rect(x0 - 2, y1, x1 - x0 + 4, 2, '#c9a24a'); p.rect(BW.x0, y1 + 2, BW.x1 - BW.x0, BW.bottom - y1 - 2, '#1a1408');
      for (let x = x0 + 21; x < x1; x += 21) p.rect(x, y0, 1, y1 - y0, '#c9a24a');
      p.rect(BW.x0, 38, BW.x1 - BW.x0, 1, '#ffd75e');
      sideWalls(p, { upper: ['#1a1408', '#221a0a'], rail: '#ffd75e', lower: '#120e06', seam: '#8a6a20', ceilingEdge: '#ffd75e' });
      ceilingBulbs(p, ['#ffd75e', '#fff4d0']);
      floor(p, (xw, zw) => { if (zw > 0.93) return Math.floor(xw / 3) % 2 ? '#120e06' : '#ffd75e'; const a = Math.floor(xw / 10); const b = Math.floor(zw * 9); if (Math.abs(Math.abs(xw) - 62) < 0.6) return '#ffe9a0'; return (a + b) % 2 ? '#2a2010' : '#8a6a20'; });
      near(p, () => { terminal(p, 1, 0, GOLD_T); terminal(p, W - 23, 1, GOLD_T); });
    }
  }

  // ======================================================== STAR LINER (Medium)
  function porthole(p, cx, cy, rr, inside) {
    p.circle(cx, cy, rr, inside);
    p.circle(cx, cy, rr, (x, y, dx, dy, d) => (dx < -rr * 0.3 && dy < -rr * 0.3 && d > rr - 3 ? ['#ffffff', 0.18] : null));
  }
  const iceNeb = (sx, sy) => {
    const v = vnoise(11, 4)(sx, sy);
    if (hash(sx, sy, 5) % 21 === 0) return '#ffffff';
    return v > 0.74 ? '#e0ffff' : v > 0.62 ? '#7ff0ff' : v > 0.5 ? '#3a8ad8' : v > 0.4 ? '#1a3a8a' : '#050a24';
  };
  function sidePortholes(p, frame, inside) {
    [[10, 2], [30, 1.3]].forEach(([x, k]) => [0, 1].forEach((side) => {
      const xx = side ? W - 1 - x : x; const y = Math.round(wallY(20, x));
      p.circle(xx, y, 5 * k, (sx, sy, dx, dy) => { const dd = Math.sqrt((dx / 0.55) ** 2 + dy * dy); if (dd > 5 * k) return null; if (dd > 5 * k - 1.2) return frame; return inside(sx + side * 50, sy); });
    }));
  }
  function lamps(p, globe, metal, light) {
    near(p, () => [12, W - 12].forEach((x) => {
      p.g('sc-pulse2', () => p.disc(x, 40, 10, light, 0.12));
      p.disc(x, 40, 5, globe); p.circle(x, 40, 5, (sx, sy, dx, dy) => (dx + dy > 1 ? metal : null));
      p.rect(x - 9, 40, 19, 1, light); p.rect(x - 1, 50, 2, 30, metal); p.rect(x - 4, 78, 8, 2, metal);
    }));
  }
  function bunting(p) {
    const cols = ['#ffd75e', '#ff7ad8', '#7ff0ff', '#fbf6e6'];
    [[BW.x0 + 1, 96], [96, BW.x1 - 1]].forEach(([a, b], s) => {
      let i = 0;
      for (let x = a; x <= b; x++) {
        const y = Math.round(8 + Math.sin(((x - a) / (b - a)) * Math.PI) * 5);
        p.px(x, y, '#c9a24a');
        if ((x - a) % 5 === 2 && x > a + 1 && x < b - 1) { const c = cols[(i++ + s) % cols.length]; p.rect(x - 1, y + 1, 3, 1, c); p.px(x, y + 2, c); }
      }
    });
  }
  function liner(p, r) {
    if (r === 1) {
      // Gala Night: the ship dresses up in crimson velvet and gold for the party
      const pink = (sx, sy) => { const v = vnoise(31, 3)(sx, sy); if (hash(sx, sy, 9) % 23 === 0) return '#ffffff'; return v > 0.72 ? '#ff7ad8' : v > 0.6 ? '#b04fd0' : v > 0.48 ? '#5a2a9a' : v > 0.38 ? '#2a1a5a' : '#06061a'; };
      ceiling(p, '#1a0408');
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, BW.bottom - BW.top, '#5a0f20');
      for (let x = BW.x0 + 1; x < BW.x1; x += 3) p.rect(x, 15, 1, 16, (x % 2) ? '#7a1a2a' : '#3a0812');
      p.rect(BW.x0, 14, BW.x1 - BW.x0, 1, '#ffd75e'); p.rect(BW.x0, 31, BW.x1 - BW.x0, 1, '#ffd75e');
      p.rect(BW.x0, 32, BW.x1 - BW.x0, 10, '#2a0610');
      for (let x = BW.x0 + 2; x < BW.x1 - 4; x += 6) { p.rect(x, 35, 3, 3, '#ffd75e', 0.5); }
      [[64, 23, 7], [128, 23, 7]].forEach(([cx, cy, rr]) => { p.disc(cx, cy, rr + 2, '#ffd75e'); p.disc(cx, cy, rr + 1, '#c9a24a'); porthole(p, cx, cy, rr, pink); });
      // a gold chandelier over the dealer, no outline
      [80, 112].forEach((cx) => { p.rect(cx, 15, 1, 3, '#c9a24a'); p.rect(cx - 4, 18, 9, 1, '#ffd75e'); p.rect(cx - 3, 19, 7, 1, '#fff4d0'); p.g('sc-twinkle', () => { [-4, -2, 0, 2, 4].forEach((k) => p.px(cx + k, 20, '#fff4d0')); p.px(cx - 1, 21, '#ffffff'); p.px(cx + 1, 21, '#ffffff'); }); });
      sideWalls(p, { upper: ['#5a0f20', '#4a0a18'], rail: '#ffd75e', lower: '#2a0610', seam: '#c9a24a', ceilingEdge: '#ffd75e' });
      sidePortholes(p, '#ffd75e', pink);
      bunting(p);
      p.g('sc-twinkle', () => { for (let i = 0; i < 24; i++) p.px(Math.floor(rnd(i, 1, 4) * W), 8 + Math.floor(rnd(i, 2, 4) * 34), ['#ffd75e', '#ff7ad8', '#7ff0ff', '#ffffff'][i % 4]); });
      ceilingBulbs(p, ['#ffd75e', '#ff7ad8', '#7ff0ff']);
      floor(p, (xw, zw, x, y) => {
        if (Math.abs(xw) > 56 && Math.abs(xw) < 74) return Math.abs(Math.abs(xw) - 56) < 1.2 || Math.abs(Math.abs(xw) - 74) < 1.2 ? '#ffd75e' : '#8a1a2a';
        const a = Math.floor(xw / 8); const b = Math.floor(zw * 10);
        if ((a + b) % 2 === 0) return '#c8c2e0';
        return hash(x, y, 4) % 19 === 0 ? '#ffffff' : '#0a0a20';
      });
      lamps(p, '#ffd75e', '#c9a24a', '#ffe08a');
    }
    if (r === 2) {
      // Comet Field: the whole ship ices over; blue portholes with comets, a frozen deck
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, BW.bottom - BW.top, '#14285a');
      for (let x = BW.x0 + 3; x < BW.x1; x += 6) p.rect(x, 15, 1, 16, '#7ff0ff', 0.25);
      p.rect(BW.x0, 14, BW.x1 - BW.x0, 1, '#e0ffff'); p.rect(BW.x0, 31, BW.x1 - BW.x0, 1, '#e0ffff');
      p.rect(BW.x0, 32, BW.x1 - BW.x0, 10, '#0a1838');
      [[64, 23, 7], [128, 23, 7], [96, 22, 6]].forEach(([cx, cy, rr], i) => {
        p.disc(cx, cy, rr + 2, '#e0ffff'); p.disc(cx, cy, rr + 1, '#7ab0d8');
        porthole(p, cx, cy, rr, (sx, sy) => iceNeb(sx, sy));
        const hx = cx + (i === 1 ? 2 : -2); const hy = cy - 2;
        p.circle(cx, cy, rr, (sx, sy) => { const dx = sx - hx; const dy = sy - hy; if (!dx && !dy) return '#ffffff'; if (dx <= 0 && dx > -7 && Math.abs(dy - dx * 0.5) < 0.8 - dx * 0.12) return ['#e0ffff', 0.9 + dx * 0.1]; return null; });
      });
      // icicles hanging from the top trim
      for (let x = BW.x0 + 2; x < BW.x1; x += 3) { const l = 1 + (hash(x, 1, 8) % 4); p.rect(x, 7, 1, l, '#e0ffff', 0.85); }
      sideWalls(p, { upper: ['#14285a', '#183064'], rail: '#e0ffff', lower: '#0a1838', seam: '#7ff0ff', ceilingEdge: '#e0ffff' });
      sidePortholes(p, '#e0ffff', iceNeb);
      floor(p, (xw, zw, x, y) => { const a = Math.floor(xw / 8); const b = Math.floor(zw * 10); if ((a + b) % 2 === 0) return hash(x, y, 6) % 31 === 0 ? '#ffffff' : '#bfe4ff'; return '#2a5aa0'; });
      p.g('sc-twinkle', () => [[72, 18], [84, 27], [108, 16], [118, 28], [30, 50], [160, 54], [20, 80], [175, 90]].forEach(([x, y]) => p.px(x, y, '#ffffff')));
      lamps(p, '#bfe4ff', '#e0ffff', '#e0ffff');
    }
    if (r === 3) {
      // Grand Arrival: the back wall is one panoramic window onto a ringed giant; royal purple and gold
      ceiling(p, '#14062a');
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, BW.bottom - BW.top, '#2a1050');
      bunting(p);
      const x0 = 52; const x1 = 140; const y0 = 14; const y1 = 37;
      p.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, '#c9a24a'); p.rect(x0 - 2, y0 - 2, x1 - x0 + 4, 1, '#ffe08a');
      const nb = vnoise(19, 7);
      const pcx = 120; const pcy = 27; const pr = 11;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const v = nb(x, y);
        let c = hash(x, y, 77) % 23 === 0 ? '#ffffff' : v > 0.7 ? '#3a1a6a' : v > 0.6 ? '#24104a' : '#0a0620';
        const dx = x + 0.5 - pcx; const dy = y + 0.5 - pcy; const d = Math.sqrt(dx * dx + dy * dy);
        const rx = (dx + dy * 0.8) / 22; const ry = (dy - dx * 0.15) / 4.2; const rd = Math.sqrt(rx * rx + ry * ry);
        const ring = rd > 0.72 && rd < 1.02 && !(rd > 0.85 && rd < 0.88);
        const ringC = rd > 0.93 ? '#c8a8e0' : rd > 0.85 ? '#e8c090' : '#f0d8b0';
        if (ring && dy < 0) c = ringC;
        if (d < pr) {
          const band = Math.floor((dy + 13 + Math.sin(dx / 3) * 0.8) / 2.2);
          const pal = ['#ffb070', '#e07a4a', '#ffd0a0', '#c85a6a', '#ff9a6a', '#e8c0b0', '#b04a5a', '#ff9a6a'];
          c = pal[((band % 8) + 8) % 8];
          if (dx > pr * 0.4) c = '#8a3a4a';
          if (dx > pr * 0.4 && (band % 2)) c = '#9a4a3a';
          if (dx < -pr * 0.55 && dy < -pr * 0.15) c = '#fff0d8';
        }
        if (ring && dy >= 0) c = ringC;
        p.px(x, y, c);
      }
      p.disc(68.5, 20.5, 2.5, '#e8e0f0'); p.px(69, 21, '#b0a8c0'); p.px(68, 22, '#b0a8c0');
      p.disc(84.5, 30.5, 1.4, '#c8a8e0');
      for (let x = x0 + 22; x < x1; x += 22) p.rect(x, y0, 1, y1 - y0, '#c9a24a');
      p.rect(x0 - 2, y1 + 2, x1 - x0 + 4, 1, '#6a4a10');
      sideWalls(p, { upper: ['#2a1050', '#321460'], rail: '#ffd75e', lower: '#1a0a36', seam: '#c9a24a', ceilingEdge: '#ffd75e' });
      sidePortholes(p, '#c9a24a', (sx, sy) => (hash(sx, sy, 3) % 9 === 0 ? '#ffffff' : '#0a0620'));
      ceilingBulbs(p, ['#ffd75e', '#fff4d0']);
      floor(p, (xw, zw) => { const a = Math.floor(xw / 8); const b = Math.floor(zw * 10); return (a + b) % 2 === 0 ? '#c9a24a' : '#2a1050'; });
      lamps(p, '#fff4d0', '#ffd75e', '#ffe9a0');
    }
  }

  // ======================================================== MARS NEON (Hard)
  function marsSky(p, sky, far, nearC, nseed) {
    for (let y = BW.top; y < BW.bottom; y++) p.rect(BW.x0, y, BW.x1 - BW.x0, 1, sky[Math.min(sky.length - 1, Math.floor(((y - BW.top) / 26) * sky.length))]);
    const n = vnoise(nseed, 6);
    for (let x = BW.x0; x < BW.x1; x++) {
      const f = 26 + Math.round(Math.sin(x / 9) * 2 + n(x, 0) * 3); const ne = 32 + Math.round(Math.sin(x / 5 + 1) * 1.5 + n(x, 9) * 2);
      p.rect(x, f, 1, BW.bottom - f, far); p.rect(x, ne, 1, BW.bottom - ne, nearC);
    }
  }
  function marsFrames(p, c) { for (let x = BW.x0; x <= BW.x1; x += 24) p.rect(x, BW.top, 1, 36, c || '#05030a'); }
  function dome(p, cx, rr, glass, rim, lit) {
    p.circle(cx, BW.bottom, rr, (x, y, dx, dy, d) => (dy > 0 ? null : d > rr - 1 ? [rim, 0.8] : [glass, 0.28]));
    if (lit) for (let k = -rr + 3; k < rr - 2; k += 3) { const h = Math.round(Math.sqrt(rr * rr - k * k) * 0.5); p.rect(cx + k, BW.bottom - h, 1, h, '#ffd27a', 0.8); }
  }
  function aces(p, c, glow) { p.out.push('<g class="sc-sign">'); p.rect(34, 18, 9, 24, '#05030a'); ['A', 'C', 'E', 'S'].forEach((ch, i) => p.g(`sc-chase sc-d${i % 3}`, () => text(p, ch, 37, 19 + i * 6, c, glow))); p.out.push('</g>'); }
  // Ranks II and III swapped at Nicolás's request (2026-11-30): Mars Vegas was then dropped for Blue Sunset (Rank II); Dust Storm is the max rank.
  function mars(p, r) { marsDraw(p, r === 2 ? 3 : r === 3 ? 2 : r); }
  function marsDraw(p, r) {
    if (r === 1) {
      // Colony Lights: lit domes, a beacon, the ACES sign, neon trim
      dome(p, 82, 5, '#3fe0e0', '#bfe4ff', true); dome(p, 108, 4, '#ff7ad8', '#bfe4ff', true); dome(p, 98, 3, '#ffd75e', '#bfe4ff', true);
      p.rect(116, 24, 1, 14, '#3a3a48'); p.rect(115, 24, 3, 1, '#5a5a6a'); p.g('sc-blink', () => p.px(116, 23, '#ff3a2a'));
      marsFrames(p);
      // flying cars with light trails over the colony, and a monorail train on a raised track
      [[60, 12, 1], [88, 9, -1], [124, 15, 1], [104, 19, -1]].forEach(([x, y, d], i) => { for (let k = 1; k < 8; k++) p.px(x - d * k, y, i % 2 ? '#ff7ad8' : '#7ff0ff', 0.6 - k * 0.07); p.g(i % 2 ? 'sc-blink' : 'sc-blink2', () => { p.px(x, y, '#ffffff'); p.px(x + d, y, '#ffd75e'); }); });
      p.rect(BW.x0, 30, BW.x1 - BW.x0, 1, '#5a5a6a');
      for (let x = BW.x0 + 6; x < BW.x1; x += 12) p.rect(x, 31, 1, 11, '#3a3a48');
      p.rect(64, 27, 30, 3, '#d8dee8'); p.rect(64, 29, 30, 1, '#9aa4b4'); p.rect(94, 28, 2, 2, '#d8dee8');
      for (let x = 66; x < 92; x += 3) p.rect(x, 27, 2, 1, '#7ff0ff');
      marsFrames(p);
      // the lounge goes electric: steel walls with neon tubes, a lit lane floor
      sideWalls(p, { upper: ['#141a24', '#18202c'], rail: '#3fe0e0', lower: '#0a0e14', seam: '#3fe0e0', railAt: 28, ceilingEdge: '#ff7ad8' });
      sign(p, 'BAR', 8, 16, '#7ff0ff', '#3fe0e0');
      sign(p, '21', W - 18, 14, '#ff7ad8', '#ff3ac8', 'sc-flicker2');
      aces(p, '#ffd75e', '#ff9a3a');
      floor(p, (xw, zw) => { const gx = ((xw % 16) + 16) % 16; if (gx < 0.6) return Math.floor(xw / 16) % 2 ? ['#ff7ad8', 0.7] : ['#3fe0e0', 0.7]; return (zw * 12) % 1 < 0.1 ? '#1a2230' : '#0e121a'; });
      p.rect(BW.x0, BW.bottom, BW.x1 - BW.x0, 1, '#3fe0e0');
    }
    if (r === 2) {
      // Dust Storm: the storm gets inside. Rust walls, a sand-blown floor, both moons huge
      ceiling(p, '#1a0806');
      marsSky(p, ['#1a0806', '#2a0e0c', '#4a1a10', '#6a2a12', '#8a3a14'], '#6a200a', '#a0360c', 5);
      p.circle(68, 15, 7, (x, y, dx, dy) => (vnoise(3, 2)(x, y) > 0.62 ? '#5a4a3a' : dx + dy > 3 ? '#6a5848' : '#9a8470'));
      p.circle(124, 11, 3.5, (x, y, dx, dy) => (dx + dy > 1.5 ? '#7a6a5a' : '#b8a690'));
      for (let i = 0; i < 40; i++) { const x = BW.x0 + Math.floor(rnd(i, 1, 9) * 96); const y = BW.top + 4 + Math.floor(rnd(i, 2, 9) * 34); for (let k = 0; k < 7; k++) if (x + k < BW.x1) p.px(x + k, y + (k >> 1), '#e0702a', 0.4); }
      dome(p, 62, 9, '#3fe0e0', '#bfe4ff', true); dome(p, 132, 10, '#ff3ac8', '#bfe4ff', true); dome(p, 98, 4, '#ffd75e', '#bfe4ff', true);
      marsFrames(p, '#140604');
      sideWalls(p, { upper: ['#3a1a10', '#42200f'], rail: '#e0702a', lower: '#200c06', seam: '#140604', railAt: 28 });
      // sand drifts piled against the walls
      for (let x = 0; x < BW.x0; x++) { const b = Math.round(wallY(BW.bottom, x)); const h = Math.round(4 * (1 - x / BW.x0) * (0.7 + 0.3 * Math.sin(x / 3))); p.rect(x, b - h, 1, h, '#a0360c'); p.rect(W - 1 - x, b - h, 1, h, '#a0360c'); }
      sign(p, 'BAR', 8, 16, '#ffb347', '#e0702a');
      sign(p, '21', W - 18, 14, '#ffd75e', '#ff9a3a', 'sc-flicker2');
      aces(p, '#ffb347', '#e0702a');
      // lightning inside the storm
      [[76, 1], [120, 2]].forEach(([x0, sd], i) => p.g(i ? 'sc-flicker2' : 'sc-flicker', () => { let x = x0; for (let y = BW.top + 1; y < 33; y++) { p.px(x, y, '#ffffff'); p.px(x + 1, y, '#bfe4ff', 0.6); if (hash(x, y, sd) % 3 === 0) x += (hash(y, x, sd) % 2 ? 1 : -1); if (y === 18) { for (let k = 1; k < 6; k++) p.px(x + k, y + k, '#bfe4ff', 0.8); } } }));
      p.out.push('<g class="sc-sign">'); p.rect(146, 18, 23, 9, '#05030a'); p.g('sc-blink', () => text(p, 'STORM', 148, 20, '#ff3a2a', '#ff3a2a')); p.out.push('</g>');
      floor(p, (xw, zw, x, y) => { const dune = Math.sin(xw / 9 + zw * 30) > 0.6; if (Math.abs(((xw % 16) + 16) % 16) < 0.6) return ['#e0702a', 0.4]; return dune ? '#7a2a10' : (hash(x, y, 2) % 29 === 0 ? '#8a3a14' : '#4a1a0a'); });
      p.rect(BW.x0, BW.bottom, BW.x1 - BW.x0, 1, '#e0702a');
      for (let i = 0; i < 30; i++) { const x = Math.floor(rnd(i, 7, 3) * W); const y = 44 + Math.floor(rnd(i, 8, 3) * 60); p.g(i % 2 ? 'sc-twinkle' : 'sc-pulse', () => p.rect(x, y, 3, 1, '#e0702a', 0.45)); }
    }
    if (r === 3) {
      // Blue Sunset: on Mars the sunset is blue. A small pale sun sinks into blue light over black dunes,
      // and the lounge turns violet with pink and blue neon.
      ceiling(p, '#080614');
      const sunX = 108; const sunY = 27;
      for (let y = BW.top; y < BW.bottom; y++) for (let x = BW.x0; x < BW.x1; x++) {
        const d = Math.hypot((x + 0.5 - sunX) * 0.7, (y + 0.5 - sunY) * 1.3);
        let c = d < 4 ? '#e8f4ff' : d < 8 ? '#9ad0ff' : d < 13 ? '#4a8ad8' : d < 19 ? '#2a5aa0' : d < 27 ? '#1a3070' : d < 36 ? '#1a1a4a' : '#120a2a';
        if (d >= 4 && d < 19 && (x + y) % 2 === 0 && [8, 13].some((k) => Math.abs(d - k) < 0.7)) c = d < 10 ? '#4a8ad8' : '#1a3070';
        if (c === '#120a2a' && hash(x, y, 13) % 29 === 0) c = '#ffffff';
        p.px(x, y, c);
      }
      p.disc(sunX + 0.5, sunY + 0.5, 1.8, '#ffffff');
      p.circle(70, 12, 2.5, (x, y, dx, dy) => (dx + dy > 1 ? '#6a6a8a' : '#a8a8c0'));
      const n = vnoise(5, 6);
      for (let x = BW.x0; x < BW.x1; x++) {
        const f = 28 + Math.round(Math.sin(x / 9) * 2 + n(x, 0) * 3); const ne = 33 + Math.round(Math.sin(x / 5 + 1) * 1.5 + n(x, 9) * 2);
        p.rect(x, f, 1, BW.bottom - f, '#1a1030'); p.px(x, f, '#4a5ab0'); p.rect(x, ne, 1, BW.bottom - ne, '#0a0614'); p.px(x, ne, '#2a2a6a');
      }
      // a rover on the dunes with its headlights on
      p.rect(78, 32, 7, 2, '#3a3a5a'); p.rect(79, 31, 4, 1, '#3a3a5a'); p.px(78, 34, '#05030a'); p.px(84, 34, '#05030a');
      p.px(85, 32, '#fff4d0'); for (let k = 1; k < 9; k++) p.rect(85 + k, 32 - (k >> 2), 1, 1 + (k >> 2), '#fff4d0', 0.5 - k * 0.05);
      dome(p, 62, 9, '#7ab0ff', '#bfe4ff', true); dome(p, 132, 10, '#ff3ac8', '#bfe4ff', true);
      marsFrames(p, '#080614');
      sideWalls(p, { upper: ['#1a0e30', '#1e1238'], rail: '#ff7ad8', lower: '#0e0820', seam: '#4a8ad8', railAt: 28, ceilingEdge: '#4a8ad8' });
      // blue window light falling across the walls in stepped bands
      for (let x = 0; x < BW.x0; x += 2) { const y = Math.round(wallY(12, x)); p.rect(x, y, 1, Math.round(wallY(26, x)) - y, '#4a8ad8', 0.18); p.rect(W - 1 - x, y, 1, Math.round(wallY(26, x)) - y, '#4a8ad8', 0.18); }
      sign(p, 'BAR', 8, 16, '#9ad0ff', '#4a8ad8');
      sign(p, '21', W - 18, 14, '#ff7ad8', '#ff3ac8', 'sc-flicker2');
      aces(p, '#ff7ad8', '#ff3ac8');
      floor(p, (xw, zw, x, y) => {
        const gx = ((xw % 16) + 16) % 16;
        if (gx < 0.6) return ['#ff7ad8', 0.55];
        if (Math.abs(xw) < 30 && (zw * 14) % 1 < 0.12) return ['#4a8ad8', 0.3];
        return (zw * 12) % 1 < 0.1 ? '#1e1238' : '#0e0820';
      });
      p.rect(BW.x0, BW.bottom, BW.x1 - BW.x0, 1, '#9ad0ff');
    }
  }

  // ======================================================== EVENT HORIZON (Expert)
  const VIEW = { x0: 58, y0: 9, x1: 134, y1: 34 };
  // Ranks I and II swapped at Nicolás's request (2026-11-30): Lensing is now Rank I, Jets Rank II.
  function horizon(p, r) { horizonDraw(p, r === 1 ? 2 : r === 2 ? 1 : r); }
  function horizonDraw(p, r) {
    // R1: polar jets out of the black hole and gold tassels on the curtains
    if (r === 1) {
      // Jets: blue polar jets blast out of the hole and their cold light takes over the lounge
      // two tilted jets, widening as they leave the hole
      [1, -1].forEach((sgn) => {
        for (let t = 7; t < 34; t += 0.5) {
          const x = Math.round(96 + sgn * t * 0.8); const y = Math.round(20.5 - sgn * t * 0.6);
          if (x < VIEW.x0 || x >= VIEW.x1 || y < VIEW.y0 || y >= VIEW.y1) continue;
          const w = 1 + Math.floor((t - 7) / 7);
          p.rect(x - w, y - 1, 2 * w + 1, 3, '#3a8ad8', 0.35);
          p.rect(x - (w >> 1), y, w + 1, 1, '#a8d0ff');
          p.px(x, y, '#ffffff');
        }
        p.g('sc-pulse', () => { for (let t = 10; t < 34; t += 5) { const x = Math.round(96 + sgn * t * 0.8); const y = Math.round(20.5 - sgn * t * 0.6) - 1; if (x >= VIEW.x0 && x < VIEW.x1 && y >= VIEW.y0 && y < VIEW.y1) p.px(x, y, '#e0ffff'); } });
      });
      p.disc(96, 20, 6.4, '#000000'); p.rect(87, 20, 19, 1, '#fff4d0');
      // curtains, walls and floor go blue
      for (let x = BW.x0; x < 57; x++) { const k = (x - BW.x0) % 3; const c = k === 0 ? '#06102a' : k === 1 ? '#0e2050' : '#1a3a7a'; p.rect(x, BW.top + 1, 1, 35, c); p.rect(W - 1 - x, BW.top + 1, 1, 35, c); }
      p.rect(56, 7, 80, 2, '#7ff0ff'); p.rect(56, 34, 80, 2, '#7ff0ff'); p.rect(56, 9, 2, 25, '#7ff0ff'); p.rect(134, 9, 2, 25, '#7ff0ff');
      p.rect(BW.x0, 22, 9, 2, '#a8d0ff'); p.rect(W - 1 - BW.x0 - 8, 22, 9, 2, '#a8d0ff');
      p.rect(BW.x0, BW.top, BW.x1 - BW.x0, 1, '#7ff0ff');
      sideWalls(p, { upper: ['#0a0e22', '#0c1028'], rail: '#7ff0ff', lower: '#06081a', railAt: 32, ceilingEdge: '#7ff0ff' });
      floor(p, (xw, zw) => { const gx = ((xw % 16) + 16) % 16; if (gx < 0.5 || (zw * 8) % 1 < 0.06) return ['#7ff0ff', 0.45]; return '#04060e'; });
      near(p, () => [6, W - 18].forEach((x) => {
        p.rect(x + 2, 66, 8, 14, '#a8d0ff'); p.rect(x + 3, 67, 6, 1, '#ffffff', 0.5);
        for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32; for (let t = 2; t < 24; t++) p.px(Math.round(x + 6 + Math.cos(a) * t * 0.6), Math.round(66 + Math.sin(a) * t), i % 2 ? '#1f5a4a' : '#2a7a6a'); }
      }));
    }
    if (r < 3) [[30, 22], [W - 34, 22], [42, 14], [W - 46, 14]].forEach(([x, y], i) => p.g(i % 2 ? 'sc-pulse' : 'sc-pulse2', () => { p.rect(x, y, 3, 4, r === 1 ? '#7ff0ff' : '#ffb347'); p.rect(x + 1, y + 1, 1, 2, '#fff4d0'); p.px(x + 1, y + 4, '#c84a1a'); p.px(x + 1, y - 1, '#ffb347'); }));
    if (r !== 1) [BW.x0 + 3, W - 1 - BW.x0 - 4].forEach((x) => { p.rect(x, 24, 3, 3, '#ffb347'); p.rect(x + 1, 27, 1, 3, '#ffd75e'); p.px(x, 30, '#ffd75e'); p.px(x + 2, 30, '#ffd75e'); });
    if (r === 2) {
      // R2: closer. The hole fills the window and the disk is lensed over and under it.
      p.rect(VIEW.x0, VIEW.y0, VIEW.x1 - VIEW.x0, VIEW.y1 - VIEW.y0, '#020108');
      for (let i = 0; i < 70; i++) { const x = VIEW.x0 + Math.floor(rnd(i, 3, 2) * 76); const y = VIEW.y0 + Math.floor(rnd(i, 4, 2) * 25); const dx = x - 96; const dy = y - 21; if (dx * dx + dy * dy > 200) p.px(x, y, '#ffffff', 0.4 + rnd(i, 5, 2) * 0.6); }
      const cx = 96; const cy = 21;
      const col = (t) => (t < 0.3 ? '#fff4d0' : t < 0.5 ? '#ffd75e' : t < 0.75 ? '#ff9a3a' : '#c84a1a');
      // lensed arc over the top and under the bottom
      p.circle(cx, cy, 11, (x, y, dx, dy, d) => (d > 9.5 ? (dy < 0 ? (d > 10.4 ? ['#ff9a3a', 0.8] : '#ffd75e') : (d > 10.4 ? ['#c84a1a', 0.6] : ['#ff9a3a', 0.8])) : null));
      p.circle(cx, cy, 9.5, (x, y, dx, dy, d) => (d > 8.6 ? '#fff4d0' : null));
      for (let y = -3; y <= 3; y++) {
        const half = Math.round(38 * Math.sqrt(1 - (y * y) / 12));
        for (let x = -half; x <= half; x++) {
          const t = Math.abs(x) / 38; if (cx + x < VIEW.x0 || cx + x >= VIEW.x1) continue;
          if (Math.abs(y) <= 1 || t < 0.6) p.px(cx + x, cy + y, col(t), Math.abs(y) > 1 ? 0.6 : 1);
        }
      }
      p.disc(cx, cy, 8.4, '#000000');
      p.rect(cx - 9, cy, 19, 1, '#fff4d0'); p.rect(cx - 8, cy + 1, 17, 1, '#ffd75e', 0.7);
      p.g('sc-pulse', () => p.circle(cx, cy, 9.5, (x, y, dx, dy, d) => (d > 8.4 && d <= 9.5 ? ['#ffffff', 0.7] : null)));
      // curtains deepen to crimson and gold
      for (let x = BW.x0; x < 57; x++) { const k = (x - BW.x0) % 3; const c = k === 0 ? '#2a0610' : k === 1 ? '#6a1020' : '#9a2a30'; p.rect(x, BW.top + 1, 1, 35, c); p.rect(W - 1 - x, BW.top + 1, 1, 35, c); }
      [BW.x0 + 3, W - 1 - BW.x0 - 4].forEach((x) => { p.rect(x, 24, 3, 3, '#ffb347'); p.rect(x + 1, 27, 1, 3, '#ffd75e'); });
      p.rect(BW.x0, 22, 9, 2, '#ffb347'); p.rect(W - 1 - BW.x0 - 8, 22, 9, 2, '#ffb347');
    }
    if (r === 3) {
      // R3: beyond the horizon. Through the hole and out of a white hole: everything inverts to light.
      const cx = 96; const cy = 21;
      for (let y = VIEW.y0; y < VIEW.y1; y++) for (let x = VIEW.x0; x < VIEW.x1; x++) {
        const dx = x + 0.5 - cx; const dy = (y + 0.5 - cy) * 1.4; const d = Math.sqrt(dx * dx + dy * dy);
        const a = Math.atan2(dy, dx);
        let c = d < 4 ? '#ffffff' : d < 6 ? '#fff4d0' : d < 8 ? '#e0d0ff' : null;
        if (!c) {
          const ring = Math.floor(d / 4) % 2;
          const streak = (hash(Math.floor((a + Math.PI) * 18), 0, 7) % 5 === 0) && d > 10;
          c = streak ? (d < 22 ? '#ffffff' : '#c8a8ff') : ring ? '#3a1a6a' : '#1a0a3a';
          if (d > 30) c = streak ? '#a8d0ff' : '#0a0420';
          if (!streak && d > 8 && d < 11) c = '#b080ff';
        }
        p.px(x, y, c);
      }
      p.g('sc-pulse', () => p.disc(cx, cy, 5, '#ffffff', 0.6));
      // window frame becomes white gold, curtains turn to gold silk
      p.rect(56, 7, 80, 2, '#fff0c0'); p.rect(56, 34, 80, 2, '#fff0c0'); p.rect(56, 9, 2, 25, '#fff0c0'); p.rect(134, 9, 2, 25, '#fff0c0');
      for (let x = BW.x0; x < 56; x++) { const k = (x - BW.x0) % 3; const c = k === 0 ? '#8a5a10' : k === 1 ? '#c9a24a' : '#ffe08a'; p.rect(x, BW.top + 1, 1, 35, c); p.rect(W - 1 - x, BW.top + 1, 1, 35, c); }
      p.rect(BW.x0, 22, 9, 2, '#fff4d0'); p.rect(W - 1 - BW.x0 - 8, 22, 9, 2, '#fff4d0');
      // light spills on the side walls: violet marble lines in stepped bands
      for (let x = 0; x < BW.x0; x++) { const y = Math.round(wallY(32, x)); p.rect(x, y, 1, 2, '#fff0c0'); p.rect(W - 1 - x, y, 1, 2, '#fff0c0'); }
      // floating lanterns
      [[30, 22], [W - 34, 22], [42, 14], [W - 46, 14]].forEach(([x, y], i) => p.g(i % 2 ? 'sc-pulse' : 'sc-pulse2', () => { p.rect(x, y, 3, 4, '#fff4d0'); p.rect(x + 1, y + 4, 1, 1, '#ffb347'); p.px(x + 1, y - 1, '#ffb347'); }));
    }
  }

  // ======================================================== art per rank, table colours, dealer outfits
  const BASE = { orbit: orbit, liner: liner, mars: mars, horizon: horizon };
  const VARS = {
    orbit: [
      {},
      { '--rail': '#5a5060', '--rail-light': '#ffb347', '--rail-dark': '#2a2030' },
      { '--rail': '#b8c0cc', '--rail-light': '#ffffff', '--rail-dark': '#5a6470', '--felt': '#127a8a', '--felt-dark': '#0a4e5a', '--felt-line': '#ffffff' },
      { '--rail': '#8a6a20', '--rail-light': '#ffe08a', '--rail-dark': '#4a3410', '--felt': '#0c5a5a', '--felt-dark': '#073a3a', '--felt-line': '#ffd75e' },
    ],
    liner: [
      {},
      { '--rail-light': '#ffd75e', '--rail': '#6a1a2a', '--felt-line': '#ffd75e' },
      { '--rail': '#2a2f6a', '--rail-light': '#7ff0ff', '--rail-dark': '#14163a', '--felt': '#1f4a8a', '--felt-dark': '#143060', '--felt-line': '#e0ffff' },
      { '--rail': '#c9a24a', '--rail-light': '#ffe08a', '--rail-dark': '#6a4a10', '--felt': '#3a1f6a', '--felt-dark': '#26124a', '--felt-line': '#ffd75e' },
    ],
    mars: [
      {},
      { '--rail': '#141a24', '--rail-light': '#3fe0e0', '--rail-dark': '#06080c', '--felt-line': '#3fe0e0' },
      { '--rail': '#2a1010', '--rail-light': '#e0702a', '--rail-dark': '#100404', '--felt': '#7a2a10', '--felt-dark': '#521a08', '--felt-line': '#ffd75e' },
      { '--rail': '#1a0e30', '--rail-light': '#ff7ad8', '--rail-dark': '#08040f', '--felt': '#1f3a7a', '--felt-dark': '#142858', '--felt-line': '#9ad0ff' },
    ],
    horizon: [
      {},
      { '--rail': '#0e1a3a', '--rail-light': '#7ff0ff', '--rail-dark': '#04081a', '--felt': '#0e1a40', '--felt-dark': '#081028', '--felt-line': '#a8d0ff' },
      { '--rail': '#2a0610', '--rail-light': '#ffb347', '--rail-dark': '#120206', '--felt': '#2a0a1a', '--felt-dark': '#1a0610', '--felt-line': '#ffd75e' },
      { '--rail': '#cbb880', '--rail-light': '#fff4d0', '--rail-dark': '#6a5a30', '--felt': '#2a0f40', '--felt-dark': '#1a0828', '--felt-line': '#fff0c0' },
    ],
  };
  const DEALER = {
    orbit: [{}, { trim: '#ffb347', badge: '#ffb347', neckColor: '#ffb347' }, { metal: '#e8ecf4', metalDark: '#9aa4b4', outfit: '#c8d0dc', outfitDark: '#9aa4b4', shirt: '#4a5468', trim: '#7ff0ff' },
      { metal: '#ffd75e', metalDark: '#c9a24a', outfit: '#1a1a22', outfitDark: '#08080c', shirt: '#2a2030', trim: '#ffd75e', badge: '#fff4d0', neckColor: '#ffd75e', visor: '#7ff0ff' }],
    liner: [{}, { outfit: '#5a0f20', outfitDark: '#3a0812', tie: '#ffd75e' }, { epaulettes: '#e0ffff', neckColor: '#7ff0ff', helmet: '#e0ffff' },
      { outfit: '#fbf6e6', outfitDark: '#c8c2ae', shirt: '#1a1d5a', neckColor: '#c9a24a', epaulettes: '#ffd75e', trim: '#ffd75e', helmetRing: '#ffd75e', badge: '#ffd75e' }],
    mars: [{}, { trim: '#3fe0e0', neckColor: '#ff7ad8' }, { outfit: '#3a1a10', outfitDark: '#200a06', trim: '#e0702a', neckColor: '#e0702a' },
      { outfit: '#2a1a4a', outfitDark: '#160c2a', shirt: '#9ad0ff', trim: '#ff7ad8', neckColor: '#ff7ad8', hairHi: '#9ad0ff', badge: '#ff7ad8' }],
    horizon: [{}, { trim: '#7ff0ff', neckColor: '#7ff0ff', antennaTip: '#7ff0ff', badge: '#7ff0ff' }, { outfit: '#3a0a14', outfitDark: '#1a0408', trim: '#ffb347' },
      { outfit: '#2a0f40', outfitDark: '#140620', shirt: '#fff0c0', trim: '#ffd75e', neckColor: '#ffffff', antennaTip: '#ffffff', badge: '#ffffff', crown: true }],
  };

  // ======================================================== ranks
  const ROMAN = ['', 'I', 'II', 'III'];
  const MAX = 3;
  const NAMES = {
    orbit: ['', 'Orbital Sunrise', 'Moon Base', 'The Golden Ring'],
    liner: ['', 'Gala Night', 'Comet Field', 'Grand Arrival'],
    mars: ['', 'Colony Lights', 'Blue Sunset', 'Dust Storm'],
    horizon: ['', 'Lensing', 'Jets', 'Beyond'],
  };
  const ENDLESS = { easy: 'orbit', medium: 'liner', hard: 'mars', expert: 'horizon' };

  // Rank pips on the front of the table and Zyx's crown at Rank III, drawn after the table and the dealer.
  function after3d(p, id, r) {
    const { cx, cy } = T3;
    const y = cy + T3.ry + 1; const gap = 5; const x0 = cx - ((r - 1) * gap) / 2;
    p.rect(cx - 2 - (r - 1) * 2.5 - 1, y - 1, (r - 1) * gap + 7, 4, '#000000', 0.55);
    for (let i = 0; i < r; i++) {
      const x = Math.round(x0 + i * gap);
      p.g(i % 2 ? 'sc-pulse2' : 'sc-pulse', () => { p.px(x, y - 1, '#fff4d0'); p.rect(x - 1, y, 3, 1, '#ffd75e'); p.px(x, y + 1, '#c9a24a'); });
    }
    if (id === 'horizon' && r === 3) p.out.push(CROWN);
  }
  const CROWN = '<g transform="translate(84 24)"><rect x="9" y="1" width="6" height="2" fill="#ffd75e"/><rect x="9" y="0" width="1" height="1" fill="#ffd75e"/><rect x="11" y="-1" width="2" height="2" fill="#ffd75e"/><rect x="14" y="0" width="1" height="1" fill="#ffd75e"/><rect x="11" y="1" width="2" height="1" fill="#ff3ac8"/><rect x="11" y="-1" width="1" height="1" fill="#fff4d0"/></g>';

  // ======================================================== window glass, for the effects layer and the scene events
  // Only the ranks whose window changes: the others keep their base scene's glass. A cutout is a solid thing added in front of
  // the base window (the glass stays the base scene's, minus the cutout).
  // view: the whole window minus its bars; glass: only the open sky (planets and ground stay solid).
  const moonHz = (() => { const n = vnoise(21, 5); const a = {}; for (let x = 56; x < 136; x++) a[x] = 25 + Math.round(Math.sin(x / 11) * 1.5 + n(x, 0) * 2); return a; })();
  const inDisc = (x, y, cx, cy, r) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 < r * r;
  const goldRing = (x, y) => { const t = (x + 0.5 - 112) / 34; if (Math.abs(t) >= 1) return false; const h = 7 * Math.sqrt(1 - t * t); const tilt = (x - 112) * 0.09; return [Math.round(23 + h + tilt), Math.round(23 - h + tilt)].some((ry) => y >= ry && y <= ry + 1); };
  const giant = (x, y) => { const dx = x + 0.5 - 120; const dy = y + 0.5 - 27; if (dx * dx + dy * dy < 121) return true; const rx = (dx + dy * 0.8) / 22; const ry = (dy - dx * 0.15) / 4.2; const rd = Math.sqrt(rx * rx + ry * ry); return rd > 0.72 && rd < 1.02; };
  const LOOKS = {
    // Orbital Sunrise keeps the base window; only the docked shuttle is solid (cut out of the base scene's glass)
    orbit_p1: { cutout: (x, y) => x >= 102 && x < 126 && y >= 14 && y < 19 },
    orbit_p2: {
      view: (x, y) => x >= 56 && x < 136 && y >= 9 && y < 35 && ![76, 96, 116].includes(x),
      sky: (x, y) => y < moonHz[x] && !inDisc(x, y, 112, 15, 7.5),
      windows: [[56, 9, 80, 26]],
    },
    orbit_p3: {
      view: (x, y) => x >= 54 && x < 138 && y >= 9 && y < 35 && ![75, 96, 117].includes(x),
      sky: (x, y) => !inDisc(x, y, 112, 23, 10) && !goldRing(x, y) && !inDisc(x, y, 64.5, 14.5, 2.5),
      windows: [[54, 9, 84, 26]],
    },
    liner_p2: {
      view: (x, y) => inDisc(x, y, 64, 23, 7) || inDisc(x, y, 128, 23, 7) || inDisc(x, y, 96, 22, 6),
      sky: () => true,
      windows: [['c', 64, 23, 7], ['c', 128, 23, 7], ['c', 96, 22, 6]],
    },
    liner_p3: {
      view: (x, y) => x >= 52 && x < 140 && y >= 14 && y < 37 && ![74, 96, 118].includes(x),
      sky: (x, y) => !giant(x, y) && !inDisc(x, y, 68.5, 20.5, 2.5),
      windows: [[52, 14, 88, 23]],
    },
  };
  Object.values(LOOKS).forEach((l) => { if (l.cutout) return; const v = l.view; const s = l.sky; l.glass = (x, y) => v(x, y) && s(x, y); });

  // ======================================================== registering the twelve scenes
  const T = root.Scenarios; const D = root.ScenarioDealers;
  Object.keys(BASE).forEach((id) => {
    const base = T.SCENES[id];
    for (let r = 1; r <= MAX; r++) {
      const nid = `${id}_p${r}`;
      // two tables had their ranks swapped after they were drawn: the art keeps its own order
      const k = id === 'horizon' && (r === 1 || r === 2) ? 3 - r : id === 'mars' && (r === 2 || r === 3) ? 5 - r : r;
      T.SCENES[nid] = Object.assign({}, base, {
        vars: Object.assign({}, base.vars, VARS[id][k]),
        subtitle: `Rank ${ROMAN[r]} · ${NAMES[id][r]}`,
        room3d: (p) => { base.room3d(p); BASE[id](p, r); },
        after3d: (p) => after3d(p, id, r),
        prestige: { base: id, rank: r },
      });
      if (D) D.DEALERS[nid] = Object.assign({}, D.DEALERS[id], DEALER[id][k]);
    }
  });

  const progress = () => (root.Modes ? root.Modes.load().prestige || {} : {});
  root.Prestige = {
    MAX, ROMAN, NAMES, ENDLESS,
    /** The rank reached on a difficulty's Endless table, 0 to 3. */
    rank: (difficulty) => Math.max(0, Math.min(MAX, progress()[difficulty] | 0)),
    /** The scene for a mode: Endless tables show their rank's scenery, everything else its usual room. */
    sceneFor(type, difficulty) {
      const id = T.forMode(type, difficulty);
      if (type !== 'endless' || !id) return id;
      const r = root.Prestige.rank(difficulty);
      return r ? `${id}_p${r}` : id;
    },
    /** 'orbit_p2' -> { base: 'orbit', rank: 2 }; a plain scene -> { base: id, rank: 0 }. */
    of: (id) => (T.SCENES[id] && T.SCENES[id].prestige) || { base: id, rank: 0 },
    rankName: (difficulty, r) => NAMES[ENDLESS[difficulty]] ? NAMES[ENDLESS[difficulty]][r] || '' : '',
    /** Window glass of a rank whose window changed shape, or null (then the base scene's glass applies). */
    look: (id) => LOOKS[id] || null,
  };
})(window);
