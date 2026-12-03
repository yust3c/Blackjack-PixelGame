(function () {
  'use strict';
  const { W, H, BW, VP, wallY, wallScale, sideCols, wallBand, wallLine, floor3d, hash, ease, shaft, vignette, ring } = HD;
  const C = { r1: '#b0283a', r2: '#d8404a', r0: '#7a1424', c1: '#f4e8cc', c0: '#d8c8a4', g: '#ffd75e', g2: '#fff4a0', gd: '#b8862a', n0: '#080614', n1: '#120c2a', n2: '#1e1440', wd: '#3a2414', wd2: '#5a3a1e' };
  const WH = { x: 114, y: 19, r: 14 };
  const BULBS = ['#ffd75e', '#ff6a5a', '#7ad8ff', '#a8ff7a', '#ff9ae0'];
  function ferris(p, t, ghost) {
    const { x, y, r } = WH; const rot = ghost ? -t * 0.9 : t * 0.25; const lc = ghost ? '#5affb0' : null;
    // A-frame legs
    p.line(x, y, x - 8, 41, '#3a3050', 1, 1); p.line(x, y, x + 8, 41, '#3a3050', 1, 1); p.line(x - 5, 34, x + 5, 34, '#3a3050', 1, 0.5);
    ring(p, x, y, r, '#5a4a7a'); ring(p, x, y, r - 0.5, '#3a3050'); ring(p, x, y, r * 0.55, '#3a3050');
    for (let i = 0; i < 12; i++) { const a = rot + (i / 12) * Math.PI * 2; p.line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, '#3a3050', 1); }
    for (let i = 0; i < 48; i++) { const a = rot + (i / 48) * Math.PI * 2; const on = ghost ? hash(i, Math.floor(t * 12)) > 0.3 : ((i + Math.floor(t * 6)) % 4) !== 0; p.hp(x + Math.cos(a) * r, y + Math.sin(a) * r, lc || BULBS[i % 5], on ? 1 : 0.25); }
    for (let i = 0; i < 12; i++) { const a = rot + (i / 12) * Math.PI * 2; const sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r; const col = ghost ? '#2a6a5a' : ['#d8404a', '#3a8ad8', '#e8b030', '#5ab85a'][i % 4]; p.rect(sx - 1.25, sy + 0.5, 2.5, 2, col); p.rect(sx - 1.5, sy + 0.5, 3, 0.5, ghost ? '#8affd0' : C.g2, 0.8); p.rect(sx - 0.25, sy, 0.5, 0.5, '#3a3050'); if (ghost) { const wv = Math.sin(t * 6 + i) > 0 ? 0 : 0.5; p.disc(sx, sy - 0.3, 0.9, '#e8fff4', 0.9); p.hp(sx - 0.5, sy - 0.5, '#0a2a20'); p.hp(sx, sy - 0.5, '#0a2a20'); p.rect(sx - 0.5, sy + 0.4, 1, 0.6, '#c8f8e4', 0.8); if (i % 2) { p.hp(sx + 1, sy - 0.5 + wv, '#e8fff4'); p.hp(sx + 1.5, sy - 1 + wv, '#e8fff4'); } p.rect(sx - 1.25, sy + 0.8, 2.5, 1.7, '#2a6a5a'); p.rect(sx - 1.5, sy + 0.8, 3, 0.5, '#8affd0', 0.8); } }
    p.disc(x, y, 1.6, lc || C.g); p.hp(x - 0.5, y - 0.5, '#fff');
    if (ghost) { const bx = x + 5, by = 27; p.rect(bx, by, 19, 13, '#04100c'); p.rect(bx, by, 19, 0.5, '#2a6a5a'); p.rect(bx, by + 12.5, 19, 0.5, '#2a6a5a'); p.rect(bx, by, 0.5, 13, '#2a6a5a'); p.rect(bx + 18.5, by, 0.5, 13, '#2a6a5a'); ['LAST', 'RIDE'].forEach((w, row) => [...w].forEach((ch, j) => { if (hash(j + row * 4, Math.floor(t * 7)) > 0.12) HD.text(p, ch, bx + 2 + j * 4, by + 1.5 + row * 6, '#5affb0'); })); }
  }
  function bunting(p, x0, y0, x1, y1, sag, t, n) {
    for (let i = 0; i <= n; i++) { const u = i / n; const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag; p.hp(x, y, '#2a1a10'); if (i < n && i % 2 === 0) { const fl = Math.sin(t * 4 + i) > 0.6 ? 0.5 : 0; const c = ['#d8404a', '#ffd75e', '#3a8ad8', '#5ab85a', '#f4e8cc'][(i / 2) % 5]; p.rect(x - 0.5, y + 0.5, 1.5, 0.5, c); p.rect(x - 0.25 + fl * 0.3, y + 1, 1, 0.5, c); p.hp(x + fl * 0.5, y + 1.5, c); } }
  }
  function lights(p, x0, y0, x1, y1, sag, t, n, phase, out) {
    for (let i = 0; i <= n; i++) { const u = i / n; const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag; p.hp(x, y, '#1a1208'); const on = !out && ((i + Math.floor(t * 5) + phase) % 3 !== 0); p.rect(x - 0.25, y + 0.5, 0.5 + 0.5, 1, on ? BULBS[i % 5] : '#3a2a20'); if (on) p.hp(x, y + 0.5, '#ffffff', 0.8); }
  }
  // ---- fireworks: rockets climb with spark trails and burst into drooping, twinkling stars
  const FW = [[0.0, 70, 18, '#ff6a5a'], [0.1, 124, 16, '#7ad8ff'], [0.2, 62, 22, '#ffd75e'], [0.3, 132, 21, '#a8ff7a'], [0.4, 74, 15, '#ff9ae0'], [0.47, 118, 19, '#ffffff'], [0.55, 66, 20, '#7ad8ff'], [0.6, 128, 15, '#ffd75e']];
  function fireworks(p, k, t) {
    p.g.save(); p.g.beginPath(); p.g.moveTo(66, 6); p.g.lineTo(126, 6); p.g.lineTo(142, 41); p.g.lineTo(50, 41); p.g.closePath(); p.g.clip();
    FW.forEach(([at, x, y, c], i) => {
      const u = (k - at) / 0.38; if (u < 0 || u > 1) return;
      const rise = Math.min(1, u / 0.3);
      if (rise < 1) { const ry = 41 - (41 - y) * (1 - (1 - rise) * (1 - rise)); p.rect(x - 0.25, ry, 0.5, 1, '#fff4d0'); for (let s2 = 1; s2 < 6; s2++) p.hp(x + Math.sin(s2 * 3 + t * 20) * 0.3, ry + s2 * 0.9, '#ffb060', 0.8 - s2 * 0.13); return; }
      const b = (u - 0.3) / 0.7; const fade = 1 - b;
      if (b < 0.1) p.disc(x, y, 2 + b * 20, '#ffffff', 0.6 * (1 - b / 0.1));
      const n = 26;
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + i; const sp = 8 + hash(i, j) * 2.5;
        const px = x + Math.cos(a) * sp * Math.sqrt(b), py = y + Math.sin(a) * sp * Math.sqrt(b) * 0.85 + b * b * 7;
        if (hash(j, Math.floor(t * 14)) < 0.15 && b > 0.5) continue;
        p.rect(px, py, 1, 1, c, fade); p.hp(px + 0.25, py + 0.25, '#ffffff', fade * 0.7);
        for (let q = 1; q < 4; q++) p.hp(px - Math.cos(a) * q * 0.8, py - Math.sin(a) * q * 0.7 - q * 0.2, c, (0.6 - q * 0.15) * fade);
        if (b > 0.55 && j % 3 === 0) p.hp(px, py + 1.5, '#ffffff', fade * 0.8);
      }
    });
    p.g.restore();
  }
  function fireFlash(p, k) { FW.forEach(([at, , , c]) => { const u = (k - at) / 0.38; if (u > 0.3 && u < 0.45) p.rect(0, 0, W, H, c, 0.08 * (1 - (u - 0.3) / 0.15)); }); }
  const CARNIVAL = {
    id: 'f-carnival', name: 'Midnight Carnival', stop: 5, place: 'The big top, after hours',
    pitch: 'A travelling carnival that only opens after midnight. The table stands in the ring of the big top with the tent flaps tied back, so the Ferris wheel turns right behind the Ringmaster. Every stall is still lit, but nobody is running them.',
    looks: [
      ['Room', 'Red and cream striped canvas sloping up to the king pole, rope rigging, tied-back tent flaps, a painted ring curb, bunting and chasing bulb strings everywhere.'],
      ['Behind the dealer', 'The midway at night: a lit Ferris wheel turning, the tops of other tents with pennants, a star sky.'],
      ['Side walls', 'Stalls with striped awnings: a ring toss with bottles and a shelf of teddy-bear prizes on the left, a fortune teller\'s booth with a crystal ball and a painted eye on the right, a high striker with its bell.'],
      ['Corners', 'A popcorn cart with a glass case full of popping corn on the left. A bunch of balloons tied to a ticket barrel on the right.'],
      ['Floor', 'Sawdust with torn tickets and spilled popcorn.'],
      ['Ambient', 'The wheel turning, chasing bulbs, flags fluttering, popcorn popping, balloons bobbing, the crystal ball swirling.'],
      ['Table', 'Royal purple felt with gold print, red-lacquered rail with gold studs.'],
    ],
    felt: { felt: '#3a1a5a', line: '#ffd75e' }, rail: { rail: '#9a1a2a', light: '#d8404a', dark: '#5a0a16', metal: '#ffd75e' }, cardBack: '#b0283a',
    dealer: HD.RINGMASTER, dealerNote: 'The Ringmaster. Top hat, red tailcoat, and a smile that was painted on years ago.',
    events: [
      { name: 'The lights go out', dur: 4200, bg(p, k, st) { st.out = k > 0.08 && k < 0.85; }, top(p, k, st, t) { if (!(k > 0.08 && k < 0.85)) return; p.rect(0, 0, W, H, '#02010a', 0.82); const blink = Math.sin(k * 40) > 0.85; if (!blink) [[40, 30], [150, 34], [96, 15], [22, 58]].forEach(([x, y], i) => { if (k > 0.2 + i * 0.1) { p.rect(x, y, 1, 0.5, '#ffd75e'); p.rect(x + 2, y, 1, 0.5, '#ffd75e'); } }); }, end(st) { st.out = false; } },
      { name: 'A balloon floats away', dur: 4500, bg(p, k, st) { st.free = k; }, end(st) { st.free = null; } },
      { name: 'Fireworks over the midway', dur: 6500, bg(p, k, st, t) { fireworks(p, k, t); }, fg(p, k) { fireFlash(p, k); } },
      { name: 'Last Ride', secret: true, dur: 10000,
        bg(p, k, st) { const e = ease(k, 0.1, 0.1); st.ghost = k > 0.1 && k < 0.9 ? 1 : 0; st.out = k > 0.04 && k < 0.93; p.rect(0, 0, W, H, '#02010a', 0.6 * e); },
        fg(p, k, st, t) { const e = ease(k, 0.1, 0.1); p.dith(0, 0, W, H, '#3affa0', 0.07 * e); for (let i = 0; i < 9; i++) { const x = ((t * 3 + i * 23) % 220) - 20, y = 37 + (i % 3) * 2.5; p.ell(x, y, 12, 1.6, '#8affd0', 0.16 * e, true); } },
        end(st) { st.ghost = 0; st.out = false; } },
    ],
    room(p, st) {
      p.rect(0, 0, W, H, C.n0);
      // ---- the midway behind (open tent mouth)
      p.vgrad(48, 0, 96, 42, [C.n0, C.n1, C.n1, C.n2, '#2a1a4a', '#3a2050']);
      for (let i = 0; i < 70; i++) p.rect(48 + hash(i, 1) * 96, 6 + hash(i, 2) * 20, 0.5, 0.5, '#fbf6e6', 0.3 + hash(i, 3) * 0.7);
      p.disc(66, 12, 2.2, '#fff6d8'); p.disc(67, 11.5, 1.8, C.n1);
      // far tents with pennants
      [[58, 30, 9, '#7a2a3a', '#c8b48a'], [80, 33, 6, '#2a4a7a', '#c8c0a8'], [136, 31, 8, '#5a2a6a', '#c8b48a']].forEach(([x, y, w, a, b]) => { for (let k = 0; k < w; k += 0.5) { const hh = (1 - k / w) * w * 0.9; p.rect(x - k, y - hh, 0.5, hh + 10, Math.floor(k) % 2 ? a : b); p.rect(x + k, y - hh, 0.5, hh + 10, Math.floor(k) % 2 ? a : b); } p.rect(x - 0.25, y - w * 0.9 - 4, 0.5, 4, '#3a3050'); p.rect(x, y - w * 0.9 - 4, 2, 1, '#d8404a'); });
      for (let x = 48; x < 144; x += 0.5) { const h = 1 + hash(Math.round(x / 2), 4) * 2; p.rect(x, 40 - h, 0.5, h + 2, '#0c0818'); }
      // ---- tent canvas: ceiling sloping up to the king pole (stripes converge)
      const stripe = (xw) => (Math.floor(xw / 9) % 2 === 0);
      HD.ceiling(p, (xw, zw) => (stripe(xw + 1000) ? C.r1 : C.c0));
      // back wall = tent mouth framed by flaps tied back
      const flap = (x0, dir) => { for (let k = 0; k < 16; k += 0.5) { const x = x0 + dir * k; const y1 = 42 - Math.max(0, 22 - k * 1.6); const sw = Math.floor(k / 2.5) % 2; p.rect(x, 6, 0.5, y1 - 6, sw ? C.r1 : C.c1); p.rect(x, 6, 0.5, (y1 - 6) * 0.06, '#000', 0.3); } p.rect(x0 + dir * 4, 20, 0.5, 1, C.g); };
      // left flap tied, right flap tied
      for (let k = 0; k < 18; k += 0.5) { const yb = 6 + k * 1.9; const w = Math.max(0, 18 - k); p.rect(48, yb, w, 0.5, Math.floor(yb / 2) % 2 ? C.r1 : C.c1); p.rect(144 - w, yb, w, 0.5, Math.floor(yb / 2) % 2 ? C.r1 : C.c1); p.hp(48 + w, yb, '#000', 0.4); p.hp(144 - w - 0.5, yb, '#000', 0.4); }
      for (let y = 6; y < 42; y += 0.5) { const w = y < 26 ? 2 : 2 + (y - 26) * 0.4; p.rect(48, y, w, 0.5, Math.floor(y / 2) % 2 ? C.r0 : C.c0); p.rect(144 - w, y, w, 0.5, Math.floor(y / 2) % 2 ? C.r0 : C.c0); }
      [[51, 24], [141, 24]].forEach(([x, y]) => { p.rect(x - 1.5, y, 3, 1, C.g); p.rect(x - 0.25, y + 1, 0.5, 3, C.g); p.hp(x - 1, y + 4, C.g); });
      // valance with scallops along the top of the mouth
      for (let x = 48; x < 144; x += 0.5) { const sc = 1.6 + Math.sin(((x - 48) / 6) * Math.PI) * 0.8; p.rect(x, 5, 0.5, sc + 1, Math.floor((x - 48) / 6) % 2 ? C.r2 : C.c1); p.hp(x, 6 + sc, C.g, 0.8); }
      // ---- side walls: canvas, stalls
      wallBand(p, BW.top, BW.bottom, (x) => (Math.floor(x / 4) % 2 ? C.r1 : C.c1));
      wallBand(p, BW.top, BW.bottom, (x) => (Math.floor(x / 4) % 2 ? null : '#000'), 0, 48, 0.08);
      // rigging ropes
      sideCols((x, xm, s) => { if (Math.round(x * 2) % 29 === 0) { const a = wallY(BW.top, x), b = wallY(BW.bottom, x); p.rect(x, a, 0.5, b - a, '#5a4a3a', 0.6); p.rect(xm, a, 0.5, b - a, '#5a4a3a', 0.6); } });
      // stall fronts: counter + awning on each side
      const stall = (x0, x1, awnA, awnB) => {
        sideCols((x, xm, s) => {
          const ya = wallY(14, x), yb = wallY(17, x); const st2 = Math.floor((x - x0) / 2) % 2; const xx = awnA ? x : xm;
          p.rect(xx, ya, 0.5, yb - ya, st2 ? awnA || awnB : '#f4e8cc'); p.rect(xx, yb, 0.5, s * 0.8, (Math.floor((x - x0) * 2) % 4) < 2 ? (st2 ? awnA || awnB : '#f4e8cc') : null || '#000', (Math.floor((x - x0) * 2) % 4) < 2 ? 1 : 0);
          const bk0 = wallY(17.5, x), bk1 = wallY(30, x); p.rect(xx, bk0, 0.5, bk1 - bk0, '#2a1a24');
          const c0 = wallY(30, x), c1 = wallY(BW.bottom, x); p.rect(xx, c0, 0.5, c1 - c0, C.wd2); p.rect(xx, c0, 0.5, 0.5, C.g); p.rect(xx, c0 + (c1 - c0) * 0.5, 0.5, 0.5, C.wd);
        }, x0, x1);
      };
      stall(5, 27, C.r2, null); stall(29, 44, '#3a6ad8', null);
      // right side (mirrored region): fortune teller + high striker area
      sideCols((x, xm, s) => { const ya = wallY(14, x), yb = wallY(17, x); const st2 = Math.floor((x - 5) / 2) % 2; p.rect(xm, ya, 0.5, yb - ya, st2 ? '#6a2a8a' : '#e8c860'); const bk0 = wallY(17.5, x), bk1 = wallY(30, x); p.rect(xm, bk0, 0.5, bk1 - bk0, '#1a0e24'); const c0 = wallY(30, x), c1 = wallY(BW.bottom, x); p.rect(xm, c0, 0.5, c1 - c0, '#3a1a4a'); p.rect(xm, c0, 0.5, 0.5, C.g); }, 5, 30);
      // ring toss: bottles + teddy prizes on the left stall
      for (let i = 0; i < 9; i++) { const x = 30 + i * 1.6; const s = wallScale(x); const y = wallY(30, x); p.rect(x, y - 2.5 * s, 0.5 * s + 0.5, 2.5 * s, ['#3a8a4a', '#5ab85a', '#2a6a8a'][i % 3]); p.hp(x, y - 2.8 * s, '#e8e0d0'); }
      for (let i = 0; i < 6; i++) { const x = 7 + i * 3.4; const s = wallScale(x); const y = wallY(22 + (i % 2) * 5, x); const c = ['#a86a3a', '#e8a8c8', '#8ab8e8', '#e8d060'][i % 4]; p.disc(x, y - 1.6 * s, 1.1 * s, c); p.disc(x - 0.9 * s, y - 2.5 * s, 0.45 * s, c); p.disc(x + 0.9 * s, y - 2.5 * s, 0.45 * s, c); p.ell(x, y, 1.3 * s, 1.1 * s, c); p.hp(x - 0.4 * s, y - 1.8 * s, '#20202a'); p.hp(x + 0.4 * s, y - 1.8 * s, '#20202a'); }
      wallLine(p, 22.5, C.wd2, 1, 5, 27); wallLine(p, 27.5, C.wd2, 1, 5, 27);
      // fortune teller: painted eye + crystal ball (right)
      { const x = W - 16, s = wallScale(16), y = wallY(22, 16); p.ell(x, y, 3.5 * s, 1.8 * s, '#e8c860'); p.ell(x, y, 3 * s, 1.3 * s, '#f4e8cc'); p.disc(x, y, 1.1 * s, '#3a8ad8'); p.disc(x, y, 0.5 * s, '#000'); for (let a = 0; a < 8; a++) p.line(x + Math.cos(a * 0.8) * 4 * s, y + Math.sin(a * 0.8) * 2.4 * s, x + Math.cos(a * 0.8) * 5 * s, y + Math.sin(a * 0.8) * 3 * s, '#e8c860', 0.8); st.ball = [x, wallY(29, 16) - 2.2 * s, 1.8 * s]; p.rect(x - 2 * s, wallY(29.6, 16), 4 * s, 0.8 * s, C.gd); }
      // high striker (right, nearer)
      { const x = W - 37, s = wallScale(37), y0 = wallY(BW.top + 1, 37), y1 = wallY(BW.bottom, 37); st.striker = [x, y0 + 4, y1 - 2, s]; p.rect(x - 1 * s, y0 + 3, 2 * s, y1 - y0 - 3, '#f4e8cc'); for (let yy = y0 + 4; yy < y1; yy += 2) p.rect(x - 1 * s, yy, 2 * s, 0.5, '#d8404a'); p.rect(x - 0.25, y0 + 3, 0.5, y1 - y0 - 3, '#3a3050'); p.disc(x, y0 + 2.5, 1.6 * s, C.g); p.rect(x - 2 * s, y1 - 1, 4 * s, 1.5, C.wd2); HD.text(p, 'HIT', x + 1.6 * s, y0 + 8, '#ffd75e', 0.45); }
      // ---- floor: sawdust with ring curb
      floor3d(p, (xw, zw, x, y) => {
        const r = Math.sqrt(xw * xw * 0.6 + ((zw - 0.6) * 60) ** 2);
        if (Math.abs(r - 56) < 1.2) return Math.floor(Math.atan2(zw - 0.6, xw) * 9) % 2 ? C.r1 : C.c1;
        if (Math.abs(r - 57.6) < 0.4) return C.gd;
        const n = hash(Math.round(x * 2), Math.round(y * 2));
        if (n < 0.004) return '#f4e8cc'; if (n > 0.997) return '#d8404a';
        return n < 0.3 ? '#b88a52' : n < 0.7 ? '#c89a5e' : '#a87a44';
      });
      // torn tickets and popcorn on the sawdust
      for (let i = 0; i < 16; i++) { const x = hash(i, 71) * W, y = 60 + hash(i, 72) * 46; if (x > 40 && x < 152 && y < 98) continue; p.rect(x, y, 2, 1, i % 2 ? '#e8c860' : '#d8404a'); p.hp(x + 0.5, y + 0.5, '#7a2a14'); }
      for (let i = 0; i < 30; i++) { const x = hash(i, 81) * 40, y = 70 + hash(i, 82) * 36; p.rect(x, y, 0.5 + (i % 2) * 0.5, 0.5, '#fff4d0'); }
      // ---- left corner: popcorn cart
      { const x = 2, y = 52;
        p.rect(x, y + 26, 22, 3, '#000', 0.3);
        p.rect(x, y + 12, 20, 14, C.r1); p.rect(x, y + 12, 20, 1, C.g); p.rect(x, y + 25, 20, 1, C.gd); for (let k = 2; k < 20; k += 4) p.rect(x + k, y + 14, 2, 10, C.r2); HD.text(p, 'POPCORN', x + 1.5, y + 17, '#ffd75e', 0.6);
        p.disc(x + 4, y + 28, 2.5, '#2a1a10'); p.disc(x + 4, y + 28, 1.5, C.gd); p.disc(x + 16, y + 28, 2.5, '#2a1a10'); p.disc(x + 16, y + 28, 1.5, C.gd);
        p.rect(x + 1, y, 18, 12, '#cfe8f4', 0.35); p.rect(x + 1, y, 18, 0.5, C.g); p.rect(x + 1, y, 0.5, 12, C.g); p.rect(x + 18.5, y, 0.5, 12, C.g);
        for (let k = 0; k < 18; k += 0.5) { const hh = 4 + Math.sin(k / 3) * 1 + hash(k * 2, 4) * 1.5; p.rect(x + 1 + k, y + 12 - hh, 0.5, hh, hash(k * 2, 5) < 0.5 ? '#fff4d0' : '#f4e0a0'); }
        p.rect(x + 2, y + 1, 3, 9, '#ffffff', 0.3); st.kettle = [x + 10, y + 2];
        p.rect(x + 3, y - 4, 14, 4, C.r1); p.rect(x + 1, y - 1, 18, 1, C.g); p.rect(x + 9.5, y - 7, 1, 3, C.g); p.disc(x + 10, y - 7.5, 1, C.g2);
      }
      // ---- right corner: ticket barrel + balloons string anchor
      { const x = W - 18, y = 66; HD.barrel(p, x, y, 14, 16); HD.text(p, 'ADMIT', x + 2, y + 6, '#f4e8cc', 0.5); st.anchor = [x + 7, y]; }
    },
    bg(p, t, st) {
      const out = st.out;
      p.g.save(); p.g.beginPath(); p.g.moveTo(66, 6); p.g.lineTo(126, 6); p.g.lineTo(142, 41); p.g.lineTo(50, 41); p.g.closePath(); p.g.clip();
      ferris(p, t, st.ghost > 0.3); p.g.restore();
      // bulb strings and bunting under the canvas
      lights(p, 0, 7, 96, 12, 4, t, 40, 0, out); lights(p, 96, 12, W, 7, 4, t, 40, 1, out);
      lights(p, 0, 18, 48, 6, 2, t, 18, 2, out); lights(p, W, 18, 144, 6, 2, t, 18, 0, out);
      bunting(p, 0, 24, 46, 9, 3, t, 20); bunting(p, W, 24, 146, 9, 3, t, 20);
      // popcorn popping
      if (st.kettle) for (let i = 0; i < 8; i++) { const ph = (t * 1.8 + hash(i, 3)) % 1; const x = st.kettle[0] - 6 + hash(i, 4) * 12, y = st.kettle[1] + 8 - Math.sin(ph * Math.PI) * 6; p.rect(x, y, 1, 1, '#fff4d0'); p.hp(x + 0.5, y + 0.5, '#e8c070'); }
      // crystal ball swirl
      if (st.ball) { const [x, y, r] = st.ball; p.disc(x, y, r, '#5a3a9a'); for (let a = 0; a < 6; a++) { const ang = t * 2 + a; p.hp(x + Math.cos(ang) * r * 0.5, y + Math.sin(ang * 1.3) * r * 0.5, '#d8b0ff'); } p.hp(x - r * 0.4, y - r * 0.4, '#ffffff'); }
      // high striker puck + bell
      if (st.striker) { const [x, y0, y1, s] = st.striker; const k = st.puck || 0; const y = y1 - (y1 - y0) * k; p.rect(x - 1.2 * s, y - 0.5, 2.4 * s, 1, '#3a3050'); p.rect(x - 1.2 * s, y - 0.5, 2.4 * s, 0.5, '#8a8aa0'); if (st.ding) { p.disc(x, y0 - 1.5, 1.6 * s + 0.8, '#ffffff', 0.85); for (let a = 0; a < 8; a++) p.line(x + Math.cos(a * 0.785) * 3, y0 - 1.5 + Math.sin(a * 0.785) * 3, x + Math.cos(a * 0.785) * 5, y0 - 1.5 + Math.sin(a * 0.785) * 5, '#ffd75e', 1); } }
    },
    fg(p, t, st) {
      // balloons on the barrel
      const [ax, ay] = st.anchor; const cols = ['#d8404a', '#3a8ad8', '#e8c040', '#5ab85a', '#c069f0'];
      cols.forEach((c, i) => {
        let bx = ax - 6 + i * 3 + Math.sin(t * 1.4 + i) * 1, by = ay - 16 - (i % 2) * 4 + Math.sin(t * 2 + i * 2) * 0.7;
        if (st.free != null && i === 2) { const k = st.free; by -= k * 80; bx += Math.sin(k * 9) * 4 + k * 10; }
        const tied = !(st.free != null && i === 2);
        if (tied) p.line(ax, ay, bx, by + 2.5, '#e8e0d0', 0.7); else p.line(bx, by + 2.5, bx + Math.sin(t * 5) * 1.5, by + 8, '#e8e0d0', 0.7);
        p.ell(bx, by, 2.2, 2.6, c); p.rect(bx - 1.2, by - 1.6, 0.5, 1, '#ffffff', 0.8); p.rect(bx - 0.5, by + 2.5, 1, 0.5, c);
      });
      if (st.out) return;
      // dust in the bulb light
      for (let i = 0; i < 14; i++) { const x = hash(i, 9) * W + Math.sin(t * 0.5 + i) * 4, y = 14 + ((t * 1.2 + hash(i, 8) * 40) % 40); p.hp(x, y, '#ffe8a0', 0.4); }
    },
    over(p) { vignette(p, '#05020a', 1); },
  };
  HD.SCENES.push(CARNIVAL);
})();
