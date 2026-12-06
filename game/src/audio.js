// audio.js: every sound the game makes is synthesized with WebAudio — no audio
// files are shipped, so the game stays a handful of static files and loads nothing.
// Rain is looped filtered noise, the fire is crackling noise, and the rest are small
// oscillator phrases. Sound starts on the player's first click (browsers block
// audio before a gesture) and M mutes it.

export function createAudio() {
  let context = null;
  let master = null;
  let rainNodes = null;
  let muted = false;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);
      startRain();
      return true;
    } catch {
      return false;
    }
  }

  // Two seconds of white noise, looped through a low-pass filter: steady rain on a roof.
  function noiseBuffer(seconds) {
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function startRain() {
    const source = context.createBufferSource();
    source.buffer = noiseBuffer(2);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = context.createGain();
    gain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
    rainNodes = { gain };
  }

  function tone(frequency, startAt, duration, type, volume) {
    if (!context) return;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime + startAt);
    gain.gain.linearRampToValueAtTime(volume, context.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + startAt + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(context.currentTime + startAt);
    oscillator.stop(context.currentTime + startAt + duration + 0.05);
  }

  // A short burst of filtered noise: a footstep, a click, a crackle pop.
  function burst(startAt, duration, frequency, volume) {
    if (!context) return;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer(0.2);
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, context.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + startAt + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(context.currentTime + startAt);
    source.stop(context.currentTime + startAt + duration + 0.05);
  }

  return {
    unlock() { ensure(); if (context && context.state === 'suspended') void context.resume(); },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() { return muted; },
    click() { if (ensure()) tone(660, 0, 0.08, 'triangle', 0.12); },
    step() { if (ensure()) burst(0, 0.06, 300, 0.05); },
    pickup() { if (ensure()) { tone(523, 0, 0.12, 'sine', 0.14); tone(784, 0.08, 0.18, 'sine', 0.14); } },
    denied() { if (ensure()) tone(180, 0, 0.16, 'square', 0.06); },
    purr() {
      if (!ensure()) return;
      for (let i = 0; i < 5; i += 1) tone(90, i * 0.14, 0.12, 'sine', 0.12);
    },
    fire() {
      if (!ensure()) return;
      for (let i = 0; i < 9; i += 1) burst(i * 0.09, 0.07, 1200 + Math.random() * 1800, 0.08);
      tone(220, 0, 0.4, 'triangle', 0.08);
    },
    unlockCabinet() {
      if (!ensure()) return;
      tone(392, 0, 0.1, 'triangle', 0.12);
      tone(523, 0.1, 0.14, 'triangle', 0.12);
      burst(0.22, 0.08, 2400, 0.1);
    },
    win() {
      if (!ensure()) return;
      [523, 659, 784, 1047].forEach((frequency, i) => tone(frequency, i * 0.13, 0.5, 'sine', 0.14));
      tone(1319, 0.55, 0.8, 'sine', 0.1);
    },
  };
}
