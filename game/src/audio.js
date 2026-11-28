// Gobble Dash — sound. Everything is synthesized with WebAudio: no audio
// files. SFX are short oscillator/noise envelopes; the music is a tiny
// plucked-string step sequencer (a banjo-ish loop) driven by lookahead
// scheduling. AudioContext is created lazily on the first user gesture
// (browsers block audio before that) and M or the mute button toggles it.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicOn = false;
    this._musicTimer = null;
    this._step = 0;
    this._nextTime = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  _tone({ freq, freqEnd, dur, type = 'sine', vol = 0.3, when = 0 }) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  _noise({ dur, vol = 0.3, low = 400, when = 0 }) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = low;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.master);
    src.start(t0);
  }

  // --- Game sounds -------------------------------------------------------
  gobble() { // two quick descending clucks
    this._tone({ freq: 620, freqEnd: 380, dur: 0.09, type: 'square', vol: 0.16 });
    this._tone({ freq: 520, freqEnd: 300, dur: 0.11, type: 'square', vol: 0.16, when: 0.09 });
  }
  pickup() { // corn ding: bright two-note chime
    this._tone({ freq: 880, dur: 0.12, vol: 0.22 });
    this._tone({ freq: 1320, dur: 0.18, vol: 0.18, when: 0.07 });
  }
  feather() { // golden feather: rising sparkle
    this._tone({ freq: 660, freqEnd: 990, dur: 0.14, vol: 0.2 });
    this._tone({ freq: 990, freqEnd: 1480, dur: 0.2, vol: 0.18, when: 0.1 });
  }
  hit() { // thud + squawk
    this._noise({ dur: 0.18, vol: 0.4, low: 300 });
    this._tone({ freq: 300, freqEnd: 90, dur: 0.22, type: 'sawtooth', vol: 0.25 });
  }
  caught() { // descending sting
    this._tone({ freq: 392, dur: 0.22, type: 'triangle', vol: 0.3 });
    this._tone({ freq: 311, dur: 0.22, type: 'triangle', vol: 0.3, when: 0.2 });
    this._tone({ freq: 233, dur: 0.4, type: 'triangle', vol: 0.3, when: 0.4 });
  }
  win() { // little fanfare
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this._tone({ freq: f, dur: 0.22, type: 'triangle', vol: 0.26, when: i * 0.12 }));
    this._tone({ freq: 1319, dur: 0.4, type: 'triangle', vol: 0.22, when: 0.5 });
  }
  click() { this._tone({ freq: 700, dur: 0.05, vol: 0.15 }); }

  // --- Music: plucked loop ------------------------------------------------
  // A cheerful 8-step loop in C major pentatonic; the "pluck" is a triangle
  // wave with a fast decay. Bass alternates C and G.
  startMusic() {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    this._step = 0;
    this._nextTime = this.ctx.currentTime + 0.1;
    this._musicTimer = setInterval(() => this._scheduleMusic(), 90);
  }
  stopMusic() {
    this.musicOn = false;
    if (this._musicTimer) { clearInterval(this._musicTimer); this._musicTimer = null; }
  }
  _scheduleMusic() {
    if (!this.ctx || !this.musicOn) return;
    const melody = [523, 0, 659, 784, 0, 659, 587, 0];
    const bass = [131, 0, 0, 0, 98, 0, 0, 0];
    while (this._nextTime < this.ctx.currentTime + 0.25) {
      const i = this._step % 8;
      const m = melody[i];
      const b = bass[i];
      if (m) this._pluck(m, this._nextTime, 0.1);
      if (b) this._pluck(b, this._nextTime, 0.16);
      this._nextTime += 0.21;
      this._step++;
    }
  }
  _pluck(freq, when, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.19);
    o.connect(g).connect(this.master);
    o.start(when);
    o.stop(when + 0.2);
  }
}
