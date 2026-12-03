(function () {
  'use strict';
  const { W, H, BW, wallY, wallScale, sideCols, wallBand, wallLine, floor3d, hash, ease, shaft, vignette, ring, rng } = HD;
  const C = { r0: '#0e0504', r1: '#1a0907', r2: '#240d0a', r3: '#30140e', r4: '#3e1c14', l0: '#7a1a06', l1: '#c8380c', l2: '#ff6a1a', l3: '#ffb020', l4: '#ffe08a', soul: '#d8ecff' };
  // the breach in the back wall: half-width per row
  const hw = (y) => { if (y < 8.5 || y > 41.5) return 0; const e = 1 - ((y - 26) / 16) ** 2; if (e <= 0) return 0; return Math.max(0, 41 * Math.pow(e, 0.3) - 6 * hash(Math.floor(y), 11) - 2.5 * hash(Math.round(y * 2), 5)); };
  const inBreach = (x, y) => Math.abs(x + 0.25 - 96) < hw(y);
  function soul(p, x, y, s, c, o, pose, ph) {
    // a pale see-through figure: head, hunched shoulders, robe fading into a wisp
    p.disc(x, y - 5.2 * s, 0.9 * s + 0.2, c, o);
    p.rect(x - 0.9 * s, y - 4.2 * s, 1.8 * s + 0.5, 2.6 * s, c, o * 0.85);
    p.rect(x - 0.6 * s, y - 1.6 * s, 1.2 * s + 0.5, 1.2 * s, c, o * 0.6);
    p.rect(x - 0.3 * s + (ph ? 0.5 : 0), y - 0.4 * s, 0.6 * s + 0.5, 0.8 * s, c, o * 0.35);
    p.hp(x - 0.4 * s, y - 5.3 * s, '#20283a', o); p.hp(x + 0.4 * s, y - 5.3 * s, '#20283a', o);
    if (pose === 1) { p.rect(x - 1.6 * s, y - 7 * s, 0.5 * s + 0.2, 3 * s, c, o * 0.8); p.rect(x + 1.2 * s, y - 7 * s, 0.5 * s + 0.2, 3 * s, c, o * 0.8); }
    else if (pose === 2) p.rect(x - 1.4 * s, y - 3.5 * s, 0.5 * s + 0.2, 1.8 * s, c, o * 0.7);
    else p.rect(x + 1 * s, y - 3.6 * s + (ph ? 0.5 : 0), 0.5 * s + 0.2, 1.8 * s, c, o * 0.7);
  }
  // ---- a big screaming soul with a wispy tail (used by the escape event)
  function soulBig(p, x, y, s, o, arms, t) {
    p.disc(x, y - 2 * s, 3.2 * s, '#cfe4ff', 0.08 * o);
    for (let j = 0; j < 10; j++) p.disc(x + Math.sin(t * 5 + j * 0.7) * j * 0.12 * s, y + j * 0.45 * s, Math.max(0.3, (1.15 - j * 0.1) * s), '#cfe4ff', o * (0.7 - j * 0.06));
    p.ell(x, y - 1 * s, 1.3 * s, 1.7 * s, '#e8f2ff', o * 0.88);
    const ay = arms === 'up' ? -4.6 : arms === 'grab' ? -4 : -2.2, ax = arms === 'out' ? 2.6 : 1.7;
    [-1, 1].forEach((d) => { p.line(x + d * 0.9 * s, y - 2 * s, x + d * ax * s, y + ay * s, '#e8f2ff', o * 0.85, Math.max(0.5, 0.45 * s)); p.disc(x + d * ax * s, y + ay * s, 0.4 * s, '#f4f8ff', o); });
    p.disc(x, y - 3.5 * s, 1.1 * s, '#f4f8ff', o);
    p.ell(x - 0.45 * s, y - 3.7 * s, 0.22 * s + 0.15, 0.35 * s, '#141826', o); p.ell(x + 0.45 * s, y - 3.7 * s, 0.22 * s + 0.15, 0.35 * s, '#141826', o);
    p.ell(x, y - 2.95 * s, 0.25 * s + 0.1, 0.4 * s, '#141826', o);
  }
  function chain(p, x0, y0, x1, y1, o) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) { const u = i / n; const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; p.rect(x - 0.5, y - 0.5, i % 2 ? 1 : 0.5, i % 2 ? 0.5 : 1, i % 2 ? '#ff8a3a' : '#a8321a', o); }
    p.line(x1, y1, x1 + 1, y1 + 1.5, '#ffb060', o, 0.5); p.line(x1 + 1, y1 + 1.5, x1 - 0.5, y1 + 2.5, '#ffb060', o, 0.5);
  }
  function escape(p, k, t) {
    const L = (a, b, u) => a + (b - a) * u, sm = (u) => u * u * (3 - 2 * u);
    let x, y, s, arms = 'up', o = 0.95;
    if (k < 0.25) { const u = sm(k / 0.25); x = L(70, 57.5, u); y = L(39, 33, u); s = L(0.8, 1.5, u); }
    else if (k < 0.4) { const u = (k - 0.25) / 0.15; x = 57.5; y = L(34, 29.5, sm(u)) + Math.sin(u * 20) * 0.3; s = 1.5; arms = 'grab'; }
    else if (k < 0.62) { const u = sm((k - 0.4) / 0.22); x = L(57, 40, u); y = L(29.5, 34, u) + Math.sin(t * 3) * 0.6; s = L(1.5, 2.3, u); arms = 'out'; }
    else if (k < 0.7) { x = 40 + Math.sin(t * 40) * 0.3; y = 34; s = 2.3; arms = 'up'; }
    else if (k < 0.88) { const u = sm((k - 0.7) / 0.18); x = L(40, 61, u); y = L(34, 30, u); s = L(2.3, 0.9, u); arms = 'up'; o = 0.95 - u * 0.4; }
    else { x = null; }
    if (x != null) soulBig(p, x, y, s, o, arms, t);
    if (k >= 0.25 && k < 0.42) { p.hp(55.5, 30.5, '#ffffff'); p.hp(59.5, 30.5, '#ffffff'); }
    if (k > 0.6 && k < 0.88) { const u = Math.min(1, (k - 0.6) / 0.08); const tx = x == null ? 61 : x, ty = x == null ? 30 : y - 2 * s; chain(p, 61, 30, L(61, tx, u), L(30, ty, u), 1); }
    if (k > 0.86) { const u = (k - 0.86) / 0.14; for (let i = 0; i < 14; i++) { const a = i * 0.45; p.disc(61 + Math.cos(a) * u * 7, 30 - Math.sin(a) * u * 5 + u * u * 4, 0.6, i % 2 ? C.l3 : C.l4, 1 - u); } ring(p, 61, 30, 1 + u * 5, '#ffffff', 0.6 * (1 - u)); }
  }
  // ---- Gates Open: the far gates swing wide, light floods the plain, the souls are drawn in, then the gates slam shut
  function gates(p, k, t, st) {
    const gx = 72;
    const open = k < 0.15 ? 0 : k < 0.32 ? (k - 0.15) / 0.17 : k < 0.8 ? 1 : k < 0.86 ? 1 - (k - 0.8) / 0.06 : 0;
    const light = k < 0.15 ? k / 0.15 * 0.3 : k < 0.86 ? Math.max(0.3, open) : Math.max(0, 1 - (k - 0.86) / 0.06);
    st.pull = k > 0.3 && k < 0.84 ? Math.min(1, (k - 0.3) / 0.4) : k >= 0.84 ? Math.max(0, 1 - (k - 0.84) / 0.04) : 0;
    st.glow = light;
    // light spilling across the plain and fanning up the sky (inside the breach)
    if (open > 0) {
      for (let r = 0; r < 11; r++) { const a = Math.PI * (0.95 + r * 0.11); const ln = 70 * open; for (let d = 4; d < ln; d += 0.5) { const x = gx + Math.cos(a) * d, y = 24 + Math.sin(a) * d * 0.7; if (!inBreach(x, y)) continue; p.rect(x, y, 0.5, 0.5, r % 2 ? '#fff4c8' : '#ffd75e', (r % 2 ? 0.4 : 0.25) * open * (1 - d / ln)); } }
      p.ell(gx, 33, 26 * open, 4 * open, '#fff4c8', 0.18 * open); p.ell(gx, 32, 12 * open, 2 * open, '#ffffff', 0.18 * open);
    }
    // the gateway: the two barred doors part and white light fills the gap
    const arch = (y) => (y < 20 ? 6 * Math.sqrt(Math.max(0, 1 - ((20 - y) / 4) ** 2)) : 6);
    const gap = 6 * open;
    for (let y = 16; y < 30; y += 0.5) {
      const w = arch(y); const half = Math.min(w, gap);
      if (half > 0) { p.rect(gx - half, y, 2 * half, 0.5, y < 21 ? '#ffffff' : y < 26 ? '#fff4c8' : '#ffd75e'); }
      if (w > half) { const dw = w - half; [gx - w, gx + half].forEach((x0) => { p.rect(x0, y, dw, 0.5, '#140606'); if (y === 21 || y === 26) p.rect(x0, y, dw, 0.5, '#3a1a14'); if ((y === 21 || y === 26) && dw > 1) { p.hp(x0 + 0.5, y, '#8a4a30'); p.hp(x0 + dw - 1, y, '#8a4a30'); } p.hp(x0, y, '#2a100c'); }); if (half > 0) { p.rect(gx - half - 0.5, y, 0.5, 0.5, '#ff8a3a'); p.rect(gx + half, y, 0.5, 0.5, '#ff8a3a'); } else if (light > 0) p.rect(gx - 0.25, y, 0.5, 0.5, '#ffd75e', Math.min(1, light * 2)); }
    }
    if (open > 0) { p.disc(gx, 22, 2 + open * 3, '#ffffff', 0.3 * open); for (let i = 0; i < 10; i++) { const u = ((t * 0.6 + i * 0.1) % 1); p.hp(gx - 4 + i * 0.9, 30 - u * 14, '#ffffff', open * (1 - u)); } }
  }
  const INFERNO = {
    id: 'f-inferno', name: 'The Inferno', stop: 7, place: 'Lake of Fire',
    pitch: 'The last stop. The table stands on a basalt island in a lake of lava. The cave wall behind Mr. Scratch has been torn open, and through the breach you see the plains of Hell, where lost souls walk in endless lines towards the Gates.',
    looks: [
      ['Room', 'A casino hall of polished obsidian panels framed in gold, with a coffered black-and-gold ceiling and violet hellfire torches. Its back wall has been smashed open (broken panels, rubble, a glowing edge), so the orange Hell outside reads clearly apart from the cold, built room. Small breaches in the side panels where pale hands reach through, a hanging cage. No machines.'],
      ['Behind the wall', 'A burning red sky with ash clouds and a black sun, jagged mountains in three layers, rivers of lava winding across the plain, the Gates of Hell between two towers far away, and long lines of lost souls walking towards them, some stopping to raise their arms.'],
      ['Floor', 'A lava lake with drifting black crust plates and bright cracks around a basalt island. The island is black and crimson marble with a gold border.'],
      ['Corners', 'A heap of skulls with melted candles on the left. On the right a broken pillar with a horned brazier burning.'],
      ['Ambient', 'Souls walking, lava bubbling and crust drifting, lavafalls pouring, embers and ash rising, heat haze, chains and cage swaying, the gate glow breathing, hands reaching.'],
      ['Table', 'Obsidian felt with red print, charred iron rail.'],
    ],
    felt: { felt: '#3a0812', line: '#c9a24a' }, rail: { rail: '#18121e', light: '#3a2e48', dark: '#07060a', metal: '#c9a24a' }, cardBack: '#7a0a0a',
    dealer: HD.SCRATCH({}), dealerNote: 'Mr. Scratch. Charming, patient, and he has never once lost the last hand.',
    events: [
      { name: 'Lava geyser', dur: 2800, shake: true,
        bg(p, k) { const h = k < 0.25 ? (k / 0.25) * 44 : k < 0.7 ? 44 + Math.sin(k * 60) : 44 * (1 - (k - 0.7) / 0.3); const x = 172, base = 60; for (let y = 0; y < h; y += 0.5) { const w = 2.5 + Math.sin(y * 0.8 + k * 30) * 0.6; p.rect(x - w, base - y, 2 * w, 0.5, C.l2); p.rect(x - w * 0.6, base - y, w * 1.2, 0.5, C.l3); p.rect(x - w * 0.25, base - y, w * 0.5, 0.5, C.l4); } if (h > 4) { p.disc(x, base - h, 4.5, '#ff8a2a'); p.disc(x, base - h, 3, C.l4); } for (let i = 0; i < 16; i++) { const s = (k * 3 + i * 0.07) % 1; p.disc(x + (i - 8) * s * 3, base - h + s * s * 56, 0.8, i % 2 ? C.l3 : C.l4); } },
        fg(p, k) { p.rect(0, 0, W, H, '#ff6a1a', 0.16 * Math.sin(k * Math.PI)); } },
      { name: 'A soul tries to escape', dur: 6500, bg(p, k, st, t) { escape(p, k, t); }, fg(p, k) { if (k > 0.86 && k < 0.95) p.rect(0, 0, W, H, '#ff6a1a', 0.12); } },
      { name: 'A rock falls from the wall', dur: 2600, shake: true,
        bg(p, k) { if (k < 0.45) { const u = k / 0.45; const x = 64 - u * 32, y = 12 + u * u * 42; p.disc(x, y, 2.5, C.r4); p.disc(x - 0.5, y - 0.5, 1.6, '#4a241a'); p.rect(x - 2, y - 2.5, 4, 0.5, C.l2, 0.8); for (let i = 0; i < 4; i++) p.hp(x + 1 + i, y - 2 - i * 1.5, C.l3, 0.7); } else { const u = (k - 0.45) / 0.55; for (let i = 0; i < 14; i++) { const a = Math.PI * (0.08 + i * 0.065); p.disc(32 + Math.cos(a) * u * 16, 54 - Math.sin(a) * u * 18 + u * u * 16, 0.9, i % 2 ? C.l3 : C.l4, 1 - u); } ring(p, 32, 55, 2 + u * 8, C.l4, 0.8 * (1 - u)); } } },
      { name: 'Gates Open', secret: true, dur: 9000, shake: true, shakeUntil: 0.15, shakeAmp: 0.6,
        bg(p, k, st, t) { gates(p, k, t, st); }, fg(p, k) { const f = k > 0.2 && k < 0.84 ? 0.1 : 0; p.rect(0, 0, W, H, '#fff8e8', f + (k > 0.86 && k < 0.9 ? 0.35 : 0)); },
        end(st) { st.pull = 0; st.glow = 0; } },
    ],
    room(p, st) {
      p.rect(0, 0, W, H, C.r0);
      // ---- beyond the breach: sky, black sun, ash clouds, mountains, lava rivers, gates
      p.vgrad(48, 6, 96, 25, ['#160303', '#220505', '#320907', '#480e08', '#661608', '#8a220a', '#b4340c', '#d84a10']);
      p.disc(118, 14, 5.5, '#ff8a2a', 0.5); p.disc(118, 14, 4.5, '#ffb020'); p.disc(118, 14, 4, '#080202'); p.hp(115, 12, '#3a0a04');
      for (let i = 0; i < 22; i++) { const x = 50 + hash(i, 1) * 92, y = 8 + hash(i, 2) * 10; p.ell(x, y, 5 + hash(i, 3) * 6, 0.8 + hash(i, 4), i % 3 ? '#2a0806' : '#3a0c08', 0.85); p.rect(x - 4, y + 1, 8, 0.5, '#7a1a08', 0.5); }
      const ridge = (base, amp, f, c, rim, seed) => { for (let x = 48; x < 144; x += 0.5) { const h = amp * (0.5 + 0.5 * Math.sin(x * f + seed)) + amp * 0.6 * hash(Math.floor(x / 2.5), seed) + 1; p.rect(x, base - h, 0.5, h + 14, c); if (rim) p.hp(x, base - h, rim); } };
      ridge(26, 6, 0.09, '#3a0c08', '#8a2a0c', 3); ridge(29, 4, 0.17, '#2a0806', '#6a1a08', 7);
      // gates between two towers
      { const gx = 72; [gx - 9, gx + 6].forEach((tx) => { p.rect(tx, 13, 3, 17, '#0a0303'); p.rect(tx - 0.5, 12, 4, 1.5, '#0a0303'); p.rect(tx - 0.5, 11, 1, 1, '#0a0303'); p.rect(tx + 1, 11, 1, 1, '#0a0303'); p.rect(tx + 2.5, 11, 1, 1, '#0a0303'); p.hp(tx + 1, 17, '#ff6a1a'); p.hp(tx + 1.5, 22, '#ff6a1a'); });
        for (let y = 16; y < 30; y += 0.5) { const w = y < 20 ? 6 * Math.sqrt(Math.max(0, 1 - ((20 - y) / 4) ** 2)) : 6; p.rect(gx - w, y, 2 * w, 0.5, '#0c0404'); }
        [21, 26].forEach((y) => { p.rect(gx - 6, y, 12, 0.5, '#3a1a14'); for (let x = gx - 5.5; x < gx + 6; x += 2) p.hp(x, y, '#8a4a30'); });   // iron bands with rivets
        p.rect(gx - 0.5, 17, 0.5, 13, '#2a100c'); p.rect(gx, 17, 0.5, 13, '#1e0a08');                                                     // seam between the two doors p.rect(gx - 1, 14, 2, 1.5, '#e8e0d0'); p.hp(gx - 0.5, 14.5, '#20202a');
        // horns on the arch
        p.line(gx - 6, 16, gx - 8, 12, '#0a0303', 1, 1); p.line(gx + 6, 16, gx + 8, 12, '#0a0303', 1, 1);
      }
      // the plain, lava rivers winding to the gates
      p.rect(48, 29, 96, 13, '#2a0806');
      for (let y = 29; y < 42; y += 0.5) for (let x = 48; x < 144; x += 0.5) { const v = Math.sin(x / 6 + y * 0.8) + Math.sin(x / 13 - y * 0.45); if (v > 1.55) p.rect(x, y, 0.5, 0.5, C.l2); else if (v > 1.3) p.rect(x, y, 0.5, 0.5, '#a8320c'); else if (hash(Math.round(x * 2), Math.round(y * 2)) < 0.04) p.rect(x, y, 0.5, 0.5, '#4a1208'); }
      // ---- the hall: polished obsidian panels framed in gold, smashed open in the middle
      const O = { o0: '#07060a', o1: '#100c14', o2: '#18121e', o3: '#221a2a', oh: '#3a2e48', g0: '#5a4422', g1: '#8a6a2a', g2: '#c9a24a', g3: '#ffd75e' };
      st.O = O;
      for (let y = BW.top; y < BW.bottom; y += 0.5) {
        const w = hw(y);
        for (let x = BW.x0; x < BW.x1; x += 0.5) {
          const dx = Math.abs(x + 0.25 - 96);
          if (dx < w) continue;
          let c;
          if (y < 9.5) c = y < 6.5 || y >= 9 ? O.g2 : ((x * 2) % 8 < 2 && y > 7 && y < 8.5) ? O.g1 : O.o3;
          else if (Math.abs(y - 34) < 0.5) c = O.g2;
          else {
            const px = (x - BW.x0) % 8;
            if (px < 0.5) c = O.g1; else if (px < 1) c = O.o0;
            else { const sheen = ((x - y * 0.6) % 14 + 14) % 14 < 1.2; c = y > 34 ? (sheen ? O.o3 : O.o1) : sheen ? O.oh : O.o2; }
            if (Math.abs(y - 12) < 0.25 || Math.abs(y - 31.5) < 0.25) c = O.g0;
          }
          // broken masonry around the breach: rubble core and a glowing edge
          if (w > 0 && dx < w + 2.5) c = dx < w + 0.5 ? C.l3 : dx < w + 1.5 ? (hash(Math.round(x * 2), Math.round(y * 2)) < 0.5 ? C.r3 : C.r2) : C.r1;
          p.rect(x, y, 0.5, 0.5, c);
        }
      }
      // hairline cracks in the panels next to the breach
      for (let k = 0; k < 8; k++) { const side = k % 2 ? 1 : -1; let cy = 12 + hash(k, 2) * 26; let cx = 96 + side * (hw(cy) + 2); for (let i = 0; i < 10; i++) { if (cx > BW.x0 && cx < BW.x1 && !inBreach(cx, cy)) p.hp(cx, cy, i < 4 ? C.l2 : C.r4, 0.9); cx += side * (0.6 + hash(k, i) * 0.6); cy += (hash(i, k) - 0.5) * 1.4; } }
      // fallen panel shards at the breach foot
      for (let k = 0; k < 9; k++) { const cx = 56 + k * 10 + hash(k, 3) * 5, cy = 38.5 + hash(k, 4) * 2.5; const w = 2.5 + hash(k, 5) * 3; p.rect(cx, cy, w, 3, O.o2); p.rect(cx, cy, w, 0.5, O.oh); p.rect(cx, cy + 2.5, w, 0.5, O.g1); p.rect(cx + w - 0.5, cy, 0.5, 3, O.o0); }
      // two obsidian pilasters with gold capitals and violet hellfire torches
      st.torches = [];
      [[48, 6], [138, 6]].forEach(([lx, w]) => {
        p.rect(lx, 6, w, 36, O.o3); p.rect(lx, 6, 1, 36, O.oh); p.rect(lx + w - 1, 6, 1, 36, O.o0);
        for (let fx = lx + 1.5; fx < lx + w - 1; fx += 1.5) p.rect(fx, 11, 0.5, 26, O.o1);
        p.rect(lx - 0.5, 9, w + 1, 2, O.g2); p.rect(lx - 0.5, 9, w + 1, 0.5, O.g3); p.rect(lx - 0.5, 37, w + 1, 2, O.g2); p.rect(lx - 0.5, 38.5, w + 1, 0.5, O.g0);
        p.rect(lx + 1, 18, w - 2, 1.5, O.g1); p.rect(lx + 0.5, 16.5, w - 1, 1.5, O.g2); p.hp(lx + 1, 16.5, O.g3);
        st.torches.push([lx + w / 2, 16.5]);
      });
      HD.trimBackWall(p, O.o0);
      // ---- ceiling: black coffers with gold ribs
      HD.ceiling(p, (xw, zw) => { const gx = ((xw % 16) + 16) % 16, gz = (zw * 6) % 1; if (gx < 1 || gz < 0.08) return O.g1; if (gx < 2 || gz < 0.16) return O.o3; return gx > 12 ? O.o0 : O.o1; });
      // ---- side walls: obsidian panels, gold frieze and dado, sconces
      sideCols((x, xm, s) => {
        const a = Math.max(0, wallY(BW.top, x)), b = wallY(BW.bottom, x);
        const pnl = (x % 8);
        const c = pnl < 0.5 ? O.g1 : pnl < 1 ? O.o0 : ((x * 3) % 14) < 1 ? O.oh : O.o2;
        [x, xm].forEach((xx) => { p.rect(xx, a, 0.5, b - a, c); const yd = wallY(34, x); p.rect(xx, yd, 0.5, b - yd, pnl < 0.5 ? O.g0 : O.o1); });
      });
      HD.wallBand(p, BW.top, 9.5, O.o3); HD.wallLine(p, 6.5, O.g2); HD.wallLine(p, 9, O.g2); HD.wallLine(p, 34, O.g2); HD.wallLine(p, 12, O.g0); HD.wallLine(p, 31.5, O.g0);
      sideCols((x, xm, s) => { const a = wallY(BW.top, x), b = wallY(BW.bottom, x); p.rect(x, a, 0.5, b - a, '#000', 0.3 * (1 - x / 48)); p.rect(xm, a, 0.5, b - a, '#000', 0.3 * (1 - x / 48)); });
      [[10, 20], [40, 22]].forEach(([sx, yb]) => { const o = HD.onWall(sx, yb); [sx, W - sx - 1.5 * o.s].forEach((xx) => { p.rect(xx, o.y, 1.5 * o.s, 3 * o.s, O.g1); p.rect(xx - 0.5 * o.s, o.y - 0.5, 2.5 * o.s, 1, O.g2); st.torches.push([xx + 0.75 * o.s, o.y - 0.5, o.s]); }); });
      // small breaches in the side panels where hands reach through
      st.sideHole = [];
      [[21, 16], [36, 20]].forEach(([hx, yb], j) => { const o = HD.onWall(hx, yb); const s = o.s; const rw = (j ? 4 : 6) * s, rh = (j ? 6 : 8) * s; [hx, W - hx - rw].forEach((xx) => { for (let jy = 0; jy < rh; jy += 0.5) { const ww = rw * Math.sqrt(Math.max(0, 1 - ((jy - rh / 2) / (rh / 2)) ** 2)) * (0.85 + 0.15 * hash(Math.round(jy * 2), 3)); const ox = (rw - ww) / 2; p.rect(xx + ox - 1, o.y + jy, ww + 2, 0.5, C.r2); p.rect(xx + ox, o.y + jy, ww, 0.5, '#120202'); p.rect(xx + ox + ww * 0.3, o.y + jy, ww * 0.4, 0.5, '#5a1206', 0.5 * (1 - Math.abs(jy - rh / 2) / (rh / 2))); p.rect(xx + ox - 0.5, o.y + jy, 0.5, 0.5, C.l3); p.rect(xx + ox + ww, o.y + jy, 0.5, 0.5, C.l2); } st.sideHole.push([xx, o.y, rw, rh, s]); }); });
      st.drips = [];
      // ---- lava lake around a marble island (black and crimson tiles, gold border)
      st.lava = [];
      floor3d(p, (xw, zw, x, y) => {
        const ex = (x - 96) / 88, ey = (y - 74) / 30; const d = ex * ex + ey * ey;
        if (d < 0.84) {
          const t = (Math.floor(xw / 3.5) + Math.floor(zw * 30)) % 2; const n = hash(Math.round(x * 2), Math.round(y * 2));
          const vein = Math.abs(Math.sin(xw * 0.3 + zw * 20) + Math.sin(xw * 0.11 - zw * 31)) < 0.06;
          if (t) return vein ? '#7a2a3a' : n < 0.05 ? '#5a1424' : '#3a0a16';
          return vein ? '#4a3e58' : n < 0.05 ? '#221a2a' : '#120e16';
        }
        if (d < 0.88) return '#c9a24a'; if (d < 0.92) return '#8a6a2a'; if (d < 0.97) return '#100c14'; if (d < 1.02) return C.l1; if (d < 1.1) return '#ff8a2a';
        if (x > 26 && x < 166 && hash(Math.round(x * 2), Math.round(y * 2)) < 0.04) st.lava.push([x, y]);
        const v = Math.sin(xw * 0.35 + zw * 24) + Math.sin(xw * 0.13 - zw * 37 + 1.3) + 0.6 * Math.sin(xw * 0.9 + zw * 9);
        const crust = Math.sin(xw * 0.21 + zw * 13) * Math.sin(xw * 0.07 - zw * 19);
        if (crust > 0.45) return crust > 0.6 ? '#1a0806' : '#3a0e06';
        return v > 1.7 ? C.l4 : v > 1.0 ? C.l3 : v > 0.2 ? C.l2 : v > -0.9 ? '#d8400c' : C.l0;
      });
      // ---- left corner: heap of skulls with melted candles
      { const x = 2, y = 58;
        p.ell(x + 11, y + 13, 14, 3, '#000', 0.4); p.ell(x + 11, y + 12.5, 13, 2.5, '#8a6a2a'); p.ell(x + 11, y + 12, 12.5, 2.2, '#221a2a');
        const sk = (sx, sy, r, sh) => { p.disc(sx, sy, r, sh ? '#b8ac90' : '#e0d4b8'); p.rect(sx - r * 0.7, sy + r * 0.5, r * 1.4, r * 0.7, sh ? '#b8ac90' : '#e0d4b8'); p.disc(sx - r * 0.4, sy + 0.1, r * 0.3, '#1a0806'); p.disc(sx + r * 0.4, sy + 0.1, r * 0.3, '#1a0806'); p.hp(sx, sy + r * 0.5, '#1a0806'); for (let t2 = -1; t2 <= 1; t2++) p.hp(sx + t2 * r * 0.3, sy + r * 1.1, '#1a0806'); p.hp(sx - r * 0.5, sy - r * 0.6, '#fff8e0'); };
        [[5, 10, 2.6, 1], [11, 11, 2.8, 0], [17, 10, 2.6, 1], [22, 11.5, 2.2, 0], [8, 5.5, 2.5, 0], [14, 6, 2.6, 1], [19.5, 6.5, 2.2, 0], [11, 1.5, 2.4, 0]].forEach(([dx, dy, r, sh]) => sk(x + dx, y + dy, r, sh));
        st.candles = [[x + 11, y - 2.5], [x + 4, y + 2.5], [x + 21, y + 3.5]];
        st.candles.forEach(([cx, cy], i) => { p.rect(cx - 0.75, cy, 1.5, 3 + i, '#e8dcc0'); p.rect(cx - 1.25, cy + 2.5 + i, 2.5, 1, '#e8dcc0'); p.rect(cx + 0.75, cy + 0.5, 0.5, 2, '#e8dcc0'); p.hp(cx - 0.75, cy, '#ffffff'); });
      }
      // ---- right corner: fluted obsidian column with gold bands and a hellfire brazier
      { const x = W - 20, y = 56;
        p.ell(x + 10, y + 16, 13, 3, '#000', 0.4);
        p.rect(x + 5, y + 2, 10, 14, '#18121e'); p.rect(x + 5, y + 2, 2, 14, '#3a2e48'); p.rect(x + 13, y + 2, 2, 14, '#07060a'); for (let fx = x + 7.5; fx < x + 13; fx += 1.5) p.rect(fx, y + 3, 0.5, 12, '#100c14');
        p.rect(x + 4, y + 14, 12, 2, '#c9a24a'); p.rect(x + 4, y + 15.5, 12, 0.5, '#8a6a2a');
        p.rect(x + 3, y, 14, 2.5, '#c9a24a'); p.rect(x + 3, y, 14, 0.5, '#ffd75e'); p.rect(x + 3, y + 2, 14, 0.5, '#8a6a2a');
        p.ell(x + 10, y - 2, 6, 2.5, '#2a2a30'); p.rect(x + 4, y - 4, 12, 2, '#3a3a44'); p.rect(x + 4, y - 4, 12, 0.5, '#6a6a74');
        p.line(x + 4, y - 3.5, x + 1, y - 8, '#3a3a44', 1, 1); p.line(x + 1, y - 8, x + 2, y - 10, '#c9a24a', 1, 0.5); p.line(x + 16, y - 3.5, x + 19, y - 8, '#3a3a44', 1, 1); p.line(x + 19, y - 8, x + 18, y - 10, '#c9a24a', 1, 0.5);
        st.brazier = [x + 10, y - 4];
      }
      // souls behind the wall: several lines walking to the gates
      st.souls = []; const rs = rng(99);
      for (let i = 0; i < 34; i++) { const y = 30 + rs() * 11; st.souls.push({ y, s: 0.35 + (y - 30) / 24, x0: rs() * 96, sp: 0.6 + rs() * 1.1, dir: rs() < 0.5 ? 1 : -1, pose: rs() < 0.2 ? 1 : rs() < 0.5 ? 2 : 0 }); }
      st.souls.sort((a, b) => a.y - b.y);
    },
    bg(p, t, st) {
      const tt = st.freeze ? (st.ft = st.ft == null ? t : st.ft) : (st.ft = null, t);
      // heat shimmer on the far plain
      for (let k = 0; k < 6; k++) { const y = 27 + k * 0.5; const dx = Math.sin(t * 4 + k) * 1; p.rect(48 + ((t * 8 + k * 17) % 96), y, 6, 0.5, '#ff8a2a', 0.25); }
      // souls walking towards the gates (they head for x = 72)
      st.souls.forEach((s, i) => {
        let x = HD.BW.x0 + ((((s.x0 + tt * s.sp * s.dir) % 96) + 96) % 96), sy = s.y, pf = 1;
        if (st.pull) { const pl = st.pull * (0.55 + 0.45 * hash(i, 5)); x += (72 - x) * pl; sy += (30 - sy) * pl * 0.6; pf = 1 - pl * 0.85; }
        if (!inBreach(x, sy) || !inBreach(x, sy - 6 * s.s)) return;
        const pose = st.glow > 0.3 ? 1 : s.pose === 1 && Math.sin(tt * 0.7 + i) > 0.6 ? 1 : s.pose === 1 ? 0 : s.pose;
        soul(p, x, sy, s.s * (st.pull ? 0.6 + 0.4 * pf : 1), st.glow > 0.3 ? '#ffffff' : C.soul, (0.45 + 0.2 * Math.sin(tt * 2 + i)) * pf, pose, Math.floor(tt * 3 + i) % 2);
      });
      // gate glow breathing
      const a = 0.45 + 0.25 * Math.sin(t * 2.2);
      if (!(st.glow > 0.3)) { p.rect(71.75, 17.5, 0.5, 12.5, C.l4, a); p.rect(66, 29.5, 12, 0.5, C.l4, a * 0.8); p.ell(72, 30.5, 9, 1, C.l2, a * 0.3); }
      // hands reaching from the side cracks
      st.sideHole.forEach(([x, y, w, h, s], i) => { for (let k = 0; k < 3; k++) { const up = Math.max(0, Math.sin(t * 1.3 + i * 2 + k * 1.7)) * h * 0.55; if (up < 0.5) continue; const hx = x + w * (0.25 + k * 0.25); p.rect(hx, y + h - up, 0.6 * s, up, '#c8d8e8', 0.6); p.rect(hx - 0.4 * s, y + h - up - 0.6 * s, 1.4 * s, 0.6 * s, '#c8d8e8', 0.6); for (let f = 0; f < 3; f++) p.rect(hx - 0.4 * s + f * 0.5 * s, y + h - up - 1.4 * s, 0.25 * s + 0.2, 0.8 * s, '#c8d8e8', 0.55); } });
      // violet hellfire torches on the pilasters and sconces
      st.torches.forEach(([x, y, sc], i) => { sc = sc || 1; for (let k = 0; k < 5; k++) { const h = (2 + 1.6 * Math.abs(Math.sin(t * 7 + i * 1.3 + k * 2))) * sc; const xx = x - 1 * sc + k * 0.5 * sc; p.rect(xx, y - h, 0.5, h, k % 2 ? '#7a3ad8' : '#b48aff'); } p.hp(x - 0.25, y - 1.5 * sc, '#ffffff'); p.dith(x - 3 * sc, y - 4 * sc, 6 * sc, 6 * sc, '#7a3ad8', 0.12, i % 2); });
      // bubbling lava
      for (let i = 0; i < 26; i++) { const ph = (t * 0.45 + i * 0.37) % 1; const cyc = Math.floor(t * 0.45 + i * 0.37); const [x, y] = st.lava[(i * 97 + cyc * 61) % st.lava.length]; if (ph < 0.6) { p.disc(x, y, 0.5 + ph * 1.6, C.l4, 0.9); p.hp(x - 0.25, y - 0.5, '#ffffff', 0.7); } else if (ph < 0.72) { [[-1.5, 0], [1.5, 0], [0, -1.5], [-1, -1], [1, -1]].forEach(([dx, dy]) => p.hp(x + dx, y + dy, C.l3)); } }
      // fire drips from the stalactites
      st.drips.forEach(([x, y], i) => { const ph = (t * 0.5 + hash(i, 3)) % 1; if (ph < 0.7) p.rect(x, y + ph * 20, 0.5, 1, C.l3, 0.9); else p.hp(x, y, C.l4); });
      // chains with a hanging cage
      [[28, 44], [164, 40]].forEach(([cx, len], i) => { const sw = Math.sin(t * 0.9 + i * 2) * 2; for (let y = 0; y < len; y += 1) { const x = cx + sw * (y / len); p.rect(x - 0.25, y, (y % 2) ? 0.5 : 1, 1, y % 2 ? '#5a5a66' : '#8a8a92'); } const ex = cx + sw; if (i) { p.rect(ex - 1.5, len, 3, 0.5, '#8a8a92'); p.line(ex - 1.5, len, ex - 2.5, len + 2.5, '#8a8a92'); p.line(ex + 1.5, len, ex + 2.5, len + 2.5, '#8a8a92'); } else { const cy = len; p.rect(ex - 4, cy, 8, 0.5, '#6a6a74'); p.rect(ex - 4, cy + 10, 8, 0.8, '#6a6a74'); for (let b = -4; b <= 4; b += 1.6) p.rect(ex + b, cy, 0.5, 10.5, '#4a4a54'); p.ell(ex, cy, 4, 1.5, '#6a6a74'); p.disc(ex, cy + 3, 1.3, '#d8ccb0'); p.hp(ex - 0.5, cy + 3, '#1a0806'); p.hp(ex + 0.5, cy + 3, '#1a0806'); p.rect(ex - 0.5, cy + 4.5, 1, 3, '#d8ccb0'); p.rect(ex - 1.5, cy + 5.5, 3, 0.5, '#d8ccb0'); p.line(ex + 0.5, cy + 5, ex + 3.5, cy + 6, '#d8ccb0', 1); } });
    },
    fg(p, t, st) {
      // candles and brazier
      st.candles.forEach(([cx, cy], i) => { const f = Math.sin(t * 13 + i * 3) > 0.3 ? 0.5 : 0; p.rect(cx - 0.4, cy - 1.8 - f, 0.8, 1.6, C.l3); p.hp(cx, cy - 1, C.l4); });
      { const [bx, by] = st.brazier; for (let i = 0; i < 18; i++) { const u = i / 17; const h = 4 + 5 * Math.abs(Math.sin(t * 6 + i * 1.7)) * Math.sin(u * Math.PI); p.rect(bx - 5.5 + u * 11, by - h, 0.5 + 0.5, h, i % 3 ? '#7a3ad8' : '#b48aff'); p.hp(bx - 5.5 + u * 11, by - h * 0.4, '#e8d8ff'); } }
      // embers and ash rising
      for (let i = 0; i < 40; i++) { const sp = 4 + hash(i, 1) * 7; const y = 108 - ((t * sp + hash(i, 2) * 110) % 110); const x = hash(i, 3) * W + Math.sin(t * 1.5 + i) * 2.5; if (i % 4) p.rect(x, y, 0.5, 0.5, hash(i, 4) < 0.5 ? C.l3 : C.l4, 0.9); else p.rect(x, y, 0.5, 0.5, '#6a6060', 0.7); }
    },
    over(p) { vignette(p, '#050101', 1); p.dith(0, H - 3, W, 3, '#ff6a1a', 0.12); },
  };
  HD.SCENES.push(INFERNO);
})();
