/* The Tournament Circuit's bots: each casino's roster of 30 regulars (Common, Rare, Epic and Legendary), their pixel
   portraits in the dealers' style (Legendary and secret ones animate), and the seven secret bots with their Lore.
   js/tournament.js seats them, bets and plays for them. */
(function (root) {
  'use strict';
  function px(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  const STYLES = {
    rock:    ['The Rock', 'Minimum bet every hand. Never loses much, rarely wins much.'],
    hothead: ['The Hothead', 'Doubles the bet after every loss, resets after a win.'],
    mirror:  ['The Mirror', "Copies the chip leader's bet so they can't pull away."],
    counter: ['The Counter', 'Perfect basic strategy, bets by the true count.'],
    shark:   ['The Shark', 'Safe while ahead. Behind in the final stretch, bets it all.'],
    closer:  ['The Closer', 'Tiny bets all game, the biggest bets in the final stretch.'],
    hunch:   ['The Hunch', 'Random bets, sometimes all in on a feeling.'],
    tourist: ['The Tourist', 'Makes mistakes: splits tens, hits hard 17.'],
    climber: ['The Climber', 'Always bets a tenth of the stack.'],
    chicken: ['The Chicken', 'Bets big while behind, freezes up once in the lead.'],
  };
  const STYLE_IDS = Object.keys(STYLES);

  const TOURS = [
    { id: 'express', name: 'Midnight Express', place: 'The dining car of an overnight train', dealer: 'Conductor Otto', dealerNote: 'punches your ticket, then deals; never misses a stop', chips: 1000, hands: 20, bets: '10–200', skill: 'Loose',
      names: ['Mr. Pemberton', 'Greta', 'The Salesman', 'Agnes', 'Felix', 'Dottie', 'Hugo', 'Mabel', 'Porter Sam', 'Ludmila', 'Barnaby', 'Edith', 'Konrad', 'Rosalind', 'Walter', 'Hilde', 'Archie', 'Clara', 'Nikolai', 'Pearl', 'Doc Albrecht', 'Ivy', 'Bertram', 'Odile', 'Fritz', 'Mrs. Hargreaves', 'Ambrose', 'Winifred', 'Lionel', 'The Stowaway'],
      legends: [2, 20, 29],
      lines: ['Next stop: twenty-one.', 'I always sleep through the tunnels.', "Pass the salt. And the ace.", 'This train has no brakes, you know.'],
      secret: { name: 'Mr. Nobody', look: 'nobody', tell: "He has no ticket, and his name is gone from the leaderboard after the last hand.", meet: "Conductor Otto: “...Evening, sir. No ticket again, I see.” (Otto doesn't look up.)",
        lore: "Otto has punched every ticket on the Midnight Express since 1972, except one. The man in the grey coat boards between stations, sits in the dining car until dawn, and is gone before the first stop. No passenger remembers him. His seat is always warm." } },
    { id: 'galleon', name: 'Sunken Galleon', place: 'The captain\'s cabin of a ship at the bottom of the sea', dealer: 'Nerissa', dealerNote: 'a mermaid who keeps every coin that ever sank', chips: 1000, hands: 20, bets: '25–300', skill: 'Casual',
      names: ['Captain Hook-Hand', 'Pearl Diver Pia', 'Barnacle Bob', 'Coral', 'Old Salt', 'Marina', 'Bilge Rat Benny', 'Delphine', 'Squid', 'Anchor Annie', 'Gill', 'Moray', 'Ondine', 'Scurvy Sid', 'Sandy', 'Captain Grey', 'Kelp', 'Isla', 'Swab', 'Lady Brine', 'Cutlass Cal', 'Shelly', 'Bosun Briggs', 'Nautica', 'One-Eyed Jack', 'Ripple', 'Davy', 'Polly', 'Harpoon Hank', 'The Admiral'],
      legends: [0, 15, 29],
      lines: ['Yo ho. Hit.', 'I can hold my breath for a whole shoe.', "That's not seaweed, that's my beard.", 'Arr. Again.'],
      secret: { name: 'The Drowned Gambler', look: 'drowned', tell: 'His chips are wet, and they leave puddles on the dry felt.', meet: "Nerissa: “Josiah. You still owe me a ship.”",
        lore: "Josiah Marlowe bet his whole ship on one hand in 1874, lost, and sailed off rather than pay. The storm took the ship the same night. Nerissa kept it. Josiah still comes to the captain's cabin to win it back, and he has not won a hand in a hundred and fifty years." } },
    { id: 'desert', name: 'Desert Mirage', place: 'A lone table in the open desert, pyramids on the horizon', dealer: 'Amira', dealerNote: 'reads the wind and, some say, the shoe', chips: 1500, hands: 25, bets: '25–400', skill: 'Steady',
      names: ['Tariq', 'Layla', 'Omar', 'Zahra', 'Faris', 'Nadia', 'Karim', 'Yasmin', 'Rashid', 'Salma', 'Idris', 'Leena', 'Hamza', 'Farah', 'Jamal', 'Noor', 'Bashir', 'Dalia', 'Khalil', 'Rania', 'Samir', 'Huda', 'Anwar', 'Mira', 'Zayd', 'Soraya', 'Malik', 'Inas', 'Basim', 'Old Hassan'],
      legends: [5, 25, 29],
      lines: ['Patience is a bet too.', 'The wind is turning.', 'Water is worth more than chips out here.', 'Again.'],
      secret: { name: 'The Mirage', look: 'mirage', tell: 'His stack flickers when you look at it, and his chips turn to sand when he loses.', meet: "Amira: “You again. Or not you. Sit, if you're there.”",
        lore: "Caravans tell of a traveler in white who reaches the tent at noon on the hottest day of the year. He plays until sunset and leaves no footprints. Amira always deals him in, because the one time she didn't, the well went dry for a month." } },
    { id: 'frost', name: 'Frostpeak Invitational', place: 'An ice hotel on a mountain top', dealer: 'Ingrid', dealerNote: 'ex-ski champion, never blinks', chips: 1500, hands: 25, bets: '50–500', skill: 'Sharp',
      names: ['Sven', 'Astrid', 'Lars', 'Freya', 'Bjorn', 'Sigrid', 'Olaf', 'Linnea', 'Erik', 'Maja', 'Nils', 'Hedda', 'Gunnar', 'Elsa', 'Leif', 'Tova', 'Rune', 'Saga', 'Anders', 'Ylva', 'Knut', 'Ingeborg', 'Halvard', 'Signe', 'Tor', 'Liv', 'Magnus', 'Britt', 'Arvid', 'Old Ragnhild'],
      legends: [4, 26, 29],
      lines: ['Brr. Hit.', 'Cold deck tonight.', 'Skål!', 'The aurora is out. Lucky.'],
      secret: { name: 'The Yeti', look: 'yeti', tell: 'Bets the table maximum every hand. Never speaks, only growls.', meet: "Ingrid: “Leave the door open. He doesn't fit otherwise.”",
        lore: "On stormy nights Ingrid leaves one seat empty and a bowl of snow by the door. Guests laugh until something huge and white sits down, plays the maximum every hand, and pays for the hotel's heating for a year." } },
    { id: 'carnival', name: 'Midnight Carnival', place: 'A fairground that only opens at night', dealer: 'The Ringmaster', dealerNote: 'top hat, whip, and a grin that is a little too wide', chips: 2000, hands: 25, bets: '50–500', skill: 'Expert',
      names: ['The Strongman', 'Madame Zelda', 'Pip the Clown', 'The Bearded Lady', 'Knife-Thrower Kaz', 'Tilly Tightrope', 'The Human Cannonball', 'Fortune Fen', 'Lollipop Lou', 'Stilts', 'The Lion Tamer', 'Mirabelle', 'Giggles', 'The Fire-Eater', 'Juggling Jo', 'Bo the Barker', 'Contortion Cass', 'Ferris', 'Popcorn Pete', 'The Escape Artist', 'Madame Mystique', 'Tumbles', 'The Sword Swallower', 'Candy Floss', 'Ringo', 'The Illusionist', 'Twinkle', 'Hoops', 'The Puppeteer', 'Old Barnum'],
      legends: [0, 19, 29],
      lines: ['Roll up, roll up!', 'I can juggle six aces. Want to see?', 'The Ferris wheel never stops, you know.', 'Ha! Ha! Hit!'],
      secret: { name: 'The Faceless', look: 'faceless', tell: 'Bets exactly what you bet, every hand, the moment you bet it.', meet: "The Ringmaster: “...You came back.” (For once, he isn't smiling.)",
        lore: "In 1911 a guest walked into the hall of mirrors in a silver mask and came out without a face. The Ringmaster closed the hall that night. The guest still comes, sits at the table, and copies every bet you make, as if it were your reflection." } },
    { id: 'lighthouse', name: 'The Lighthouse', place: 'The lamp room of a lighthouse in a storm', dealer: 'Old Silas', dealerNote: 'the keeper, has not left the rock in forty years', chips: 2000, hands: 25, bets: '50–500', skill: 'Expert',
      names: ['Captain Mallory', 'Gull', 'Widow Pike', 'Fisherman Finn', 'Thea', 'The Cartographer', 'Rowan', 'Sailmaker Sue', 'Murdo', 'Ottilie', 'Tam', 'Brigid', 'Ewan', 'The Radio Man', 'Morag', 'Cormac', 'Elspeth', 'Hamish', 'Nell', 'Callum', 'Iona', 'Dougal', 'Fen', 'Old Agnes', 'Torin', 'Sorcha', 'Ruairi', 'The Wrecker', 'Effie', 'Grandma Kirsty'],
      legends: [0, 27, 29],
      lines: ['Storm\'s getting worse.', 'The light must stay on.', 'Count the waves between hands.', 'Seen a ship tonight? Me neither.'],
      secret: { name: 'The Last Keeper', look: 'keeper', tell: 'Never looks at his cards. He watches the sea, and still never busts.', meet: "Old Silas: “Father. Sit down. I've kept it lit.”",
        lore: "Silas's father kept the light before him and walked out to the rocks in the storm of 1983 to save a ship nobody else could see. He was never found. On the worst nights a man in an old oilskin climbs the stairs, plays one round in silence, and the storm breaks before dawn." } },
    { id: 'hell', name: 'The Inferno', place: 'Hell. The table floats on a lake of fire', dealer: 'Mr. Scratch', dealerNote: 'the Devil himself, impeccable suit, always smiling', chips: 2500, hands: 30, bets: '100–1,000', skill: 'Ruthless',
      names: ['Greed', 'Envy', 'Wrath', 'Gluttony', 'Pride', 'Sloth', 'Vanity', 'Bartholomew the Cheat', 'Lady Cinder', 'Smoky Pete', 'The Ashen Bride', 'Brimstone Bill', 'Old Cain', 'Ember', 'The Hollow Man', 'Skulls McGee', "Charon's Cousin", 'Mags the Forger', 'Sulfur Sam', 'The Burnt Baron', 'Widow Black', 'Cindy Soot', 'Mortimer', 'Grim Gary', 'The Forsaken', 'Hellhound Hal', 'Molten Molly', 'The Ledger', 'Lost Larry', 'Damien'],
      legends: [0, 4, 6],
      lines: ['Is it hot in here or is it just me?', 'I sold my soul for a pair of aces.', 'Eternity is long. Deal.', "Down here, everybody's a regular."],
      twist: "The Devil's Bargain: before the final stretch Mr. Scratch offers +1,000 chips. Take it, and if you don't win, he keeps tomorrow's ticket.",
      secret: { name: 'The Fallen Angel', look: 'angel', tell: 'Plays perfectly. If you beat the table with him at it, he leaves a feather behind.', meet: "Mr. Scratch: “Well, well. Still trying to buy them back?” (The smile slips for a moment.)",
        lore: "He lost his wings to Mr. Scratch in a game older than the world, and he has been trying to win them back one hand at a time ever since. He is the only player the Devil is afraid to deal to. Win while he watches and he gives you a single white feather." } },
  ];

  function mix(a, b, t) { const p = (s, i) => parseInt(s.slice(i, i + 2), 16); const ch = (i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0'); return '#' + ch(1) + ch(3) + ch(5); }
  // ================================================================ bot sprites in the dealers' style (24x28, same parts as js/dealers.js), v2
  const dk = (c, t) => mix(c, '#000000', t), lt = (c, t) => mix(c, '#ffffff', t);
  const BotSprite = (function () {
    const GW = 24, GH = 28;
    function Grid() { this.c = []; for (let y = 0; y < GH; y++) this.c.push(new Array(GW).fill(null)); }
    Grid.prototype.set = function (x, y, col) { if (x >= 0 && x < GW && y >= 0 && y < GH) this.c[y][x] = col; };
    Grid.prototype.get = function (x, y) { return x >= 0 && x < GW && y >= 0 && y < GH ? this.c[y][x] : null; };
    Grid.prototype.rect = function (x, y, w, h, col) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, col); };
    Grid.prototype.row = function (y, x0, x1, col) { this.rect(x0, y, x1 - x0 + 1, 1, col); };
    function torso(g, d) {
      const j = d.outfit, jd = d.outfitDark, jl = lt(j, 0.15);
      g.row(19, 5, 18, j); g.row(20, 3, 20, j); g.rect(2, 21, 20, 7, j); g.rect(2, 21, 2, 7, jd); g.rect(20, 21, 2, 7, jd);
      g.row(20, 4, 7, jl); g.rect(4, 21, 1, 3, jl);                                        // light on the left shoulder
      g.rect(6, 24, 1, 4, jd); g.rect(17, 24, 1, 4, jd);                                    // arm folds
      const s = d.shirt;
      if (s) {
        [[19, 9, 14], [20, 10, 13], [21, 10, 13], [22, 11, 12], [23, 11, 12]].forEach(([y, a, b]) => g.row(y, a, b, s));
        g.set(9, 20, jd); g.set(14, 20, jd); g.set(10, 22, jd); g.set(13, 22, jd); g.set(10, 23, jd); g.set(13, 23, jd);
        [[8, 19], [9, 21], [10, 24], [11, 25]].forEach(([x, y]) => g.set(x, y, jl));        // lapel edge
        if (!d.neck) g.set(12, 21, dk(s, 0.15));
      }
      if (d.trim) { g.row(19, 5, 8, d.trim); g.row(19, 15, 18, d.trim); }
      const n = d.neckColor;
      if (d.neck === 'bow') { g.row(19, 10, 13, n); g.set(11, 20, n); g.set(12, 20, n); g.set(12, 19, dk(n, 0.3)); }
      if (d.neck === 'tie') { g.row(19, 11, 12, n); g.rect(11, 20, 2, 4, n); g.set(12, 21, dk(n, 0.3)); g.set(12, 22, dk(n, 0.3)); }
      if (d.neck === 'chain') { [[10, 19], [10, 20], [11, 21], [12, 21], [13, 20], [13, 19]].forEach(([x, y]) => g.set(x, y, n)); }
      if (d.buttons) [22, 25].forEach((y) => g.set(15, y, d.buttons));
    }
    function head(g, d) {
      const k = d.skin, ks = d.skinShade, kl = lt(k, 0.12);
      g.rect(10, 16, 4, 3, ks); g.row(16, 10, 13, dk(ks, 0.15));
      g.rect(7, 4, 10, 12, k); g.set(7, 4, null); g.set(16, 4, null); g.set(7, 15, null); g.set(16, 15, null);
      g.rect(16, 5, 1, 10, ks); g.row(15, 8, 15, ks); g.rect(15, 12, 1, 3, ks);            // jaw shade
      g.rect(8, 5, 1, 5, kl); g.set(9, 5, kl);                                              // light on the forehead edge
      g.rect(6, 9, 1, 3, k); g.rect(17, 9, 1, 3, ks); g.set(6, 10, ks);
      const eye = d.eye || '#20202a';
      if (d.glow) { g.row(9, 8, 10, eye); g.row(9, 13, 15, eye); g.set(9, 10, dk(eye, 0.3)); g.set(14, 10, dk(eye, 0.3)); }
      else { g.set(8, 9, '#e8e0d4'); g.set(15, 9, '#d8d0c4'); g.rect(9, 9, 1, 2, eye); g.rect(14, 9, 1, 2, eye); g.set(10, 9, '#ffffff/0.8'); g.set(13, 9, '#ffffff/0.8'); g.row(8, 8, 10, ks); g.row(8, 13, 15, ks); }
      const brow = d.brow || dk(d.hair || '#20202a', 0.1);
      if (d.browStyle === 'stern') { g.row(6, 8, 9, brow); g.set(10, 7, brow); g.set(13, 7, brow); g.row(6, 14, 15, brow); }
      else if (d.browStyle === 'raised') { g.row(6, 8, 10, brow); g.row(7, 13, 15, brow); }
      else { g.row(7, 8, 10, brow); g.row(7, 13, 15, brow); }
      if (d.glow) { g.row(8, 8, 10, brow); g.row(8, 13, 15, brow); }
      g.rect(12, 10, 1, 3, ks); g.set(11, 12, ks);                                         // nose
      const lip = d.lip || dk(ks, 0.2);
      if (d.mouth === 'smirk') { g.row(13, 11, 13, lip); g.set(14, 12, lip); }
      else if (d.mouth === 'frown') { g.row(13, 11, 13, lip); g.set(10, 14, lip); g.set(14, 14, lip); }
      else if (d.mouth === 'grin') { g.row(13, 10, 14, lip); g.row(14, 11, 13, '#e8e0d4'); }
      else g.row(13, 11, 13, lip);
      g.row(14, 11, 13, d.mouth === 'grin' ? '#e8e0d4' : ks + '/0.5');
      if (d.old) { g.set(8, 12, ks); g.set(15, 12, ks); g.row(5, 10, 13, ks + '/0.6'); g.set(8, 10, ks); }
    }
    function hairShade(g, c) { const hd = dk(c, 0.3); for (let y = 0; y < 20; y++) for (let x = 15; x < 20; x++) if (g.get(x, y) === c) g.set(x, y, hd); }
    const HAIR = {
      short(g, c, hl) { g.row(2, 8, 15, c); g.row(3, 7, 16, c); g.row(4, 6, 17, c); g.row(5, 6, 17, c); g.rect(6, 6, 1, 3, c); g.rect(17, 6, 1, 3, c); if (hl) { g.row(3, 9, 11, hl); g.set(8, 4, hl); } g.set(10, 5, c); g.set(11, 5, null); },
      slick(g, c, hl) { g.row(2, 8, 15, c); g.row(3, 7, 16, c); g.row(4, 6, 17, c); g.rect(6, 5, 1, 4, c); g.rect(17, 5, 1, 4, c); g.row(5, 13, 16, c); if (hl) { g.row(3, 9, 13, hl); g.set(14, 4, hl); g.set(8, 4, hl); } },
      bob(g, c, hl) { g.row(2, 8, 15, c); g.row(3, 6, 17, c); g.rect(5, 4, 14, 2, c); g.row(6, 7, 16, c); g.rect(5, 6, 2, 9, c); g.rect(17, 6, 2, 9, c); g.set(6, 15, c); g.set(17, 15, c); if (hl) { g.row(3, 8, 11, hl); g.rect(5, 6, 1, 6, hl); } },
      long(g, c, hl) { HAIR.bob(g, c, hl); g.rect(5, 15, 2, 6, c); g.rect(17, 15, 2, 6, c); g.set(5, 21, null); },
      side(g, c, hl) { g.rect(6, 6, 2, 5, c); g.rect(16, 6, 2, 5, c); g.row(5, 6, 8, c); g.row(5, 15, 17, c); if (hl) g.rect(6, 6, 1, 3, hl); },
      bun(g, c, hl) { HAIR.short(g, c, hl); g.rect(10, 0, 4, 2, c); g.row(0, 11, 12, hl || c); },
      crop(g, c, hl) { g.row(3, 8, 15, c); g.row(4, 7, 16, c); g.set(6, 5, c); g.set(17, 5, c); if (hl) g.row(3, 9, 10, hl); },
      braids(g, c, hl) { HAIR.slick(g, c, hl); for (let y = 10; y < 24; y++) { g.set(5, y, y % 2 ? c : dk(c, 0.25)); g.set(18, y, y % 2 ? dk(c, 0.25) : c); } g.set(5, 24, '#c9a24a'); g.set(18, 24, '#c9a24a'); },
    };
    const EXTRA = {
      mustache(g, d) { g.row(12, 9, 14, d.beardC); g.set(9, 13, d.beardC); g.set(14, 13, d.beardC); g.set(11, 12, lt(d.beardC, 0.15)); },
      beard(g, d) { g.rect(7, 12, 10, 3, d.beardC); g.row(15, 8, 15, d.beardC); g.row(16, 10, 13, d.beardC); g.row(13, 11, 13, d.lip || '#5a2a1a'); g.rect(7, 10, 1, 2, d.beardC); g.rect(16, 10, 1, 5, dk(d.beardC, 0.3)); g.set(9, 14, lt(d.beardC, 0.15)); },
      stubble(g, d) { for (let x = 8; x < 16; x += 2) { g.set(x, 14, d.skinShade); g.set(x + 1, 15, d.skinShade); } g.set(8, 13, d.skinShade); g.set(15, 13, d.skinShade); },
      scar(g) { g.set(14, 6, '#8a3a2a'); g.set(15, 7, '#8a3a2a'); g.set(14, 8, '#8a3a2a'); g.set(15, 11, '#8a3a2a'); },
      beanie(g, d) { const [c, cl, cd] = d.knit; g.row(1, 9, 14, c); g.row(2, 7, 16, c); g.rect(6, 3, 12, 2, c); g.rect(15, 2, 3, 3, cd); g.set(8, 2, cl); g.row(5, 6, 17, cl); g.row(6, 6, 17, cl); for (let x = 6; x <= 17; x += 2) g.set(x, 6, cd); g.rect(11, 0, 2, 1, '#fbf6e6'); g.set(10, 0, '#d8d2c0'); for (let x = 8; x < 16; x += 3) g.set(x, 3, cl); },
      hood(g, d) { const f = ['#f2ece0', '#d0c6b2', '#b0a690']; for (let y = 2; y < 19; y++) { g.rect(4, y, 2, 1, y % 3 ? f[0] : f[1]); g.rect(18, y, 2, 1, y % 3 ? f[1] : f[2]); } g.row(1, 7, 16, f[0]); g.row(2, 6, 17, f[0]); g.row(3, 6, 17, f[1]); g.row(0, 8, 15, f[1]); for (let x = 7; x < 17; x += 3) g.set(x, 1, f[1]); g.rect(2, 4, 2, 16, d.outfit); g.rect(20, 4, 2, 16, d.outfitDark); g.row(0, 6, 7, d.outfit); g.row(0, 16, 17, d.outfitDark); },
      goggles(g) { g.row(5, 6, 17, '#20202a'); g.rect(8, 4, 3, 2, '#3ab8e8'); g.rect(13, 4, 3, 2, '#2a98c8'); g.set(8, 4, '#d8f4ff'); g.set(13, 4, '#d8f4ff'); g.set(11, 5, '#20202a'); g.set(12, 5, '#20202a'); },
      earmuffs(g, d) { g.row(2, 8, 15, '#3a3a44'); g.rect(5, 8, 2, 4, d.knit[0]); g.set(5, 8, d.knit[1]); g.rect(17, 8, 2, 4, d.knit[2]); },
      scarf(g, d) { const [c, cl, cd] = d.knit; g.row(18, 7, 16, c); g.row(19, 6, 17, c); g.rect(14, 20, 3, 5, c); g.rect(16, 20, 1, 5, cd); g.row(18, 8, 10, cl); g.row(25, 14, 16, cl); for (let x = 7; x < 17; x += 3) g.set(x, 19, cd); },
      sweater(g, d) { for (let x = 3; x < 21; x++) { if (x % 2) g.set(x, 24, '#fbf6e6'); if (x % 4 === 1) g.set(x, 25, '#fbf6e6'); if (x % 4 === 3) g.set(x, 23, '#fbf6e6'); } g.row(19, 9, 14, d.outfit); g.row(18, 10, 13, d.outfit); g.row(18, 10, 13, lt(d.outfit, 0.15)); },
      zip(g, d) { for (let y = 19; y < 28; y++) g.set(12, y, d.outfitDark); g.set(12, 22, '#c8c2ae'); g.row(19, 6, 17, d.outfitDark); g.row(18, 8, 15, d.outfit); },
      horns(g, d) { const h = d.hornC || '#2a2420', hl = d.hornHi || '#5a4a3a'; g.rect(6, 2, 2, 2, h); g.rect(5, 0, 2, 2, h); g.set(4, 0, h); g.rect(16, 2, 2, 2, h); g.rect(17, 0, 2, 2, h); g.set(19, 0, h); g.set(6, 2, hl); g.set(5, 0, hl); g.set(16, 2, hl); },
      flames(g) { [[8, 2, '#e8401a'], [9, 1, '#ff9a3a'], [10, 0, '#ffd75e'], [11, 1, '#ff9a3a'], [12, 0, '#ffd75e'], [13, 2, '#e8401a'], [14, 1, '#ff9a3a'], [15, 2, '#e8401a']].forEach(([x, y, c]) => g.rect(x, y, 1, 4 - y, c)); g.row(3, 7, 16, '#e8401a'); },
      soot(g) { g.set(8, 6, '#3a2a24'); g.set(15, 13, '#3a2a24'); g.set(9, 14, '#3a2a24'); },
      rags(g) { [3, 7, 12, 16, 19].forEach((x) => g.set(x, 27, null)); g.set(5, 24, '#140808'); g.set(6, 24, '#ff6a3a'); g.set(17, 22, '#140808'); g.set(18, 26, '#ff6a3a'); },
      collarUp(g, d) { g.rect(6, 15, 3, 5, d.outfit); g.rect(15, 15, 3, 5, d.outfitDark); g.rect(6, 15, 1, 5, lt(d.outfit, 0.2)); g.rect(8, 17, 1, 3, d.lining || dk(d.outfit, 0.3)); g.rect(15, 17, 1, 3, d.lining || dk(d.outfit, 0.3)); },
      // ---- Epic pieces
      furMantle(g, d) { const f = d.furC || ['#8a6a4a', '#6a4a30', '#a8885a']; for (let x = 2; x < 22; x++) { g.set(x, 20, x % 3 ? f[0] : f[1]); g.set(x, 21, x % 2 ? f[0] : f[2]); } g.row(19, 5, 18, f[0]); g.set(10, 21, '#ffd75e'); g.set(13, 21, '#ffd75e'); g.rect(11, 21, 2, 1, '#c9a24a'); },
      medal(g) { g.rect(13, 22, 1, 2, '#2f4aa0'); g.rect(14, 22, 1, 2, '#c8323a'); g.rect(13, 24, 2, 2, '#ffd75e'); g.set(13, 24, '#fff3c0'); },
      runeNecklace(g) { [[9, 19], [10, 20], [11, 21], [12, 21], [13, 20], [14, 19]].forEach(([x, y]) => g.set(x, y, '#c8c2ae')); g.rect(11, 22, 2, 2, '#5ad8ff'); g.set(11, 22, '#d8f8ff'); },
      cape(g, d) { const c = d.capeC || '#5a0a0a', cl = d.lining || '#c8323a'; g.rect(0, 19, 3, 9, c); g.rect(21, 19, 3, 9, dk(c, 0.3)); g.rect(1, 20, 1, 8, cl); g.rect(22, 20, 1, 8, dk(cl, 0.3)); g.rect(4, 15, 3, 5, c); g.rect(17, 15, 3, 5, dk(c, 0.3)); g.rect(5, 16, 1, 4, cl); g.rect(18, 16, 1, 4, dk(cl, 0.3)); },
      goldChain(g) { for (let x = 5; x < 19; x++) g.set(x, 22 + (x > 11 ? 18 - x : x - 5) % 2, '#ffd75e'); g.set(12, 24, '#ffd75e'); g.set(12, 25, '#c99a2a'); },
      eyepatch(g) { g.rect(13, 8, 3, 3, '#140808'); g.row(7, 7, 16, '#140808'); g.set(14, 9, '#ff6a3a'); },
      goldTooth(g) { g.set(13, 13, '#ffd75e'); },
      iceCrown(g) { [[7, 3], [9, 1], [11, 2], [12, 0], [14, 2], [16, 3]].forEach(([x, y]) => g.rect(x, y, 1, 4 - y, '#bfe8ff')); g.row(3, 7, 16, '#8ad0f0'); g.set(12, 0, '#ffffff'); g.set(9, 1, '#ffffff'); },
      // ---- Legendary pieces
      bearHood(g) { const b = ['#5a3a24', '#3a2414', '#7a5434']; g.rect(4, 0, 16, 6, b[0]); g.rect(3, 2, 2, 3, b[1]); g.rect(19, 2, 2, 3, b[1]); g.rect(3, 0, 3, 2, b[0]); g.rect(18, 0, 3, 2, b[1]); g.set(4, 0, b[2]); g.rect(6, 4, 12, 2, b[2]); g.set(8, 3, '#140808'); g.set(15, 3, '#140808'); g.rect(10, 4, 4, 2, b[1]); g.set(11, 5, '#140808'); g.set(12, 5, '#140808'); for (let x = 7; x < 17; x += 2) g.set(x, 6, '#fbf6e6'); g.rect(2, 6, 3, 16, b[0]); g.rect(19, 6, 3, 16, b[1]); for (let y = 8; y < 22; y += 3) { g.set(3, y, b[2]); g.set(20, y, b[0]); } },
      championSash(g) { for (let i = 0; i < 9; i++) { g.set(5 + i * 1.5 | 0, 19 + i, '#ffd75e'); g.set(6 + i * 1.5 | 0, 19 + i, '#c99a2a'); } g.rect(15, 24, 3, 3, '#ffd75e'); g.set(16, 25, '#fff3c0'); },
      laurel(g) { for (let i = 0; i < 4; i++) { g.set(6 + i, 4 - (i > 1 ? 1 : 0), '#6aa84a'); g.set(17 - i, 4 - (i > 1 ? 1 : 0), '#4a8a3a'); } g.set(10, 2, '#8ad06a'); g.set(13, 2, '#6aa84a'); },
      runesFace(g) { g.set(8, 11, '#5ad8ff'); g.set(8, 12, '#5ad8ff'); g.set(15, 11, '#3ab8e8'); g.set(15, 12, '#3ab8e8'); g.set(11, 3, '#5ad8ff'); },
      crown(g, d) { const c = d.crownC || '#ffd75e', cd = dk(c, 0.3); g.row(3, 7, 16, c); g.row(2, 7, 16, c); [[7, 0], [10, 0], [13, 0], [16, 0]].forEach(([x, y]) => g.rect(x, y, 1, 2, c)); g.set(8, 1, cd); g.set(15, 1, cd); g.set(12, 2, '#c8323a'); g.set(9, 2, '#2ad0c0'); g.set(14, 2, '#2ad0c0'); g.row(3, 13, 16, cd); },
      rings(g) { [[3, 26], [5, 27], [19, 26], [21, 27]].forEach(([x, y]) => g.set(x, y, '#ffd75e')); },
      peacock(g) { const cols = ['#2ad0c0', '#2f4aa0', '#3a9a48', '#ffd75e']; for (let i = 0; i < 7; i++) { const x = 1 + i * 3; g.rect(x, 12 - Math.abs(3 - i), 2, 8 + Math.abs(3 - i), cols[i % 3]); g.set(x, 12 - Math.abs(3 - i), cols[3]); g.set(x + 1, 13 - Math.abs(3 - i), '#140820'); } },
      mirrorMask(g) { g.rect(7, 7, 10, 5, '#d8dde6'); g.row(7, 7, 16, '#ffffff'); g.rect(16, 7, 1, 5, '#a8b0ba'); g.rect(8, 9, 2, 1, '#140808'); g.rect(14, 9, 2, 1, '#140808'); g.set(9, 8, '#5af2ff'); g.set(12, 10, '#ffffff'); },
      halo(g, d) { g.row(0, 8, 15, d.haloC || '#ffd75e'); g.set(7, 1, d.haloC || '#ffd75e'); g.set(16, 1, d.haloC || '#ffd75e'); },
    };
    function skullHead(g, d) {
      const b = '#e8e0d0', bs = '#b8ae9a';
      g.rect(10, 16, 4, 3, bs);
      g.rect(7, 3, 10, 10, b); g.set(7, 3, null); g.set(16, 3, null); g.rect(16, 4, 1, 9, bs); g.rect(8, 4, 1, 4, '#fbf6ee');
      g.rect(8, 13, 8, 3, b); g.rect(15, 13, 1, 3, bs);
      g.rect(8, 8, 3, 3, '#140808'); g.rect(13, 8, 3, 3, '#140808'); g.set(9, 9, d.eye || '#ff5a2a'); g.set(14, 9, d.eye || '#ff5a2a');
      g.rect(11, 11, 2, 2, '#140808'); g.row(14, 9, 14, '#140808'); [9, 11, 13].forEach((x) => g.set(x, 14, b)); g.set(15, 6, bs); g.set(14, 5, bs);
    }
    function compose(d) {
      const g = new Grid();
      if (d.backHair) HAIR.long(g, d.hair, d.hairHi);
      (d.pre || []).forEach((e) => (EXTRA[e] || BotSprite.secretParts[e])(g, d));
      torso(g, d);
      if (d.skull) skullHead(g, d); else { head(g, d); if (d.hairStyle && !d.backHair) HAIR[d.hairStyle](g, d.hair, d.hairHi); if (d.hair) hairShade(g, d.hair); }
      (d.extras || []).forEach((e) => EXTRA[e] && EXTRA[e](g, d));
      return g;
    }
    // backgrounds by tier
    function bg(x2, theme, tier, seed) {
      const B = BotSprite.BGS[theme] || BotSprite.BGS.hell, base = B.base;
      const r = rng(seed + 11);
      const grad = (a, b, cx, cy, rad) => { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const dd = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / rad; x2.fillStyle = mix(a, b, Math.min(1, dd)); x2.fillRect(x, y, 1, 1); } };
      if (tier === 'legend') {
        grad(B.leg[0], B.leg[1], 12, 9, 16);
        x2.fillStyle = 'rgba(255,215,94,.35)'; [[12, 9, 0, -1], [12, 9, 1, -1], [12, 9, -1, -1], [12, 9, 1, 0], [12, 9, -1, 0]].forEach(([cx, cy, dx, dy]) => { for (let i = 8; i < 18; i++) x2.fillRect(cx + dx * i, cy + dy * i, 1, 1); });
        x2.fillStyle = '#fff3c0'; for (let i = 0; i < 6; i++) x2.fillRect(Math.floor(r() * GW), Math.floor(r() * 14), 1, 1);
      } else if (tier === 'star') {
        grad(B.epic, base[1], 12, 8, 16);
        x2.fillStyle = B.epicDust || '#e0c0ff'; for (let i = 0; i < 5; i++) x2.fillRect(Math.floor(r() * GW), Math.floor(r() * 16), 1, 1);
      } else if (tier === 'secret') {
        grad('#4a0a14', '#08020a', 12, 10, 15);
        x2.fillStyle = 'rgba(255,90,106,.5)'; for (let y = 1; y < GH; y += 3) x2.fillRect(0, y, GW, 1);
      } else {
        x2.fillStyle = base[0]; x2.fillRect(0, 0, GW, GH);
        if (tier === 'skilled') { x2.fillStyle = 'rgba(79,156,255,.18)'; x2.fillRect(0, 0, GW, 10); }
        x2.fillStyle = B.dust; for (let i = 0; i < 3; i++) x2.fillRect(Math.floor(r() * GW), Math.floor(r() * 12), 1, 1);
      }
    }
    // ---- animation: Legendary and secret portraits redraw at ~8 fps
    const LIVE = [];
    function drawGrid(x2, g, tier, o) {
      o = o || {};
      if (tier === 'star' || tier === 'legend' || tier === 'secret') { x2.fillStyle = tier === 'legend' ? '#2a1a04' : tier === 'secret' ? '#000000' : '#0a0410'; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (!g.c[y][x] && (g.get(x - 1, y) || g.get(x + 1, y) || g.get(x, y - 1) || g.get(x, y + 1) || (tier === 'secret' && (g.get(x - 1, y - 1) || g.get(x + 1, y - 1) || g.get(x - 1, y + 1) || g.get(x + 1, y + 1))))) x2.fillRect(x + (o.shift ? o.shift(y) : 0), y, 1, 1); }
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = g.c[y][x]; if (!v) continue; const [f, op] = v.split('/'); x2.globalAlpha = (op ? +op : 1) * (o.alpha || 1); x2.fillStyle = f; x2.fillRect(x + (o.shift ? o.shift(y) : 0), y, 1, 1); }
      x2.globalAlpha = 1;
    }
    const P = (x2, x, y, c, a) => { x2.globalAlpha = a == null ? 1 : a; x2.fillStyle = c; x2.fillRect(x, y, 1, 1); x2.globalAlpha = 1; };
    const SECRET_BG = {
      nobody: ['#3a3e4a', '#0c0e14', 'rgba(200,210,230,.10)'], drowned: ['#0e4a5a', '#020c12', 'rgba(90,242,255,.10)'], mirage: ['#a8541a', '#1a0806', 'rgba(255,215,94,.12)'],
      yeti: ['#2a4a7a', '#060c1a', 'rgba(191,232,255,.10)'], faceless: ['#4a1a5a', '#08020c', 'rgba(192,105,240,.12)'], keeper: ['#1e3a4e', '#04080e', 'rgba(255,215,94,.08)'],
      angel: ['#3a2a10', '#05040c', 'rgba(255,215,94,.10)'],
    };
    function bgAnim(x2, theme, tier, seed, t, fx) {
      const r = rng(seed + 11);
      const grad = (a, b, cx, cy, rad) => { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const dd = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / rad; x2.fillStyle = mix(a, b, Math.min(1, dd)); x2.fillRect(x, y, 1, 1); } };
      if (tier === 'legend') {
        const pulse = 15 + Math.sin(t / 6) * 1.5;
        const B = BotSprite.BGS[theme] || BotSprite.BGS.hell; grad(B.leg[0], B.leg[1], 12, 9, pulse);
        for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4 + t / 24; for (let i = 7; i < 20; i++) P(x2, Math.round(12 + Math.cos(ang) * i), Math.round(9 + Math.sin(ang) * i), '#ffd75e', 0.28); }
        for (let i = 0; i < 7; i++) { const sx = Math.floor(r() * GW), sy = Math.floor(r() * 16), ph = r() * 20; const a = (Math.sin((t + ph) / 3) + 1) / 2; P(x2, sx, sy, '#fff3c0', a); }
      } else {
        const S = SECRET_BG[fx] || ['#4a0a14', '#08020a', 'rgba(255,90,106,.12)'];
        grad(S[0], S[1], 12, 8, 14 + Math.sin(t / 4) * 1.5);
        for (let y = (t % 4); y < GH; y += 4) { x2.fillStyle = S[2]; x2.fillRect(0, y, GW, 1); }
      }
    }
    // per-character effects drawn on top of the sprite
    const FALL = (x2, t, n, seed, col, speed, top) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x0 = Math.floor(r() * GW), off = r() * 40; const y = ((t * speed + off * 3) % (GH + 4)) - 2; P(x2, (x0 + Math.round(Math.sin((t + off) / 5))) % GW, Math.floor(y) + (top || 0), col, 0.9); } };
    const FX = {
      'Bjorn': (x2, t) => { FALL(x2, t, 6, 3, '#ffffff', 0.4); const ph = t % 24; if (ph < 8) for (let i = 0; i < 3; i++) P(x2, 15 + ph + i, 13 - (ph >> 2), '#e8f4ff', 0.6 - ph * 0.07); },
      'Magnus': (x2, t) => { const k = t % 30; if (k < 8) { P(x2, 8 + k, 4, '#ffffff'); P(x2, 9 + k, 5, '#d8f4ff', 0.7); } FALL(x2, t, 5, 4, '#ffffff', 0.5); },
      'Old Ragnhild': (x2, t) => { const a = (Math.sin(t / 4) + 1) / 2; [[8, 11], [8, 12], [15, 11], [15, 12], [11, 3], [11, 22], [12, 23]].forEach(([x, y]) => P(x2, x, y, '#bff4ff', 0.3 + a * 0.7)); FALL(x2, t, 6, 5, '#ffffff', 0.35); },
      'Greed': (x2, t) => { const spots = [[7, 0], [13, 0], [12, 24], [3, 26], [21, 27], [13, 13]]; const s = spots[(t >> 2) % spots.length]; P(x2, s[0], s[1], '#ffffff'); P(x2, s[0] - 1, s[1], '#fff3c0', 0.6); P(x2, s[0] + 1, s[1], '#fff3c0', 0.6); const cy = (t * 0.6) % 32 - 4; x2.fillStyle = '#ffd75e'; x2.fillRect(20, Math.floor(cy), 2, 2); P(x2, 20, Math.floor(cy), '#fff3c0'); },
      'Pride': (x2, t) => { const cols = ['#ffd75e', '#2ad0c0', '#ffffff', '#c069f0']; for (let i = 0; i < 7; i++) { const x = 1 + i * 3, y = 12 - Math.abs(3 - i); if (x > 3 && x < 20) continue; P(x2, x, y, cols[(i + (t >> 2)) % cols.length]); } const a = (Math.sin(t / 3) + 1) / 2; P(x2, 9, 9, '#ff3a1a', a); P(x2, 14, 9, '#ff3a1a', a); },
      'Vanity': (x2, t) => { const k = t % 28; if (k < 12) for (let j = 0; j < 5; j++) { const x = 6 + k - j, y = 7 + j; if (x >= 7 && x <= 16) P(x2, x, y, '#ffffff', 0.85); } const a = 0.5 + Math.sin(t / 2) * 0.5; for (let x = 8; x <= 15; x++) P(x2, x, 0, '#ffb07a', a * 0.7); },
      nobody: (x2, t) => {},
      drowned: (x2, t) => { [[8, 16], [15, 17], [19, 22], [4, 23], [11, 24]].forEach(([x, y], i) => { const k = (t + i * 7) % 14; P(x2, x, y + 2 + (k >> 1), '#5af2ff', 1 - k / 14); }); const r = rng(9); for (let i = 0; i < 4; i++) { const bx = Math.floor(r() * GW), o = r() * 30; P(x2, bx, GH - 1 - Math.floor((t * 0.5 + o) % GH), '#bff4ff', 0.5); } },
      mirage: (x2, t) => { for (let i = 0; i < 5; i++) { const r = rng(20 + i); const x = Math.floor((r() * GW + t * 0.7) % GW); P(x2, x, 26 - (i % 3), '#e8b060', 0.8); } const a = (Math.sin(t / 3) + 1) / 2; P(x2, 9, 6, '#fff3c0', a); P(x2, 14, 6, '#fff3c0', a); },
      yeti: (x2, t) => { FALL(x2, t, 10, 7, '#ffffff', 0.5); const a = (Math.sin(t / 4) + 1) / 2; for (const x of [8, 10, 13, 15]) P(x2, x, 9, '#ffffff', a * 0.8); if (t % 40 < 6) { const k = t % 40; for (let i = 0; i < 3; i++) P(x2, 9 + i * 2 + (k >> 1), 17 + (i % 2), '#e8f4ff', 0.6 - k * 0.08); } },
      faceless: (x2, t) => { const k = t % 40; if (k > 30 && k < 37) { P(x2, 9, 8, '#c069f0'); P(x2, 14, 8, '#c069f0'); P(x2, 9, 9, '#e0a0ff', 0.6); P(x2, 14, 9, '#e0a0ff', 0.6); } const g = t % 22; if (g < 9) P(x2, 7 + g, 7, '#ffffff', 0.9); },
      keeper: (x2, t) => { FALL(x2, t, 9, 12, '#8ab8d8', 1.6); const a = 0.5 + 0.5 * Math.sin(t / 1.7) * Math.sin(t / 3.1); for (const [x, y] of [[18, 21], [19, 21], [20, 21], [18, 23], [20, 24]]) P(x2, x, y, '#fff3c0', a); if (t % 45 < 2) { x2.fillStyle = 'rgba(255,255,255,.35)'; x2.fillRect(0, 0, GW, GH); } },
      angel: (x2, t) => { for (let i = 0; i < 3; i++) { const r = rng(40 + i); const x0 = 2 + Math.floor(r() * 20), o = r() * 30; const y = Math.floor((t * 0.35 + o) % (GH + 3)) - 2; const x = x0 + Math.round(Math.sin((t + o) / 4) * 1.5); P(x2, x, y, '#ffffff'); P(x2, x + 1, y + 1, '#d8d4cc'); } const on = (t % 17) > 2; if (!on) for (let x = 7; x <= 16; x++) P(x2, x, 0, '#140808'); const k = (t % 20); if (k < 6) P(x2, 14, 13 + (k >> 1), '#8ab8d8', 1 - k / 6); },
    };
    function paint(e) {
      const { x2, g, theme, tier, seed, fx, d } = e, t = e.t;
      if (!e.anim) { bg(x2, theme, tier, seed); drawGrid(x2, g, tier); return; }
      bgAnim(x2, theme, tier, seed, t, fx);
      const o = {};
      if (fx === 'nobody') { const k = t % 50; o.alpha = 0.55 + 0.45 * Math.abs(Math.sin(t / 7)); if (k === 3 || k === 4) o.shift = (y) => (y % 4 < 2 ? 1 : -1); }
      if (fx === 'mirage') o.shift = (y) => Math.round(Math.sin(y / 3 + t / 3) * 0.6);
      drawGrid(x2, g, tier, o);
      if (d && !d.glow && !d.skull && d.skin && (t + seed) % 36 < 2) { x2.fillStyle = d.skinShade; x2.fillRect(8, 9, 3, 2); x2.fillRect(13, 9, 3, 2); }
      if (d && d.glow && !FX[fx]) { const a = (Math.sin(t / 3) + 1) / 2; P(x2, 9, 9, '#ffffff', a * 0.6); P(x2, 14, 9, '#ffffff', a * 0.6); }
      if (FX[fx]) FX[fx](x2, t, d);
    }
    let ticking = false;
    function tick() { for (let i = LIVE.length - 1; i >= 0; i--) { const e = LIVE[i]; if (!e.c.isConnected) { if (Date.now() - e.born > 4000) LIVE.splice(i, 1); continue; } e.t++; paint(e); } }
    function toCanvas(g, theme, tier, seed, scale, fx, d) {
      const c = document.createElement('canvas'); c.width = GW; c.height = GH; c.style.width = Math.round(GW * scale) + 'px'; c.style.height = Math.round(GH * scale) + 'px';
      const e = { c, x2: c.getContext('2d'), g, theme, tier, seed, fx, d, t: seed % 40, born: Date.now(), anim: tier === 'legend' || tier === 'secret' };
      paint(e);
      if (e.anim) { LIVE.push(e); if (!ticking) { ticking = true; setInterval(tick, 125); } }
      return c;
    }
    return { compose, toCanvas, GW, GH, EXTRA, FX, P, FALL };
  })();

  const SKINS2 = [['#f0c8a0', '#c89870'], ['#e0a878', '#b87a50'], ['#c8885a', '#9a6038'], ['#a8724a', '#7e5030'], ['#8a5a3a', '#6a4028'], ['#6a4430', '#4e3020']];
  const HAIRS2 = [['#15151c', '#3a3a48'], ['#4a2c18', '#6a4428'], ['#7a4a22', '#9a6a3a'], ['#b06a2a', '#d08a4a'], ['#d8b060', '#f0d088'], ['#8a2a1a', '#aa4a2a'], ['#c8c2ae', '#e8e2d0']];
  const KNITS = [['#c8323a', '#e8606a', '#8a1a22'], ['#2f4aa0', '#5a7ad0', '#1a2a6a'], ['#e8e2d0', '#ffffff', '#b8b2a0'], ['#2f6a4a', '#4a9a6a', '#1a3a2a'], ['#d8903a', '#f0b05a', '#9a5a1a'], ['#3a3a44', '#5a5a66', '#20202a']];
  const FROST_OUT = [['#c8323a', '#8a1a22'], ['#2f4aa0', '#1a2a6a'], ['#2f6a4a', '#1a3a2a'], ['#3a3a44', '#20202a'], ['#d8903a', '#9a5a1a'], ['#e8e2d0', '#b8b2a0']];
  const HELL_OUT = [['#1a1a22', '#08080c'], ['#3a1414', '#1e0808'], ['#2e2e36', '#16161c'], ['#4a2410', '#2a1206'], ['#24102a', '#120614']];

  // Hand-made legends (3 per place): fixed looks, not rolled.
  const LEGEND_LOOKS = {
    'Bjorn': { skin: '#e0a878', skinShade: '#b87a50', hair: '#8a4a22', hairHi: '#b06a3a', hairStyle: 'short', beardC: '#8a4a22', extras: ['beard', 'bearHood', 'scar'], pre: [], outfit: '#5a3a24', outfitDark: '#3a2414', shirt: null, furC: ['#7a5434', '#5a3a24', '#9a7454'], browStyle: 'stern', mouth: 'frown' },
    'Magnus': { skin: '#f0c8a0', skinShade: '#c89870', hair: '#e8d088', hairHi: '#fff0b8', hairStyle: 'slick', outfit: '#c8323a', outfitDark: '#8a1a22', shirt: null, extras: ['zip', 'goggles', 'championSash', 'laurel'], browStyle: 'raised', mouth: 'smirk', knit: KNITS[0] },
    'Old Ragnhild': { skin: '#e8c0a0', skinShade: '#b8906c', hair: '#eeeae0', hairHi: '#ffffff', hairStyle: 'braids', old: true, outfit: '#2a3a6a', outfitDark: '#1a2448', shirt: null, extras: ['furMantle', 'runeNecklace', 'runesFace'], furC: ['#e8e2d0', '#c8c2ae', '#ffffff'], eye: '#3ab8e8', browStyle: 'flat', mouth: 'flat' },
    'Greed': { skin: '#c0402e', skinShade: '#8a2418', glow: true, eye: '#ffd75e', lip: '#3a0a0a', hair: null, outfit: '#5a3a0a', outfitDark: '#3a2406', shirt: '#ffd75e', neck: 'chain', neckColor: '#fff3c0', extras: ['crown', 'goldChain', 'rings', 'goldTooth'], crownC: '#ffd75e', mouth: 'grin', browStyle: 'stern', trim: '#ffd75e' },
    'Pride': { skin: '#a83050', skinShade: '#6a1a34', glow: true, eye: '#ff3a1a', lip: '#2a0612', hair: '#15151c', hairHi: '#4a3a5a', hairStyle: 'slick', pre: ['peacock'], outfit: '#140820', outfitDark: '#08040e', shirt: '#2ad0c0', neck: 'bow', neckColor: '#ffd75e', extras: ['horns', 'cape'], hornC: '#e8dcc6', hornHi: '#ffffff', capeC: '#2f4aa0', lining: '#2ad0c0', mouth: 'smirk', browStyle: 'raised' },
    'Vanity': { skin: '#f0d8c8', skinShade: '#c8a898', hair: '#e8e2f0', hairHi: '#ffffff', hairStyle: 'bob', lip: '#c8323a', outfit: '#e8e0f0', outfitDark: '#a8a0b8', shirt: '#c8323a', extras: ['mirrorMask', 'halo', 'cape'], haloC: '#ff6a3a', capeC: '#8a0a2a', lining: '#ffd75e', mouth: 'smirk' },
  };
  function botSpec(theme, seed, tier, name) {
    if (tier === 'legend' && LEGEND_LOOKS[name]) return Object.assign({ extras: [], pre: [] }, LEGEND_LOOKS[name], { extras: LEGEND_LOOKS[name].extras.slice() });
    const r = rng(seed * 2654435761 % 4294967296 + 31);
    const fem = r() < 0.5, old = r() < 0.2;
    const [skin, skinShade] = pick(r, SKINS2);
    const [hair, hairHi] = old ? pick(r, [['#c8c2ae', '#e8e2d0'], ['#8a8a92', '#aaaab2']]) : pick(r, HAIRS2);
    const d = { skin, skinShade, hair, hairHi, old, extras: [], pre: [], browStyle: pick(r, ['flat', 'stern', 'raised', 'flat']), mouth: pick(r, ['flat', 'smirk', 'frown', 'flat']), eye: pick(r, ['#20202a', '#20202a', '#2a3a5a', '#3a2a1a']) };
    d.hairStyle = fem ? pick(r, ['bob', 'bob', 'bun', 'slick', 'short']) : pick(r, ['short', 'slick', 'side', 'crop', 'short']);
    if (fem && r() < 0.4) d.backHair = true;
    if (fem && r() < 0.5) d.lip = pick(r, ['#a02a3a', '#b04a4a', '#7a2a3a']);
    d.beardC = hair;
    if (!fem) { const b = r(); if (b < 0.2) d.extras.push('beard'); else if (b < 0.4) d.extras.push('mustache'); else if (b < 0.55) d.extras.push('stubble'); }
    if (r() < 0.12) d.extras.push('scar');
    if (THEMEGEN[theme]) { THEMEGEN[theme](d, r, fem, tier); }
    else if (theme === 'frost') {
      d.knit = pick(r, KNITS);
      const look = pick(r, ['parka', 'sweater', 'ski', 'coat']);
      const [o, od] = pick(r, FROST_OUT); d.outfit = o; d.outfitDark = od;
      if (look === 'parka') { d.shirt = null; d.extras.push('zip'); if (r() < 0.6) { d.extras.push('hood'); d.hairStyle = d.backHair ? null : d.hairStyle; d.backHair = false; } }
      if (look === 'sweater') { d.shirt = null; d.extras.push('sweater'); }
      if (look === 'ski') { d.shirt = null; d.extras.push('zip'); d.trim = d.knit[0]; }
      if (look === 'coat') { d.shirt = '#e8e2d0'; d.extras.push('scarf'); d.buttons = '#c9a24a'; }
      if (!d.extras.includes('hood')) { const h = r(); if (h < 0.45) { d.extras.push('beanie'); if (d.hairStyle === 'bun') d.hairStyle = 'bob'; } else if (h < 0.6) d.extras.push('goggles'); else if (h < 0.7) d.extras.push('earmuffs'); }
      if (tier === 'star') { d.extras.push('furMantle'); d.furC = pick(r, [['#e8e2d0', '#c8c2ae', '#ffffff'], ['#8a6a4a', '#6a4a30', '#a8885a']]); d.extras.push(pick(r, ['medal', 'runeNecklace', 'iceCrown'])); if (d.extras.includes('iceCrown')) d.extras = d.extras.filter((e) => !['beanie', 'hood', 'goggles', 'earmuffs'].includes(e)); }
    } else {
      const [o, od] = pick(r, HELL_OUT); d.outfit = o; d.outfitDark = od;
      const look = pick(r, ['suit', 'suit', 'rags', 'waistcoat', 'cloak']);
      if (look === 'suit') { d.shirt = pick(r, ['#5a0a0a', '#e8e0d0', '#15151c']); d.neck = pick(r, ['tie', 'bow']); d.neckColor = pick(r, ['#a01818', '#ffd75e', '#15151c']); d.trim = d.outfitDark; }
      if (look === 'rags') { d.shirt = null; d.extras.push('rags'); d.outfit = pick(r, ['#4a3a30', '#3a2e28', '#4a2a2e']); d.outfitDark = mix(d.outfit, '#000000', 0.35); }
      if (look === 'waistcoat') { d.shirt = '#e8e0d0'; d.neck = 'bow'; d.neckColor = '#5a0a0a'; d.trim = '#ffd75e'; d.buttons = '#ffd75e'; }
      if (look === 'cloak') { d.shirt = '#140608'; d.extras.push('collarUp'); d.neck = 'chain'; d.neckColor = '#c9a24a'; }
      const kind = r();
      const demon = tier === 'star' ? kind < 0.6 : kind < 0.3;
      if (demon) {
        [d.skin, d.skinShade] = pick(r, [['#c0402e', '#8a2418'], ['#a83050', '#6a1a34'], ['#8a3a2a', '#5a1a10']]);
        d.eye = pick(r, ['#ffd75e', '#ff3a1a']); d.glow = true; d.lip = '#3a0a0a';
        if (r() < 0.35) { d.extras.push('flames'); d.hairStyle = null; d.backHair = false; } else d.extras.push('horns');
        d.hornC = pick(r, ['#2a2420', '#e8dcc6']); d.hornHi = d.hornC === '#2a2420' ? '#5a4a3a' : '#ffffff';
      } else if (kind < 0.45) { d.skull = true; d.backHair = false; d.extras = d.extras.filter((e) => !['beard', 'mustache', 'stubble', 'scar'].includes(e)); d.eye = pick(r, ['#ff5a2a', '#5af2ff', '#ffd75e']); }
      else { [d.skin, d.skinShade] = pick(r, [['#c8b8a8', '#9a8a7a'], ['#b8a898', '#8a7a6a'], ['#a89080', '#7a6252']]); d.extras.push('soot'); }
      if (tier === 'star') { d.extras.push('cape'); d.capeC = pick(r, ['#5a0a0a', '#24102a', '#140608']); d.lining = pick(r, ['#c8323a', '#ffd75e', '#c069f0']); d.extras.push(pick(r, ['goldChain', 'eyepatch', 'goldTooth', 'rings'])); }
    }
    return d;
  }
  // ================================================================ the other five Circuit places
  (function moreParts() {
    const X = BotSprite.EXTRA;
    Object.assign(X, {
      capHat(g, d) { const c = d.capC, b = d.capBand || dk(c, 0.3); g.rect(7, 1, 10, 3, c); g.row(1, 8, 15, lt(c, 0.12)); g.row(3, 7, 16, b); g.row(4, 6, 15, dk(c, 0.45)); g.row(5, 7, 14, '#00000044'.slice(0, 7) + '/0.25'); if (d.capBadge) { g.set(12, 2, d.capBadge); g.set(11, 2, dk(d.capBadge, 0.2)); } },
      flatCap(g, d) { const c = d.capC; g.row(2, 8, 16, c); g.rect(6, 3, 12, 2, c); g.row(5, 5, 13, dk(c, 0.35)); g.row(3, 8, 11, lt(c, 0.15)); for (let x = 7; x < 17; x += 3) g.set(x, 4, dk(c, 0.15)); },
      bowler(g, d) { const c = d.capC; g.row(0, 9, 14, c); g.rect(8, 1, 8, 2, c); g.row(3, 5, 18, c); g.row(2, 8, 15, d.capBand || dk(c, 0.4)); g.set(9, 1, lt(c, 0.25)); g.set(10, 0, lt(c, 0.2)); },
      topHat(g, d) { const c = d.capC || '#20202a'; g.rect(8, 0, 8, 3, c); g.row(3, 5, 18, c); g.row(2, 8, 15, d.capBand || '#c8323a'); g.set(9, 0, lt(c, 0.2)); g.set(9, 1, lt(c, 0.15)); },
      cloche(g, d) { const c = d.capC; g.row(1, 8, 15, c); g.rect(6, 2, 12, 3, c); g.row(5, 5, 18, dk(c, 0.2)); g.row(4, 6, 17, d.capBand || dk(c, 0.35)); g.rect(15, 3, 2, 2, d.flower || '#c8323a'); g.set(15, 3, lt(d.flower || '#c8323a', 0.3)); },
      spectacles(g, d) { const c = d.specC || '#c9a24a'; g.row(8, 8, 10, c); g.row(11, 8, 10, c); g.row(8, 13, 15, c); g.row(11, 13, 15, c); g.set(11, 9, c); g.set(12, 9, c); g.set(7, 9, c); g.set(16, 9, c); },
      monocle(g) { g.row(8, 13, 15, '#ffd75e'); g.row(11, 13, 15, '#ffd75e'); g.set(13, 9, '#ffd75e'); g.set(13, 10, '#ffd75e'); g.set(15, 10, '#ffd75e'); for (let y = 12; y < 20; y++) g.set(16, y, '#c99a2a'); },
      pocketWatch(g) { for (let x = 6; x < 12; x++) g.set(x, 23 + (x % 2), '#ffd75e'); g.rect(4, 24, 2, 2, '#ffd75e'); g.set(4, 24, '#fff3c0'); },
      pearls(g) { for (let x = 8; x < 16; x++) g.set(x, 19 + (x === 8 || x === 15 ? 0 : 1), x % 2 ? '#fbf6ee' : '#d8d0c4'); },
      bandana(g, d) { const c = d.capC; g.row(2, 8, 15, c); g.rect(6, 3, 12, 2, c); g.rect(17, 4, 2, 3, dk(c, 0.2)); g.set(19, 6, dk(c, 0.2)); for (let x = 7; x < 17; x += 3) g.set(x, 3, '#fbf6ee'); g.row(5, 6, 17, dk(c, 0.3)); },
      tricornC(g, d) { const c = d.capC || '#20202a', tr = d.capBand || '#c9a24a'; g.row(3, 4, 19, c); g.rect(6, 1, 12, 2, c); g.set(4, 2, c); g.set(19, 2, c); g.row(3, 4, 19, tr); g.set(4, 2, tr); g.set(19, 2, tr); if (d.skullBadge) { g.rect(11, 1, 2, 2, '#fbf6ee'); g.set(11, 2, '#20202a'); } },
      earring(g) { g.set(6, 12, '#ffd75e'); g.set(6, 13, '#c99a2a'); },
      patch(g) { g.rect(13, 8, 3, 3, '#141414'); g.row(7, 7, 16, '#141414'); },
      stripes(g, d) { for (let y = 21; y < 28; y += 2) for (let x = 3; x < 21; x++) { const v = g.get(x, y); if (v === d.outfit || v === d.outfitDark) g.set(x, y, v === d.outfit ? d.stripeC : dk(d.stripeC, 0.3)); } },
      hook(g) { g.rect(3, 24, 1, 3, '#c8c2ae'); g.set(2, 23, '#c8c2ae'); g.set(1, 24, '#c8c2ae'); g.set(2, 22, '#e8e2d0'); g.row(27, 2, 5, '#5a3a24'); },
      gills(g, d) { const c = dk(d.skinShade, 0.25); [[7, 11], [7, 13], [16, 11], [16, 13]].forEach(([x, y]) => g.set(x, y, c)); g.set(5, 9, d.finC || '#2ad0c0'); g.set(5, 10, d.finC || '#2ad0c0'); g.set(18, 9, d.finC || '#2ad0c0'); g.set(4, 8, d.finC || '#2ad0c0'); g.set(19, 8, d.finC || '#2ad0c0'); },
      coralCrown(g) { [[7, 2, 2], [8, 0, 4], [10, 1, 3], [12, 0, 4], [14, 1, 3], [16, 2, 2]].forEach(([x, y, h]) => g.rect(x, y, 1, h, '#ff7a8a')); g.set(8, 0, '#ffd0d8'); g.set(12, 0, '#ffd0d8'); g.set(9, 1, '#ff7a8a'); g.set(13, 1, '#ff7a8a'); g.row(3, 7, 16, '#d84a6a'); g.set(11, 3, '#fbf6ee'); },
      turban(g, d) { const c = d.capC; g.row(0, 9, 14, c); g.rect(7, 1, 10, 4, c); g.row(5, 6, 17, c); for (let i = 0; i < 5; i++) { g.set(8 + i * 2, 4 - (i >> 1), dk(c, 0.2)); g.set(9 + i * 2, 4 - (i >> 1), dk(c, 0.2)); } g.set(12, 3, d.jewel || '#c8323a'); g.set(12, 2, '#ffd75e'); },
      keffiyeh(g, d) { const c = d.capC || '#f4ece0', p = d.capBand || '#c8323a'; g.row(1, 8, 15, c); g.rect(6, 2, 12, 4, c); g.rect(5, 5, 2, 14, c); g.rect(17, 5, 2, 14, dk(c, 0.12)); for (let y = 3; y < 18; y += 2) { g.set(5, y + 2, p); g.set(18, y + 2, dk(p, 0.2)); } for (let x = 7; x < 17; x += 2) g.set(x, 4, p); g.row(3, 6, 17, '#20202a'); g.row(2, 7, 16, '#3a3a44'); },
      headscarf(g, d) { const c = d.capC; g.row(1, 8, 15, c); g.rect(6, 2, 12, 4, c); g.rect(5, 5, 2, 12, c); g.rect(17, 5, 2, 12, dk(c, 0.25)); g.row(5, 6, 17, dk(c, 0.2)); if (d.coins) for (let x = 6; x < 18; x += 2) g.set(x, 6, '#ffd75e'); g.set(8, 2, lt(c, 0.2)); },
      veil(g, d) { g.rect(7, 12, 10, 4, (d.veilC || '#2ad0c0') + '/0.85'); g.row(12, 7, 16, '#ffd75e'); g.row(16, 9, 14, (d.veilC || '#2ad0c0') + '/0.6'); },
      circlet(g, d) { g.row(5, 7, 16, '#ffd75e'); g.set(12, 5, d.jewel || '#2ad0c0'); g.set(11, 6, '#ffd75e'); g.set(12, 6, d.jewel || '#2ad0c0'); },
      kohl(g) { g.row(8, 8, 10, '#141414'); g.row(8, 13, 15, '#141414'); g.set(7, 9, '#141414'); g.set(16, 9, '#141414'); },
      robeTrim(g, d) { for (let y = 20; y < 28; y++) { g.set(10, y, d.trimC); g.set(13, y, d.trimC); } g.row(19, 7, 16, d.trimC); },
      clownFace(g, d) { g.rect(11, 11, 2, 2, '#e8202a'); g.set(11, 11, '#ff8a8a'); g.set(9, 7, '#2f4aa0'); g.set(9, 11, '#2f4aa0'); g.set(14, 7, '#2f4aa0'); g.set(14, 11, '#2f4aa0'); g.row(13, 9, 14, '#c8202a'); g.set(9, 12, '#c8202a'); g.set(14, 12, '#c8202a'); },
      ruff(g) { for (let x = 4; x < 20; x++) { g.set(x, 18, x % 2 ? '#fbf6ee' : '#d8d0c4'); g.set(x, 19, x % 2 ? '#d8d0c4' : '#fbf6ee'); } },
      jester(g, d) { const a = d.capC, b = d.capBand || '#ffd75e'; g.rect(7, 2, 5, 3, a); g.rect(12, 2, 5, 3, b); g.row(5, 6, 17, '#20202a'); g.rect(4, 0, 3, 2, a); g.set(3, 2, a); g.rect(17, 0, 3, 2, b); g.set(20, 2, b); g.set(2, 3, '#ffd75e'); g.set(21, 3, '#ffd75e'); g.set(11, 0, a); g.set(12, 0, b); g.set(11, -1, '#ffd75e'); g.row(1, 9, 14, a); g.row(1, 12, 14, b); },
      sequins(g) { [[5, 22], [8, 25], [15, 23], [18, 26], [11, 27], [3, 26], [20, 22]].forEach(([x, y]) => g.set(x, y, '#fff3c0')); },
      handlebar(g, d) { const c = d.beardC; g.row(12, 9, 14, c); g.set(8, 12, c); g.set(15, 12, c); g.set(7, 11, c); g.set(16, 11, c); g.set(7, 10, c); g.set(16, 10, c); g.set(11, 12, lt(c, 0.2)); },
      starPaint(g, d) { const c = d.paintC || '#c069f0'; g.set(15, 7, c); g.set(14, 8, c); g.set(16, 8, c); g.set(15, 11, c); g.set(15, 6, c); },
      rainHat(g, d) { const c = d.capC; g.rect(7, 1, 10, 3, c); g.row(1, 8, 15, lt(c, 0.15)); g.row(4, 5, 18, c); g.row(5, 4, 8, dk(c, 0.2)); g.row(5, 15, 19, dk(c, 0.2)); g.rect(5, 6, 2, 5, c); g.rect(17, 6, 2, 5, dk(c, 0.2)); g.set(9, 15, dk(c, 0.3)); g.set(14, 15, dk(c, 0.3)); },
      pipe(g) { g.row(13, 14, 16, '#5a3a24'); g.rect(16, 11, 2, 2, '#6a4a2a'); g.set(16, 11, '#3a2414'); },
      shawl(g, d) { const c = d.shawlC; for (let y = 19; y < 24; y++) g.row(y, 3 + (y - 19), 20 - (y - 19), y % 2 ? c : dk(c, 0.15)); for (let x = 8; x < 16; x += 2) g.set(x, 24, c); g.set(12, 20, '#c9a24a'); },
      cableKnit(g, d) { [6, 10, 13, 17].forEach((x) => { for (let y = 21; y < 28; y++) g.set(x + (y % 2), y, lt(d.outfit, 0.15)); }); g.row(19, 8, 15, lt(d.outfit, 0.1)); g.row(18, 9, 14, d.outfit); },
      epaulettes(g) { g.rect(2, 20, 4, 2, '#ffd75e'); g.rect(18, 20, 4, 2, '#c99a2a'); g.row(22, 2, 5, '#c99a2a'); g.row(22, 18, 21, '#a87a1a'); g.set(3, 20, '#fff3c0'); },
      frogging(g) { [21, 23, 25].forEach((y) => { g.row(y, 8, 10, '#ffd75e'); g.row(y, 13, 15, '#ffd75e'); }); },
      chains(g) { for (let i = 0; i < 16; i++) g.set(3 + i, 20 + (i >> 1) % 8, i % 2 ? '#c8c2ae' : '#8a8a92'); g.rect(16, 25, 3, 3, '#ffd75e'); g.set(17, 26, '#3a2a14'); g.rect(16, 24, 1, 1, '#c8c2ae'); g.rect(18, 24, 1, 1, '#c8c2ae'); },
      muttonChops(g, d) { g.rect(6, 9, 2, 5, d.beardC); g.rect(16, 9, 2, 5, dk(d.beardC, 0.2)); g.rect(7, 13, 2, 2, d.beardC); g.rect(15, 13, 2, 2, dk(d.beardC, 0.2)); },
      lanternRed(g) { g.rect(17, 20, 5, 6, '#2a2a2a'); g.rect(18, 21, 3, 4, '#e8402a'); g.set(19, 22, '#ffb07a'); g.rect(19, 18, 1, 2, '#2a2a2a'); },
      soot2(g) { g.set(8, 13, '#3a3a3a'); g.set(15, 6, '#3a3a3a'); g.set(14, 14, '#3a3a3a'); g.set(9, 6, '#3a3a3a'); },
      knitNeedles(g) { g.rect(15, 23, 1, 5, '#c8c2ae'); g.rect(17, 23, 1, 5, '#c8c2ae'); g.rect(14, 25, 5, 2, '#c8323a'); g.set(15, 22, '#ffd75e'); g.set(17, 22, '#ffd75e'); },
      parrot(g) { g.rect(19, 15, 3, 4, '#2ac04a'); g.set(19, 15, '#e8402a'); g.set(18, 16, '#ffd75e'); g.set(20, 16, '#141414'); g.rect(20, 19, 2, 2, '#2f4aa0'); },
    });
  })();
  const PICK2 = (r, a) => a[Math.floor(r() * a.length)];
  const THEMEGEN = {
    express(d, r, fem, tier) {
      const [o, od] = PICK2(r, [['#2a3a5a', '#1a2440'], ['#6a1a2a', '#44101a'], ['#5a4a3a', '#3a2e24'], ['#4a4a54', '#2e2e36'], ['#20202a', '#101016'], ['#8a6a4a', '#5a4430']]); d.outfit = o; d.outfitDark = od;
      const look = PICK2(r, ['suit', 'suit', 'waistcoat', 'coat', 'porter']);
      if (look === 'suit') { d.shirt = '#e8e2d0'; d.neck = PICK2(r, ['tie', 'bow']); d.neckColor = PICK2(r, ['#c8323a', '#2f4aa0', '#ffd75e', '#20202a']); }
      if (look === 'waistcoat') { d.shirt = '#e8e2d0'; d.neck = 'bow'; d.neckColor = '#20202a'; d.trim = '#c9a24a'; d.buttons = '#ffd75e'; }
      if (look === 'coat') { d.shirt = '#20202a'; d.extras.push('collarUp'); d.knit = KNITS[Math.floor(r() * KNITS.length)]; if (r() < 0.5) d.extras.push('scarf'); }
      if (look === 'porter') { d.outfit = '#6a1a2a'; d.outfitDark = '#44101a'; d.shirt = '#e8e2d0'; d.neck = 'tie'; d.neckColor = '#20202a'; d.buttons = '#ffd75e'; d.extras.push('capHat'); d.capC = '#6a1a2a'; d.capBand = '#ffd75e'; }
      if (look !== 'porter') { const h = r(); d.capC = PICK2(r, ['#20202a', '#3a2e24', '#4a4a54', '#6a1a2a']); if (fem) { if (h < 0.35) { d.extras.push('cloche'); d.backHair = false; } } else if (h < 0.3) d.extras.push('bowler'); else if (h < 0.5) d.extras.push('flatCap'); }
      if (r() < 0.2) d.extras.push('spectacles');
      if (fem && r() < 0.35) d.extras.push('pearls');
      if (tier === 'star') { d.extras.push(PICK2(r, ['pocketWatch', 'monocle', 'pearls'])); d.trim = '#ffd75e'; d.neckColor = '#ffd75e'; if (!d.neck) { d.neck = 'chain'; } }
    },
    galleon(d, r, fem, tier) {
      const sea = r() < (tier === 'star' ? 0.5 : 0.25);
      if (sea) { [d.skin, d.skinShade] = PICK2(r, [['#7ac0b0', '#4a9080'], ['#8ab0c8', '#5a8098'], ['#a0c890', '#709860']]); d.extras.push('gills'); d.eye = PICK2(r, ['#141414', '#2a5a8a']); d.hair = PICK2(r, ['#2a6a4a', '#1a4a5a', '#5a2a6a']); d.hairHi = lt(d.hair, 0.25); d.beardC = d.hair; }
      const [o, od] = PICK2(r, [['#2a3a5a', '#1a2440'], ['#5a3a24', '#3a2414'], ['#6a1a2a', '#44101a'], ['#3a4a3a', '#243024'], ['#e8e2d0', '#b8b2a0']]); d.outfit = o; d.outfitDark = od;
      const look = PICK2(r, ['stripes', 'coat', 'vest', 'stripes']);
      if (look === 'stripes') { d.outfit = '#e8e2d0'; d.outfitDark = '#b8b2a0'; d.stripeC = PICK2(r, ['#2f4aa0', '#c8323a', '#20202a']); d.extras.push('stripes'); d.shirt = null; }
      if (look === 'coat') { d.shirt = '#e8e2d0'; d.trim = '#c9a24a'; d.buttons = '#ffd75e'; }
      if (look === 'vest') { d.shirt = '#e8e2d0'; d.neck = 'chain'; d.neckColor = '#c9a24a'; }
      const h = r(); d.capC = PICK2(r, ['#c8323a', '#2f4aa0', '#20202a', '#2a6a4a', '#d8903a']);
      if (h < 0.4) d.extras.push('bandana'); else if (h < 0.6) { d.extras.push('tricornC'); d.capC = '#20202a'; } else if (h < 0.7) { d.knit = KNITS[Math.floor(r() * KNITS.length)]; d.extras.push('beanie'); }
      if (r() < 0.4) d.extras.push('earring');
      if (r() < 0.15) d.extras.push('patch');
      if (tier === 'star') { if (sea) { d.extras = d.extras.filter((e) => !['bandana', 'tricornC', 'beanie'].includes(e)); d.extras.push('coralCrown'); d.backHair = fem; } else { d.extras = d.extras.filter((e) => !['bandana', 'beanie'].includes(e)); if (!d.extras.includes('tricornC')) d.extras.push('tricornC'); d.capC = '#20202a'; d.capBand = '#ffd75e'; d.skullBadge = r() < 0.5; d.extras.push(PICK2(r, ['hook', 'epaulettes', 'parrot'])); } }
    },
    desert(d, r, fem, tier) {
      [d.skin, d.skinShade] = PICK2(r, [['#d8a070', '#a87048'], ['#c08858', '#906038'], ['#a06a40', '#784a28'], ['#7a4e30', '#5a3620'], ['#e0b488', '#b08458']]);
      d.outfit = PICK2(r, ['#f4ece0', '#2a3a7a', '#d8b888', '#2a7a7a', '#a84a2a', '#5a2a5a']); d.outfitDark = dk(d.outfit, 0.3); d.shirt = null;
      d.trimC = PICK2(r, ['#ffd75e', '#c8323a', '#2ad0c0', '#20202a']); d.extras.push('robeTrim');
      d.capC = PICK2(r, ['#f4ece0', '#2a3a7a', '#c8323a', '#2a7a7a', '#d8903a', '#5a2a5a']);
      const h = r();
      if (fem) { if (h < 0.6) { d.extras.push('headscarf'); d.backHair = false; d.hairStyle = null; d.coins = r() < 0.3; } if (r() < 0.4) d.extras.push('kohl'); }
      else if (h < 0.45) { d.extras.push('keffiyeh'); d.capC = '#f4ece0'; d.capBand = PICK2(r, ['#c8323a', '#20202a']); d.hairStyle = null; } else if (h < 0.7) { d.extras.push('turban'); d.hairStyle = null; }
      if (tier === 'star') { d.trimC = '#ffd75e'; d.extras.push(fem ? PICK2(r, ['veil', 'circlet']) : 'circlet'); d.jewel = PICK2(r, ['#2ad0c0', '#c8323a', '#5a8aff']); d.extras.push('goldChain'); }
    },
    carnival(d, r, fem, tier) {
      const [o, od] = PICK2(r, [['#c8323a', '#8a1a22'], ['#2f4aa0', '#1a2a6a'], ['#ffd75e', '#c99a2a'], ['#5a2a7a', '#3a1a4a'], ['#2a8a5a', '#1a5a3a'], ['#20202a', '#101016']]); d.outfit = o; d.outfitDark = od;
      const look = PICK2(r, ['clown', 'performer', 'stripes', 'fortune', 'barker']);
      d.capC = PICK2(r, ['#c8323a', '#2f4aa0', '#5a2a7a', '#20202a']);
      if (look === 'clown') { d.skin = '#f4ece6'; d.skinShade = '#d0c4bc'; d.extras.push('clownFace', 'ruff'); d.hair = PICK2(r, ['#e8602a', '#2ad0c0', '#c8323a']); d.hairHi = lt(d.hair, 0.3); d.hairStyle = 'side'; d.lip = '#c8202a'; d.extras = d.extras.filter((e) => !['beard', 'mustache', 'stubble'].includes(e)); }
      if (look === 'performer') { d.shirt = '#fbf6ee'; d.neck = 'bow'; d.neckColor = PICK2(r, ['#ffd75e', '#c8323a']); d.trim = '#ffd75e'; if (r() < 0.4) d.extras.push('starPaint'); }
      if (look === 'stripes') { d.stripeC = PICK2(r, ['#fbf6ee', '#ffd75e']); d.extras.push('stripes'); if (!fem && r() < 0.5) { d.extras = d.extras.filter((e) => !['beard', 'mustache', 'stubble'].includes(e)); d.extras.push('handlebar'); d.hairStyle = r() < 0.5 ? null : 'crop'; } }
      if (look === 'fortune') { d.extras.push('headscarf'); d.coins = true; d.backHair = false; d.hairStyle = null; d.shirt = '#fbf6ee'; if (r() < 0.6) d.extras.push('kohl', 'earring'); }
      if (look === 'barker') { d.shirt = '#fbf6ee'; d.neck = 'bow'; d.neckColor = '#c8323a'; d.stripeC = '#fbf6ee'; d.extras.push('stripes', 'bowler'); d.capC = '#d8b060'; d.capBand = '#c8323a'; }
      if (tier === 'star') { d.extras.push('sequins'); if (look === 'clown' || r() < 0.3) { d.extras.push('jester'); d.capBand = '#ffd75e'; d.hairStyle = null; } else if (look !== 'fortune') { d.extras = d.extras.filter((e) => e !== 'bowler'); d.extras.push('topHat'); d.capC = '#20202a'; d.capBand = '#ffd75e'; } d.trim = '#ffd75e'; }
    },
    lighthouse(d, r, fem, tier) {
      const [o, od] = PICK2(r, [['#1a2a4a', '#0e1a30'], ['#3a4a2a', '#24301a'], ['#20202a', '#101016'], ['#e8e2d0', '#b8b2a0'], ['#5a5a66', '#3a3a44'], ['#6a2a1a', '#44180e']]); d.outfit = o; d.outfitDark = od; d.shirt = null;
      const look = PICK2(r, ['oilskin', 'sweater', 'sweater', 'peacoat']);
      if (look === 'oilskin') { d.extras.push('zip'); d.outfit = PICK2(r, ['#2a3a2a', '#1a2a3a', '#20202a']); d.outfitDark = dk(d.outfit, 0.4); }
      if (look === 'sweater') d.extras.push('cableKnit');
      if (look === 'peacoat') { d.outfit = '#1a2a4a'; d.outfitDark = '#0e1a30'; d.shirt = '#e8e2d0'; d.buttons = '#c9a24a'; d.knit = KNITS[Math.floor(r() * KNITS.length)]; d.extras.push('scarf'); }
      if (!fem && r() < 0.35 && !d.extras.includes('beard')) d.extras = d.extras.filter((e) => !['mustache', 'stubble'].includes(e)).concat('beard');
      const h = r(); d.capC = PICK2(r, ['#1a2a4a', '#2a3a2a', '#20202a', '#3a3a44']);
      if (h < 0.3) { d.extras.push('rainHat'); d.hairStyle = d.hairStyle === 'bun' ? 'bob' : d.hairStyle; } else if (h < 0.6) { d.knit = d.knit || KNITS[Math.floor(r() * KNITS.length)]; d.extras.push('beanie'); }
      if (!fem && r() < 0.2) d.extras.push('pipe');
      if (fem && r() < 0.3) { d.shawlC = PICK2(r, ['#6a2a3a', '#3a5a4a', '#8a6a4a']); d.extras.push('shawl'); }
      if (tier === 'star') { d.extras = d.extras.filter((e) => !['rainHat', 'beanie'].includes(e)); d.extras.push('capHat'); d.capC = '#fbf6ee'; d.capBand = '#20202a'; d.capBadge = '#ffd75e'; d.extras.push(PICK2(r, ['epaulettes', 'pipe', 'medal'])); }
    },
  };
  const BGS = {
    express: { base: ['#2a1a22', '#140a10'], leg: ['#8a5a2a', '#1a0a10'], epic: '#4a1a5a', dust: 'rgba(255,215,94,.45)' },
    galleon: { base: ['#0a2a3a', '#04121c'], leg: ['#6a7a3a', '#04121c'], epic: '#2a2a6a', dust: 'rgba(191,244,255,.5)' },
    desert: { base: ['#3a2a3a', '#1a1020'], leg: ['#a8782a', '#2a1418'], epic: '#4a2a6a', dust: 'rgba(255,243,192,.6)' },
    frost: { base: ['#1a2a4a', '#10182e'], leg: ['#8a6a2a', '#1a1a2e'], epic: '#4a2a7a', dust: 'rgba(255,255,255,.5)', epicDust: '#e0c0ff' },
    carnival: { base: ['#2a0a2a', '#12040e'], leg: ['#a8603a', '#1a0414'], epic: '#5a1a6a', dust: 'rgba(255,215,94,.55)' },
    lighthouse: { base: ['#16222e', '#0a1018'], leg: ['#8a7a3a', '#0a1018'], epic: '#2a2a5a', dust: 'rgba(138,184,216,.5)' },
    hell: { base: ['#2a0a08', '#160404'], leg: ['#a86a1a', '#2a0804'], epic: '#4a1440', dust: 'rgba(255,154,58,.6)', epicDust: '#ff8ad8' },
  };
  BotSprite.BGS = BGS;
  Object.assign(LEGEND_LOOKS, {
    'The Salesman': { skin: '#f0c8a0', skinShade: '#c89870', hair: '#15151c', hairHi: '#4a4a58', hairStyle: 'slick', beardC: '#15151c', outfit: '#5a4a3a', outfitDark: '#3a2e24', shirt: '#e8e2d0', neck: 'tie', neckColor: '#c8323a', extras: ['mustache', 'bowler', 'goldTooth', 'pocketWatch'], capC: '#3a2e24', capBand: '#c8323a', mouth: 'grin', browStyle: 'raised', trim: '#ffd75e' },
    'Doc Albrecht': { skin: '#e8c0a0', skinShade: '#b8906c', hair: '#eeeae0', hairHi: '#ffffff', hairStyle: 'side', old: true, beardC: '#eeeae0', outfit: '#6a5a3a', outfitDark: '#44382a', shirt: '#fbf6ee', neck: 'bow', neckColor: '#2f4aa0', extras: ['beard', 'monocle', 'pocketWatch'], mouth: 'flat', browStyle: 'raised', buttons: '#c9a24a' },
    'The Stowaway': { skin: '#e0a878', skinShade: '#b87a50', hair: '#7a4a22', hairHi: '#9a6a3a', hairStyle: 'short', outfit: '#4a4a40', outfitDark: '#2e2e28', shirt: null, extras: ['flatCap', 'soot2', 'scarf', 'stubble'], knit: KNITS[4], capC: '#5a4a3a', mouth: 'grin', browStyle: 'stern' },
    'Captain Hook-Hand': { skin: '#c8885a', skinShade: '#9a6038', hair: '#15151c', hairHi: '#3a3a48', hairStyle: 'long', beardC: '#15151c', outfit: '#8a1a22', outfitDark: '#5a1018', shirt: '#e8e2d0', trim: '#ffd75e', buttons: '#ffd75e', extras: ['beard', 'tricornC', 'patch', 'hook', 'earring'], capC: '#20202a', capBand: '#ffd75e', skullBadge: true, mouth: 'grin', browStyle: 'stern' },
    'Captain Grey': { skin: '#a8b4b8', skinShade: '#7a8890', hair: '#d8dde6', hairHi: '#ffffff', hairStyle: 'side', old: true, beardC: '#d8dde6', eye: '#5af2ff', outfit: '#1a2a4a', outfitDark: '#0e1a30', shirt: '#e8e2d0', buttons: '#ffd75e', extras: ['beard', 'capHat', 'epaulettes', 'pipe'], capC: '#fbf6ee', capBand: '#20202a', capBadge: '#ffd75e', mouth: 'flat', browStyle: 'stern' },
    'The Admiral': { skin: '#6ab0a0', skinShade: '#3a8070', hair: '#2a6a4a', hairHi: '#4a9a6a', hairStyle: 'long', backHair: true, beardC: '#2a6a4a', eye: '#ffd75e', glow: true, outfit: '#1a3a5a', outfitDark: '#0e243a', shirt: null, trim: '#ffd75e', extras: ['beard', 'gills', 'coralCrown', 'epaulettes', 'medal'], finC: '#ff7a8a', mouth: 'frown' },
    'Nadia': { skin: '#c08858', skinShade: '#906038', hair: '#15151c', hairStyle: null, outfit: '#2a3a7a', outfitDark: '#1a2450', shirt: null, trimC: '#ffd75e', extras: ['robeTrim', 'headscarf', 'kohl', 'veil', 'circlet', 'goldChain'], capC: '#2a3a7a', coins: true, veilC: '#2ad0c0', jewel: '#c8323a', eye: '#2a1a0a' },
    'Soraya': { skin: '#a06a40', skinShade: '#784a28', hair: '#15151c', hairStyle: null, eye: '#ffd75e', glow: true, outfit: '#1a1440', outfitDark: '#0e0a28', shirt: null, trimC: '#c069f0', extras: ['robeTrim', 'headscarf', 'kohl', 'circlet', 'rings'], capC: '#3a1a6a', coins: true, jewel: '#ffd75e', lip: '#5a2a3a' },
    'Old Hassan': { skin: '#a06a40', skinShade: '#784a28', hair: '#eeeae0', hairStyle: null, old: true, beardC: '#eeeae0', outfit: '#8a6a4a', outfitDark: '#5a4430', shirt: null, trimC: '#20202a', extras: ['robeTrim', 'beard', 'keffiyeh'], capC: '#f4ece0', capBand: '#c8323a', mouth: 'flat', browStyle: 'flat' },
    'The Strongman': { skin: '#e0a878', skinShade: '#b87a50', hair: null, beardC: '#15151c', outfit: '#c8323a', outfitDark: '#8a1a22', shirt: null, stripeC: '#fbf6ee', extras: ['stripes', 'handlebar', 'medal'], mouth: 'grin', browStyle: 'raised' },
    'The Escape Artist': { skin: '#f0c8a0', skinShade: '#c89870', hair: '#15151c', hairHi: '#4a4a58', hairStyle: 'slick', outfit: '#20202a', outfitDark: '#101016', shirt: '#fbf6ee', neck: 'bow', neckColor: '#c8323a', extras: ['chains', 'starPaint'], paintC: '#ffd75e', mouth: 'smirk', browStyle: 'raised' },
    'Old Barnum': { skin: '#f0c8a0', skinShade: '#c89870', hair: '#eeeae0', hairHi: '#ffffff', hairStyle: 'side', old: true, beardC: '#eeeae0', outfit: '#c8323a', outfitDark: '#8a1a22', shirt: '#fbf6ee', neck: 'bow', neckColor: '#20202a', extras: ['muttonChops', 'mustache', 'frogging', 'topHat', 'rings'], capC: '#20202a', capBand: '#ffd75e', mouth: 'grin', browStyle: 'raised' },
    'Captain Mallory': { skin: '#e0a878', skinShade: '#b87a50', hair: '#c8c2ae', hairHi: '#e8e2d0', hairStyle: 'side', old: true, beardC: '#c8c2ae', outfit: '#1a2a4a', outfitDark: '#0e1a30', shirt: null, extras: ['cableKnit', 'beard', 'capHat', 'pipe'], capC: '#fbf6ee', capBand: '#20202a', capBadge: '#ffd75e', mouth: 'flat', browStyle: 'stern' },
    'The Wrecker': { skin: '#a8a090', skinShade: '#7a7262', hair: '#20202a', hairStyle: 'short', eye: '#e8402a', glow: true, beardC: '#20202a', outfit: '#20202a', outfitDark: '#101016', shirt: null, extras: ['stubble', 'scar', 'rainHat', 'collarUp', 'lanternRed'], capC: '#101016', mouth: 'smirk', browStyle: 'stern' },
    'Grandma Kirsty': { skin: '#f0c8a0', skinShade: '#c89870', hair: '#eeeae0', hairHi: '#ffffff', hairStyle: 'bun', old: true, outfit: '#3a5a4a', outfitDark: '#243a30', shirt: null, extras: ['cableKnit', 'shawl', 'spectacles', 'knitNeedles'], shawlC: '#8a2a3a', specC: '#c8c2ae', mouth: 'smirk' },
  });
  const P = BotSprite.P, rng2 = rng;
  Object.assign(BotSprite.FX, {
    'The Salesman': (x2, t) => { if (t % 30 < 3) { P(x2, 13, 13, '#ffffff'); P(x2, 14, 12, '#fff3c0', 0.6); } },
    'Doc Albrecht': (x2, t) => { const k = t % 34; if (k < 6) P(x2, 13 + (k >> 1), 8 + (k >> 1), '#ffffff', 0.9); },
    'The Stowaway': (x2, t) => { for (let i = 0; i < 3; i++) { const k = (t + i * 8) % 24; P(x2, 2 + i * 9 + (k >> 2), 26 - k, '#c8c2ae', 0.5 - k / 50); } },
    'Captain Hook-Hand': (x2, t) => { const k = t % 26; if (k < 3) { P(x2, 1, 24, '#ffffff'); P(x2, 2, 23, '#ffffff', 0.7); } },
    'Captain Grey': (x2, t) => { for (let i = 0; i < 3; i++) { const k = (t + i * 6) % 18; P(x2, 17 + (i % 2), 10 - k, '#c8c2ae', 0.6 - k / 30); } },
    'The Admiral': (x2, t) => { const r = rng(77); for (let i = 0; i < 5; i++) { const bx = Math.floor(r() * 24), o = r() * 30; P(x2, bx, 27 - Math.floor((t * 0.5 + o) % 28), '#bff4ff', 0.6); } },
    'Soraya': (x2, t) => { const a = (Math.sin(t / 3) + 1) / 2; for (const x of [8, 9, 10, 13, 14, 15]) P(x2, x, 9, '#fff3c0', 0.3 + a * 0.7); },
    'Old Hassan': (x2, t) => { for (let i = 0; i < 4; i++) { const r = rng(60 + i); P(x2, Math.floor((r() * 24 + t * 0.8) % 24), 26 - i, '#e8b060', 0.8); } },
    'The Escape Artist': (x2, t) => { const k = t % 20; if (k < 6) P(x2, 3 + k * 2, 20 + k, '#ffffff'); },
    'Old Barnum': (x2, t) => { const r = rng(5); const cols = ['#c8323a', '#ffd75e', '#2f4aa0', '#2ac04a']; for (let i = 0; i < 6; i++) { const x0 = Math.floor(r() * 24), o = r() * 30; P(x2, x0, Math.floor((t * 0.4 + o) % 30) - 2, cols[i % 4]); } },
    'The Wrecker': (x2, t) => { const a = 0.4 + 0.6 * Math.abs(Math.sin(t / 2.3) * Math.sin(t / 1.3)); for (const [x, y] of [[18, 21], [19, 21], [20, 22], [19, 23]]) P(x2, x, y, '#ffb07a', a); },
    'Grandma Kirsty': (x2, t) => { const k = (t >> 1) % 2; P(x2, 15, 22 + k, '#ffd75e'); P(x2, 17, 23 - k, '#ffd75e'); },
  });

  function botPortrait(theme, seed, scale, tier, name) {
    const s = (scale || 1) * 1.4;
    const d = botSpec(theme, seed, tier, name);
    return BotSprite.toCanvas(BotSprite.compose(d), theme, tier, seed, s, name, d);
  }

  // Secret bots in the same sprite style
  const SECRET_LOOKS = {
    nobody: { theme: 'frost', d: { skin: '#b8b8bc', skinShade: '#7a7a82', eye: '#e8e8f0', glow: true, brow: '#5a5a62', lip: '#6a6a72', hair: '#2a2a2a', hairStyle: 'short', outfit: '#6a6a72', outfitDark: '#3a3a42', shirt: '#1a1a1e', extras: ['collarUp', 'fedora'] } },
    drowned: { theme: 'frost', d: { skin: '#8aa8a0', skinShade: '#6a8a82', eye: '#d8f0ff', glow: true, brow: '#2a4a3a', hair: '#2a4a3a', hairStyle: 'long', backHair: true, lip: '#2a4a4a', outfit: '#1a3a4a', outfitDark: '#0e2a36', shirt: '#c8d8d0', neck: 'bow', neckColor: '#3a2a2a', extras: ['tophat', 'drips', 'weed'] } },
    mirage: { theme: 'hell', d: { skin: '#7a5438', skinShade: '#4a3020', eye: '#fff3c0', glow: true, brow: '#2a1810', lip: '#2a1810', outfit: '#f4ece0', outfitDark: '#a8987e', shirt: '#e8dcc8', extras: ['whiteHood', 'sand'] } },
    yeti: { theme: 'frost', d: { yeti: true } },
    faceless: { theme: 'hell', d: { skin: '#050505', skinShade: '#050505', eye: '#050505', glow: true, brow: '#050505', lip: '#050505', outfit: '#4a3a5a', outfitDark: '#2a1e36', trim: '#ffd75e', shirt: '#fbf6e6', neck: 'bow', neckColor: '#20202a', extras: ['silverMask', 'tricorn'] } },
    keeper: { theme: 'frost', d: { skin: '#9ab0b8', skinShade: '#7a9098', eye: '#ffd75e', glow: true, brow: '#e8eef2', lip: '#5a6a72', hair: '#e8eef2', hairStyle: 'side', beardC: '#e8eef2', outfit: '#2a3a2a', outfitDark: '#16221a', shirt: null, extras: ['beard', 'souwester', 'lantern', 'drips'] } },
    angel: { theme: 'hell', d: { skin: '#e8c8a8', skinShade: '#a88468', eye: '#2ad8ff', glow: true, brow: '#7a6a5a', lip: '#8a4a4a', hair: '#e8d8a8', hairHi: '#fff6d8', hairStyle: 'long', backHair: true, outfit: '#e4e0ee', outfitDark: '#8a86a6', shirt: '#ffd75e', pre: ['wings'], extras: ['robeGold', 'brokenHalo', 'tear', 'feather'] } },
  };
  (function addSecretParts() {
    const X = {};
    X.fedora = (g) => { g.row(3, 4, 19, '#2a2a2a'); g.rect(7, 0, 10, 3, '#2a2a2a'); g.row(2, 7, 16, '#4a4a4a'); g.rect(7, 4, 10, 1, '#5a5a62'); g.rect(7, 5, 10, 3, '#0a0a10/0.75'); g.row(3, 5, 18, '#3a3a42'); g.row(2, 7, 16, '#c8323a'); };
    X.tophat = (g) => { g.row(3, 5, 18, '#141a20'); g.rect(8, -0, 8, 3, '#141a20'); g.row(2, 8, 15, '#3a2a2a'); };
    X.drips = (g) => { [[8, 16, 2], [15, 17, 3], [19, 22, 3], [4, 23, 2], [11, 24, 2]].forEach(([x, y, h]) => g.rect(x, y, 1, h, '#5af2ff')); };
    X.weed = (g) => { g.set(17, 5, '#3a8a4a'); g.set(18, 6, '#3a8a4a'); g.set(18, 7, '#2a6a3a'); };
    X.whiteHood = (g) => { g.rect(5, 1, 14, 4, '#f4ece0'); g.rect(4, 4, 3, 16, '#f4ece0'); g.rect(17, 4, 3, 16, '#a8987e'); g.rect(6, 4, 1, 16, '#c8b89e'); g.row(0, 7, 16, '#f4ece0'); g.rect(7, 4, 10, 4, '#3a2818'); };
    X.sand = (g) => { [[3, 26], [6, 25], [18, 27], [21, 24], [14, 26]].forEach(([x, y]) => g.set(x, y, '#e8b060')); };
    X.silverMask = (g) => { g.rect(7, 7, 10, 4, '#e4e8ee'); g.row(10, 7, 16, '#aab0ba'); g.rect(8, 8, 2, 2, '#050505'); g.rect(14, 8, 2, 2, '#050505'); for (let x = 8; x < 17; x += 3) g.set(x, 7, '#ffd75e'); g.rect(12, 9, 1, 3, '#c4c8d0'); };
    X.tricorn = (g) => { g.row(3, 4, 19, '#20202a'); g.rect(6, 1, 12, 2, '#20202a'); g.set(4, 2, '#20202a'); g.set(19, 2, '#20202a'); g.rect(16, 0, 1, 3, '#c069f0'); g.set(17, 0, '#e0a0ff'); };
    X.souwester = (g) => { g.row(3, 4, 19, '#1a2a1a'); g.rect(6, 0, 12, 3, '#2a3a2a'); g.row(0, 8, 15, '#3a4a3a'); g.row(4, 3, 6, '#1a2a1a'); g.row(4, 17, 20, '#1a2a1a'); };
    X.lantern = (g) => { g.rect(17, 20, 5, 6, '#3a3a2a'); g.rect(18, 21, 3, 4, '#ffd75e'); g.set(19, 22, '#fff3c0'); g.rect(19, 18, 1, 2, '#3a3a2a'); g.row(26, 17, 21, '#20202a'); };
    X.wings = (g) => { for (let y = 8; y < 28; y++) { const w = Math.min(5, (y - 6) >> 1); for (let i = 0; i < w; i++) { g.set(i, y, (y + i) % 3 === 0 ? '#9a9cba' : i === w - 1 ? '#ffffff' : '#dcdeee'); g.set(23 - i, y, (y + i) % 3 === 0 ? '#7a7c9a' : i === w - 1 ? '#dcdeee' : '#b8bad0'); } } for (let y = 20; y < 26; y++) { g.set(21, y, null); g.set(22, y, y % 2 ? '#5a5c76' : null); g.set(23, y, null); } g.set(22, 20, '#3a3c56'); };
    X.robeGold = (g) => { for (let y = 20; y < 28; y++) { g.set(9, y, '#ffd75e'); g.set(14, y, '#c99a2a'); } g.row(19, 8, 15, '#ffd75e'); g.set(12, 21, '#c8323a'); };
    X.brokenHalo = (g) => { g.row(0, 7, 16, '#ffd75e'); g.set(11, 0, null); g.set(12, 0, null); g.set(6, 1, '#c99a2a'); g.set(17, 1, '#c99a2a'); g.set(8, 0, '#fff3c0'); };
    X.tear = (g) => { g.set(14, 11, '#8ab8d8'); g.set(14, 12, '#8ab8d8'); };
    X.feather = (g) => { g.rect(18, 22, 1, 5, '#ffffff'); g.rect(19, 21, 1, 4, '#e8e8f0'); };
    BotSprite.secretParts = X;
  })();
  function secretPortrait(look, scale) {
    const L = SECRET_LOOKS[look]; const s = (scale || 4) * 0.62;
    let g;
    if (L.d.yeti) {
      const G = BotSprite.compose({ skin: '#6a86a8', skinShade: '#4a6688', outfit: '#eef2f6', outfitDark: '#a8bcd4', shirt: null, extras: [] });
      for (let y = 0; y < 28; y++) for (let x = 0; x < 24; x++) G.set(x, y, null);
      const F = ['#f4f8fc', '#d0dcec', '#9ab0cc'], fur = (x, y) => { const sh = x > 15 ? 2 : x > 12 ? 1 : 0; return (x * 3 + y * 5) % 7 === 0 ? F[Math.min(2, sh + 1)] : F[sh]; };
      for (let y = 17; y < 28; y++) for (let x = 0; x < 24; x++) { const w = Math.min(12, 6 + (y - 17)); if (Math.abs(x - 11.5) < w) G.set(x, y, fur(x, y)); }
      for (let y = 1; y < 20; y++) for (let x = 3; x < 21; x++) { const dx = (x - 11.5) / 8.6, dy = (y - 10) / 9.4; if (dx * dx + dy * dy < 1) G.set(x, y, fur(x, y)); }
      [[6, 0], [9, 0], [13, 0], [16, 1], [4, 3], [19, 3]].forEach(([x, y]) => { G.set(x, y, F[0]); G.set(x, y + 1, F[1]); });
      [[2, 9], [2, 12], [21, 9], [21, 12]].forEach(([x, y]) => { G.set(x, y, F[1]); G.set(x, y + 1, F[2]); });
      const S = '#6a86a8', SD = '#4a6688', D = '#1a2a40';
      G.rect(7, 7, 10, 10, S); G.rect(8, 17, 8, 1, S); G.set(7, 7, F[0]); G.set(16, 7, F[1]); G.rect(15, 8, 2, 9, SD); G.row(16, 8, 15, SD);
      G.row(7, 7, 16, F[2]); G.row(8, 7, 10, D); G.row(8, 13, 16, D); G.set(11, 8, SD); G.set(12, 8, SD);
      G.row(9, 8, 10, '#5af2ff'); G.row(9, 13, 15, '#5af2ff'); G.set(9, 9, '#ffffff'); G.set(14, 9, '#ffffff'); G.row(10, 8, 10, '#2a8ab8'); G.row(10, 13, 15, '#2a8ab8');
      G.rect(11, 11, 2, 2, D); G.set(11, 11, '#3a4a60');
      G.row(14, 8, 15, D); G.row(15, 9, 14, D); G.set(9, 14, '#fbf6ee'); G.set(14, 14, '#fbf6ee'); G.set(10, 13, '#fbf6ee'); G.set(13, 13, '#fbf6ee');
      [[5, 6], [18, 14], [8, 22], [17, 24], [12, 2]].forEach(([x, y]) => G.set(x, y, '#bff4ff'));
      for (let x = 6; x < 18; x++) G.set(x, 21 + Math.round(Math.abs(x - 11.5) / 3) * -1 + 2, '#ffd75e');
      G.rect(10, 23, 4, 4, '#c8323a'); G.row(23, 10, 13, '#fbf6ee'); G.row(26, 10, 13, '#fbf6ee'); G.rect(11, 24, 2, 2, '#ffd75e');
      g = G;
    } else {
      const d = Object.assign({ extras: [], pre: [] }, L.d);
      const ex = d.extras; d.extras = [];
      g = BotSprite.compose(d);
      ex.forEach((e) => (BotSprite.secretParts[e] || BotSprite.EXTRA[e])(g, d));
    }
    return BotSprite.toCanvas(g, L.theme, 'secret', 7, s, look, L.d.yeti ? { glow: true } : L.d);
  }

  // ---------------------------------------------------------------- tiers and rosters
  const TIERS = {
    regular: { name: 'Common', col: '#c8c2ae', n: 20, skill: [25, 55], desc: 'Locals. Make real mistakes, easy to read.' },
    skilled: { name: 'Rare', col: '#4f9cff', n: 10, skill: [55, 75], desc: 'Know basic strategy, slip under pressure.' },
    star:    { name: 'Epic', col: '#c069f0', n: 6, skill: [75, 92], desc: 'Near-perfect play, a signature move, and a showier look: capes, fur mantles, crowns of ice, gold.' },
    legend:  { name: 'Legendary', col: '#ffb020', n: 3, skill: [92, 100], desc: 'One-of-a-kind, hand-made looks with a golden background. Perfect play, a unique rule, a dealer greeting and a Lore page.' },
  };
  // how often each tier sits down, per tournament (regular / skilled / star / legend), in %
  const MIX = { express: [70, 22, 7, 1], galleon: [62, 26, 10, 2], desert: [52, 32, 13, 3], frost: [42, 36, 18, 4], carnival: [34, 38, 23, 5], lighthouse: [26, 38, 29, 7], hell: [18, 37, 35, 10] };
  const TRAITS = [
    ['Superstitious', 'After 3 losses in a row, bets the minimum until a win.'], ['Tilts', 'After a big loss, bets the maximum for two hands.'],
    ['Insurance lover', 'Takes insurance every single time.'], ['Never splits', "Won't split, not even aces."], ['Double happy', 'Doubles any 9, 10 or 11, even against an ace.'],
    ['Slow player', 'Takes ages to decide. Taps the felt.'], ['Chatterbox', 'Talks after almost every hand.'], ['Silent', 'Never says a word.'],
    ['Sore loser', 'Complains to the dealer on every bust.'], ['Gracious', 'Congratulates whoever wins big.'], ['Counts out loud', 'Mutters the running count. Listen closely.'],
    ['Night owl', 'Plays sharper after hand 15.'], ['Fast starter', 'Bets big early, fades late.'], ['Grudge', 'Bets to stay just above you.'],
    ['Tipper', 'Tips the dealer after a blackjack.'], ['Bluffer', 'Uses the secret bet in the final stretch.'], ['Hits soft 18', 'Always hits soft 18.'], ['Lucky charm', 'Rubs a charm before big bets.'],
  ];
  const SIGNATURES = ['All-in on the first hand of the final stretch.', 'Splits every pair of eights, then doubles after.', 'Mirrors the leader, but one chip higher.', 'Never loses more than two hands in a row: bets the minimum after two.', 'Bets exactly what the last place player has left.', 'Plays the last hand blind, then reveals.'];
  const JOBS = {
    express: ['Sleeping-car attendant.', 'Travelling salesman, sells nothing.', 'Retired opera singer, going home.', 'Writes train timetables for fun.', 'Fell asleep in 1987, never got off.', 'Dining car chef.', 'Spy, probably.', "Otto's old school friend."],
    galleon: ['Pearl diver.', 'Ship\'s cook, drowned twice.', 'Treasure hunter.', 'Mapmaker of wrecks.', 'Pirate, retired, sort of.', 'Collects bottles with messages.', "Nerissa's sister.", 'Lost a bet with a kraken.'],
    desert: ['Caravan guide.', 'Spice merchant.', 'Reads the stars for travellers.', 'Owns forty camels.', 'Well digger.', 'Rug weaver.', 'Smuggles dates, allegedly.', "Amira's oldest friend."],
    frost: ['Ski instructor.', 'Ice sculptor.', 'Mountain rescue.', 'Runs the sauna.', 'Reindeer herder.', 'Retired biathlete.', 'Writes avalanche reports.', 'Builds the hotel again every winter.'],
    carnival: ['Fire-eater.', 'Runs the ring toss, rigged.', 'Fortune teller, never right.', 'Lion tamer, lost the lion.', 'Clown, off duty.', 'Ferris wheel operator.', 'Sells candy floss.', 'Joined the circus in 1952.'],
    lighthouse: ['Fisherman.', 'Radio operator.', 'Coast guard, retired.', 'Keeps bees on the cliff.', 'Mends nets.', 'Paints shipwrecks.', "Silas's only friend.", 'Came for one night in 1990.'],
    hell: ['Sold their soul for a winning streak.', 'Was a casino owner up there.', 'Cheated at cards for 40 years.', "Keeps Mr. Scratch's books.", 'Has been here since 1347.', 'Signed without reading.', 'Arrived yesterday. Still confused.', 'Wants a rematch with the Devil.'],
  };
  function buildRoster(t, ti) {
    const r = rng(ti * 991 + 5);
    const idx = t.names.map((_, i) => i).filter((i) => !t.legends.includes(i));
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const tierOf = {}; t.legends.forEach((i) => (tierOf[i] = 'legend'));
    idx.slice(0, 6).forEach((i) => (tierOf[i] = 'star')); idx.slice(6, 16).forEach((i) => (tierOf[i] = 'skilled')); idx.slice(16).forEach((i) => (tierOf[i] = 'regular'));
    return t.names.map((n, i) => {
      const tier = tierOf[i], T = TIERS[tier];
      const tr = [TRAITS[Math.floor(r() * TRAITS.length)]]; let t2 = TRAITS[Math.floor(r() * TRAITS.length)]; if (t2 !== tr[0] && tier !== 'regular') tr.push(t2); else if (tier === 'regular' && r() < 0.6 && t2 !== tr[0]) tr.push(t2);
      const skill = Math.round(T.skill[0] + r() * (T.skill[1] - T.skill[0]));
      return { name: n, tier, style: STYLE_IDS[Math.floor(r() * STYLE_IDS.length)], legend: tier === 'legend', seed: ti * 100 + i, traits: tr,
        stats: { Skill: skill, Nerve: Math.round(20 + r() * 80), Aggression: Math.round(10 + r() * 90), Chatter: tr.some((x) => x[0] === 'Silent') ? 0 : Math.round(10 + r() * 90) },
        bio: `${pick(r, JOBS[t.id])} ${pick(r, ['Plays every week.', 'Only comes when it rains.', 'Never misses a tournament.', 'Owes money to half the table.', 'Has a lucky seat and wants it.', 'Brings their own snacks.', 'Says this is the last time. Every time.', 'Keeps a notebook of every hand.'])}`,
        lines: [t.lines[i % t.lines.length], pick(r, ['Deal me in.', 'Not again.', "That's my card!", 'Easy money.', 'Hmm.', 'Who taught you to play?', 'One more.', 'I had a feeling.']), pick(r, ['Good luck. You need it.', 'Look at that stack.', 'I came here to win.', 'Shuffle up.'])],
        signature: tier === 'star' || tier === 'legend' ? pick(r, SIGNATURES) : null };
    });
  }
  const ROSTERS = TOURS.map(buildRoster);
  root.CircuitBots = { TOURS, ROSTERS, TIERS, STYLES, botPortrait, secretPortrait, rng };
})(window);
