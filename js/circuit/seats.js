/* Tournament Circuit: a themed betting spot (and name tag / bet tag look) for each of the seven Circuit casinos.
   Same shader API as js/seatspots.js: p.plane(fn(u, v, r, a)) over the felt oval, t ticks every 110 ms. */
(function (root) {
  'use strict';
  if (!root.SeatSpots) return;
  const TAU = Math.PI * 2;
  const frac = (x) => x - Math.floor(x);
  const sector = (a, n, off = 0) => Math.floor(frac(a / TAU + off) * n);
  const angDist = (a, b) => { const d = Math.abs(frac((a - b) / TAU)) * TAU; return Math.min(d, TAU - d); };
  const h2 = (x, y) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967295; };
  const bevel = (u, v, cols) => { const l = -u * 0.4 - v * 0.9; return l > 0.5 ? cols[0] : l > 0.05 ? cols[1] : l > -0.45 ? cols[2] : cols[3]; };
  const GOLD = ['#fff0b0', '#f2c94a', '#d4a73a', '#9a7014'];
  const BRASS = ['#ffe8a0', '#d8b050', '#b08a30', '#6a5018'];
  const shine = (t, u, v, period = 64) => { const k = t % period; if (k > 11) return false; const pos = -1.7 + k * 0.32, d = (u - v * 0.7) - pos; return d > -0.1 && d < 0.1; };
  const rim = (t, u, v, r, cols, inner, edge) => { if (r > 1) return null; if (r > 0.86) return shine(t, u, v) ? '#ffffff' : bevel(u, v, cols); if (r > 0.82) return edge || '#000'; return inner; };

  const D = {
    circuit_train: { // Loco Wheel: a red driving wheel with brass rim, turning slowly; counterweight and crank pin
      spot(p, t) {
        const rot = t * 0.05;
        p.plane((u, v, r, a) => {
          const c = rim(t, u, v, r, BRASS, undefined, '#2a1208'); if (c !== undefined) return c;
          if (r > 0.72) return r > 0.79 ? '#3a0a0a' : '#9a1a1a';
          if (r < 0.2) return r < 0.1 ? '#f2c94a' : '#5a0a0a';
          const sp = angDist(a, Math.round((a - rot) / (TAU / 12)) * (TAU / 12) + rot) < 0.12 / Math.max(r, 0.3);
          const cw = angDist(a, rot + Math.PI) < 0.9 && r > 0.38 && r < 0.72;
          if (cw) return '#6a0a0a';
          if (sp) return '#c82a2a';
          return '#1a0606';
        });
        const [x, y] = p.at(Math.cos(rot) * 0.5, Math.sin(rot) * 0.5); p.rect(x - 1, y - 1, 2, 2, '#ffe8a0');
      },
      css: { plate: 'background:#1e2a4a;color:#ffe8a0;box-shadow:0 0 0 2px #c9a24a,0 0 0 4px #000;', n: 'background:#7a1a1a;color:#ffe8a0;box-shadow:inset 0 0 0 1px #c9a24a;border-radius:2px;', bot: 'background:#c9a24a;color:#1e2a4a;', sel: 'box-shadow:0 0 0 2px #ffe8a0,0 0 0 4px #7a1a1a;', amt: 'background:#fbf6e6;color:#3a1d0c;box-shadow:0 0 0 2px #c9a24a;' },
    },
    circuit_galleon: { // Ship's Compass: brass rim, sea face, compass rose, a needle that never quite settles
      spot(p, t) {
        const nd = Math.sin(t * 0.07) * 0.35 - Math.PI / 2;
        p.plane((u, v, r, a, x, y) => {
          const c = rim(t, u, v, r, BRASS, undefined, '#04141e'); if (c !== undefined) return c;
          if (r > 0.74) return sector(a, 32) % 2 ? '#e8dcb8' : '#0e3a4a';
          const pts = Math.abs(Math.cos(a * 2)) ** 6 * 0.62 + Math.abs(Math.cos(a * 2 + Math.PI / 4)) ** 8 * 0.32;
          if (r < pts) return sector(a, 8, 1 / 16) % 2 ? '#e8dcb8' : '#c9a24a';
          const wave = Math.sin(x * 0.8 + y * 0.4 + t * 0.3) > 0.85;
          return wave ? '#2a7aa0' : r < 0.4 ? '#0e5a7a' : '#0a4560';
        });
        for (let k = -9; k <= 9; k++) { const [x, y] = p.at(Math.cos(nd) * k / 12, Math.sin(nd) * k / 12); p.px(x, y, k > 0 ? '#d8323a' : '#fbf6e6'); }
        p.px(23, 30, '#ffe8a0');
        const by = 40 - (t * 0.6) % 22; p.px(31 + Math.round(Math.sin(t * 0.3)), by, '#bfe8ff');
      },
      css: { plate: 'background:#0a2a38;color:#e8dcb8;box-shadow:0 0 0 2px #c9a24a,0 0 0 4px #04141e;', n: 'background:#c9a24a;color:#04141e;border-radius:7px;', bot: 'background:#2aa88a;color:#04141e;', sel: 'box-shadow:0 0 0 2px #5ad8f8,0 0 0 4px #04141e;', amt: 'background:#04141e;color:#ffd75e;box-shadow:0 0 0 2px #2aa88a;' },
    },
    circuit_desert: { // Sun Disc: sandstone with a ring of glyphs and a gold sun whose rays turn
      spot(p, t) {
        const g = ['#e8c894', '#c8a070', '#8a6a44'];
        p.plane((u, v, r, a, x, y) => {
          if (r > 1) return null;
          if (r > 0.88) return bevel(u, v, ['#f4dcb0', '#e8c894', '#c8a070', '#8a6a44']);
          if (r > 0.6) { const s = sector(a, 14); const mark = h2(s, Math.round(r * 9)) < 0.35 && angDist(a, (s + 0.5) * TAU / 14) < 0.12; return mark ? '#3a6a9a' : (r > 0.85 || r < 0.63) ? g[2] : g[0]; }
          if (r < 0.26) return shine(t, u, v, 40) ? '#ffffff' : bevel(u, v, GOLD);
          const ray = angDist(a, Math.round((a - t * 0.03) / (TAU / 16)) * (TAU / 16) + t * 0.03) < 0.09;
          return ray && r < 0.56 ? '#f2c94a' : g[1];
        });
        if (t % 50 < 10) { const [x, y] = p.at(-0.15, -0.15); p.px(x, y, '#ffffff'); }
      },
      css: { plate: 'background:#efe2c8;color:#5a3a22;box-shadow:0 0 0 2px #c9a24a,0 0 0 4px #8a6a40;', n: 'background:#3a6a9a;color:#ffd75e;border-radius:0;', bot: 'background:#c9a24a;color:#3a1d0c;', sel: 'box-shadow:0 0 0 2px #ffd75e,0 0 0 4px #3a6a9a;', amt: 'background:#1a5a5a;color:#ffd75e;box-shadow:0 0 0 2px #c9a24a;' },
    },
    circuit_frost: { // Frozen Medallion: clear ice disc with a six-armed snowflake and glints
      spot(p, t) {
        p.plane((u, v, r, a, x, y) => {
          if (r > 1) return null;
          if (r > 0.86) return shine(t, u, v, 48) ? '#ffffff' : bevel(u, v, ['#ffffff', '#d4ecfa', '#9ac8e8', '#5a8ab8']);
          if (r > 0.82) return '#2a5478';
          const arm = angDist(a, Math.round(a / (TAU / 6)) * (TAU / 6)) * r;
          if (arm < 0.06 && r < 0.72) return '#ffffff';
          const branch = Math.abs(r - 0.45) < 0.05 && angDist(a, Math.round(a / (TAU / 6)) * (TAU / 6)) < 0.3;
          if (branch) return '#eef8ff';
          if (r < 0.1) return '#ffffff';
          const crack = h2(x, y) < 0.04;
          return crack ? '#eef8ff' : r < 0.5 ? '#7aa8cc' : '#5a8ab8';
        });
        for (let i = 0; i < 2; i++) { const ph = (t + i * 23) % 46; if (ph < 4) { const [x, y] = p.at(Math.cos(i * 2.4) * 0.55, Math.sin(i * 2.4) * 0.55); p.px(x, y, '#ffffff'); p.px(x - 1, y, '#ffffff'); p.px(x + 1, y, '#ffffff'); p.px(x, y - 1, '#ffffff'); p.px(x, y + 1, '#ffffff'); } }
      },
      css: { plate: 'background:#eef8ff;color:#1a4a7a;box-shadow:0 0 0 2px #9ac8e8,0 0 0 4px #2a5478;', n: 'background:#1a4a7a;color:#eef8ff;border-radius:7px;', bot: 'background:#9ac8e8;color:#1a4a7a;', sel: 'box-shadow:0 0 0 2px #ffffff,0 0 0 4px #5a8ab8;', amt: 'background:#1a4a7a;color:#eef8ff;box-shadow:0 0 0 2px #9ac8e8;' },
    },
    circuit_carnival: { // Prize Wheel: red and cream wedges, a gold hub, bulbs chasing round the rim
      spot(p, t) {
        p.plane((u, v, r, a) => {
          if (r > 1) return null;
          if (r > 0.84) { const s = sector(a, 18); const bulb = angDist(a, (s + 0.5) * TAU / 18) < 0.09 && r > 0.88 && r < 0.97; if (bulb) return (s + Math.floor(t / 3)) % 3 === 0 ? '#ffffff' : '#ffd75e'; return '#7a1424'; }
          if (r > 0.8) return '#ffd75e';
          if (r < 0.18) return shine(t, u, v, 40) ? '#ffffff' : bevel(u, v, GOLD);
          const w = sector(a, 12);
          return w % 2 ? '#d8404a' : (w % 4 === 0 ? '#3a1a5a' : '#f4e8cc');
        });
        p.rect(22, 15, 2, 4, '#ffd75e'); p.px(22, 19, '#ffd75e');
      },
      css: { plate: 'background:#b0283a;color:#f4e8cc;box-shadow:0 0 0 2px #ffd75e,0 0 0 4px #3a0a14;', n: 'background:#ffd75e;color:#7a1424;border-radius:7px;', bot: 'background:#3a1a5a;color:#ffd75e;', sel: 'box-shadow:0 0 0 2px #ffffff,0 0 0 4px #ffd75e;', amt: 'background:#3a1a5a;color:#ffd75e;box-shadow:0 0 0 2px #ffd75e;' },
    },
    circuit_lighthouse: { // Lifebuoy: red and white ring with rope, dark water in the middle and the beam sweeping across
      spot(p, t) {
        const ba = t * 0.08;
        p.plane((u, v, r, a, x, y) => {
          if (r > 1) return null;
          if (r > 0.52) {
            const ropeR = Math.abs(r - 0.76) < 0.03 && sector(a, 40) % 2 === 0;
            if (ropeR) return '#e8dcb8';
            const red = sector(a, 4, 1 / 8) % 2 === 0;
            const l = -u * 0.4 - v * 0.9;
            return red ? (l > 0.2 ? '#f05a4a' : l > -0.4 ? '#d8323a' : '#8a1a1a') : (l > 0.2 ? '#ffffff' : l > -0.4 ? '#e8e4dc' : '#a8a498');
          }
          if (r > 0.48) return '#14283c';
          const beam = angDist(a, ba) < 0.3;
          const wave = Math.sin(x * 0.9 + t * 0.4) + Math.sin(y * 1.7 - t * 0.2) > 1.4;
          return beam ? (wave ? '#fff4c0' : '#c8b878') : wave ? '#24445a' : '#0c1a2a';
        });
      },
      css: { plate: 'background:#14305a;color:#e8dcb8;box-shadow:0 0 0 2px #e8dcb8,0 0 0 4px #0c1a2a;', n: 'background:#d8323a;color:#ffffff;border-radius:7px;', bot: 'background:#e8b020;color:#14305a;', sel: 'box-shadow:0 0 0 2px #fff4c0,0 0 0 4px #d8323a;', amt: 'background:#0c1a2a;color:#fff4c0;box-shadow:0 0 0 2px #e8dcb8;' },
    },
    circuit_inferno: { // Brimstone Seal: an obsidian disc split by lava cracks that pulse, a ring of flame round it
      spot(p, t) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.15);
        p.plane((u, v, r, a, x, y) => {
          if (r > 1.12) return null;
          if (r > 0.9) { const fl = (Math.sin(a * 9 + t * 0.5) * 0.5 + 0.5) * 0.18 + 0.94 + h2(x, y + t) * 0.04; if (r > fl) return null; return r > 1 ? '#ff6a1a' : r > 0.95 ? '#ffb020' : '#ffe08a'; }
          if (r > 0.86) return '#3a0a04';
          const crackA = Math.abs(Math.sin(a * 3 + r * 4)) < 0.08, crackB = Math.abs(Math.sin(a * 5 - r * 6 + 1)) < 0.05 && r > 0.3;
          if (crackA || crackB) return pulse > 0.5 ? '#ffb020' : '#ff6a1a';
          if (r < 0.16) return pulse > 0.6 ? '#ffe08a' : '#ff6a1a';
          return h2(x, y) < 0.06 ? '#3a1410' : r < 0.5 ? '#1c0808' : '#120404';
        }, 1.15);
      },
      css: { plate: 'background:#120404;color:#ffb020;box-shadow:0 0 0 2px #ff6a1a,0 0 0 4px #000;', n: 'background:#7a0a0a;color:#ffe08a;border-radius:0;', bot: 'background:#3a0a04;color:#ff6a1a;', sel: 'box-shadow:0 0 0 2px #ffe08a,0 0 0 4px #ff6a1a;', amt: 'background:#000;color:#ffe08a;box-shadow:0 0 0 2px #ff6a1a;' },
    },
  };
  Object.assign(root.SeatSpots.DESIGNS, D);
  // name tag / bet tag looks (seatspots.js built its stylesheet before these designs existed)
  let css = '';
  Object.keys(D).forEach((id) => {
    const c = D[id].css, all = (sel) => sel.split(',').map((x) => `body[data-view="3d"][data-scene="${id}"] .seats > .seat${x}`).join(',');
    css += `${all(':not(.empty) .seat-head')}{${c.plate}}\n${all(' .seat-num')}{${c.n}}\n${all(' .bot-tag')}{${c.bot}}\n${all('.empty .seat-head')}{background:transparent;box-shadow:none}\n`;
    css += `${all('.selected .seat-head,.active .seat-head,.drop-target .seat-head')}{${c.sel}}\n${all(' .bet-amount')}{${c.amt}}\n`;
  });
  const el = document.createElement('style'); el.id = 'circuit-seats-css'; el.textContent = css; document.head.appendChild(el);
})(window);
