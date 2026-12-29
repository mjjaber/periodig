'use strict';
/* Background music, played live by small synthesizers. One song for each part of the mine; it changes as you go deeper.
   A song is eight bars. Each pass through it brings in more parts, so it keeps developing.
   Notes: name and octave, then the length in eighths. "-" is a rest. */
const Music = (() => {
  const SONGS = [
    { // surface: warm and unhurried
      bpm: 92, chords: 'G2 B3 D4 F#4 A4|E2 B3 D4 G4 B4|C2 C4 E4 G4 B4|D2 A3 D4 F#4 A4|G2 B3 D4 G4 A4|B1 A3 D4 F#4 B4|C2 C4 E4 G4 D5|D2 C4 F#4 A4 D5',
      arp: '0.2.1.3.2.1.3.2.', bass: 'x.....x.x...x...', kick: 'x.......x.x.....', snare: '....x.......x...', hat: '..x...x...x...xx', voice: 'keys', arpVoice: 'pluck', pad: .5, cut: 1500,
      lead: ['D5 2 B4 1 D5 1 G5 3 F#5 1 E5 2 D5 1 B4 1 G4 4 E5 2 G5 1 E5 1 D5 2 C5 2 A4 3 B4 1 A4 4 D5 2 B4 1 D5 1 G5 3 A5 1 B5 2 A5 1 F#5 1 D5 4 E5 1 F#5 1 G5 2 E5 2 C5 2 D5 3 C5 1 A4 4',
        'G5 4 F#5 2 E5 2 B5 3 G5 1 E5 4 G5 2 E5 2 C5 2 E5 2 F#5 3 E5 1 D5 4 B5 4 A5 2 G5 2 F#5 3 D5 1 B4 4 C5 2 E5 2 G5 2 A5 2 F#5 4 - 4']
    }, { // upper layers: a bouncing work song
      bpm: 104, chords: 'E2 G3 B3 D4 G4|G2 G3 B3 D4 A4|A1 A3 C#4 E4 G4|E2 G3 B3 E4 F#4|C2 G3 C4 E4 B4|G2 G3 B3 D4 G4|D2 F#3 A3 D4 E4|B1 F#3 A3 D4 F#4',
      arp: '0.13.2.10.13.2.3', bass: 'x..x..x.x..x.xx.', kick: 'x...x...x...x...', snare: '....x..x....x...', hat: 'x.xxx.xxx.xxx.xx', voice: 'mallet', arpVoice: 'pluck', pad: .3, cut: 1100,
      lead: ['E5 3 G5 1 B5 2 A5 2 G5 3 D5 1 B4 4 C#5 2 E5 2 A5 2 G5 2 E5 6 - 2 G5 3 E5 1 C5 2 E5 2 D5 3 B4 1 G4 4 A4 2 D5 2 F#5 2 E5 2 D5 4 B4 4',
        'B5 1 A5 1 G5 2 E5 4 D5 1 E5 1 G5 2 B5 4 A5 3 G5 1 E5 2 C#5 2 E5 8 C5 2 E5 2 G5 2 B5 2 A5 2 G5 2 D5 4 F#5 3 E5 1 D5 2 A4 2 B4 6 - 2']
    }, { // crystal caves: slow bells
      bpm: 76, chords: 'D2 A3 D4 F#4 C#5|E2 G#3 B3 E4 B4|D2 A3 C#4 F#4 A4|B1 A3 D4 F#4 B4|G1 B3 D4 F#4 B4|A1 A3 C#4 E4 B4|F#1 A3 C#4 E4 A4|E2 G#3 B3 E4 F#4',
      arp: '0...2...1...3...', bass: 'x...............', kick: 'x...............', snare: '................', hat: '........x.......', voice: 'bell', arpVoice: 'bell', pad: 1, cut: 1300,
      lead: ['F#5 6 E5 2 G#5 6 B5 2 A5 4 F#5 4 D5 8 B5 6 A5 2 C#6 4 A5 4 E5 6 C#5 2 B4 8',
        'A5 4 C#6 4 B5 8 F#5 4 A5 4 F#5 6 D5 2 G5 4 F#5 4 E5 6 A5 2 C#5 8 E5 4 B4 4']
    }, { // magma and decay: tense and driving
      bpm: 108, chords: 'C2 G3 C4 Eb4 G4|C2 G3 C4 D4 G4|Ab1 Ab3 C4 Eb4 G4|Bb1 F3 Bb3 D4 F4|C2 G3 C4 Eb4 Bb4|Eb2 G3 Bb3 Eb4 G4|F1 Ab3 C4 F4 G4|G1 G3 B3 D4 F4',
      arp: '0.2.0.3.0.2.1.3.', bass: 'xx.xx.xxxx.xx.x.', kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', voice: 'keys', arpVoice: 'mallet', pad: .7, cut: 800,
      lead: ['C5 3 Eb5 3 G5 2 F5 3 Eb5 3 D5 2 C5 3 Eb5 3 Ab5 2 G5 3 F5 3 D5 2 Eb5 4 C5 4 G5 6 Bb5 2 Ab5 3 G5 3 F5 2 D5 4 B4 4',
        'G4 6 C5 2 D5 6 Eb5 2 C5 8 D5 4 F5 4 G5 6 F5 2 Eb5 4 Bb4 4 C5 6 Ab4 2 B4 8']
    }, { // star vault and core: wide and strange
      bpm: 84, chords: 'A1 A3 C4 E4 B4|F1 A3 C4 E4 A4|C2 G3 C4 E4 G4|G1 G3 B3 D4 A4|D2 A3 C4 F4 A4|F1 A3 C4 F4 G4|E2 G#3 B3 E4 G#4|E2 G#3 B3 D4 E4',
      arp: '0123210301232103', bass: 'x.......x.....x.', kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...x.', voice: 'bell', arpVoice: 'pluck', pad: 1, cut: 1700,
      lead: ['E5 6 A5 2 C6 4 A5 4 G5 6 E5 2 D5 8 F5 4 A5 4 C6 4 D6 2 C6 2 B5 6 G#5 2 E5 8',
        'A5 4 B5 2 C6 2 A5 8 E5 4 G5 4 B5 6 A5 2 F5 6 E5 2 F5 4 A5 4 G#5 4 B5 4 E6 6 - 2']
    }];
  const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) throw Error('bad note ' + n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  for (const s of SONGS) {
    s.ch = s.chords.split('|').map(b => b.split(' ').map(midi));
    s.ld = s.lead.map(l => { const w = l.split(' '), at = {}; let t = 0; for (let i = 0; i < w.length; i += 2) { if (w[i] !== '-') at[t * 2] = [midi(w[i]), +w[i + 1]]; t += +w[i + 1]; } if (t !== 64) throw Error('melody has ' + t + ' eighths'); return at; });
  }
  let A, out, wet, hiss, song = 0, next = 0, tick = 128, wantSong = 0, wantAt = 0, on = false;
  /* v: volume, a: attack, d: decay time */
  function note(type, f, t, v, a, d, { cut, send = .3, det = 0, pan = 0 } = {}) {
    const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
    let n = o; if (cut) { const c = A.createBiquadFilter(); c.frequency.value = cut; n = n.connect(c); } n = n.connect(g); if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(out); if (send) { const s = A.createGain(); s.gain.value = send; n.connect(s).connect(wet); } o.start(t); o.stop(t + a + d + .02); return o;
  }
  function fm(f, ratio, depth, t, v, d, o) { const c = note('sine', f, t, v, .004, d, o), m = A.createOscillator(), g = A.createGain(); m.frequency.value = f * ratio; g.gain.setValueAtTime(f * depth, t); g.gain.exponentialRampToValueAtTime(1, t + d * .6); m.connect(g).connect(c.frequency); m.start(t); m.stop(t + d + .05); }
  const VOICE = {
    pluck: (f, t, v, pan) => { note('triangle', f, t, v, .004, .42, { cut: 2600, pan, send: .35 }); note('sine', f * 3, t, v * .18, .002, .09, { pan, send: 0 }); },
    mallet: (f, t, v, pan) => { note('sine', f, t, v * 1.2, .003, .55, { pan, send: .3 }); note('sine', f * 3.93, t, v * .3, .002, .12, { pan, send: .1 }); },
    keys: (f, t, v, pan) => { fm(f, 1, 1.3, t, v, 1.1, { pan, send: .35 }); note('sine', f / 2, t, v * .25, .01, .7, { send: 0 }); },
    bell: (f, t, v, pan) => { fm(f, 3.5, .9, t, v * .8, 2.4, { pan, send: .7 }); note('sine', f, t, v * .4, .01, 1.8, { pan, send: .5 }); }
  };
  function drum(t, v, f, type, d) { const s = A.createBufferSource(), g = A.createGain(), q = A.createBiquadFilter(); s.buffer = hiss; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(out); s.start(t, Math.random() * .5, d + .05); }
  function play(t) { // one sixteenth
    const s = SONGS[song], n = tick % 128, pass = (tick >> 7) % 6, bar = n >> 4, k = n & 15, c = s.ch[bar], step = 15 / s.bpm, full = pass > 0;
    if (k === 0) for (const [i, m] of c.slice(1).entries()) { const len = step * 16; for (const det of [-7, 6]) { const o = A.createOscillator(), g = A.createGain(), q = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det + i; q.frequency.setValueAtTime(s.cut * .5, t); q.frequency.linearRampToValueAtTime(s.cut, t + len * .5); q.frequency.linearRampToValueAtTime(s.cut * .5, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.034 * s.pad, t + len * .3); g.gain.setValueAtTime(.034 * s.pad, t + len * .75); g.gain.linearRampToValueAtTime(.0001, t + len * 1.12); o.connect(q).connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + len * 1.15); } }
    const a = s.arp[k]; if (a !== '.') VOICE[s.arpVoice](hz(c[1 + +a] + 12), t, k % 4 ? .07 : .095, k % 8 < 4 ? -.35 : .35);
    if (full && s.bass[k] === 'x') { const m = c[0] + (k > 8 && k % 4 === 2 ? 12 : 0); note('triangle', hz(m), t, .12, .008, step * 3.2, { cut: 700, send: 0 }); note('sine', hz(m), t, .06, .008, step * 3.4, { send: 0 }); }
    if (full && pass !== 4) { if (s.kick[k] === 'x') { const o = note('sine', 120, t, .2, .002, .2, { send: 0 }); o.frequency.exponentialRampToValueAtTime(42, t + .1); } if (s.snare[k] === 'x') drum(t, .07, 1700, 'bandpass', .14); if (s.hat[k] === 'x') drum(t, k % 4 === 2 ? .028 : .016, 7500, 'highpass', .05); }
    const l = pass > 1 && s.ld[pass === 2 || pass === 4 ? 0 : 1][n]; if (l) { VOICE[s.voice](hz(l[0]), t, .17, .08); if (pass === 5) VOICE[s.voice](hz(l[0] - 12), t, .07, -.2); }
    tick++; return step;
  }
  function pump() {
    if (!A || A.state !== 'running') return; const now = A.currentTime, v = S.mute || S.quiet ? 0 : 1; out.gain.setTargetAtTime(v * (now < wantAt + 1.1 && song !== wantSong ? 0 : paused ? .6 : .85), now, .3);
    if (song !== wantSong && now > wantAt + 1.2) { song = wantSong; tick = 128; next = now + .1; } // the new song starts with bass and drums
    if (next < now) next = now + .06; if (!v) { next = now + .1; return; } while (next < now + .5) next += play(next);
  }
  return {
    SONGS,
    start(ac, bus, live = true) {
      A = ac; out = A.createGain(); out.gain.value = 0; out.connect(bus); wet = A.createGain(); wet.gain.value = .55; hiss = A.createBuffer(1, A.sampleRate, A.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
      const len = A.sampleRate * 2.4 | 0, ir = A.createBuffer(2, len, A.sampleRate); for (const c of [0, 1]) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * (1 - i / len) ** 2.6; } } const rev = A.createConvolver(); rev.buffer = ir; wet.connect(rev).connect(out);
      const e = A.createDelay(1), fb = A.createGain(), eg = A.createGain(); e.delayTime.value = .36; fb.gain.value = .32; eg.gain.value = .3; wet.connect(e).connect(fb).connect(e); e.connect(eg).connect(out);
      if (live && !on) { on = true; setInterval(pump, 80); } next = A.currentTime + .1;
    },
    /* For checks: renders a song without playing it. Reload the page afterwards. */
    async render(i, secs, from = 0) { const o = new OfflineAudioContext(2, 22050 * secs, 22050); this.start(o, o.destination, false); out.gain.value = .85; song = i; tick = from; let t = .05; while (t < secs - .5) t += play(t); return o.startRendering(); },
    place(layer) { const s = layer < 0 ? 0 : layer < 3 ? 1 : layer < 6 ? 2 : layer < 8 ? 3 : 4; if (s === wantSong) return; wantSong = s; wantAt = A ? A.currentTime : 0; }
  };
})();
