/* Circuit FX: the art for the Tournament Circuit and Practice Notebook cosmetics.
 * The four art blocks below are the approved preview art, ported as drawn (12 fps, 28 x 40 backs with a 22 x 34
 * scene, 9 x 9 suits, 18 x 22 aces). The glue at the end turns them into what js/cosmetics.js uses: PNG sprite
 * strips for backs, felts and aces, still SVG suits, 14 x 14 chips, catalogue entries and achievement icons.
 * Load after js/cardfx.js and before js/cosmetics.js. Defines window.CircuitFX. */
(function (root) {
  'use strict';
  /* eslint-disable */
  // ======================================================================== 1. the six Circuit secret sets
  const SETS = (function () {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RCOL = { legendary: 'var(--legendary)', secret: 'var(--secret)', insanity: 'var(--insanity)' };
  const RNAME = { insanity: 'INSANITY', secret: 'SECRET', legendary: 'LEGENDARY' };
  const TAU = Math.PI * 2, FPS = 12;

  // ================================================================ helpers
  function hash(n) { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  const HX = new Map(); function hx(c) { let v = HX.get(c); if (!v) { v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); HX.set(c, v); } return v; }
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function cv(w, h, s) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = w * s + 'px'; c.style.height = h * s + 'px'; return c; }
  function painter(ctx, w, h, ox, oy, s) {
    ox = ox || 0; oy = oy || 0; s = s || 1;
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < w && y < h) { ctx.fillStyle = c; ctx.fillRect(ox + x * s, oy + y * s, s, s); } };
    const each = (fn) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) set(x, y, c); } };
    const rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, c); };
    const bits = (rows, x0, y0, map) => rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = typeof map === 'function' ? map(ch, x, y) : map[ch]; if (c) set(x0 + x, y0 + y, c); }));
    const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
    const blend = (x, y, c, a, bw, bh) => { bw = bw || 1; bh = bh || 1; x = Math.round(x); y = Math.round(y); const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + bw), y1 = Math.min(h, y + bh); if (x1 <= x0 || y1 <= y0 || a <= 0) return; const o = ctx.globalAlpha; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(ox + x0 * s, oy + y0 * s, (x1 - x0) * s, (y1 - y0) * s); ctx.globalAlpha = o; };
    return { set, each, rect, bits, line, blend, w, h };
  }
  const FONT = {
    A: ['010','101','111','101','101'], C: ['111','100','100','100','111'], D: ['110','101','101','101','110'], E: ['111','100','110','100','111'], I: ['111','010','010','010','111'], K: ['101','101','110','101','101'], L: ['100','100','100','100','111'], M: ['101','111','111','101','101'], N: ['110','101','101','101','101'], O: ['111','101','101','101','111'], P: ['111','101','111','100','100'], Q: ['111','101','101','111','001'], S: ['111','100','111','001','111'], T: ['111','010','010','010','010'], V: ['101','101','101','101','010'], J: ['001','001','001','101','111'], '7': ['111','001','010','010','010'], '0': ['111','101','101','101','111'],
  };
  function text(p, s, x, y, c) { for (const ch of s) { const f = FONT[ch]; if (f) f.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '1') p.set(x + i, y + j, c); }); x += 4; } }
  // 9x9 suits, same as the game
  const BASE = {
    h: ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    d: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    s: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
    c: ['...XXX...', '..XXXXX..', '...XXX...', '.XX.X.XX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
  };
  const MINI = { h: ['.#.#.', '#####', '#####', '.###.', '..#..'], d: ['..#..', '.###.', '#####', '.###.', '..#..'], s: ['..#..', '.###.', '#####', '..#..', '.###.'], c: ['.###.', '.###.', '#####', '..#..', '.###.'] };
  const inB = (k, x, y) => y >= 0 && y < 9 && x >= 0 && x < 9 && BASE[k][y][x] === 'X';
  const edgeB = (k, x, y) => inB(k, x, y) && (!inB(k, x - 1, y) || !inB(k, x + 1, y) || !inB(k, x, y - 1) || !inB(k, x, y + 1));

  // card back: dark edge + 2px border + 22x34 scene (same as the game's backFrame)
  const IW = 22, IH = 34;
  const RING = (() => { const r = []; for (let x = 1; x < 27; x++) r.push([x, 1]); for (let y = 2; y < 39; y++) r.push([26, y]); for (let x = 25; x > 0; x--) r.push([x, 38]); for (let y = 37; y > 1; y--) r.push([1, y]); return r; })();
  const RING2 = (() => { const r = []; for (let x = 2; x < 26; x++) r.push([x, 2]); for (let y = 3; y < 38; y++) r.push([25, y]); for (let x = 24; x > 1; x--) r.push([x, 37]); for (let y = 36; y > 2; y--) r.push([2, y]); return r; })();
  function back(ctx, f, border, scene) {
    ctx.fillStyle = '#2a2a33'; ctx.fillRect(0, 0, 28, 40); ctx.clearRect(0, 0, 1, 1); ctx.clearRect(27, 0, 1, 1); ctx.clearRect(0, 39, 1, 1); ctx.clearRect(27, 39, 1, 1);
    if (typeof border === 'function') { RING.forEach(([x, y], i) => { ctx.fillStyle = border(i, RING.length, 0); ctx.fillRect(x, y, 1, 1); }); RING2.forEach(([x, y], i) => { ctx.fillStyle = border(i * RING.length / RING2.length, RING.length, 1); ctx.fillRect(x, y, 1, 1); }); }
    else { ctx.fillStyle = border; ctx.fillRect(1, 1, 26, 38); }
    scene(painter(ctx, IW, IH, 3, 3), f);
  }
  // faces (28x40 preview of a face card): corner rank + mini suit in normal colours, centre = the set's 9x9 suit at 2x, ace = the set's 18x22 art
  function face(ctx, f, S, rank, k) {
    const F = S.face, red = k === 'h' || k === 'd';
    ctx.clearRect(0, 0, 28, 40); ctx.fillStyle = F.edge; ctx.fillRect(1, 0, 26, 40); ctx.fillRect(0, 1, 28, 38); ctx.fillStyle = F.card; ctx.fillRect(1, 1, 26, 38);
    const p = painter(ctx, 28, 40);
    if (F.paper) F.paper(p, f);
    const ink = red ? '#d8323a' : '#20202a';
    text(p, rank, 3, 3, ink); p.bits(MINI[k], 2, 9, { '#': ink });
    if (rank === 'A') S.ace(painter(ctx, 18, 22, 5, 11), f, k);
    else S.suit(painter(ctx, 11, 11, 3, 9, 2), f, k, red);
  }
  function chipStack(p, x, y, n, P, f) {
    for (let i = 0; i < n; i++) { const cy = y - i * 3; p.rect(x, cy, 12, 3, P.body); p.rect(x, cy + 2, 12, 1, P.dark); const e = P.edges ? P.edges(f, i) : [P.edge, P.edge, P.edge]; e.forEach((c, k) => p.rect(x + 1 + k * 4, cy, 2, 2, c)); }
    const ty = y - (n - 1) * 3 - 4;
    p.rect(x + 3, ty, 6, 1, P.body); p.rect(x + 1, ty + 1, 10, 1, P.body); p.rect(x, ty + 2, 12, 2, P.body); p.rect(x + 1, ty + 4, 10, 1, P.body);
    p.rect(x + 5, ty, 2, 1, P.edge); p.rect(x, ty + 2, 1, 2, P.edge); p.rect(x + 11, ty + 2, 1, 2, P.edge); p.rect(x + 5, ty + 4, 2, 1, P.edge);
    p.rect(x + 4, ty + 1, 4, 3, P.inlay); p.rect(x + 3, ty + 2, 6, 1, P.inlay);
    if (P.mark) P.mark(p, x, ty, f);
  }
  function arc(p, w, h, col) { for (let x = 3; x < w - 3; x++) { const u = (x - w / 2) / (w / 2); p.set(x, Math.round(h * 0.28 + h * 0.3 * (1 - u * u)), col); } }
  function flame(p, x0, base, w, f, seed, hgt, pal) {
    for (let i = 0; i < w; i++) { const h = hgt * (0.55 + 0.45 * Math.sin(i / w * Math.PI)) + Math.sin(f * 0.9 + i * 1.7 + seed) * 1.2 + hash(i * 13 + (f >> 1) * 7 + seed) * 1.6;
      for (let j = 0; j < h; j++) p.set(x0 + i, base - j, pal[Math.min(pal.length - 1, Math.floor(j / h * pal.length))]); }
  }

  // ================================================================ 1. SEVEN FOR SEVEN (Insanity)
  const JEWEL = ['#5af2ff', '#3a8aff', '#ffd75e', '#d8f0ff', '#5fd068', '#c069f0', '#ff6a3a'];
  const SEVEN = {
    id: 'seven', name: 'Seven for Seven', rarity: 'insanity', c: '#5af2ff', bgc: '#0a0c18', title: 'The Unbeaten', frames: 144,
    ach: 'Seven for Seven', how: 'Win all 7 tournaments in order, back to back, without losing one. Lose once and the run starts again.',
    story: 'Seven tables, seven dealers, seven crowds, one ticket that never ran out. The Circuit keeps a wall for the players who never lost on it. It has one name on it.',
    backNote: 'Twelve seconds on a stage. A gold trophy stands on a marble pedestal inside a laurel wreath, under a spotlight, with velvet curtains behind. Seven medals hang on ribbons above it. One by one each medal lights in its tournament\'s colour and fires a beam into the cup, which fills with molten gold a seventh at a time, and a matching gem lights on the base. When the cup is full: a white flash, a shockwave out to the frame, gold rays turning behind the trophy, sparkles on the cup, confetti and a frame of racing rainbow lights. Then it settles and the cup slowly drains for the next run.',
    border(f) { const climax = f >= 92 && f < 132; return (i, n, inner) => climax ? JEWEL[Math.floor(i / 3 + f * 0.9) % 7] : inner ? '#1a1e3a' : (Math.abs(((i - f * 1.5) % n + n) % n) < 3 ? '#ffd75e' : '#4a4e6a'); },
    drawBack(p, f) {
      const cx = 11, lit = f < 6 ? 0 : Math.min(7, Math.floor((f - 6) / 12) + 1), lf = (f - 6) % 12;
      const climax = f >= 92 && f < 132, ct = f - 92, drain = f >= 132 ? (f - 132) / 12 : 0;
      const level = clamp((f < 92 ? Math.min(7, Math.max(0, f - 6) / 12) / 7 : 1) - drain, 0, 1);
      // velvet curtain, a stage light falling on the trophy, a marble pedestal
      p.each((u, v) => {
        const fold = Math.sin(u * 1.4) * .5 + .5;
        let c = mix('#0a0c20', '#22285e', fold * .55 + (1 - v / 34) * .2);
        if (Math.abs(u + .5 - cx) < 3 + v * .3 && v < 27) c = mix(c, '#4a5aa0', .3 - v * .006);
        if (v >= 27) { c = v === 27 ? '#e8e8f4' : mix('#a8a8c0', '#5a5a74', (v - 28) / 6); if (u < 3 || u > 18) c = '#08091a'; else if (u === 3) c = '#f0f0f8'; else if (u === 18) c = '#3a3a52'; if (v > 28 && u > 3 && u < 18 && hash(u * 7 + v * 13) < .12) c = '#c8c8dc'; }
        if (climax) { const d = Math.hypot(u + .5 - cx, v + .5 - 12), a = Math.atan2(v + .5 - 12, u + .5 - cx); const fade = Math.min(1, ct / 4) * (ct > 28 ? Math.max(0, 1 - (ct - 28) / 12) : 1); const r = Math.sin(a * 8 + f * .09); if (r > .45 && v < 27) c = mix(c, '#ffd75e', fade * (r - .45) * 1.3 * Math.max(0, 1 - d / 26)); if (ct < 14 && Math.abs(d - ct * 1.9) < 1.2) c = mix(c, '#ffffff', 1 - ct / 14); }
        return c; });
      // laurel wreath around the trophy
      for (let i = 0; i <= 12; i++) { const th = (95 + i * 9) * Math.PI / 180; const x = cx + Math.cos(th) * 9.2, y = 15 + Math.sin(th) * 10.5;
        [x, 2 * cx - 1 - x].forEach((xx, s) => { p.set(xx, y, '#2a6a2a'); p.set(xx + (s ? 1 : -1) * (i % 2), y - 1, i % 3 ? '#4aa04a' : '#7ad07a'); p.set(xx + (s ? -1 : 1) * ((i + 1) % 2), y - 1, '#3a8a3a'); }); }
      p.set(cx - 1, 26, '#c8283a'); p.set(cx, 26, '#c8283a'); p.set(cx - 2, 25, '#a8141e'); p.set(cx + 1, 25, '#a8141e');
      // trophy cup with molten gold filling it
      const HW = [6, 6, 6, 6, 5, 5, 5, 4, 4, 3, 2], top = 6, fillY = 16 - level * 9.5;
      HW.forEach((h, j) => { const y = top + j; for (let x = cx - h; x < cx + h; x++) {
        const rel = (x - (cx - h) + .5) / (2 * h), wall = x === cx - h || x === cx + h - 1 || j === 0 || j === HW.length - 1;
        let c;
        if (wall || j > 8) c = rel < .22 ? '#fff3c0' : rel < .55 ? '#ffd75e' : rel < .8 ? '#e0a830' : '#a8761a';
        else if (y >= fillY) { c = rel < .3 ? '#fff6d0' : rel < .7 ? '#ffd75e' : '#e8b030'; if (y === Math.ceil(fillY)) c = hash(x + (f >> 1) * 7) < .5 ? '#ffffff' : '#fff3c0'; else if (hash(x * 9 + y * 3 + (f >> 2)) < .025) c = '#ffffff'; }
        else c = rel < .4 ? '#2a2246' : '#1a1430';
        if (j === 0) c = rel < .5 ? '#fffbe8' : '#ffd75e';
        if (climax && ct < 6) c = mix(c, '#ffffff', 1 - ct / 6);
        p.set(x, y, c); } });
      const hc = level >= 1 ? ['#ffd75e', '#a8761a'] : ['#c8a040', '#7a5a1a'];
      [[-8, 7], [-8, 8], [-8, 9], [-7, 10], [-7, 6]].forEach(([dx, y]) => { p.set(cx + dx, y, hc[0]); p.set(cx - dx - 1, y, hc[1]); });
      p.rect(cx - 1, 17, 2, 2, '#e0a830'); p.set(cx - 1, 17, '#fff3c0'); p.rect(cx - 2, 19, 4, 1, '#ffd75e'); p.rect(cx - 1, 20, 2, 1, '#c8901a');
      p.rect(cx - 4, 21, 8, 2, '#e0a830'); p.rect(cx - 4, 21, 8, 1, '#fff3c0'); p.rect(cx - 5, 23, 10, 3, '#2a1a08'); p.rect(cx - 5, 23, 10, 1, '#c8901a'); p.rect(cx - 5, 26, 10, 1, '#a8761a');
      for (let i = 0; i < 7; i++) p.set(cx - 4 + i + (i > 2 ? 1 : 0) - (i > 3 ? 1 : 0), 24, i < lit && !(drain > i / 7) ? JEWEL[i] : '#4a3a18');
      // seven medals on ribbons across the top
      for (let i = 0; i < 7; i++) {
        const th = (205 + i * 21.7) * Math.PI / 180, mx = Math.round(cx - .5 + Math.cos(th) * 9.5), my = Math.round(14 + Math.sin(th) * 11);
        const on = i < lit && !(drain > (6 - i) / 7), j = JEWEL[i];
        p.set(mx - 1, my - 2, on ? mix(j, '#000000', .3) : '#2a2c44'); p.set(mx + 1, my - 2, on ? mix(j, '#000000', .5) : '#22243a');
        if (on) { p.blend(mx - 1, my - 1, mix(j, '#ffffff', .2), .25, 3, 3, 1); }
        p.rect(mx - 1, my - 1, 3, 3, on ? j : '#2c3050'); p.set(mx - 1, my - 1, on ? mix(j, '#ffffff', .55) : '#3a3e5c'); p.set(mx + 1, my + 1, on ? mix(j, '#000000', .35) : '#1e2036'); p.set(mx, my, on ? '#ffffff' : '#262a44');
        if (on && i === lit - 1 && lf < 7 && f < 92) { const k = lf / 7; for (let s = 0; s <= k; s += .08) p.set(mx + (cx - .5 - mx) * s, my + (7 - my) * s, mix(j, '#ffffff', .4 + s * .4)); [[-2, 0], [2, 0], [0, -3], [0, 2]].forEach(([dx, dy]) => p.set(mx + dx, my + dy, j)); }
        if (climax && (f + i * 3) % 10 < 2) { p.set(mx, my - 3, '#ffffff'); p.set(mx - 2, my, '#ffffff'); p.set(mx + 2, my, '#ffffff'); }
      }
      if (level >= 1) for (let i = 0; i < 3; i++) { const ph = (f + i * 9) % 26; if (ph < 4) { const x = cx - 4 + hash(i + (f / 26 | 0) * 3) * 8, y = 8 + hash(i * 5 + (f / 26 | 0)) * 8; p.set(x, y, '#ffffff'); if (ph > 0 && ph < 3) { p.set(x - 1, y, '#fff3c0'); p.set(x + 1, y, '#fff3c0'); p.set(x, y - 1, '#fff3c0'); p.set(x, y + 1, '#fff3c0'); } } }
      if (climax) for (let i = 0; i < 22; i++) { const y = ((ct * (0.7 + hash(i) * .7) + hash(i + 9) * 34) % 36) - 2; const x = hash(i + 30) * 22 + Math.sin(ct * .35 + i) * 1.5; p.set(x, y, JEWEL[i % 7]); if ((ct + i) % 4 < 2) p.set(x + 1, y, mix(JEWEL[i % 7], '#000000', .3)); }
    },
    face: { card: '#f6f4ec', edge: '#c8a040', paper(p) { p.rect(3, 31, 22, 1, '#e4d8b0'); } },
    faceNote: 'Suits are cut like gems: a bright facet top-left, a dark one bottom-right, and a light that runs across them through the seven colours. The ace is a gold trophy with the seven medals orbiting it.',
    suit(p, f, k, red) { const base = red ? '#c8183a' : '#1a1e48', hi = mix(base, '#ffffff', .45), lo = mix(base, '#000000', .45); const s = (f % 30) - 8, col = JEWEL[Math.floor(f / 30) % 7];
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { if (!inB(k, x, y)) continue; let c = x + y < 6 ? hi : x - y > 2 || x + y > 12 ? lo : base; if (x + y === s || x + y === s + 1) c = mix(col, '#ffffff', .3); p.set(x + 1, y + 1, c); }
      if ((f % 24) < 3) p.set(2, 2, '#ffffff'); },
    ace(p, f) { const cx = 9;
      for (let i = 0; i <= 8; i++) { const th = (100 + i * 11) * Math.PI / 180, x = cx + Math.cos(th) * 8, y = 10 + Math.sin(th) * 9; [x, 2 * cx - 1 - x].forEach((xx) => { p.set(xx, y, i % 2 ? '#3a8a3a' : '#5fc05f'); }); }
      const back = [], front = []; for (let i = 0; i < 7; i++) { const a = f * 0.06 + i / 7 * TAU; (Math.sin(a) < 0 ? back : front).push([cx - .5 + Math.cos(a) * 8.5, 7 + Math.sin(a) * 2.5, i]); }
      const gem = ([x, y, i]) => { p.set(x, y, JEWEL[i]); p.set(x + 1, y, mix(JEWEL[i], '#000000', .35)); p.set(x, y - 1, mix(JEWEL[i], '#ffffff', .5)); };
      back.forEach(gem);
      [6, 6, 6, 5, 5, 5, 4, 3, 2].forEach((h, j) => { for (let x = cx - h; x < cx + h; x++) { const rel = (x - (cx - h) + .5) / (2 * h); p.set(x, 3 + j, j === 0 ? '#fffbe8' : rel < .22 ? '#fff3c0' : rel < .55 ? '#ffd75e' : rel < .8 ? '#e0a830' : '#a8761a'); } });
      [[-8, 4], [-8, 5], [-8, 6], [-7, 7], [-7, 3]].forEach(([dx, y]) => { p.set(cx + dx, y, '#ffd75e'); p.set(cx - dx - 1, y, '#a8761a'); });
      p.rect(cx - 1, 12, 2, 3, '#e0a830'); p.set(cx - 1, 12, '#fff3c0'); p.rect(cx - 3, 15, 6, 1, '#ffd75e'); p.rect(cx - 4, 16, 8, 2, '#2a1a08'); p.rect(cx - 4, 16, 8, 1, '#c8901a'); p.rect(cx - 5, 18, 10, 1, '#a8761a');
      text(p, '7', cx - 2, 5, '#a8141e');
      front.forEach(gem);
      const sh = (f % 30); if (sh < 6) for (let j = 0; j < 9; j++) p.set(cx - 6 + sh * 2 + j * .3, 3 + j, '#ffffff');
      if ((f % 18) < 3) { p.set(cx + 3, 4, '#ffffff'); p.set(cx + 2, 4, '#fff3c0'); p.set(cx + 4, 4, '#fff3c0'); p.set(cx + 3, 3, '#fff3c0'); p.set(cx + 3, 5, '#fff3c0'); }
    },
    felt: { line: '#5af2ff', rail: '#141832', note: 'A night sky over the table. Seven stars make a crown and light one at a time in the tournament colours, joined by a gold line. When the crown is complete it shimmers, then fades for the next lap.',
      draw(p, w, h, f) { const lit = Math.min(7, Math.floor((f % 144) / 12)), full = lit >= 7;
        p.each((x, y) => { const d = Math.hypot(x - w / 2, y - h * .45) / w; return mix('#141a3a', '#06081a', d * 1.6); });
        for (let i = 0; i < w * h / 25; i++) p.set(hash(i) * w, hash(i + 900) * h, hash(i + 5) < .25 ? ((i + (f >> 2)) % 7 ? '#3a4070' : '#a8b0e0') : '#1a2044');
        const S = [[.2, .55], [.28, .35], [.38, .5], [.5, .22], [.62, .5], [.72, .35], [.8, .55]].map(([a, b]) => [Math.round(a * w), Math.round(b * h)]);
        for (let i = 0; i < 6; i++) if (i < lit - 1) p.line(S[i][0], S[i][1], S[i + 1][0], S[i + 1][1], full && (f + i * 4) % 16 < 8 ? '#fff3c0' : '#c8a040');
        S.forEach(([x, y], i) => { const on = i < lit; if (on) p.blend(x - 2, y - 2, JEWEL[i], .25, 5, 5); p.set(x, y, on ? '#ffffff' : '#4a5080'); if (on) { [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => p.set(x + dx, y + dy, JEWEL[i])); if ((f + i * 5) % 16 < 3) { p.set(x - 2, y, '#ffffff'); p.set(x + 2, y, '#ffffff'); p.set(x, y - 2, '#ffffff'); p.set(x, y + 2, '#ffffff'); } } });
        for (let x = 0; x < w; x++) p.blend(x, h * .8 + Math.sin(x * .15) * 3, '#6a5aa8', .15, 1, 3);
        } },
    chips: { note: 'Black chips whose seven coloured edge spots turn like a combination lock. The gold 7 on top flashes when the spots line up.',
      P: { body: '#141832', dark: '#06081a', edge: '#ffd75e', inlay: '#1e2240', edges: (f, i) => [0, 1, 2].map((k) => JEWEL[(Math.floor(f / 3) + k * 2 + i) % 7]), mark(p, x, ty, f) { text(p, '7', x + 5, ty, (f % 21) < 3 ? '#ffffff' : '#ffd75e'); } } },
    sounds: 'Seven rising chimes as the hands are won, a fanfare with a choir on blackjack, and a deep bell on the shuffle.',
    greet: { Sal: 'All seven? I\'m putting your picture behind the bar.', 'Captain Belle': 'Seven for seven. The river never saw a run like that.', Amira: 'Seven doors, and you walked through every one. The wind bows.', Ingrid: 'Not one loss. Even I blinked.', 'The Countess': 'Unbeaten, darling. How terribly attractive.', 'Mr. Scratch': 'Seven for seven. I\'d offer you a deal, but you\'d win that too.', 'Old Tito': 'Kid, they\'re saying your name in every casino. Sit, champ.', 'Madame Odette': 'The Unbeaten at my table. Someone fetch the good glasses.', Vinnie: 'Never lost? Buddy, I don\'t even believe you and I watched.', 'Mr. Valdez': 'There are legends and there is you. Please, sit.', 'T1-T0': 'Win rate on the Circuit: 100%. Error? No error. Respect.', 'Captain Odette': 'Seven ports, seven victories. Welcome aboard, champion.', 'Vinnie X': 'Seven out of seven. Even my eye can\'t find a flaw.', Zyx: 'Seven doors. None closed on you. I have watched them all.' },
  };

  // ================================================================ 2. SATAN HIMSELF (Secret)
  const FIRE = ['#fff3c0', '#ffd75e', '#ff9a3a', '#e0401a', '#8a1010'];
  const CROWN = ['h.......h', 'h.......h', '.h.g.g.h.', '.gggggg g', '.ggrgrgg.', '.gggggg..'];
  const CROWN2 = ['h.........h', '.h.......h.', '.h..g.g..h.', '..g.ggg.g..', '..ggggggg..', '..ggrgrgg..', '..ggggggg..'];
  function drawCrown(p, x, y, f, glow) { p.bits(CROWN2, x, y, (ch, i) => ch === 'h' ? (i < 5 ? '#6a0a10' : '#a8141e') : ch === 'g' ? (i < 4 ? '#fff3c0' : i < 7 ? '#ffd75e' : '#c8901a') : ch === 'r' ? (glow ? '#ff4a3a' : '#a8141e') : null); }
  const SATAN = {
    id: 'satan', name: 'Satan Himself', rarity: 'secret', c: '#ff6a3a', bgc: '#180607', title: 'King of Hell', frames: 120,
    ach: 'Satan Himself', how: 'Win The Inferno without losing a single hand.',
    story: 'Mr. Scratch has dealt to sinners for longer than there have been cards. Nobody ever beat him hand after hand at his own table, until you. He straightened his tie and offered you the chair. The throne is yours now.',
    backNote: 'Ten seconds in a burning cavern: rock walls, two lava falls far behind, a lava lake that flows at the bottom. An obsidian throne with a bat-wing crest, a carved skull, gold claws and tufted red velvet waits on its steps, braziers on both sides, the Devil\'s broken pitchfork at the foot. His horned crown sinks out of the dark trailing embers and settles on the throne. The moment it lands: a white flash, a gold shockwave, a wall of hellfire roars up behind the throne, the skull\'s eyes catch fire and the frame burns. The fire dies back, the crown smoulders with its rubies pulsing, then crumbles into sparks that drift up for the next descent.',
    border(f) { const hot = f >= 44 && f < 100; return (i, n, inner) => hot ? FIRE[(Math.floor(i / 2 - f * .8) % 4 + 4) % 4 + (inner ? 1 : 0)] : inner ? '#5a3a0c' : (Math.floor(i + f * .5) % 9 === 0 ? '#ffd75e' : '#b8801a'); },
    drawBack(p, f) {
      const land = 44, tx = 5;
      const wall = f >= land && f < 100 ? Math.min(1, (f - land) / 8) * (f > 84 ? 1 - (f - 84) / 16 : 1) : 0;
      // the cavern: rock walls, two far lava falls, a lava lake below
      p.each((u, v) => {
        const wl = 3.2 + Math.sin(v * .5) * 1.3 + hash(v * 3) * 1.1, wr = 18 - Math.sin(v * .45 + 1) * 1.3 - hash(v * 5 + 1) * 1.1;
        let c = mix('#14040a', '#5a1408', clamp((v - 3) / 28, 0, 1));
        if (wall === 0 && (Math.abs(u - 6.5) < 1 || Math.abs(u - 15.5) < 1) && v > 1 && v < 29) c = mix(c, (v - Math.floor(f * .7) % 4 + 8) % 4 < 2 ? '#ffb040' : '#e0401a', .5);
        if (u < wl || u > wr) { const r = hash((u >> 1) * 31 + (v >> 1) * 17); c = r < .25 ? '#36181a' : r < .7 ? '#24100f' : '#1c0c0c'; if (wall > 0) c = mix(c, '#5a1a0a', wall * .5); if ((u > wl - 1.5 && u < wl) || (u < wr + 1.5 && u > wr)) c = mix('#5a2418', '#ff6a3a', .25 + .15 * Math.sin(f * .3 + v)); }
        if (v > 29) { const fl = Math.sin(u * .7 - f * .25 + v * 1.3); c = fl > .65 ? '#ffd75e' : fl > 0 ? '#ff7a2a' : '#c8301a'; }
        if (wall > 0 && v > 1 && v < 30 && u > wl && u < wr) { const tongue = Math.sin(u * .85 + f * .35) * .5 + .5; const hgt = 27 * wall * (0.55 + 0.45 * tongue) * (1 - Math.abs(u - 10.5) / 16); const k = (30 - v) / Math.max(1, hgt); if (k < 1) c = k < .3 ? '#ffd75e' : k < .55 ? '#ff9a3a' : k < .8 ? '#e0401a' : '#8a1010'; else if (k < 1.12) c = mix(c, '#ff6a3a', .35); }
        return c; });
      // throne: bat-wing crest, carved skull, tufted red velvet, gold trim
      p.bits(['#..............#', '##....#..#....##', '.##..######..##.', '.###.######.###.', '..############..', '...##########...'], tx - 2, 2, (ch, x) => ch === '#' ? (x < 4 ? '#3a2a3a' : x > 11 ? '#0e0810' : '#1e141e') : null);
      p.set(tx - 2, 2, '#ffd75e'); p.set(tx + 13, 2, '#ffd75e');
      for (let y = 7; y < 23; y++) for (let x = tx; x < tx + 12; x++) {
        let c = '#1e141e'; if (x === tx) c = '#4a3a4a'; else if (x === tx + 11) c = '#0a0608'; else if (x === tx + 1 || x === tx + 10) c = (y % 3 === 0) ? '#fff3c0' : '#c8901a';
        if (x > tx + 1 && x < tx + 10 && y > 8 && y < 21) { const dpat = (x + y) % 4 === 0 || (x - y + 40) % 4 === 0; c = dpat ? '#4a0810' : (x < tx + 4 ? '#a8182a' : x > tx + 7 ? '#5a0a14' : '#7a0e1c'); if ((x + y) % 4 === 0 && (x - y + 40) % 4 === 0) c = '#24040a'; }
        if (y === 7 || y === 8) c = y === 7 ? '#ffd75e' : '#8a6014';
        p.set(x, y, c); }
      const eye = f >= land && f < 104 ? FIRE[(f >> 1) % 3] : '#140406';
      p.bits(['.####.', '######', '#ee#ee'.replace(/#ee#ee/, '#e##e#'), '######', '.#..#.', '.####.'], tx + 3, 1, { '#': '#e8dcc8', '.': null, e: eye });
      p.set(tx + 3, 2, '#fff8e8'); p.set(tx + 4, 1, '#fff8e8');
      if (f >= land && f < 104) { p.blend(tx + 3, 2, '#ff6a3a', .35, 6, 3); }
      // armrests with gold claws, seat, cushion, steps
      [[tx - 3, '#4a3a4a'], [tx + 12, '#0e0810']].forEach(([x, c]) => { p.rect(x, 17, 3, 6, '#1e141e'); p.rect(x, 17, 3, 1, c); p.set(x + (x < tx ? 0 : 2), 17, '#ffd75e'); p.set(x + (x < tx ? 0 : 2), 18, '#c8901a'); });
      p.rect(tx - 3, 23, 18, 2, '#1e141e'); p.rect(tx - 3, 23, 18, 1, '#ffd75e'); p.rect(tx + 1, 21, 10, 2, '#9a0e1a'); p.rect(tx + 1, 21, 10, 1, '#d8384a'); p.set(tx + 1, 22, '#ffd75e'); p.set(tx + 10, 22, '#ffd75e');
      p.rect(tx - 2, 25, 2, 2, '#140c12'); p.rect(tx + 12, 25, 2, 2, '#140c12');
      p.rect(tx - 4, 27, 20, 1, '#c8901a'); p.rect(tx - 4, 28, 20, 1, '#2a1a20'); p.rect(tx - 6, 29, 24, 1, '#8a6014'); p.rect(tx - 6, 30, 24, 2, '#1a1216');
      // the Devil's broken pitchfork on the step
      p.line(0, 28, 6, 26, '#9a9aa6'); p.set(1, 28, '#5a5a66'); p.set(0, 26, '#c8c8d0'); p.set(0, 27, '#8a8a96'); p.set(2, 25, '#c8c8d0'); p.set(2, 26, '#8a8a96');
      // braziers
      [[0, 19], [19, 19]].forEach(([bx, by], i) => { p.rect(bx, by, 3, 1, '#c8901a'); p.rect(bx, by + 1, 3, 1, '#5a3a22'); p.rect(bx + 1, by + 2, 1, 7, '#3a2a22'); p.rect(bx, by + 8, 3, 1, '#5a3a22'); flame(p, bx, by - 1, 3, f, i * 5, 4 + wall * 4, FIRE); p.blend(bx - 1, by - 5, '#ff9a3a', .2, 5, 5); });
      // the crown: sinks out of the dark, lands, smoulders, crumbles into sparks
      const CR = ['h...........h', 'h...........h', '.h...g.g...h.', '.hh.g.g.g.hh.', '..hgggggggh..', '..gg#ggg#gg..', '..ggggggggg..', '..ddddddddd..'];
      let cy = 13; if (f < land) cy = -9 + ease(f / land) * 22;
      if (f < 104) {
        if (f < land) for (let i = 0; i < 4; i++) p.set(tx + 3 + hash(i + f) * 6, cy + 8 + hash(i * 3 + f) * 5, i % 2 ? '#ffb020' : '#ff6a3a');
        if (f >= land) { p.blend(tx, cy + 1, '#ff9a3a', .1 + .06 * Math.sin(f * .4), 12, 7); }
        p.bits(CR, tx - 1, Math.round(cy), (ch, x) => ch === 'h' ? (x < 6 ? '#4a3a40' : '#120a0c') : ch === 'g' ? (x < 4 ? '#fff3c0' : x < 8 ? '#ffd75e' : '#d8a030') : ch === 'd' ? '#a8761a' : ch === '#' ? (f >= land && (f >> 2) % 2 ? '#ff5a4a' : '#b8141e') : null);
        if (f >= land) p.set(tx + 3 + ((f >> 2) % 6), Math.round(cy) + 6, '#ffffff');
      } else { const k = (f - 104) / 16; p.bits(CR, tx - 1, 13, (ch, x, y) => ch !== '.' && hash(x * 13 + y * 7) > k * 1.3 ? (ch === 'h' ? '#2a1a1e' : '#c8901a') : null); for (let i = 0; i < 16; i++) p.set(tx + hash(i) * 12, 16 - k * 22 * (0.4 + hash(i + 3)), FIRE[i % 3]); }
      if (f >= land && f < land + 4) { const k = f - land; p.blend(0, 0, '#fff3c0', .6 - k * .15, 22, 34); for (let a = 0; a < 40; a++) { const an = a / 40 * TAU; p.set(tx + 5.5 + Math.cos(an) * (3 + k * 4), 17 + Math.sin(an) * (3 + k * 4), '#ffd75e'); } }
      for (let i = 0; i < 12; i++) { const y = 33 - ((f * (0.55 + hash(i) * .8) + hash(i + 5) * 34) % 34); p.set(hash(i + 9) * 22 + Math.sin(f * .2 + i) * 1.5, y, i % 3 ? '#ffb020' : '#fff3c0'); }
    },
    face: { card: '#f2e4cc', edge: '#5a1a14', paper(p) { p.rect(24, 3, 1, 33, '#e4ceb0'); p.rect(3, 35, 21, 1, '#e4ceb0'); } },
    faceNote: 'Bone parchment, like a contract. Every suit grows two curved horns, and a lick of flame flickers off the tips now and then. The ace is the horned crown on a red cushion with hellfire behind it.',
    suit(p, f, k, red) { const base = red ? '#a8141e' : '#20101a', hi = red ? '#e0403a' : '#4a2a34';
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (inB(k, x, y)) p.set(x + 1, y + 2, x < 3 && y < 4 ? hi : base);
      [[2, 1], [1, 1], [1, 0], [0, -1]].forEach(([x, y], i) => { p.set(x, y + 1, i < 2 ? '#5a0a10' : '#a8141e'); p.set(10 - x, y + 1, i < 2 ? '#3a060c' : '#7a0a12'); }); if ((f % 18) < 6) { p.set(0, -1 + ((f >> 1) % 2), '#ff9a3a'); p.set(10, -1 + (((f >> 1) + 1) % 2), '#ffd75e'); } },
    ace(p, f) { for (let x = 0; x < 18; x++) { const h = 9 + Math.sin(x * .9 + f * .7) * 2 + hash(x + (f >> 1) * 19) * 2; for (let j = 0; j < h; j++) p.set(x, 17 - j, FIRE[Math.min(4, 4 - Math.floor(j / h * 4))]); }
      p.rect(2, 15, 14, 3, '#8a0a14'); p.rect(2, 15, 14, 1, '#c8283a'); p.set(2, 18, '#ffd75e'); p.set(15, 18, '#ffd75e'); p.rect(3, 18, 12, 1, '#6a0a10');
      drawCrown(p, 4, 7 + ((f >> 3) % 2), f, (f >> 2) % 2); p.rect(4, 20, 10, 1, '#a8141e'); },
    felt: { line: '#ffd75e', rail: '#0a0404', note: 'An obsidian floor with a red carpet running up to your seat, gold trim on both edges. The floor is laid in obsidian tiles with lava glowing in the joints, brightening and dimming tile by tile, and the heat makes the far end of the carpet ripple.',
      draw(p, w, h, f) { const cw = Math.round(w * .3), l = (w - cw) >> 1;
        p.each((x, y) => { const wob = y < h * .35 ? Math.round(Math.sin(y * 1.3 + f * .6) * .7) : 0; const xx = x + wob; if (xx >= l && xx < l + cw) return xx === l || xx === l + cw - 1 ? '#ffd75e' : (y % 4 === 0 ? '#6a1218' : '#5a0a10'); const gx = x % 8 === 0, gy = y % 8 === 0; if (gx || gy) { const pz = .5 + .5 * Math.sin(f * .25 + (x >> 3) * 1.7 + (y >> 3) * 2.3); return mix('#3a0806', '#ff8a2a', pz * .8); } return ((x >> 3) + (y >> 3)) % 2 ? (x % 8 === 1 || y % 8 === 1 ? '#2a1a1e' : '#140a0c') : (x % 8 === 1 || y % 8 === 1 ? '#30202a' : '#1a0e10'); });
        for (let y = 2; y < h; y += 4) { p.set(l + 2, y, '#c8901a'); p.set(l + cw - 3, y, '#c8901a'); }
        } },
    chips: { note: 'Obsidian chips with gold edges and the horned crown stamped on top. An ember spark runs around the rim of the top chip.',
      P: { body: '#1a0a0c', dark: '#050203', edge: '#ffd75e', inlay: '#4a0a10', mark(p, x, ty, f) { p.rect(x + 4, ty + 2, 4, 1, '#ffd75e'); p.set(x + 4, ty + 1, '#ffd75e'); p.set(x + 7, ty + 1, '#ffd75e'); p.set(x + 3, ty, '#a8141e'); p.set(x + 8, ty, '#a8141e');
        const R = [[1, 1], [3, 0], [6, 0], [9, 0], [10, 1], [11, 2], [10, 4], [6, 4], [2, 4], [0, 3]]; const k = f % R.length; p.set(x + R[k][0], ty + R[k][1], '#ffb020'); } } },
    sounds: 'A low organ chord, crackling fire on every deal, and a deep laugh that trails off on blackjack.',
    greet: { Sal: 'Your Majesty. ...I ain\'t calling you that again.', 'Captain Belle': 'The new ruler of Hell aboard my boat. Mind the varnish.', Amira: 'The fire follows you now. Sit far from the tent wall.', Ingrid: 'Finally. Someone who can warm this place up.', 'The Countess': 'Darling, a crown suits you. Horns, less so.', 'Mr. Scratch': 'My chair, my crown, my cards. Fine. Deal, Your Majesty.', 'Old Tito': 'Kid, you look different. Did you get taller? Hotter?', 'Madame Odette': 'Royalty from below. The hotel is honoured, and slightly worried.', Vinnie: 'Buddy, I don\'t ask where you\'ve been. I just smell the smoke.', 'Mr. Valdez': 'I have dealt to kings. Never to one from down there.', 'T1-T0': 'Temperature alert. Ruler of Hell detected. Recommend politeness.', 'Captain Odette': 'Even the stars feel warmer with you aboard, Your Majesty.', 'Vinnie X': 'Mars is red, but you made it redder.', Zyx: 'One king of a dark place greets another.' },
  };

  // ================================================================ 3. STRANGE COMPANY (Secret)
  const GHOSTS = [
    { body: '#8a8a96', note: 'grey coat, no face' }, { body: '#5ac0a8', drip: true }, { body: '#fbf6e6', wobble: true }, { body: '#e8f2fa', big: true },
    { body: '#f4f4f6', mask: true }, { body: '#fff8e0', wings: true }, { body: '#4a2a6a', eyes: '#ff3a4a' },
  ];
  function ghostAt(p, x, y, g, a, f, bg) {
    const c = (col) => mix(bg(x, y), col, a);
    const w = g.big ? 5 : 4, ox = g.wobble ? Math.round(Math.sin(f * .7) * 1) : 0;
    for (let j = 0; j < 5; j++) for (let i = 0; i < w; i++) { if (j === 0 && (i === 0 || i === w - 1)) continue; if (j === 4 && (i + (f >> 2)) % 2) continue; p.set(x + i + ox, y + j, mix(bg(x + i, y + j), g.body, a * (j === 4 ? .6 : .9))); }
    const ec = g.eyes || (g.mask ? null : '#1a2a2a');
    if (ec && !g.big) { p.set(x + 1 + ox, y + 2, mix(bg(x, y), ec, a)); p.set(x + 2 + ox, y + 2, mix(bg(x, y), ec, a)); }
    if (g.big) { p.set(x + 1, y + 1, c('#5a7a9a')); p.set(x + 3, y + 1, c('#5a7a9a')); }
    if (g.wings) { p.set(x - 1, y + 1, c('#ffffff')); p.set(x + w, y + 1, c('#ffffff')); p.set(x + 1, y - 1, c('#ffd75e')); p.set(x + 2, y - 1, c('#ffd75e')); }
    if (g.drip) p.set(x + 1, y + 5 + ((f >> 1) % 3), c('#8ae0d0'));
  }
  // the seven secret guests, 5x6 each, recognisable at a glance
  const GH7 = [
    { kind: 'coat', rows: ['.ggg.', 'ggggg', 'gfffg', 'ccccc', 'ccccc', 'c.c.c'], map: { g: '#5a5a66', f: '#9a9aa6', c: '#7a7a86' } },
    { kind: 'drowned', rows: ['.wtt.', 'ttttt', 'tEtEt', 'ttttt', 'ttttt', 't.t.t'], map: { t: '#5ac0a8', w: '#2a7a3a', E: '#0e3a34' }, drip: true },
    { kind: 'mirage', rows: ['.www.', 'wwwww', 'wEwEw', 'wwwww', 'wwwww', 'w.w.w'], map: { w: '#fffbe8', E: '#c8a060' }, wobble: true },
    { kind: 'yeti', rows: ['wwwww', 'wBwBw', 'wwwww', 'wwmww', 'wwwww', 'ww.ww'], map: { w: '#eef6ff', B: '#3a7ac8', m: '#8aa8c8' }, wide: true },
    { kind: 'mask', rows: ['.kkk.', 'kmmmk', 'kmmmk', 'kkmkk', 'kkkkk', 'k.k.k'], map: { k: '#24202a', m: '#f4f4f6' } },
    { kind: 'angel', rows: ['.yyy.', 'Wwwwww'.slice(0, 5), 'wEwEw', 'Wwwww'.replace(/^W/, 'w'), 'wwwww', 'w.w.w'], map: { y: '#ffd75e', w: '#fff8e0', W: '#ffffff', E: '#8a7a5a' }, wings: true },
    { kind: 'unknown', rows: ['.ppp.', 'ppppp', 'pRpRp', 'ppppp', 'ppppp', 'p.p.p'], map: { p: '#3a1e5a', R: '#ff3a4a' }, eyes: '#ff3a4a' },
  ];
  function ghost7(p, x, y, i, a, f, bg) {
    const G = GH7[i], ox = G.wobble ? Math.round(Math.sin(f * .8)) : 0, flick = G.kind === 'unknown' && (f % 17) < 2 ? .4 : 1;
    p.blend(x - 1 + ox, y - 1, G.kind === 'unknown' ? '#a83aff' : '#c8fff0', .12 * a, 7, 8);
    G.rows.forEach((r, yy) => [...r].forEach((ch, xx) => { const c = G.map[ch]; if (!c) return; if (yy === 5 && (xx + (f >> 2)) % 2) return; p.set(x + xx + ox, y + yy, mix(bg(x + xx, y + yy), c, a * flick * (yy === 5 ? .65 : 1))); }));
    if (G.wings && a > .5) { const fl = (f >> 2) % 2; p.set(x - 1, y + 2 - fl, '#ffffff'); p.set(x - 2, y + 1 - fl, '#e8e8f0'); p.set(x + 5, y + 2 - fl, '#ffffff'); p.set(x + 6, y + 1 - fl, '#e8e8f0'); p.set(x + 1, y - 1, '#ffd75e'); p.set(x + 3, y - 1, '#ffd75e'); }
    if (G.drip) p.set(x + 1, y + 6 + ((f >> 1) % 3), mix(bg(x, y), '#8ae0d0', a));
  }
  const STRANGE = {
    id: 'strange', name: 'Strange Company', rarity: 'secret', c: '#9af0e0', bgc: '#0a1212', title: 'Kindred Spirit', frames: 144,
    ach: 'Strange Company', how: 'Meet all 7 secret bots, one per tournament.',
    story: 'A man with no face, a drowned gambler, a mirage, a yeti and the rest. Nobody believes you played cards with them. Some nights you set out seven extra chairs anyway, and in the morning the cards have been moved.',
    backNote: 'Twelve seconds, seen from above. A round table with a gold-stitched cloth, seven high-backed chairs and one tall candle. In its light the seven secret guests rise into their chairs one by one, each recognisable at a glance: the grey coat with no face, the drowned gambler with weed in his hair, dripping, the wavering mirage, the yeti, the blank white mask, the winged one with a halo, and a seventh in purple with red eyes that nobody has met yet. When the last one sits, a card slides to every seat and flips face up, the candle flares green and the frame glows. Then the candle blows out: in the dark only their eyes stay, a curl of smoke rises, and the candle relights on empty chairs.',
    border(f) { const flare = f >= 104 && f < 120, out = f >= 120 && f < 132; return (i, n, inner) => flare ? (Math.floor(i + f) % 6 < 3 ? '#9af0e0' : '#2a5a52') : out ? (inner ? '#0e1414' : '#1e2626') : inner ? '#2a3434' : '#6a7a7a'; },
    drawBack(p, f) {
      const cx = 11, cy = 17, out = f >= 120 && f < 132, flare = f >= 104 && f < 120;
      const fl = out ? 0.05 : (0.86 + 0.14 * Math.sin(f * 1.9) * Math.sin(f * .7)) * (flare ? 1.25 : 1);
      const light = (u, v) => clamp(1.45 - Math.hypot(u + .5 - cx, v + .5 - cy) / 14, 0, 1) * fl;
      const bg = (u, v) => { const plank = u % 5 === 0 ? '#1a120c' : (v + (u / 5 | 0) * 7) % 11 === 0 ? '#22170f' : '#3a2818'; let c = mix('#040303', plank, light(u, v)); if (flare) c = mix(c, '#3a8a70', light(u, v) * .45); return c; };
      p.each((u, v) => bg(u, v));
      // the round table with a gold-stitched séance cloth
      p.each((u, v) => { const d = Math.hypot((u + .5 - cx) / 7.5, (v + .5 - cy) / 8.5); if (d > 1) return null; const L = Math.max(light(u, v), .06);
        let c = d > .88 ? '#6a4428' : d > .82 ? '#3a2416' : (u + v) % 2 ? '#22603e' : '#1e5838'; if (Math.abs(d - .62) < .06) c = (Math.round(Math.atan2(v - cy, u - cx) * 6) % 2) ? '#c8a040' : '#8a6a24'; return mix('#000000', flare && d < .8 ? mix(c, '#6af0c8', .25) : c, L); });
      const n = Math.min(7, Math.max(0, Math.floor((f - 4) / 12) + 1));
      for (let i = 0; i < 7; i++) {
        const an = -Math.PI / 2 + i / 7 * TAU, ca = Math.cos(an), sa = Math.sin(an);
        const x = Math.round(cx + ca * 9.8) - 2, y = Math.round(cy + sa * 12.4) - 2, L = Math.max(.08, light(x + 2, y + 2));
        // high-backed chair
        p.rect(x, y + 1, 5, 3, mix('#000000', '#5a3a22', L)); p.rect(x + 1, y + 2, 3, 1, mix('#000000', '#7a5230', L)); const bx = Math.round(x + 2 + ca * 2), by = Math.round(y + 2 + sa * 2); p.rect(bx - 1, by, 3, 1, mix('#000000', '#3a2414', L));
        // a card in front of every seat; face up at the flare
        const kx = Math.round(cx + ca * 5.2), ky = Math.round(cy + sa * 6);
        if (f >= 88 && f < 120) { const k = ease((f - 88) / 10); const qx = cx + (kx - cx) * k, qy = cy + (ky - cy) * k; const up = f >= 100; p.rect(qx, qy, 2, 2, up ? '#fbf6e6' : mix('#000000', '#8a1a2a', L)); if (up) p.set(qx + (i % 2), qy + 1, i % 2 ? '#d8323a' : '#20202a'); }
        if (i < n && f < 120) { const k = clamp((f - 4 - i * 12) / 7, 0, 1); ghost7(p, x, y - 3 + Math.round((1 - k) * 3), i, k * (flare ? 1 : .9), f, bg); if (k < 1) for (let m = 0; m < 3; m++) p.blend(x + hash(m + f) * 5, y + 1 - hash(m * 3 + f) * 3, '#c8fff0', .5 * (1 - k)); }
        if (out && i < 7) { const e = GH7[i].eyes || '#9af0e0'; if (GH7[i].kind !== 'mask' && (f + i * 3) % 11 < 9) { p.set(x + 1, y - 1, e); p.set(x + 3, y - 1, e); } else if (GH7[i].kind === 'mask') { p.set(x + 1, y - 2, '#3a3a3a'); p.set(x + 2, y - 2, '#3a3a3a'); } }
      }
      // tall candle with a wax drip and a glow
      p.rect(cx - 1, cy - 1, 2, 4, out ? '#2a2a24' : mix('#8a8270', '#f4ecd4', fl)); p.set(cx - 1, cy + 1, out ? '#2a2a24' : '#ffffff'); p.set(cx, cy + 3, out ? '#1a1a14' : '#d8d0b8');
      if (!out) { const fc = flare ? '#7af0d0' : '#ffb020', tc = flare ? '#e8fff8' : '#ffe9a0'; p.blend(cx - 3, cy - 6, flare ? '#7af0d0' : '#ffd78a', .22, 6, 6); p.set(cx - 1, cy - 2, fc); p.set(cx, cy - 2, fc); p.set(cx - 1 + ((f >> 1) % 2), cy - 3, tc); p.set(cx - 1 + ((f >> 2) % 2), cy - 4, fc); if (flare) { p.set(cx - 1, cy - 5, '#7af0d0'); p.set(cx, cy - 6, '#c8fff0'); } }
      else { const k = f - 120; p.blend(cx - 1 + Math.sin(k * .5), cy - 3 - k * .6, '#8a8a8a', .5 - k * .035); p.blend(cx + Math.sin(k * .5 + 2), cy - 5 - k * .5, '#6a6a6a', .4 - k * .03); }
    },
    face: { card: '#e8ecea', edge: '#5a6a6a', paper(p) { for (let i = 0; i < 16; i++) p.set(3 + (hash(i) * 22 | 0), 3 + (hash(i + 7) * 34 | 0), '#d8dedc'); } },
    faceNote: 'Pale photograph faces. The suits are ghostly: slightly see-through, floating up and down, and their bottom edge trails off into a wavy ghost tail. The ace is a little ghost in a top hat, peeking at its cards and blinking.',
    suit(p, f, k, red) { const base = red ? '#c84a5a' : '#2a3a44', bob = (f >> 3) % 2;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { if (!inB(k, x, y)) continue; const tail = y >= 7; if (tail && (x + (f >> 2)) % 2) continue; p.set(x + 1, y + 1 + bob, edgeB(k, x, y) ? (red ? '#7a1a2a' : '#0e161c') : mix('#e8ecea', base, tail ? .55 : .82)); }
      p.set(3, 4 + bob, '#e8ecea'); p.set(7, 4 + bob, '#e8ecea'); },
    ace(p, f) { const b = (f >> 3) % 2, blink = (f % 40) < 3;
      const body = (x, y) => x >= 3 && x < 15 && y >= 4 && y < 18 && !(y === 4 && (x < 5 || x > 12)) && !(y > 15 && (x + (f >> 2)) % 2);
      p.blend(2, 19, '#5a8a84', .35, 14, 2);
      for (let y = 3; y < 19; y++) for (let x = 2; x < 16; x++) { if (body(x, y)) { const sh = x > 11 || y > 14; p.set(x, y + b, sh ? '#8fd8cc' : x < 5 ? '#ecfffb' : '#b8f0e6'); } else if (body(x - 1, y) || body(x + 1, y) || body(x, y - 1) || body(x, y + 1)) p.set(x, y + b, '#2a5a56'); }
      p.rect(6, 8 + b, 2, blink ? 1 : 2, '#1a2a2a'); p.rect(11, 8 + b, 2, blink ? 1 : 2, '#1a2a2a'); p.rect(8, 12 + b, 3, 1, '#1a2a2a');
      p.rect(3, 3 + b, 12, 1, '#20202a'); p.rect(5, 0 + b, 8, 3, '#20202a'); p.rect(5, 2 + b, 8, 1, '#a8141e');
      p.rect(13, 10 + b, 4, 6, '#fbf6e6'); p.set(14, 11 + b, '#d8323a'); p.rect(12, 12 + b, 2, 2, '#b8f0e6'); p.rect(13, 9 + b, 4, 1, '#2a5a56'); p.rect(17, 10 + b, 1, 6, '#2a5a56'); },
    felt: { line: 'rgba(216,232,224,.75)', rail: '#1a1410', note: 'Dark green baize with a chalk circle drawn around the table and seven candles on it. A draught runs round the circle: one candle after another leans and gutters, as if someone invisible is walking past each seat.',
      draw(p, w, h, f) { p.each((x, y) => (x + y) % 3 ? '#14301f' : '#173622');
        const cx = w / 2, cy = h * .52, rx = w * .4, ry = h * .38; for (let a = 0; a < 140; a++) if (a % 6) { const an = a / 140 * TAU; p.set(cx + Math.cos(an) * rx, cy + Math.sin(an) * ry, '#a8c0b4'); }
        const walker = (f / 6) % 7;
        for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + i / 7 * TAU, x = Math.round(cx + Math.cos(an) * rx), y = Math.round(cy + Math.sin(an) * ry); const near = Math.abs(i - walker) < 1;
          p.set(x, y, '#e8e0c8'); p.set(x, y + 1, '#c8c0a8'); if (!(near && (f % 4) < 2)) { p.set(x + (near ? 1 : 0), y - 1, '#ffb020'); p.set(x + (near ? 1 : 0), y - 2, (f + i) % 5 ? '#ffd75e' : '#fff3c0'); } }
        } },
    chips: { note: 'Bone-white chips you can almost see through. A pale ghost face breathes in and out on the top chip.',
      P: { body: '#c8d4d0', dark: '#7a8a88', edge: '#5a6a6a', inlay: '#e8f4f0', mark(p, x, ty, f) { const on = (f % 24) < 16; if (on) { p.rect(x + 4, ty + 1, 4, 3, '#9af0e0'); p.set(x + 5, ty + 2, '#2a4a44'); p.set(x + 6, ty + 2, '#2a4a44'); } } } },
    sounds: 'A chair scraping back on the deal, a soft whisper when a secret bot sits down, and a candle blown out on a loss.',
    greet: { Sal: 'You met \'em all? Then you know. Don\'t sit in the warm chair.', 'Captain Belle': 'You keep strange company. So do I. Josiah sends his regards.', Amira: 'You have walked with the ones who leave no footprints.', Ingrid: 'The big one asked about you. I said nothing. He growled.', 'The Countess': 'You have met him too. Then you know why I wear the mask.', 'Mr. Scratch': 'You\'ve met my regulars. The one with the feather speaks well of you.', 'Old Tito': 'Kid, you look like you\'ve seen a ghost. Seven of them?', 'Madame Odette': 'The hotel has its ghosts too. They will like you.', Vinnie: 'Buddy, you smell like candle smoke and bad decisions. Sit.', 'Mr. Valdez': 'Some guests are never on the list. You know them all.', 'T1-T0': 'Seven unregistered players in your history. Not my problem.', 'Captain Odette': 'Stowaways of every kind know your name, it seems.', 'Vinnie X': 'My eye sees heat. You come in with seven cold spots.', Zyx: 'Ghosts are only light that forgot to leave. You collect them.' },
  };

  // ================================================================ 4. LAST CALL (Secret, polished)
  const PINK = '#ff4a9a', CYAN = '#5af2ff';
  const LAST = {
    id: 'lastcall', name: 'Last Call', rarity: 'secret', c: '#ff4a9a', bgc: '#160c14', title: 'Closing Time', frames: 96,
    ach: 'Last Call', how: 'Hear the super rare line of all 7 Circuit dealers.',
    story: 'Every Circuit dealer has one line they only say after closing, when they think nobody is listening. Hear all seven and the bar lets you stay.',
    backNote: 'Eight seconds in the rain. A wet brick wall with a neon cocktail glass, the olive bobbing in it. Below, a sign reads CLOSED in pink with a soft glow on the bricks. It buzzes, throws a few sparks, stutters, and flips to OPEN in cyan; a moth starts circling it. The glow and the reflection in the puddle change colour with it, rain falls the whole time and every drop rings the puddle.',
    border(f) { const open = f >= 48 && f < 92; return (i, n, inner) => inner ? '#2a1a24' : ((Math.floor(i + f * .5) % 4 === 0) ? (open ? CYAN : PINK) : '#4a2a3a'); },
    drawBack(p, f) {
      let word = 'CLOSED', col = PINK, on = true;
      if (f < 36) on = !(f === 17 || f === 18); else if (f < 48) { on = (f * 7) % 3 !== 0; word = (f % 4) < 2 ? 'OPEN' : 'CLOSED'; col = word === 'OPEN' ? CYAN : PINK; } else if (f < 92) { word = 'OPEN'; col = CYAN; } else on = f % 2 === 0;
      const sy = 15, sh = 9;
      // wet brick wall, lit by the sign
      p.each((u, v) => { const row = Math.floor(v / 3), off = row % 2 ? 0 : 3; const mortar = v % 3 === 2 || (u + off) % 6 === 5;
        let c = mortar ? '#120a10' : mix('#4a1e26', '#26121a', hash(Math.floor((u + off) / 6) * 31 + row)); if (!mortar && v % 3 === 0) c = mix(c, '#6a3440', .3);
        if (!mortar && hash(u * 7 + v * 19) < .06) c = mix(c, '#8a8aa8', .35);
        if (on && v < 27) { const d = Math.max(0, Math.abs(u + .5 - 11) - 10) + Math.max(0, Math.abs(v + .5 - (sy + sh / 2)) - sh / 2); if (d < 5) c = mix(c, col, (1 - d / 5) * .38); }
        if (v >= 27) c = mix('#0c0810', '#1c1220', (v - 27) / 7);
        return c; });
      // cocktail glass in neon, olive bobbing
      const g2 = (f >> 4) % 4 ? CYAN : mix(CYAN, '#ffffff', .4);
      p.blend(4, 1, CYAN, .12, 14, 13);
      p.line(5, 3, 15, 3, g2); p.line(5, 3, 9, 8, g2); p.line(15, 3, 11, 8, g2); p.rect(10, 9, 1, 3, g2); p.rect(7, 12, 7, 1, g2); p.line(6, 4, 14, 4, mix('#ff4a9a', '#1a0e12', .4));
      const ob = Math.round(Math.sin(f * .25)); p.rect(11 + ob, 5, 2, 2, '#5fd068'); p.set(11 + ob, 5, '#a8f0a0'); p.line(13, 0, 11 + ob, 5, '#c8c8c8');
      // the sign: box, brackets, glowing double-tube letters
      p.rect(0, sy, 22, sh, '#0a0608'); p.rect(0, sy, 22, 1, '#3a2a34'); p.rect(0, sy + sh - 1, 22, 1, '#3a2a34'); p.set(4, sy - 1, '#6a6a76'); p.set(17, sy - 1, '#6a6a76'); p.set(4, sy - 2, '#6a6a76'); p.set(17, sy - 2, '#6a6a76');
      const POS = word === 'OPEN' ? [4, 8, 12, 16] : [0, 4, 7, 11, 15, 19];
      if (on) p.blend(POS[0] - 1, sy + 1, col, .22, POS[POS.length - 1] - POS[0] + 5, 7);
      [...word].forEach((ch, i) => { text(p, ch, POS[i], sy + 2, on ? col : '#3a2a34'); if (on) p.set(POS[i] + 1, sy + 2, mix(col, '#ffffff', .65)); });
      if (f >= 36 && f < 48 && f % 3 === 0) for (let k = 0; k < 3; k++) p.set(1 + (f % 7) + k, sy + sh + (f % 4) + k, k ? '#ffd75e' : '#ffffff');
      // a moth circling the sign once it opens
      if (word === 'OPEN' && on) { const a = f * .45; p.set(9 + Math.cos(a) * 9, sy - 2 + Math.sin(a * 2) * 2, (f >> 1) % 2 ? '#d8c8b8' : '#8a7a6a'); }
      // puddle reflection with ripples, and the rain
      for (let v = 28; v < 34; v++) for (let u = 1; u < 21; u++) { const sx = u + Math.round(Math.sin(v * 2 + f * .5) * .8), sv = sy + (v - 28) * 1.4; if (on && (v + (f >> 1)) % 2 && sx >= 0 && sx < 22 && sv < sy + sh) p.set(u, v, mix('#1a1018', col, .34 - (v - 28) * .04)); }
      for (let i = 0; i < 14; i++) { const sp = 1.7 + hash(i) * .8, y = ((f * sp + hash(i + 3) * 40) % 40) - 6, x = hash(i + 7) * 22 + y * .15;
        if (y < 28) { p.set(x, y, '#8a9ab8'); p.set(x - .15, y - 1, '#4a5068'); } else if (y < 31) { const r = (y - 28) | 0; p.set(x - 1 - r, 30, '#9ab0d0'); p.set(x + 1 + r, 30, '#9ab0d0'); } }
    },
    face: { card: '#fbf0f4', edge: '#8a7a6a' },
    faceNote: 'The suits are neon tubes: a hollow outline that glows, a brighter core on the top edge, and a soft halo on the card around it. Every so often one buzzes and blinks. The ace is the cocktail glass sign with its bobbing olive.',
    suit(p, f, k, red) { const gc = red ? PINK : CYAN, buzz = (f % 48) > 45 && f % 2; for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) { if (inB(k, x, y)) continue; const near = inB(k, x - 1, y) || inB(k, x + 1, y) || inB(k, x, y - 1) || inB(k, x, y + 1); if (near && !buzz) p.set(x + 1, y + 1, mix('#fbf0f4', gc, .22)); }
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (edgeB(k, x, y)) p.set(x + 1, y + 1, buzz ? '#c8b8c0' : (!inB(k, x, y - 1) ? mix(gc, '#ffffff', .5) : gc)); },
    ace(p, f) { const on = !((f % 60) > 55 && f % 2), gc = on ? CYAN : '#9aa8a8'; if (on) p.each((x, y) => (x > 1 && x < 17 && y > 0 && y < 20) ? mix('#fbf0f4', CYAN, .12) : null);
      p.line(2, 2, 15, 2, gc); p.line(2, 2, 8, 10, gc); p.line(15, 2, 9, 10, gc); p.rect(8, 11, 2, 5, gc); p.rect(5, 16, 8, 1, gc); p.rect(5, 17, 8, 1, mix(gc, '#ffffff', .3)); const ob = (f >> 3) % 2; p.rect(9 + ob, 5, 2, 2, on ? '#5fd068' : '#9aa8a8'); p.line(13, 0, 10 + ob, 5, '#8a8a8a'); },
    felt: { line: PINK, rail: '#140806', note: 'A dark mahogany bar top with varnished grain. Pink and cyan neon reflect off it, and the two strips swap brightness slowly like the sign outside.',
      draw(p, w, h, f) { p.each((x, y) => { let c = (y % 3 === 0) ? '#30180f' : (x % 11 === (y >> 2) % 11) ? '#24100c' : '#2a1410'; const pz = .5 + .5 * Math.sin(f * .14); if (Math.abs(y - h * .16) < 1.5) c = mix(c, PINK, .2 + pz * .3); if (Math.abs(y - h * .84) < 1) c = mix(c, CYAN, .2 + (1 - pz) * .3); return c; }); } },
    chips: { note: 'Bottle-cap chips with crimped edges and a neon rim that flickers from pink to cyan.',
      P: { body: '#1a1018', dark: '#0a060a', edge: PINK, inlay: '#2a1a24', mark(p, x, ty, f) { const c = (f % 24) < 12 ? CYAN : PINK; p.rect(x + 1, ty + 1, 10, 1, c); p.rect(x + 1, ty + 4, 10, 1, c); p.rect(x, ty + 2, 1, 2, c); p.rect(x + 11, ty + 2, 1, 2, c); } } },
    sounds: 'A last-orders bell, the buzz and click of a neon sign, glasses clinking on wins.',
    greet: { Sal: 'Last call was an hour ago. ...Fine. One more hand, for you.', 'Captain Belle': 'Bar\'s shut and the lamps are low. Sit, I\'ll pour you one more deal.', Amira: 'Even the desert sleeps eventually. Not you, it seems.', Ingrid: 'The bar is closed. The cold is not. Sit.', 'The Countess': 'The orchestra packed up hours ago, darling. I adore a guest who won\'t leave.', 'Mr. Scratch': 'Last call? Oh, friend. Down here it\'s always last call.', 'Old Tito': 'Kid, I was just pulling the shutter down. Ah, sit, sit.', 'Madame Odette': 'The bar is closed, but for you, chéri, the table never is.', Vinnie: 'Sign says closed, buddy. Sign lies. Sit down.', 'Mr. Valdez': 'We never close. We only stop letting people in. You are in.', 'T1-T0': 'Closing protocol active. Exception granted for one (1) guest.', 'Captain Odette': 'The lounge closed at midnight ship time. I\'ll keep this table open.', 'Vinnie X': 'Last shuttle left an hour ago. Guess you\'re stuck with me.', Zyx: 'Time stops here. So does closing time.' },
  };

  // ================================================================ 5A. GRAND TOUR · Golden Ticket
  const HOLES = [[6, 22], [9, 22], [12, 22], [15, 22], [7, 25], [10, 25], [13, 25]];
  const TICKET = {
    id: 'ticket', name: 'Grand Tour', look: 'Golden Ticket', rarity: 'legendary', c: '#ffb020', bgc: '#1c0c0c', title: 'All Access', frames: 120,
    ach: 'Grand Tour', how: 'Win all 7 tournaments, in any order.',
    story: 'Everyone on the Circuit gets one ticket a day. Win all seven tournaments and the Circuit stops counting: your ticket comes back gold, and it opens every door.',
    backNote: 'Ten seconds, built on the Circuit\'s own tickets. Red theatre velvet under a spotlight, a gold rope on brass posts across the top. A gold foil ticket slides in: ADMIT ALL, a stamped border, a red wax seal with a gold star, a perforated stub. A silver punch bites seven star-shaped holes into the stub, one per tournament, and each bite drops a few flakes of foil. After the seventh the ticket lifts, the holes blaze with light, a wide shine sweeps over the foil, sparkles burst from the corners and lights chase round the frame. Then the ticket slides away and a fresh one slides in.',
    border(f) { const glow = f >= 86 && f < 112; return (i, n, inner) => inner ? '#5a1418' : glow ? (Math.floor(i - f) % 4 === 0 ? '#ffffff' : '#ffd75e') : (Math.floor(i + f * .4) % 11 === 0 ? '#fff3c0' : '#c8901a'); },
    drawBack(p, f) {
      const slide = f < 8 ? (8 - f) * -3.5 : f >= 112 ? (f - 112) * 3.5 : 0, glow = f >= 86 && f < 112, lift = glow ? -1 : 0;
      // red theatre velvet, a spotlight, a gold rope on brass posts
      p.each((u, v) => { const fold = Math.sin(u * .62 + 1) * .5 + .5; let c = mix('#2a040c', '#8a1422', fold * .75 + (v / 34) * .15); const s = 1 - Math.hypot(u + .5 - 11, (v - 14) * .7) / 16; if (s > 0) c = mix(c, '#ff8a6a', s * (glow ? .32 : .18)); return c; });
      for (let u = 0; u < 22; u++) { const y = 1 + Math.round(Math.sin(u / 21 * Math.PI) * 2.2); p.set(u, y, (u + (f >> 2)) % 3 ? '#e0a830' : '#fff3c0'); p.set(u, y + 1, '#8a5a10'); }
      p.rect(0, 0, 1, 5, '#c8901a'); p.rect(21, 0, 1, 5, '#c8901a'); p.set(0, 0, '#fff3c0'); p.set(21, 0, '#fff3c0');
      // the gold ticket
      const tx = Math.round(1 + slide), ty = 6 + lift, tw = 20, th = 26;
      const HOLES = [[3, 21], [7, 21], [11, 21], [15, 21], [5, 24], [9, 24], [13, 24]];
      const punched = clamp(Math.floor((f - 10) / 11) + 1, 0, 7), pt = (f - 10) % 11;
      const holeAt = (x, y) => HOLES.slice(0, punched).some(([hx, hy]) => (x === hx + 1 && Math.abs(y - hy - 1) <= 1) || (y === hy + 1 && Math.abs(x - hx - 1) <= 1));
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
        if ((x === 0 || x === tw - 1) && Math.abs(y - 18) < 2) continue;
        if ((y === 0 || y === th - 1) && x % 2) continue;
        if (holeAt(x, y)) { p.set(tx + x, ty + y, glow ? ((f + x) % 4 < 2 ? '#fffbe8' : '#ffd75e') : '#4a0810'); continue; }
        const g = (x * .6 + y * .4) / 20; let c = g < .25 ? '#fff0b0' : g < .5 ? '#ffd75e' : g < .8 ? '#e8b438' : '#c8901a';
        if (x === 0 || y === 0) c = '#fff8d8'; if (x === tw - 1 || y === th - 1) c = '#a8761a';
        if ((x === 2 || x === tw - 3) && y > 1 && y < 17) c = (y % 2) ? '#c8901a' : '#fff3c0';
        if ((y === 2 || y === 16) && x > 1 && x < tw - 2) c = (x % 2) ? '#c8901a' : '#fff3c0';
        if (y === 18 && x % 2 === 0) c = '#8a5a10';
        const sw = (f % 36) * 1.3 - 8; const band = x + y * .5 - sw; if (Math.abs(band) < (glow ? 2.2 : 1)) c = mix(c, '#ffffff', glow ? .85 : .5);
        p.set(tx + x, ty + y, c);
      }
      text(p, 'ADMIT', tx + 1, ty + 4, '#5a3408'); text(p, 'ALL', tx + 2, ty + 10, '#b8141e');
      // the wax seal with a gold star
      p.rect(tx + 15, ty + 9, 3, 5, '#a8141e'); p.rect(tx + 14, ty + 10, 5, 3, '#a8141e'); p.set(tx + 16, ty + 10, '#ffd75e'); p.set(tx + 15, ty + 11, '#ffd75e'); p.set(tx + 16, ty + 11, '#fff3c0'); p.set(tx + 17, ty + 11, '#ffd75e'); p.set(tx + 16, ty + 12, '#ffd75e'); p.set(tx + 15, ty + 9, '#ff5a6a'); p.set(tx + 14, ty + 13, '#6a0a10'); p.set(tx + 18, ty + 13, '#6a0a10');
      // the silver punch, biting one star after another
      if (f >= 10 && f < 87) { const [hx, hy] = HOLES[punched - 1]; const close = pt >= 2 && pt < 5, ox = tx + hx + 3, oy = ty + hy - 2;
        p.rect(ox - 3, oy - 1 + (close ? 1 : 0), 6, 2, '#d8d8e4'); p.rect(ox - 3, oy - 1 + (close ? 1 : 0), 6, 1, '#ffffff'); p.rect(ox - 3, oy + 3 - (close ? 1 : 0), 6, 1, '#9a9aa8');
        p.rect(ox + 3, oy - 2, 8, 2, '#a8a8b8'); p.rect(ox + 3, oy + 4, 8, 2, '#7a7a88'); p.set(ox + 2, oy + 1, '#5a5a66');
        if (pt >= 4 && pt < 11) { const k = pt - 4; [[0, 0], [2, 1], [-1, 2]].forEach(([dx, dy], m) => p.set(tx + hx + 1 + dx + Math.sin(k + m) * 1.2, ty + hy + 3 + k * 1.3 + dy, m % 2 ? '#fff3c0' : '#ffd75e')); }
      }
      if (glow) { const k = (f - 86) % 13; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; [[tx + 1, ty + 1], [tx + tw - 2, ty + th - 2], [tx + tw - 2, ty + 1]].forEach(([ox, oy], m) => { if ((i + m) % 2) p.set(ox + Math.cos(a) * k * .8, oy + Math.sin(a) * k * .8, k < 7 ? '#ffffff' : '#ffd75e'); }); } }
    },
    face: { card: '#fbf3dc', edge: '#a8761a', paper(p) { for (let x = 3; x < 25; x += 2) { p.set(x, 30, '#d8c08a'); } } },
    faceNote: 'Cream ticket-stock faces with a perforated line across the bottom. The suits are stamped in foil, gold for black suits and red foil for red suits, and a shine sweeps across them. The ace is a ticket punch biting a star-shaped hole.',
    suit(p, f, k, red) { const a = red ? '#c8283a' : '#c8901a', hi = red ? '#ff8a90' : '#fff3c0', s = (f % 30) - 8; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (inB(k, x, y)) p.set(x + 1, y + 1, x + y === s || x + y === s + 1 ? hi : edgeB(k, x, y) ? mix(a, '#000000', .25) : a); },
    ace(p, f) { const ph = f % 36, close = ph >= 6 && ph < 10, holed = ph >= 8;
      for (let y = 8; y < 21; y++) for (let x = 0; x < 18; x++) { if ((x === 0 || x === 17) && Math.abs(y - 14) < 2) continue; if ((y === 8 || y === 20) && x % 2) continue; const g = (x * .6 + (y - 8) * .5) / 14; let c = g < .25 ? '#fff0b0' : g < .55 ? '#ffd75e' : g < .85 ? '#e8b438' : '#c8901a'; const sw = (f % 36) * .9 - 6; if (Math.abs(x + (y - 8) * .5 - sw) < 1) c = '#ffffff'; p.set(x, y, c); }
      text(p, 'ALL', 2, 12, '#b8141e'); p.rect(2, 18, 9, 1, '#c8901a');
      if (holed) { p.set(14, 14, '#fbf3dc'); p.set(13, 15, '#fbf3dc'); p.set(14, 15, '#fbf3dc'); p.set(15, 15, '#fbf3dc'); p.set(14, 16, '#fbf3dc'); if (ph < 14) for (let k = 0; k < 2; k++) p.set(14 + k, 18 + (ph - 8) * .6 + k, '#ffd75e'); }
      const y0 = close ? 11 : 8; p.rect(11, y0 - 6, 7, 2, '#d8d8e4'); p.rect(11, y0 - 6, 7, 1, '#ffffff'); p.rect(13, y0 - 4, 3, 3, '#a8a8b8'); p.rect(12, 3, 1, Math.max(1, y0 - 9), '#8a8a96');
      if (ph >= 8 && ph < 12) { p.set(10, 12, '#ffffff'); p.set(17, 12, '#ffffff'); }
    },
    felt: { line: '#ffd75e', rail: '#3a0a10', note: 'Deep red theatre velvet with soft folds and a gold rope border. Used ticket stubs lie scattered on it, and now and then one catches the light.',
      draw(p, w, h, f) { p.each((x, y) => mix('#3a0610', '#7a1220', (Math.sin(x * .45) * .5 + .5) * .8));
        for (let x = 1; x < w - 1; x++) { const c = (x + (f >> 2)) % 3 ? '#c8901a' : '#ffd75e'; p.set(x, 1, c); p.set(x, h - 2, c); }
        for (let i = 0; i < 5; i++) { const x = hash(i + 3) * (w - 8) + 2, y = hash(i + 33) * (h - 8) + 3; const lit = Math.floor(f / 10) % 5 === i; p.rect(x, y, 5, 3, lit ? '#fff3c0' : '#d8a830'); p.set(x + 4, y + 1, '#7a1220'); }
        } },
    chips: { note: 'Gold foil chips with a red stripe and a star punched through the middle, like the ticket.',
      P: { body: '#d8a830', dark: '#8a6a14', edge: '#a8141e', inlay: '#ffd75e', mark(p, x, ty, f) { p.set(x + 6, ty + 1, '#5a0a14'); p.rect(x + 5, ty + 2, 3, 1, '#5a0a14'); p.set(x + 5, ty + 3, '#5a0a14'); p.set(x + 7, ty + 3, '#5a0a14'); if ((f % 30) < 3) p.set(x + 2, ty + 1, '#ffffff'); } } },
    sounds: 'A ticket punch click on every deal, a turnstile clack when you sit down, and a little brass fanfare on blackjack.',
    greet: { Sal: 'A gold ticket? In my basement? Put that away before somebody sees.', 'Captain Belle': 'All Access. Then the captain\'s cabin is yours too.', Amira: 'Your ticket shines like the noon sand. Every door opens for it.', Ingrid: 'Gold ticket. The hotel heats your room first now.', 'The Countess': 'A golden ticket, darling. The good doors, the secret ones too.', 'Mr. Scratch': 'All Access. Even down here. I\'ll have the gates oiled.', 'Old Tito': 'Kid, you don\'t need a ticket here. Never did.', 'Madame Odette': 'Every door of the Grand is open to you. Even the roof.', Vinnie: 'Gold ticket? Buddy, I\'d frame that.', 'Mr. Valdez': 'You may skip the list. Permanently.', 'T1-T0': 'Access level: ALL. Opening every airlock. Kidding. Mostly.', 'Captain Odette': 'All Access aboard. The bridge, the galley, the stars.', 'Vinnie X': 'Gold ticket on Mars. Worth more than oxygen.', Zyx: 'All doors, all tables, all of time. Sit.' },
  };

  // ================================================================ 6B. URBAN LEGEND · Campfire Tale
  const BEAST3 = ['#................#', '##..............##', '.##............##.', '..##..........##..', '...###......###...', '....##########....', '...#..........#...', '..#...EE..EE...#..', '..#............#..', '...#...####...#...', '....#..#..#..#....', '.....##....##.....', '.......####.......'];
  const BEAST2 = ['..#...........#..', '..##.........##..', '...##.......##...', '....#########....', '...###########...', '..####E###E####..', '..#############..', '...###.#.#.###...', '....#########....', '.....#######.....', '......#####......'];
  const BEAST = ['...#.......#...', '...##.....##...', '....#######....', '...#########...', '..##E#####E##..', '..###########..', '...##.#.#.##...', '....#######....', '.....#####.....'];
  const CAMP = {
    id: 'camp', name: 'Urban Legend', look: 'Campfire Tale', rarity: 'secret', c: '#ff9a3a', bgc: '#0c0e0a', title: 'Storyteller', frames: 144,
    ach: 'Urban Legend', how: 'See the secret event of all 7 Circuit places.',
    story: 'The best stories get told around a fire, deep in the woods, when everyone has gone quiet. You have seven of them now. Tell one, and watch the sparks.',
    backNote: 'Twelve seconds in the woods at night: a crescent moon, three layers of pines, smoke curling up from a campfire of crossed logs on a bed of embers, and pairs of eyes blinking open between the trees. Then the sparks change course: they fly out of the fire one by one and draw a horned creature in the sky, outlined in gold with burning eyes that flash white and red. It holds, flickering, looking at you, and the frame catches fire. Then the wind takes it apart, spark by spark, and drifts it away over the trees.',
    border(f) { const beast = f >= 60 && f < 104; return (i, n, inner) => inner ? '#141810' : beast ? (Math.floor(i + f / 2) % 5 === 0 ? '#ffb020' : '#6a2a10') : (Math.floor(i + f * .3) % 13 === 0 ? '#ff9a3a' : '#4a3a24'); },
    drawBack(p, f) {
      const T = BEAST3, W = T[0].length, H = T.length, bx = 2, by = 1;
      const gather = f >= 44 && f < 104, form = f < 44 ? 0 : f < 62 ? (f - 44) / 18 : f < 96 ? 1 : 1 - (f - 96) / 14;
      const fireGlow = .55 + .1 * Math.sin(f * 1.1) + .05 * Math.sin(f * 2.7);
      // night sky, moon, three layers of pines, the clearing lit by the fire
      p.each((u, v) => { let c = mix('#060a1e', '#1e2034', v / 20); const g = 1 - Math.hypot(u + .5 - 11, (v + .5 - 31) * 1.2) / 15; if (g > 0) c = mix(c, '#7a3412', g * fireGlow); return c; });
      for (let i = 0; i < 16; i++) { const x = hash(i) * 22, y = hash(i + 4) * 13; p.set(x, y, (i + (f >> 3)) % 7 ? '#3a4060' : '#e0e8ff'); }
      p.blend(14, 1, '#c8d8ff', .12, 7, 7); p.rect(16, 3, 3, 3, '#e8eef8'); p.set(17, 2, '#e8eef8'); p.set(19, 4, '#e8eef8'); p.rect(17, 3, 2, 2, '#1a1c30'); p.set(19, 3, '#1a1c30');
      for (let u = 0; u < 22; u++) { const top = 15 + Math.round(Math.sin(u * .9) * 1.5 + (u % 3 === 0 ? -2 : 0)); for (let v = top; v < 28; v++) p.set(u, v, '#141c2c'); }
      [[3, 14, 3], [9, 17, 3], [14, 13, 3], [19, 16, 3]].forEach(([x, top, w]) => { for (let y = top; y < 29; y++) { const half = Math.min(w, ((y - top) % 4) * .5 + (y - top) * .22 + .5); p.rect(x - half, y, half * 2, 1, '#0c1610'); } });
      [[1, 7, 4], [20, 8, 4]].forEach(([x, top, w]) => { for (let y = top; y < 34; y++) { const half = Math.min(w, ((y - top) % 5) * .45 + (y - top) * .2 + .5); p.rect(x - half, y, half * 2, 1, '#040604'); } });
      // eyes between the trees
      [[3, 22, 0], [17, 20, 31], [12, 24, 57], [5, 18, 83]].forEach(([x, y, ph]) => { const t = (f + ph) % 44; if (t > 1 && t < 16 && t !== 9) { p.set(x, y, '#ffd75e'); p.set(x + 2, y, '#ffd75e'); } });
      // ground
      for (let u = 0; u < 22; u++) for (let v = 29; v < 34; v++) { const g = 1 - Math.hypot(u + .5 - 11, (v - 31) * 2) / 12; p.set(u, v, mix('#0a0c08', '#5a2a10', clamp(g, 0, 1) * fireGlow)); }
      // smoke curling up
      for (let i = 0; i < 4; i++) { const life = (f * .5 + i * 9) % 36; p.blend(11 + Math.sin(life * .25 + i) * 2.5 + life * .08, 22 - life * .6, '#8a8a96', .22 * (1 - life / 36), 2, 2); }
      // the creature drawn by sparks: they fly out of the fire to their places, hold, then the wind takes them
      if (form > 0 || gather) T.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; const s = hash(x * 13 + y * 7);
        let px2 = bx + x, py2 = by + y;
        if (f < 62) { const k = ease(clamp((f - 44 - s * 6) / 12, 0, 1)); if (k <= 0) return; const sx = 10 + s * 3, sy = 28; px2 = sx + (bx + x - sx) * k + Math.sin(k * 3 + s * 6) * (1 - k) * 3; py2 = sy + (by + y - sy) * k; }
        else if (f >= 96) { const k = (f - 96) / 14; if (s < k * .8) return; px2 += k * 10 * (0.5 + s); py2 -= k * 6 * s; }
        const edge = true;
        let c = ch === 'E' ? ((f >> 1) % 4 ? '#ffffff' : '#ff3a1a') : edge ? ((s + f * .05) % 1 < .5 ? '#ffd75e' : '#ffb020') : (hash(x + y * 9 + (f >> 1)) < .25 ? '#ff9a3a' : '#c8401a');
        if (f >= 62 && f < 96 && ch !== 'E' && hash(x * 5 + y + f) < .1) c = '#fff3c0';
        p.blend(px2, py2, c, ch === 'E' ? 1 : edge ? .95 : .7); }));
      if (f >= 62 && f < 96) p.blend(bx + 3, by + 6, '#ff6a1a', .1 + .05 * Math.sin(f * .5), W - 6, H - 6);
      // free sparks
      for (let i = 0; i < 12; i++) { const life = ((f * (.6 + hash(i) * .5) + hash(i + 2) * 30) % 30); const x = 11 + (hash(i + 7) - .5) * 4 + Math.sin(life * .4 + i) * 2, y = 27 - life; if (!gather || life < 8) p.set(x, y, life < 8 ? '#ffe9a0' : '#ff6a1a'); }
      // the fire: crossed logs with glowing ends, a bed of embers, tall flames
      p.line(5, 32, 16, 29, '#5a361e'); p.line(6, 29, 17, 32, '#4a2c18'); p.set(5, 32, '#ff6a1a'); p.set(17, 32, '#ff6a1a'); p.set(4, 32, '#8a2a10');
      for (let i = 0; i < 8; i++) p.set(7 + i, 31, (i + (f >> 1)) % 3 ? '#c8401a' : '#ffb020');
      p.blend(5, 21, '#ff9a3a', .16 * fireGlow * 1.6, 12, 10);
      flame(p, 7, 30, 8, f, 3, 7, ['#fffbe0', '#ffd75e', '#ff9a3a', '#e0401a', '#8a1a10']);
    },
    face: { card: '#efe6d4', edge: '#4a3a24', paper(p, f) { if ((f % 20) < 10) p.set(23, 35 - ((f >> 1) % 10), '#ff9a3a'); } },
    faceNote: 'Woodsmoke-cream faces. The suits are glowing embers: a hot orange rim that slowly breathes brighter and cooler, with a dark charcoal core. The ace is a little campfire with sparks rising and two eyes watching from the dark above it.',
    suit(p, f, k, red) { const br = .5 + .5 * Math.sin(f * .25 + (red ? 1 : 0)); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (inB(k, x, y)) p.set(x + 1, y + 1, edgeB(k, x, y) ? mix(red ? '#a8201a' : '#8a3a10', red ? '#ff6a3a' : '#ffb020', br) : (red ? '#5a1010' : '#2a1a14')); },
    ace(p, f) { p.each((x, y) => y < 12 ? mix('#141a14', '#2a3020', y / 12) : null); if ((f % 40) < 30) { p.set(6, 4, '#ffd75e'); p.set(10, 4, '#ffd75e'); } p.line(3, 20, 14, 17, '#4a2e1a'); p.line(4, 17, 15, 20, '#3a2214'); flame(p, 4, 17, 10, f, 9, 7, ['#fff3c0', '#ffd75e', '#ff9a3a', '#e0401a']); for (let i = 0; i < 4; i++) { const life = (f * .7 + i * 5) % 12; p.set(9 + Math.sin(life + i) * 2, 10 - life, '#ffb020'); } },
    felt: { line: '#ff9a3a', rail: '#1a120a', note: 'A dark forest floor of needles and moss with a ring of stones around the table. A warm glow from the middle pulses like a fire, and sparks drift across now and then.',
      draw(p, w, h, f) { const g2 = .5 + .2 * Math.sin(f * .9) + .1 * Math.sin(f * 2.3); p.each((x, y) => { const d = Math.hypot(x - w / 2, (y - h * .55) * 1.4) / w; let c = hash(x * 7 + y * 13) < .3 ? '#26301c' : hash(x * 3 + y * 29) < .1 ? '#3a3420' : '#1a2214'; return mix(c, '#8a4214', clamp(1 - d * 2, 0, 1) * g2); });
        for (let a = 0; a < 18; a++) { const an = a / 18 * TAU; const sx = w / 2 + Math.cos(an) * w * .42, sy = h * .55 + Math.sin(an) * h * .36; p.rect(sx, sy, 2, 2, '#5a5a52'); p.set(sx, sy, '#8a8a7e'); }
        for (let i = 0; i < 4; i++) { const life = (f * .5 + i * 9) % 30; p.set(w / 2 + Math.sin(life * .3 + i) * 6, h * .6 - life * .6, '#ffb020'); }
        } },
    chips: { note: 'Charcoal chips with an ember glowing in the middle that breathes hot and cool. The edge spots are little burning coals.',
      P: { body: '#2a2420', dark: '#100c0a', edge: '#ff6a1a', inlay: '#3a2a20', mark(p, x, ty, f) { const br = .5 + .5 * Math.sin(f * .3); p.rect(x + 5, ty + 1, 2, 3, mix('#8a2a10', '#ffd75e', br)); p.set(x + 4, ty + 2, mix('#5a1a08', '#ff6a1a', br)); p.set(x + 7, ty + 2, mix('#5a1a08', '#ff6a1a', br)); } } },
    sounds: 'A crackling fire under the whole table, an owl when you sit down, and a twig snapping somewhere behind you on blackjack.',
    greet: { Sal: 'Pull up a crate. Tell me the one about the guy in the grey coat.', 'Captain Belle': 'Sit by the lamp. Stories sound better on the water.', Amira: 'Around the fire, every story is true. You know seven.', Ingrid: 'Fire, finally. Now tell me what you saw.', 'The Countess': 'Darling, you smell of woodsmoke and secrets.', 'Mr. Scratch': 'A storyteller by the fire. Who do you think lit it?', 'Old Tito': 'Kid, you\'ve been places. Sit down and tell old Tito everything.', 'Madame Odette': 'A fireside storyteller. The lobby is all ears.', Vinnie: 'Ghost stories? At my table? ...Keep going.', 'Mr. Valdez': 'I have heard every story in this business. Not yours.', 'T1-T0': 'Campfire mode enabled. Please do not roast anything on me.', 'Captain Odette': 'Every port has a legend. You seem to collect them.', 'Vinnie X': 'Mars has legends too. Want to hear about the dust storm?', Zyx: 'Stories stretch near a black hole. Yours are already long.' },
  };

    return { SETS: [SEVEN, SATAN, STRANGE, LAST, TICKET, CAMP], back, face, painter, mix, hash };
  })();
  // ======================================================================== 2. tournament rewards
  const TOUR = (function () {
  const TAU = Math.PI * 2;
  function hash(n) { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  const HX = new Map(); function hx(c) { let v = HX.get(c); if (!v) { v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); HX.set(c, v); } return v; }
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function cv(w, h, s) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = w * s + 'px'; c.style.height = h * s + 'px'; return c; }
  function painter(ctx, w, h, ox, oy, s) {
    ox = ox || 0; oy = oy || 0; s = s || 1;
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < w && y < h) { ctx.fillStyle = c; ctx.fillRect(ox + x * s, oy + y * s, s, s); } };
    const each = (fn) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) set(x, y, c); } };
    const rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, c); };
    const bits = (rows, x0, y0, map) => rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = typeof map === 'function' ? map(ch, x, y) : map[ch]; if (c) set(x0 + x, y0 + y, c); }));
    const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
    const blend = (x, y, c, a, bw, bh) => { bw = bw || 1; bh = bh || 1; x = Math.round(x); y = Math.round(y); const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + bw), y1 = Math.min(h, y + bh); if (x1 <= x0 || y1 <= y0 || a <= 0) return; const o = ctx.globalAlpha; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(ox + x0 * s, oy + y0 * s, (x1 - x0) * s, (y1 - y0) * s); ctx.globalAlpha = o; };
    return { set, each, rect, bits, line, blend, w, h };
  }
  const FONT = {
    A: ['010','101','111','101','101'], C: ['111','100','100','100','111'], D: ['110','101','101','101','110'], E: ['111','100','110','100','111'], I: ['111','010','010','010','111'], K: ['101','101','110','101','101'], L: ['100','100','100','100','111'], M: ['101','111','111','101','101'], N: ['110','101','101','101','101'], O: ['111','101','101','101','111'], P: ['111','101','111','100','100'], Q: ['111','101','101','111','001'], S: ['111','100','111','001','111'], T: ['111','010','010','010','010'], V: ['101','101','101','101','010'], J: ['001','001','001','101','111'], '7': ['111','001','010','010','010'], '0': ['111','101','101','101','111'],
  };
  function text(p, s, x, y, c) { for (const ch of s) { const f = FONT[ch]; if (f) f.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '1') p.set(x + i, y + j, c); }); x += 4; } }
  // 9x9 suits, same as the game
  const BASE = {
    h: ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    d: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    s: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
    c: ['...XXX...', '..XXXXX..', '...XXX...', '.XX.X.XX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
  };
  const MINI = { h: ['.#.#.', '#####', '#####', '.###.', '..#..'], d: ['..#..', '.###.', '#####', '.###.', '..#..'], s: ['..#..', '.###.', '#####', '..#..', '.###.'], c: ['.###.', '.###.', '#####', '..#..', '.###.'] };
  const inB = (k, x, y) => y >= 0 && y < 9 && x >= 0 && x < 9 && BASE[k][y][x] === 'X';
  const edgeB = (k, x, y) => inB(k, x, y) && (!inB(k, x - 1, y) || !inB(k, x + 1, y) || !inB(k, x, y - 1) || !inB(k, x, y + 1));

  // card back: dark edge + 2px border + 22x34 scene (same as the game's backFrame)
  const IW = 22, IH = 34;
  const RING = (() => { const r = []; for (let x = 1; x < 27; x++) r.push([x, 1]); for (let y = 2; y < 39; y++) r.push([26, y]); for (let x = 25; x > 0; x--) r.push([x, 38]); for (let y = 37; y > 1; y--) r.push([1, y]); return r; })();
  const RING2 = (() => { const r = []; for (let x = 2; x < 26; x++) r.push([x, 2]); for (let y = 3; y < 38; y++) r.push([25, y]); for (let x = 24; x > 1; x--) r.push([x, 37]); for (let y = 36; y > 2; y--) r.push([2, y]); return r; })();
  function back(ctx, f, border, scene) {
    ctx.fillStyle = '#2a2a33'; ctx.fillRect(0, 0, 28, 40); ctx.clearRect(0, 0, 1, 1); ctx.clearRect(27, 0, 1, 1); ctx.clearRect(0, 39, 1, 1); ctx.clearRect(27, 39, 1, 1);
    if (typeof border === 'function') { RING.forEach(([x, y], i) => { ctx.fillStyle = border(i, RING.length, 0); ctx.fillRect(x, y, 1, 1); }); RING2.forEach(([x, y], i) => { ctx.fillStyle = border(i * RING.length / RING2.length, RING.length, 1); ctx.fillRect(x, y, 1, 1); }); }
    else { ctx.fillStyle = border; ctx.fillRect(1, 1, 26, 38); }
    scene(painter(ctx, IW, IH, 3, 3), f);
  }
  // faces (28x40 preview of a face card): corner rank + mini suit in normal colours, centre = the set's 9x9 suit at 2x, ace = the set's 18x22 art
  function face(ctx, f, S, rank, k) {
    const F = S.face, red = k === 'h' || k === 'd';
    ctx.clearRect(0, 0, 28, 40); ctx.fillStyle = F.edge; ctx.fillRect(1, 0, 26, 40); ctx.fillRect(0, 1, 28, 38); ctx.fillStyle = F.card; ctx.fillRect(1, 1, 26, 38);
    const p = painter(ctx, 28, 40);
    if (F.paper) F.paper(p, f);
    const ink = red ? '#d8323a' : '#20202a';
    text(p, rank, 3, 3, ink); p.bits(MINI[k], 2, 9, { '#': ink });
    if (rank === 'A') S.ace(painter(ctx, 18, 22, 5, 11), f, k);
    else S.suit(painter(ctx, 11, 11, 3, 9, 2), f, k, red);
  }

  // ================================================================ per-tournament rewards
  const RC = { rare: '#4f9cff', epic: '#c069f0', legendary: '#ffb020' };
  function chipS(p, x, y, n, P, f, k0) {
    for (let i = 0; i < n; i++) { const Q = P.per ? P.per(i + (k0 || 0)) : P; const cy = y - i * 3; p.rect(x, cy, 12, 3, Q.body); p.rect(x, cy + 2, 12, 1, Q.dark); (P.edges ? P.edges(i, f) : [Q.edge, Q.edge, Q.edge]).forEach((c, k) => p.rect(x + 1 + k * 4, cy, 2, 2, c)); }
    const Q = P.per ? P.per(n - 1 + (k0 || 0)) : P, ty = y - (n - 1) * 3 - 4;
    [[3, 6], [1, 10], [0, 12], [0, 12], [1, 10]].forEach(([o, w], j) => p.rect(x + o, ty + j, w, 1, j === 0 ? Q.hi || Q.body : j === 4 ? Q.dark : Q.body));
    p.rect(x + 4, ty + 1, 4, 3, Q.inlay); p.rect(x + 3, ty + 2, 6, 1, Q.inlay);
    if (P.mark) P.mark(p, x, ty, f, Q);
  }
  const fillB = (outer, inner, corner) => () => (i, n, isInner) => isInner ? inner : ([0, 26, 63, 89].some((c) => Math.abs(i - c) < 1) ? corner : outer);

  // 1 · Midnight Express · Night Train (Rare card back, still)
  const NIGHTTRAIN = { border: fillB('#8a6a2a', '#2a1a0c', '#ffd78a'), draw(p) {
    p.each((u, v) => v < 18 ? mix('#05081a', '#1c2040', v / 18) : '#0a0c10');
    for (let i = 0; i < 12; i++) p.set(hash(i) * 22, hash(i + 4) * 12, i % 4 ? '#5a6090' : '#ffffff');
    p.rect(17, 2, 3, 3, '#e8eef8'); p.set(18, 1, '#e8eef8'); p.rect(18, 2, 2, 2, '#1c2040');
    // headlight beam on the rails
    for (let v = 19; v < 34; v++) { const w = (v - 17) * .55; p.blend(11 - w, v, '#fff0b0', .16, Math.round(w * 2) + 1, 1); }
    for (let v = 18; v < 34; v++) { const t = (v - 18) / 16, a = 10 - t * 5, b = 12 + t * 5; p.set(a, v, '#8a8aa0'); p.set(b, v, '#8a8aa0'); if ([19, 21, 24, 28, 33].includes(v)) p.rect(a - 1, v, b - a + 3, 1, '#4a3020'); }
    // steam
    [[11, 4, 3], [9, 2, 2], [13, 1, 2], [7, 0, 2]].forEach(([x, y, r]) => p.blend(x - r, y - r / 2, '#c8c8d8', .35, r * 2 + 1, r + 1));
    // locomotive front
    p.rect(10, 5, 3, 3, '#1a1a22'); p.rect(9, 5, 5, 1, '#3a3a48');
    for (let y = 7; y < 19; y++) for (let x = 5; x < 18; x++) { const d = Math.hypot(x - 11, y - 13); if (d < 6) p.set(x, y, d > 5 ? '#3a3a48' : d < 4.2 ? '#22222c' : '#181820'); }
    p.rect(5, 18, 13, 2, '#8a1a1a'); p.rect(5, 18, 13, 1, '#c8302a');
    for (let i = 0; i < 5; i++) p.line(7 + i * 2, 20, 9 + i, 23, '#6a1414'); p.rect(6, 23, 11, 1, '#4a0a0a');
    for (let y = 11; y < 16; y++) for (let x = 9; x < 14; x++) { const d = Math.hypot(x - 11, y - 13); if (d < 2.4) p.set(x, y, d < 1.2 ? '#ffffff' : '#fff0b0'); }
    p.blend(6, 9, '#fff0b0', .18, 11, 9);
    p.rect(6, 17, 1, 1, '#ffd78a'); p.rect(16, 17, 1, 1, '#ffd78a');
  } };

  // 2 · Sunken Galleon · Doubloons (Rare chips)
  const DOUBLOONS = { body: '#d8a830', dark: '#8a6010', edge: '#f0d070', hi: '#f0c850', inlay: '#e8b838',
    edges: (i) => ['#f0d070', i % 2 ? '#4a8a6a' : '#f0d070', '#f0d070'],
    mark(p, x, ty) { p.set(x + 6, ty + 1, '#8a6010'); p.rect(x + 5, ty + 2, 3, 1, '#8a6010'); p.set(x + 6, ty + 3, '#8a6010'); p.set(x + 2, ty + 3, '#4a8a6a'); p.set(x + 9, ty + 1, '#4a8a6a'); } };

  // 3 · Desert Mirage · Dune Sea (Epic felt)
  const DUNESEA = { rail: '#6a4020', draw(p, w, h) {
    p.each((u, v) => { const r = (v + Math.sin(u * .25) * 2 + Math.sin(u * .07) * 3) % 5; return r < 1 ? '#a8722e' : r < 2 ? '#dcaa62' : '#c8944a'; });
    const cx = Math.round(w / 2), cy = Math.round(h * .45), R = Math.max(4, Math.round(h * .22));
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d < R) p.blend(cx + x, cy + y, '#ffe8a0', .25 * (1 - d / R)); }
    const H = Math.max(3, Math.round(h * .18)); for (let j = 0; j < H; j++) { p.set(cx - j, cy + R * .2 + j, '#8a5a24'); p.set(cx + j, cy + R * .2 + j, '#8a5a24'); }
    const i1 = Math.max(2, Math.round(h * .06)); for (let x = i1; x < w - i1; x++) { p.set(x, i1, '#8a5a24'); p.set(x, h - 1 - i1, '#8a5a24'); } for (let y = i1; y < h - i1; y++) { p.set(i1, y, '#8a5a24'); p.set(w - 1 - i1, y, '#8a5a24'); }
  } };

  // 4 · Frostpeak · Northern Lights (Epic back, still) + Frostbite (Epic chips)
  const NORTHERN = { border: fillB('#3a6a8a', '#0a1a2a', '#c8f0ff'), draw(p) {
    p.each((u, v) => mix('#040a1c', '#1a2a4a', v / 22));
    for (let i = 0; i < 14; i++) p.set(hash(i) * 22, hash(i + 4) * 18, i % 5 ? '#5a6a90' : '#ffffff');
    for (let u = 0; u < 22; u++) { const base = 13 + Math.sin(u * .5) * 2.5, top = base - 7 - Math.sin(u * 1.3) * 2; for (let v = Math.max(0, Math.round(top)); v < base; v++) { const t = (v - top) / (base - top); const c = t > .75 ? '#3af0a0' : t > .4 ? '#2ac890' : '#7a5ac8'; p.blend(u, v, c, (u % 3 === 1 ? .75 : .45) * (t > .2 ? 1 : t * 5)); } }
    p.rect(0, 26, 22, 8, '#d8e4f0'); for (let u = 0; u < 22; u++) p.set(u, 26 + (u % 5 === 0 ? 1 : 0), '#ffffff');
    [[2, 17, 4], [7, 20, 3], [17, 16, 4], [20, 21, 2]].forEach(([x, top, w]) => { for (let y = top; y < 27; y++) { const half = Math.min(w, ((y - top) % 3) * .6 + (y - top) * .28 + .5); p.rect(x - half, y, half * 2, 1, '#081410'); if ((y - top) % 3 === 0) p.set(x - half, y, '#e8f0f8'); } });
    p.rect(11, 23, 5, 3, '#3a2014'); p.line(10, 23, 13, 20, '#5a3020'); p.line(13, 20, 16, 23, '#5a3020'); p.rect(12, 24, 1, 1, '#ffd060'); p.rect(14, 24, 1, 1, '#ffd060'); p.blend(11, 26, '#ffd060', .2, 5, 2);
  } };
  const FROSTBITE = { body: '#a8d8f0', dark: '#4a8ab0', edge: '#ffffff', hi: '#d8f0ff', inlay: '#e8f8ff',
    mark(p, x, ty) { p.set(x + 6, ty + 1, '#4a8ab0'); p.set(x + 6, ty + 3, '#4a8ab0'); p.set(x + 4, ty + 2, '#4a8ab0'); p.set(x + 8, ty + 2, '#4a8ab0'); p.set(x + 6, ty + 2, '#ffffff'); p.set(x + 5, ty + 1, '#8ac0e0'); p.set(x + 7, ty + 3, '#8ac0e0'); } };

  // 5 · Midnight Carnival · Big Top (Epic back, still) + Center Ring (Epic felt) + Ringleader
  const BIGTOP = { border: fillB('#8a1420', '#1a0814', '#ffd75e'), draw(p) {
    p.each((u, v) => mix('#100820', '#2a1440', v / 26));
    for (let i = 0; i < 10; i++) p.set(hash(i + 2) * 22, hash(i + 8) * 10, '#8a80b0');
    p.rect(2, 1, 2, 2, '#f0e8d8');
    // roof
    for (let y = 6; y < 14; y++) { const half = (y - 6) * 1.25 + .5; for (let x = Math.round(11 - half); x <= Math.round(11 + half); x++) p.set(x, y, Math.floor((x - 11) / 2 + 20) % 2 ? '#c8141e' : '#f0e8d8'); }
    // walls
    for (let y = 14; y < 29; y++) for (let x = 2; x < 21; x++) p.set(x, y, Math.floor(x / 2) % 2 ? '#a8101a' : '#e8dcc8');
    p.rect(2, 14, 19, 1, '#ffd75e');
    for (let x = 2; x < 21; x += 2) p.set(x, 15, x % 4 ? '#ffd75e' : '#fff3c0');
    for (let y = 6; y < 14; y++) { const half = (y - 6) * 1.25 + .5; if (y % 2 === 0) { p.set(Math.round(11 - half), y, '#ffd75e'); p.set(Math.round(11 + half), y, '#ffd75e'); } }
    // flag
    p.rect(11, 2, 1, 4, '#5a5a66'); p.rect(12, 2, 3, 2, '#ffd75e'); p.set(15, 3, '#ffd75e');
    // entrance
    p.rect(9, 21, 5, 8, '#ffcf70'); p.rect(10, 22, 3, 7, '#ffe8a8'); p.line(8, 21, 10, 28, '#8a0a14'); p.line(14, 21, 12, 28, '#8a0a14');
    p.blend(6, 28, '#ffd070', .3, 11, 3);
    p.rect(0, 29, 22, 5, '#0c140a'); for (let x = 0; x < 22; x += 3) p.set(x + 1, 29, '#1a2a14');
  } };
  const CENTERRING = { rail: '#5a3014', draw(p, w, h) {
    p.each((u, v) => ((u + v) % 4 === 0) ? '#4a0812' : '#5a0a16');
    const cx = w / 2, cy = h / 2, rx = w * .36, ry = h * .34;
    for (let a = 0; a < 200; a++) { const t = a / 200 * TAU; const x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry; p.set(x, y, '#c8a060'); p.set(x, y + 1, '#a8804a'); if (a % 12 === 0) p.set(cx + Math.cos(t) * (rx + 2), cy + Math.sin(t) * (ry + 2), '#fff3c0'); }
    p.bits(['..#..', '.###.', '#####', '.###.', '.#.#.'], Math.round(cx - 2.5), Math.round(cy - 2.5), { '#': '#ffd75e' });
  } };

  // 6 · The Lighthouse · Message in a Bottle (Legendary back, animated) + Sea Glass (Legendary chips) + Lightkeeper
  const BOTTLE = { frames: 96,
    border: (f) => { const hit = f >= 40 && f < 52; return (i, n, inner) => inner ? '#06101c' : hit ? (Math.floor(i - f) % 4 === 0 ? '#ffffff' : '#fff0b0') : (Math.floor(i + f * .4) % 12 === 0 ? '#8ad8f0' : '#2a4a6a'); },
    draw(p, f) {
      const hit = f >= 40 && f < 52;
      p.each((u, v) => v < 14 ? mix('#04081a', '#14244a', v / 14) : mix('#0a1a34', '#040a18', (v - 14) / 20));
      for (let i = 0; i < 10; i++) p.set(hash(i) * 22, hash(i + 3) * 11, (i + (f >> 3)) % 6 ? '#4a5a88' : '#ffffff');
      p.rect(16, 3, 3, 3, '#f0f4ff'); p.set(17, 2, '#f0f4ff'); p.set(15, 4, '#f0f4ff'); p.set(19, 4, '#f0f4ff');
      // moon path on the water
      for (let v = 15; v < 34; v++) if ((v + (f >> 1)) % 3) p.blend(16 + Math.sin(v * 1.7 + f * .3) * 1.2, v, '#c8d8f0', .35, 2, 1);
      // far lighthouse with its beam
      p.rect(2, 9, 2, 5, '#e8e4dc'); p.set(2, 10, '#c8141e'); p.set(3, 12, '#c8141e'); p.rect(2, 8, 2, 1, '#fff6c8'); p.rect(1, 14, 4, 1, '#14141c');
      const ang = (f % 96) / 96 * TAU, reach = Math.cos(ang); if (reach > 0) { const len = reach * 20; for (let i = 1; i < len; i++) p.blend(3 + i, 8 - i * .05 + Math.sin(ang) * i * .3, '#fff0b0', .4 * (1 - i / 22), 1, 1 + Math.round(i * .15)); }
      // waves
      for (let v = 15; v < 34; v += 3) for (let u = 0; u < 22; u++) if (Math.sin(u * .6 + f * .2 + v) > .6) p.set(u, v, '#2a4a7a');
      // gull
      const gx = (f * .4) % 30 - 4; if (gx > 0 && gx < 22) { const up = (f >> 2) % 2; p.set(gx, 6, '#c8c8d8'); p.set(gx - 1, 6 - up, '#c8c8d8'); p.set(gx + 1, 6 - up, '#c8c8d8'); }
      // the bottle, bobbing, tilting
      const by = 21 + Math.round(Math.sin(f * .13) * 1.2), tilt = Math.sin(f * .13 + 1) > 0 ? 1 : 0, bx = 6;
      for (let i = 0; i < 11; i++) { const x = bx + i, y = by - Math.round(i * tilt * .2); const neck = i > 7; for (let j = neck ? 1 : 0; j < (neck ? 3 : 4); j++) p.set(x, y + j, j === 0 || (neck && j === 1) ? '#6ac890' : '#2a7a4a'); }
      p.rect(bx + 11, by + 1 - Math.round(11 * tilt * .2), 1, 2, '#8a5a2a');
      p.rect(bx + 2, by + 1, 5, 2, hit ? '#fffbe0' : '#e8dcb0'); p.set(bx + 4, by + 1, '#c8141e');
      if (hit) { p.blend(bx - 2, by - 2, '#fff0b0', .35, 16, 8); p.set(bx + 1, by, '#ffffff'); }
      p.blend(bx, by + 3, '#0a1a34', .6, 11, 1);
    } };
  const SEAGLASS = { per: (i) => [{ body: '#7ac8a0', dark: '#3a8a6a', edge: '#c8f0e0', inlay: '#a8e0c8', hi: '#a8e8c8' }, { body: '#7aa8d8', dark: '#3a6aa8', edge: '#c8e0f8', inlay: '#a8c8f0', hi: '#a8c8f0' }, { body: '#d8b070', dark: '#a87a3a', edge: '#f8e0b0', inlay: '#f0d0a0', hi: '#f0d0a0' }][i % 3],
    mark(p, x, ty, f, Q) { [[5, 1], [7, 2], [4, 3], [8, 3]].forEach(([dx, dy]) => p.set(x + dx, ty + dy, '#ffffff')); const g = (f + x) % 36; if (g < 5) p.set(x + 2 + g * 2, ty + 1, '#ffffff'); } };

  // 7 · The Inferno · Lost Souls (Legendary full set, animated)
  const SOULS = { frames: 120,
    border: (f) => (i, n, inner) => inner ? '#1a0604' : (Math.floor(i - f * .9) % 6 === 0 ? '#ffd75e' : Math.floor(i - f * .9) % 6 === 1 ? '#ff6a1a' : '#5a1008'),
    draw(p, f) {
      // cavern wall, cracked open in the middle
      const gap = (v) => v < 20 ? 3 + Math.round(Math.sin(v * 1.3) * 1.5) + (v < 6 ? v * .3 : (20 - v) * .15) : 0;
      p.each((u, v) => { const g = gap(v); if (Math.abs(u - 11) < g) return mix('#1a1040', '#4a2a7a', .5 + .3 * Math.sin(v * .4 + f * .1)); const n = hash(u * 13 + v * 7); return n < .2 ? '#1a0806' : n > .9 ? '#3a120a' : '#2a0c08'; });
      // lost souls pressing through the crack
      for (let k = 0; k < 4; k++) { const t = (f * .5 + k * 30) % 60, y = 3 + k * 4, x = 11 + Math.sin(f * .07 + k * 2) * 1.5, a = Math.sin(t / 60 * Math.PI) * .8; if (a <= .05) continue; p.blend(x - 1, y, '#d8d0ff', a, 3, 3); p.blend(x - 1, y + 1, '#2a1a4a', a, 1, 1); p.blend(x + 1, y + 1, '#2a1a4a', a, 1, 1); p.blend(x, y + 2, '#2a1a4a', a * .8, 1, 1); if (k % 2) { p.blend(x + 2 + Math.round(Math.sin(f * .2 + k)), y + 3, '#c8c0f0', a, 1, 3); } }
      // shore fires
      for (let x = 0; x < 22; x++) { const hgt = 1 + Math.round((Math.sin(x * 1.7 + f * .6) + 1) * 1.3); for (let j = 0; j < hgt; j++) p.set(x, 21 - j, j === hgt - 1 ? '#ffd75e' : j ? '#ff9a3a' : '#e0401a'); }
      // lava lake
      for (let v = 22; v < 34; v++) for (let u = 0; u < 22; u++) { const s = Math.sin(u * .5 + v * .8 + f * .15) + Math.sin(u * .23 - f * .1); p.set(u, v, s > 1.2 ? '#ffd75e' : s > .4 ? '#ff8a2a' : s > -.6 ? '#e0401a' : '#8a1a0a'); }
      for (let i = 0; i < 4; i++) { const t = (f + i * 31) % 40; if (t < 6) { const x = 3 + hash(i) * 16, y = 25 + hash(i + 2) * 7; p.set(x, y - (t > 2 ? 1 : 0), t < 4 ? '#fff3c0' : '#ff9a3a'); if (t > 2) { p.set(x - 1, y, '#ff9a3a'); p.set(x + 1, y, '#ff9a3a'); } } }
      // the card that will not burn, drifting across
      const cx = -6 + ((f * .25) % 34), cy = 25 + Math.round(Math.sin(f * .15));
      if (cx > -6) { p.rect(cx, cy, 5, 7, '#ffffff'); p.rect(cx, cy, 5, 1, '#f0f0f0'); p.set(cx + 2, cy + 2, '#20202a'); p.rect(cx + 1, cy + 3, 3, 1, '#20202a'); p.set(cx + 2, cy + 4, '#20202a'); p.blend(cx - 1, cy - 1, '#fff3c0', .2, 7, 9); }
      // embers
      for (let i = 0; i < 8; i++) { const life = (f * (.5 + hash(i) * .4) + hash(i + 3) * 24) % 24; p.set(hash(i + 6) * 22 + Math.sin(life * .3 + i), 22 - life, life < 8 ? '#ffd75e' : '#8a2a10'); }
    },
    face: { card: '#f0e0c8', edge: '#3a1a0c', paper(p, f) { for (let y = 1; y < 39; y++) for (let x = 1; x < 27; x++) { const e = Math.min(x - 1, 26 - x, y - 1, 38 - y); if (e === 0) p.set(x, y, hash(x * 7 + y * 3 + (f >> 2)) < .15 ? '#ff6a1a' : '#5a2a10'); else if (e === 1 && hash(x + y * 31) < .5) p.set(x, y, '#c8a078'); } } },
    suit(p, f, k, red) {
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { if (!inB(k, x, y)) continue; const crack = Math.abs(Math.sin(x * 1.3 + y * .9)) < .25 || (x + y * 2) % 7 === 0; const pulse = .5 + .5 * Math.sin(f * .25 + x + y);
        let c = red ? (edgeB(k, x, y) ? '#5a0a0a' : crack ? '#ffd75e' : mix('#e0401a', '#ff8a2a', pulse)) : (edgeB(k, x, y) ? '#08080c' : crack ? mix('#e0401a', '#ffd75e', pulse) : '#1a1418');
        p.set(x + 1, y + 1, c); } },
    ace(p, f) {
      for (let a = 0; a < 24; a++) { const t = a / 24 * TAU, r = 8 + Math.sin(f * .5 + a * 1.7) * .8; const x = 9 + Math.cos(t) * r, y = 11 + Math.sin(t) * r * 1.05; p.set(x, y, a % 3 ? '#ff8a2a' : '#ffd75e'); if (Math.sin(t) < 0) p.set(x, y - 1, '#e0401a'); }
      const S = ['..#####..', '.#######.', '#########', '##.###.##', '#..###..#', '#########', '##.....##', '.#..#..#.', '..#...#..', '...###...'];
      const w = Math.round(Math.sin(f * .2)); p.bits(S, 5, 6 + w, (c, x, y) => c === '#' ? (x < 3 ? '#f0f0ff' : '#c8c0e8') : (S[y][x] === '.' && y >= 3 && y <= 8 && x > 0 && x < 8 ? '#14081e' : null));
      if ((f % 24) < 12) { p.set(7, 10 + w, '#ff3a1a'); p.set(11, 10 + w, '#ff3a1a'); }
      for (let i = 0; i < 3; i++) p.blend(6 + i * 3, 16 + w + ((f >> 2) + i) % 3, '#c8c0e8', .5, 1, 2);
    },
    felt: { rail: '#2a0a06', draw(p, w, h, f) {
      p.each((u, v) => { const n = Math.sin(u * .35 + Math.sin(v * .3) * 2) + Math.sin(v * .45 - u * .12); const pulse = .5 + .5 * Math.sin(f * .15 + u * .1); return Math.abs(n) < .12 ? mix('#c8401a', '#ffb040', pulse) : Math.abs(n) < .25 ? '#5a1008' : ((u * 3 + v) % 7 === 0 ? '#241010' : '#1a0a08'); });
      for (let i = 0; i < Math.round(w / 6); i++) { const life = (f * .4 + hash(i) * 20) % 20; p.set(hash(i + 4) * w, h - life * h / 20, '#8a8a8a'); }
    } },
    chips(p, x, y, n, f) { chipS(p, x, y, n, { body: '#2a1a18', dark: '#120808', edge: '#ff6a1a', hi: '#3a2420', inlay: '#c8c0e8', edges: (i, ff) => [(i + (ff >> 2)) % 2 ? '#ffb040' : '#ff6a1a', '#ff6a1a', (i + (ff >> 2)) % 2 ? '#ff6a1a' : '#ffb040'], mark(q, xx, ty, ff) { q.set(xx + 5, ty + 2, (ff % 24) < 12 ? '#ff3a1a' : '#2a1a3a'); q.set(xx + 7, ty + 2, (ff % 24) < 12 ? '#ff3a1a' : '#2a1a3a'); q.set(xx + 6, ty + 3, '#2a1a3a'); } }, f); },
  };

    return { NIGHTTRAIN, DOUBLOONS, DUNESEA, NORTHERN, FROSTBITE, BIGTOP, CENTERRING, BOTTLE, SEAGLASS, SOULS, chipS, back };
  })();
  // ======================================================================== 3. the secret players' card backs
  const BOTS = (function () {
  const TAU = Math.PI * 2;
  function hash(n) { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  const HX = new Map(); function hx(c) { let v = HX.get(c); if (!v) { v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); HX.set(c, v); } return v; }
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function cv(w, h, s) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = w * s + 'px'; c.style.height = h * s + 'px'; return c; }
  function painter(ctx, w, h, ox, oy, s) {
    ox = ox || 0; oy = oy || 0; s = s || 1;
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < w && y < h) { ctx.fillStyle = c; ctx.fillRect(ox + x * s, oy + y * s, s, s); } };
    const each = (fn) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) set(x, y, c); } };
    const rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, c); };
    const bits = (rows, x0, y0, map) => rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = typeof map === 'function' ? map(ch, x, y) : map[ch]; if (c) set(x0 + x, y0 + y, c); }));
    const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
    const blend = (x, y, c, a, bw, bh) => { bw = bw || 1; bh = bh || 1; x = Math.round(x); y = Math.round(y); const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + bw), y1 = Math.min(h, y + bh); if (x1 <= x0 || y1 <= y0 || a <= 0) return; const o = ctx.globalAlpha; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(ox + x0 * s, oy + y0 * s, (x1 - x0) * s, (y1 - y0) * s); ctx.globalAlpha = o; };
    return { set, each, rect, bits, line, blend, w, h };
  }
  const FONT = {
    A: ['010','101','111','101','101'], C: ['111','100','100','100','111'], D: ['110','101','101','101','110'], E: ['111','100','110','100','111'], I: ['111','010','010','010','111'], K: ['101','101','110','101','101'], L: ['100','100','100','100','111'], M: ['101','111','111','101','101'], N: ['110','101','101','101','101'], O: ['111','101','101','101','111'], P: ['111','101','111','100','100'], Q: ['111','101','101','111','001'], S: ['111','100','111','001','111'], T: ['111','010','010','010','010'], V: ['101','101','101','101','010'], J: ['001','001','001','101','111'], '7': ['111','001','010','010','010'], '0': ['111','101','101','101','111'],
  };
  function text(p, s, x, y, c) { for (const ch of s) { const f = FONT[ch]; if (f) f.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '1') p.set(x + i, y + j, c); }); x += 4; } }
  // 9x9 suits, same as the game
  const BASE = {
    h: ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    d: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    s: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
    c: ['...XXX...', '..XXXXX..', '...XXX...', '.XX.X.XX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
  };
  const MINI = { h: ['.#.#.', '#####', '#####', '.###.', '..#..'], d: ['..#..', '.###.', '#####', '.###.', '..#..'], s: ['..#..', '.###.', '#####', '..#..', '.###.'], c: ['.###.', '.###.', '#####', '..#..', '.###.'] };
  const inB = (k, x, y) => y >= 0 && y < 9 && x >= 0 && x < 9 && BASE[k][y][x] === 'X';
  const edgeB = (k, x, y) => inB(k, x, y) && (!inB(k, x - 1, y) || !inB(k, x + 1, y) || !inB(k, x, y - 1) || !inB(k, x, y + 1));

  // card back: dark edge + 2px border + 22x34 scene (same as the game's backFrame)
  const IW = 22, IH = 34;
  const RING = (() => { const r = []; for (let x = 1; x < 27; x++) r.push([x, 1]); for (let y = 2; y < 39; y++) r.push([26, y]); for (let x = 25; x > 0; x--) r.push([x, 38]); for (let y = 37; y > 1; y--) r.push([1, y]); return r; })();
  const RING2 = (() => { const r = []; for (let x = 2; x < 26; x++) r.push([x, 2]); for (let y = 3; y < 38; y++) r.push([25, y]); for (let x = 24; x > 1; x--) r.push([x, 37]); for (let y = 36; y > 2; y--) r.push([2, y]); return r; })();
  function back(ctx, f, border, scene) {
    ctx.fillStyle = '#2a2a33'; ctx.fillRect(0, 0, 28, 40); ctx.clearRect(0, 0, 1, 1); ctx.clearRect(27, 0, 1, 1); ctx.clearRect(0, 39, 1, 1); ctx.clearRect(27, 39, 1, 1);
    if (typeof border === 'function') { RING.forEach(([x, y], i) => { ctx.fillStyle = border(i, RING.length, 0); ctx.fillRect(x, y, 1, 1); }); RING2.forEach(([x, y], i) => { ctx.fillStyle = border(i * RING.length / RING2.length, RING.length, 1); ctx.fillRect(x, y, 1, 1); }); }
    else { ctx.fillStyle = border; ctx.fillRect(1, 1, 26, 38); }
    scene(painter(ctx, IW, IH, 3, 3), f);
  }
  // faces (28x40 preview of a face card): corner rank + mini suit in normal colours, centre = the set's 9x9 suit at 2x, ace = the set's 18x22 art
  function face(ctx, f, S, rank, k) {
    const F = S.face, red = k === 'h' || k === 'd';
    ctx.clearRect(0, 0, 28, 40); ctx.fillStyle = F.edge; ctx.fillRect(1, 0, 26, 40); ctx.fillRect(0, 1, 28, 38); ctx.fillStyle = F.card; ctx.fillRect(1, 1, 26, 38);
    const p = painter(ctx, 28, 40);
    if (F.paper) F.paper(p, f);
    const ink = red ? '#d8323a' : '#20202a';
    text(p, rank, 3, 3, ink); p.bits(MINI[k], 2, 9, { '#': ink });
    if (rank === 'A') S.ace(painter(ctx, 18, 22, 5, 11), f, k);
    else S.suit(painter(ctx, 11, 11, 3, 9, 2), f, k, red);
  }

  // ================================================================ secret bot card backs (one per Circuit place, back only)
  Object.assign(FONT, { '1': ['010','110','010','010','111'], '4': ['101','101','111','001','001'], '8': ['111','101','111','101','111'], U: ['101','101','101','101','111'], J: ['001','001','001','101','111'] });
  const chase = (a, b, hi, sp, gap) => (f) => (i, n, inner) => inner ? b : (Math.floor(i + f * sp) % gap === 0 ? hi : a);

  // 1 ------------------------------------------------ EMPTY CHAIR · Mr. Nobody · Midnight Express
  const B1 = { name: 'Empty Chair', bot: 'Mr. Nobody', place: 'Midnight Express', c: '#c8c8d8', frames: 96,
    note: 'A dining car at night. Lights stream past the window, the train rocks, a cup rattles on its saucer and smoke curls from a cigarette in the ashtray. The chair across the table is empty, a grey coat over its back and a hat on the cloth. Then the train enters a tunnel, the window goes black, and in the glass you can see the man sitting in that chair, with no face. Out of the tunnel, the chair is empty again.',
    border: (f) => { const tun = f >= 40 && f < 66; return (i, n, inner) => inner ? '#1a1418' : tun ? (Math.floor(i + f) % 9 === 0 ? '#e8e8f8' : '#3a3a48') : (Math.floor(i - f * .8) % 7 === 0 ? '#ffd78a' : '#6a5a48'); },
    draw(p, f) {
      const tun = f >= 40 && f < 66, edge = f === 40 || f === 41 || f === 64 || f === 65, rock = (f >> 2) % 2;
      // panelling
      p.each((u, v) => v > 17 ? ((u % 6 === 0) ? '#2a160c' : '#3a2014') : (u % 7 === 0 ? '#3a2416' : '#4a2c1a'));
      // window
      p.rect(2, 1, 18, 14, '#c8a040'); p.rect(3, 2, 16, 12, tun ? '#020204' : '#0a1024');
      if (!tun) { for (let i = 0; i < 7; i++) { const x = 18 - ((f * 1.6 + hash(i) * 60) % 26), y = 3 + hash(i + 3) * 9; if (x >= 3 && x < 19) { p.set(x, y, '#ffd78a'); if (x + 1 < 19) p.set(x + 1, y, '#8a6a3a'); } }
        const px = 18 - ((f * 2.4) % 34); if (px >= 3 && px < 19) p.rect(px, 2, 1, 12, '#1a1a2a');
        p.rect(3, 12, 16, 2, '#0e1630'); }
      else { // the reflection
        const a = edge ? .2 : .6; p.blend(7, 4, '#6a6a80', a, 7, 1); p.blend(8, 2, '#6a6a80', a, 5, 2); p.blend(9, 5, '#d8d8e8', a, 3, 4); p.blend(6, 9, '#7a7a90', a, 9, 1); p.blend(5, 10, '#7a7a90', a, 11, 4); p.blend(10, 9, '#d8d8e8', a * .6, 1, 4); }
      p.rect(3, 2, 16, 1, '#1a1a2a'); p.blend(4, 3, '#ffffff', .08, 2, 10);
      // curtains
      p.rect(1, 1, 2, 16, '#6a1420'); p.rect(19, 1, 2, 16, '#6a1420'); p.set(1, 16, '#4a0a14'); p.set(20, 16, '#4a0a14'); p.rect(2, 1, 1, 16, '#8a2030'); p.rect(19, 1, 1, 16, '#8a2030');
      // the empty chair (behind the table), coat on its back
      p.rect(6, 12, 10, 9, '#3a5a46'); p.rect(6, 12, 10, 1, '#c8a040'); p.rect(7, 13, 8, 7, '#2a4a3a'); for (let y = 14; y < 20; y += 2) p.set(11, y, '#c8a040');
      p.rect(13, 13, 3, 7, '#7a7a86'); p.rect(13, 13, 1, 7, '#9a9aa8'); p.set(15, 19, '#5a5a66');
      // table
      p.rect(2, 21, 18, 2, '#f0ece0'); p.rect(2, 23, 18, 4, '#d8d0c0'); p.rect(2, 21, 18, 1, '#ffffff'); for (let x = 2; x < 20; x += 3) p.set(x, 26, '#b8b0a0');
      // hat
      p.rect(4, 19, 5, 1, '#1a1a22'); p.rect(5, 17, 3, 2, '#1a1a22'); p.rect(5, 18, 3, 1, '#4a1420');
      // cup that rattles
      const cx = 11 + (rock && f % 3 === 0 ? 1 : 0); p.rect(cx, 19, 3, 2, '#ffffff'); p.set(cx + 3, 19, '#ffffff'); p.rect(cx - 1, 21, 5, 1, '#d8d8e0'); p.set(cx + 1, 19, '#5a3018');
      // ashtray + smoke
      p.rect(16, 20, 3, 1, '#8a8a98'); p.set(18, 19, '#d8d8d0'); p.set(19, 19, f % 6 < 3 ? '#ff6a1a' : '#c8401a');
      for (let i = 0; i < 5; i++) { const life = (f * .5 + i * 7) % 30; p.blend(19 + Math.sin(life * .35 + i) * 1.5, 18 - life * .5, '#c8c8d0', .35 * (1 - life / 30), 1, 1); }
      // floor
      p.rect(0, 27, 22, 7, '#2a0e14'); for (let x = 0; x < 22; x += 2) p.set(x + ((x >> 1) % 2), 30, '#4a1a20'); p.rect(0, 27, 22, 1, '#c8a040');
      if (tun) p.blend(0, 15, '#000000', .45, 22, 19);
    } };

  // 2 ------------------------------------------------ JOSIAH'S MARKER · The Drowned Gambler · Sunken Galleon
  const B2 = { name: "Josiah's Marker", bot: 'The Drowned Gambler', place: 'Sunken Galleon', c: '#5ac8a0', frames: 120,
    note: 'Green water, light rays rippling down. An old paper IOU, signed J.M. 1874, sinks slowly through the sea, swinging left and right, a string of bubbles behind it. A school of fish swerves round it. It settles on the sand among the weed, next to a couple of drowned cards, glows green for a moment like someone just read it, and fades away to start sinking again.',
    border: chase('#1a5a4a', '#08201c', '#8af0c8', .35, 8),
    draw(p, f) {
      p.each((u, v) => { let c = mix('#14504a', '#04161a', v / 34); const ray = Math.sin(u * .55 - v * .35 + f * .08); if (ray > .82 && v < 26) c = mix(c, '#5ac8a0', .22); return c; });
      // fish school
      for (let i = 0; i < 6; i++) { const x = 26 - ((f * .5 + i * 3) % 40), y = 7 + (i % 3) + Math.sin(f * .2 + i) * .6; p.set(x, y, '#a8e0d0'); p.set(x + 1, y, '#5a9a8a'); }
      // seabed, weed, drowned cards
      for (let u = 0; u < 22; u++) { const top = 29 + Math.round(Math.sin(u * .7) * .8); for (let v = top; v < 34; v++) p.set(u, v, (u + v) % 5 ? '#3a3424' : '#4a4230'); }
      p.rect(3, 28, 3, 2, '#c8c0a8'); p.set(4, 28, '#8a2a2a'); p.rect(15, 29, 3, 2, '#a8a090');
      [[1, 18], [6, 22], [18, 16], [20, 21]].forEach(([x, top]) => { for (let y = top; y < 30; y++) p.set(x + Math.round(Math.sin(y * .5 + f * .12 + x) * .8), y, y % 3 ? '#2a6a3a' : '#3a8a4a'); });
      // the marker
      const T = 80, t = Math.min(f, T), y = -12 + ease(t / T) * 29, x = 4 + Math.sin(t * .14) * 3 * (1 - t / T), tilt = f < T ? Math.round(Math.sin(t * .14)) : 0;
      const fade = f < 8 ? f / 8 : f >= 104 ? 1 - (f - 104) / 16 : 1;
      const glow = f >= 86 && f < 104;
      if (fade > 0) { for (let j = 0; j < 12; j++) for (let i = 0; i < 14; i++) { const xx = x + i, yy = y + j + (tilt * (i - 7) / 10); let c = (i === 0 || i === 13 || j === 0 || j === 11) ? '#a8946a' : '#e8dcb0'; if (glow) c = mix(c, '#8af0c8', .5 + .3 * Math.sin(f)); p.blend(xx, yy, c, fade); }
        const ink = glow ? '#0a3a2a' : '#4a2a10';
        if (fade > .5) { text(p, 'IOU', Math.round(x) + 1, Math.round(y) + 1, ink); text(p, 'JM', Math.round(x) + 5, Math.round(y) + 6, ink); p.rect(Math.round(x) + 2, Math.round(y) + 10, 10, 1, ink); }
        if (glow) p.blend(Math.round(x) - 2, Math.round(y) - 2, '#8af0c8', .2, 18, 16); }
      // bubbles
      for (let i = 0; i < 6; i++) { const life = (f * .7 + i * 9) % 30, bx = (f < T ? x + 7 : 11) + Math.sin(life * .4 + i) * 1.2, by = (f < T ? y : 26) - life; if (by > 0) p.set(bx, by, life < 15 ? '#c8fff0' : '#6ab8a8'); }
      if (f >= T && f < T + 6) for (let i = 0; i < 6; i++) p.set(8 + i * 1.2 + (f - T) * (i < 3 ? -.6 : .6), 28 - (f - T) * .4, '#6a6248');
    } };

  // 3 ------------------------------------------------ HEAT HAZE · The Mirage · Desert Mirage
  const B3 = { name: 'Heat Haze', bot: 'The Mirage', place: 'Desert Mirage', c: '#ffb060', frames: 96,
    note: 'Noon in the open desert: a white sun, pyramids far off, a fake lake shining on the horizon and a vulture circling. Out on the sand stands a lone card table. Through the heat haze a player wavers into the chair, the whole picture rippling around him. He sits, he shimmers, and before you can be sure he was there at all he melts back into the haze.',
    border: (f) => (i, n, inner) => inner ? '#5a3014' : (Math.floor(i + Math.sin(f * .2 + i * .3) * 2) % 6 === 0 ? '#fff0c0' : '#c87830'),
    draw(p, f) {
      const ghost = f < 16 ? 0 : f < 36 ? (f - 16) / 20 : f < 66 ? 1 : f < 84 ? 1 - (f - 66) / 18 : 0;
      const sh = (v) => (v >= 12 && v < 30) ? Math.round(Math.sin(v * 1.1 + f * .55) * (v < 18 ? 1.2 : .7)) : 0;
      const bg = (u, v) => { if (v < 15) { let c = mix('#f0a050', '#ffe8b8', v / 15); const d = Math.hypot(u - 16, v - 4); if (d < 2.6) return '#fffbe8'; if (d < 5) c = mix(c, '#fff8d8', 1 - d / 5); return c; }
        if (v < 17) return (u + Math.round(f * .3)) % 5 === 0 ? '#e8f8ff' : '#a8d8e8';
        const ridge = 22 + Math.sin(u * .4) * 2; return v < ridge ? ((u + v) % 7 === 0 ? '#d89048' : '#e8a858') : ((u * 3 + v) % 9 === 0 ? '#c07838' : '#d89850'); };
      p.each((u, v) => bg(u - sh(v), v));
      // pyramids on the horizon, wavering
      [[2, 4], [7, 3]].forEach(([x, hgt]) => { for (let j = 0; j < hgt; j++) { const y = 14 - j, s = sh(y); p.rect(x + j + s, y, (hgt - j) * 2 - 1, 1, j === hgt - 1 ? '#e8b878' : '#c88848'); } });
      // vulture
      const a = f * .13; const vx = 13 + Math.cos(a) * 5, vy = 6 + Math.sin(a) * 1.5; p.set(vx, vy, '#3a2414'); p.set(vx - 1, vy - 1, '#3a2414'); p.set(vx + 1, vy - 1, '#3a2414');
      // the table, the chair and the man in the haze
      const s = sh(23); p.rect(6 + s, 22, 10, 2, '#2a7a3a'); p.rect(6 + s, 24, 10, 1, '#5a3418'); p.rect(7 + s, 25, 1, 4, '#5a3418'); p.rect(14 + s, 25, 1, 4, '#5a3418');
      p.rect(12 + s, 23, 1, 1, '#ffffff'); p.rect(8 + s, 22, 2, 1, '#ffffff');
      if (ghost > 0) { const MAN = ['..hhh..', '.hhhhh.', '..fff..', '..fff..', '.wwtww.', 'wwwtwww', 'wwwtwww', 'wwwwwww', 'ww...ww'];
        MAN.forEach((row, j) => { const y = 13 + j, s2 = sh(y) + Math.round(Math.sin(y * 2 + f) * (1 - ghost) * 2); [...row].forEach((ch, i) => { if (ch === '.') return; const c = { h: '#f8f4e8', f: '#d8a070', w: '#f0f0f4', t: '#c8141e' }[ch]; p.blend(8 + i + s2, y, c, ghost * (.75 + .2 * Math.sin(f * .7 + y))); }); }); }
      p.rect(17 + s, 18, 1, 8, '#7a4a20'); p.rect(17 + s, 23, 3, 1, '#7a4a20'); p.rect(19 + s, 24, 1, 4, '#7a4a20');
      p.blend(0, 15, '#ffffff', .06 + .04 * Math.sin(f * .5), 22, 3);
    } };

  // 4 ------------------------------------------------ YETI TRACKS · The Yeti · Frostpeak Invitational
  const PRINTS = [[5, 33, 3], [12, 29, 3], [7, 24, 2], [12, 21, 2], [9, 18, 1], [11, 17, 1]];
  const B4 = { name: 'Yeti Tracks', bot: 'The Yeti', place: 'Frostpeak Invitational', c: '#a8e0ff', frames: 120,
    note: 'A snowfield at night under the northern lights. Huge footprints press into the snow one by one, walking away from you up to the ridge, where a single playing card lies face down. On the ridge, a white shape stands for a moment and looks back with red eyes, then a gust of snow covers it. The snow keeps falling and slowly fills the tracks in.',
    border: (f) => (i, n, inner) => inner ? '#0a1a30' : (Math.floor(i + f * .5) % 10 < 2 ? mix('#5af2a0', '#a8e0ff', (Math.sin(f * .1) + 1) / 2) : '#3a5a7a'),
    draw(p, f) {
      p.each((u, v) => { if (v < 15) { let c = mix('#060c22', '#1a2a50', v / 15); const band = Math.sin(u * .5 + f * .07) * 1.5 + 5; const d = Math.abs(v - band); if (d < 2.5) c = mix(c, (u + (f >> 3)) % 9 < 5 ? '#3af0a0' : '#5ac8f0', (1 - d / 2.5) * .5); return c; } return mix('#e0ecf8', '#a8bcd8', (v - 15) / 19); });
      for (let i = 0; i < 9; i++) p.set(hash(i) * 22, hash(i + 5) * 10, (i + (f >> 3)) % 5 ? '#5a6a90' : '#ffffff');
      // mountains
      for (let u = 0; u < 22; u++) { const top = 11 + Math.round(Math.abs(Math.sin(u * .45 + 1)) * 3) - (u > 13 && u < 18 ? 2 : 0); for (let v = top; v < 15; v++) p.set(u, v, v === top ? '#ffffff' : '#8aa0c8'); }
      p.rect(0, 15, 22, 1, '#ffffff');
      // card on the ridge
      p.rect(10, 15, 2, 2, '#c8141e'); p.set(10, 15, '#ffffff');
      // footprints
      const fill = f >= 92 ? (f - 92) / 28 : 0;
      const FEET = { 3: ['#.#.#', '.....', '.###.', '#####', '#####', '.###.', '.###.', '..#..'], 2: ['#.#', '...', '###', '###', '.#.'], 1: ['#', '#'] };
      PRINTS.forEach(([x, y, w], i) => { if (f < 6 + i * 8) return; const c = mix('#6a7ca8', '#d0dcec', fill), c2 = mix('#9aaccc', '#d0dcec', fill); p.bits(FEET[w], x, y - FEET[w].length + 2, (ch, xx, yy) => ch === '#' ? (yy === FEET[w].length - 1 || xx === 0 ? c2 : c) : null); });
      // the yeti looking back
      if (f >= 66 && f < 92) { const k = f - 66, a = k < 4 ? k / 4 : k > 20 ? (26 - k) / 6 : 1; p.blend(14, 9, '#f0f4ff', a, 4, 6); p.blend(13, 11, '#f0f4ff', a, 6, 3); p.blend(15, 8, '#f0f4ff', a, 2, 1); if (a > .6 && !(k > 8 && k < 11)) { p.set(15, 10, '#ff3a3a'); p.set(16, 10, '#ff3a3a'); } }
      // snow, with a gust at the end of the look
      const gust = f >= 84 && f < 96;
      for (let i = 0; i < 26; i++) { const sp = .25 + hash(i) * .3, y = (hash(i + 9) * 34 + f * sp) % 34, x = (hash(i + 4) * 22 + Math.sin(f * .1 + i) * 1.5 + (gust ? (f - 84) * 1.5 : 0)) % 22; p.set(x, y, i % 4 ? '#ffffff' : '#c8d8f0'); }
      if (gust) p.blend(10, 6, '#ffffff', .4 * (1 - Math.abs(f - 90) / 6), 12, 10);
    } };

  // 5 ------------------------------------------------ BLANK MASK · The Faceless · Midnight Carnival
  const B5 = { name: 'Blank Mask', bot: 'The Faceless', place: 'Midnight Carnival', c: '#f0f0f0', frames: 96,
    note: 'Inside a striped carnival tent, a string of bulbs chasing across the top. On a velvet stand sits a plain white mask with no mouth. The bulbs flicker and die. In the dark only the mask is lit, and behind its empty eye holes two pale eyes open, look left, look right, and settle on you. Pop: the bulbs come back on, and the eye holes are empty again.',
    border: (f) => { const dark = f >= 40 && f < 74; return (i, n, inner) => inner ? '#1a0a10' : dark ? (i % 13 === 0 ? '#5a5a66' : '#14080c') : ((Math.floor(i) + (f >> 1)) % 4 === 0 ? '#ffd75e' : '#8a1420'); },
    draw(p, f) {
      const flick = f >= 36 && f < 40 ? f % 2 : f >= 40 && f < 74 ? 1 : 0, pop = f === 74 || f === 75;
      p.each((u, v) => { const st = Math.floor((u + (v > 26 ? 0 : 0)) / 3) % 2; let c = st ? '#e8d8b8' : '#8a1420'; const ed = Math.abs(u - 10.5) / 11; return mix(c, '#000000', ed * .5 + (v > 26 ? .3 : 0)); });
      for (let u = 0; u < 22; u++) { const y = 2 + Math.round(Math.sin(u / 21 * Math.PI) * 2); p.set(u, y, '#2a2a2a'); if (u % 3 === 1) p.set(u, y + 1, flick ? '#3a3020' : ((u + (f >> 1)) % 2 ? '#ffd75e' : '#fff3c0')); }
      // pedestal
      p.rect(7, 27, 8, 7, '#3a1a4a'); p.rect(6, 26, 10, 2, '#5a2a6a'); p.rect(6, 26, 10, 1, '#7a4a8a'); p.rect(8, 22, 6, 5, '#2a2a33'); p.rect(10, 21, 2, 1, '#2a2a33');
      // the mask
      const tilt = flick && f > 56 ? 1 : 0;
      const M = ['..#####..', '.#######.', '#########', '#########', '#..###..#', '#########', '#########', '.#######.', '.#######.', '..#####..', '...###...'];
      p.bits(M, 7 + tilt, 9, (c, x, y) => c === '#' ? (x < 3 ? '#ffffff' : x > 6 ? '#c8c8d0' : '#ececf0') : (c === '.' && M[y][x] === '.' && y === 4 && x > 0 && x < 8) ? '#0a0a0e' : null);
      p.rect(8 + tilt, 13, 2, 1, '#0a0a0e'); p.rect(13 + tilt, 13, 2, 1, '#0a0a0e');
      if (flick) { p.blend(0, 0, '#000000', .78, 22, 34); p.blend(6 + tilt, 8, '#ffffff', .25, 11, 13);
        p.bits(M, 7 + tilt, 9, (c, x) => c === '#' ? (x < 3 ? '#e8e8f0' : '#b8b8c8') : null); p.rect(8 + tilt, 13, 2, 1, '#000000'); p.rect(13 + tilt, 13, 2, 1, '#000000');
        if (f >= 46) { const look = f < 54 ? -1 : f < 62 ? 1 : 0; p.set(8 + tilt + (look > 0 ? 1 : 0), 13, '#f0f0ff'); p.set(13 + tilt + (look > 0 ? 1 : 0) + (look < 0 ? 0 : 0), 13, '#f0f0ff'); } }
      if (pop) p.blend(0, 0, '#fff3c0', .4, 22, 34);
    } };

  // 6 ------------------------------------------------ LAST LIGHT · The Last Keeper · The Lighthouse
  const B6 = { name: 'Last Light', bot: 'The Last Keeper', place: 'The Lighthouse', c: '#ffe08a', frames: 120,
    note: 'A storm at sea, rain slanting across. The lighthouse beam sweeps round, flashing white when it faces you. Lightning strikes, and the great lamp goes dark. Up on the gallery a small lantern stays lit, swinging in the hand of the keeper, who keeps watch until the beam comes back on.',
    border: (f) => { const out = f >= 72 && f < 104; return (i, n, inner) => inner ? '#0a1020' : out ? (i % 11 === 0 ? '#ffb040' : '#1a2230') : (Math.floor(i - f * 1.2) % 12 < 2 ? '#fff0b0' : '#3a4a5a'); },
    draw(p, f) {
      const out = f >= 72 && f < 104, bolt = f >= 70 && f < 74;
      p.each((u, v) => mix('#060a18', '#1c2638', v / 24));
      // beam
      const ang = (f % 48) / 48 * Math.PI * 2, facing = Math.cos(ang);
      if (!out) { const dir = Math.sin(ang) > 0 ? 1 : -1, len = Math.abs(Math.sin(ang)) * 14; if (len > 1) for (let i = 1; i < len; i++) { const w = 1 + i * .5; p.blend(11 + dir * (i + 1.5), 5 - w / 2, '#fff0b0', .5 * (1 - i / 18), 1, Math.round(w)); } if (facing > .85) p.blend(0, 0, '#fff8d8', .3 * (facing - .85) / .15, 22, 34); }
      // sea and rock
      for (let u = 0; u < 22; u++) for (let v = 24; v < 34; v++) { const w = Math.sin(u * .7 + f * .25 + v) > .85; p.set(u, v, w ? '#a8c0d8' : mix('#0a1a2a', '#040a14', (v - 24) / 10)); }
      p.rect(6, 25, 10, 3, '#1a1a22'); p.rect(4, 27, 14, 3, '#121218'); p.set(7, 25, '#2a2a36');
      // tower
      for (let y = 8; y < 26; y++) { const half = 2 + Math.floor((y - 8) / 6); for (let x = 11 - half; x < 11 + half; x++) p.set(x, y, Math.floor((y - 8) / 4) % 2 ? '#c8141e' : '#e8e4dc'); p.set(11 - half, y, '#5a5a66'); }
      p.rect(7, 7, 8, 1, '#2a2a33'); p.set(7, 6, '#2a2a33'); p.set(14, 6, '#2a2a33'); for (let x = 7; x < 15; x += 2) p.set(x, 6, '#2a2a33');
      p.rect(9, 3, 4, 4, out ? '#1a2030' : '#fff6c8'); p.rect(9, 3, 1, 4, '#2a2a33'); p.rect(12, 3, 1, 4, '#2a2a33'); p.rect(8, 2, 6, 1, '#2a2a33'); p.set(10, 1, '#2a2a33'); p.set(11, 1, '#2a2a33');
      // the keeper with his lantern
      if (out) { p.rect(15, 3, 2, 4, '#0a0a10'); p.set(15, 2, '#0a0a10'); p.set(16, 2, '#0a0a10'); const sw = Math.round(Math.sin(f * .3) * .8); p.set(17 + sw, 5, '#ffd060'); p.blend(16 + sw, 4, '#ffb040', .35, 3, 3); }
      // rain
      for (let i = 0; i < 22; i++) { const y = (hash(i) * 34 + f * 1.4) % 34, x = (hash(i + 3) * 26 + f * .5 - y * .3) % 22; p.set(x, y, '#5a6a88'); p.set(x - .3, y - 1, '#3a4a68'); }
      if (bolt) { p.blend(0, 0, '#ffffff', f === 70 ? .55 : .2, 22, 34); let x = 17; for (let y = 0; y < 14; y++) { x += (hash(y + 7) > .5 ? 1 : -1); p.set(x, y, '#ffffff'); } }
    } };

  // 7 ------------------------------------------------ WHITE FEATHER · The Fallen Angel · The Inferno
  const B7 = { name: 'White Feather', bot: 'The Fallen Angel', place: 'The Inferno', c: '#ff8060', frames: 120,
    note: 'Down in the Inferno, embers rising out of the dark. A thin gold halo flickers out at the top of the card, and a single white feather drops from where it was, swinging slowly down through the heat. As it nears the fire its tip catches, the flame climbs up the feather and it turns to ash that floats back up with the embers.',
    border: chase('#5a1008', '#1a0404', '#ffd75e', -.4, 9),
    draw(p, f) {
      p.each((u, v) => { let c = mix('#120202', '#4a0c06', v / 34); const g = Math.sin(u * .8 + f * .3) * .5 + .5; if (v > 27) c = mix(c, '#ff6a1a', (v - 27) / 7 * (.5 + g * .3)); return c; });
      // broken arch far behind
      for (let y = 6; y < 28; y++) { p.set(2, y, '#2a0806'); p.set(19, y, '#2a0806'); } for (let x = 2; x < 20; x++) { const y = 6 - Math.round(Math.sin((x - 2) / 17 * Math.PI) * 4); if (x < 8 || x > 13) p.set(x, y, '#2a0806'); }
      // halo
      if (f < 30) { const a = f < 10 ? 1 : 1 - (f - 10) / 20; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; if ((i + (f >> 1)) % 4 && hash(i + f) < .2 + a) p.blend(11 + Math.cos(t) * 3, 3 + Math.sin(t) * 1, '#ffd75e', a); } }
      // the feather
      const t = Math.max(0, f - 12), y = -6 + t * .26, x = 11 + Math.sin(t * .09) * 5, lean = Math.cos(t * .09) > 0 ? 1 : -1;
      const burn = y > 18 ? clamp((y - 18) / 6, 0, 1) : 0;
      if (f >= 12 && burn < 1) for (let j = 0; j < 9; j++) { const fx = x + lean * (j - 4) * .35, fy = y + j, cut = j > 8 - burn * 9; if (cut) continue; const ember = j > 7 - burn * 9 && burn > 0;
        p.set(fx, fy, ember ? '#ff9a3a' : '#f8f8ff'); if (j > 0 && j < 8) { p.set(fx - 1, fy + (lean > 0 ? 0 : 0), ember ? '#c8401a' : '#d8d8e8'); if (j > 1 && j < 7) p.set(fx + 1, fy, ember ? '#c8401a' : '#e8e8f4'); } }
      // ash and embers rising
      for (let i = 0; i < 12; i++) { const life = (f * (.5 + hash(i) * .4) + hash(i + 3) * 30) % 30, ex = hash(i + 6) * 22 + Math.sin(life * .3 + i) * 1.5, ey = 33 - life; p.set(ex, ey, life < 12 ? '#ffb040' : '#8a2a10'); }
      if (burn > 0 && f < 112) for (let i = 0; i < 4; i++) { const k = (f * .8 + i * 3) % 10; p.set(x + Math.sin(k + i) * 2, y + 6 - k, '#8a8a8a'); }
    } };

  const BOTBACKS = [B1, B2, B3, B4, B5, B6, B7];
    return { BOTBACKS, back };
  })();
  // ======================================================================== 4. Practice Notebook (Study) and Valedictorian
  const NOTE = (function () {
  const TAU = Math.PI * 2;
  function hash(n) { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  const HX = new Map(); function hx(c) { let v = HX.get(c); if (!v) { v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); HX.set(c, v); } return v; }
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function cv(w, h, s) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = w * s + 'px'; c.style.height = h * s + 'px'; return c; }
  function painter(ctx, w, h, ox, oy, s) {
    ox = ox || 0; oy = oy || 0; s = s || 1;
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < w && y < h) { ctx.fillStyle = c; ctx.fillRect(ox + x * s, oy + y * s, s, s); } };
    const each = (fn) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) set(x, y, c); } };
    const rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, c); };
    const bits = (rows, x0, y0, map) => rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = typeof map === 'function' ? map(ch, x, y) : map[ch]; if (c) set(x0 + x, y0 + y, c); }));
    const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
    const blend = (x, y, c, a, bw, bh) => { bw = bw || 1; bh = bh || 1; x = Math.round(x); y = Math.round(y); const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + bw), y1 = Math.min(h, y + bh); if (x1 <= x0 || y1 <= y0 || a <= 0) return; const o = ctx.globalAlpha; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.fillRect(ox + x0 * s, oy + y0 * s, (x1 - x0) * s, (y1 - y0) * s); ctx.globalAlpha = o; };
    return { set, each, rect, bits, line, blend, w, h };
  }
  const FONT = {
    A: ['010','101','111','101','101'], C: ['111','100','100','100','111'], D: ['110','101','101','101','110'], E: ['111','100','110','100','111'], I: ['111','010','010','010','111'], K: ['101','101','110','101','101'], L: ['100','100','100','100','111'], M: ['101','111','111','101','101'], N: ['110','101','101','101','101'], O: ['111','101','101','101','111'], P: ['111','101','111','100','100'], Q: ['111','101','101','111','001'], S: ['111','100','111','001','111'], T: ['111','010','010','010','010'], V: ['101','101','101','101','010'], J: ['001','001','001','101','111'], '7': ['111','001','010','010','010'], '0': ['111','101','101','101','111'],
  };
  function text(p, s, x, y, c) { for (const ch of s) { const f = FONT[ch]; if (f) f.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '1') p.set(x + i, y + j, c); }); x += 4; } }
  // 9x9 suits, same as the game
  const BASE = {
    h: ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    d: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
    s: ['....X....', '...XXX...', '..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
    c: ['...XXX...', '..XXXXX..', '...XXX...', '.XX.X.XX.', 'XXXXXXXXX', 'XXXXXXXXX', '.XX.X.XX.', '....X....', '..XXXXX..'],
  };
  const MINI = { h: ['.#.#.', '#####', '#####', '.###.', '..#..'], d: ['..#..', '.###.', '#####', '.###.', '..#..'], s: ['..#..', '.###.', '#####', '..#..', '.###.'], c: ['.###.', '.###.', '#####', '..#..', '.###.'] };
  const inB = (k, x, y) => y >= 0 && y < 9 && x >= 0 && x < 9 && BASE[k][y][x] === 'X';
  const edgeB = (k, x, y) => inB(k, x, y) && (!inB(k, x - 1, y) || !inB(k, x + 1, y) || !inB(k, x, y - 1) || !inB(k, x, y + 1));

  // card back: dark edge + 2px border + 22x34 scene (same as the game's backFrame)
  const IW = 22, IH = 34;
  const RING = (() => { const r = []; for (let x = 1; x < 27; x++) r.push([x, 1]); for (let y = 2; y < 39; y++) r.push([26, y]); for (let x = 25; x > 0; x--) r.push([x, 38]); for (let y = 37; y > 1; y--) r.push([1, y]); return r; })();
  const RING2 = (() => { const r = []; for (let x = 2; x < 26; x++) r.push([x, 2]); for (let y = 3; y < 38; y++) r.push([25, y]); for (let x = 24; x > 1; x--) r.push([x, 37]); for (let y = 36; y > 2; y--) r.push([2, y]); return r; })();
  function back(ctx, f, border, scene) {
    ctx.fillStyle = '#2a2a33'; ctx.fillRect(0, 0, 28, 40); ctx.clearRect(0, 0, 1, 1); ctx.clearRect(27, 0, 1, 1); ctx.clearRect(0, 39, 1, 1); ctx.clearRect(27, 39, 1, 1);
    if (typeof border === 'function') { RING.forEach(([x, y], i) => { ctx.fillStyle = border(i, RING.length, 0); ctx.fillRect(x, y, 1, 1); }); RING2.forEach(([x, y], i) => { ctx.fillStyle = border(i * RING.length / RING2.length, RING.length, 1); ctx.fillRect(x, y, 1, 1); }); }
    else { ctx.fillStyle = border; ctx.fillRect(1, 1, 26, 38); }
    scene(painter(ctx, IW, IH, 3, 3), f);
  }
  // faces (28x40 preview of a face card): corner rank + mini suit in normal colours, centre = the set's 9x9 suit at 2x, ace = the set's 18x22 art
  function face(ctx, f, S, rank, k) {
    const F = S.face, red = k === 'h' || k === 'd';
    ctx.clearRect(0, 0, 28, 40); ctx.fillStyle = F.edge; ctx.fillRect(1, 0, 26, 40); ctx.fillRect(0, 1, 28, 38); ctx.fillStyle = F.card; ctx.fillRect(1, 1, 26, 38);
    const p = painter(ctx, 28, 40);
    if (F.paper) F.paper(p, f);
    const ink = red ? '#d8323a' : '#20202a';
    text(p, rank, 3, 3, ink); p.bits(MINI[k], 2, 9, { '#': ink });
    if (rank === 'A') S.ace(painter(ctx, 18, 22, 5, 11), f, k);
    else S.suit(painter(ctx, 11, 11, 3, 9, 2), f, k, red);
  }

  Object.assign(FONT, {
    B: ['110','101','110','101','110'], R: ['110','101','110','101','101'], G: ['111','100','101','101','111'], H: ['101','101','111','101','101'],
    '+': ['000','010','111','010','000'], '-': ['000','000','111','000','000'], '=': ['000','111','000','111','000'], '/': ['001','001','010','100','100'],
    '1': ['010','110','010','010','111'], '2': ['111','001','111','100','111'], '3': ['111','001','111','001','111'], '4': ['101','101','111','001','001'], '6': ['111','100','111','101','111'], '8': ['111','101','111','101','111'],
  });
  // chalk / pencil text: same font, a few pixels drop out
  function rough(p, s, x, y, c, seed, drop) { let i = 0; for (const ch of s) { const g = FONT[ch]; if (g) g.forEach((r, j) => { for (let k = 0; k < 3; k++) if (r[k] === '1' && hash(seed + i * 31 + j * 7 + k) > (drop === undefined ? .12 : drop)) p.set(x + k, y + j, c); }); x += 4; i++; } }
  function border(outer, inner, corner) { return (i, n, isInner) => isInner ? inner : ([0, 26, 63, 89].some((c) => Math.abs(i - c) < 1) ? corner : outer); }

  // ---------------------------------------------------------------- GRAPH PAPER (Hard Totals)
  const GRAPH = { name: 'Graph Paper', lesson: 'Lesson 1 · Hard Totals', type: 'Card back',
    note: 'A page torn out of a maths notebook. Somebody stopped doing their homework and plotted their bankroll instead: a red pencil line that wobbles, dips, then shoots up to a star. A coffee ring, a doodled spade and the stub of a pencil finish it off.',
    border: border('#3a5a8a', '#8aa8d0', '#e0e8f4'),
    draw(p) {
      // paper with a torn top edge and spiral holes
      p.each((u, v) => { const torn = v < 2 + (hash(u * 3) > .5 ? 1 : 0); if (torn) return '#2a3a5a'; return (u % 3 === 0 || v % 3 === 0) ? '#c8d8ec' : '#f6f8f2'; });
      for (let x = 2; x < 22; x += 4) { p.set(x, 3, '#2a3a5a'); p.set(x + 1, 3, '#4a5a7a'); }
      // coffee ring
      for (let a = 0; a < 40; a++) { const t = a / 40 * TAU; if (a % 9 === 4) continue; p.set(15 + Math.cos(t) * 4.5, 26 + Math.sin(t) * 4, a % 3 ? '#c8a07a' : '#b08458'); }
      p.blend(12, 24, '#c8a07a', .12, 6, 5);
      // axes in pencil
      for (let y = 6; y < 30; y++) p.set(3, y, '#5a5a66'); for (let x = 3; x < 21; x++) p.set(x, 29, '#5a5a66');
      p.set(2, 7, '#5a5a66'); p.set(4, 7, '#5a5a66'); p.set(19, 28, '#5a5a66'); p.set(19, 30, '#5a5a66');
      // the bankroll line: wobble, a dip, then the climb
      const pts = [[4, 22], [6, 20], [8, 23], [10, 21], [12, 26], [14, 19], [16, 14], [18, 10], [19, 7]];
      for (let i = 1; i < pts.length; i++) p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#d8323a');
      pts.slice(0, -1).forEach(([x, y]) => p.set(x, y, '#8a1a1a'));
      p.set(12, 27, '#d8323a'); p.set(11, 27, '#d8323a'); p.set(13, 27, '#d8323a');
      // the star at the top
      p.bits(['..#..', '.###.', '#####', '.###.', '.#.#.'], 17, 3, { '#': '#ffd040' }); p.set(19, 4, '#fff8c0');
      // doodled spade and a pencil stub
      p.bits(['..#..', '.###.', '#####', '..#..', '.###.'], 6, 7, (c, x, y) => (c === '#' && (y === 2 || x === 2 || y === 4 || x === 0 || x === 4 || y === 0 || y === 1 && (x === 1 || x === 3))) ? '#2a3a8a' : null);
      [[5, 32, '#2a2a33'], [6, 32, '#f0d8b0'], [7, 31, '#f0d8b0'], [8, 31, '#ffd04a'], [9, 31, '#ffd04a'], [10, 30, '#ffd04a'], [11, 30, '#d8d8e4'], [12, 30, '#f2909a']].forEach(([x, y, c]) => { p.set(x, y, c); p.set(x, y + 1, mix(c, '#000000', .25)); });
    } };

  // ---------------------------------------------------------------- INDEX CARD (Pairs)
  const INDEX = { name: 'Index Card', lesson: 'Lesson 3 · Pairs', type: 'Card back',
    note: 'A cork study board. A cream flashcard is pinned up with a red pushpin: two aces and the arrows that split them. A yellow sticky note slapped on the corner says the other half of the rule, 8 8, and a second card peeks out from behind.',
    border: border('#6a4424', '#b08458', '#e8c89a'),
    draw(p) {
      // cork
      p.each((u, v) => { const n = hash(u * 17 + v * 59); return n < .18 ? '#a8763e' : n < .3 ? '#d8a868' : n > .93 ? '#6a4424' : '#c08a4e'; });
      // a card behind, a little lower and to the left
      p.rect(1, 5, 15, 20, '#e8f0f8'); p.rect(1, 5, 15, 1, '#a8c0e0'); for (let y = 8; y < 25; y += 3) p.rect(1, y, 15, 1, '#d0dcec');
      p.blend(2, 25, '#000000', .25, 15, 1);
      // the front flashcard
      const X = 4, Y = 2, W = 17, H = 22;
      p.blend(X + 1, Y + 1, '#000000', .3, W, H);
      p.rect(X, Y, W, H, '#fbf6e6'); p.rect(X, Y + 4, W, 1, '#e05a5a'); for (let y = Y + 7; y < Y + H; y += 3) p.rect(X, y, W, 1, '#c8d8ec');
      const card = (x, y, r, red) => { p.rect(x + 1, y + 1, 5, 7, '#c8bc98'); p.rect(x, y, 5, 7, '#ffffff'); for (let i = 0; i < 5; i++) { p.set(x + i, y, '#7a7a86'); p.set(x + i, y + 6, '#7a7a86'); } for (let j = 0; j < 7; j++) { p.set(x, y + j, '#7a7a86'); p.set(x + 4, y + j, '#7a7a86'); } text(p, r, x + 1, y + 1, red ? '#d8323a' : '#20202a'); };
      card(X + 3, Y + 8, 'A', true); card(X + 9, Y + 8, 'A', false);
      // split arrows below
      p.line(X + 7, Y + 16, X + 4, Y + 19, '#d8323a'); p.line(X + 8, Y + 16, X + 11, Y + 19, '#d8323a'); p.set(X + 3, Y + 19, '#d8323a'); p.set(X + 4, Y + 20, '#d8323a'); p.set(X + 12, Y + 19, '#d8323a'); p.set(X + 11, Y + 20, '#d8323a');
      // pushpin
      p.rect(X + 7, Y - 1, 3, 2, '#d8323a'); p.set(X + 7, Y - 1, '#ff8a8a'); p.rect(X + 8, Y + 1, 1, 1, '#8a1a1a');
      // the sticky note
      const sx = 9, sy = 24; p.blend(sx + 1, sy + 1, '#000000', .3, 11, 9);
      p.rect(sx, sy, 11, 9, '#ffe866'); p.rect(sx, sy, 11, 2, '#ffd840'); p.set(sx + 10, sy + 8, '#c8b040'); p.set(sx + 9, sy + 8, '#e8d050'); p.set(sx + 10, sy + 7, '#e8d050');
      rough(p, '8', sx + 2, sy + 3, '#20202a', 1, 0); rough(p, '8', sx + 6, sy + 3, '#d8323a', 2, 0);
      // a second pin on the back card
      p.rect(2, 26, 2, 2, '#3a7ad8'); p.set(2, 26, '#8ab8ff');
    } };
  // ---------------------------------------------------------------- GRADUATE (Final Exam)
  const GRAD = { name: 'Graduate', lesson: 'Lesson 8 · Final Exam', type: 'Card back + title',
    note: 'Navy school colours. A mortarboard with a gold tassel sits on a rolled diploma tied with a red ribbon, over a gold seal. Comes with the title Graduate.',
    border: border('#c8a040', '#1a2448', '#fff3c0'),
    draw(p) {
      p.each((u, v) => ((u + v) % 6 === 0) ? '#1e2a54' : '#162048');
      p.rect(0, 0, 22, 1, '#c8a040'); p.rect(0, 33, 22, 1, '#c8a040');
      // seal
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x - 4, y - 4); if (d < 4.6) p.set(6 + x, 21 + y, d > 3.6 ? ((x + y) % 2 ? '#c8901a' : '#ffd75e') : d < 1.6 ? '#fff3c0' : '#e8b438'); }
      p.rect(7, 29, 2, 4, '#a8141e'); p.rect(12, 29, 2, 4, '#a8141e'); p.set(7, 33, '#162048'); p.set(13, 33, '#162048');
      // diploma
      p.rect(2, 17, 18, 5, '#f4ecd4'); p.rect(2, 17, 18, 1, '#ffffff'); p.rect(2, 21, 18, 1, '#c8bc98'); p.rect(1, 18, 1, 3, '#d8ccaa'); p.rect(20, 18, 1, 3, '#d8ccaa'); p.set(1, 19, '#a89a78');
      p.rect(10, 17, 2, 5, '#c8141e'); p.set(9, 22, '#c8141e'); p.set(12, 22, '#c8141e'); p.set(8, 23, '#a8141e'); p.set(13, 23, '#a8141e');
      // mortarboard
      for (let i = 0; i < 9; i++) { p.rect(11 - i, 6 + Math.floor(i / 2), 1, 1, '#0a0a10'); }
      for (let y = 0; y < 5; y++) { const w = 2 + y * 4 > 20 ? 20 : 2 + y * 4; p.rect(11 - w / 2, 5 + y, w, 1, y < 2 ? '#3a3a48' : '#20202a'); }
      for (let y = 0; y < 5; y++) { const w = 18 - y * 4; if (w > 0) p.rect(11 - w / 2, 10 + y, w, 1, y === 0 ? '#2a2a36' : '#14141c'); }
      p.rect(6, 12, 10, 4, '#14141c'); p.rect(6, 15, 10, 1, '#0a0a10'); p.rect(7, 12, 1, 3, '#2a2a36');
      p.set(11, 9, '#ffd75e'); p.line(11, 9, 17, 10, '#ffd75e'); p.rect(17, 10, 1, 4, '#e8b438'); p.rect(16, 14, 3, 2, '#ffd75e'); p.set(17, 16, '#c8901a');
      // stars
      [[2, 3], [19, 2], [3, 27], [18, 27]].forEach(([x, y]) => { p.set(x, y, '#ffd75e'); p.set(x - 1, y, '#8a7a3a'); p.set(x + 1, y, '#8a7a3a'); p.set(x, y - 1, '#8a7a3a'); p.set(x, y + 1, '#8a7a3a'); });
    } };

  const BACKS = [GRAPH, INDEX, GRAD];

  // ---------------------------------------------------------------- RED PEN faces (Doubling)
  const INK = '#1c2a6a', RED = '#d8323a';
  const REDPEN = { name: 'Red Pen', lesson: 'Lesson 4 · Doubling', type: 'Card faces',
    note: 'Notebook paper with blue ruling and a red margin. The suits are drawn in ballpoint, outlined and hatched, and every card has a red tick in the corner. The ace is a big red A+, circled twice and underlined.',
    face: { card: '#fbfaf0', edge: '#8a8a98', paper(p) { for (let y = 17; y < 39; y += 4) p.rect(1, y, 26, 1, '#cddcf0'); p.rect(1, 15, 26, 1, '#cddcf0'); p.rect(23, 1, 1, 38, '#f2b0b0'); } },
    suit(p, f, k, red) { const ink = red ? RED : INK;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { if (!inB(k, x, y)) continue; if (edgeB(k, x, y)) p.set(x + 1, y + 1, ink); else if ((x + y) % 2 === 0) p.set(x + 1, y + 1, mix(ink, '#fbfaf0', .35)); }
      p.set(3, 2, '#ffffff'); },
    tick(p) { p.set(19, 34, RED); p.set(20, 35, RED); p.set(21, 34, RED); p.set(22, 33, RED); p.set(23, 32, RED); p.set(24, 31, RED); },
    ace(p) {
      for (let a = 0; a < 380; a++) { const t = a / 360 * TAU - .6; const x = 9 + Math.cos(t) * 8.2, y = 10 + Math.sin(t) * 8.6; p.set(x, y, RED); if (a > 300) p.set(x - .6, y + .9, RED); }
      const A = ['.###.', '##.##', '##.##', '#####', '##.##', '##.##', '##.##'];
      p.bits(A, 3, 6, { '#': RED }); p.bits(['.#.', '###', '.#.'], 10, 7, { '#': RED });
      p.bits(['.#.', '###', '.#.'], 12, 13, { '#': '#ffd75e' }); p.set(13, 13, '#fff3c0');
      for (let x = 2; x < 17; x++) { p.set(x, 20 + (x % 5 === 0 ? 1 : 0), RED); if (x > 3 && x < 15) p.set(x, 21 + (x % 4 === 0 ? 0 : 0), RED); }
    } };
  function faceN(ctx, rank, k) {
    const S = REDPEN; face(ctx, 0, S, rank, k);
    if (rank !== 'A') S.tick(painter(ctx, 28, 40));
  }

  // ---------------------------------------------------------------- ERASER chips (Soft Hands)
  const PINK = ['#f29aaa', '#c86a7c', '#fbd0d8'], BLUE = ['#7a9ae0', '#4a68b0', '#c0d0f4'];
  function eraserStack(p, x, y, n) {
    for (let i = 0; i < n; i++) { const cy = y - i * 3; for (let c = 0; c < 12; c++) { const P = c < 7 ? PINK : BLUE; p.set(x + c, cy, P[0]); p.set(x + c, cy + 1, P[0]); p.set(x + c, cy + 2, P[1]); } p.set(x + 2 + (i % 2) * 6, cy + 1, '#ffffff'); }
    const ty = y - (n - 1) * 3 - 4, rows = [[3, 6], [1, 10], [0, 12], [0, 12], [1, 10]];
    rows.forEach(([o, w], j) => { for (let c = o; c < o + w; c++) { const P = c < 7 ? PINK : BLUE; p.set(x + c, ty + j, (j === 0 || c === o || c === o + w - 1) ? P[1] : P[0]); } });
    p.rect(x + 3, ty + 1, 4, 3, PINK[2]); p.rect(x + 7, ty + 1, 2, 3, BLUE[2]);
    p.set(x + 4, ty + 2, '#8a8a96'); p.set(x + 5, ty + 2, '#a8a8b4'); p.set(x + 4, ty + 3, '#a8a8b4');
  }
  const ERASER = { name: 'Eraser', lesson: 'Lesson 2 · Soft Hands', type: 'Chips',
    note: 'The two-tone school eraser: pink rubber on one side, blue on the other, with a pencil smudge on top and a few worn white spots on the sides.' };

  // ---------------------------------------------------------------- CHALKBOARD felt (True Count)
  const CHALK = '#e8f0e4';
  const BOARD = { name: 'Chalkboard', lesson: 'Lesson 7 · True Count', type: 'Felt', rail: '#6a4424',
    note: 'The classroom board after the True Count lesson: the sum boxed up (running count +6 over 3 decks = +2), a little chalk shoe with an arrow, tally marks, a big doodled spade with an A+ next to it, half-wiped eraser swipes and chalk dust on the ledge.',
    draw(p, w, h) {
      p.each((u, v) => { const n = hash(u * 7 + v * 131); return n < .2 ? '#233a2e' : n > .85 ? '#2e4838' : '#28402f'; });
      // old eraser swipes
      [[.42, .18, .35], [.1, .62, .3], [.55, .7, .4]].forEach(([x, y, ww], i) => { for (let j = 0; j < 3; j++) p.blend(Math.round(w * x) + j * 2, Math.round(h * y) + j * 2, '#7a9a86', .1, Math.round(w * ww), 2); });
      const sx = Math.max(3, Math.round(w * .05)), sy = Math.max(2, Math.round(h * .08));
      // the sum, boxed
      rough(p, 'RC+6', sx, sy, CHALK, 11); rough(p, '/3', sx + 4, sy + 6, CHALK, 17); p.rect(sx, sy + 12, 16, 1, CHALK);
      rough(p, 'TC+2', sx, sy + 14, '#f8f0a0', 23);
      for (let x = sx - 2; x < sx + 18; x++) { if (hash(x) > .1) p.set(x, sy + 21, '#f8f0a0'); if (hash(x + 50) > .1) p.set(x, sy + 12 + 0 * 1, CHALK); }
      for (let y = sy + 13; y < sy + 22; y++) { p.set(sx - 2, y, '#f8f0a0'); p.set(sx + 17, y, '#f8f0a0'); }
      // tally marks
      const tx = w - 18, ty = sy;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if (hash(i * 3 + j) > .1) p.set(tx + i * 2, ty + j, CHALK);
      p.line(tx - 1, ty + 4, tx + 7, ty, CHALK); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) p.set(tx + 10 + i * 2, ty + j, CHALK);
      if (w >= 80) {
        // a chalk shoe with cards and an arrow to the sum
        const bx = Math.round(w * .06), by = sy + 30;
        p.line(bx, by + 6, bx + 10, by + 6, CHALK); p.line(bx, by + 6, bx + 2, by, CHALK); p.line(bx + 2, by, bx + 10, by, CHALK); p.line(bx + 10, by, bx + 10, by + 6, CHALK);
        for (let i = 0; i < 3; i++) p.line(bx + 4 + i * 2, by - 3 + i, bx + 4 + i * 2, by, '#c8d0c4');
        p.line(bx + 5, by - 4, sx + 7, sy + 23, CHALK); p.set(sx + 6, sy + 24, CHALK); p.set(sx + 8, sy + 24, CHALK);
        // a big doodled spade with A+
        const dx = w - 16, dy = Math.round(h * .22);
        const SP = ['....#....', '...#.#...', '..#...#..', '.#.....#.', '#.......#', '#.......#', '.##.#.##.', '....#....', '..#####..'];
        p.bits(SP, dx, dy, { '#': CHALK });
        rough(p, 'A+', dx + 1, dy + 14, '#ff9aa8', 31, 0);
        for (let a = 0; a < 30; a++) { const t = a / 30 * TAU; p.set(dx + 4.5 + Math.cos(t) * 6, dy + 16 + Math.sin(t) * 4.5, '#ff9aa8'); }
      } else {
        p.bits(['..#..', '.#.#.', '#...#', '.###.', '..#..'], w - 9, h - 13, { '#': CHALK });
      }
      // the ledge with chalk and a felt eraser
      p.rect(0, h - 3, w, 3, '#7a5430'); p.rect(0, h - 3, w, 1, '#9a6c3c'); p.rect(0, h - 1, w, 1, '#4a2e18');
      p.rect(w - 12, h - 4, 5, 1, '#f4f4ee'); p.set(w - 7, h - 4, '#d8d8d0'); p.rect(w - 30, h - 4, 3, 1, '#ffb0c0');
      p.rect(w - 22, h - 5, 7, 2, '#3a3a44'); p.rect(w - 22, h - 5, 7, 1, '#d8c8a0');
      for (let i = 0; i < 10; i++) p.set(w - 26 + hash(i * 7) * 22, h - 3, '#c8d0c4');
    } };
  // ---------------------------------------------------------------- titles
  const TITLES = [
    { name: 'By the Book', lesson: 'Lesson 5 · Insurance', note: 'For the lesson that teaches you to say no to insurance, every time.' },
    { name: 'Card Counter', lesson: 'Lesson 6 · Running Count', note: 'For keeping the running count through the whole shoe.' },
    { name: 'Graduate', lesson: 'Lesson 8 · Final Exam', note: 'Comes with the Graduate card back.' },
  ];

  // ================================================================ VALEDICTORIAN (Legendary set, animated)
  const GOLD = ['#fff6d0', '#ffd75e', '#e8b438', '#c8901a', '#8a5a10'];
  const VFR = 120;
  const CAPX = [2, 6, 10, 14, 18];
  function capPos(i, f) {
    // returns null while the cap sits on the head, else {x, y, spin, up}
    const start = 36 + i * 2;
    if (i === 2) { // the gold cap: rises highest, hangs in the light, comes down last
      if (f < start || f >= 106) return null;
      const t = f - start;
      if (t < 22) { const s = ease(t / 22); return { x: CAPX[i], y: 21 - s * 17, spin: t >> 1, up: true }; }
      if (t < 50) return { x: CAPX[i] + Math.sin((t - 22) * .22) * .8, y: 4 + Math.sin((t - 22) * .3) * .7, spin: 0, up: false, hang: t - 22 };
      const s = (t - 50) / 20; return { x: CAPX[i], y: 4 + s * s * 17, spin: t >> 1, up: false };
    }
    const T = 40, H = 12 + (i % 2) * 4, t = f - start;
    if (t < 0 || t >= T) return null;
    const s = t / T; return { x: CAPX[i] + Math.sin(i * 2.1) * 3 * Math.sin(s * Math.PI), y: 21 - H * 4 * s * (1 - s), spin: (t + i * 3) >> 1, up: s < .5 };
  }
  function drawCap(p, x, y, spin, gold) {
    const top = gold ? GOLD[1] : '#1a1a26', hi = gold ? GOLD[0] : '#6a6a8a', lo = gold ? GOLD[3] : '#08080e';
    x = Math.round(x); y = Math.round(y);
    if (spin % 3 === 0) { p.rect(x - 2, y, 5, 1, top); p.set(x - 2, y, hi); p.rect(x - 1, y + 1, 3, 1, lo); }
    else if (spin % 3 === 1) { p.set(x, y - 1, hi); p.rect(x - 1, y, 3, 1, top); p.rect(x - 2, y + 1, 5, 1, top); p.rect(x - 1, y + 2, 3, 1, lo); }
    else { p.rect(x - 1, y - 1, 3, 1, top); p.rect(x - 1, y, 3, 1, lo); }
    p.set(x + 1, y + (spin % 2 ? -1 : 2), gold ? '#ffffff' : '#ffd75e');
  }
  const VALE = {
    border(f) { const toss = f >= 40 && f < 100; return (i, n, inner) => inner ? '#2a1e08' : toss ? (Math.floor(i - f * 1.5) % 5 === 0 ? '#ffffff' : (Math.floor(i - f * 1.5) % 5 === 1 ? GOLD[1] : GOLD[2])) : (Math.floor(i + f * .4) % 15 === 0 ? GOLD[0] : GOLD[3]); },
    draw(p, f) {
      const hang = f >= 58 && f < 86;
      // the hall: deep blue, a stage light pouring down the middle
      p.each((u, v) => { let c = mix('#0a1030', '#1e2858', v / 22); if (v < 22) { const w = 1.5 + v * .3; const d = Math.abs(u + .5 - 11); if (d < w) c = mix(c, '#ffe9a0', (hang ? .2 : .1) * (1 - d / w) + .03 * Math.sin(f * .25)); } return c; });
      p.rect(9, 0, 4, 1, '#fff3c0'); p.rect(10, 1, 2, 1, '#ffd75e');
      // school banners
      [0, 18].forEach((x) => { p.rect(x, 0, 4, 11, '#7a1420'); p.rect(x, 0, 4, 1, GOLD[2]); p.rect(x, 2, 4, 1, GOLD[3]); p.rect(x + 1, 5, 2, 2, GOLD[1]); p.set(x + 1, 5, GOLD[0]); p.set(x, 11, '#7a1420'); p.set(x + 3, 11, '#7a1420'); p.rect(x + 1, 11, 2, 1, '#5a0a14'); });
      // stage edge
      p.rect(0, 21, 22, 1, GOLD[3]); p.rect(0, 22, 22, 1, '#3a2410');
      // confetti
      if (f >= 44 && f < 116) for (let i = 0; i < 26; i++) { const t = f - 44 - hash(i) * 20; if (t < 0) continue; const y = -2 + t * (.35 + hash(i + 3) * .25); if (y > 33) continue; const x = hash(i + 9) * 22 + Math.sin(t * .3 + i) * 1.2; p.set(x, y, ['#ffd75e', '#ffffff', '#d8323a', '#5af2ff', '#e8b438'][i % 5]); }
      // the class, from behind, gowns with gold stoles
      CAPX.forEach((x, i) => { const flying = capPos(i, f);
        p.rect(x - 2, 26, 5, 8, i % 2 ? '#161638' : '#12122e'); p.rect(x - 1, 25, 3, 1, '#161638'); p.set(x - 2, 26, '#2a2a56'); p.rect(x - 2, 27, 1, 7, '#0a0a1e');
        p.set(x - 1, 26, GOLD[1]); p.set(x + 1, 26, GOLD[2]); p.set(x - 1, 27, GOLD[3]); p.set(x + 1, 27, GOLD[3]);
        p.rect(x - 1, 22, 3, 3, '#3a2618'); p.set(x - 1, 22, '#5a3c24'); p.set(x - 2, 23, '#c8946a'); p.set(x + 2, 23, '#a8744a');
        const jump = flying && f < 50 ? -1 : 0; if (jump) { p.rect(x - 1, 21, 3, 1, '#3a2a24'); }
        if (!flying) { p.rect(x - 2, 21, 5, 1, i === 2 ? GOLD[1] : '#20202e'); p.set(x + 2, 22, i === 2 ? '#ffffff' : '#ffd75e'); } });
      // caps in the air
      CAPX.forEach((x, i) => { const c = capPos(i, f); if (!c) return; p.blend(Math.round(c.x) - 3, Math.round(c.y) - 2, '#ffe9a0', .22, 7, 5); drawCap(p, c.x, c.y, c.spin, i === 2);
        if (c.hang !== undefined) { const k = c.hang; for (let r = 0; r < 8; r++) { const a = r / 8 * TAU + k * .12, len = 3 + (k % 6 < 3 ? 1 : 0); if ((r + (k >> 1)) % 2) p.set(c.x + Math.cos(a) * len, c.y + Math.sin(a) * len, '#fff3c0'); } } });
      if (f === 58 || f === 59) p.blend(0, 0, '#ffffff', f === 58 ? .35 : .15, 22, 34);
    },
    face: { card: '#fbf4e0', edge: '#a8862a', paper(p, f) { p.rect(1, 1, 26, 1, '#e8cc80'); p.rect(1, 38, 26, 1, '#e8cc80'); p.rect(1, 1, 1, 38, '#e8cc80'); p.rect(26, 1, 1, 38, '#e8cc80'); [[2, 36], [24, 2], [24, 36]].forEach(([x, y]) => { p.set(x, y, GOLD[2]); p.set(x + 1, y + 1, GOLD[3]); }); } },
    suit(p, f, k, red) { const enamel = red ? ['#e8404a', '#a8141e'] : ['#3a4a9a', '#1c2a6a'], sh = (f % 60) * .5 - 8;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { if (!inB(k, x, y)) continue; let c = edgeB(k, x, y) ? ((x + y) < 8 ? GOLD[1] : GOLD[3]) : (x + y < 6 ? enamel[0] : enamel[1]); if (Math.abs(x - y * .5 - sh) < .8) c = edgeB(k, x, y) ? '#ffffff' : mix(c, '#ffffff', .5); p.set(x + 1, y + 1, c); } },
    ace(p, f) {
      // ribbon
      for (let y = 0; y < 9; y++) { const a = 3 + y * .5, b = 14 - y * .5; ['#a8141e', '#ffffff', '#1c2a6a'].forEach((c, j) => { p.set(a + j, y, c); p.set(b - j, y, c); }); }
      // medal
      const cx = 9, cy = 14, sh = (f % 48) - 12;
      for (let y = 6; y < 22; y++) for (let x = 1; x < 18; x++) { const d = Math.hypot(x - cx + .5, y - cy + .5); if (d > 7) continue; let c = d > 6 ? GOLD[4] : d > 5 ? ((x + y) % 2 ? GOLD[2] : GOLD[1]) : (x - cx + y - cy < 0 ? GOLD[1] : GOLD[2]); if (Math.abs(x + y * .6 - sh) < 1 && d <= 6) c = '#ffffff'; p.set(x, y, c); }
      p.bits(['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.##...##.'], 5, 10, { '#': GOLD[0] });
      p.bits(['....#....', '...#.#...', '##.....##', '.#.....#.', '..#...#..', '.#..#..#.', '.#.#.#.#.'], 5, 11, { '#': GOLD[3] });
      if (f % 36 < 4) { const s = f % 36; p.set(15, 7, '#ffffff'); if (s > 0 && s < 3) { p.set(14, 7, '#fff3c0'); p.set(16, 7, '#fff3c0'); p.set(15, 6, '#fff3c0'); p.set(15, 8, '#fff3c0'); } }
    },
    felt: { rail: '#3a2a10', draw(p, w, h, f) {
      p.each((u, v) => ((u + (v >> 1)) % 4 === 0) ? '#1c2a58' : '#18234c');
      const i0 = 2, i1 = Math.max(4, Math.round(Math.min(w, h) * .08));
      for (let x = i1; x < w - i1; x++) { p.set(x, i1, GOLD[3]); p.set(x, h - 1 - i1, GOLD[3]); } for (let y = i1; y < h - i1; y++) { p.set(i1, y, GOLD[3]); p.set(w - 1 - i1, y, GOLD[3]); }
      // laurel wreath crest
      const cx = w / 2, cy = h * .46, R = h * .3;
      for (let a = 0; a < 26; a++) { const t = Math.PI * .62 + a / 25 * Math.PI * .76; [1, -1].forEach((sd) => { const x = cx + Math.cos(t) * R * sd * -1, y = cy + Math.sin(t) * R * -1 + R * .1; const leaf = a % 3 === 0; p.set(x, y, a % 2 ? GOLD[2] : GOLD[3]); if (leaf) { p.set(x + sd * -1, y - 1, GOLD[1]); } }); }
      p.bits(['..#..', '.###.', '#####', '.#.#.'], Math.round(cx - 2.5), Math.round(cy - 2), { '#': GOLD[1] });
      p.rect(Math.round(cx - R * .9), Math.round(cy + R * .75), Math.round(R * 1.8), 2, '#a8141e'); p.rect(Math.round(cx - R * .9), Math.round(cy + R * .75), Math.round(R * 1.8), 1, '#d8323a');
      // a glint running round the wreath
      const t = Math.PI * .62 + ((f % 48) / 47) * Math.PI * .76; [1, -1].forEach((sd) => p.set(cx + Math.cos(t) * R * sd * -1, cy - Math.sin(t) * R + R * .1, '#ffffff'));
    } },
    chips(p, x, y, n, f) {
      for (let i = 0; i < n; i++) { const cy = y - i * 3; p.rect(x, cy, 12, 3, GOLD[2]); p.rect(x, cy + 2, 12, 1, GOLD[4]); p.rect(x + 1, cy, 2, 2, '#a8141e'); p.rect(x + 5, cy, 2, 2, '#ffffff'); p.rect(x + 9, cy, 2, 2, '#1c2a6a'); }
      const ty = y - (n - 1) * 3 - 4;
      [[3, 6], [1, 10], [0, 12], [0, 12], [1, 10]].forEach(([o, w], j) => p.rect(x + o, ty + j, w, 1, j === 0 ? GOLD[1] : j === 4 ? GOLD[3] : GOLD[2]));
      p.rect(x + 4, ty + 1, 4, 3, GOLD[0]); p.rect(x + 3, ty + 2, 6, 1, GOLD[0]); p.set(x + 5, ty + 2, GOLD[3]); p.set(x + 6, ty + 2, GOLD[3]); p.set(x + 5, ty + 1, GOLD[3]);
      const g = (f + x) % 30; if (g < 6) p.set(x + 1 + g * 2, ty + 2 - (g > 2 ? 1 : 0), '#ffffff');
    },
  };
    return { GRAPH, INDEX, GRAD, REDPEN, ERASER, BOARD, VALE, VFR, back };
  })();
  /* eslint-enable */

  // ======================================================================== game glue
  const doc = root.document;
  const canDraw = !!(doc && doc.createElement('canvas').getContext);
  const { painter, mix } = SETS;
  const FPS = 12;
  const KEY = { h: '♥', d: '♦', s: '♠', c: '♣' }, SUIT = { '♥': 'h', '♦': 'd', '♠': 's', '♣': 'c' };
  const canvas = (w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; };
  const png = (c) => `url("${c.toDataURL('image/png')}")`;
  // The art paints one pixel at a time. A real canvas re-parses the colour on every fillRect, which made the
  // Circuit backs and felts take seconds; this stand-in writes straight into a pixel buffer and is ~10x faster.
  // It covers what the art uses: fillStyle, globalAlpha, fillRect, clearRect, save/restore/translate.
  const colours = new Map();
  let probe = null;
  function rgba(c) {
    let v = colours.get(c); if (v) return v;
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);
    if (m) { const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]; v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; }
    else { probe = probe || canvas(1, 1).getContext('2d', { willReadFrequently: true }); probe.clearRect(0, 0, 1, 1); probe.fillStyle = c; probe.fillRect(0, 0, 1, 1); const d = probe.getImageData(0, 0, 1, 1).data; v = [d[0], d[1], d[2], d[3] / 255]; }
    colours.set(c, v); return v;
  }
  function pixels(w, h) {
    const buf = new Uint8ClampedArray(w * h * 4); let tx = 0, ty = 0; const stack = [];
    const ctx = {
      fillStyle: '#000000', globalAlpha: 1,
      save() { stack.push([tx, ty, this.fillStyle, this.globalAlpha]); },
      restore() { const s = stack.pop(); if (s) { [tx, ty, this.fillStyle, this.globalAlpha] = s; } },
      translate(x, y) { tx += x; ty += y; },
      fillRect(x, y, rw, rh) { this._fill(x, y, rw, rh, false); },
      clearRect(x, y, rw, rh) { this._fill(x, y, rw, rh, true); },
      _fill(x, y, rw, rh, clear) {
        const x0 = Math.max(0, Math.round(x + tx)), y0 = Math.max(0, Math.round(y + ty));
        const x1 = Math.min(w, Math.round(x + tx + rw)), y1 = Math.min(h, Math.round(y + ty + rh));
        if (x1 <= x0 || y1 <= y0) return;
        const c = clear ? null : rgba(String(this.fillStyle)); const a = clear ? 0 : c[3] * Math.max(0, Math.min(1, this.globalAlpha));
        for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
          const i = (yy * w + xx) * 4;
          if (clear) { buf[i] = buf[i + 1] = buf[i + 2] = buf[i + 3] = 0; continue; }
          if (a >= 1) { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; continue; }
          if (a <= 0) continue;
          const da = buf[i + 3] / 255, oa = a + da * (1 - a);
          for (let k = 0; k < 3; k++) buf[i + k] = (c[k] * a + buf[i + k] * da * (1 - a)) / oa;
          buf[i + 3] = oa * 255;
        }
      },
    };
    return { ctx, canvas() { const c = canvas(w, h); c.getContext('2d').putImageData(new ImageData(buf, w, h), 0, 0); return c; } };
  }
  const S7 = Object.fromEntries(SETS.SETS.map((s) => [s.id, s]));
  const T = TOUR, N = NOTE;

  // ---------------------------------------------------------------- card backs
  // id -> { frames, draw(ctx, f) } where draw paints one 28 x 40 frame
  const BACKS = {};
  const setBack = (src, S) => ({ frames: S.frames, draw: (ctx, f) => src.back(ctx, f, S.border(f), S.drawBack) });
  for (const s of SETS.SETS) BACKS['back_c_' + s.id] = setBack(SETS, s);
  const still = (src, S, border) => ({ frames: 1, draw: (ctx) => src.back(ctx, 0, border, S.draw) });
  BACKS.back_c_night_train = still(T, T.NIGHTTRAIN, T.NIGHTTRAIN.border(0));
  BACKS.back_c_northern = still(T, T.NORTHERN, T.NORTHERN.border(0));
  BACKS.back_c_big_top = still(T, T.BIGTOP, T.BIGTOP.border(0));
  BACKS.back_c_bottle = { frames: T.BOTTLE.frames, draw: (ctx, f) => T.back(ctx, f, T.BOTTLE.border(f), T.BOTTLE.draw) };
  BACKS.back_c_souls = { frames: T.SOULS.frames, draw: (ctx, f) => T.back(ctx, f, T.SOULS.border(f), T.SOULS.draw) };
  const BOT_IDS = ['express', 'galleon', 'desert', 'frost', 'carnival', 'lighthouse', 'hell'];
  BOTS.BOTBACKS.forEach((B, i) => { BACKS['back_c_bot_' + BOT_IDS[i]] = { frames: B.frames, draw: (ctx, f) => BOTS.back(ctx, f, B.border(f), B.draw) }; });
  BACKS.back_c_graph = still(N, N.GRAPH, N.GRAPH.border);
  BACKS.back_c_index = still(N, N.INDEX, N.INDEX.border);
  BACKS.back_c_graduate = still(N, N.GRAD, N.GRAD.border);
  BACKS.back_c_vale = { frames: N.VFR, draw: (ctx, f) => N.back(ctx, f, N.VALE.border(f), N.VALE.draw) };

  const backCache = {}, sheetCache = {};
  function backSheet(id) {
    if (sheetCache[id]) return sheetCache[id];
    const B = BACKS[id], P = pixels(28 * B.frames, 40);
    for (let f = 0; f < B.frames; f++) { P.ctx.save(); P.ctx.translate(f * 28, 0); B.draw(P.ctx, f); P.ctx.restore(); }
    return (sheetCache[id] = P.canvas());
  }
  function back(id) {
    const B = BACKS[id]; if (!B || !canDraw) return null;
    return backCache[id] || (backCache[id] = { url: png(backSheet(id)), frames: B.frames, dur: +(B.frames / FPS).toFixed(2) });
  }

  // ---------------------------------------------------------------- card faces
  // id -> { S (card/edge/paper, suit, ace), frames of the ace loop, tick (Red Pen marks every card but the ace) }
  const FACES = {};
  for (const s of SETS.SETS) FACES['face_c_' + s.id] = { S: s, src: SETS, frames: s.frames };
  FACES.face_c_souls = { S: T.SOULS, src: T, frames: T.SOULS.frames };
  FACES.face_c_vale = { S: N.VALE, src: N, frames: N.VFR };
  FACES.face_c_redpen = { S: N.REDPEN, src: N, frames: 1, tick: true };

  /** The 28 x 40 card face without rank and pip: edge, paper colour and the set's paper marks. */
  function paper(F, tick) {
    const P = pixels(28, 40), ctx = P.ctx;
    ctx.fillStyle = F.S.face.edge; ctx.fillRect(1, 0, 26, 40); ctx.fillRect(0, 1, 28, 38);
    ctx.fillStyle = F.S.face.card; ctx.fillRect(1, 1, 26, 38);
    if (F.S.face.paper) F.S.face.paper(painter(ctx, 28, 40), 0);
    if (tick && F.S.tick) F.S.tick(painter(ctx, 28, 40));
    return png(P.canvas());
  }
  // a still suit (frame 0) as an 11 x 11 SVG, same shape as PixelSprites.suit, with the set's own colours
  const suitCache = {};
  function suitFor(s, faceId) {
    const F = FACES[faceId], k = SUIT[s]; if (!F || !k || !canDraw) return null;
    const key = faceId + s; if (suitCache[key]) return suitCache[key];
    const c = canvas(11, 11), ctx = c.getContext('2d');
    F.S.suit(painter(ctx, 11, 11), 0, k, k === 'h' || k === 'd');
    const d = ctx.getImageData(0, 0, 11, 11).data; let r = '';
    for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
      const i = (y * 11 + x) * 4; if (d[i + 3] < 8) continue;
      const hex = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${hex}"${d[i + 3] < 250 ? ` fill-opacity="${(d[i + 3] / 255).toFixed(2)}"` : ''}/>`;
    }
    return (suitCache[key] = `<svg class="px-suit fx-suit" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`);
  }
  const faceDone = {};
  let faceStyle = null;
  function faceCss(faceId) {
    const F = FACES[faceId]; if (!F || faceDone[faceId] || !canDraw) return '';
    faceDone[faceId] = true;
    const fc = F.S.face, both = (sfx) => `html[data-cos-face="${faceId}"] .card:not(.back)${sfx}, .cos-sw-faces.cos-sw-faces[data-face="${faceId}"] .card${sfx}`;
    const vars = `--card: ${fc.card}; --card-ink: #20202a; --card-red: #d8323a; --card-edge: ${fc.edge};`;
    let css = `html[data-cos-face="${faceId}"], .cos-sw-faces.cos-sw-faces[data-face="${faceId}"] { ${vars} }
${both('')} { background: ${paper(F, false)} 0 0 / 100% 100% no-repeat, ${fc.card}; box-shadow: none; image-rendering: pixelated; }\n`;
    if (F.tick) css += `${both(':not([aria-label^="A"])')} { background-image: ${paper(F, true)}; }\n`;
    for (const s of Object.keys(SUIT)) {
      const k = SUIT[s], P = pixels(18 * F.frames, 22);
      for (let f = 0; f < F.frames; f++) F.S.ace(painter(P.ctx, 18, 22, f * 18, 0), f, k);
      const c = P.canvas();
      const sel = (sfx) => `html[data-cos-face="${faceId}"] .card[aria-label="A${s}"]${sfx}, .cos-sw-faces.cos-sw-faces[data-face="${faceId}"] .card[aria-label="A${s}"]${sfx}`;
      css += `${sel(' .pip')} { visibility: hidden; }
${sel('::before')} { content: ""; background-image: ${png(c)}; background-size: ${F.frames * 100}% 100%; animation-duration: ${(F.frames / FPS).toFixed(2)}s; animation-timing-function: steps(${F.frames}, jump-none);${F.frames > 1 ? '' : ' animation-name: none;'} }\n`;
    }
    return css;
  }
  function addFace(faceId) {
    const css = faceCss(faceId); if (!css) return;
    if (!faceStyle) { faceStyle = doc.createElement('style'); faceStyle.id = 'circuitfx-face-style'; doc.head.appendChild(faceStyle); }
    faceStyle.textContent += css;
  }
  const PX = root.PixelSprites;
  if (PX) {
    const prevSuit = PX.suit;   // already wrapped by js/cardfx.js
    PX.suit = function (s, faceId) {
      const face = faceId === undefined ? (doc && doc.documentElement.dataset.cosFace) : faceId;
      return suitFor(s, face) || prevSuit.call(this, s, faceId);
    };
  }
  if (doc) {
    const sync = () => addFace(doc.documentElement.dataset.cosFace);
    doc.addEventListener('cosmetics:change', sync);
    const later = root.requestIdleCallback ? (fn) => root.requestIdleCallback(fn, { timeout: 1500 }) : (fn) => setTimeout(fn, 500);
    const queue = Object.keys(FACES);
    const step = () => { const id = queue.shift(); if (!id) return; addFace(id); later(step); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', () => { sync(); later(step); }); else { sync(); later(step); }
  }

  // ---------------------------------------------------------------- felts
  // drawn at 150 x 60 for the table (stretched to it) and 40 x 28 for the locker, as sprite strips
  const FELTS = {};
  for (const s of SETS.SETS) FELTS['felt_c_' + s.id] = { F: s.felt, frames: s.frames };
  FELTS.felt_c_dune_sea = { F: T.DUNESEA, frames: 1 };
  FELTS.felt_c_center_ring = { F: T.CENTERRING, frames: 1 };
  FELTS.felt_c_souls = { F: T.SOULS.felt, frames: T.SOULS.frames };
  FELTS.felt_c_chalkboard = { F: N.BOARD, frames: 1, line: '#e8f0e4' };
  FELTS.felt_c_vale = { F: N.VALE.felt, frames: N.VFR, line: '#ffd75e' };
  const MAXF = 40;   // sampled frames per felt strip
  function strip(E, w, h) {
    const n = Math.min(E.frames, MAXF), step = E.frames / n;
    const P = pixels(w * n, h);
    for (let i = 0; i < n; i++) E.F.draw(painter(P.ctx, w, h, i * w, 0), w, h, Math.round(i * step));
    return { c: P.canvas(), n };
  }
  const feltCache = {};
  let feltStyle = null;
  function felt(id) {
    const E = FELTS[id]; if (!E || !canDraw) return null;
    if (feltCache[id]) return feltCache[id];
    const small = strip(E, 40, 28);
    const d = small.c.getContext('2d').getImageData(0, 0, 40, 28).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4, avg = '#' + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
    const line = E.line || (E.F.line && E.F.line[0] === '#' ? E.F.line : mix(avg, '#ffffff', 0.6)), rail = E.F.rail || '#2a2a33';
    const vars = { '--felt': avg, '--felt-dot': avg, '--felt-dark': mix(avg, '#000000', 0.35), '--felt-line': line,
      '--rail': rail, '--rail-light': mix(rail, '#ffffff', 0.25), '--rail-dark': mix(rail, '#000000', 0.4) };
    const dur = (E.frames / FPS).toFixed(2);
    const rule = (sel, s) => `${sel} { background: ${png(s.c)} 0 0 / ${s.n * 100}% 100% no-repeat; image-rendering: pixelated;${s.n > 1 ? ` animation: circuitfx-felt ${dur}s steps(${s.n}, jump-none) infinite;` : ''} }\n`;
    if (!feltStyle) { feltStyle = doc.createElement('style'); feltStyle.id = 'circuitfx-felt-style'; feltStyle.textContent = '@keyframes circuitfx-felt { from { background-position-x: 0; } to { background-position-x: 100%; } }\n@media (prefers-reduced-motion: reduce) { html[data-cos-felt] .table, .cos-sw-felt { animation: none !important; } }\n'; doc.head.appendChild(feltStyle); }
    feltStyle.textContent += rule(`.cos-sw-felt[data-felt="${id}"]`, small);
    return (feltCache[id] = { vars, table: () => { if (!E.big) { E.big = true; feltStyle.textContent += rule(`html[data-cos-felt="${id}"] .table`, strip(E, 150, 60)); } } });
  }

  // ---------------------------------------------------------------- chips
  // The game's chips are 14 x 14 and seen from above: the denomination colour stays, the set gives the ring,
  // the edge stripes and the inlay. Animated sets spin their stripes through three colours (cosmetics.css).
  const CHIPS = {
    chips_c_seven: { P: S7.seven.chips.P, spin: ['#5af2ff', '#ffd75e', '#c069f0'] },
    chips_c_satan: { P: S7.satan.chips.P, spin: ['#fff3c0', '#ff9a3a', '#e0401a'] },
    chips_c_strange: { P: S7.strange.chips.P, spin: ['#d8f0e8', '#9af0e0', '#5a8a80'] },
    chips_c_lastcall: { P: S7.lastcall.chips.P, spin: ['#ff4a9a', '#5af2ff', '#ffffff'] },
    chips_c_ticket: { P: S7.ticket.chips.P, spin: ['#fff3c0', '#ffd75e', '#c8901a'] },
    chips_c_camp: { P: S7.camp.chips.P, spin: ['#ffd75e', '#ff6a1a', '#8a2a10'] },
    chips_c_doubloons: { P: T.DOUBLOONS },
    chips_c_frostbite: { P: T.FROSTBITE },
    chips_c_sea_glass: { per: T.SEAGLASS.per, spin: ['#ffffff', '#c8f0e0', '#7ac8a0'] },
    chips_c_souls: { P: { body: '#2a1a18', dark: '#120808', edge: '#ff6a1a', inlay: '#c8c0e8' }, spin: ['#ffb040', '#ff6a1a', '#8a2a10'] },
    chips_c_eraser: { P: { body: '#f29aaa', dark: '#c86a7c', edge: '#fbd0d8', inlay: '#c0d0f4' }, half: { body: '#7a9ae0', dark: '#4a68b0' } },
    chips_c_vale: { P: { body: '#e8b438', dark: '#8a5a10', edge: '#ffffff', inlay: '#fff6d0' }, spin: ['#a8141e', '#ffffff', '#3a4a9a'] },
  };
  const DENOMS = [5, 25, 100, 500, 1000];
  const CN = 14;
  const cells = (() => { const rows = [], c = (CN - 1) / 2;
    for (let y = 0; y < CN; y++) { const row = []; for (let x = 0; x < CN; x++) {
      const dx = x - c, dy = y - c, r = Math.sqrt(dx * dx + dy * dy), a = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
      row.push(r > 6.9 ? null : r > 6.0 ? ['o'] : r > 4.6 ? (Math.floor(a / 45) % 2 === 0 ? ['w', Math.floor(a / 30) % 3] : ['m']) : r > 3.6 ? ['i'] : ['m']);
    } rows.push(row); } return rows; })();
  const chipCache = {};
  function chip(id, value) {
    const C = CHIPS[id]; if (!C) return null;
    const key = id + ':' + value; if (chipCache[key]) return chipCache[key];
    const base = (PX && PX.CHIP_COLORS && (PX.CHIP_COLORS[value] || PX.CHIP_COLORS[5])) || ['#d8323a', '#7a141a', '#ff8a8f'];
    const P = C.per ? C.per(Math.max(0, DENOMS.indexOf(+value))) : C.P;
    const fills = (x) => { const Q = C.half && x >= 7 ? Object.assign({}, P, C.half) : P;
      return { o: Q.dark, m: mix(base[0], Q.body, 0.55), i: mix(base[2], Q.inlay, 0.5), w: P.edge }; };
    let r = '';
    cells.forEach((row, y) => row.forEach((cell, x) => {
      if (!cell) return;
      if (cell[0] === 'w' && C.spin) r += `<rect class="cos-s${cell[1]}" x="${x}" y="${y}" width="1" height="1" fill="${C.spin[0]}"/>`;
      else r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fills(x)[cell[0]]}"/>`;
    }));
    const vars = C.spin ? ` style="--sp0:${C.spin[0]};--sp1:${C.spin[1]};--sp2:${C.spin[2]}"` : '';
    return (chipCache[key] = `<svg class="px-chip${C.spin ? ' cos-chip-spin' : ''}"${vars} viewBox="0 0 ${CN} ${CN}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`);
  }

  // ---------------------------------------------------------------- what unlocks what
  // Tournament wins and set achievements unlock through js/achievements.js (`by`). The secret players' backs unlock
  // the first time you meet them, and the Notebook (Study) items when you pass that lesson's exam (B or better):
  // both read the saved game straight from storage, so they work before the Circuit or the Notebook are opened.
  let progCache = null, progAt = 0;
  function progress() {
    const now = Date.now();
    if (!progCache || now - progAt > 300) { progCache = root.Modes && root.Modes.load ? root.Modes.load() : {}; progAt = now; }
    return progCache;
  }
  const met = (tour) => () => { const c = progress().circuit; return !!(c && c.met && c.met[tour]); };
  const passed = (k) => () => { const n = progress().notebook; const b = n && n.best && n.best[k]; return typeof b === 'number' && b >= 90; };
  const LESSON = ['Lesson 1, Hard totals', 'Lesson 2, Soft hands', 'Lesson 3, Pairs', 'Lesson 4, Doubling', 'Lesson 5, Insurance', 'Lesson 6, Running count', 'Lesson 7, True count', 'Lesson 8, Final exam'];
  const study = (k) => ({ rarity: 'study', unlock: passed(k), how: `Practice Notebook: pass the ${LESSON[k].replace(/^Lesson \d, /, '')} exam (${LESSON[k].split(',')[0]}) with a B or better.` });

  const ITEMS = [];
  const add = (ids, o) => ids.forEach(([id, type, name, extra]) => ITEMS.push(Object.assign({ id, type, name }, o, extra || {})));
  // the six Circuit secret sets
  const SET_BY = { seven: 'circuit_seven', satan: 'circuit_satan', strange: 'circuit_strange', lastcall: 'circuit_lastcall', ticket: 'circuit_all', camp: 'circuit_legend' };
  for (const s of SETS.SETS) {
    const o = { rarity: s.rarity, by: SET_BY[s.id], animated: true, set: s.name };
    add([['back_c_' + s.id, 'back', s.name], ['felt_c_' + s.id, 'felt', s.name], ['chips_c_' + s.id, 'chips', s.name], ['face_c_' + s.id, 'face', s.name]], o);
    add([['title_c_' + s.id, 'title', s.title]], { rarity: s.rarity, by: SET_BY[s.id], animated: true });
  }
  // tournament rewards (first win)
  add([['back_c_night_train', 'back', 'Night Train']], { rarity: 'rare', by: 'win_express' });
  add([['chips_c_doubloons', 'chips', 'Doubloons']], { rarity: 'rare', by: 'win_galleon' });
  add([['felt_c_dune_sea', 'felt', 'Dune Sea']], { rarity: 'epic', by: 'win_desert' });
  add([['back_c_northern', 'back', 'Northern Lights'], ['chips_c_frostbite', 'chips', 'Frostbite']], { rarity: 'epic', by: 'win_frost' });
  add([['back_c_big_top', 'back', 'Big Top'], ['felt_c_center_ring', 'felt', 'Center Ring'], ['title_c_ringleader', 'title', 'Ringleader']], { rarity: 'epic', by: 'win_carnival' });
  add([['back_c_bottle', 'back', 'Message in a Bottle'], ['chips_c_sea_glass', 'chips', 'Sea Glass'], ['title_c_lightkeeper', 'title', 'Lightkeeper']], { rarity: 'legendary', by: 'win_lighthouse', animated: true });
  add([['back_c_souls', 'back', 'Lost Souls'], ['felt_c_souls', 'felt', 'Lost Souls'], ['chips_c_souls', 'chips', 'Lost Souls'], ['face_c_souls', 'face', 'Lost Souls']], { rarity: 'legendary', by: 'win_hell', animated: true, set: 'Lost Souls' });
  add([['title_c_hellraiser', 'title', 'Hellraiser']], { rarity: 'legendary', by: 'win_hell', animated: true });
  // event titles
  [['train', 'All Aboard'], ['galleon', 'Old Salt'], ['desert', 'Sandwalker'], ['frost', 'Snowbound'], ['carnival', 'Front Row'], ['lighthouse', 'Weather Eye'], ['inferno', 'Hellbound']]
    .forEach(([sc, name]) => add([['title_c_seen_' + sc, 'title', name]], { rarity: 'rare', by: 'seen_circuit_' + sc }));
  // the secret players' card backs
  const BOT_WHO = ['Mr. Nobody', 'The Drowned Gambler', 'The Mirage', 'The Yeti', 'The Faceless', 'The Last Keeper', 'The Fallen Angel'];
  BOTS.BOTBACKS.forEach((B, i) => add([['back_c_bot_' + BOT_IDS[i], 'back', B.name]], { rarity: 'secret', animated: true, secret: true, unlock: met(BOT_IDS[i]),
    who: BOT_WHO[i], how: `Meet the secret player of ${B.place.startsWith('The ') ? B.place : 'the ' + B.place}.` }));
  // Practice Notebook (Study)
  add([['back_c_graph', 'back', 'Graph Paper', study(0)], ['chips_c_eraser', 'chips', 'Eraser', study(1)], ['back_c_index', 'back', 'Index Card', study(2)],
    ['face_c_redpen', 'face', 'Red Pen', study(3)], ['title_c_uninsured', 'title', 'Uninsured', study(4)], ['title_c_card_counter', 'title', 'Card Counter', study(5)],
    ['felt_c_chalkboard', 'felt', 'Chalkboard', study(6)], ['back_c_graduate', 'back', 'Graduate', study(7)], ['title_c_graduate', 'title', 'Graduate', study(7)]], {});
  // Valedictorian: 100% on every exam
  add([['back_c_vale', 'back', 'Valedictorian'], ['felt_c_vale', 'felt', 'Valedictorian'], ['chips_c_vale', 'chips', 'Valedictorian'], ['face_c_vale', 'face', 'Valedictorian']], { rarity: 'legendary', by: 'valedictorian', animated: true, set: 'Valedictorian' });
  add([['title_c_vale', 'title', 'Valedictorian']], { rarity: 'legendary', by: 'valedictorian', animated: true });

  // ---------------------------------------------------------------- achievement icons (16 x 16, cut from the art)
  // [id, back id, crop x, crop y] for the animated backs; a few are drawn straight from the art.
  const ICON_CROP = {
    win_express: ['back_c_night_train', 6, 10], win_frost: ['back_c_northern', 6, 18], win_carnival: ['back_c_big_top', 6, 9],
    win_lighthouse: ['back_c_bottle', 7, 18], win_hell: ['back_c_souls', 6, 6],
    circuit_seven: ['back_c_seven', 6, 8], circuit_satan: ['back_c_satan', 6, 8], circuit_strange: ['back_c_strange', 6, 12],
    circuit_lastcall: ['back_c_lastcall', 6, 5], circuit_all: ['back_c_ticket', 6, 12], circuit_legend: ['back_c_camp', 6, 16],
    valedictorian: ['back_c_vale', 6, 6],
  };
  const ICON_DRAW = {
    win_galleon: (p) => { p.rect(0, 0, 16, 16, '#0a2a3a'); T.chipS(p, 2, 12, 3, T.DOUBLOONS, 0, 0); },
    win_desert: (p) => T.DUNESEA.draw(p, 16, 16),
  };
  const iconCache = {};
  function icon(id) {
    if (iconCache[id] || !canDraw) return iconCache[id] || null;
    if (ICON_DRAW[id]) { const P = pixels(16, 16); ICON_DRAW[id](painter(P.ctx, 16, 16)); return (iconCache[id] = { url: png(P.canvas()), frames: 1, dur: 1 }); }
    const crop = ICON_CROP[id]; if (!crop) return null;
    const B = BACKS[crop[0]], n = Math.min(B.frames, 24), step = B.frames / n, sheet = backSheet(crop[0]);
    const c = canvas(16 * n, 16), ctx = c.getContext('2d');
    for (let i = 0; i < n; i++) ctx.drawImage(sheet, Math.round(i * step) * 28 + crop[1], crop[2], 16, 16, i * 16, 0, 16, 16);
    return (iconCache[id] = { url: png(c), frames: n, dur: +(B.frames / FPS).toFixed(2) });
  }

  root.CircuitFX = {
    /** Catalogue entries for js/cosmetics.js. Items with `unlock` decide for themselves; `how` says how. */
    items: ITEMS,
    /** { url, frames, dur } for a card back, or null. */
    back,
    hasBack: (id) => !!BACKS[id],
    /** Felt: { vars } (and its CSS is injected), or null. */
    felt,
    /** A 14 x 14 chip SVG for a chip set, or null. */
    chip,
    hasFace: (id) => !!FACES[id],
    suit: suitFor,
    /** Achievement icon { url, frames, dur } cut from the art, or null. */
    icon,
    pending: () => Object.keys(FACES).filter((id) => !faceDone[id]).length,
  };
})(typeof window !== 'undefined' ? window : globalThis);
