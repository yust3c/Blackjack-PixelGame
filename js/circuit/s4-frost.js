(function () {
  'use strict';
  const { W, H, BW, wallY, wallScale, sideCols, wallBand, wallLine, floor3d, hash, ease, shaft, vignette, ring } = HD;
  // ---- avalanche: a slab cracks off the big peak, a powder cloud races down its lit face and swallows the pines
  function avalanche(p, k, t) {
    const sx = 80, sy = 16.5;                      // fracture line just under the left summit (peak at 82, 13.5)
    const run = Math.min(1, Math.max(0, (k - 0.14) / 0.5));
    const fr = run * run * (3 - 2 * run);
    const fx = sx - fr * 15, fy = sy + fr * 13.5;  // front follows the slope down to the forest
    const settle = Math.max(0, (k - 0.62) / 0.38);
    const fade = 1 - Math.max(0, (k - 0.8) / 0.2);
    clipWin(p, () => {
      // the fracture: a dark crown line, then the slab edge
      if (k > 0.04) { const c = Math.min(1, (k - 0.04) / 0.08); for (let x = sx - 4; x < sx - 4 + 9 * c; x += 0.5) p.rect(x, sy - (x - (sx - 4)) * 0.18, 0.5, 0.5, '#2a4a70'); p.rect(sx - 4, sy + 0.5, 9 * c, 0.5, '#ffffff', 0.9); }
      // fresh snow smeared down the slope behind the slide
      if (run > 0) for (let d = 0; d < fr * 15; d += 1) p.disc(sx - d, sy + d * 0.9 + 0.5, 1.8 + d * 0.08, '#dfeaf6', 0.55);
      // the powder cloud: many small billows hugging the slope, densest and tallest at the front
      if (run > 0) {
        for (let i = 0; i < 70; i++) {
          const h1 = hash(i, 1), h2 = hash(i, 2), h3 = hash(i, 3);
          const d = fr * 15 * (1 - h1 * h1);
          const lat = (h2 - 0.5) * (2 + d * 0.35);
          const bob = Math.sin(t * 4 + i) * 0.4;
          const x = sx - d + lat * 0.67, y = sy + d * 0.9 + lat * 0.74 - 0.8 + bob - settle * (1.5 + h3 * 3);
          const r = (0.7 + (d / 15) * 1.6 * (0.6 + h3)) * (1 + settle * 0.5);
          p.disc(x + r * 0.35, y + r * 0.3, r, '#9ab4d4', 0.75 * fade);
          p.disc(x, y, r * 0.9, h3 < 0.5 ? '#eef6fc' : '#ffffff', 0.95 * fade);
        }
        for (let i = 0; i < 16; i++) { const d = fr * 15 * hash(i, 7); const up = ((t * 3 + hash(i, 8) * 4) % 4); p.hp(sx - d + hash(i, 9) * 3, sy + d * 0.9 - 2 - up, '#ffffff', 0.6 * fade * (1 - up / 4)); }
      }
      // reaching the forest: the cloud spreads sideways and buries the treeline
      if (settle > 0) {
        const w = 6 + settle * 22;
        for (let x = fx - w; x < fx + w * 0.7; x += 0.5) { const h = (2.5 + Math.sin(x * 0.9 + t * 2) * 0.8) * (1 - Math.abs(x - fx) / (w + 1)) * 2.2; p.rect(x, 31 - h, 0.5, h + 0.5, '#eef6fc', 0.95 * fade); p.hp(x, 31 - h, '#ffffff', fade); }
      }
    });
  }
  const C = { i0: '#2a5478', i1: '#4a7aa4', i2: '#7aa8cc', i3: '#9ac8e8', i4: '#b4daf2', i5: '#d4ecfa', i6: '#eef8ff', fl: '#ffe8a8' };
  const winW = (y) => (y < 9 ? 0 : y < 21 ? 29 * Math.sqrt(Math.max(0, 1 - ((21 - y) / 12) ** 2)) : y < 34 ? 29 : 0);
  const inWin = (x, y) => Math.abs(x - 96) < winW(y);
  function clipWin(p, fn) { p.g.save(); p.g.beginPath(); for (let y = 9; y < 34; y += 0.5) { const w = winW(y); if (w > 0) p.g.rect(96 - w, y, 2 * w, 0.5); } p.g.clip(); fn(); p.g.restore(); }
  function brickWall(p, x0, x1, y0, y1) {
    for (let y = y0; y < y1; y += 4) {
      const row = Math.round((y - y0) / 4), off = row % 2 ? 4.5 : 0;
      for (let x = x0 - off; x < x1; x += 9) {
        const a = Math.max(x, x0), b = Math.min(x + 8.5, x1); if (b <= a) continue; const n = hash(Math.round(x), row + 40);
        const base = n < 0.25 ? C.i3 : n < 0.55 ? C.i4 : n < 0.8 ? '#a6d2ee' : C.i5; const hh = Math.min(3.5, y1 - y);
        p.rect(a, y, b - a, hh, base); p.rect(a, y, b - a, 0.5, C.i6, 0.8); p.rect(a, y, 0.5, hh, C.i6, 0.5); p.rect(a, y + hh - 1, b - a, 1, C.i2, 0.45);
        if (n > 0.86) { p.rect(a + 1.5, y + 1, b - a - 3, 1.5, '#ffffff', 0.55); p.rect(a + 2.5, y + 1.5, b - a - 5, 0.5, '#ffffff', 0.7); }
        if (n < 0.1) p.line(a + 1, y + 0.5, a + 3, y + 2.5, '#ffffff', 0.6); // a frozen crack
        if (hash(Math.round(x), row + 77) < 0.3) p.hp(a + (b - a) * hash(row, Math.round(x)), y + 1.5, '#5a8ab8', 0.6); // bubble
      }
      p.rect(x0, y + 3.5, x1 - x0, 0.5, C.i1);
    }
  }
  const FROST = {
    id: 'f-frost', name: 'Frostpeak Invitational', stop: 4, place: 'Ice Hotel',
    pitch: 'A hotel carved entirely from ice at the top of the mountain. Glowing blue blocks, a great arched window onto the peaks and the aurora, an icicle chandelier and reindeer pelts. Ingrid deals in a white fur parka and never blinks.',
    looks: [
      ['Room', 'Walls of ice blocks, each one lit from inside with trapped bubbles and cracks, a vaulted ice ceiling with ribs, carved pillars with spade reliefs, an icicle chandelier, candles in ice niches, reindeer pelts on the walls and snow drifted into every corner.'],
      ['Through the window', 'The aurora rippling over a moonlit sky, three snowy peaks, a pine forest, a lit cabin far away and a snowfield right outside the glass.'],
      ['Corners', 'An ice bear sculpture on a pedestal on the left. On the right an ice bar with a bottle chilling in a carved bucket and frosted glasses.'],
      ['Floor', 'Polished ice that mirrors the window and the candles, with a white fur rug under the table.'],
      ['Ambient', 'Aurora waves, snow falling outside, candles flickering, the chandelier sparkling, glints sliding over the ice, frost breath on the glass.'],
      ['Table', 'Glacier-blue felt, a rail of clear ice.'],
    ],
    felt: { felt: '#1a4a7a', line: '#eef8ff' }, rail: { rail: '#bfe8ff', light: '#ffffff', dark: '#6a9ac8', metal: '#eef8ff' }, cardBack: '#2f4aa0',
    dealer: HD.INGRID({ outfit: '#eef2f6', outfitDark: '#b8c8da', shirt: '#2f4aa0', extra: (p) => { HD.INGRID({}).extra(p); for (let x = 5; x < 19; x += 2) p.px(x, 19, '#c8bca8'); p.rect(3, 20, 18, 1, '#fbf6e6'); p.rect(11, 21, 2, 6, '#c8d4e2'); } }),
    dealerNote: 'Ingrid. Never blinks, never shivers, never misses a count.',
    events: [
      { name: 'The aurora flares', dur: 3800, bg(p, k, st) { st.boost = Math.sin(k * Math.PI); }, fg(p, k) { p.dith(0, 0, W, H, '#5fd068', 0.18 * Math.sin(k * Math.PI)); }, end(st) { st.boost = 0; } },
      { name: 'Avalanche on the peak', dur: 5600, shake: true, shakeUntil: 0.75, shakeAmp: 0.6,
        bg(p, k, st, t) { avalanche(p, k, t); }, fg(p, k) { if (k < 0.3 || k > 0.95) return; const e = Math.sin((k - 0.3) / 0.65 * Math.PI); for (let i = 0; i < 40; i++) { const y = ((k * 60 * (0.6 + hash(i, 2) * 0.6) + hash(i, 3) * 30) % 34); p.hp(30 + hash(i, 1) * 132, y, '#ffffff', 0.8 * e); } } },
      { name: 'Snowball hits the window', dur: 3200,
        fg(p, k) { if (k < 0.12) { const u = k / 0.12; p.disc(122 - u * 10, 12 + u * 7, 0.8 + u * 1.6, '#ffffff'); return; } const sl = (k - 0.12) * 7; const o = k > 0.75 ? (1 - k) / 0.25 : 1; p.disc(112, 19 + sl * 0.4, 3.2, '#ffffff', 0.92 * o); p.disc(112, 19 + sl * 0.4, 2, '#eef8ff', o); for (let i = 0; i < 11; i++) { const a = i * 0.58; p.rect(112 + Math.cos(a) * (4 + (i % 3)), 19 + sl * 0.4 + Math.sin(a) * 3.5, 1, 0.5, '#ffffff', 0.85 * o); } [109.5, 112, 114].forEach((x, i) => p.rect(x, 20, 1, sl * (0.6 + i * 0.25), '#ffffff', 0.55 * o)); } },
      { name: 'Footprints', secret: true, dur: 7000,
        bg(p, k, st, t) { const n = Math.min(12, Math.floor(k * 16)); const o = k > 0.85 ? (1 - k) / 0.15 : 1;
          for (let i = 0; i < n; i++) { const u = i / 11; const x = 14 + u * 40 + (i % 2 ? 1.5 : -1.5), y = 98 - u * 50; const s = 1.8 - u * 1; if (y < 50) continue; p.ell(x, y, 1.4 * s, 0.7 * s, '#6a8ab0', o); [-1, 0, 1].forEach((d) => p.hp(x + d * 0.9 * s, y - 0.9 * s, '#6a8ab0', o)); }
          if (k > 0.55 && k < 0.8) clipWin(p, () => { const e = Math.sin((k - 0.55) / 0.25 * Math.PI); const x = 80, y = 26; p.rect(x, y - 4, 2.5, 4.5, '#e8eef4', e * 0.85); p.disc(x + 1.2, y - 4.5, 1.4, '#e8eef4', e * 0.85); p.hp(x + 0.7, y - 4.8, '#20202a', e); p.hp(x + 1.7, y - 4.8, '#20202a', e); });
        } },
    ],
    room(p, st) {
      p.rect(0, 0, W, H, C.i0);
      // ---- back wall: ice blocks
      brickWall(p, 48, 144, 6, 42);
      // window: thick bevelled ice arch
      for (let y = 7; y < 36; y += 0.5) { const hw = winW(Math.max(9, y)) + 3.5; if (y > 34) continue; p.rect(96 - hw, y, 2 * hw, 0.5, C.i6); p.rect(96 - hw, y, 1, 0.5, '#ffffff'); p.rect(96 + hw - 1, y, 1, 0.5, C.i3); p.rect(96 - hw + 1, y, 1.5, 0.5, C.i5); p.rect(96 + hw - 2.5, y, 1.5, 0.5, C.i4); }
      p.rect(63, 34, 66, 2, C.i6); p.rect(63, 35.5, 66, 0.5, C.i2); p.rect(64, 34, 64, 0.5, '#ffffff');
      // sky
      clipWin(p, () => {
        p.vgrad(60, 9, 72, 25, ['#04081c', '#070e28', '#0a1434', '#0e1a42', '#152452', '#1c2e60']);
        for (let i = 0; i < 70; i++) { const x = 66 + hash(i, 1) * 60, y = 9.5 + hash(i, 2) * 15; p.rect(x, y, 0.5, 0.5, '#fbf6e6', 0.3 + hash(i, 3) * 0.7); }
        p.disc(116, 13.5, 2.6, '#fbf6e6'); p.disc(116.8, 13, 2.2, '#0a1434', 0); p.hp(115, 13, '#c8d4e2'); p.hp(116.5, 14.5, '#c8d4e2'); p.ell(116, 13.5, 4.5, 4.5, '#fbf6e6', 0.08);
        // peaks with lit and shadow sides + snow
        for (let x = 64; x < 128; x += 0.5) {
          const peaks = [[82, 13.5, 0.9], [106, 10.5, 1.0], [123, 17, 0.8], [70, 19, 0.9]];
          let top = 34, side = 0;
          peaks.forEach(([px, py, sl]) => { const yy = py + Math.abs(x - px) * sl; if (yy < top) { top = yy; side = x > px ? 1 : 0; } });
          const jag = hash(Math.round(x * 2), 5) * 0.6; top += jag;
          p.rect(x, top, 0.5, 34 - top, side ? '#7a9ac0' : '#dbe8f4');
          p.rect(x, top + 3 + jag * 3, 0.5, 34 - top, side ? '#4a6a90' : '#a8c0dc');
          if (hash(Math.round(x * 2), 9) < 0.3) p.rect(x, top + 1.5, 0.5, 1.5, side ? '#5a7aa0' : '#bcd0e8');
          p.hp(x, top, '#ffffff', side ? 0.4 : 0.9);
        }
        // pine forest + a lit cabin
        for (let x = 62; x < 130; x += 0.5) { const tr = Math.floor(x / 2.5); const h = 3 + hash(tr, 6) * 3; const cx = tr * 2.5 + 1.25; const w = Math.max(0, (1 - Math.abs(x - cx) / 1.25)) * h; if (w > 0) { p.rect(x, 31 - w, 0.5, w + 1, '#0e2a24'); if (hash(tr, 7) < 0.5 && Math.abs(x - cx) < 0.3) p.hp(x, 31 - w, '#eef8ff'); } }
        p.rect(88, 29, 4, 2.5, '#2a1a10'); p.rect(87.5, 28, 5, 1, '#eef8ff'); p.rect(89, 30, 1, 1, '#ffd75e'); p.hp(91, 30, '#ffd75e');
        p.rect(60, 31, 72, 3, '#dbe8f4'); for (let x = 60; x < 132; x += 0.5) if (hash(Math.round(x * 2), 11) < 0.3) p.hp(x, 31, '#ffffff');
      });
      // pillars with spade reliefs either side of the window
      [[52, 8], [132, 8]].forEach(([x, w]) => { p.rect(x, 6, w, 36, C.i5); p.rect(x, 6, 1, 36, '#ffffff'); p.rect(x + w - 1.5, 6, 1.5, 36, C.i2); p.rect(x - 1, 6, w + 2, 2, C.i6); p.rect(x - 1, 39, w + 2, 3, C.i6); p.rect(x - 1, 41.5, w + 2, 0.5, C.i2);
        for (let k = 0; k < 36; k += 0.5) if (Math.floor(k * 2) % 3 === 0) p.rect(x + 2, 8 + k * 0.85, 0.5, 0.5, C.i3, 0.6);
        const sx = x + w / 2, sy = 20; p.disc(sx - 1.2, sy + 0.6, 1.5, C.i3); p.disc(sx + 1.2, sy + 0.6, 1.5, C.i3); for (let k = 0; k < 3; k += 0.5) p.rect(sx - k * 0.85, sy - 3 + k, k * 1.7 + 0.5, 0.5, C.i3); p.rect(sx - 0.25, sy + 1, 0.5, 2.5, C.i3); p.rect(sx - 1, sy + 3, 2, 0.5, C.i3); p.hp(sx - 1.5, sy, '#ffffff'); });
      // candle niches in the back wall
      st.candles = [[60, 30], [140, 30], [72, 9.5], [120, 9.5]].filter(([x, y]) => !inWin(x, y));
      [[60, 30], [140, 30]].forEach(([x, y]) => { p.rect(x - 2.5, y - 4, 5, 5, C.i1); p.disc(x, y - 4, 2.5, C.i1); p.rect(x - 0.5, y - 1.5, 1, 2, '#fbf6e6'); });
      // ---- vaulted ceiling with ice ribs
      HD.ceiling(p, (xw, zw) => { const v = ((zw * 4) % 1 + 1) % 1; if (v < 0.12) return C.i6; if (v < 0.2) return C.i3; const n = hash(Math.floor(xw / 6), Math.floor(zw * 8)); return n < 0.5 ? C.i2 : '#86b2d4'; });
      p.rect(48, 5, 96, 1, C.i6); p.rect(48, 5.5, 96, 0.5, C.i2);
      // icicles along the top of the back wall and side walls
      for (let x = 48; x < 144; x += 1) { const L = 0.8 + hash(x, 21) * 3; p.rect(x, 6, 0.5, L, '#eef8ff'); p.hp(x + 0.5, 6, C.i3); }
      // ---- side walls: ice blocks in perspective
      sideCols((x, xm, s) => {
        for (let yb = BW.top; yb < BW.bottom; yb += 4) {
          const row = Math.round((yb - BW.top) / 4); const col = Math.floor((x + (row % 2) * 4.5) / 9);
          const n = hash(col, row + 60); const c = n < 0.3 ? C.i3 : n < 0.6 ? C.i4 : n < 0.85 ? '#a6d2ee' : C.i5;
          const a = Math.max(0, wallY(yb, x)), b = wallY(Math.min(BW.bottom, yb + 4), x);
          [x, xm].forEach((xx) => { p.rect(xx, a, 0.5, b - a, c); p.rect(xx, a, 0.5, 0.5, C.i6, 0.7); p.rect(xx, b - s * 0.6, 0.5, s * 0.6, C.i1, 0.5); });
          if (((x + (row % 2) * 4.5) % 9) < 0.5) [x, xm].forEach((xx) => p.rect(xx, a, 0.5, b - a, C.i1, 0.6));
          if (n > 0.9) [x, xm].forEach((xx) => p.rect(xx, a + (b - a) * 0.3, 0.5, (b - a) * 0.3, '#ffffff', 0.4));
        }
      });
      sideCols((x, xm) => { const y = wallY(BW.top, x); for (let k = 0; k < 2 + hash(Math.round(x * 2), 4) * 4; k += 0.5) { p.hp(x, y + k, '#eef8ff', 0.9); p.hp(xm, y + k, '#eef8ff', 0.9); } }, 0, 48);
      // reindeer pelts hung on the walls
      [[11, 15], [W - 11, 15]].forEach(([cx, yb]) => { const xb = cx < 96 ? cx : W - cx; const s = wallScale(xb); const y = wallY(yb, xb); const w = 5 * s * 0.8, h = 6 * s * 0.75;
        p.ell(cx, y, w, h, '#7a5a3a'); p.ell(cx, y, w * 0.55, h * 0.8, '#c8b098'); p.ell(cx, y - h * 0.3, w * 0.3, h * 0.35, '#e8dcc8');
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => p.rect(cx + dx * w * 0.95 - 0.75, y + dy * h * 0.6 - 0.75, 1.5, 1.5 + (dy > 0 ? 1 : 0), '#6a4a30'));
        for (let k = -w; k < w; k += 1) p.rect(cx + k, y + Math.sqrt(Math.max(0, 1 - (k / w) ** 2)) * h - 0.5, 0.5, 0.5 + hash(Math.round(k * 2), 3), '#5a3a22');
        p.rect(cx - w, y - h - 0.5, 2 * w, 0.5, '#3a2a1a'); p.hp(cx - w, y - h, '#c9a24a'); p.hp(cx + w - 0.5, y - h, '#c9a24a'); });
      // ice niches with candles on the side walls
      st.sideCandles = [];
      [[7, 28], [33, 26]].forEach(([x, yb]) => { const o = HD.onWall(x, yb); const s = o.s; [x, W - x].forEach((xx) => { p.rect(xx - 2 * s, o.y - 4 * s, 4 * s, 4.5 * s, C.i1); p.disc(xx, o.y - 4 * s, 2 * s, C.i1); p.rect(xx - 2.2 * s, o.y + 0.5 * s, 4.4 * s, 0.8 * s, C.i6); p.rect(xx - 0.4 * s, o.y - 1.6 * s, 0.8 * s, 2 * s, '#fbf6e6'); st.sideCandles.push([xx, o.y - 1.6 * s, s]); }); });
      // ---- floor: polished ice tiles, reflections, fur rug, drifts
      floor3d(p, (xw, zw, x, y) => {
        const tx = Math.floor(xw / 14), tz = Math.floor(zw * 5);
        if (Math.abs(xw / 14 - Math.round(xw / 14)) < 0.03 || Math.abs(zw * 5 - Math.round(zw * 5)) < 0.03) return '#6a98c0';
        // reflection of the window right behind the table
        if (Math.abs(xw) < 30 && zw > 0.8) return zw > 0.93 ? '#2a4a80' : '#4a70a4';
        const n = hash(tx, tz); return n < 0.5 ? '#8ab8dc' : '#7eb0d6';
      });
      for (let i = 0; i < 40; i++) { const x = hash(i, 51) * W, y = 44 + hash(i, 52) * 60; p.rect(x, y, 2 + hash(i, 53) * 4, 0.5, '#ffffff', 0.4); }
      p.ell(96, 93, 62, 12, '#e8e4dc'); p.ell(96, 93, 60.5, 11, '#f4f0e8');
      for (let a = 0; a < Math.PI * 2; a += 0.04) { const r = 1 + hash(Math.round(a * 50), 3) * 2; p.rect(96 + Math.cos(a) * (62 + r * 0.5), 93 + Math.sin(a) * (12 + r * 0.3), 0.5, 0.5 + r * 0.5, '#e8e4dc'); }
      for (let i = 0; i < 160; i++) { const a = hash(i, 61) * Math.PI * 2, r = Math.sqrt(hash(i, 62)); p.rect(96 + Math.cos(a) * r * 58, 93 + Math.sin(a) * r * 10, 1, 0.5, '#d8d0c4', 0.7); }
      // snow drifts along the walls
      sideCols((x, xm, s) => { const y = wallY(BW.bottom, x); const h = (1.5 + Math.sin(x / 3) * 0.8 + hash(Math.round(x * 2), 8) * 0.5) * s; p.rect(x, y - h, 0.5, h + 1, '#eef8ff'); p.rect(xm, y - h, 0.5, h + 1, '#eef8ff'); p.hp(x, y - h, '#ffffff'); p.hp(xm, y - h, '#ffffff'); });
      for (let x = 48; x < 144; x += 0.5) { const h = 0.8 + Math.abs(Math.sin(x / 5)) * 1.2; p.rect(x, 42 - h, 0.5, h, '#eef8ff'); }
      // ---- left corner: ice bear on a pedestal
      { const x = 12, y = 78;
        p.rect(x - 10, y, 20, 10, C.i3); p.rect(x - 10, y, 20, 1, C.i6); p.rect(x + 6, y, 4, 10, C.i1); p.rect(x - 11, y - 1, 22, 1.5, C.i5);
        const ice = C.i5, sh = C.i2; p.ell(x, y - 7, 10, 6.5, C.i1); p.disc(x - 9, y - 10, 4.5, C.i1); p.rect(x - 15, y - 11, 5, 4.5, C.i1);
        p.ell(x, y - 7, 9, 5.5, ice); p.ell(x + 3, y - 6, 6, 4.5, C.i4); p.rect(x - 8, y - 5, 3, 5, ice); p.rect(x + 5, y - 5, 3, 5, sh); p.rect(x - 3, y - 4, 2.5, 4, ice);
        p.disc(x - 9, y - 10, 3.5, ice); p.rect(x - 14, y - 10, 4, 2.5, ice); p.rect(x - 14, y - 8, 3, 0.5, sh); p.disc(x - 8, y - 13, 1, ice); p.hp(x - 10.5, y - 11, C.i0); p.hp(x - 14, y - 10, C.i0);
        p.rect(x - 7, y - 12, 8, 0.5, '#ffffff'); p.rect(x - 6, y - 11.5, 1, 4, '#ffffff', 0.6); p.rect(x + 2, y - 10, 0.5, 6, '#ffffff', 0.5);
      }
      // ---- right corner: the ice bar
      { const x = W - 22, y = 70;
        p.rect(x, y, 24, 14, C.i4); p.rect(x, y, 24, 1, '#ffffff'); p.rect(x, y + 1, 24, 0.5, C.i2); for (let k = 0; k < 24; k += 4.5) p.rect(x + k, y + 1, 0.5, 13, C.i2, 0.6); p.rect(x, y + 6.5, 24, 0.5, C.i2, 0.5);
        p.rect(x + 2, y + 2, 20, 4, '#ffffff', 0.3);
        // bucket + bottle
        p.rect(x + 3, y - 5, 6, 5, C.i5); p.rect(x + 3, y - 5, 6, 0.5, '#ffffff'); p.rect(x + 8, y - 5, 1, 5, C.i2); p.rect(x + 5, y - 11, 2, 6.5, '#2a5a3a'); p.rect(x + 5.5, y - 12.5, 1, 1.5, '#2a5a3a'); p.rect(x + 5, y - 9, 2, 2, '#e8e0d0'); p.hp(x + 5, y - 10.5, '#9ad8aa');
        // frosted glasses
        [[13, 0], [17, 1]].forEach(([dx, i]) => { p.rect(x + dx, y - 4, 2.5, 3, '#eef8ff', 0.85); p.rect(x + dx + 1, y - 1, 0.5, 1, '#eef8ff'); p.rect(x + dx, y - 0.5, 2.5, 0.5, '#eef8ff'); p.rect(x + dx + 0.5, y - 3, 1.5, 1.5, i ? '#d84a6a' : '#e8c860', 0.8); });
      }
    },
    bg(p, t, st) {
      // aurora
      clipWin(p, () => {
        const b = 1 + (st.boost || 0) * 1.6;
        for (let x = 62; x < 130; x += 0.5) { const w1 = Math.sin(x / 7 + t * 0.9) * 2.5 + Math.sin(x / 3.2 - t * 1.4) * 0.8; const y = 15 + w1; const len = 5 + Math.sin(x / 5 + t * 0.6) * 2.5; for (let k = 0; k < len * b; k += 0.5) { const f = k / (len * b); p.rect(x, y - k * 0.6 + len * 0.3, 0.5, 0.5, f < 0.3 ? '#9affb0' : f < 0.7 ? '#5fd068' : '#3a8aa8', (0.5 - f * 0.4) * Math.min(1, b)); } if (b > 1.2 && Math.sin(x * 0.9 + t * 3) > 0.5) p.rect(x, y - len, 0.5, len * 0.6, '#c069f0', 0.25 * (b - 1)); }
        // snowfall outside
        for (let i = 0; i < 50; i++) { const y = 9 + ((t * (2 + hash(i, 1) * 3) + hash(i, 2) * 25) % 25); const x = 62 + hash(i, 3) * 68 + Math.sin(t + i) * 1.2; p.hp(x, y, '#ffffff', 0.85); }
        // frost breath on the glass corners
        for (let i = 0; i < 30; i++) { const a = hash(i, 9) * 1.5; const r = 2 + hash(i, 8) * 6; p.hp(67 + Math.cos(a) * r, 33 - Math.sin(a) * r, '#ffffff', 0.35); p.hp(125 - Math.cos(a) * r, 33 - Math.sin(a) * r, '#ffffff', 0.35); }
      });
      // candles
      const flame = (x, y, s, i) => { const f = Math.sin(t * 13 + i * 3) > 0.3 ? 0.5 : 0; p.rect(x - 0.25 * s, y - 1.6 * s - f, 0.6 * s + 0.4, 1.4 * s, C.fl); p.hp(x, y - 0.8 * s, '#ffffff'); p.ell(x, y - 1 * s, 2.5 * s, 2 * s, '#ffe8a8', 0.1); };
      [[60, 28.5], [140, 28.5]].forEach(([x, y], i) => flame(x, y, 1, i));
      st.sideCandles.forEach(([x, y, s], i) => flame(x, y, s, i + 2));
      // icicle chandelier
      const sw = Math.sin(t * 0.7) * 0.3;
      p.rect(96, 0, 0.5, 7, C.i3);
      for (let r = 0; r < 2; r++) { const rw = 9 - r * 4, y = 7.5 + r * 2; p.rect(96 - rw + sw, y, rw * 2, 0.5, C.i6); for (let x = -rw; x <= rw; x += 2) { const L = 1.5 + hash(x + 20, r) * 2.5; p.rect(96 + x + sw, y + 0.5, 0.5, L, '#eef8ff'); const sp = Math.sin(t * 3 + x * 1.7 + r * 2) > 0.92; if (sp) { p.hp(96 + x + sw, y + L, '#ffffff'); p.hp(96 + x + sw - 0.5, y + L - 0.5, '#ffffff', 0.6); p.hp(96 + x + sw + 0.5, y + L - 0.5, '#ffffff', 0.6); } } }
      // glints sliding over the floor and walls
      for (let i = 0; i < 6; i++) { const u = (t * 0.12 + i / 6) % 1; const x = 8 + u * 176, y = 46 + hash(i, 4) * 10; p.rect(x, y, 2.5, 0.5, '#ffffff', 0.7 * Math.sin(u * Math.PI)); }
    },
    fg(p, t) {
      // tiny snow dust drifting in through the window
      for (let i = 0; i < 18; i++) { const y = ((t * (2 + hash(i, 5) * 2) + hash(i, 6) * 108) % 108); const x = hash(i, 7) * W + Math.sin(t * 0.8 + i) * 3; p.hp(x, y, '#ffffff', 0.55); }
    },
    over(p) { vignette(p, '#0a1a30', 0.9); },
  };
  HD.SCENES.push(FROST);
})();
