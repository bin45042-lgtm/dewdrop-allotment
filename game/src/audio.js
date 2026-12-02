// Sounds made with Web Audio, no files: a soft hoe thud, a watering splash, a seed pop, a harvest
// chime, coins, a night lullaby, and a gentle pentatonic music-box loop that changes key by season.

let ctx = null;
let out = null;
let noise = null;
let muted = false;
let loop = null;
let step = 0;
let nextAt = 0;
let season = 0;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  ctx = new A();
  out = ctx.createGain();
  out.gain.value = 0.6;
  out.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
}

export function toggleMute() {
  muted = !muted;
  if (out) out.gain.value = muted ? 0 : 0.6;
  return muted;
}

function tone(freq, time, gain, type = 'triangle', at = 0, to = freq) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + time + 0.05);
}

function hiss(time, gain, freq, at = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const s = ctx.createBufferSource();
  s.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + time + 0.05);
}

export const sfx = {
  hoe() { tone(140, 0.12, 0.25, 'square', 0, 70); hiss(0.1, 0.2, 400); },
  water() { hiss(0.35, 0.25, 2600); hiss(0.25, 0.15, 1200, 0.05); },
  splash() { hiss(0.5, 0.3, 900); tone(500, 0.2, 0.06, 'sine', 0, 300); },
  plant() { tone(520, 0.08, 0.15, 'sine', 0, 780); },
  harvest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.18, 0.12, 'triangle', i * 0.06)); },
  coin() { tone(1320, 0.08, 0.1, 'square'); tone(1760, 0.12, 0.08, 'square', 0.06); },
  bad() { tone(220, 0.15, 0.12, 'sawtooth', 0, 180); },
  night() { [523, 440, 392, 330, 262].forEach((f, i) => tone(f, 0.5, 0.1, 'sine', i * 0.22)); },
  click() { tone(880, 0.05, 0.08, 'triangle'); },
};

const KEYS = [60, 62, 57]; // C, D, A roots for spring, summer, autumn
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

/** Starts or retunes the music-box loop for a season (0..2). */
export function setMusic(s) {
  season = s;
  if (!ctx || loop) return;
  nextAt = ctx.currentTime + 0.1;
  loop = setInterval(() => {
    while (nextAt < ctx.currentTime + 0.2) {
      const root = KEYS[season];
      const n = PENTA[(step * 3 + (step >> 2)) % PENTA.length];
      if (step % 2 === 0) playAt(midi(root + 12 + n), nextAt, 0.05, 0.9);
      if (step % 8 === 0) playAt(midi(root - 12), nextAt, 0.06, 1.6);
      step += 1;
      nextAt += 0.24;
    }
  }, 50);
}

function playAt(freq, t, gain, len) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.05);
}
