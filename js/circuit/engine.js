/* Tournament Circuit scene painter (window.HD): the shared grid, painter and table drawing that the seven casino
   files (js/circuit/s1-train.js ... s7-inferno.js) use. js/circuit/scenes.js turns them into game scenes. */
(function () {
  'use strict';
  // Same scene grid as the game (192x108, 3/4 view). Rooms are painted on a half-pixel grid (384x216 real pixels,
  // the resolution of the game's effects layer), so props can carry twice the detail. In the game's SVG this is just .5 coordinates.
  const W = 192, H = 108, S = 2;
  const VP = { x: 96, y: 24 };
  const BW = { x0: 48, x1: 144, top: 6, bottom: 42 };
  const T3 = { cx: 96, cy: 46, rx: 66, ry: 44, frx: 61, fry: 39, apron: 4 };
  const TRAY = { x0: 44, x1: 148, top: 94, bottom: 108 };
  const BOARD = { x0: 20, x1: 172, top: 1, bottom: 11 };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h2 = 0.5;

  function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  const hash = (i, k) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patCache = {};
  function checker(g, c, ph) {
    const key = c + ph; if (!patCache[key]) { const k = mk(2, 2); const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(ph ? 1 : 0, 0, 1, 1); x.fillRect(ph ? 0 : 1, 1, 1, 1); patCache[key] = k; }
    const pt = g.createPattern(patCache[key], 'repeat'); pt.setTransform(new DOMMatrix([1 / S, 0, 0, 1 / S, 0, 0])); return pt;
  }
  // painter: coordinates in scene px, snapped to the half-pixel grid
  function P(g, s) {
    s = s || S;
    const sn = (v) => Math.round(v * s) / s;
    g.imageSmoothingEnabled = false;
    if (s !== 1) g.setTransform(s, 0, 0, s, 0, 0);
    return {
      g, s,
      rect(x, y, w, h, c, o) { const x0 = sn(x), y0 = sn(y), x1 = sn(x + w), y1 = sn(y + h); if (x1 <= x0 || y1 <= y0) return; g.globalAlpha = o == null ? 1 : Math.max(0, Math.min(1, o)); g.fillStyle = c; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.globalAlpha = 1; },
      px(x, y, c, o) { this.rect(x, y, 1, 1, c, o); },
      hp(x, y, c, o) { this.rect(x, y, 1 / s, 1 / s, c, o); },
      dith(x, y, w, h, c, o, ph) { const x0 = sn(x), y0 = sn(y), x1 = sn(x + w), y1 = sn(y + h); if (x1 <= x0 || y1 <= y0) return; g.globalAlpha = o == null ? 1 : o; g.fillStyle = checker(g, c, ph ? 1 : 0); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.globalAlpha = 1; },
      disc(cx, cy, r, c, o) {
        const st = 1 / s;
        for (let y = sn(cy - r); y <= cy + r; y += st) {
          const dy = y + st / 2 - cy; if (Math.abs(dy) > r) continue;
          const hh = Math.sqrt(r * r - dy * dy); this.rect(cx - hh, y, 2 * hh, st, c, o);
        }
      },
      ell(cx, cy, rx, ry, c, o, dith) {
        const st = 1 / s;
        for (let y = sn(cy - ry); y <= cy + ry; y += st) {
          const dy = (y + st / 2 - cy) / ry; if (Math.abs(dy) > 1) continue;
          const hh = rx * Math.sqrt(1 - dy * dy); if (dith) this.dith(cx - hh, y, 2 * hh, st, c, o); else this.rect(cx - hh, y, 2 * hh, st, c, o);
        }
      },
      line(x0, y0, x1, y1, c, o, w) {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * s || 1;
        for (let i = 0; i <= n; i++) this.rect(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w || 1 / s, w || 1 / s, c, o);
      },
      // vertical bands top->bottom with a dithered seam between each pair
      vgrad(x, y, w, h, cols) {
        const n = cols.length, bh = h / n;
        cols.forEach((c, i) => this.rect(x, y + i * bh, w, bh + 0.5, c));
        for (let i = 1; i < n; i++) { const yy = y + i * bh; this.dith(x, yy - 1, w, 1, cols[i]); this.dith(x, yy, w, 1, cols[i - 1], 1, 1); }
      },
      blit(c, o) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = o == null ? 1 : o; g.drawImage(c, 0, 0); g.restore(); },
    };
  }

  const wallY = (yBack, x) => VP.y + (yBack - VP.y) * (x < VP.x ? (VP.x - x) / (VP.x - BW.x0) : (x - VP.x) / (BW.x1 - VP.x));
  const wallScale = (x) => (x < VP.x ? (VP.x - x) / (VP.x - BW.x0) : (x - VP.x) / (BW.x1 - VP.x));
  const ellHalf = (rx, ry, dy) => (dy > ry ? null : rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
  const sn2 = (v) => Math.round(v * S) / S;

  const FONT = {
    6: ['XXX', 'X..', 'XXX', 'X.X', 'XXX'], 2: ['XX.', '..X', '.X.', 'X..', 'XXX'], 1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'], 7: ['XXX', '..X', '.X.', '.X.', '.X.'],
    A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'], C: ['XXX', 'X..', 'X..', 'X..', 'XXX'], E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'], I: ['XXX', '.X.', '.X.', '.X.', 'XXX'],
    N: ['X.X', 'XXX', 'XXX', 'X.X', 'X.X'], R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'], S: ['XXX', 'X..', 'XXX', '..X', 'XXX'], O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
    L: ['X..', 'X..', 'X..', 'X..', 'XXX'], V: ['X.X', 'X.X', 'X.X', 'X.X', '.X.'], T: ['XXX', '.X.', '.X.', '.X.', '.X.'], U: ['X.X', 'X.X', 'X.X', 'X.X', 'XXX'],
    H: ['X.X', 'X.X', 'XXX', 'X.X', 'X.X'], G: ['XXX', 'X..', 'X.X', 'X.X', 'XXX'], K: ['X.X', 'X.X', 'XX.', 'X.X', 'X.X'], P: ['XXX', 'X.X', 'XXX', 'X..', 'X..'],
    M: ['X.X', 'XXX', 'XXX', 'X.X', 'X.X'], D: ['XX.', 'X.X', 'X.X', 'X.X', 'XX.'], Y: ['X.X', 'X.X', '.X.', '.X.', '.X.'], W: ['X.X', 'X.X', 'XXX', 'XXX', 'X.X'],
    J: ['..X', '..X', '..X', 'X.X', 'XXX'], B: ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'], F: ['XXX', 'X..', 'XX.', 'X..', 'X..'], '!': ['.X.', '.X.', '.X.', '...', '.X.'], ' ': ['...', '...', '...', '...', '...'],
  };
  // text: u = pixel size (0.5 gives tiny half-pixel lettering)
  function text(p, s, x, y, c, u, o) { u = u || 1; let cx = x; for (const ch of s) { (FONT[ch] || []).forEach((row, gy) => [...row].forEach((v, gx) => { if (v === 'X') p.rect(cx + gx * u, y + gy * u, u, u, c, o); })); cx += 4 * u; } }

  // ---------------------------------------------------------------- room pieces (same geometry as the game)
  // walk the left side wall in half-pixel columns; fn(x, top, bottom, scale, mirrorX)
  function sideCols(fn, from, to) {
    for (let x = from || 0; x < (to == null ? BW.x0 : to); x += 1 / S) {
      const xm = W - 1 / S - x; fn(x, xm, wallScale(x + 0.25));
    }
  }
  // fill a band of the side walls between two back-wall heights (both mirrored); c may be fn(x, s) -> colour|null
  function wallBand(p, yA, yB, c, from, to, o) {
    sideCols((x, xm, s) => {
      const cc = typeof c === 'function' ? c(x, s) : c; if (!cc) return;
      const a = Math.max(0, wallY(yA, x)), b = wallY(yB, x); if (b <= a) return;
      p.rect(x, a, h2, b - a, cc, o); p.rect(xm, a, h2, b - a, cc, o);
    }, from, to);
  }
  function wallLine(p, yBack, c, o, from, to) { sideCols((x, xm) => { const y = wallY(yBack, x); if (y < 0) return; p.rect(x, y, h2, h2, c, o); p.rect(xm, y, h2, h2, c, o); }, from, to); }
  function floor3d(p, fn) {
    const st = 1 / S;
    for (let y = BW.bottom; y < H; y += st) {
      const sc = (y + st / 2 - VP.y) / (BW.bottom - VP.y); const zw = 1 / sc;
      let run = null, rx = 0;
      const flush = (x) => { if (run) p.rect(rx, y, x - rx, st, run); run = null; };
      for (let x = 0; x <= W; x += st) {
        let c = null;
        if (x < W && y + st / 2 >= wallY(BW.bottom, x + st / 2)) c = fn((x + st / 2 - VP.x) / sc, zw, x, y);
        if (c !== run) { flush(x); if (c) { run = c; rx = x; } }
      }
      flush(W);
    }
    p.rect(BW.x0, BW.bottom, BW.x1 - BW.x0, 1, '#000', 0.35);
    wallLine(p, BW.bottom, '#000', 0.35);
  }
  function trimBackWall(p, c) { p.rect(0, 0, W, BW.top, c); p.rect(0, BW.top, BW.x0, BW.bottom - BW.top, c); p.rect(BW.x1, BW.top, W - BW.x1, BW.bottom - BW.top, c); }
  function onWall(x, yBack) { return { x, y: wallY(yBack, x), s: wallScale(x) }; }
  // ceiling: the trapezoid above the back wall (fn(x, y, depth 0 near .. 1 far) -> colour)
  function ceiling(p, fn) {
    const st = 1 / S;
    for (let y = 0; y < BW.top; y += st) {
      const sc = (VP.y - y - st / 2) / (VP.y - BW.top); const zw = 1 / sc;
      for (let x = 0; x < W; x += st) {
        if (y + st / 2 > wallY(BW.top, x + st / 2)) continue;
        const c = fn((x + st / 2 - VP.x) / sc, zw, x, y); if (c) p.rect(x, y, st, st, c);
      }
    }
  }
  function ceilingFill(p, c) { sideCols((x, xm) => { const y = wallY(BW.top, x); if (y > 0) { p.rect(x, 0, h2, y, c); p.rect(xm, 0, h2, y, c); } }); p.rect(BW.x0, 0, BW.x1 - BW.x0, BW.top, c); }
  // dithered darkness towards the frame edges, baked into the overlay
  function vignette(p, c, o) {
    c = c || '#000'; o = o == null ? 1 : o;
    for (let i = 0; i < 6; i++) {
      const a = (6 - i) / 6 * 0.42 * o; const m = i * 2.2;
      p.rect(0, 0, W, 1.1, c, a * 0.5 + (i === 0 ? 0 : 0)); // top hint only once
      p.dith(m, 0, 2.2, H, c, a, i % 2); p.dith(W - m - 2.2, 0, 2.2, H, c, a, i % 2);
    }
  }
  // a dithered light shaft between two horizontal spans (trapezoid)
  function shaft(p, xa0, xa1, ya, xb0, xb1, yb, c, o, solid) {
    for (let y = ya; y < yb; y += 1 / S) { const k = (y - ya) / (yb - ya); const x0 = xa0 + (xb0 - xa0) * k, x1 = xa1 + (xb1 - xa1) * k; if (solid) p.rect(x0, y, x1 - x0, 1 / S, c, o); else p.dith(x0, y, x1 - x0, 1 / S, c, o, (y * S) & 1); }
  }
  function ring(p, cx, cy, r, c, o) { for (let a = 0; a < Math.PI * 2; a += 0.3 / Math.max(r, 1)) p.hp(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c, o); }
  const ease = (k, a, b) => (k < a ? k / a : k > 1 - b ? (1 - k) / b : 1);

  // ---------------------------------------------------------------- dealer (24x28, same grid as js/dealers.js)
  function dealerSprite(d) {
    if (d.hd) return window.HD.hdDealer(d);
    const c = mk(24, 28); const p = P(c.getContext('2d'), 1);
    const j = d.outfit, jd = d.outfitDark;
    p.rect(5, 19, 14, 1, j); p.rect(3, 20, 18, 1, j); p.rect(2, 21, 20, 7, j);
    p.rect(2, 21, 2, 7, jd); p.rect(20, 21, 2, 7, jd);
    if (!d.turtleneck) {
      [[19, 9, 14], [20, 10, 13], [21, 10, 13], [22, 11, 12], [23, 11, 12]].forEach(([y, a, b]) => p.rect(a, y, b - a + 1, 1, d.shirt));
      p.px(9, 20, jd); p.px(14, 20, jd); p.px(10, 22, jd); p.px(13, 22, jd); p.px(10, 23, jd); p.px(13, 23, jd);
    }
    if (d.lapel) { [[20, 8], [21, 8], [21, 9], [22, 9], [22, 10], [23, 10]].forEach(([y, x]) => { p.px(x, y, d.lapel); p.px(23 - x, y, d.lapel); }); }
    if (d.neck === 'tie') { p.rect(11, 19, 2, 1, d.neckColor); p.rect(11, 20, 2, 4, d.neckColor); p.px(12, 21, d.neckDark || d.neckColor); }
    if (d.neck === 'bow') { p.rect(10, 19, 4, 1, d.neckColor); p.px(11, 20, d.neckColor); p.px(12, 20, d.neckColor); }
    p.rect(15, 23, 4, 2, d.badge || '#c9a24a'); p.px(15, 23, '#ffe9a0');
    p.rect(10, 16, 4, 3, d.skinShade);
    p.rect(7, 4, 10, 12, d.skin); p.g.clearRect(7, 4, 1, 1); p.g.clearRect(16, 4, 1, 1); p.g.clearRect(7, 15, 1, 1); p.g.clearRect(16, 15, 1, 1);
    p.rect(16, 5, 1, 10, d.skinShade); p.rect(8, 15, 8, 1, d.skinShade);
    p.rect(6, 9, 1, 3, d.skin); p.rect(17, 9, 1, 3, d.skinShade);
    p.rect(9, 9, 1, 2, d.eye); p.rect(14, 9, 1, 2, d.eye);
    p.rect(8, 8, 3, 1, d.brow); p.rect(13, 8, 3, 1, d.brow);
    p.px(12, 11, d.skinShade); p.px(12, 12, d.skinShade);
    p.rect(10, 13, 4, 1, d.mouth);
    if (d.turtleneck) { p.rect(9, 16, 6, 4, d.outfit); p.rect(9, 16, 6, 1, d.outfitDark); }
    d.extra(p);
    return c;
  }

  // ---------------------------------------------------------------- table, felt, scoreboard, tray (half-pixel detail)
  // bare: no sample cards and chips on the felt (the game's own table, where the real cards are dealt on top)
  function drawTable(p, d, bare) {
    const { cx, cy, rx, ry, frx, fry, apron } = T3; const R = d.rail; const st = 1 / S;
    const metal = R.metal || '#c9a24a';
    // contact shadow on the floor
    for (let y = cy + 2; y <= cy + ry + apron + 4; y += st) { const h = ellHalf(rx + 3, ry + apron + 3, y - cy); if (h != null) p.rect(cx - h, y, 2 * h, st, '#000', 0.32); }
    if (d.dealer.hd) p.g.drawImage(dealerSprite(d.dealer), cx - 12, cy - 34, 24, 32); else p.g.drawImage(dealerSprite(d.dealer), cx - 12, cy - 22);
    // apron: wood with vertical grain, a metal band and dark foot
    for (let x = cx - rx; x < cx + rx; x += st) {
      const dx = (x + st / 2 - cx) / rx; const yTop = cy + ry * Math.sqrt(Math.max(0, 1 - dx * dx));
      const sh = dx < -0.6 ? 0.35 : dx > 0.6 ? 0.2 : 0;
      p.rect(x, yTop, st, apron, R.dark);
      if (hash(Math.round(x * 2), 3) < 0.25) p.rect(x, yTop + 0.5, st, apron - 1.5, R.rail, 0.35);
      p.rect(x, yTop + 1.5, st, st, metal, 0.85); p.rect(x, yTop + 2, st, st, '#000', 0.35);
      p.rect(x, yTop + apron - 1, st, 1, '#000', 0.6);
      if (sh) p.rect(x, yTop, st, apron, '#000', sh);
      if (Math.abs(dx) < 0.93 && Math.round(x * 2) % 22 === 0) { p.rect(x, yTop + 1, 1, 1.5, metal); p.hp(x, yTop + 1, '#fff6c8'); }
    }
    // padded rail with a highlight band and stitching
    for (let y = cy - 1; y <= cy + ry; y += st) {
      const ho = ellHalf(rx, ry, Math.max(0, y - cy)); if (ho == null) continue;
      p.rect(cx - ho, y, 2 * ho, st, R.rail);
      const hm = ellHalf(rx - 2.5, ry - 2.2, Math.max(0, y - cy)); if (hm != null && y > cy) { p.rect(cx - hm - 0.5, y, 0.5, st, R.light); p.rect(cx + hm, y, 0.5, st, R.light); }
      const hf = y > cy ? ellHalf(frx, fry, y - cy) : null;
      if (hf != null) {
        p.rect(cx - hf, y, 2 * hf, st, d.felt.felt);
        p.rect(cx - hf - 0.5, y, 0.5, st, R.light); p.rect(cx + hf, y, 0.5, st, R.light);
        p.rect(cx - hf, y, 1, st, '#000', 0.25); p.rect(cx + hf - 1, y, 1, st, '#000', 0.25);
      }
      p.rect(cx - ho, y, 0.5, st, R.dark); p.rect(cx + ho - 0.5, y, 0.5, st, R.dark);
    }
    // felt: nap texture, darker towards the rail, lamp pool in the middle
    for (let y = cy + 0.5; y <= cy + fry; y += st) {
      const hf = ellHalf(frx, fry, y - cy); if (hf == null) continue;
      for (let x = cx - hf; x < cx + hf; x += st) {
        const ex = (x - cx) / frx, ey = (y - cy) / fry, r = ex * ex + ey * ey;
        const n = hash(Math.round(x * 2), Math.round(y * 2) + 99);
        if (r > 0.78 && n < (r - 0.78) * 1.6) p.rect(x, y, st, st, '#000', 0.16);
        else if (n < 0.025) p.rect(x, y, st, st, '#000', 0.07);
      }
    }
    for (let x = cx - frx; x < cx + frx; x += st) p.rect(x, cy + fry * Math.sqrt(Math.max(0, 1 - ((x + st / 2 - cx) / frx) ** 2)) - 0.5, st, st, R.light);
    // stitching on the rail
    for (let a = 0.05; a < Math.PI - 0.05; a += 0.022) { if (Math.round(a / 0.022) % 2) continue; p.hp(cx + Math.cos(a) * (rx - 1.4), cy + Math.sin(a) * (ry - 1.2), R.light, 0.7); }
    p.rect(cx - rx, cy - 2, 2 * rx, 2, R.rail); p.rect(cx - rx, cy - 2, 2 * rx, 0.5, R.light); p.rect(cx - rx, cy - 0.5, 2 * rx, 0.5, R.dark);
    // felt print: an arc with lettering marks and seven betting spots
    for (let a = 0.12; a < Math.PI - 0.12; a += 0.012) p.hp(cx + Math.cos(a) * frx * 0.5, cy + 1 + Math.sin(a) * fry * 0.42, d.felt.line, 0.5);
    for (let a = 0.3; a < Math.PI - 0.3; a += 0.012) if (Math.round(a / 0.012) % 3) p.hp(cx + Math.cos(a) * frx * 0.36, cy + 1 + Math.sin(a) * fry * 0.3, d.felt.line, 0.3);
    const spots = [];
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.13 + i * 0.123); const x = Math.round(cx + Math.cos(a) * frx * 0.8), y = Math.round(cy + Math.sin(a) * fry * 0.74);
      spots.push([x, y]);
      p.rect(x - 3, y - 1, 7, 0.5, d.felt.line, 0.6); p.rect(x - 3, y + 2.5, 7, 0.5, d.felt.line, 0.6); p.rect(x - 3.5, y - 0.5, 0.5, 3, d.felt.line, 0.6); p.rect(x + 4, y - 0.5, 0.5, 3, d.felt.line, 0.6);
      p.rect(x - 2.5, y - 0.5, 6, 3, d.felt.line, 0.07);
    }
    const card = (x, y, red, back) => {
      p.rect(x + 0.5, y + 0.5, 5, 7, '#000', 0.3);
      p.rect(x, y, 5, 7, back || '#fbf6e6'); p.rect(x, y, 5, 0.5, '#fff', 0.6);
      if (!back) { const c = red ? '#d8323a' : '#20202a'; p.rect(x + 0.5, y + 0.5, 0.5, 1, c); p.rect(x + 1.5, y + 2.5, 2, 2, c); p.hp(x + 2, y + 2, c); p.rect(x + 4, y + 5.5, 0.5, 1, c); }
      else { p.rect(x + 0.5, y + 0.5, 4, 6, d.cardBack2 || '#fbf6e6', 0.3); p.rect(x + 1, y + 1, 3, 5, back); p.hp(x + 2.5, y + 3.5, d.cardBack2 || '#fbf6e6', 0.6); }
    };
    if (!bare) {
      card(cx - 6, cy + 3, true); card(cx, cy + 3, false, d.cardBack);
      [[1, 0], [3, 1], [5, 0]].forEach(([i, red]) => { const [x, y] = spots[i]; card(x - 4, y - 9, red); card(x - 1, y - 8, !red); });
    }
    const chip = (x, y, col) => { p.rect(x - 1.5, y, 4, 1, col); p.rect(x - 1.5, y + 1, 4, 0.5, '#000', 0.4); p.hp(x - 1, y, '#fff', 0.8); p.hp(x + 1, y, '#fff', 0.8); p.hp(x, y + 0.5, '#fff', 0.5); };
    if (!bare) [1, 2, 3, 5].forEach((i, k) => { const [x, y] = spots[i]; const col = ['#d8323a', '#2b2b33', '#3a6fd8', '#5fd068'][k]; for (let s = 0; s < 2 + (k % 2); s++) chip(x, y + 0.5 - s, col); });
    // dealer rack, shoe, discard
    p.rect(cx - 16, cy - 3.5, 32, 3.5, R.dark); p.rect(cx - 16, cy - 3.5, 32, 0.5, metal);
    ['#d8323a', '#3a6fd8', '#f2b233', '#2b2b33', '#e04fa8', '#7d4fd0', '#5fd068', '#fbf6e6'].forEach((c, i) => { p.rect(cx - 15 + i * 4, cy - 3, 3, 2, c); p.rect(cx - 15 + i * 4, cy - 1.5, 3, 0.5, '#000', 0.35); for (let k = 0; k < 3; k++) p.hp(cx - 14.5 + i * 4 + k, cy - 3, '#fff', 0.45); });
    p.rect(cx + 40, cy - 5.5, 9, 5.5, '#20202a'); p.rect(cx + 40, cy - 5.5, 9, 0.5, metal); p.rect(cx + 41, cy - 4.5, 7, 2.5, d.felt.felt); p.rect(cx + 42, cy - 4.5, 5, 1, '#fbf6e6'); p.rect(cx + 42, cy - 3.5, 5, 0.5, '#c8c2ae');
    p.rect(cx - 49, cy - 4.5, 8, 4.5, R.dark); p.rect(cx - 49, cy - 4.5, 8, 0.5, metal); p.rect(cx - 48, cy - 3.5, 6, 2.5, '#fbf6e6', 0.75); for (let k = 0; k < 4; k++) p.rect(cx - 48, cy - 3 + k * 0.5, 6, 0.5, k % 2 ? '#c8c2ae' : '#fbf6e6', 0.7);
    // scoreboard: framed plate with rivets and an inner panel
    const B = BOARD;
    [B.x0 + 30, B.x1 - 31].forEach((x) => { p.rect(x, 0, 1, B.top, R.dark); p.rect(x, 0, 0.5, B.top, metal, 0.6); });
    p.rect(B.x0 - 0.5, B.top - 0.5, B.x1 - B.x0 + 1, B.bottom - B.top + 1.5, '#000', 0.35);
    p.rect(B.x0, B.top, B.x1 - B.x0, B.bottom - B.top, R.dark);
    p.rect(B.x0 + 1, B.top + 1, B.x1 - B.x0 - 2, B.bottom - B.top - 2, R.rail);
    p.rect(B.x0 + 1, B.top + 1, B.x1 - B.x0 - 2, 0.5, R.light);
    p.rect(B.x0 + 1, B.bottom - 1.5, B.x1 - B.x0 - 2, 0.5, R.dark);
    p.rect(B.x0 + 4, B.top + 2.5, B.x1 - B.x0 - 8, B.bottom - B.top - 5, R.dark, 0.55); p.rect(B.x0 + 4, B.bottom - 2.5, B.x1 - B.x0 - 8, 0.5, R.light, 0.5);
    [B.x0 + 2, B.x1 - 2.5].forEach((x) => { p.rect(x, B.top + 2, 0.5, 0.5, metal); p.rect(x, B.bottom - 2.5, 0.5, 0.5, metal); });
    const Tr = TRAY;
    p.rect(Tr.x0 - 2, Tr.top - 1, Tr.x1 - Tr.x0 + 4, Tr.bottom - Tr.top + 1, '#000', 0.35);
    p.rect(Tr.x0, Tr.top, Tr.x1 - Tr.x0, Tr.bottom - Tr.top, R.dark);
    p.rect(Tr.x0 + 1, Tr.top + 1, Tr.x1 - Tr.x0 - 2, Tr.bottom - Tr.top - 1, R.rail);
    p.rect(Tr.x0 + 1, Tr.top + 1, Tr.x1 - Tr.x0 - 2, 0.5, R.light);
    for (let x = Tr.x0 + 2; x < Tr.x1 - 2; x += 3) if (hash(x, 9) < 0.5) p.rect(x, Tr.top + 2, 0.5, Tr.bottom - Tr.top - 3, R.dark, 0.25);
    p.rect(Tr.x0 + 26, Tr.top + 2, Tr.x1 - Tr.x0 - 52, 7, R.dark); p.rect(Tr.x0 + 26, Tr.top + 8.5, Tr.x1 - Tr.x0 - 52, 0.5, R.light, 0.6);
    ['#d8323a', '#3a6fd8', '#2b2b33', '#5fd068', '#7d4fd0', '#f2b233'].forEach((c, i) => { const x = Tr.x0 + 30 + i * 8, y = Tr.top + 3; p.rect(x, y, 5, 5, c); p.rect(x, y + 4.5, 5, 0.5, '#000', 0.35); p.rect(x + 0.5, y + 0.5, 1, 0.5, '#fff', 0.6); p.rect(x + 2, y, 1, 0.5, '#fff', 0.5); p.rect(x + 2, y + 4.5, 1, 0.5, '#fff', 0.4); p.rect(x, y + 2, 0.5, 1, '#fff', 0.4); p.rect(x + 4.5, y + 2, 0.5, 1, '#fff', 0.4); p.rect(x + 1.5, y + 1.5, 2, 2, '#000', 0.12); });
  }
  window.HD = { W, H, S, VP, BW, T3, TRAY, BOARD, reduce, h2, rng, mk, hash, P, wallY, wallScale, ellHalf, sn2, text, sideCols, wallBand, wallLine, floor3d, trimBackWall, onWall, ceiling, ceilingFill, vignette, shaft, ring, ease, dealerSprite, drawTable, SCENES: [] };
})();
