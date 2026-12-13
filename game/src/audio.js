// Every sound is synthesized: plinks, splashes, a reel ratchet and
// the little bell that rings when something rare comes up.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 0.05, 2400); tone(700, 0.3, 'sine', 0.03, 1400); },
  plip() { tone(520, 0.16, 'sine', 0.1, 180); noise(0.12, 0.05, 1200); },
  nibble() { tone(880, 0.07, 'sine', 0.05, 660); },
  bite() { tone(1180, 0.12, 'triangle', 0.14); tone(1560, 0.18, 'triangle', 0.12, null, 0.09); noise(0.2, 0.08, 900); },
  strike() { noise(0.18, 0.09, 1600); tone(340, 0.14, 'triangle', 0.08, 520); },
  splash(big = false) { noise(big ? 0.55 : 0.3, big ? 0.16 : 0.09, 700); },
  reel() { tone(1900, 0.03, 'square', 0.015); },
  strain() { tone(140, 0.2, 'sawtooth', 0.035, 110); },
  snap() { tone(1500, 0.1, 'square', 0.08, 300); noise(0.15, 0.07, 2600); },
  coin() { tone(1320, 0.09, 'triangle', 0.09); tone(1760, 0.16, 'triangle', 0.09, null, 0.07); },
  bell() { tone(2093, 0.9, 'sine', 0.1); tone(2637, 0.7, 'sine', 0.05, null, 0.02); tone(1568, 1.1, 'sine', 0.06, null, 0.05); },
  catchFanfare(rare = 1) {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.09, null, i * 0.09));
    if (rare >= 4) sfx.bell();
  },
  ui() { tone(660, 0.06, 'sine', 0.05); },
};
