/* The Circuit table's hand bar: one themed progress bar per casino, drawn on a 160x22 canvas (js/tournament.js). */
(function (root) {
  'use strict';
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function mix(a, b, t) { const p = (s, i) => parseInt(s.slice(i, i + 2), 16); const ch = (i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0'); return '#' + ch(1) + ch(3) + ch(5); }
    const W = 160, H = 22, S = 3, X0 = 10, X1 = 146;
    const P = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const xs = (i, n) => X0 + (i * (X1 - X0)) / (n - 1);
    const BARS = {
      express: { name: 'Railway line', desc: 'Each hand is a station. A little engine puffs along the track; the last 5 stations have red signals.', draw(g, t, h, n, st) {
        P(g, 0, 0, W, H, '#140a10'); for (let i = 0; i < 9; i++) P(g, (i * 37 + t * 0.6) % W, 2 + (i * 5) % 6, 1, 1, '#fbf6e6');
        for (let x = 2; x < W - 2; x += 4) P(g, x, 15, 2, 3, '#5a3a24'); P(g, 0, 15, W, 1, '#8a8a92'); P(g, 0, 17, W, 1, '#8a8a92');
        for (let i = 0; i < n; i++) { const x = xs(i, n), fs = i >= n - st; P(g, x, 10, 1, 5, '#3a3a44'); P(g, x - 1, 9, 3, 2, i < h - 1 ? '#3a3a44' : fs ? '#f05a4f' : '#5fd068'); }
        const x = xs(Math.max(0, h - 1), n) + Math.sin(t / 3) * 0.4;
        P(g, x - 7, 10, 9, 5, '#2f4aa0'); P(g, x - 9, 8, 4, 7, '#1a2a6a'); P(g, x - 8, 9, 2, 2, '#ffd75e'); P(g, x + 1, 13, 2, 2, '#c8323a'); P(g, x - 3, 7, 2, 3, '#20202a');
        P(g, x - 8, 15, 2, 2, '#20202a'); P(g, x - 3, 15, 2, 2, '#20202a'); for (let k = 0; k < 3; k++) { const p = (t + k * 5) % 15; P(g, x - 3 - p * 0.8, 6 - p / 3, 2, 2, `rgba(232,232,240,${0.7 - p / 22})`); }
      } },
      galleonB: { name: 'Clam shells', desc: 'A bed of clams on the sea floor, one per hand. Each one opens when its hand is played and shows a pearl. The last 5 hold black pearls with a purple sheen. Fish, kelp and light rays drift by.', draw(g, t, h, n, st) {
        for (let y = 0; y < H; y++) P(g, 0, y, W, 1, mix('#14607a', '#041824', y / (H - 3)));
        for (let k = 0; k < 4; k++) { const lx = ((k * 41 + t * 0.25) % (W + 20)) - 10; for (let y = 0; y < 15; y++) P(g, lx + y * 0.4, y, 2, 1, 'rgba(191,244,255,.07)'); }
        const fx = ((t * 0.7) % (W + 30)) - 15; P(g, fx, 4, 4, 2, '#ffb020'); P(g, fx - 2, 3, 2, 4, '#ffb020'); P(g, fx + 3, 4, 1, 1, '#20202a'); P(g, fx + 1, 4, 1, 2, '#fbf6ee');
        const fx2 = W - ((t * 0.45 + 60) % (W + 30)) + 15; P(g, fx2, 7, 3, 1, '#5af2ff'); P(g, fx2 + 3, 6, 1, 3, '#5af2ff'); P(g, fx2, 7, 1, 1, '#20202a');
        for (let k = 0; k < 7; k++) { const bx = (k * 23 + 11) % W, by = H - 4 - ((t * 0.4 + k * 9) % (H - 4)); P(g, bx, by, 1, 1, 'rgba(191,244,255,.7)'); }
        P(g, 0, 17, W, 5, '#b8945e'); for (let x = 0; x < W; x++) if ((x * 7) % 5 === 0) P(g, x, 17 + (x % 3), 1, 1, '#d8b47e'); for (let x = 3; x < W; x += 11) P(g, x, 20, 2, 1, '#8a6a3e');
        [[2, 0], [58, 1], [104, 0], [152, 1]].forEach(([kx, ph]) => { for (let y = 5; y < 18; y++) { const sw = Math.round(Math.sin(y / 2.2 + t / 6 + ph) * 1); P(g, kx + sw, y, 1, 1, y % 3 ? '#2a8a4a' : '#3aaa5a'); } });
        P(g, 132, 18, 1, 3, '#ff7a5a'); P(g, 130, 19, 5, 1, '#ff7a5a'); P(g, 131, 18, 3, 3, '#ff7a5a'); P(g, 132, 19, 1, 1, '#ffd0a0');
        for (let i = 0; i < n; i++) {
          const x = Math.round(xs(i, n)) - 2, fs = i >= n - st, played = i < h - 1, cur = i === h - 1;
          const open = played ? 1 : cur ? Math.min(1, (t % 40) / 10) : 0;
          const sh = fs ? ['#d0c4e0', '#a898b8', '#6a5a7a'] : ['#f4e0d0', '#d8b8a8', '#9a786a'];
          P(g, x, 16, 6, 2, sh[1]); P(g, x + 1, 18, 4, 1, sh[2]); P(g, x + 2, 16, 1, 2, sh[2]); P(g, x, 17, 1, 1, sh[2]);
          if (open > 0) {
            const lift = Math.round(open * 4);
            P(g, x + 1, 16 - lift, 4, lift, fs ? '#24102e' : '#a84a6a'); P(g, x + 1, 15, 4, 1, fs ? '#4a2a5a' : '#d87a90');
            if (open >= 1) {
              if (fs) { P(g, x + 2, 13, 2, 2, '#2a2034'); P(g, x + 2, 13, 1, 1, (t + i * 3) % 10 < 5 ? '#e0a0ff' : '#8a6aa8'); P(g, x + 3, 14, 1, 1, '#140c1c'); }
              else { P(g, x + 2, 13, 2, 2, '#fbf6ee'); P(g, x + 2, 13, 1, 1, '#ffffff'); P(g, x + 3, 14, 1, 1, '#c8c0d0'); }
              if (cur && t % 12 < 4) { P(g, x + 4, 11, 1, 1, '#ffffff'); P(g, x + 5, 12, 1, 1, '#fff3c0'); P(g, x + 3, 11, 1, 1, '#fff3c0'); }
            }
            const ty = 16 - lift - 2; P(g, x, ty, 6, 2, sh[0]); P(g, x + 1, ty - 1, 4, 1, sh[0]); P(g, x + 2, ty - 1, 1, 3, sh[1]); P(g, x + 4, ty, 1, 2, sh[1]); P(g, x + 1, ty - 1, 1, 1, '#ffffff'); P(g, x + 5, ty + 1, 1, 1, sh[2]);
          } else {
            P(g, x, 14, 6, 2, sh[0]); P(g, x + 1, 13, 4, 1, sh[0]); P(g, x + 2, 13, 1, 3, sh[1]); P(g, x + 4, 14, 1, 2, sh[1]); P(g, x + 1, 13, 1, 1, '#ffffff'); P(g, x, 16, 6, 1, sh[2]); P(g, x + 5, 15, 1, 1, sh[2]);
          }
        }
      } },
      desert: { name: 'Caravan trail', desc: 'Footprints across the dunes toward the pyramids. The camel walks one step per hand; the last 5 steps shimmer in the heat.', draw(g, t, h, n, st) {
        for (let y = 0; y < H; y++) P(g, 0, y, W, 1, y < 11 ? (y < 5 ? '#e8884a' : '#f0a860') : '#d89a4a');
        P(g, X1 + 2, 3, 12, 0, '#000'); for (let i = 0; i < 8; i++) P(g, X1 + 6 - i, 3 + i, i * 2 + 1, 1, i % 2 ? '#c88a3a' : '#b8782a');
        for (let x = 0; x < W; x++) P(g, x, 11 + Math.round(Math.sin(x / 9) * 1.5), 1, 1, '#e8b060');
        for (let i = 0; i < n; i++) { const x = xs(i, n), fs = i >= n - st, sh = fs ? Math.round(Math.sin(t / 2 + i)) : 0; P(g, x - 1 + sh, 16 + (i % 2), 2, 1, i < h - 1 ? '#7a4a22' : fs ? 'rgba(255,243,192,.7)' : '#b8782a'); }
        const x = xs(Math.max(0, h - 1), n), b = (t >> 2) % 2;
        P(g, x - 6, 9, 9, 4, '#a8682a'); P(g, x - 4, 7, 3, 2, '#a8682a'); P(g, x + 2, 6, 2, 5, '#a8682a'); P(g, x + 2, 5, 4, 2, '#a8682a'); P(g, x + 5, 6, 1, 1, '#20202a');
        P(g, x - 5, 13, 1, 3 - b, '#8a5420'); P(g, x - 2, 13, 1, 2 + b, '#8a5420'); P(g, x, 13, 1, 3 - b, '#8a5420'); P(g, x + 2, 13, 1, 2 + b, '#8a5420');
      } },
      frost: { name: 'Ski slope', desc: 'A downhill run with one gate per hand. The skier carves through; the last 5 gates are red, then the finish banner.', draw(g, t, h, n, st) {
        P(g, 0, 0, W, H, '#1a2a4a'); for (let x = 0; x < W; x++) { const y = 4 + Math.round((x / W) * 12); P(g, x, y, 1, H - y, '#eef2f6'); P(g, x, y, 1, 1, '#bfd8ee'); }
        for (let i = 0; i < 6; i++) P(g, (i * 31 + t * 0.4) % W, (t * 0.5 + i * 9) % 12, 1, 1, '#ffffff');
        for (let i = 0; i < n; i++) { const x = xs(i, n), y = 4 + Math.round((x / W) * 12); P(g, x, y - 5, 1, 5, i < h - 1 ? '#8a8a92' : i >= n - st ? '#f05a4f' : '#2f4aa0'); P(g, x + 1, y - 5, 2, 2, i < h - 1 ? '#8a8a92' : i >= n - st ? '#f05a4f' : '#2f4aa0'); }
        P(g, X1 + 6, 0, 1, 14, '#20202a'); P(g, X1 + 12, 0, 1, 14, '#20202a'); P(g, X1 + 6, 0, 7, 3, '#ffd75e');
        const x = xs(Math.max(0, h - 1), n) + 2, y = 4 + Math.round((x / W) * 12), w = Math.round(Math.sin(t / 3));
        P(g, x - 3, y, 8, 1, '#20202a'); P(g, x - 1 + w, y - 6, 3, 4, '#c8323a'); P(g, x - 1 + w, y - 8, 3, 2, '#f0c8a0'); P(g, x - 1 + w, y - 9, 3, 1, '#2f4aa0'); P(g, x - 3, y - 4, 1, 4, '#8a8a92');
        for (let k = 1; k < 4; k++) P(g, x - 4 - k * 2, y - 1, 1, 1, 'rgba(255,255,255,.6)');
      } },
      carnival: { name: 'Marquee bulbs', desc: 'A string of fairground bulbs, one per hand, lighting up as you go. The last 5 are red and chase when you reach them.', draw(g, t, h, n, st) {
        P(g, 0, 0, W, H, '#14042a'); for (let x = 0; x < W; x += 2) P(g, x, 0, 1, 2, x % 4 ? '#d8323a' : '#fbf6e6');
        for (let x = X0; x <= X1; x++) P(g, x, 8 + Math.round(Math.sin(((x - X0) / (X1 - X0)) * Math.PI * (n / 3)) * 1), 1, 1, '#3a3a44');
        for (let i = 0; i < n; i++) { const x = xs(i, n), fs = i >= n - st, on = i < h, chase = fs && h > n - st && (i + (t >> 1)) % 3 === 0;
          const c = on ? (fs ? (chase ? '#fff3c0' : '#f05a4f') : ['#ffd75e', '#5af2ff', '#c069f0'][i % 3]) : '#2a2a34'; P(g, x - 1, 10, 3, 4, c); P(g, x, 9, 1, 1, '#8a8a92'); if (on) P(g, x - 2, 9, 5, 6, c.length === 7 ? c + '33' : c); P(g, x - 1, 10, 3, 4, c); }
        const x = xs(Math.max(0, h - 1), n); P(g, x - 3, 15, 7, 1, '#ffd75e'); P(g, x - 1, 16, 3, 2, '#ffd75e'); P(g, x, 18, 1, 2, '#ffd75e');
      } },
      lighthouse: { name: 'Stormy crossing', desc: 'A little boat crosses the waves toward the lighthouse, one wave per hand. The last 5 waves are the big ones, and the beam sweeps over you.', draw(g, t, h, n, st) {
        P(g, 0, 0, W, H, '#0a1018'); if (t % 50 < 2) P(g, 0, 0, W, H, '#3a4a5a');
        for (let i = 0; i < 8; i++) P(g, (i * 23 + t) % W, (t * 1.6 + i * 5) % 12, 1, 2, 'rgba(138,184,216,.6)');
        P(g, X1 + 5, 3, 5, 15, '#e8eef2'); P(g, X1 + 5, 7, 5, 2, '#c8323a'); P(g, X1 + 5, 12, 5, 2, '#c8323a'); P(g, X1 + 4, 1, 7, 2, '#20202a'); P(g, X1 + 6, 1, 3, 2, '#ffd75e');
        const ang = Math.sin(t / 10) * 0.25 + Math.PI; g.fillStyle = 'rgba(255,215,94,.12)'; g.beginPath(); g.moveTo(X1 + 7, 2); g.lineTo(X1 + 7 + Math.cos(ang - 0.08) * 160, 2 + Math.sin(ang - 0.08) * 160); g.lineTo(X1 + 7 + Math.cos(ang + 0.08) * 160, 2 + Math.sin(ang + 0.08) * 160); g.fill();
        for (let x = 0; x < X1 + 4; x++) { const big = x > xs(n - st, n) - 3; const y = 15 + Math.round(Math.sin(x / (big ? 3 : 4) + t / 4) * (big ? 2 : 1)); P(g, x, y, 1, H - y, '#1a3a4a'); P(g, x, y, 1, 1, big ? '#e8eef2' : '#5a8a9a'); }
        for (let i = 0; i < n; i++) { const x = xs(i, n); P(g, x, 20, 1, 2, i < h - 1 ? '#ffd75e' : i >= n - st ? '#f05a4f' : '#5a8a9a'); }
        const x = xs(Math.max(0, h - 1), n), y = 12 + Math.round(Math.sin(x / 3 + t / 4) * 1.5);
        P(g, x - 4, y, 9, 2, '#6a2a1a'); P(g, x - 3, y + 2, 7, 1, '#4a1a0e'); P(g, x, y - 6, 1, 6, '#c8c2ae'); P(g, x + 1, y - 5, 3, 4, '#fbf6e6');
      } },
      hell: { name: 'Burning fuse', desc: 'A fuse burns one segment per hand toward a powder keg with a skull on it. In the last 5 hands the flame turns white-hot.', draw(g, t, h, n, st) {
        P(g, 0, 0, W, H, '#1a0404'); for (let x = 0; x < W; x += 3) { const hh = 2 + ((x * 7 + t) % 4); P(g, x, H - hh, 2, hh, x % 2 ? '#5a0a0a' : '#3a0606'); }
        for (let x = X0; x <= X1; x++) { const burnt = x < xs(Math.max(0, h - 1), n); P(g, x, 11 + (x % 7 === 0 ? 1 : 0), 1, 2, burnt ? '#2a2420' : x % 2 ? '#c8a878' : '#a8885a'); }
        for (let i = 0; i < n; i++) { const x = xs(i, n); P(g, x, 14, 1, 2, i >= n - st ? '#f05a4f' : '#5a3a2a'); }
        P(g, X1 + 3, 6, 10, 12, '#5a3a24'); P(g, X1 + 3, 8, 10, 1, '#20202a'); P(g, X1 + 3, 15, 10, 1, '#20202a'); P(g, X1 + 5, 9, 6, 5, '#e8e0d0'); P(g, X1 + 6, 10, 1, 2, '#8a0a0a'); P(g, X1 + 9, 10, 1, 2, '#8a0a0a'); P(g, X1 + 7, 12, 2, 1, '#8a0a0a'); P(g, X1 + 6, 14, 4, 1, '#e8e0d0'); P(g, X1 + 7, 4, 2, 2, '#c8c2ae');
        const x = xs(Math.max(0, h - 1), n), hot = h > n - st; const f = (t % 3);
        P(g, x - 1, 8 - f, 3, 4 + f, hot ? '#ffffff' : '#ff9a3a'); P(g, x, 6 - f, 1, 2, hot ? '#bff4ff' : '#ffd75e'); P(g, x - 2, 10, 5, 2, hot ? '#5af2ff' : '#e8401a');
        for (let k = 0; k < 4; k++) { const p = (t * 1.3 + k * 6) % 14; P(g, x + Math.sin(k * 2 + p) * 3, 9 - p, 1, 1, hot ? '#ffffff' : '#ffd75e'); }
      } },
    };
    const KEY = { train: 'express', galleon: 'galleonB', desert: 'desert', frost: 'frost', carnival: 'carnival', lighthouse: 'lighthouse', inferno: 'hell' };
    root.CircuitBars = { W, H, rng, draw(scene, g, t, h, n) { const B = BARS[KEY[scene]]; g.clearRect(0, 0, W, H); B.draw(g, t, h, n, 5); }, name: (scene) => BARS[KEY[scene]].name };
})(window);
