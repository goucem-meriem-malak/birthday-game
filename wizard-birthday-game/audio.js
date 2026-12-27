/* All sounds are synthesized with WebAudio. No audio files. */
const Snd = (() => {
  let ac = null, master = null, muted = false; const ksCache = {};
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
      if (!ac || muted) return;
      const grain = (f, d, delay, v, q) => {
        const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.15, t + d);
        bp.type = 'bandpass'; bp.frequency.value = sad ? 500 : 1000; bp.Q.value = q || 4;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(bp); bp.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
      };
      const chirp = (f0, f1, d, delay, v) => {
        const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter();
        o.type = 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
        bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 2;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(bp); bp.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
      };
      if (sad) { for (let i = 0; i < 6; i++) grain(110 - i * 4, 0.07, i * 0.055, 0.5, 3); chirp(220, 110, 0.35, 0.4, 0.14); return; }
      for (let i = 0; i < 7; i++) grain(130 + i * 3, 0.035, i * 0.045, 0.55, 5);      // "rrrrib" - rolling pulses
      chirp(260, 560, 0.12, 0.36, 0.22);                                                // "bit" - quick rising chirp
    },
    voice(f, d) {
      if (!ac || muted) return; const t = ac.currentTime, o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), bp = ac.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = f; v.frequency.value = 5.5; vg.gain.value = f * 0.012; v.connect(vg); vg.connect(o.frequency);
      bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.04); g.gain.setValueAtTime(0.25, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(bp); bp.connect(g); g.connect(master); o.start(t); v.start(t); o.stop(t + d + 0.05); v.stop(t + d + 0.05);
    },
    meow() {
      if (!ac || muted) return; const k = 0.9 + Math.random() * 0.3, t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(520 * k, t); o.frequency.linearRampToValueAtTime(900 * k, t + 0.14); o.frequency.linearRampToValueAtTime(760 * k, t + 0.3); o.frequency.exponentialRampToValueAtTime(420 * k, t + 0.6);
      bp.type = 'bandpass'; bp.Q.value = 5; bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(1900, t + 0.2); bp.frequency.linearRampToValueAtTime(1000, t + 0.6);
      lfo.frequency.value = 7; lg.gain.value = 14; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.06); g.gain.setValueAtTime(0.45, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      o.connect(bp); bp.connect(g); g.connect(master); o.start(t); lfo.start(t); o.stop(t + 0.7); lfo.stop(t + 0.7);
    },
    drip() { tone(1200, 0.12, 'sine', 0.12, -700); },
    pluck(freq) {
      if (!ac || muted) return;
      let buf = ksCache[freq];
      if (!buf) {
        const sr = ac.sampleRate, len = Math.floor(sr * 1.6), N = Math.max(2, Math.round(sr / freq)), line = new Float32Array(N), out = ac.createBuffer(1, len, sr), d = out.getChannelData(0);
        let prev = 0; for (let i = 0; i < N; i++) { const n = Math.random() * 2 - 1; prev = prev * 0.5 + n * 0.5; line[i] = prev; }
        let idx = 0; for (let i = 0; i < len; i++) { const nx = (idx + 1) % N; d[i] = line[idx]; line[idx] = 0.4985 * (line[idx] + line[nx]) + 0.0015 * d[i]; idx = nx; }
        let mx = 0; for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < len; i++) d[i] /= (mx || 1);
        buf = ksCache[freq] = out;
      }
      const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), body = ac.createBiquadFilter();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 4200; body.type = 'peaking'; body.frequency.value = 200; body.gain.value = 5;
      g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      s.connect(body); body.connect(f); f.connect(g); g.connect(master); s.start(t);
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
