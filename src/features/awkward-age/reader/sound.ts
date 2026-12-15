/* Web Audio synthesizer for gentle reading SFX & ambient soundscapes (no external audio files). */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private amb: { stop: () => void } | null = null;
  public enabled = true;

  unlock() {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!this.ctx && AudioCtx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }

  private ok(): boolean {
    return Boolean(this.enabled && this.ctx && this.ctx.state === 'running');
  }

  private env(g: GainNode, t: number, a: number, peak: number, d: number) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  tone(f: number, d = 0.4, type: OscillatorType = 'sine', vol = 0.06, when = 0, f2?: number) {
    if (!this.ok() || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    this.env(g, t, 0.01, vol, d);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + d + 0.05);
  }

  noise(d = 0.3, vol = 0.1, lp = 1200, when = 0) {
    if (!this.ok() || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime + when;
    const n = c.createBufferSource();
    const b = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate);
    const x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    n.buffer = b;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lp;
    const g = c.createGain();
    this.env(g, t, 0.005, vol, d);
    n.connect(f).connect(g).connect(c.destination);
    n.start(t);
  }

  bell() {
    if (!this.ok() || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const g = c.createGain();
    const am = c.createGain();
    const lfo = c.createOscillator();
    const lg = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.04);
    g.gain.setValueAtTime(0.05, t + 1);
    g.gain.linearRampToValueAtTime(0, t + 1.3);
    lfo.type = 'square';
    lfo.frequency.value = 24;
    lg.gain.value = 0.5;
    am.gain.value = 0.5;
    lfo.connect(lg).connect(am.gain);
    for (const f of [1320, 1760, 2640]) {
      const o = c.createOscillator();
      o.frequency.value = f;
      o.connect(am);
      o.start(t);
      o.stop(t + 1.35);
    }
    am.connect(g).connect(c.destination);
    lfo.start(t);
    lfo.stop(t + 1.35);
  }

  splat() {
    this.noise(0.35, 0.18, 700);
    this.tone(220, 0.3, 'sine', 0.08, 0, 60);
  }

  thump() {
    this.tone(70, 0.18, 'sine', 0.22);
    this.tone(62, 0.2, 'sine', 0.16, 0.22);
  }

  chime(base = 880) {
    [0, 0.09, 0.18].forEach((w, i) => this.tone(base * [1, 1.25, 1.5][i], 0.7, 'sine', 0.035, w));
  }

  pop() {
    this.noise(0.08, 0.2, 3000);
    this.tone(900, 0.08, 'triangle', 0.05, 0, 300);
  }

  giggle() {
    [0, 0.12, 0.24, 0.36].forEach((w) => this.tone(900 + Math.random() * 300, 0.09, 'triangle', 0.02, w, 1300));
  }

  whoosh() {
    this.noise(0.6, 0.05, 2400);
  }

  page() {
    if (!this.ok() || !this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime;
    const n = c.createBufferSource();
    const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.45), c.sampleRate);
    const x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / x.length);
    n.buffer = b;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1800, t);
    f.frequency.linearRampToValueAtTime(3800, t + 0.4);
    f.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = 0.09;
    n.connect(f).connect(g).connect(c.destination);
    n.start(t);
  }

  ping() {
    this.tone(1320, 0.12, 'sine', 0.04);
    this.tone(1760, 0.16, 'sine', 0.035, 0.09);
  }

  buzz() {
    for (let i = 0; i < 3; i++) this.tone(140, 0.09, 'square', 0.025, i * 0.13);
  }

  stopAmb() {
    if (this.amb) {
      try {
        this.amb.stop();
      } catch {
        // ignore
      }
      this.amb = null;
    }
  }

  ambient(kind?: string | null) {
    this.stopAmb();
    if (!kind || !this.ok() || !this.ctx) return;
    const c = this.ctx;
    const out = c.createGain();
    out.gain.value = 0;
    out.connect(c.destination);
    out.gain.linearRampToValueAtTime(1, c.currentTime + 2);
    const nodes: AudioScheduledSourceNode[] = [];
    const timers: ReturnType<typeof setInterval>[] = [];

    const noiseLoop = (lp: number, vol: number) => {
      const n = c.createBufferSource();
      const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      const x = b.getChannelData(0);
      let l = 0;
      for (let i = 0; i < x.length; i++) {
        l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        x[i] = l * 3.5;
      }
      n.buffer = b;
      n.loop = true;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      const g = c.createGain();
      g.gain.value = vol;
      n.connect(f).connect(g).connect(out);
      n.start();
      nodes.push(n);
      return g;
    };

    const chirp = () => {
      const t = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      const f = 2400 + Math.random() * 1600;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.08);
      this.env(g, t, 0.01, 0.012, 0.12);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.2);
    };

    if (kind === 'birds') {
      timers.push(setInterval(() => { if (Math.random() < 0.6) { chirp(); setTimeout(chirp, 140); } }, 1700));
    }
    if (kind === 'crickets') {
      timers.push(setInterval(() => {
        const t = c.currentTime;
        for (let i = 0; i < 3; i++) {
          const o = c.createOscillator();
          const g = c.createGain();
          o.frequency.value = 4600;
          this.env(g, t + i * 0.07, 0.005, 0.006, 0.05);
          o.connect(g).connect(out);
          o.start(t + i * 0.07);
          o.stop(t + i * 0.07 + 0.08);
        }
      }, 900));
    }
    if (kind === 'storm') {
      const g = noiseLoop(140, 0.25);
      timers.push(setInterval(() => { g.gain.setTargetAtTime(0.25 + Math.random() * 0.35, c.currentTime, 0.8); }, 2500));
    }
    if (kind === 'fan') noiseLoop(380, 0.12);
    if (kind === 'morning') timers.push(setInterval(() => { if (Math.random() < 0.35) chirp(); }, 2200));
    if (kind === 'drone') {
      for (const [f, v] of [[432, 0.018], [216, 0.014]]) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.frequency.value = f;
        g.gain.value = v;
        o.connect(g).connect(out);
        o.start();
        nodes.push(o);
      }
    }

    this.amb = {
      stop() {
        timers.forEach(clearInterval);
        out.gain.linearRampToValueAtTime(0, c.currentTime + 0.6);
        setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch { /* ignore */ } }), 700);
      },
    };
  }
}

export const soundEngine = new SoundEngine();
