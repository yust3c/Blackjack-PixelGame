/* Circuit music: one original tune per casino, written in the game's own track format (js/music.js).
   Three new drum parts: the train's chugging snare, a darbuka for the desert and sleigh bells for the ice hotel. */
(function (root) {
  'use strict';
  const M = root.GameMusic && root.GameMusic._ext; if (!M) return;
  const { note, hit } = M;

  Object.assign(M.DRUMS, {
    train(d, t, s, c, nx, k) {                          // chug-a-chug: brushed snare on every 8th, accents on the off-beats
      const v = k.drumVol;
      if (s % 2 === 0) hit(d, t, { f: 3200, type: 'bandpass', q: 0.8, vol: (s % 4 === 2 ? 0.09 : 0.045) * v, dur: 0.07, attack: 0.01 });
      if (s === 0 || s === 8) hit(d, t, { kick: 85, vol: 0.28 * v });
      if (s === 15) hit(d, t, { f: 6000, vol: 0.02 * v, dur: 0.03 });
    },
    darbuka(d, t, s, c, nx, k) {                        // maqsum: doum tek - tek doum - tek -
      const v = k.drumVol;
      if (s === 0 || s === 8) { hit(d, t, { kick: 120, vol: 0.38 * v, dur: 0.22 }); hit(d, t, { f: 300, type: 'lowpass', vol: 0.12 * v, dur: 0.12 }); }
      if (s === 2 || s === 6 || s === 12) hit(d, t, { f: 2600, type: 'bandpass', q: 5, vol: 0.13 * v, dur: 0.035 });
      if (s === 14 || s === 15) hit(d, t, { f: 3400, type: 'bandpass', q: 6, vol: 0.05 * v, dur: 0.025 });
      if (s % 4 === 1 && Math.random() < 0.5) hit(d, t, { f: 7000, vol: 0.02 * v, dur: 0.06, attack: 0.01 });   // finger cymbal shimmer
    },
    sleigh(d, t, s, c, nx, k) {                          // soft kick and sleigh bells
      const v = k.drumVol;
      if (s === 0) hit(d, t, { kick: 70, vol: 0.22 * v, dur: 0.3 });
      if (s % 2 === 0) hit(d, t, { f: 9500, type: 'highpass', vol: (s % 4 ? 0.03 : 0.05) * v, dur: 0.09, attack: 0.004 });
      if (s === 12) note(d, t, 2093, 0.4, { wave: 'sine', vol: 0.02 * v, release: 0.35 });
    },
  });

  // chords: one bar per '|'; melody: 8 tokens per bar in 4/4, 6 in 3/4 (note, '.' rest, '-' hold)
  Object.assign(M.TUNES, {
    circuit_train: { name: 'Midnight Express', bpm: 150, swing: 0.62,   // a rolling blues, harmonica over a chugging snare
      chords: 'A7 | D7 | A7 | A7 | D7 | D7 | A7 | A7 | E7 | D7 | A7 | E7',
      melody: 'E5 . G5 A5 . C6 A5 G5 | F#5 - - . A5 - F#5 D5 | E5 . G5 A5 . E5 C#5 A4 | C#5 - - - . . E5 G5 | A5 - F#5 A5 - C6 - A5 | F#5 - D5 - . . F#5 A5 | G5 - E5 - C#5 - E5 - | A5 - - - . . . . | B5 - G#5 B5 - D6 - B5 | A5 - F#5 - D5 - C5 - | A4 . C#5 E5 . A5 - G5 | G#5 - - - B4 - D5 E5' },
    circuit_galleon: { name: 'Sunken Galleon', bpm: 108, swing: 0.5, beats: 3,   // a drowned music box, swaying in 3/4
      chords: 'Dm | Dm | Bb | A | Gm | Dm | A7 | Dm',
      melody: 'A4 - D5 - F5 - | E5 - D5 - A4 - | Bb4 - D5 - F5 - | E5 - - - C#5 - | D5 - G5 - Bb5 - | A5 - F5 - D5 - | E5 - G5 - C#5 - | D5 - - - - -' },
    circuit_desert: { name: 'Desert Mirage', bpm: 96, swing: 0.5,   // a reed flute over a drone and darbuka
      chords: 'D | D | Eb | D | Gm | Gm | Eb | D',
      melody: 'D5 - Eb5 F#5 - - G5 F#5 | Eb5 - D5 - - - . . | G5 - F#5 G5 A5 - G5 F#5 | Eb5 - - - D5 - . . | Bb5 - A5 G5 A5 - Bb5 C6 | A5 - G5 - F#5 - G5 - | F#5 - Eb5 - D5 - Eb5 F#5 | D5 - - - - - . .' },
    circuit_frost: { name: 'Frostpeak', bpm: 84, swing: 0.5,   // celesta and sleigh bells in the ice hotel
      chords: 'Em9 | Cmaj7 | Am7 | B7 | Em9 | Cmaj7 | Am7 D | Gmaj7',
      melody: 'B5 . G5 . E5 . F#5 G5 | E6 - - - B5 . . . | C6 . A5 . E5 . G5 A5 | F#5 - - - D#5 . . . | B5 . G5 . E5 . B5 D6 | E6 - D6 - B5 - G5 - | A5 . C6 . F#5 . A5 . | G5 - - - - - . .' },
    circuit_carnival: { name: 'Midnight Carnival', bpm: 168, swing: 0.5, beats: 3,   // a wheezing calliope waltz
      chords: 'Cm | Cm | G7 | G7 | Fm | Cm | G7 | Cm',
      melody: 'G4 - C5 - Eb5 - | G5 - - - Eb5 - | F5 - D5 - B4 - | G4 - - - . . | Ab5 - F5 - C5 - | G5 - Eb5 - C5 - | D5 - F5 - B4 - | C5 - - - . .' },
    circuit_lighthouse: { name: 'The Lighthouse', bpm: 104, swing: 0.55,   // an old sea song on the keeper's accordion
      chords: 'Dm | C | Dm | Am | Dm | C | F C | Dm',
      melody: 'D5 - D5 E5 F5 - E5 D5 | C5 - E5 - G5 - E5 C5 | D5 - F5 - A5 - G5 F5 | E5 - - - A4 - . . | A5 - A5 G5 F5 - G5 A5 | G5 - E5 - C5 - E5 G5 | F5 - A5 - G5 - E5 C5 | D5 - - - - - . .' },
    circuit_inferno: { name: 'The Inferno', bpm: 92, swing: 0.66,   // Mr. Scratch's slinky minor swing
      chords: 'Cm | Cm | Fm | Fm | Cm | Ab7 | G7 | Cm',
      melody: 'C5 . Eb5 G5 . Bb5 - G5 | F#5 - G5 - - - . . | F5 . Ab5 C6 . Eb6 - C6 | B5 - C6 - - - . . | G5 - Eb5 - C5 - Eb5 G5 | Gb5 - Eb5 - C5 - Ab4 - | B4 - D5 - F5 - Ab5 G5 | C5 - - - - - . .' },
  });
  Object.assign(M.TRACKS, {
    circuit_train:      { tune: 'circuit_train', lead: { duty: 0.25, vol: 0.07, vib: [6, 0.012], detuneLayer: 7, attack: 0.02 }, bass: 'walk', bassO: { wave: 'triangle', vol: 0.24 }, comp: 'stabs', drums: 'train', compO: { duty: 0.25, vol: 0.022 } },
    circuit_galleon:    { tune: 'circuit_galleon', lead: { bell: true, vol: 0.1 }, gain: 1.3, bass: 'waltz', bassO: { wave: 'sine', vol: 0.28 }, comp: 'waltz', drums: null, echo: 0.45, compO: { wave: 'triangle', vol: 0.035 } },
    circuit_desert:     { tune: 'circuit_desert', lead: { wave: 'triangle', vol: 0.12, vib: [5.5, 0.016], attack: 0.06, release: 0.12, glide: true }, bass: 'drone', bassO: { wave: 'sawtooth', vol: 0.07 }, comp: 'pad', drums: 'darbuka', echo: 0.25, compO: { wave: 'triangle', vol: 0.02 } },
    circuit_frost:      { tune: 'circuit_frost', lead: { bell: true, vol: 0.11 }, gain: 1.2, bass: 'long', bassO: { wave: 'sine', vol: 0.26 }, comp: 'pad', drums: 'sleigh', echo: 0.45, compO: { wave: 'sine', vol: 0.035 } },
    circuit_carnival:   { tune: 'circuit_carnival', lead: { duty: 0.25, vol: 0.06, vib: [7, 0.02], detuneLayer: 14 }, bass: 'waltz', bassO: { duty: 0.25, vol: 0.12 }, comp: 'waltz', drums: 'waltz', compO: { duty: 0.125, vol: 0.03 } },
    circuit_lighthouse: { tune: 'circuit_lighthouse', lead: { duty: 0.25, vol: 0.06, vib: [5, 0.008], detuneLayer: 6, attack: 0.03 }, bass: 'two', bassO: { wave: 'triangle', vol: 0.24 }, comp: 'oompah', drums: 'brush', echo: 0.2, compO: { duty: 0.25, vol: 0.03 } },
    circuit_inferno:    { tune: 'circuit_inferno', lead: { wave: 'sawtooth', vol: 0.05, vib: [5, 0.01], detuneLayer: 10, attack: 0.03, release: 0.12 }, gain: 1.6, bass: 'walk', bassO: { wave: 'triangle', vol: 0.26 }, comp: 'organ', drums: 'lounge', echo: 0.2, compO: { vol: 0.012 } },
  });
})(window);
