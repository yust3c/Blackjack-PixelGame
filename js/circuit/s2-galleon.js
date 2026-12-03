(function () {
  'use strict';
  const { W, H, BW, wallY, wallScale, sideCols, wallBand, wallLine, floor3d, hash, ease, shaft, vignette, ring, mk, P } = HD;
  const C = { p0: '#140c06', p1: '#24170c', p2: '#33241a', p3: '#3e2c1c', p4: '#4e3822', p5: '#634a2e', g: '#c9a24a', g2: '#ffd75e', g3: '#fff4a0', w0: '#021019', w1: '#042033', w2: '#063048', w3: '#0a4560', w4: '#0e5a7a', w5: '#2a7aa0' };
  // the torn hole in the hull behind Nerissa: half-width per row (jagged, plank by plank)
  const holeW = (y) => { if (y < 8 || y > 40) return 0; const base = 31 * Math.pow(Math.sin(((y - 8) / 32) * Math.PI), 0.55); const plank = Math.floor((y - 6) / 2.5); return Math.max(0, base - 5 * hash(plank, 7) - 1.5 * hash(Math.round(y * 2), 3)); };
  const inHole = (x, y) => Math.abs(x - 96) < holeW(y);
  function clipHole(p, fn) { p.g.save(); p.g.beginPath(); for (let y = 8; y < 40.5; y += 0.5) { const hw = holeW(y); if (hw > 0) p.g.rect(96 - hw, y, 2 * hw, 0.5); } p.g.clip(); fn(); p.g.restore(); }
  function fish(p, x, y, dir, c, c2, o) { const d = dir; p.rect(x, y, 2.5, 1, c, o); p.rect(x + (d > 0 ? -0.5 : 2.5), y - 0.5, 0.5, 2, c2, o); p.rect(x + 0.5, y - 0.5, 1.5, 0.5, c, o); p.hp(x + (d > 0 ? 2 : 0.5), y, '#000', o); }
  function chest(p, x, y, flip) {
    const R = (a, b, w, h, c, o) => p.rect(flip ? x + 22 - a - w : x + a, y + b, w, h, c, o);
    R(-1, 22, 24, 3, '#000', 0.3);
    R(1, 10, 20, 13, '#5a2e12'); for (let k = 0; k < 13; k += 3) R(1, 10 + k, 20, 0.5, '#3a1c08'); R(1, 10, 20, 0.5, '#8a4a1e');
    R(1, 10, 1.5, 13, C.g); R(19.5, 10, 1.5, 13, C.g); R(1, 15, 20, 1, C.g); R(1, 15, 20, 0.5, C.g3, 0.6); R(9.5, 13.5, 3, 4, C.g); R(10.5, 15, 1, 1.5, '#1a0c04');
    // lid flung open behind
    R(1, 2, 20, 8, '#4a240c'); R(1, 2, 20, 0.5, '#8a4a1e'); R(1, 2, 1.5, 8, C.g); R(19.5, 2, 1.5, 8, C.g); R(1, 5.5, 20, 1, C.g, 0.8); R(3, 3.5, 16, 1.5, '#2a1406');
    // heap of gold
    for (let k = 0; k < 40; k += 0.5) { const hh = 3.2 * Math.sin((k / 40) * Math.PI) + 0.8 * hash(k * 2, 5); R(1 + k * 0.5, 10 - hh, 0.5, hh + 0.5, hash(k * 2, 6) < 0.3 ? '#e8b040' : C.g2); if (hash(k * 2, 8) < 0.25) R(1 + k * 0.5, 10 - hh, 0.5, 0.5, C.g3); }
    R(6, 8, 1, 1, '#d8323a'); R(13, 7.5, 1, 1, '#2a8ae8'); R(16, 8.5, 1, 1, '#5fd068'); R(9, 7, 1.5, 0.5, '#fbf6e6'); R(4, 6.5, 0.5, 3, '#e8e0d0'); R(3.5, 6, 1.5, 0.5, '#e8e0d0');
    // pearls spilling down the front
    for (let k = 0; k < 6; k++) R(18 + (k % 2) * 0.5, 11 + k * 1.8, 1, 1, '#f0ece0');
    for (let k = 0; k < 9; k++) R(-2 + k * 3 + hash(k, 2) * 2, 23 + hash(k, 3) * 2.5, 1.5, 0.5, k % 3 ? C.g2 : '#e8b040');
  }
  const GALLEON = {
    id: 'f-galleon', name: 'Sunken Galleon', stop: 2, place: 'The wreck',
    pitch: 'A pirate galleon resting on the sea floor, its hull torn open. The table sits on the sand among spilled treasure, and through the hole behind Nerissa the deep sea drifts by.',
    looks: [
      ['Room', 'The lower deck of a galleon on its side: curved hull planks with nails, barnacles and weed, heavy ribs and deck beams, a torn hole with splintered plank ends and coral growing on the edge, brass portholes, a cannon still in its port, a fishing net with glass floats, a broken lantern and the anchor chain.'],
      ['Through the hole', 'The deep sea in layers: sun rays from the surface, two reefs, the snapped mast of another wreck, fish, a jellyfish.'],
      ['Floor', 'Rippled sand with scattered coins, gems, shells, a starfish, a skull and broken planks. Moving caustic light from the surface plays over it.'],
      ['Corners', 'Two open treasure chests overflowing with gold, jewels and pearls. A crab patrols one of them.'],
      ['Ambient', 'Fish crossing the hole, a jellyfish pulsing, bubbles rising, kelp swaying, light rays and caustics drifting, the lantern rocking in the current.'],
      ['Table', 'Deep teal felt with gold print, ship\'s-timber rail with brass.'],
    ],
    felt: { felt: '#0e4a5a', line: '#ffd75e' }, rail: { rail: '#5a3a1e', light: '#8a5a2c', dark: '#2a1a0c', metal: '#c9a24a' }, cardBack: '#2aa88a',
    dealer: HD.NERISSA, dealerNote: 'Nerissa, a mermaid who has dealt to drowned sailors for three hundred years.',
    events: [
      { name: 'A shark swims past', dur: 4200, bg(p, k) {
        const x = 140 - k * 100, y = 24 + Math.sin(k * 6) * 1.5, tail = Math.sin(k * 40) * 0.7;
        clipHole(p, () => {
          const c = '#0c2a3a', c2 = '#1a4a5e';
          p.ell(x + 10, y + 2, 10, 2.6, c); p.ell(x + 10, y + 2.8, 8, 1.6, c2);
          p.rect(x + 7, y - 3.5, 3, 4, c); p.rect(x + 8, y - 4.5, 1.5, 1, c); // dorsal fin
          p.rect(x + 19, y - 1.5 + tail, 1.5, 3, c); p.rect(x + 20.5, y - 3 + tail, 1.5, 3, c); p.rect(x + 20.5, y + 2 + tail, 1.5, 2.5, c);
          p.rect(x + 9, y + 4, 3, 1.5, c); p.hp(x + 3, y + 1.5, '#9ab8c8'); p.rect(x + 1, y + 3, 2.5, 0.5, '#04121a'); for (let g = 0; g < 3; g++) p.rect(x + 5 + g * 0.8, y + 1, 0.5, 1.5, '#04121a');
        });
      } },
      { name: 'A school of fish swirls', dur: 4500, fg(p, k) { const o = Math.sin(k * Math.PI); for (let i = 0; i < 40; i++) { const a = k * 9 + i * 0.16; const r = 26 + 10 * Math.sin(i * 1.7); const x = 96 + Math.cos(a) * r * 1.9, y = 46 + Math.sin(a) * r * 0.55; fish(p, x, y, Math.sin(a) > 0 ? -1 : 1, i % 4 ? '#c0d8e8' : '#ffb020', '#8ab0c8', o); } } },
      { name: 'A chest burps gold', dur: 3200, fg(p, k) { const x = W - 13, y0 = 54; const y = y0 - k * 46; p.disc(x, y, 2.5 + k * 3, '#bfe8ff', 0.35 * (1 - k)); ring(p, x, y, 2.5 + k * 3, '#ffffff', 0.8 * (1 - k)); for (let i = 0; i < 10; i++) { const s = Math.min(1, k * 1.6); const ang = (i / 9) * Math.PI; p.rect(x - 9 + i * 2, y0 + 6 - Math.sin(s * Math.PI) * (8 + (i % 3) * 3) + s * 4, 1, 0.5, i % 3 ? C.g2 : C.g3); } } },
      { name: 'The Kraken', secret: true, dur: 7000, bg(p, k, st, t) {
        const e = ease(k, 0.15, 0.15);
        clipHole(p, () => {
          p.rect(48, 6, 96, 36, '#01070c', 0.8 * e);
          const open = k < 0.25 ? 0 : k < 0.35 ? (k - 0.25) / 0.1 : k < 0.58 ? 1 : k < 0.62 ? 0.1 : k < 0.8 ? 1 : Math.max(0, 1 - (k - 0.8) / 0.06);
          const h = 8 * Math.min(1, open);
          if (h > 0.3) { p.ell(110, 22, 15, h, '#c89a18'); p.ell(110, 22, 13, h * 0.8, '#e8c040'); for (let a = 0; a < 12; a++) p.line(110, 22, 110 + Math.cos(a) * 12, 22 + Math.sin(a) * h * 0.8, '#b07a10', 0.5); if (h > 2) { p.ell(110, 22, 2, h * 0.9, '#000'); p.rect(106, 19, 1.5, 1.5, '#fffbe0'); } p.ell(110, 22 - h, 16, 1.2, '#3a1a2a'); }
        });
        // tentacles curl in around the hole edge
        for (let s = 0; s < 2; s++) { const side = s ? 1 : -1; const reach = Math.min(1, k * 2.4) * e; for (let i = 0; i < 26 * reach; i++) { const u = i / 26; const x = 96 + side * (holeW(14 + u * 22) + 1 + u * 6 + Math.sin(t * 2 + u * 6) * 2); const y = 12 + u * 26; const r = 2.6 - u * 1.8; p.disc(x, y, r, '#6a2a4a'); p.disc(x - side * 0.5, y, r * 0.6, '#8a3a5a'); if (i % 3 === 0) p.disc(x - side * r * 0.7, y, 0.6, '#e8b0c0'); } }
      } },
    ],

    room(p, st) {
      p.rect(0, 0, W, H, C.w0);
      // ---- through the hole: deep water bands, rays, reefs, a far wreck
      p.vgrad(48, 6, 96, 36, [C.w5, C.w4, C.w3, C.w2, C.w1]);
      [[60, 10], [86, 7], [116, 12]].forEach(([x, w]) => shaft(p, x, x + w * 0.5, 6, x - 8, x + w - 4, 40, '#9fe8ff', 0.16));
      for (let x = 48; x < 144; x += 0.5) { const h1 = 5 + 4 * Math.abs(Math.sin(x / 9)) + 2 * Math.sin(x / 3.3); p.rect(x, 40 - h1, 0.5, h1, '#0a3448'); }
      // snapped mast of another wreck, far away
      p.line(70, 39, 86, 18, '#082a3a', 1, 1); p.line(76, 31, 88, 30, '#082a3a', 1, 0.5); p.rect(84, 17, 1.5, 3, '#082a3a');
      for (let x = 48; x < 144; x += 0.5) { const h2 = 2 + 3 * Math.abs(Math.sin(x / 5.5 + 1)) + 1.5 * hash(Math.round(x * 2), 4); const n = hash(Math.round(x * 2), 9); p.rect(x, 41 - h2, 0.5, h2, n < 0.12 ? '#8a3a5a' : n < 0.2 ? '#c86a4a' : '#05202e'); }
      // ---- hull planks of the back wall (drawn around the hole)
      for (let y = 6; y < 42; y += 0.5) {
        const pl = Math.floor((y - 6) / 2.5), inP = (y - 6) % 2.5;
        const base = hash(pl, 1) < 0.5 ? C.p3 : C.p2;
        const hw = holeW(y);
        const seg = (a, b) => { if (b <= a) return; p.rect(a, y, b - a, 0.5, inP < 0.5 ? C.p1 : inP < 1 ? C.p4 : base); };
        if (hw > 0) { seg(48, 96 - hw); seg(96 + hw, 144); } else seg(48, 144);
      }
      for (let pl = 0; pl < 15; pl++) for (let x = 50 + hash(pl, 2) * 12; x < 144; x += 14 + hash(pl, 3) * 6) { const y = 6 + pl * 2.5 + 1.25; if (!inHole(x, y) && !inHole(x + 1, y)) { p.rect(x, y - 1, 0.5, 2, C.p1); p.hp(x - 1, y, '#7a7a6a'); } }
      // splintered ends + coral rim
      for (let y = 8; y < 40.5; y += 0.5) {
        const hw = holeW(y); if (hw <= 0) continue;
        [-1, 1].forEach((sd) => {
          const x = 96 + sd * hw - (sd > 0 ? 0 : 0.5);
          p.rect(x + sd * 0.5, y, 0.5, 0.5, C.p5); p.rect(x + sd * 1, y, 1, 0.5, C.p1, 0.7);
          if (hash(Math.round(y * 2), sd + 5) < 0.1) p.rect(x - sd * 1.5, y, 2, 0.5, C.p4); // splinter poking in
        });
      }
      for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const y = 24 + Math.sin(a) * 15; const hw = holeW(y); if (hw <= 0) continue; const x = 96 + Math.sign(Math.cos(a) || 1) * (hw + 1.5); const c = ['#c86a4a', '#d88aa0', '#e8a050', '#a85ac8'][i % 4]; p.disc(x, y, 1.3, c); p.hp(x - 0.5, y - 0.5, '#fff', 0.5); if (i % 3 === 0) { p.rect(x, y - 3, 0.5, 2.5, c); p.rect(x - 1, y - 2, 0.5, 1.5, c); p.rect(x + 1, y - 2.5, 0.5, 2, c); } }
      // barnacles and weed drips on the back wall
      for (let i = 0; i < 60; i++) { const x = 49 + hash(i, 11) * 94, y = 7 + hash(i, 12) * 34; if (inHole(x, y) || inHole(x, y + 1)) continue; if (i % 3) { p.rect(x, y, 1, 1, '#8a8a7a'); p.hp(x, y, '#c8c8b0'); } else { const L = 1 + hash(i, 13) * 4; p.rect(x, y, 0.5, L, '#2a5a2a', 0.9); p.hp(x, y + L, '#3a7a3a'); } }
      // ribs on the back wall
      [55, 137].forEach((x) => { p.rect(x - 1.5, 6, 3.5, 36, C.p1); p.rect(x - 1, 6, 1, 36, C.p5); p.rect(x + 1.5, 6, 0.5, 36, '#000', 0.5); for (let y = 9; y < 40; y += 6) p.hp(x, y, '#9a9a8a'); });

      // ---- ceiling: the deck above, beams and light leaking through gaps
      HD.ceiling(p, (xw, zw) => { const b = ((zw * 9) % 1 + 1) % 1; if (b < 0.18) return C.p0; const pl = Math.floor(xw / 7); if (Math.abs(xw / 7 - Math.round(xw / 7)) < 0.05) return hash(pl, 4) < 0.3 ? '#2a6a8a' : C.p0; return hash(pl, 5) < 0.5 ? C.p2 : C.p1; });
      p.rect(48, 5.5, 96, 0.5, C.p0);
      // ---- side walls: hull planks, ribs, portholes, cannon, net
      wallBand(p, BW.top, BW.bottom, (x) => { const k = Math.floor(x / 2.5); return hash(k, 21) < 0.5 ? C.p3 : C.p2; });
      for (let yb = 8.5; yb < 42; yb += 2.5) wallLine(p, yb, C.p1);
      for (let yb = 9; yb < 42; yb += 2.5) wallLine(p, yb, C.p4, 0.5);
      // ribs on the side walls (converging beams)
      [6, 18, 30, 41].forEach((rx) => { sideCols((x, xm, s) => { const a = Math.max(0, wallY(BW.top, x)), b = wallY(BW.bottom, x); [x, xm].forEach((xx) => p.rect(xx, a, 0.5, b - a, x - rx < 0.5 ? C.p5 : C.p1)); }, rx, rx + 2.2 * wallScale(rx) * 0.6); });
      // barnacles + weed on side walls
      for (let i = 0; i < 70; i++) { const x = hash(i, 31) * 46, yb = 8 + hash(i, 32) * 32; const y = wallY(yb, x), s = wallScale(x); const xx = i % 2 ? x : W - x; if (i % 3) { p.rect(xx, y, 0.5 * s + 0.5, 0.5 * s + 0.5, '#8a8a7a'); p.hp(xx, y, '#c8c8b0'); } else p.rect(xx, y, 0.5, (1 + hash(i, 33) * 3) * s, '#2a5a2a', 0.85); }
      // portholes
      st.ports = [];
      [11.5, 35].forEach((x) => { const w0 = HD.onWall(x, 17); const r = 3 * w0.s; [x, W - x].forEach((xx) => { p.disc(xx, w0.y, r + 1, C.g); p.disc(xx, w0.y, r + 0.5, '#8a6a2a'); p.disc(xx, w0.y, r, C.w3); p.disc(xx, w0.y + r * 0.3, r * 0.7, C.w2); p.rect(xx - r * 0.5, w0.y - r * 0.5, r * 0.4, 0.5, '#9fe8ff', 0.8); for (let a = 0; a < 6; a++) p.hp(xx + Math.cos(a) * (r + 0.6), w0.y + Math.sin(a) * (r + 0.6), C.g3); st.ports.push([xx, w0.y, r]); }); });
      // cannon in its port (left wall)
      { const x = 22, y = wallY(28, x), s = wallScale(x); p.rect(x - 4 * s, y - 3 * s, 8 * s, 5 * s, C.p0); p.rect(x - 4 * s, y - 3 * s, 8 * s, 0.5, C.p5); p.ell(x + 1, y - 0.5 * s, 3 * s, 1.8 * s, '#2a2e34'); p.ell(x + 1, y - 1 * s, 2.5 * s, 0.7 * s, '#4a4e58'); p.disc(x + 3.6 * s, y - 0.5 * s, 1.2 * s, '#0a0c10'); p.rect(x - 3 * s, y + 1.4 * s, 7 * s, 1.2 * s, C.p4); p.disc(x - 2 * s, y + 2.6 * s, 0.9 * s, C.p1); p.disc(x + 3 * s, y + 2.6 * s, 0.9 * s, C.p1); }
      // fishing net with glass floats (right wall)
      for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) { const x = W - 14 - i * 1.6 - j * 0.3, y = wallY(10 + j * 2.6 + Math.sin(i / 2) * 1.2, W - x); p.hp(x, y, '#a89a7a', 0.8); p.hp(x + 0.5, y + 0.5, '#a89a7a', 0.6); }
      [[W - 16, 13], [W - 26, 17], [W - 20, 23]].forEach(([x, yb]) => { const y = wallY(yb, W - x); p.disc(x, y, 1.3, '#3a9a8a'); p.hp(x - 0.5, y - 0.5, '#bff0e0'); });
      // anchor chain hanging in on the left
      for (let y = 0; y < 46; y += 1.5) { const x = 42 + Math.sin(y / 7) * 1.5; p.rect(x, y, 1.5, 1, (y / 1.5) % 2 ? '#4a4a4a' : '#6a6a6a'); p.hp(x + 0.5, y + 0.5, '#1a1a1a'); }
      // ---- sea floor: rippled sand, coins, shells, planks, a skull
      floor3d(p, (xw, zw, x, y) => { const v = Math.sin(xw * 0.5 + zw * 38 + Math.sin(xw * 0.13) * 2); const n = hash(Math.round(x * 2), Math.round(y * 2)); if (n < 0.006) return C.g2; if (n > 0.996) return '#e8e0d0'; return v > 0.82 ? '#d8c090' : v < -0.85 ? '#a89060' : n < 0.5 ? '#c8b080' : '#bea676'; });
      // broken planks and a skull on the sand
      p.line(26, 86, 40, 82, C.p3, 1, 1.5); p.line(26, 87.5, 40, 83.5, C.p1, 1, 0.5); p.line(156, 90, 170, 93, C.p3, 1, 1.5);
      { const x = 172, y = 72; p.disc(x, y, 2.2, '#e8e0c8'); p.rect(x - 1.5, y + 1, 3, 1.5, '#e8e0c8'); p.rect(x - 1.2, y - 0.3, 1, 1, '#2a2014'); p.rect(x + 0.4, y - 0.3, 1, 1, '#2a2014'); p.hp(x, y + 1, '#2a2014'); }
      { const x = 18, y = 96; for (let a = 0; a < 5; a++) p.line(x, y, x + Math.cos(a * 1.257 - 1.57) * 2.8, y + Math.sin(a * 1.257 - 1.57) * 2.2, '#e87a4a', 1, 1); p.hp(x, y, '#ffb080'); }
      [[30, 66], [160, 64], [60, 100], [140, 101], [12, 80]].forEach(([x, y], i) => { p.ell(x, y, 1.4, 0.9, i % 2 ? '#f0d8c8' : '#e8c0b0'); p.hp(x, y - 0.5, '#fff'); });
      // ---- near corners: overflowing chests
      chest(p, 0, 42, false); chest(p, W - 22, 42, true);
    },
    bg(p, t, st) {
      clipHole(p, () => {
        // drifting rays
        for (let k = 0; k < 3; k++) { const x = 60 + k * 26 + Math.sin(t * 0.4 + k) * 5; shaft(p, x, x + 4, 6, x - 6, x + 6, 40, '#bff4ff', 0.08); }
        // fish passing in two depths
        for (let f = 0; f < 10; f++) { const sp = 0.05 + hash(f, 1) * 0.05; const u = (t * sp + hash(f, 2)) % 1; const dir = f % 3 ? -1 : 1; const x = dir < 0 ? 146 - u * 100 : 46 + u * 100; const y = 12 + hash(f, 3) * 24 + Math.sin(t * 1.5 + f) * 1; const far = f > 6; fish(p, x, y, dir, far ? '#1a6a8a' : (f % 2 ? '#ffb020' : '#5ad8f8'), far ? '#145a7a' : '#e88a20', far ? 0.8 : 1); }
        // jellyfish
        const jy = 30 - ((t * 1.5) % 30), jx = 120 + Math.sin(t * 0.5) * 4, pul = Math.sin(t * 3) * 0.4;
        p.ell(jx, jy, 2.4 + pul, 1.5 - pul * 0.4, '#e8a8d8', 0.75); p.ell(jx, jy - 0.3, 1.6, 0.8, '#ffd8f0', 0.6); for (let i = 0; i < 4; i++) p.rect(jx - 1.5 + i, jy + 1, 0.5, 2.5 + Math.sin(t * 4 + i) * 0.8, '#e8a8d8', 0.55);
      });
      // porthole glints
      st.ports.forEach(([x, y, r], i) => { if (Math.sin(t * 0.8 + i * 2) > 0.6) fish(p, x - r * 0.5 + Math.sin(t * 1.5 + i) * r * 0.5, y, 1, '#ffb020', '#e88a20', 0.9); });
      // swaying lantern
      { const sw = Math.sin(t * 0.9) * 1.6; const x = 150 + sw, y = 15; p.line(150, 0, x, y - 2, '#3a3a40', 1, 0.5); p.rect(x - 2.5, y - 2, 5, 0.5, '#5a4a2a'); p.rect(x - 2, y - 1.5, 4, 6, '#1a2a2a'); p.rect(x - 2.5, y - 1.5, 0.5, 6, '#5a4a2a'); p.rect(x + 2, y - 1.5, 0.5, 6, '#5a4a2a'); p.rect(x - 1.5, y + 0.5, 3, 1.5, '#2a4a4a'); p.rect(x - 0.5, y, 1.5, 0.5, '#9fe8ff', 0.6); p.rect(x - 2.5, y + 4.5, 5, 0.5, '#5a4a2a'); p.line(x - 2, y - 1.5, x + 1, y + 2, '#5a4a2a', 1, 0.5); }
      // a crab scuttles along the right chest
      { const u = (Math.sin(t * 0.6) * 0.5 + 0.5); const x = W - 28 + u * 8, y = 66 + Math.abs(Math.sin(t * 6)) * 0.3; p.ell(x, y, 2, 1.1, '#d8503a'); p.rect(x - 1, y - 1.2, 0.5, 0.6, '#20202a'); p.rect(x + 0.5, y - 1.2, 0.5, 0.6, '#20202a'); p.rect(x - 3, y - 1, 1, 1, '#e8603a'); p.rect(x + 2, y - 1, 1, 1, '#e8603a'); for (let l = 0; l < 3; l++) { const lf = Math.sin(t * 12 + l) > 0 ? 0.5 : 0; p.hp(x - 2 + l * 0.6, y + 1 + lf, '#b8402a'); p.hp(x + 1 + l * 0.6, y + 1 + (0.5 - lf), '#b8402a'); } }
    },
    fg(p, t) {
      // caustic light on the sand + table
      for (let i = 0; i < 46; i++) { const x = (hash(i, 1) * 220 + t * (2 + hash(i, 2) * 2)) % 220 - 14, y = 44 + hash(i, 3) * 60; const w = 3 + Math.sin(t * 1.3 + i) * 1.5; p.rect(x, y, w, 0.5, '#bff4ff', 0.16); p.rect(x + w, y + 0.5, 1.5, 0.5, '#bff4ff', 0.12); }
      // kelp in the corners
      [[2, 6, 30], [6, 5, 22], [W - 8, 4, 28], [W - 3, 6, 34]].forEach(([bx, n, L], i) => { for (let y = 0; y < L; y += 0.5) { const x = bx + Math.sin(t * 1.2 + y / 5 + i) * (y / 10); p.rect(x, 96 - y, 1, 0.5, (Math.floor(y) % 4) ? '#2a7a3a' : '#3fae5a'); if (Math.floor(y * 2) % 9 === 0) p.rect(x + (i % 2 ? 1 : -1.5), 96 - y, 1.5, 0.5, '#3fae5a'); } });
      // rising bubbles
      for (let i = 0; i < 30; i++) { const sp = 6 + hash(i, 1) * 8; const y = 108 - ((t * sp + hash(i, 2) * 110) % 110); const x = hash(i, 3) * 192 + Math.sin(t * 2 + i) * 1.5; const r = 0.5 + (i % 3) * 0.25; p.rect(x, y, r + 0.5, r + 0.5, '#bfe8ff', 0.45); p.hp(x, y, '#ffffff', 0.8); }
    },
    over(p) { p.rect(0, 0, W, H, '#1a6a9a', 0.1); vignette(p, '#01070c', 1); },
  };
  HD.SCENES.push(GALLEON);
})();
