// Every sound is synthesised, so there are no audio files to ship.
import { state } from './state.js';

let context;

function audio() {
  if (!state.sound) return null;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume();
    return context;
  } catch {
    return null;
  }
}

/** Plays one note of `duration` seconds, optionally sliding to frequency `to`, `at` seconds from now. */
function tone(frequency, duration, { type = 'sine', vol = 0.2, to = null, at = 0 } = {}) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export const sfx = {
  mo() {
    tone(520, 0.09, { to: 330, vol: 0.5 });
    tone(1040, 0.04, { type: 'triangle', vol: 0.15 });
  },
  bell() {
    tone(660, 2.2, { vol: 0.18 });
    tone(1320, 1.6, { vol: 0.09 });
    tone(1780, 1.1, { vol: 0.06 });
    tone(2640, 0.6, { vol: 0.03 });
  },
  bow() {
    tone(392, 0.5, { type: 'triangle', vol: 0.14 });
    tone(523, 0.6, { type: 'triangle', vol: 0.12, at: 0.12 });
  },
  incense() {
    tone(220, 0.7, { to: 440, vol: 0.1 });
  },
  shake() {
    for (let i = 0; i < 9; i++) {
      tone(900 + Math.random() * 600, 0.04, { type: 'square', vol: 0.05, at: i * 0.09 });
    }
  },
  coin() {
    tone(988, 0.08, { type: 'square', vol: 0.07 });
    tone(1319, 0.25, { type: 'square', vol: 0.07, at: 0.08 });
  },
  rocket() {
    tone(120, 1.1, { type: 'sawtooth', vol: 0.1, to: 1400 });
  },
  denied() {
    tone(180, 0.2, { type: 'square', vol: 0.07, to: 120 });
  },
};
