// Efeitos e música gerados na hora com WebAudio, sem arquivos de áudio.
const Som = (() => {
  let ac, sfx, mus, on = true, next = 0, step = 0, tune = null;
  const f = n => 440 * 2 ** ((n - 69) / 12);
  function tone(t, n, d, type, v, out, slide) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f(n), t); if (slide) o.frequency.exponentialRampToValueAtTime(f(n + slide), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d); }
  let nb; function noise(t, d, v, out, hz) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = nb; q.type = hz > 3000 ? 'highpass' : 'lowpass'; q.frequency.value = hz; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(out); s.start(t); s.stop(t + d); }
  // graus da escala mixolídia, comum no baião; '.' é pausa
  const SC = [0, 2, 4, 5, 7, 9, 10], deg = (r, d) => r + 12 * Math.floor(d / 7) + SC[((d % 7) + 7) % 7];
  const TUNES = {
    dia: { bpm: 122, r: 60, w: 'square', m: ['4.4.6.4.3.2.4...', '3.3.4.3.2.1.2...', '4.4.6.4.7.6.4...', '3.2.1.3.2.1.0...'], b: [0, 3, 0, 4] },
    praia: { bpm: 112, r: 62, w: 'triangle', m: ['2..4..6.5..4....', '5..4..2.4.......', '2..4..7.6..5....', '4..3..1.0.......'], b: [0, 5, 3, 4] },
    gruta: { bpm: 96, r: 57, w: 'triangle', m: ['0...4...3...2...', '0...4...6.......', '7...6...4...3...', '2...1...0.......'], b: [0, 0, 6, 0] },
    festa: { bpm: 138, r: 64, w: 'sawtooth', m: ['4.4.4.6.4.3.2.3.', '4...2...0.......', '3.3.3.5.3.2.1.2.', '3...1...0.......'], b: [0, 0, 4, 0] },
    chefe: { bpm: 150, r: 52, w: 'square', m: ['0.0.6.0.7.0.6.4.', '0.0.6.0.4.3.2.1.', '0.0.6.0.7.0.8.7.', '6.4.3.4.6.7.0...'], b: [0, 0, 6, 6] }
  };
  function tick() {
    if (!ac || !tune || !on) return; const t = TUNES[tune], q = 15 / t.bpm; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      const bar = (step >> 4) % 4, s = step % 16, n = t.m[bar][s], rep = (step >> 6) % 3 === 2 ? 7 : 0;
      if (n !== '.') tone(next, deg(t.r + 12, +n + rep * (t.w === 'triangle' ? 1 : 0)), q * 2.6, t.w, t.w === 'triangle' ? .16 : .055, mus);
      const b = deg(t.r - 24, t.b[bar]); if (s % 8 === 0 || s % 8 === 3) { tone(next, b, q * 3, 'triangle', .3, mus); tone(next, 40, .12, 'sine', .3, mus, -14); } if (s % 8 === 6) { tone(next, b + 7, q * 2, 'triangle', .22, mus); noise(next, .07, .1, mus, 1800); }
      if (s % 2 === 0) noise(next, .03, s % 4 ? .05 : .028, mus, 7000); if (s % 4 === 2) for (const k of [0, 2, 4]) tone(next, deg(t.r, t.b[bar] + k), q * 1.1, 'triangle', .05, mus);
      next += q; step++;
    }
  }
  const FX = {
    jump: t => tone(t, 62, .16, 'square', .1, sfx, 12), spring: t => tone(t, 55, .3, 'square', .13, sfx, 26), fruit: t => { tone(t, 83, .07, 'square', .09, sfx); tone(t + .06, 88, .2, 'square', .09, sfx); },
    seed: t => [76, 80, 83, 88, 92].forEach((n, i) => tone(t + i * .07, n, .25, 'triangle', .25, sfx)), stomp: t => { tone(t, 60, .14, 'square', .14, sfx, -20); noise(t, .08, .2, sfx, 1200); }, kick: t => tone(t, 70, .1, 'square', .14, sfx, -8),
    poof: t => tone(t, 64, .15, 'triangle', .2, sfx, 9), bump: t => tone(t, 45, .1, 'square', .13, sfx, -6), thud: t => tone(t, 43, .07, 'square', .09, sfx, -4), brick: t => noise(t, .22, .32, sfx, 900), crack: t => noise(t, .09, .16, sfx, 2400),
    sprout: t => [60, 64, 67, 72].forEach((n, i) => tone(t + i * .05, n, .1, 'square', .08, sfx)), power: t => [64, 67, 72, 76, 79].forEach((n, i) => tone(t + i * .06, n, .16, 'square', .1, sfx)), cafe: t => [72, 76, 79, 84, 79, 84].forEach((n, i) => tone(t + i * .06, n, .14, 'sawtooth', .07, sfx)),
    hurt: t => tone(t, 66, .35, 'sawtooth', .13, sfx, -24), die: t => [67, 63, 60, 55, 48].forEach((n, i) => tone(t + i * .12, n, .2, 'square', .12, sfx)), check: t => [67, 72, 79].forEach((n, i) => tone(t + i * .09, n, .2, 'triangle', .25, sfx)),
    goal: t => [60, 64, 67, 72, 70, 72, 76].forEach((n, i) => tone(t + i * .11, n + 12, .24, 'square', .11, sfx)), slam: t => { noise(t, .25, .45, sfx, 320); tone(t, 40, .2, 'sine', .4, sfx, -14); }, throw: t => tone(t, 58, .14, 'triangle', .18, sfx, 8), spit: t => tone(t, 78, .1, 'square', .08, sfx, -16),
    roar: t => tone(t, 42, .4, 'sawtooth', .16, sfx, -7), boss: t => tone(t, 38, .7, 'sawtooth', .2, sfx, 5), bosshit: t => { tone(t, 72, .3, 'square', .15, sfx, -28); noise(t, .2, .3, sfx, 1500); }, bossdead: t => [48, 52, 55, 60, 64, 67, 72, 76].forEach((n, i) => tone(t + i * .09, n + 12, .3, 'square', .11, sfx)), life: t => [76, 79, 88, 84, 86, 91].forEach((n, i) => tone(t + i * .07, n, .14, 'square', .1, sfx))
  };
  setInterval(tick, 60);
  return {
    unlock() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sfx = ac.createGain(); mus = ac.createGain(); mus.gain.value = .55; sfx.gain.value = .8; sfx.connect(ac.destination); mus.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) { ac = null; } },
    fx(k) { if (ac && on && FX[k]) FX[k](ac.currentTime + .005); },
    play(k) { if (tune !== k) { tune = k; step = 0; } }, get on() { return on; }, set on(v) { on = v; }
  };
})();
