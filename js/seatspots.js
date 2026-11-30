/* Betting spots: every casino prints its own spot on the felt under each seat, and gives the seat's name tag and
   bet tag its own look. The spots are small pixel pictures drawn on canvases in a layer under the seats
   (#seat-spots), so the chips and cards sit on top of them. Only the 3/4 table view in a casino has them;
   Practice and the stacked phone layout keep the plain look.
   Each spot is a shader over the felt plane: u, v run -1..1 across the oval (v > 0 is the side nearest the player),
   r is the distance from the centre and a the angle. Designs chosen by Nicolás on 2026-11-26. */
(function (root) {
  'use strict';

  const TAU = Math.PI * 2;
  const frac = (x) => x - Math.floor(x);
  const sector = (a, n, off = 0) => Math.floor(frac(a / TAU + off) * n);
  const angDist = (a, b) => { const d = Math.abs(frac((a - b) / TAU)) * TAU; return Math.min(d, TAU - d); };
  const h2 = (x, y) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822507); n ^= n >>> 13; return (n >>> 0) / 4294967295; };
  const HEAT = ['#2a0804', '#5a1606', '#8a2a0a', '#c0501a', '#f07a24', '#ffb347', '#ffd88a', '#fff6e0'];
  const heat = (x) => HEAT[Math.max(0, Math.min(HEAT.length - 1, Math.floor(x * HEAT.length)))];
  const goldBevel = (u, v) => { const l = -u * 0.4 - v * 0.9; return l > 0.5 ? '#fff0b0' : l > 0.05 ? '#f2c94a' : l > -0.45 ? '#d4a73a' : '#9a7014'; };
  const shineAt = (t, u, v, period = 64) => { const k = t % period; if (k > 11) return false; const pos = -1.7 + k * 0.32, d = (u - v * 0.7) - pos; return d > -0.1 && d < 0.1; };

  // Sprite space: a 46x44 canvas, the oval centred at (CX, CY) with radii RX, RY, drawn at PX screen px per pixel.
  const SW = 46, SH = 44, CX = 23, CY = 30, RX = 20, RY = 13, PX = 2;
  class P {
    constructor(g) { this.g = g; }
    px(x, y, c) { if (!c) return; this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    rect(x, y, w, h, c) { if (!c) return; this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), w, h); }
    plane(fn, ext = 1.25) {
      for (let y = Math.floor(CY - RY * ext); y <= CY + RY * ext; y++) for (let x = Math.floor(CX - RX * ext); x <= CX + RX * ext; x++) {
        const u = (x + 0.5 - CX) / RX, v = (y + 0.5 - CY) / RY, r = Math.hypot(u, v);
        this.px(x, y, fn(u, v, r, Math.atan2(v, u), x, y));
      }
    }
    at(u, v) { return [CX + u * RX, CY + v * RY]; }
  }

  const DESIGNS = {
    corner: { // The Corner: Lucky Chip
      spot(p, t, st) {
        p.plane((u, v, r, a) => { if (r > 1) return null; const sh = shineAt(t, u, v);
          if (r > 0.86) { const s = sector(a, 16); if (r > 0.88 && r < 0.97 && angDist(a, (s + 0.5) * TAU / 16) < 0.1) return (s + Math.floor(t / 5)) % 4 === 0 ? '#ffffff' : '#fff6c8'; return sh ? '#ffffff' : goldBevel(u, v); }
          if (r > 0.83) return '#5a1214';
          if (r > 0.6) { const ins = sector(a, 8, 1 / 16) % 2 === 0; const lit = -u * 0.3 - v * 0.9; if (sh) return ins ? '#ffffff' : '#ff8a8f'; if (ins) return lit > 0.2 ? '#ffffff' : lit > -0.3 ? '#fbf6e6' : '#d8ccb0'; return lit > 0.3 ? '#e8484e' : lit > -0.3 ? '#c8303a' : '#9a2028'; }
          if (r > 0.56) return goldBevel(u, v);
          if (sh) return '#ffffff'; return v < -0.2 ? '#fffaf0' : '#f4ead2'; });
      },
      css: {"plate":"background:#c8303a;color:#fff6c8;box-shadow:inset 0 2px 0 #e8484e,inset 0 -2px 0 #9a2028,0 0 0 2px #f2c94a,0 0 0 4px #5a1214;","n":"background:#fbf6e6;color:#c8303a;border-radius:7px;box-shadow:inset 0 0 0 1px #f2c94a;","bot":"background:#3a6fd8;color:#fff;","sel":"box-shadow:inset 0 2px 0 #e8484e,inset 0 -2px 0 #9a2028,0 0 0 2px #fff6c8,0 0 0 4px #f2c94a;","amt":"background:#fbf6e6;color:#c8303a;box-shadow:0 0 0 2px #f2c94a,0 0 0 3px #5a1214;"},
    },
    orbit: { // Orbit Station: Holo Pad
      spot(p, t, st) {
        p.plane((u, v, r, a) => { if (r > 0.92 && r < 1.0) return '#7ff0ff'; if (r > 0.74 && r < 0.82) return sector(a, 14, t * 0.01) % 2 ? '#3fc8d8' : null; if (r > 0.52 && r < 0.58) return '#2aa8b8'; if (r < 0.52 && (Math.round((v + 1) * RY) + t) % 4 === 0) return '#169494'; return null; });
      },
      css: {"plate":"background:rgba(10,40,48,.82);color:#bff8ff;box-shadow:0 0 0 2px #7ff0ff;","n":"background:transparent;color:#7ff0ff;box-shadow:inset 0 0 0 2px #7ff0ff;","bot":"background:#7ff0ff;color:#0a2830;","sel":"box-shadow:0 0 0 2px #ffffff;background:rgba(20,90,100,.92);color:#fff;","amt":"background:rgba(10,40,48,.9);color:#7ff0ff;box-shadow:0 0 0 2px #7ff0ff;"},
    },
    deco: { // Grand Hotel: Deco Sunburst, upgraded
      spot(p, t, st) {
        const g = (t % 46) / 46 * TAU;
        p.plane((u, v, r, a) => { if (r > 1) return null; const sc = 0.9 + Math.abs(Math.cos(a * 14)) * 0.07; if (r > sc) return v < 0 ? '#fff0b0' : '#e9d27a'; if (r > 0.88) return '#8a6a1a'; if (r > 0.83) return '#0b1a3a';
          if (r > 0.42) { const f = frac(a / TAU * 24), w = 0.34 + (r - 0.42) * 0.75; if (f > w) return r > 0.6 ? '#1b468a' : '#143468'; if (angDist(a, g) < 0.16) return '#ffffff'; return f < w * 0.28 ? '#fff0b0' : f < w * 0.75 ? '#e0bd5c' : '#a8801c'; }
          if (r > 0.38) return '#e9d27a'; if (r > 0.34) return '#0b1a3a'; if (r > 0.3) return '#c9a24a'; return '#0b1a3a'; });
        [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([u, v], i) => { const [x, y] = p.at(u * 0.36, v * 0.36); const on = (t + i * 6) % 24 < 3; p.px(x, y, on ? '#ffffff' : '#7fd8ff'); if (on) { p.px(x - 1, y, '#bfe8ff'); p.px(x + 1, y, '#bfe8ff'); } });
      },
      css: {"plate":"background:#e0bd5c;color:#0b1a3a;box-shadow:inset 0 2px 0 #fff0b0,inset 0 -2px 0 #8a6a1a,0 0 0 2px #0b1a3a;clip-path:polygon(4px 0,calc(100% - 4px) 0,100% 4px,100% calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,0 calc(100% - 4px),0 4px);background-image:linear-gradient(90deg,transparent 0 calc(100% - 8px),#0b1a3a calc(100% - 8px) calc(100% - 6px),transparent calc(100% - 6px));padding-right:12px;","n":"background:#0b1a3a;color:#e9d27a;box-shadow:inset 0 0 0 1px #e9d27a;","bot":"background:#0b1a3a;color:#7fd8ff;","sel":"background:#fff0b0;","amt":"background:#0b1a3a;color:#fff0b0;box-shadow:0 0 0 2px #e9d27a,0 0 0 3px #0b1a3a;"},
    },
    liner: { // Star Liner: Nebula Porthole, upgraded
      spot(p, t, st) {
        const shoot = t % 60, sx0 = -0.7 + shoot * 0.25;
        p.plane((u, v, r, a, x, y) => { if (r > 1) return null;
          if (r > 0.78) { const s = sector(a, 10); if (angDist(a, (s + 0.5) * TAU / 10) < 0.1 && r > 0.82 && r < 0.95) return v < 0 ? '#3a2408' : '#2a1404'; const sh = -u * 0.4 - v * 0.9 + (r > 0.92 ? 0.25 : 0); return sh > 0.55 ? '#fff0b0' : sh > 0.15 ? '#e8c060' : sh > -0.3 ? '#c4922a' : sh > -0.7 ? '#8a5a0a' : '#5a3a08'; }
          if (r > 0.74) return '#1a0a04';
          const refl = (u - v * 0.6) > 0.25 && (u - v * 0.6) < 0.36 && (x + y) % 2 === 0;
          if (shoot < 7 && Math.abs((v + 0.35) - (u - sx0) * 0.35) < 0.06 && u < sx0 && u > sx0 - 0.35) return u > sx0 - 0.08 ? '#ffffff' : '#bfe8ff';
          if (h2(x + Math.floor(t / 5), y) > 0.965) return '#ffffff';
          if (h2(x + Math.floor(t / 14), y + 99) > 0.95) return '#8a8ab8';
          const n1 = Math.sin(u * 4 + t * 0.04) + Math.sin(v * 5 - u * 2 + t * 0.03) + Math.sin((u + v) * 3), n2 = Math.sin(u * 7 - t * 0.05) + Math.sin(v * 6 + u * 3 + 1);
          let c = n1 > 1.5 ? '#ff9ae8' : n1 > 0.9 ? '#e070d8' : n1 > 0.2 ? '#9a3aa8' : n1 > -0.6 ? '#4a1d7a' : '#120826';
          if (n2 > 1.4 && n1 > 0) c = n2 > 1.7 ? '#bff8ff' : '#5ab8e8';
          if (refl) c = '#d8c8ff';
          return c; });
      },
      css: {"plate":"background:#d4a73a;color:#2a1408;box-shadow:inset 0 2px 0 #fff0b0,inset 0 -2px 0 #8a5a0a,0 0 0 2px #2e0c0c;background-image:radial-gradient(circle,#5a3a08 1px,transparent 1.5px),radial-gradient(circle,#5a3a08 1px,transparent 1.5px);background-size:4px 4px,4px 4px;background-position:2px 50%,calc(100% - 2px) 50%;background-repeat:no-repeat;padding-left:8px;padding-right:10px;","n":"background:#120826;color:#ff9ae8;border-radius:7px;box-shadow:inset 0 0 0 1px #e070d8;","bot":"background:#2e0c0c;color:#ffe08a;","sel":"box-shadow:inset 0 2px 0 #fff0b0,inset 0 -2px 0 #8a5a0a,0 0 0 2px #e070d8,0 0 0 4px #2e0c0c;","amt":"background:#120826;color:#ff9ae8;box-shadow:0 0 0 2px #d4a73a,0 0 0 3px #2e0c0c;"},
    },
    neon: { // Neon: Synthwave Sunset
      spot(p, t, st) {
        const hz = 0.12, hy = CY + hz * RY;
        p.plane((u, v, r, a, x, y) => { if (r > 1) return null; if (r > 0.88) return r > 0.92 && r < 0.97 ? '#d8ffff' : '#7ff0ff'; if (r > 0.84) return '#0a2830';
          if (v < hz) { const sx = x + 0.5 - CX, sy = y + 0.5 - hy, d = Math.hypot(sx, sy);
            if (d < 10) { if (sy > -6 && ((Math.floor(sy) + 20 + Math.floor(t / 4)) % 3 === 0)) return '#d8327a'; return sy < -6 ? '#ffe03a' : sy < -3 ? '#ffb03a' : sy < -1 ? '#ff7a4a' : '#ff4a8a'; }
            if (v < -0.55) return h2(x, y) > 0.92 ? '#ffffff' : '#1a0a3a'; return v < -0.25 ? '#3a1060' : v < 0 ? '#7a1a7a' : '#d8327a'; }
          const dz = 1 / (v - hz + 0.06); if (frac(dz * 0.35 - t * 0.06) < 0.14) return '#ff4ad8'; if (frac(u * dz * 0.25 + 0.5) < 0.09) return '#ff4ad8'; return '#14062a'; });
      },
      css: {"plate":"background:linear-gradient(#ff4ad8 0 50%,#7a1a9a 50%);color:#fff;text-shadow:1px 1px 0 #2a0a4a;box-shadow:0 0 0 2px #7ff0ff,0 0 0 4px #14062a;","n":"background:#14062a;color:#ffe03a;","bot":"background:#7ff0ff;color:#14062a;text-shadow:none;","sel":"box-shadow:0 0 0 2px #ffe03a,0 0 0 4px #ff4ad8;","amt":"background:#14062a;color:#ffe03a;box-shadow:0 0 0 2px #ff4ad8;"},
    },
    mars: { // Mars Neon: Holo Mars, redone
      spot(p, t, st) {
        p.plane((u, v, r, a) => { if (r > 1) return null; if (r > 0.9) return '#7ff0ff'; if (r > 0.8) return sector(a, 24) % 2 ? '#2aa8b8' : '#0a3a40'; const w = frac(t / 22); if (Math.abs(r - w * 0.8) < 0.05) return '#1f7a88'; return '#0a2a30'; });
        const R = 11, gx = CX, gy = CY - 13, rot = t * 0.04, glitch = t % 41 < 2;
        for (let y = gy + R; y <= CY - 1; y++) { const half = 2 + (y - gy - R) * 0.9; for (let x = Math.ceil(gx - half); x <= gx + half; x++) if ((x + y + t) % 3 === 0) p.px(x, y, '#1f8a98'); }
        for (let dy = -R - 1; dy <= R + 1; dy++) {
          const shift = glitch && (dy === 2 || dy === 3) ? 2 : 0;
          for (let dx = -R - 1; dx <= R + 1; dx++) {
            const d = Math.hypot(dx + 0.5, dy + 0.5); if (d > R + 0.6) continue; const X = gx + dx + shift, Y = gy + dy;
            if (d > R - 0.4) { p.px(X, Y, '#7ff0ff'); continue; }
            const nx = (dx + 0.5) / R, ny = (dy + 0.5) / R, z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lat = Math.asin(ny);
            const lonF = Math.atan2(nx, z) + rot, lonB = Math.atan2(nx, -z) + rot;
            const gridF = frac(lonF / (Math.PI / 4)) < 0.09 || frac(lat / (Math.PI / 6) + 0.5) < 0.08;
            const gridB = frac(lonB / (Math.PI / 4)) < 0.09;
            const plains = Math.sin(lonF * 2 + 1) + Math.sin(lat * 3 + lonF) > 1.0, cap = lat < -1.05;
            const scan = ((dy + R + Math.floor(t / 2)) % 8) === 0;
            let c = null;
            if (gridB) c = '#145a64';
            if (plains) c = '#1a6a78'; if (cap) c = '#bff8ff';
            if (gridF) c = z > 0.5 ? '#d8ffff' : '#7ff0ff';
            if (scan) c = c ? '#ffffff' : '#3fc8d8';
            if (!c && (dx + dy) % 2 === 0) c = '#0e4650';
            p.px(X, Y, c);
          }
        }
      },
      css: {"plate":"background:rgba(8,30,36,.9);color:#d8ffff;box-shadow:0 0 0 2px #7ff0ff,0 0 0 4px #0a2a30;background-image:repeating-linear-gradient(#0a2a30 0 1px,transparent 1px 3px);","n":"background:#7ff0ff;color:#0a2a30;","bot":"background:#c25a26;color:#fff;","sel":"box-shadow:0 0 0 2px #ffffff,0 0 0 4px #7ff0ff;","amt":"background:#0a2a30;color:#d8ffff;box-shadow:0 0 0 2px #7ff0ff;"},
    },
    vip: { // VIP Lounge: Tufted Velvet, upgraded
      spot(p, t, st) {
        const sh = frac(t / 60) * 4 - 2;
        p.plane((u, v, r, a) => { if (r > 1) return null;
          if (r > 0.88) { const tw = frac(a / TAU * 36 + r * 3); return tw < 0.45 ? (v < 0 ? '#fff0b0' : '#e0bd5c') : (v < 0 ? '#c9a24a' : '#8a6a1a'); }
          if (r > 0.85) return '#1a0a24';
          const pp = (u + v * 0.9) * 1.5 + 0.5, qq = (u - v * 0.9) * 1.5 + 0.5, fp = frac(pp), fq = frac(qq), dp = fp - 0.5, dq = fq - 0.5;
          const nearBtn = Math.max(Math.abs(fp - 0.5 < 0 ? fp : fp - 1), 0), bd = Math.hypot(Math.min(fp, 1 - fp), Math.min(fq, 1 - fq));
          if (bd < 0.11) return bd < 0.06 && fp > 0.5 && fq > 0.5 ? '#fff0b0' : '#c9a24a';
          if (bd < 0.16) return '#1a0a24';
          if (Math.min(fp, 1 - fp) < 0.04 || Math.min(fq, 1 - fq) < 0.04) return '#2a0e3a';
          const puff = 1 - (dp * dp + dq * dq) * 3.2, light = puff * 0.6 + (-dp - dq * 0.2) * 0.5;
          const shine = Math.abs(u + v - sh) < 0.14 && puff > 0.5;
          if (shine) return '#b88ad8';
          return light > 0.6 ? '#8a5aaa' : light > 0.4 ? '#74449a' : light > 0.2 ? '#5e3082' : light > 0 ? '#4a1e6a' : '#381454'; });
      },
      css: {"plate":"background:#5e3082;color:#f4ead2;box-shadow:inset 0 2px 0 #8a5aaa,inset 0 -2px 0 #381454,0 0 0 2px #e0bd5c,0 0 0 3px #8a6a1a;","n":"background:#c9a24a;color:#2a0e3a;border-radius:7px;box-shadow:inset 1px 1px 0 #fff0b0;","bot":"background:#2a0e3a;color:#fff0b0;","sel":"box-shadow:inset 0 2px 0 #8a5aaa,inset 0 -2px 0 #381454,0 0 0 2px #fff0b0,0 0 0 4px #c9a24a;","amt":"background:#2a0e3a;color:#fff0b0;box-shadow:0 0 0 2px #e0bd5c,0 0 0 3px #8a6a1a;"},
    },
    horizon: { // Event Horizon: Accretion Disk, polished
      spot(p, t, st) {
        p.plane((u, v, r, a) => { if (r > 1) return null; const arm = Math.sin(a * 2 + Math.log(Math.max(r, 0.05)) * 5.5 - t * 0.12) * 0.5 + 0.5;
          if (arm < 0.32 && r > 0.45) return arm < 0.18 ? null : HEAT[0]; let x = arm * 0.5 + (1 - r) * 0.55 + (-u) * 0.16; if (r > 0.86) x -= (r - 0.86) * 3; return x < 0.12 ? null : heat(x); });
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const d = Math.hypot(dx, dy * 1.1); if (d < 4.6) p.px(CX + dx, CY + dy, '#000'); else if (d < 5.6) p.px(CX + dx, CY + dy, dx < 0 ? '#fff6e0' : '#ffd88a'); }
        for (let i = 0; i < 3; i++) { const ph = frac(t / 45 + i / 3), rr = 1 - ph * 0.7, an = ph * TAU * 1.6 + i * 2; const [x, y] = p.at(Math.cos(an) * rr, Math.sin(an) * rr); p.px(x, y, '#ffffff'); }
      },
      css: {"plate":"background:#0a0818;color:#ffd88a;box-shadow:0 0 0 2px #f07a24,0 0 0 4px #000;","n":"background:#000;color:#ffb347;box-shadow:inset 0 0 0 1px #ffd88a;border-radius:7px;","bot":"background:#5a1606;color:#ffd88a;","sel":"box-shadow:0 0 0 2px #fff6e0,0 0 0 4px #f07a24;","amt":"background:#000;color:#fff6e0;box-shadow:0 0 0 2px #f07a24;"},
    },
  };

  // Where each seat's spot sits on the 3/4 felt, in px from the felt's top-left, and its scale (seat 1 first).
  // They follow the seat positions in css/scenarios.css: the spot is centred just above each name tag.
  const SPOTS = [[858, 90, 0.72], [772, 153, 0.8], [643, 212, 0.88], [488, 232, 0.94], [333, 212, 0.88], [204, 153, 0.8], [118, 90, 0.72]];

  // The name tag, seat number, bot tag and bet tag of each casino.
  function styles() {
    let css = '';
    Object.keys(DESIGNS).forEach((id) => {
      // Prestige ranks (orbit_p1..horizon_p3, js/prestige.js) keep their casino's spots, so each rule covers both ids.
      const c = DESIGNS[id].css, all = (sel) => [`[data-scene="${id}"]`, `[data-scene^="${id}_p"]`].map((a) => sel.split(',').map((x) => `body[data-view="3d"]${a} .seats > .seat${x}`).join(',')).join(',');
      // An open seat keeps a bare tag: just its number over the printed spot, above the Sit and Add bot buttons.
      css += `${all(':not(.empty) .seat-head')}{${c.plate}}\n${all(' .seat-num')}{${c.n}}\n${all(' .bot-tag')}{${c.bot}}\n${all('.empty .seat-head')}{background:transparent;box-shadow:none}\n`;
      css += `${all('.selected .seat-head,.active .seat-head,.drop-target .seat-head')}{${c.sel}}\n${all(' .bet-amount')}{${c.amt}}\n`;
    });
    const el = document.createElement('style'); el.id = 'seatspots-css'; el.textContent = css; document.head.appendChild(el);
  }

  let layer = null, scene = null, live = [], t = 0, timer = null;
  const reduce = () => (root.Prefs && root.Prefs.reduceMotion ? root.Prefs.reduceMotion() : false);
  // The casino a scene belongs to: a prestige rank scene ("mars_p2") uses its casino's design ("mars").
  const base = () => (document.body.dataset.scene || '').replace(/_p\d+$/, '');
  const active = () => document.body.dataset.view === '3d' && !!DESIGNS[base()];

  function draw() { live.forEach(({ p, d }) => { p.g.clearRect(0, 0, SW, SH); d.spot(p, t, {}); }); }
  function tick() { if (document.hidden || !live.length) return; t++; draw(); }

  function build() {
    if (!layer) layer = document.getElementById('seat-spots');
    if (!layer) return;
    const id = active() ? base() : null;
    if (id === scene) return;
    scene = id; layer.innerHTML = ''; live = [];
    if (timer) { clearInterval(timer); timer = null; }
    if (!id) return;
    const d = DESIGNS[id];
    SPOTS.forEach(([x, y, s]) => {
      const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; cv.className = 'seat-spot';
      Object.assign(cv.style, { left: `${x - CX * PX}px`, top: `${y - CY * PX}px`, width: `${SW * PX}px`, height: `${SH * PX}px`,
        transformOrigin: `${CX * PX}px ${CY * PX}px`, transform: `scale(${s})` });
      layer.appendChild(cv); live.push({ p: new P(cv.getContext('2d')), d });
    });
    t = 0; draw();
    if (!reduce()) timer = setInterval(tick, 110);
  }

  function init() {
    styles(); build();
    new MutationObserver(build).observe(document.body, { attributes: true, attributeFilter: ['data-scene', 'data-view'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  root.SeatSpots = { refresh: () => { scene = undefined; build(); }, DESIGNS };
})(window);
