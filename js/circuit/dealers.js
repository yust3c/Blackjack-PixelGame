/* Tournament Circuit dealers: the sprite parts of the seven Circuit dealers, in the game's dealer style. */
(function () {
  HD.SCRATCH = (o) => Object.assign({
    skin: '#b83a2a', skinShade: '#8a2618', eye: '#ffd75e', brow: '#140808', mouth: '#fbf6e6',
    outfit: '#16101a', outfitDark: '#0a070c', shirt: '#7a0a0a', lapel: '#d8323a', neck: 'tie', neckColor: '#140808', badge: '#ffd75e',
    extra: (p) => {
      p.rect(7, 3, 10, 2, '#140808'); p.rect(6, 4, 1, 5, '#140808'); p.rect(17, 4, 1, 5, '#140808'); p.rect(11, 5, 2, 1, '#140808');  // slick hair, widow's peak
      p.rect(6, 1, 1, 3, '#e8e0d0'); p.px(7, 2, '#e8e0d0'); p.rect(17, 1, 1, 3, '#e8e0d0'); p.px(16, 2, '#e8e0d0');                 // horns
      p.px(8, 7, '#140808'); p.px(15, 7, '#140808');                                                                             // arched brows
      p.px(9, 12, '#5a0a0a'); p.px(14, 12, '#5a0a0a'); p.rect(11, 14, 2, 2, '#140808');                                          // grin, goatee
      p.px(5, 21, '#ff3a3a');                                                                                                    // rose
    },
  }, o);
  HD.INGRID = (o) => Object.assign({
    skin: '#f0d0a8', skinShade: '#d8b088', eye: '#3a9ae8', brow: '#c9a24a', mouth: '#c06a6a',
    outfit: '#eef2f6', outfitDark: '#b8c8da', shirt: '#2f4aa0', neck: null, badge: '#9fd8ff',
    extra: (p) => {
      p.rect(7, 3, 10, 2, '#e9d27a'); p.rect(6, 4, 1, 6, '#e9d27a'); p.rect(17, 4, 1, 6, '#e9d27a'); p.rect(8, 5, 4, 1, '#e9d27a');
      for (let y = 10; y < 22; y += 2) { p.rect(17, y, 2, 2, '#e9d27a'); p.px(18, y + 1, '#c9a24a'); }                          // braid
      p.px(9, 12, '#f0a0a0'); p.px(14, 12, '#f0a0a0');
    },
  }, o);

  // ---------------------------------------------------------------- table, felt, scoreboard, tray
  HD.AMIRA = (o) => Object.assign({
    skin: '#c98a5a', skinShade: '#a86e44', eye: '#20202a', brow: '#3a1d0c', mouth: '#8a3a3a',
    outfit: '#2a8a8a', outfitDark: '#1e6a6a', shirt: '#e9d27a', badge: '#ffd75e', neck: null, scarf: '#2a8a8a',
    extra(p) { const s = this.scarf; p.rect(6, 2, 12, 3, s); p.rect(5, 4, 2, 13, s); p.rect(17, 4, 2, 13, s); p.rect(7, 4, 10, 2, s); for (let x = 7; x < 17; x += 2) p.px(x, 5, '#ffd75e'); p.px(8, 9, '#20202a'); p.px(15, 9, '#20202a'); p.rect(5, 19, 14, 1, '#ffd75e'); if (this.more) this.more(p); },
  }, o);
  HD.OTTO = {
    skin: '#f0c8a0', skinShade: '#d0a078', eye: '#20202a', brow: '#d8dde6', mouth: '#8a4a4a',
    outfit: '#1e2a4a', outfitDark: '#141c34', shirt: '#fbf6e6', neck: 'tie', neckColor: '#8a1a1a', badge: '#c9a24a', lapel: '#c9a24a',
    extra(p) { p.rect(6, 1, 12, 3, '#1e2a4a'); p.rect(7, 3, 10, 1, '#c9a24a'); p.rect(6, 4, 13, 1, '#0e1424'); p.px(11, 2, '#c9a24a'); p.px(12, 2, '#c9a24a'); p.rect(6, 5, 1, 5, '#d8dde6'); p.rect(17, 5, 1, 5, '#d8dde6'); p.rect(9, 12, 6, 1, '#d8dde6'); p.px(8, 13, '#d8dde6'); p.px(15, 13, '#d8dde6'); p.px(4, 23, '#c9a24a'); p.px(4, 26, '#c9a24a'); },
  };
  HD.NERISSA = {
    skin: '#f0c8a8', skinShade: '#d8a888', eye: '#1a8a7a', brow: '#1a6a6a', mouth: '#d86a7a',
    outfit: '#2aa88a', outfitDark: '#1e7a64', shirt: '#2aa88a', neck: null, badge: '#ffd75e',
    extra(p) { const h = '#2a9a9a'; p.rect(7, 2, 10, 3, h); p.rect(5, 4, 2, 17, h); p.rect(17, 4, 2, 17, h); p.rect(7, 5, 3, 1, h); p.px(5, 8, '#1e7a7a'); p.px(18, 12, '#1e7a7a'); p.rect(15, 2, 2, 2, '#ff8a5a'); p.px(16, 1, '#ff8a5a'); for (let x = 7; x < 17; x += 2) p.px(x, 19, '#fbf6e6'); for (let y = 21; y < 28; y += 2) for (let x = 4 + (y % 4 ? 1 : 0); x < 20; x += 3) p.px(x, y, '#5ad8b8'); },
  };
  HD.RINGMASTER = {
    skin: '#f0c8a0', skinShade: '#d0a078', eye: '#20202a', brow: '#3a1d0c', mouth: '#8a3a3a',
    outfit: '#b0283a', outfitDark: '#80182a', shirt: '#fbf6e6', neck: 'bow', neckColor: '#20202a', badge: '#ffd75e', lapel: '#ffd75e',
    extra(p) { p.rect(8, 0, 8, 4, '#20202a'); p.rect(8, 3, 8, 1, '#d8323a'); p.rect(5, 4, 14, 1, '#20202a'); p.rect(6, 5, 1, 4, '#3a1d0c'); p.rect(17, 5, 1, 4, '#3a1d0c'); p.rect(9, 12, 6, 1, '#3a1d0c'); p.px(8, 11, '#3a1d0c'); p.px(15, 11, '#3a1d0c'); for (let y = 21; y < 27; y += 2) { p.px(5, y, '#ffd75e'); p.px(18, y, '#ffd75e'); } },
  };
  HD.SILAS = {
    skin: '#e0b088', skinShade: '#c09068', eye: '#20202a', brow: '#e8e8e8', mouth: '#7a4a4a',
    outfit: '#1e2a3a', outfitDark: '#141c28', shirt: '#1e2a3a', turtleneck: true, badge: '#c9a24a',
    extra(p) { p.rect(6, 1, 12, 4, '#8a2a22'); p.rect(6, 4, 12, 1, '#6a1a14'); for (let x = 7; x < 17; x += 2) p.px(x, 2, '#6a1a14'); p.rect(7, 11, 10, 5, '#e8e8e8'); p.rect(10, 13, 4, 1, '#7a4a4a'); p.rect(6, 9, 1, 4, '#e8e8e8'); p.rect(17, 9, 1, 4, '#e8e8e8'); p.px(5, 22, '#c9a24a'); p.px(5, 25, '#c9a24a'); p.px(18, 22, '#c9a24a'); p.px(18, 25, '#c9a24a'); },
  };
  HD.barrel = (p, x, y, w, h) => { p.rect(x, y, w, h, '#8a5a32'); p.rect(x, y, 2, h, '#a86e3e'); p.rect(x + w - 2, y, 2, h, '#6a3e22'); p.rect(x, y + 2, w, 1, '#3a3a40'); p.rect(x, y + h - 3, w, 1, '#3a3a40'); p.rect(x + 1, y, w - 2, 1, '#5a3418'); };
})();
