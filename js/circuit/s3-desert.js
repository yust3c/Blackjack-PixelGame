(function () {
  'use strict';
  const { W, H, S, VP, BW, hash, ease, shaft, vignette, mk, P, ring } = HD;
  const HZ = 27; // horizon
  const C = { s0: '#f6deaa', s1: '#ecc88a', s2: '#e0b474', s3: '#cf9c5c', s4: '#b8844a', s5: '#9a6a38', st1: '#e8c894', st2: '#c8a070', st3: '#8a6a44' };
  function pyramid(q, ax, ay, hw, by) {
    for (let y = ay; y < by; y += 0.5) {
      const w = ((y - ay) / (by - ay)) * hw; const course = Math.floor((y - ay) / 1.5) % 2;
      q.rect(ax - w, y, w, 0.5, course ? '#f0c878' : '#e4b868'); q.rect(ax, y, w * 0.85 + 0.5, 0.5, course ? '#b8844a' : '#a87840');
      if (Math.floor((y - ay) * 2) % 3 === 0) { q.rect(ax - w, y, w, 0.5, '#d8a860', 0.6); q.rect(ax, y, w * 0.85, 0.5, '#946436', 0.6); }
      q.hp(ax - w, y, '#fff0c0', 0.8);
    }
    q.rect(ax - 0.5, ay, 1, 1, '#fff4c0'); q.hp(ax, ay - 0.5, '#ffe080');
    // a dark entrance on the lit face
    q.rect(ax - hw * 0.12, by - (by - ay) * 0.3, hw * 0.06 + 0.5, 1, '#5a3a20');
  }
  // ---- dust devil: a leaning funnel of spiralling sand bands with debris and a rolling dust skirt
  function dustDevil(p, k, t) {
    // a solid, grounded whirlwind: it stands on the sand in front of the pyramids, so its body is opaque
    const e = Math.min(1, Math.sin(k * Math.PI) * 2.2);
    if (e <= 0) return;
    const x0 = -16 + k * 224, base = 41.5, Hh = 27;
    const axis = (u) => x0 + Math.sin(u * 3 + t * 2.4) * 1.8 * u + u * 4;          // gentle lean and wobble
    const rad = (u) => 1.2 + Math.pow(u, 1.25) * 7.5;                                // narrow at the ground, wide at the top
    // shadow on the sand
    p.ell(x0 + 5, base + 0.8, 11, 1.6, '#8a5a30', 0.5 * e, true);
    for (let y = 0; y < Hh; y += 0.5) {
      const u = y / Hh, cx = axis(u), r = rad(u), yy = base - y;
      const edge = u > 0.9 ? (1 - (u - 0.9) * 10) : 1;                               // the top frays into the sky
      // body: lit left side, shaded right side
      p.rect(cx - r, yy, 2 * r, 0.5, '#b07c46', 0.95 * e * edge);
      p.rect(cx - r, yy, r * 0.7, 0.5, '#d8a868', 0.95 * e * edge);
      p.rect(cx + r * 0.35, yy, r * 0.65, 0.5, '#7e5430', 0.95 * e * edge);
      p.hp(cx - r, yy, '#f4dca8', 0.9 * e * edge);
      // spiral bands wrapping the funnel (front ones bright, hidden ones skipped)
      for (let b = 0; b < 3; b++) {
        const a = t * 9 - y * 0.55 + b * 2.094;
        if (Math.cos(a) <= 0) continue;
        const sx = cx + Math.sin(a) * r * 0.9, w = 0.5 + Math.cos(a) * r * 0.35;
        p.rect(sx - w / 2, yy, w, 0.5, b === 0 ? '#f0cc8c' : '#9a6a3a', 0.9 * e * edge);
      }
      // ragged dusty fringe
      if (hash(Math.floor(y * 2), Math.floor(t * 12)) > 0.55) p.hp(cx + r + 0.5, yy, '#c8985a', 0.6 * e * edge);
      if (hash(Math.floor(y * 2) + 99, Math.floor(t * 12)) > 0.6) p.hp(cx - r - 0.5, yy, '#e8c890', 0.6 * e * edge);
    }
    // a frayed dusty crown that drifts with the wind
    for (let i = 0; i < 16; i++) {
      const a = t * 3 + i * 0.4, cx = axis(1) + Math.sin(a) * (7 + hash(i, 2) * 3) + 2, cy = base - Hh - hash(i, 3) * 2.5;
      p.rect(cx, cy, 1, 0.5, i % 2 ? '#d8a868' : '#b07c46', 0.55 * e);
    }
    // debris orbiting the funnel: pebbles, a scrap of cloth, bits of brush
    for (let i = 0; i < 14; i++) {
      const u = 0.12 + hash(i, 4) * 0.8, cx = axis(u), r = rad(u) + 1.5;
      const a = t * (7 + hash(i, 5) * 4) + i;
      const px = cx + Math.sin(a) * r, py = base - u * Hh + Math.cos(a * 1.3) * 0.8;
      if (Math.cos(a) < 0) continue;                                                   // behind the funnel: hidden
      if (i % 5 === 0) p.rect(px - 0.5, py - 0.25, 1.5, 1, '#f4ecd8', e);
      else p.rect(px, py, i % 3 ? 0.5 : 1, 0.5, i % 2 ? '#4a3018' : '#6a4a2a', e);
    }
    // dust skirt rolling at the base, in front of the funnel foot
    for (let i = 0; i < 10; i++) {
      const ph = (t * 1.4 + i * 0.37) % 1;
      const dx = (i - 4.5) * 1.9 + Math.sin(t * 3 + i) * 1.2;
      p.ell(x0 + dx, base - ph * 2.5, 1.5 + ph * 2.2, 0.9 + ph, i % 2 ? '#dcb47a' : '#b88850', 0.75 * (1 - ph) * e, true);
    }
    // a tumbleweed bouncing alongside
    { const tx = x0 + 10 + Math.sin(t * 3) * 2, ty = base - 1.2 - Math.abs(Math.sin(t * 5)) * 2.5; for (let a = 0; a < 6.28; a += 0.5) { const rr = 1.4 + hash(Math.round(a * 4), 3) * 0.5; p.hp(tx + Math.cos(a + t * 6) * rr, ty + Math.sin(a + t * 6) * rr, '#6a4a2a', e); } p.hp(tx, ty, '#4a3018', e); }
  }
  // ---- the Oasis: a real pond with palms, reeds, a tent and a camel, shimmering in from the mirage
  function oasisArt(p, t) {
    const ox = 40, oy = 36;
    p.ell(ox, oy + 0.4, 30, 5.2, '#c8985a'); p.ell(ox, oy + 0.2, 28.5, 4.6, '#a8844a');
    p.ell(ox, oy, 27, 4.1, '#4a7a32'); p.ell(ox, oy - 0.2, 26, 3.7, '#5a9a3a');
    p.ell(ox, oy + 0.3, 24, 3.2, '#1e6a9a'); p.ell(ox, oy + 0.2, 22.5, 2.7, '#2a7ab0'); p.ell(ox - 2, oy - 0.2, 17, 1.4, '#4aa0d0');
    p.rect(ox - 14, oy - 0.5, 24, 0.5, '#9ad8f0', 0.8);
    for (let i = 0; i < 18; i++) { const x = ox - 20 + hash(i, 2) * 40, y = oy - 1.5 + hash(i, 3) * 3.5; if (Math.sin(t * 4 + i * 1.7) > 0.6) p.rect(x, y, 1, 0.5, '#e8f8ff', 0.9); }
    // reeds along the bank
    for (let a = 0; a < 6.28; a += 0.21) { const bx = ox + Math.cos(a) * 26.5, by = oy + Math.sin(a) * 3.9; if (by > oy + 1.5) continue; const h = 1 + hash(Math.round(a * 10), 6) * 2.2; const sw = Math.sin(t * 2 + a * 3) * 0.3; p.line(bx, by, bx + sw, by - h, a % 0.42 < 0.21 ? '#3a7a2a' : '#6aaa3a'); }
    // palms (base x, base y, height, lean)
    const palms = [[19, 34.5, 15, -3], [27, 33.8, 20, 2.5], [54, 34.2, 14, 3], [61, 35, 9.5, -1.5]];
    // reflections in the water first
    palms.forEach(([bx, by, h, ln]) => { if (Math.abs(bx - ox) > 22) return; for (let y = 0; y < 4; y += 0.5) p.rect(bx + ln * y / h + Math.sin(t * 5 + y) * 0.25, by + 1 + y, 0.5, 0.5, '#0e4a6a', 0.7); });
    palms.forEach(([bx, by, h, ln], pi) => {
      let tx = bx, ty = by;
      for (let y = 0; y < h; y += 0.5) { const u = y / h; tx = bx + ln * u * u; ty = by - y; p.rect(tx - 0.5, ty, 1.2 - u * 0.3, 0.5, (Math.floor(y * 2) % 3) ? '#7a5a34' : '#5a3a20'); p.hp(tx - 0.5, ty, '#9a7448', 0.7); }
      const sway = Math.sin(t * 1.6 + pi) * 0.5;
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2 + 0.2; const dir = Math.cos(a), up = Math.sin(a);
        for (let r = 0; r < 7; r += 0.5) {
          const fx = tx + dir * r + sway * r / 7, fy = ty - up * r * 0.45 + r * r * 0.07;
          p.rect(fx, fy, 0.5, 0.5, '#2a7a3a'); p.hp(fx, fy - 0.5, up > 0 ? '#5ab84a' : '#3a9a42');
          if (r > 1 && (r * 2) % 2 === 0) p.hp(fx + (dir > 0 ? 0 : -0.5), fy + 0.5, '#1e5a2a');
        }
      }
      p.disc(tx, ty + 1, 0.9, '#6a3a1a'); p.hp(tx - 0.5, ty + 0.5, '#a86a3a');
    });
    // a striped tent
    { const x = 5, y = 34; for (let yy = 0; yy < 5; yy += 0.5) { const w = 2 + yy * 1.6; p.rect(x + 4 - w / 2, y - 5 + yy, w, 0.5, Math.floor(yy) % 2 ? '#8a2a2a' : '#e8d8b8'); } p.rect(x + 3.4, y - 2, 1.2, 2, '#2a1408'); p.rect(x + 4, y - 6.5, 0.5, 1.5, '#5a3a20'); p.rect(x + 4.5, y - 6.5, 1.5, 0.8, '#3a8a5a'); }
    // a camel drinking at the edge
    { const x = 68, y = 31; const c = '#9a6a3a', cd = '#7a4e2a';
      p.ell(x, y, 3.2, 1.7, c); p.disc(x + 0.5, y - 1.6, 1.4, c); p.rect(x - 2.5, y + 1, 0.6, 3.5, cd); p.rect(x - 1.2, y + 1, 0.6, 3.5, c); p.rect(x + 1.2, y + 1, 0.6, 3.5, cd); p.rect(x + 2.4, y + 1, 0.6, 3.5, c);
      const dip = Math.sin(t * 1.2) > 0 ? 0.5 : 0;
      p.line(x - 2.8, y - 0.5, x - 5, y + 2.5 + dip, c, 1, 1); p.ell(x - 5.6, y + 3.2 + dip, 1.2, 0.6, c); p.hp(x - 5.5, y + 2.7 + dip, '#2a1408');
      p.rect(x + 3, y - 0.5, 0.5, 1.5, cd); p.rect(x - 1, y - 2.5, 2.5, 1, '#c83a3a'); p.hp(x - 0.5, y - 2.5, '#ffd75e'); }
  }
  const DESERT = {
    id: 'f-desert', name: 'Desert Mirage', stop: 3, place: 'The open desert',
    pitch: 'Just the table, alone in the open desert. Pyramids stand on the horizon behind Amira, bending in the heat, and the horizon shines like water that isn\'t there. Some days a golden palace stands there too, until you look straight at it.',
    looks: [
      ['Scenery', 'No room at all. Layered dunes lit from one side, three pyramids in stone courses, a sphinx and a broken obelisk on the horizon, half-buried columns, a blazing sun with stepped rings, thin high clouds.'],
      ['Corners', 'A giant stone pharaoh head sunk to the eyes in sand on the left. Fallen column drums, a cracked jar and a bleached camel skull on the right.'],
      ['Floor', 'Wind ripples, footprints leading up to the table, a dune crest smoking with sand.'],
      ['Ambient', 'Heat haze bending the pyramids, the fake lake shimmering and mirroring them, a camel caravan crossing, vultures circling, sand streaming off the crests.'],
      ['Table', 'Teal felt with gold print, sun-bleached rail with gold fittings. The only solid thing in sight.'],
    ],
    felt: { felt: '#1a5a5a', line: '#ffd75e' }, rail: { rail: '#c8a070', light: '#efe2c8', dark: '#8a6a40', metal: '#ffd75e' }, cardBack: '#c9a24a',
    dealer: HD.AMIRA({ scarf: '#fbf6e6', outfit: '#fbf6e6', outfitDark: '#d8cdb0', shirt: '#ffd75e', more: (p) => { p.rect(9, 2, 6, 1, '#ffd75e'); p.px(12, 1, '#ffd75e'); p.px(12, 3, '#2ad0c0'); } }),
    dealerNote: 'Amira, in white robes and a gold headdress. Nobody has seen her arrive or leave.',
    events: [
      { name: 'A golden palace appears', dur: 5000, bg(p, k, st) { st.solid = 0.9 * Math.sin(k * Math.PI); }, end(st) { st.solid = 0; } },
      { name: 'A dust devil', dur: 5200, bg(p, k, st) { st.devil = k; }, end(st) { st.devil = null; } },   // drawn in the scene bg, after the heat haze, so it stands in front of the pyramids
      { name: 'A sandstorm gust', dur: 3000, shake: true, fg(p, k) { const e = Math.sin(k * Math.PI); p.dith(0, 0, W, H, '#d8b070', 0.55 * e); p.rect(0, 0, W, H, '#d8b070', 0.15 * e); for (let i = 0; i < 160; i++) { const x = ((k * 2.5 + hash(i, 1)) % 1) * 240 - 30, y = hash(i, 2) * H; p.rect(x, y, 3 + hash(i, 3) * 5, 0.5, i % 3 ? '#f0d8a0' : '#b8884a', 0.8 * e); } } },
      { name: 'The Oasis', secret: true, dur: 9000, bg(p, k, st) { st.oasis = ease(k, 0.22, 0.15); }, end(st) { st.oasis = 0; } },
    ],
    room(p, st) {
      // ---- sky
      p.vgrad(0, 0, W, HZ, ['#4a90d0', '#5a9cd8', '#6eaade', '#84b8e2', '#9cc6e6', '#b6d4e8', '#cfe0e6', '#e6e8d8']);
      [[30, 6, 26], [70, 3.5, 18], [124, 9, 30]].forEach(([x, y, w]) => { for (let k = 0; k < w; k += 0.5) { const o = Math.sin((k / w) * Math.PI); p.rect(x + k, y + Math.sin(k / 4) * 0.4, 0.5, 0.5, '#f4f8fa', 0.6 * o); if (k % 3 < 1.5) p.rect(x + k + 2, y + 1, 0.5, 0.5, '#e0ecf2', 0.4 * o); } });
      // sun with stepped rings and rays
      const sx = 160, sy = 8;
      [[13, 0.1], [10, 0.12], [7.5, 0.18]].forEach(([r, o]) => p.disc(sx, sy, r, '#fff8e0', o));
      for (let a = 0; a < 16; a++) { const ang = (a / 16) * Math.PI * 2; for (let r = 6; r < (a % 2 ? 11 : 15); r += 0.5) p.hp(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r, '#fffbe8', 0.5); }
      p.disc(sx, sy, 5, '#fffde8'); p.disc(sx, sy, 4, '#ffffff');
      // ---- far layer (baked, gets the heat haze): pyramids, sphinx, obelisk, far dunes
      const pc = mk(W * S, 32 * S); const q = P(pc.getContext('2d')); st.pyr = pc;
      for (let x = 0; x < W; x += 0.5) { const h = 1.5 + 2 * Math.abs(Math.sin(x / 23)) + Math.abs(Math.sin(x / 7)) * 0.8; q.rect(x, HZ - h, 0.5, h + 5, '#e8c890'); q.hp(x, HZ - h, '#f4dca8'); }
      pyramid(q, 70, 11, 24, HZ); pyramid(q, 118, 16.5, 11, HZ); pyramid(q, 138, 20, 6, HZ);
      // sphinx
      { const x = 30, y = HZ - 1; q.rect(x, y - 2.5, 12, 2.5, '#d8a868'); q.rect(x, y - 2.5, 12, 0.5, '#f0c878'); q.rect(x + 9, y - 5.5, 3.5, 3.5, '#d8a868'); q.rect(x + 8.5, y - 6, 4.5, 1.5, '#c89858'); q.rect(x + 8.5, y - 4.5, 1, 2.5, '#c89858'); q.hp(x + 11.5, y - 4.5, '#6a4a28'); q.rect(x + 12, y - 1, 2.5, 1, '#d8a868'); q.rect(x + 1, y - 2.5, 0.5, 2.5, '#a87840'); }
      // obelisk, broken
      { const x = 158; q.rect(x, HZ - 10, 2, 10, '#e4b868'); q.rect(x + 1.5, HZ - 10, 0.5, 10, '#a87840'); q.rect(x, HZ - 10.5, 1.5, 0.5, '#f0c878'); for (let y = HZ - 9; y < HZ - 1; y += 1.5) q.hp(x + 0.5, y, '#946436'); q.rect(x + 3, HZ - 1.5, 4, 1.5, '#d8a860'); }
      for (let x = 0; x < W; x += 0.5) { const h = 0.8 + Math.abs(Math.sin(x / 11 + 2)) * 1.2; q.rect(x, HZ - h + 1.5, 0.5, h + 4, '#dcb070'); }
      // ---- ghost palace (event)
      const gc = mk(W * S, 32 * S); const g = P(gc.getContext('2d')); st.ghost = gc;
      [[56, 4], [74, 3], [118, 3], [136, 4]].forEach(([x, w]) => { g.rect(x - w / 2, 7, w, 20, '#ffd75e'); g.rect(x - w / 2, 7, 0.5, 20, '#fff4c0'); g.rect(x + w / 2 - 0.5, 7, 0.5, 20, '#c89020'); g.disc(x, 5.5, w * 0.7, '#ffd75e'); g.rect(x - 0.25, 1.5, 0.5, 2.5, '#ffd75e'); g.rect(x - w / 2 - 1, 7, w + 2, 1, '#e8b040'); });
      g.rect(58, 14, 76, 13, '#f0c040'); g.rect(58, 14, 76, 0.5, '#fff4c0');
      for (let x = 60; x < 132; x += 4) { g.rect(x, 18, 2, 9, '#c89020'); g.disc(x + 1, 18, 1, '#c89020'); }
      g.disc(96, 10, 11, '#ffd75e'); g.disc(96, 10, 9.5, '#fff0a0'); g.rect(85, 10, 22, 5, '#f0c040'); g.rect(95.75, -2, 0.5, 3, '#ffd75e'); g.disc(96, -2.5, 0.8, '#fff4c0');
      for (let x = 84; x < 108; x += 3) g.rect(x, 11.5, 1.5, 3, '#c89020');
      // ---- ground: dunes in perspective, lit crest / shaded lee, ripples
      for (let y = HZ; y < H; y += 0.5) {
        const sc = Math.max(0.12, (y + 0.25 - VP.y) / (BW.bottom - VP.y)); const zw = 1 / sc;
        let run = null, rx = 0;
        const flush = (x) => { if (run) p.rect(rx, y, x - rx, 0.5, run); run = null; };
        for (let x = 0; x <= W; x += 0.5) {
          let c = null;
          if (x < W) {
            const xw = (x + 0.25 - VP.x) / sc;
            const dune = Math.sin(xw * 0.045 + zw * 2.2) + 0.6 * Math.sin(xw * 0.11 - zw * 3.1);
            const slope = Math.cos(xw * 0.045 + zw * 2.2);
            const rip = Math.sin(xw * 0.55 + zw * 34 + dune * 3);
            c = slope > 0.55 ? C.s0 : slope > 0 ? C.s1 : slope > -0.6 ? C.s2 : C.s3;
            if (rip > 0.86) c = slope > 0 ? '#fbe8bc' : C.s1; else if (rip < -0.9) c = slope > 0 ? C.s2 : C.s4;
            if (y < HZ + 2) c = '#e0b878';
          }
          if (c !== run) { flush(x); if (c) { run = c; rx = x; } }
        }
        flush(W);
      }
      // half-buried columns in the middle distance
      [[30, 33, 2.5, 7], [42, 34, 2.4, 4], [150, 34, 2.6, 6.5]].forEach(([x, y, w, h]) => { p.rect(x, y - h, w, h, C.st1); p.rect(x + w - 0.8, y - h, 0.8, h, C.st3); p.rect(x - 0.5, y - h - 0.5, w + 1, 1, C.st2); for (let k = 1; k < h; k += 2) p.rect(x + 0.5, y - h + k, 0.5, 1, C.st2); p.ell(x + w / 2, y, w, 0.8, C.s2); });
      // footprints to the table
      for (let i = 0; i < 9; i++) { const k = i / 8; const y = 104 - k * 14, x = 96 + (i % 2 ? 2 : -2) * (1 - k * 0.4); p.ell(x, y, 0.9 - k * 0.3, 0.5, C.s4); p.hp(x, y - 0.5, C.s5); }
      // ---- left corner: the pharaoh head sunk in sand
      { const x = 14, y = 70;
        p.ell(x, y + 6, 18, 4, C.s3); p.ell(x - 1, y + 5, 16, 3, C.s2);
        // nemes headdress
        p.rect(x - 11, y - 14, 22, 18, '#d8b070'); for (let k = 0; k < 18; k += 2) p.rect(x - 11, y - 14 + k, 22, 1, '#3a6a9a', 0.85);
        p.rect(x - 13, y - 6, 4, 12, '#d8b070'); p.rect(x + 9, y - 6, 4, 12, '#d8b070'); for (let k = 0; k < 12; k += 2) { p.rect(x - 13, y - 6 + k, 4, 1, '#3a6a9a', 0.85); p.rect(x + 9, y - 6 + k, 4, 1, '#3a6a9a', 0.85); }
        p.rect(x - 11, y - 15, 22, 1.5, '#c8a060'); p.disc(x, y - 15, 2, '#e8c070'); p.rect(x - 0.5, y - 18, 1, 3, '#e8c070'); p.hp(x, y - 18.5, '#ffd75e');
        // face
        p.rect(x - 7, y - 10, 14, 15, C.st1); p.rect(x + 3, y - 10, 4, 15, C.st2); p.rect(x - 7, y - 10, 14, 0.5, '#f4dcb0');
        p.rect(x - 5.5, y - 5, 4, 1, '#3a2414'); p.rect(x + 1.5, y - 5, 4, 1, '#3a2414'); p.rect(x - 6, y - 6.5, 5, 0.5, C.st3); p.rect(x + 1, y - 6.5, 5, 0.5, C.st3);
        p.rect(x - 4, y - 4, 1.5, 0.5, '#f4dcb0'); p.rect(x - 0.5, y - 4, 1.5, 4, C.st2); p.rect(x - 0.5, y - 0.5, 2, 0.5, C.st3);
        p.line(x - 3, y - 9, x - 1, y - 2, C.st3, 0.9); p.line(x - 1, y - 2, x - 2, y + 2, C.st3, 0.9); // crack
        p.rect(x - 2.5, y + 2, 5, 0.5, '#8a5a3a'); // lips line, rest sunk
        // sand drift over the chin
        for (let k = -16; k < 18; k += 0.5) { const hh = 3 + 2 * Math.cos(k / 8) + hash(k * 2, 4) * 0.6; p.rect(x + k, y + 5 - hh + 3, 0.5, hh + 4, k > 4 ? C.s2 : C.s1); p.hp(x + k, y + 5 - hh + 3, '#fbe8bc'); }
      }
      // ---- right corner: fallen column drums, a jar, a camel skull
      { const x = W - 22, y = 72;
        p.ell(x + 11, y + 4, 14, 3, C.s3);
        p.rect(x + 2, y - 7, 14, 9, C.st1); p.ell(x + 2, y - 2.5, 2, 4.5, C.st2); p.ell(x + 16, y - 2.5, 2.5, 4.5, '#f0d4a4'); p.ell(x + 16, y - 2.5, 1.5, 3, C.st2); for (let k = 0; k < 9; k += 1.5) p.rect(x + 2, y - 7 + k, 14, 0.5, C.st2, 0.7); p.rect(x + 2, y + 1.5, 14, 0.5, C.st3);
        p.rect(x + 12, y - 17, 8, 10, C.st1); p.rect(x + 18, y - 17, 2, 10, C.st3); p.rect(x + 11, y - 17.5, 10, 1.5, C.st2); for (let k = 13; k < 18; k += 1.5) p.rect(x + k, y - 15.5, 0.5, 8, C.st2);
        // jar
        p.ell(x + 6, y - 11, 3, 3.5, '#b8643a'); p.rect(x + 5, y - 16, 2, 2, '#a85430'); p.rect(x + 4.5, y - 16.5, 3, 0.5, '#c87a4a'); p.hp(x + 4.5, y - 12, '#e8a070'); p.line(x + 7, y - 13, x + 8.5, y - 9, '#5a2a14', 1);
        // camel skull
        p.ell(x - 4, y + 2, 3.5, 1.6, '#f4ecd8'); p.rect(x - 9, y + 1.5, 5, 1.2, '#f4ecd8'); p.rect(x - 4, y + 1.3, 1, 0.8, '#5a4a3a'); p.rect(x - 9, y + 2.7, 4, 0.5, '#c8c0a8'); for (let t2 = 0; t2 < 4; t2++) p.hp(x - 8.5 + t2, y + 2.7, '#fff');
        for (let k = -6; k < 24; k += 0.5) { const hh = 1.5 + Math.sin(k / 5) + hash(k * 2, 7) * 0.5; p.rect(x + k, y + 3 - hh + 2, 0.5, hh + 3, C.s1); p.hp(x + k, y + 3 - hh + 2, '#fbe8bc'); }
      }
    },
    bg(p, t, st) {
      // heat haze: the far layer bends row by row
      for (let y = 0; y < 32; y += 0.5) { const dx = Math.round(Math.sin(t * 3.5 + y * 0.9) * (y > 20 ? 1.4 : 0.6) * 2) / 2; p.g.drawImage(st.pyr, 0, y * S, W * S, 1, dx, y, W, 0.5); }
      // the fake lake mirrors the pyramids
      p.g.save(); p.g.globalAlpha = 0.28; p.g.translate(0, HZ * 2 - 0.5); p.g.scale(1, -1); for (let y = 18; y < HZ; y += 0.5) p.g.drawImage(st.pyr, 0, y * S, W * S, 1, Math.round(Math.sin(t * 5 + y * 2) * 3) / 2, y, W, 0.5); p.g.restore();
      for (let x = 0; x < W; x += 0.5) { const y = HZ + Math.round(Math.sin(t * 4 + x / 4) * 1) / 2; p.rect(x, y, 0.5, 0.5, '#bfe0f0', 0.45 + 0.25 * Math.sin(t * 3 + x / 7)); p.rect(x, y + 0.5, 0.5, 0.5, '#d8ecf4', 0.3); if (Math.sin(x * 1.3 + t * 6) > 0.95) p.hp(x, y - 0.5, '#ffffff'); }
      // caravan
      for (let c = 0; c < 5; c++) { const x = ((t * 1.4 + c * 6) % 240) - 24; const bob = Math.sin(t * 4 + c) > 0 ? 0.5 : 0; const y = 23.5 + bob; const col = '#6a4a2a'; p.rect(x, y, 4, 1.5, col); p.rect(x + 1, y - 0.5, 1.5, 0.5, col); p.rect(x + 4, y - 1.5, 0.5, 2, col); p.rect(x + 4, y - 2, 1.5, 0.5, col); const lg = Math.sin(t * 8 + c) > 0 ? 0.5 : 0; p.rect(x + 0.5 + lg, y + 1.5, 0.5, 1.5, col); p.rect(x + 3 - lg, y + 1.5, 0.5, 1.5, col); if (c % 2) { p.rect(x + 1.5, y - 1.5, 1, 1, '#3a5a8a'); p.hp(x + 1.75, y - 2, '#e8e0d0'); } }
      // vultures circling
      for (let v = 0; v < 3; v++) { const a = t * 0.5 + v * 2.1; const x = 40 + v * 14 + Math.cos(a) * 12, y = 9 + Math.sin(a) * 3; const f = Math.sin(t * 5 + v) > 0; p.rect(x - 1.5, y + (f ? -0.5 : 0), 1.5, 0.5, '#2a1a14'); p.rect(x, y, 1, 0.5, '#2a1a14'); p.rect(x + 1, y + (f ? -0.5 : 0), 1.5, 0.5, '#2a1a14'); }
      if (st.devil != null) dustDevil(p, st.devil, t);
      if (st.oasis) {
        const e = st.oasis; if (!st.oc) { st.oc = mk(W * S, 48 * S); st.oq = P(st.oc.getContext('2d')); }
        const q = st.oq; q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, W * S, 48 * S); q.g.setTransform(S, 0, 0, S, 0, 0); oasisArt(q, t);
        p.g.globalAlpha = Math.min(1, e * 1.4); for (let y = 8; y < 48; y += 0.5) p.g.drawImage(st.oc, 0, y * S, W * S, 1, Math.round(Math.sin(t * 5 + y * 1.7) * (1 - e) * 12) / 2, y, W, 0.5); p.g.globalAlpha = 1;
      }
      if (st.solid) { p.g.globalAlpha = st.solid; for (let y = 0; y < 32; y += 0.5) p.g.drawImage(st.ghost, 0, y * S, W * S, 1, Math.round(Math.sin(t * 4 + y * 1.3) * (1 - st.solid) * 6) / 2, y, W, 0.5); p.g.globalAlpha = 1; }
    },
    fg(p, t) {
      // sand streaming off the crests and drifting past
      for (let i = 0; i < 34; i++) { const u = (t * (0.18 + hash(i, 1) * 0.3) + hash(i, 2)) % 1; p.rect(u * 240 - 30, 36 + hash(i, 3) * 70, 2 + hash(i, 4) * 5, 0.5, '#fbe8bc', 0.45); }
      for (let k = 0; k < 14; k++) { const ph = (t * 2 + k * 0.7) % 3; p.rect(2 + k * 1.2 + ph * 3, 60 - ph * 1.5 - k * 0.3, 1, 0.5, '#fbe8bc', 0.5 * (1 - ph / 3)); }
    },
    over(p) { p.rect(0, 0, W, H, '#fff4d0', 0.05); p.dith(0, 0, W, 2, '#fff8e0', 0.25); },
  };
  HD.SCENES.push(DESERT);
})();
