/* Circuit sounds: a sound for every casino event and a speech-blip voice for every Circuit dealer,
   all generated with the game's own WebAudio primitives (js/audio.js), no files.
   CircuitSounds.event(eventName) plays the sound that goes with that event. */
(function (root) {
  'use strict';
  const A = root.GameAudio; if (!A) return;
  const I = A._internal;
  const T = (o) => I.tone(o), N = (o) => I.noise(o);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clinks = (at, n, span, lo, hi, vol, pan) => { for (let i = 0; i < n; i++) T({ at: at + Math.random() * span, f: rnd(lo, hi), dur: 0.06, vol: vol || 0.05, wave: 'triangle', pan: pan == null ? rnd(-0.5, 0.5) : pan }); };
  const rumble = (at, dur, vol, f) => N({ at, f: f || 160, filter: 'lowpass', dur, vol, attack: Math.min(0.6, dur / 3), q: 0.5 });
  const boom = (at, vol) => { N({ at, f: 260, filter: 'lowpass', dur: 0.9, vol: vol || 0.45 }); T({ at, f: 90, to: 38, slide: 0.35, dur: 0.5, vol: (vol || 0.45) * 0.7, wave: 'sine' }); };
  const wail = (at, f, dur, vol, wet) => T({ at, f, to: f * 1.5, slide: dur * 0.6, dur, vol, wave: 'sine', vib: { rate: 5, depth: 0.03 }, attack: dur * 0.3, wet: wet == null ? 0.5 : wet });
  const MORSE = { B: '-...', L: '.-..', A: '.-', C: '-.-.', K: '-.-', J: '.---' };

  const EVENTS = {
    // 1 Midnight Express
    'Into a tunnel': () => { N({ f: 300, to: 1400, dur: 0.6, vol: 0.25, filter: 'lowpass' }); rumble(0.4, 2.8, 0.32, 220); for (let i = 0; i < 6; i++) { N({ at: 0.5 + i * 0.45, f: 500, filter: 'lowpass', dur: 0.05, vol: 0.3, wet: 0.4 }); N({ at: 0.62 + i * 0.45, f: 500, filter: 'lowpass', dur: 0.05, vol: 0.22, wet: 0.4 }); } },
    'The whistle blows': () => { [[0, 0.75], [0.95, 1.5]].forEach(([at, d]) => { ['A4', 'C#5', 'E5'].forEach((f) => T({ at, f, dur: d, hold: d - 0.25, attack: 0.08, vol: 0.06, wave: 'triangle', vib: { rate: 6, depth: 0.006 }, wet: 0.35 })); N({ at, f: 3000, dur: d, vol: 0.06, q: 2, attack: 0.05 }); }); },
    'The cups rattle': () => { clinks(0, 18, 1.2, 2400, 3600, 0.05); N({ f: 5000, dur: 1.2, vol: 0.04, q: 4, attack: 0.05 }); },
    'Ghost Train': () => { [0, 1.6].forEach((at) => ['D5', 'F5', 'A5'].forEach((f) => T({ at, f, to: I.hz(f) * 0.84, slide: 1.2, dur: 1.4, attack: 0.15, vol: 0.05, wave: 'triangle', wet: 0.75, vib: { rate: 5, depth: 0.01 } }))); ['D3', 'F3', 'A3', 'C4'].forEach((f) => T({ at: 1, f, dur: 5.5, hold: 3, attack: 1.2, vol: 0.06, wave: 'sine', wet: 0.6 })); [2.5, 4.5].forEach((at) => T({ at, f: 'D3', dur: 2, vol: 0.12, wave: 'sine', wet: 0.6 })); },
    // 2 Sunken Galleon
    'A shark swims past': () => { N({ f: 180, to: 700, dur: 1.4, vol: 0.25, filter: 'lowpass', attack: 0.6 }); N({ at: 1.3, f: 700, to: 160, dur: 1.4, vol: 0.2, filter: 'lowpass' }); for (let i = 0; i < 6; i++) T({ at: i * 0.55, f: 55, to: 45, slide: 0.2, dur: 0.25, vol: 0.18, wave: 'sine' }); },
    'A school of fish swirls': () => { for (let i = 0; i < 30; i++) T({ at: rnd(0, 3), f: rnd(380, 700), to: rnd(900, 1500), slide: 0.06, dur: 0.07, vol: 0.05, wave: 'sine', pan: rnd(-0.8, 0.8) }); },
    'A chest burps gold': () => { T({ f: 130, to: 95, dur: 0.7, vol: 0.06, wave: 'sawtooth', vib: { rate: 14, depth: 0.04 } }); T({ at: 0.8, f: 95, to: 60, slide: 0.35, dur: 0.45, vol: 0.2, duty: 0.25, vib: { rate: 22, depth: 0.08 } }); for (let i = 0; i < 16; i++) I.chip(1 + Math.random() * 1.1, rnd(-0.4, 0.4), rnd(0.9, 1.3), 0.7); },
    'The Kraken': () => { T({ f: 55, to: 42, slide: 3, dur: 3.4, attack: 0.6, vol: 0.28, wave: 'sawtooth', vib: { rate: 7, depth: 0.05 } }); rumble(0, 5, 0.35, 140); N({ at: 1.5, f: 300, to: 1200, dur: 1.6, vol: 0.25, filter: 'lowpass' }); [2.6, 3.4, 4.6].forEach((at) => T({ at, f: 140, to: 100, dur: 0.6, vol: 0.06, wave: 'sawtooth', vib: { rate: 16, depth: 0.05 } })); },
    // 3 Desert Mirage
    'A golden palace appears': () => { ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6'].forEach((f, i) => T({ at: i * 0.16, f, dur: 1.2, vol: 0.06, wave: 'sine', wet: 0.6 })); ['D4', 'A4', 'F#5'].forEach((f) => T({ at: 0.6, f, dur: 3.4, hold: 1.8, attack: 0.8, vol: 0.05, wave: 'triangle', wet: 0.5 })); ['F#6', 'E6', 'D6', 'A5'].forEach((f, i) => T({ at: 3.4 + i * 0.18, f, dur: 0.8, vol: 0.04, wave: 'sine', wet: 0.6 })); },
    'A dust devil': () => { for (let i = 0; i < 4; i++) N({ at: i * 1.1, f: 500, to: 2200, dur: 1.3, vol: 0.2, q: 1.5, attack: 0.4, pan: -0.8 + i * 0.5 }); N({ f: 900, dur: 4.6, vol: 0.08, q: 0.6, attack: 1 }); },
    'A sandstorm gust': () => { N({ f: 1400, to: 600, dur: 2.8, vol: 0.38, q: 0.5, attack: 0.25 }); N({ f: 7000, dur: 2.6, vol: 0.07, filter: 'highpass', attack: 0.3 }); },
    'The Oasis': () => { [0, 0.5, 1, 1.5, 2, 2.5].forEach((at, i) => ['D5', 'F#5', 'A5', 'D6'].forEach((f, j) => T({ at: at * 1.3 + j * 0.09, f: i % 2 ? I.hz(f) * 1.122 : f, dur: 1, vol: 0.05, wave: 'triangle', wet: 0.5 }))); for (let i = 0; i < 14; i++) T({ at: rnd(0.5, 7), f: rnd(1100, 1700), to: rnd(1800, 2400), slide: 0.04, dur: 0.08, vol: 0.05, wave: 'sine', wet: 0.6, pan: rnd(-0.6, 0.6) }); for (let i = 0; i < 4; i++) { const at = rnd(1, 7); for (let j = 0; j < 3; j++) T({ at: at + j * 0.08, f: 2800, to: 3600, slide: 0.05, dur: 0.06, vol: 0.03, wave: 'sine' }); } },
    // 4 Frostpeak
    'The aurora flares': () => { ['C5', 'E5', 'G5', 'B5', 'D6'].forEach((f, i) => T({ at: i * 0.12, f, dur: 3.2, hold: 1.4, attack: 0.9, vol: 0.04, wave: 'sine', vib: { rate: 3, depth: 0.006 }, wet: 0.6 })); for (let i = 0; i < 10; i++) T({ at: rnd(0.3, 2.8), f: rnd(3000, 4500), dur: 0.25, vol: 0.015, wave: 'sine', wet: 0.7 }); },
    'Avalanche on the peak': () => { N({ at: 0.2, f: 5000, filter: 'highpass', dur: 0.08, vol: 0.25 }); T({ at: 0.22, f: 70, to: 40, dur: 0.4, vol: 0.25, wave: 'sine' }); rumble(0.6, 4.4, 0.45, 150); N({ at: 1.2, f: 1200, dur: 3.5, vol: 0.08, q: 0.5, attack: 1.2 }); clinks(2, 8, 2, 3600, 5200, 0.025); },
    'Snowball hits the window': () => { N({ at: 0.36, f: 700, filter: 'lowpass', dur: 0.14, vol: 0.45 }); T({ at: 0.36, f: 190, to: 90, dur: 0.18, vol: 0.18, wave: 'sine' }); N({ at: 0.55, f: 1400, to: 500, dur: 1.4, vol: 0.06, q: 1 }); },
    'Footprints': () => { for (let i = 0; i < 11; i++) { const at = 0.3 + i * 0.5, pan = -0.8 + i * 0.12; N({ at, f: 1900, dur: 0.1, vol: 0.12, q: 2, pan }); N({ at: at + 0.02, f: 420, filter: 'lowpass', dur: 0.06, vol: 0.12, pan }); } ['E5', 'G5', 'B4'].forEach((f, i) => T({ at: 4 + i * 0.5, f, dur: 0.9, vol: 0.04, wave: 'sine', vib: { rate: 5, depth: 0.012 }, wet: 0.7 })); },
    // 5 Midnight Carnival
    'The lights go out': () => { T({ at: 0.3, f: 220, to: 40, slide: 0.6, dur: 0.7, vol: 0.12, wave: 'sawtooth' }); N({ at: 0.3, f: 2000, dur: 0.04, vol: 0.2 }); for (let i = 0; i < 6; i++) T({ at: 1.2 + i * 0.35 + Math.random() * 0.1, f: 60, dur: 0.06, vol: 0.06, duty: 0.25 }); T({ at: 3.55, f: 40, to: 220, slide: 0.4, dur: 0.45, vol: 0.1, wave: 'sawtooth' }); },
    'A balloon floats away': () => { T({ f: 900, to: 1400, dur: 0.12, vol: 0.06, duty: 0.25, vib: { rate: 30, depth: 0.05 } }); T({ at: 0.4, f: 600, to: 330, slide: 0.9, dur: 1.1, vol: 0.06, wave: 'triangle', vib: { rate: 5, depth: 0.02 } }); N({ at: 0.5, f: 800, dur: 3, vol: 0.05, q: 0.6, attack: 0.8 }); },
    'Fireworks over the midway': () => { [0, 0.1, 0.2, 0.3, 0.4, 0.47, 0.55, 0.6].forEach((k, i) => { const at = k * 6.5, pan = [-0.5, 0.5, -0.7, 0.7, -0.4, 0.4, -0.6, 0.6][i]; T({ at, f: 500, to: 1800, slide: 0.7, dur: 0.75, vol: 0.035, wave: 'sine', pan }); boom(at + 0.74, 0.35); for (let j = 0; j < 12; j++) N({ at: at + 1 + Math.random() * 0.9, f: 6000, dur: 0.02, vol: 0.06, q: 3, pan }); }); },
    'Last Ride': () => {
      T({ at: 0.2, f: 220, to: 40, slide: 0.6, dur: 0.7, vol: 0.12, wave: 'sawtooth' });
      const mel = ['E5', 'G5', 'B5', 'C6', 'B5', 'G5', 'F#5', 'D#5', 'E5', 'B4', 'C5', 'B4', 'G4', 'A4', 'B4', '', 'E5', 'G5', 'B5', 'E6', 'D#6', 'B5', 'A5', 'F#5'];
      mel.forEach((f, i) => { if (!f) return; const at = 1.1 + i * 0.32, wob = 1 + Math.sin(i) * 0.012; T({ at, f: I.hz(f) * wob, dur: 0.3, vol: 0.045, duty: 0.25, vib: { rate: 7, depth: 0.025 }, wet: 0.5 }); T({ at, f: I.hz(f) * wob * 1.01, dur: 0.3, vol: 0.03, duty: 0.125, wet: 0.5 }); if (i % 3 === 0) T({ at, f: I.hz(f) / 4, dur: 0.3, vol: 0.06, wave: 'triangle' }); });
      T({ at: 9.2, f: 40, to: 220, slide: 0.4, dur: 0.45, vol: 0.1, wave: 'sawtooth' });
    },
    // 6 The Lighthouse
    'Lightning strikes': () => { N({ f: 6000, filter: 'highpass', dur: 0.12, vol: 0.4 }); N({ at: 0.05, f: 2500, dur: 0.2, vol: 0.2 }); rumble(0.15, 1.7, 0.5, 130); },
    'A wave hits the glass': () => { N({ at: 0.5, f: 900, dur: 0.6, vol: 0.4, q: 0.6 }); N({ at: 0.5, f: 200, filter: 'lowpass', dur: 0.3, vol: 0.35 }); for (let i = 0; i < 14; i++) N({ at: 0.9 + Math.random() * 1.6, f: rnd(2500, 5000), dur: 0.03, vol: 0.05, q: 4 }); },
    'A ship sounds its horn': () => { [1.4, 3.1].forEach((at) => { T({ at, f: 73, dur: 1.4, hold: 1.0, attack: 0.15, vol: 0.12, duty: 0.25, wet: 0.5 }); T({ at, f: 110, dur: 1.4, hold: 1.0, attack: 0.15, vol: 0.06, wave: 'sawtooth', wet: 0.5 }); }); },
    'The Signal': () => {
      N({ f: 3000, dur: 13.5, vol: 0.02, q: 0.4, attack: 1 });
      let u = 0; const unit = 0.105, off = 1.2;
      [...'BLACKJACK'].forEach((ch) => { [...MORSE[ch]].forEach((m) => { const d = m === '-' ? 3 : 1; T({ at: off + u * unit, f: 880, dur: d * unit, hold: d * unit - 0.02, attack: 0.004, vol: 0.06, wave: 'sine', wet: 0.3 }); u += d + 1; }); u += 2; });
    },
    // 7 The Inferno
    'Lava geyser': () => { rumble(0, 0.8, 0.35, 120); N({ at: 0.7, f: 400, to: 1600, dur: 1.4, vol: 0.4, q: 0.7 }); N({ at: 0.9, f: 6000, filter: 'highpass', dur: 1.6, vol: 0.06, attack: 0.2 }); for (let i = 0; i < 8; i++) T({ at: 0.8 + Math.random() * 1.6, f: rnd(80, 140), to: 60, dur: 0.1, vol: 0.1, wave: 'sine' }); },
    'A soul tries to escape': () => { wail(0, 480, 2.4, 0.07); wail(1.6, 560, 2.2, 0.06); clinks(3.9, 14, 0.5, 1700, 2600, 0.05); N({ at: 3.9, f: 3000, dur: 0.5, vol: 0.12, q: 3 }); T({ at: 4.6, f: 900, to: 180, slide: 1, dur: 1.1, vol: 0.06, wave: 'sawtooth', wet: 0.5 }); N({ at: 4.6, f: 2000, to: 300, dur: 1, vol: 0.15 }); for (let i = 0; i < 16; i++) N({ at: 5.6 + Math.random() * 0.6, f: 7000, dur: 0.02, vol: 0.08, q: 3 }); },
    'A rock falls from the wall': () => { N({ f: 1200, to: 400, dur: 1.1, vol: 0.12, q: 0.7 }); boom(1.17, 0.5); for (let i = 0; i < 10; i++) N({ at: 1.25 + Math.random() * 0.8, f: rnd(800, 2400), dur: 0.04, vol: 0.12, q: 2 }); },
    'Gates Open': () => {
      rumble(0, 1.6, 0.45, 110); T({ at: 0.9, f: 70, to: 52, slide: 2, dur: 2.2, vol: 0.08, wave: 'sawtooth', vib: { rate: 9, depth: 0.04 } });
      ['C4', 'E4', 'G4', 'C5', 'E5'].forEach((f, i) => T({ at: 1.6 + i * 0.1, f, dur: 5.4, hold: 3.6, attack: 1.4, vol: 0.05, wave: i % 2 ? 'sine' : 'triangle', vib: { rate: 5, depth: 0.008 }, wet: 0.6 }));
      for (let i = 0; i < 16; i++) N({ at: rnd(2.5, 6.8), f: rnd(700, 1300), dur: 0.25, vol: 0.05, q: 9, pan: rnd(-0.7, 0.7) });
      boom(7.6, 0.6); rumble(7.6, 1.2, 0.4, 100);
    },
  };

  // speech blips for the Circuit dealers (same format as the game's own dealers)
  Object.assign(A.voices, {
    circuit_train:      { name: 'Conductor Otto', wave: 'triangle', lo: 140, hi: 190, rate: 0.08, len: 0.065, vol: 0.3 },
    circuit_galleon:    { name: 'Nerissa',        wave: 'sine', lo: 520, hi: 760, rate: 0.07, len: 0.07, vol: 0.14, vib: 0.02 },
    circuit_desert:     { name: 'Amira',          duty: 0.125, lo: 420, hi: 560, rate: 0.075, len: 0.06, vol: 0.08, vib: 0.012 },
    circuit_frost:      { name: 'Ingrid',         duty: 0.125, lo: 600, hi: 660, rate: 0.06, len: 0.05, vol: 0.07 },
    circuit_carnival:   { name: 'The Ringmaster', duty: 0.25, lo: 260, hi: 440, rate: 0.055, len: 0.05, vol: 0.1 },
    circuit_lighthouse: { name: 'Old Silas',      wave: 'triangle', lo: 95, hi: 130, rate: 0.1, len: 0.09, vol: 0.32 },
    circuit_inferno:    { name: 'Mr. Scratch',    wave: 'triangle', lo: 110, hi: 150, rate: 0.09, len: 0.08, vol: 0.3, ring: 0.5 },
  });

  root.CircuitSounds = {
    event(name) { const fn = EVENTS[name]; if (!fn || !I.ensure() || A.settings.muted || A.settings.sfx <= 0) return; try { fn(); } catch (e) { console.error(e); } },
    names: () => Object.keys(EVENTS),
  };
})(window);
