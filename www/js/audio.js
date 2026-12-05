// Motor Musical 100% Sin Internet (4 Pistas Pop-Funk/Rock estilo años 80 en Web Audio API + Efectos)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicTimer = null;
    this.step = 0;
    this.isNight = false;
    this.isDancing = false;
    this.synthMusicEnabled = true; // Se pausa si el usuario reproduce YouTube o un MP3 propio
    this.musicVol = 0.85;
    this.sfxVol = 0.90;
    this._inMusic = false;
    this.trackIndex = 0;
    this.tracks = [
      { id: 'billie', name: 'Billie Jean (Sin Internet)', tag: '🕺 Pop-Funk 80s', bpm: 118 },
      { id: 'thriller', name: 'Thriller (Sin Internet)', tag: '🌙 Noche FNAF', bpm: 118 },
      { id: 'smooth', name: 'Smooth Criminal (Sin Internet)', tag: '🎩 Ritmo Rápido', bpm: 122 },
      { id: 'beatit', name: 'Beat It (Sin Internet)', tag: '🎸 Rock Pop 80s', bpm: 132 }
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.enabled && !this.musicTimer) {
      this.startMusic();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopMusic();
    } else {
      this.init();
      this.startMusic();
    }
    return this.enabled;
  }

  setDancing(val) {
    this.isDancing = !!val;
  }

  setTrack(idx) {
    this.trackIndex = ((idx % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.step = 0;
    this.synthMusicEnabled = true;
    if (this.enabled) {
      this.stopMusic();
      this.init();
      this.startMusic();
    }
    return this.tracks[this.trackIndex];
  }

  nextTrack() {
    return this.setTrack(this.trackIndex + 1);
  }

  setMusicVol(v) {
    this.musicVol = Math.max(0, Math.min(1, Number(v)));
    if (window.ytMusic && ytMusic.localAudio) ytMusic.localAudio.volume = this.musicVol;
  }

  setSfxVol(v) {
    this.sfxVol = Math.max(0, Math.min(1, Number(v)));
  }

  playTone(freq, type, duration, vol = 0.14, slideTo = null, delay = 0) {
    if (!this.enabled || !freq) return;
    const scale = this._inMusic ? this.musicVol : this.sfxVol;
    if (scale <= 0.005) return;
    vol *= scale;
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playKick(vol = 0.24) {
    if (!this.enabled || !this.ctx) return;
    const scale = this._inMusic ? this.musicVol : this.sfxVol;
    if (scale <= 0.005) return;
    vol *= scale;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playNoise(duration, vol = 0.10, filterFreq = 1400) {
    if (!this.enabled) return;
    const scale = this._inMusic ? this.musicVol : this.sfxVol;
    if (scale <= 0.005) return;
    vol *= scale;
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }

  // Efectos de sonido
  sfxHeeHee() {
    this.playTone(587.33, 'triangle', 0.13, 0.24, 880, 0);
    this.playTone(659.25, 'sine', 0.13, 0.18, 987.77, 0);
    this.playTone(783.99, 'triangle', 0.24, 0.26, 1174.66, 0.14);
    this.playTone(1046.5, 'sine', 0.24, 0.20, 1318.5, 0.14);
  }
  sfxMoonwalk() { this.playTone(330, 'sine', 0.22, 0.15, 880, 0); this.playNoise(0.18, 0.08, 2200); }
  sfxDance() { [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.playTone(n, 'triangle', 0.11, 0.12, null, i * 0.065)); }
  sfxMine() { this.playNoise(0.07, 0.12, 650); this.playTone(190, 'square', 0.06, 0.08, 95, 0); }
  sfxBreak() { this.playNoise(0.14, 0.18, 420); this.playTone(150, 'sawtooth', 0.12, 0.10, 65, 0); }
  sfxPlace() { this.playTone(260, 'triangle', 0.08, 0.14, 340, 0); }
  sfxCoin() { this.playTone(987.77, 'square', 0.08, 0.12, null, 0); this.playTone(1318.51, 'square', 0.16, 0.14, null, 0.07); }
  sfxBuy() { [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => this.playTone(f, 'triangle', 0.12, 0.16, null, idx * 0.06)); }
  sfxAttack() { this.playTone(440, 'sawtooth', 0.1, 0.12, 220, 0); }
  sfxHitEnemy() { this.playNoise(0.08, 0.14, 1100); this.playTone(310, 'square', 0.09, 0.11, 180, 0); }
  sfxAnimatronicLaugh() { [155, 145, 135, 125].forEach((f, i) => this.playTone(f, 'sawtooth', 0.14, 0.13, f * 0.85, i * 0.16)); }
  sfxJumpscareAlert() { this.playNoise(0.32, 0.24, 1500); this.playTone(620, 'sawtooth', 0.3, 0.20, 180, 0); }
  sfxHurt() { this.playNoise(0.14, 0.20, 500); this.playTone(210, 'sawtooth', 0.16, 0.18, 90, 0); }
  sfxThunder() { this.playNoise(0.9, 0.28, 160); this.playTone(75, 'sawtooth', 0.8, 0.20, 28, 0); }
  sfxExplosion() { this.playNoise(0.55, 0.30, 320); this.playTone(130, 'sawtooth', 0.45, 0.24, 32, 0); }

  startMusic() {
    if (this.musicTimer) return;
    const tr = this.tracks[this.trackIndex] || this.tracks[0];
    const stepMs = Math.round(60000 / tr.bpm / 2); // corcheas

    const patterns = {
      billie: {
        bass: [185.0, 138.59, 164.81, 185.0, 164.81, 138.59, 123.47, 138.59],
        chords: [[369.99, 440, 554.37], [329.63, 415.3, 493.88], [293.66, 369.99, 440], [329.63, 415.3, 493.88]],
        lead: [739.99, 0, 880, 739.99, 659.25, 0, 554.37, 659.25, 739.99, 0, 659.25, 554.37, 493.88, 0, 554.37, 0],
        bassWave: 'triangle', leadWave: 'triangle'
      },
      thriller: {
        bass: [138.59, 0, 164.81, 185.0, 207.65, 185.0, 164.81, 138.59],
        chords: [[277.18, 329.63, 415.3], [246.94, 293.66, 369.99], [220, 277.18, 329.63], [246.94, 311.13, 369.99]],
        lead: [554.37, 0, 659.25, 0, 622.25, 554.37, 493.88, 0, 440, 0, 493.88, 554.37, 415.3, 0, 0, 0],
        bassWave: 'sawtooth', leadWave: 'sawtooth'
      },
      smooth: {
        bass: [110, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 98.0],
        chords: [[220, 261.63, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [196, 246.94, 329.63]],
        lead: [440, 440, 523.25, 587.33, 659.25, 0, 587.33, 523.25, 440, 0, 392, 440, 523.25, 0, 440, 0],
        bassWave: 'square', leadWave: 'triangle'
      },
      beatit: {
        bass: [164.81, 196.0, 246.94, 293.66, 246.94, 220.0, 196.0, 164.81],
        chords: [[329.63, 392, 493.88], [293.66, 369.99, 440], [261.63, 329.63, 392], [293.66, 369.99, 440]],
        lead: [329.63, 392, 493.88, 659.25, 587.33, 493.88, 440, 0, 392, 440, 493.88, 0, 440, 392, 329.63, 0],
        bassWave: 'sawtooth', leadWave: 'sawtooth'
      }
    };

    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.synthMusicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this._inMusic = true;
      try {
      const p = patterns[tr.id] || patterns.billie;
      const s = this.step;
      const barStep = s % 16;

      // Batería pop/rock 80s
      if (barStep % 4 === 0) this.playKick(this.isDancing ? 0.26 : 0.18);
      if (barStep % 4 === 2) this.playNoise(0.085, this.isDancing ? 0.12 : 0.08, 2200); // Caja/Clap
      if (barStep % 2 === 1) this.playNoise(0.03, 0.038, 6800); // Hi-hat

      // Bajo principal
      const bf = p.bass[s % p.bass.length];
      if (bf) this.playTone(bf, p.bassWave, 0.19, this.isDancing ? 0.11 : 0.08);

      // Acordes de sintetizador 80s
      if (barStep === 0 || barStep === 6 || (tr.id === 'smooth' && barStep === 12)) {
        const chord = p.chords[Math.floor(s / 16) % p.chords.length];
        const cVol = this.isDancing ? 0.05 : 0.032;
        for (const f of chord) this.playTone(f, 'triangle', 0.28, cVol);
      }

      // Melodía principal (suena suave siempre, y más brillante al bailar!)
      const lf = p.lead[barStep];
      if (lf && (this.isDancing || Math.floor(s / 16) % 2 === 1)) {
        this.playTone(lf, p.leadWave, 0.17, this.isDancing ? 0.065 : 0.036);
      }

      this.step++;
      } finally { this._inMusic = false; }
    }, stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

window.sound = new SoundEngine();
