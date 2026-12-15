// Tiny WebAudio synth: no assets, every sound is a few oscillators.
let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || !enabled) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function setSound(on) { enabled = on; }
export function soundFound(combo = 0) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.18, 'sine', 0.2);
  tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
}
export function soundWrong() {
  tone(160, 0, 0.22, 'triangle', 0.14);
  tone(120, 0.05, 0.26, 'triangle', 0.12);
}
export function soundHint() {
  tone(880, 0, 0.14, 'sine', 0.1);
  tone(1174, 0.1, 0.18, 'sine', 0.1);
}
export function soundClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'sine', 0.16));
}
export function soundClick() { tone(440, 0, 0.07, 'sine', 0.06); }
