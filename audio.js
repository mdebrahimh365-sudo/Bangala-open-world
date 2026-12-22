// All sounds are synthesised, so there are no audio files to upload
const ENGINES = {
  auto: { wave: 'triangle', base: 180, range: 420, level: 0.08 },
  cng:  { wave: 'sawtooth', base: 55,  range: 110, level: 0.12 },
  bike: { wave: 'sawtooth', base: 75,  range: 190, level: 0.10 },
  bus:  { wave: 'square',   base: 36,  range: 60,  level: 0.11 },
};
const HORNS = { auto: [880, 1175], cng: [520, 660], bike: [620], bus: [220, 277] };

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.muted = false;
    const unlock = () => {
      if (!this.ctx) this.init();
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume();
    };
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
      window.addEventListener(type, unlock, { passive: true });
    }
  }

  init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.applyVolume();

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    this.river = this.loop('lowpass', 450);
    this.rain = this.loop('highpass', 1800);

    this.engineOsc = ctx.createOscillator();
    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.frequency.value = 900;
    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineOsc.connect(this.engineFilter).connect(this.engineGain).connect(this.master);
    this.engineOsc.start();
  }

  loop(filterType, freq) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    return gain;
  }

  applyVolume() {
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
  }
  setVolume(v) { this.volume = Number(v); this.applyVolume(); }
  toggleMute() { this.muted = !this.muted; this.applyVolume(); return this.muted; }

  // level: 0..1, call every frame
  setRiver(level) { this.river?.gain.setTargetAtTime(level * 0.25, this.ctx.currentTime, 0.4); }
  setRain(level) { this.rain?.gain.setTargetAtTime(level * 0.18, this.ctx.currentTime, 0.4); }

  // type: 'auto' | 'cng' | 'bike' | 'bus' | null (engine off)
  engine(type, speed = 0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const e = ENGINES[type];
    if (!e) return void this.engineGain.gain.setTargetAtTime(0, now, 0.1);
    const s = Math.min(Math.abs(speed), 1);
    this.engineOsc.type = e.wave;
    this.engineOsc.frequency.setTargetAtTime(e.base + e.range * s, now, 0.08);
    this.engineGain.gain.setTargetAtTime(e.level * (0.5 + s * 0.5), now, 0.08);
  }

  tone(freq, duration, level = 0.15, wave = 'square', delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + duration);
  }

  horn(type = 'cng') {
    for (const f of HORNS[type] || HORNS.cng) this.tone(f, 0.45, 0.14);
  }

  coin() {
    this.tone(988, 0.12, 0.2, 'sine');
    this.tone(1319, 0.35, 0.2, 'sine', 0.09);
  }

  footstep() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.frequency.value = 500 + Math.random() * 300;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t, Math.random(), 0.1);
  }
}
