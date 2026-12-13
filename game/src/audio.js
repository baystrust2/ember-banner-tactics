// Ember Banner Tactics — tiny synthesized sound effects. No audio files:
// every blip is a WebAudio oscillator, so the game stays fully offline.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'square', gain = 0.06, when = 0) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur);
}

export const sfx = {
  select() { tone(660, 0.07); },
  move() { tone(330, 0.05, 'triangle', 0.04); },
  hit() { tone(180, 0.12, 'sawtooth', 0.09); tone(90, 0.16, 'square', 0.07, 0.02); },
  crit() { tone(880, 0.1, 'sawtooth', 0.1); tone(1320, 0.16, 'sawtooth', 0.09, 0.06); },
  miss() { tone(520, 0.09, 'sine', 0.05); tone(380, 0.12, 'sine', 0.04, 0.05); },
  heal() { tone(523, 0.12, 'sine', 0.06); tone(784, 0.16, 'sine', 0.06, 0.08); },
  levelUp() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.13, 'triangle', 0.07, i * 0.09)); },
  victory() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.12)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.24, 'triangle', 0.08, i * 0.15)); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
};
