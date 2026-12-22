/* audio.js — synthesised sound. Global: AUDIO */
(function () {
  'use strict';
  let ctx, master, noise, eng, river, rain, on = true, vol = 0.7;

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = on ? vol : 0; master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    river = loop(420); rain = loop(3200);
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; f.type = 'lowpass'; g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(master); o.start();
    eng = { o, f, g };
  }

  function loop(freq) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(master); s.start();
    return g;
  }

  function tone(freq, dur, type, level, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }

  ['pointerdown', 'touchstart', 'keydown'].forEach(e => window.addEventListener(e, unlock, { passive: true }));

  const ENGINES = { bike: [70, 900, .08], cng: [55, 500, .11], auto: [180, 1400, .03], bus: [38, 320, .16] };
  const apply = () => { if (master) master.gain.value = on ? vol : 0; };

  window.AUDIO = {
    unlock,
    setVolume(v) { vol = v; apply(); },
    toggle() { on = !on; apply(); return on; },
    footstep(run) {
      if (!ctx) return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      s.buffer = noise; f.type = 'lowpass'; f.frequency.value = run ? 900 : 600;
      g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .09);
      s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + .1);
    },
    engine(type, speed = 0) {
      if (!eng) return;
      const e = ENGINES[type], t = ctx.currentTime;
      if (!e) { eng.g.gain.setTargetAtTime(0, t, .1); return; }
      const s = Math.abs(speed);
      eng.o.frequency.setTargetAtTime(e[0] * (1 + s / 14), t, .08);
      eng.f.frequency.setTargetAtTime(e[1] + s * 30, t, .08);
      eng.g.gain.setTargetAtTime(e[2], t, .1);
    },
    horn(type) {
      if (type === 'bus') { [311, 370].forEach(f => tone(f, .7, 'sawtooth', .18)); tone(415, .5, 'square', .12, .25); }
      else if (type === 'cng') { tone(520, .15, 'square', .2); tone(520, .25, 'square', .2, .2); }
      else if (type === 'auto') { tone(880, .12, 'triangle', .3); tone(660, .2, 'triangle', .3, .13); }
      else tone(600, .3, 'square', .18);
    },
    cash() { tone(1318, .12, 'sine', .3); tone(1760, .3, 'sine', .3, .1); },
    ambient(riverLevel, rainLevel) {
      if (!ctx) return;
      river.gain.setTargetAtTime(riverLevel * (.2 + .08 * Math.sin(ctx.currentTime * 1.3)), ctx.currentTime, .3);
      rain.gain.setTargetAtTime(rainLevel * .18, ctx.currentTime, .5);
    }
  };
})();
