/* All sounds are synthesized with WebAudio. No audio files. */
const Snd = (() => {
  let ac = null, master = null, muted = false;
  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function tone(f, d, type, v, slide, delay) {
    if (!ac || muted) return;
    d = d || 0.15; v = v == null ? 0.2 : v;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d, v, freq, delay, ftype) {
    if (!ac || muted) return;
    const t = ac.currentTime + (delay || 0), n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = ftype || 'lowpass'; f.frequency.value = freq || 1000;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const seq = (notes, type, step, v) => notes.forEach((f, i) => tone(f, step * 1.6, type || 'square', v || 0.16, 0, i * step));
  return {
    unlock,
    get muted() { return muted; },
    toggle() { muted = !muted; return muted; },
    click() { tone(660, 0.06, 'square', 0.12); },
    blip() { tone(420 + Math.random() * 60, 0.03, 'square', 0.04); },
    blow() { noise(1.0, 0.25, 900, 0, 'lowpass'); },
    thud() { tone(90, 0.3, 'sine', 0.5, -60); noise(0.2, 0.2, 300); },
    laugh() { for (let i = 0; i < 7; i++) tone(420 - i * 32, 0.11, 'square', 0.14, -60, i * 0.15); },
    glitch() { for (let i = 0; i < 6; i++) noise(0.06, 0.18, 2500 + i * 400, i * 0.07, 'highpass'); },
    croak(sad) {
      if (sad) { tone(140, 0.45, 'sawtooth', 0.16, -50); tone(110, 0.4, 'sawtooth', 0.12, -30, 0.4); return; }
      tone(210, 0.07, 'sawtooth', 0.15, 60); tone(240, 0.1, 'sawtooth', 0.15, -80, 0.08);
    },
    drip() { tone(1200, 0.12, 'sine', 0.12, -700); },
    pluck(freq) {
      if (!ac || muted) return;
      const t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = freq; o2.frequency.value = freq * 2.003;
      f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.5);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(master);
      o.start(t); o2.start(t); o.stop(t + 0.8); o2.stop(t + 0.8);
    },
    chomp() { noise(0.07, 0.3, 700, 0); noise(0.07, 0.3, 500, 0.09); tone(160, 0.08, 'square', 0.12, -60); },
    dice() { for (let i = 0; i < 10; i++) tone(300 + (i % 3) * 120, 0.04, 'square', 0.08, 0, i * 0.08); },
    win() { seq([523, 659, 784, 1047], 'square', 0.11); },
    fail() { tone(180, 0.35, 'sawtooth', 0.2, -100); tone(130, 0.4, 'sawtooth', 0.2, -60, 0.15); },
    heart() { tone(880, 0.12, 'triangle', 0.25); tone(1318, 0.3, 'triangle', 0.25, 0, 0.12); },
    boom() { noise(0.5, 0.3, 600); tone(70, 0.4, 'sine', 0.4, -40); },
    jingle() {
      seq([523, 659, 784, 1047, 784, 1047, 1319, 1568], 'square', 0.13, 0.16);
      seq([262, 330, 392, 523], 'triangle', 0.26, 0.2);
    }
  };
})();
