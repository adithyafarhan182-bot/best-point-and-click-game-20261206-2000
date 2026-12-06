// audio.js — tiny WebAudio harbour: waves, gulls, a cat, a struck match.
// No files, no network; everything is oscillators and filtered noise,
// started only after the player's first click, as browsers require.

let ctx = null;
let master = null;
let enabled = true;
let waveTimer = null;

export function setSoundEnabled(value) {
  enabled = value;
  if (master) master.gain.value = enabled ? 0.5 : 0;
}

export function soundEnabled() {
  return enabled;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return false;
  ctx = new AudioCtor();
  master = ctx.createGain();
  master.gain.value = enabled ? 0.5 : 0;
  master.connect(ctx.destination);
  startWaves();
  return true;
}

// Slow filtered-noise swells: the sea against the dock piles.
function startWaves() {
  const length = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish, soft
    data[i] = last * 3.2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.09;
  lfo.connect(lfoGain).connect(gain.gain);
  source.connect(filter).connect(gain).connect(master);
  source.start();
  lfo.start();
  waveTimer = setInterval(() => {
    if (enabled && Math.random() < 0.3) gullCry();
  }, 9000);
}

function tone(freqFrom, freqTo, seconds, type = "sine", volume = 0.16, delay = 0) {
  if (!ensureContext() || !enabled) return;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), at + seconds);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + seconds + 0.05);
}

function noiseBurst(seconds, filterFreq, volume = 0.2, delay = 0) {
  if (!ensureContext() || !enabled) return;
  const at = ctx.currentTime + delay;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master);
  source.start(at);
}

export const sfx = {
  step() { noiseBurst(0.07, 260 + Math.random() * 120, 0.045); },
  pick() { tone(660, 990, 0.14, "triangle", 0.14); },
  unlock() {
    tone(320, 240, 0.1, "square", 0.07);
    noiseBurst(0.08, 2400, 0.12, 0.09);
    tone(520, 780, 0.2, "triangle", 0.14, 0.16);
  },
  door() { tone(140, 90, 0.55, "sawtooth", 0.05); noiseBurst(0.4, 500, 0.06); },
  splash() { noiseBurst(0.5, 900, 0.16); tone(300, 120, 0.4, "sine", 0.08); },
  pour() { noiseBurst(0.9, 700, 0.1); tone(220, 330, 0.8, "sine", 0.05); },
  match() { noiseBurst(0.22, 3200, 0.2); tone(880, 1320, 0.5, "sine", 0.07, 0.18); },
  lamp() {
    tone(392, 392, 0.7, "triangle", 0.12);
    tone(523, 523, 0.9, "triangle", 0.12, 0.22);
    tone(659, 659, 1.3, "triangle", 0.13, 0.44);
  },
  bell() { tone(1175, 1170, 1.1, "sine", 0.16); tone(1760, 1750, 0.7, "sine", 0.06); },
  meow() { tone(620, 940, 0.16, "sawtooth", 0.045); tone(940, 540, 0.3, "sawtooth", 0.045, 0.15); },
  purr() { for (let i = 0; i < 7; i++) tone(58, 52, 0.16, "sine", 0.22, i * 0.19); },
  gull() { gullCry(); },
  deny() { tone(220, 185, 0.22, "triangle", 0.1); },
  dawn() {
    for (const [i, freq] of [523, 659, 784, 1047].entries()) {
      tone(freq, freq, 1.4, "triangle", 0.11, i * 0.28);
    }
  },
};

function gullCry() {
  tone(1350, 900, 0.28, "sawtooth", 0.028);
  tone(1250, 840, 0.34, "sawtooth", 0.024, 0.34);
}

export function stopAmbient() {
  if (waveTimer) clearInterval(waveTimer);
}
