export type MusicTrack = 'command' | 'combat' | 'boss';

export class GameAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  public musicMuted = false;
  private lastShotTime = 0;
  private lastFlameTime = 0;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private currentTrack: MusicTrack | null = null;
  private musicGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
    if (this.currentTrack && !this.musicMuted && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public setMusicTrack(track: MusicTrack | null) {
    if (this.currentTrack === track && (this.musicTimer !== null || this.musicMuted || this.muted)) return;
    this.currentTrack = track;
    this.musicStep = 0;
    if (!track || this.musicMuted || this.muted) {
      this.stopMusicLoop();
      return;
    }
    this.startMusicLoop();
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (muted) {
      this.stopMusicLoop();
    } else if (!this.muted && this.currentTrack) {
      this.startMusicLoop();
    }
  }

  public stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public dispose() {
    this.stopMusicLoop();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }

  private getMusicBus(ctx: AudioContext): GainNode {
    if (!this.musicGain || this.musicGain.context !== ctx) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = 0.22;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      this.musicGain.connect(lp);
      lp.connect(ctx.destination);
    }
    return this.musicGain;
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    if (!this.currentTrack || this.musicMuted || this.muted) return;
    const stepMs = this.currentTrack === 'boss' ? 145 : this.currentTrack === 'combat' ? 180 : 280;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.musicMuted || !this.currentTrack) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep(this.ctx, this.currentTrack, this.musicStep++);
    }, stepMs);
  }

  private playSynthNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    filterHz = 1800
  ) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private playMusicStep(ctx: AudioContext, track: MusicTrack, step: number) {
    const bus = this.getMusicBus(ctx);
    const barStep = step % 16;

    if (track === 'command') {
      // Tactical ambient Command Center theme (D minor atmospheric pulse)
      const bass = [73.42, 0, 0, 0, 73.42, 0, 0, 0, 58.27, 0, 0, 0, 65.41, 0, 0, 0];
      const arp = [293.66, 0, 349.23, 0, 440.0, 0, 349.23, 0, 233.08, 0, 349.23, 0, 261.63, 0, 392.0, 0];
      const padStep = step % 32 === 0 || step % 32 === 16;
      if (bass[barStep] > 0) this.playSynthNote(ctx, bus, bass[barStep], 0.65, 'triangle', 0.24, 420);
      if (arp[barStep] > 0) this.playSynthNote(ctx, bus, arp[barStep], 0.34, 'sine', 0.11, 1400);
      if (padStep) {
        const chord = step % 32 === 0 ? [146.83, 220.0, 261.63] : [116.54, 174.61, 220.0];
        chord.forEach((f) => this.playSynthNote(ctx, bus, f, 2.8, 'sine', 0.055, 650));
      }
      return;
    }

    if (track === 'combat') {
      // Driving tactical percussion + frontier bassline (E minor groove)
      const bass = [82.41, 0, 82.41, 0, 98.0, 0, 82.41, 0, 73.42, 0, 73.42, 0, 65.41, 0, 73.42, 0];
      const lead = [0, 0, 329.63, 0, 392.0, 0, 440.0, 392.0, 0, 0, 293.66, 0, 329.63, 0, 246.94, 0];
      if (bass[barStep] > 0) this.playSynthNote(ctx, bus, bass[barStep], 0.22, 'sawtooth', 0.16, 480);
      if (lead[barStep] > 0) this.playSynthNote(ctx, bus, lead[barStep], 0.19, 'triangle', 0.11, 1800);
      if (barStep % 4 === 0) this.playSynthNote(ctx, bus, 92, 0.12, 'sine', 0.22, 220);
      if (barStep % 2 === 1) {
        // Subtle crisp hi-hat tick
        const now = ctx.currentTime;
        const len = Math.floor(ctx.sampleRate * 0.025);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
        const ns = ctx.createBufferSource();
        ns.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 5200;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.06, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
        ns.connect(hp);
        hp.connect(ng);
        ng.connect(bus);
        ns.start(now);
      }
      return;
    }

    // Boss Theme: urgent heavy industrial synth (C# minor / Phrygian tension)
    const bossBass = [69.3, 69.3, 0, 73.42, 69.3, 0, 82.41, 0, 61.74, 61.74, 0, 69.3, 61.74, 0, 55.0, 0];
    const bossStab = [277.18, 0, 0, 293.66, 0, 0, 329.63, 0, 246.94, 0, 0, 277.18, 0, 220.0, 0, 0];
    if (bossBass[barStep] > 0) this.playSynthNote(ctx, bus, bossBass[barStep], 0.16, 'sawtooth', 0.22, 620);
    if (bossStab[barStep] > 0) this.playSynthNote(ctx, bus, bossStab[barStep], 0.2, 'square', 0.075, 1100);
    if (barStep % 4 === 0 || barStep === 14) this.playSynthNote(ctx, bus, 108, 0.13, 'sine', 0.28, 260);
  }

  public playGunshot(heavy = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastShotTime < (heavy ? 0.06 : 0.04)) return;
    this.lastShotTime = now;

    // Punchy low-end kick oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    const base = heavy ? 135 : 230 + Math.random() * 45;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + (heavy ? 0.14 : 0.07));
    gain.gain.setValueAtTime(heavy ? 0.085 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.16 : 0.08));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.17 : 0.09));

    // Crisp filtered noise muzzle crack
    const crackDur = heavy ? 0.08 : 0.045;
    const bufLen = Math.floor(ctx.sampleRate * crackDur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(heavy ? 950 : 1650 + Math.random() * 300, now);
    hp.Q.value = 0.8;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(heavy ? 0.07 : 0.032, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + crackDur);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  public playRocketLaunch() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.25);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playExplosion() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sub-bass boom
    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(115, now);
    boom.frequency.exponentialRampToValueAtTime(28, now + 0.28);
    bGain.gain.setValueAtTime(0.14, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    boom.connect(bGain);
    bGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.31);

    // Filtered noise debris crunch
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playReloadLock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [320, 560].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + i * 0.04 + 0.05);
      gain.gain.setValueAtTime(0.045, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.06);
    });
  }

  public playRailShot() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(960, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.34);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.37);
  }

  public playFlame() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastFlameTime < 0.14) return;
    this.lastFlameTime = now;
    const bufferSize = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playPlace() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.11);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playUpgrade() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392, 523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.07, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.17);
    });
  }

  public playSell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.06, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.15);
    });
  }

  public playWaveStart() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [196, 246.94, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now + i * 0.09);
      filter.frequency.exponentialRampToValueAtTime(380, now + i * 0.09 + 0.42);
      gain.gain.setValueAtTime(0.04, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.46);
    });
  }

  public playJetFlyby() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 1.65;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      const env = Math.sin(t * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(680, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.14, now + dur * 0.42);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playFireworkBurst() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp high pop + airy sparkle crackle
    const pop = ctx.createOscillator();
    const pGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(220 + Math.random() * 140, now);
    pop.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    pGain.gain.setValueAtTime(0.08, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    pop.connect(pGain);
    pGain.connect(ctx.destination);
    pop.start(now);
    pop.stop(now + 0.19);

    const dur = 0.24;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.exp(-i / (bufLen * 0.22));
      const crackle = Math.random() > 0.92 ? 1.8 : 0.7;
      data[i] = (Math.random() * 2 - 1) * env * crackle;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 + Math.random() * 800, now);
    filter.Q.value = 0.7;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.06, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  public playVictoryFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99]; // G4, B4, D5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.095;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.09, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.68);
    });
  }

  public playHighNoonDraw() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Dramatic Western whistle-twang harmonic for High Noon quick-draw
    const notes = [587.33, 440.0, 523.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t0 + 0.18);
      gain.gain.setValueAtTime(0.055, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
  }

  public playBountyChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.05, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    });
  }

  public playShotgunBlast() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    bGain.gain.setValueAtTime(0.11, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    boom.connect(bGain);
    bGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.25);

    const dur = 0.18;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(820, now);
    lp.Q.value = 0.65;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.12, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }
}
