'use strict';
/* World, physics and sound effects. Units are tiles and seconds. Row 0 is the first row of ground. */
const W = 56, H = DEPTH + 3, HW = .37, HH = .42;
const AIR = 0, DIRT = 1, ROCK = 2, LAVA = 3, GAS = 4, SLAB = 5, CHEST = 6, RELIC = 7, ICE = 8, ACID = 9, HOT = 10, ORE = 10; // ORE + atomic number
const SITES = [{ id: 'sell', x: 17, w: 4, door: 1.35, half: .55 }, { id: 'shop', x: 22, w: 4, door: 1.75, half: .65 }, { id: 'lab', x: 34, w: 4.9, door: 2.1, half: .55 }, { id: 'base', x: 43.2, w: 4.9, door: 2.1, half: .6 }];
const PAD = 27.5, ROCKET = 45.65, SLOTS = 3, keyOf = n => 'periodig-save-' + n; // slot 1 keeps the name that older versions used
let slot = 1;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

let S, tiles, dug;
const fresh = () => ({ v: 1, seed: Math.random() * 1e9 | 0, money: 0, up: { drill: 0, battery: 0, cool: 0, cargo: 0, hull: 0, engine: 0, lamp: 0 },
  items: { patch: 1, cell: 1, blast: 1, warp: 0 }, cargo: {}, store: {}, made: {}, seen: {}, known: {}, job: 0, collider: 0, best: 0, trips: 0,
  quiz: 0, quizRight: 0, tut: 0, charge: 100, hull: 100, x: PAD, y: -HH, mute: 0, quiet: 0, won: 0, started: 0,
  parts: 0, launched: 0, met: 0, relics: 0, paint: 0, tod: .5, seenAt: 0, day: 0, dl: 0, g0: 0, g1: 0, g2: 0, c0: 0, c1: 0, c2: 0, cb: 0, gday: 0, gifts: 0, chain: 0, tests: 0, met2: 0,
  gun: 0, shots: 0, kills: 0, fled: 0, demon: 0, ev: 240, tr: 0, trT: 0, extra: {} }); // extra: tiles that an earthquake placed
const stat = k => UPGRADES[k].lv[S.up[k]][2];
const full = () => cargoCount() >= stat('cargo');
const cargoCount = () => Object.values(S.cargo).reduce((a, b) => a + b, 0);

/* Balance knobs. After a change here or in data.js, run: node tools/pacing.js */
const DRAIN = { drill: 1.4, fly: 1.6, drive: 1, idle: .3 }; // charge per second
const digSeconds = gap => clamp(.42 * 1.6 ** gap, .13, 2);   // gap: rock hardness minus drill hardness

/* ---------- world ---------- */
const chunks = new Map(), CH = 6; // cached pictures of 6 by 6 tiles, see draw.js
/* Marks the 3 by 3 tiles around a change for repainting, in every cached picture they touch. */
function dirty(x, y) {
  for (let cy = Math.floor((y - 1) / CH); cy <= Math.floor((y + 1) / CH); cy++) for (let cx = Math.floor((x - 1) / CH); cx <= Math.floor((x + 1) / CH); cx++) { const c = chunks.get(cx + ',' + cy), f = c && c.fix; if (c) c.fix = f ? [Math.min(f[0], x - 1), Math.min(f[1], y - 1), Math.max(f[2], x + 1), Math.max(f[3], y + 1)] : [x - 1, y - 1, x + 1, y + 1]; }
}
const rowLayer = r => { for (let i = LAYERS.length - 1; i >= 0; i--) if (r >= LAYERS[i].start) return i; return 0; };
const at = (x, y) => y < 0 ? AIR : x < 0 || x >= W || y >= DEPTH ? SLAB : tiles[y * W + x];
function buildWorld() {
  const R = rng(S.seed); tiles = new Uint8Array(W * H).fill(DIRT); dug = new Uint8Array(W * H);
  const put = (x, y, t) => { if (x >= 0 && x < W && y >= 1 && y < DEPTH) tiles[y * W + x] = t; };
  for (const L of LAYERS) {
    const area = L.rows / 60, cell = () => [R() * W | 0, L.start + (L.i ? 0 : 1) + (R() * (L.rows - (L.i ? 0 : 1)) | 0)];
    const vein = (t, n) => { let [x, y] = cell(); while (n--) { if (y >= L.start && y < L.start + L.rows) put(x, y, t); R() < .5 ? x += R() < .5 ? 1 : -1 : y += R() < .5 ? 1 : -1; } };
    const times = (n, f) => { for (let i = 0; i < Math.round(n * area); i++) f(); };
    times(52, () => put(...cell(), AIR));
    if (L.i) times(70 + L.i * 6, () => put(...cell(), ROCK));
    if (L.i > 2) times(26 + L.i * 3, () => put(...cell(), GAS));
    if (L.i > 4) times(18 + L.i * 6, () => vein(LAVA, 2));
    // commons continue downwards, so recipes never need a trip back to the top
    if (L.i) { for (const s of 'O O H H C N Fe Al'.split(' ')) times(4, () => vein(ORE + EL[s].z, 2)); for (const s of LAYERS[L.i - 1].els) times(3, () => vein(ORE + EL[s].z, 2)); }
    for (const s of L.els) times(L.i ? 9 : { O: 26, H: 20, C: 15, Fe: 15, Cl: 12, Na: 12 }[s] || 11, () => vein(ORE + EL[s].z, 1 + (R() * 4 | 0)));
  }
  // a friendly first shaft beside the pad and one left of the base
  for (const [x, y, s] of [[14, 1, 'H'], [14, 2, 'H'], [14, 3, 'O'], [15, 3, 'Fe'], [30, 1, 'O'], [30, 2, 'H'], [30, 3, 'H'], [31, 3, 'Na'], [29, 3, 'Cl'], [31, 1, 'C']]) put(x, y, ORE + EL[s].z);
  caves(); Hazards.build(); pour(); relics(); chunks.clear();
}
/* Two caves in each layer, one with a treasure and one with a chest, and a few loose chests. Made after everything else, so older saves keep their veins. */
let relicAt = [];
function caves() {
  const R = rng(S.seed ^ 0x51ab7), set = (x, y, t) => { if (x >= 0 && x < W && y >= 1 && y < DEPTH) tiles[y * W + x] = t; }; relicAt = [];
  const cave = (cx, cy, r, t) => { [r - 2, r - 1, r, r - 1].forEach((w, j) => { for (let x = cx - w; x <= cx + w; x++) set(x, cy + j - 3, AIR); }); for (let x = cx - r; x <= cx + r; x++) { const k = at(x, cy + 1); if (k === AIR || k === LAVA || k === GAS) set(x, cy + 1, DIRT); } set(cx, cy, t); };
  for (const L of LAYERS) {
    const y = (a, b) => L.start + Math.round((a + R() * (b - a)) * L.rows), half = R() < .5, x = l => l ? 6 + (R() * 15 | 0) : 34 + (R() * 15 | 0);
    const a = L.i ? [x(half), y(.15, .45)] : [32, 11], b = [x(!half), y(.6, .88)]; cave(...a, 4, RELIC); relicAt[L.i] = a[1] * W + a[0]; cave(...b, 3 + (R() * 2 | 0), CHEST);
    for (let i = 0; i < 3; i++) set(R() * W | 0, y(.12, .95), CHEST);
  }
}
/* A treasure the player already has becomes a chest. One that an old tunnel destroyed moves to the nearest untouched soil. */
function relics() {
  LAYERS.forEach((L, i) => {
    const k = relicAt[i], own = S.relics >> i & 1; if (own) { if (tiles[k] === RELIC) tiles[k] = CHEST; return; } if (tiles[k] === RELIC) return; const kx = k % W, ky = k / W | 0; let best = null, far = 1e9;
    for (let y = L.start + 3; y < L.start + L.rows; y++) for (let x = 0; x < W; x++) if (tiles[y * W + x] === DIRT) { const d = Math.hypot(x - kx, y - ky); if (d < far) { far = d; best = y * W + x; } } if (best) tiles[best] = RELIC;
  });
}
/* Concrete under the buildings. Poured again after a save loads, because older saves had the lab elsewhere. */
function pour() { for (const s of SITES) for (let x = Math.floor(s.x) - 1; x < s.x + s.w; x++) tiles[x] = SLAB; for (let x = 26; x < 29; x++) tiles[x] = SLAB; }
const pack = a => { const b = new Uint8Array(Math.ceil(a.length / 8)); a.forEach((v, i) => { if (v) b[i >> 3] |= 1 << (i & 7); }); let s = ''; b.forEach(c => s += String.fromCharCode(c)); return btoa(s); };
const unpack = s => { const b = atob(s); for (let i = 0; i < dug.length; i++) if (b.charCodeAt(i >> 3) >> (i & 7) & 1) { dug[i] = 1; tiles[i] = AIR; } pour(); relics(); };
const saveText = () => JSON.stringify({ ...S, dug: pack(dug) });
/* Returns false when the browser does not allow saving (private mode, or storage is full). */
function save() { if (!S.started) return true; S.seenAt = Date.now(); try { localStorage.setItem(keyOf(slot), saveText()); return true; } catch (e) { return false; } }
/* Accepts only known keys and sane numbers, so a pasted code cannot inject anything. */
function load(text) {
  const d = JSON.parse(text), n = fresh(), num = (v, a, b) => { v = +v; if (!isFinite(v)) throw Error('bad save'); return clamp(v, a, b); };
  if (d.v !== 1) throw Error('bad save');
  for (const k in n) if (typeof n[k] === 'number') n[k] = num(d[k] ?? n[k], -99, 1e15);
  for (const k in n.up) n.up[k] = num(d.up[k] ?? 0, 0, UPGRADES[k].lv.length - 1) | 0;
  for (const k in n.items) n.items[k] = num(d.items[k] ?? 0, 0, 999) | 0;
  for (const g of ['cargo', 'store', 'seen']) for (const k in d[g]) if (EL[k]) n[g][k] = num(d[g][k], 0, 1e6) | 0;
  for (const g of ['made', 'known']) for (const k in d[g]) if (REC[k]) n[g][k] = num(d[g][k], 0, 1e6) | 0;
  n.job = clamp(n.job | 0, 0, JOBS.length); n.parts = clamp(n.parts | 0, 0, PARTS.length); n.relics &= 1023; n.tests = Math.max(0, n.tests | 0); n.met2 = Math.max(0, n.met2 | 0); n.gun = clamp(n.gun | 0, 0, GUNS.length); n.shots = clamp(n.shots | 0, 0, n.gun ? GUNS[n.gun - 1][2] : 0); n.tr = clamp(n.tr | 0, 0, RECIPES.length);
  for (const k in d.extra) { const t = d.extra[k] | 0; if (+k >= W && +k < W * DEPTH && (t === CHEST || t > ORE && t <= ORE + 118)) n.extra[+k | 0] = t; } n.paint = clamp(n.paint | 0, 0, n.parts); n.dl = clamp(n.dl | 0, 0, 9); n.tod = clamp(n.tod, 0, 1); n.seed |= 0; const bits = atob(String(d.dug || '')) && d.dug;
  S = n; buildWorld(); if (bits) unpack(bits); for (const k in S.extra) if (!dug[k]) tiles[k] = S.extra[k]; Events.clear();
  S.x = clamp(S.x, HW, W - HW); S.y = clamp(S.y, -12, DEPTH - HH); S.hull = clamp(S.hull, 1, stat('hull')); S.charge = clamp(S.charge, 0, stat('battery'));
  if (boxHits(S.x, S.y)) { S.x = PAD; S.y = -HH; }
  resetPod();
}
function newGame() { S = fresh(); buildWorld(); resetPod(); Events.clear(); }

/* ---------- sound ---------- */
let AC, bus, motor, motorGain, noise, noiseGain, noiseFilt;
function wakeSound() {
  if (AC) { if (AC.state !== 'running') AC.resume().catch(() => {}); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    bus = AC.createDynamicsCompressor(); bus.connect(AC.destination);
    const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noise = AC.createBufferSource(); noise.buffer = b; noise.loop = true; noiseFilt = AC.createBiquadFilter(); noiseFilt.type = 'bandpass';
    noiseGain = AC.createGain(); noiseGain.gain.value = 0; noise.connect(noiseFilt).connect(noiseGain).connect(bus); noise.start();
    motor = AC.createOscillator(); motor.type = 'sawtooth'; motor.frequency.value = 58; motorGain = AC.createGain(); motorGain.gain.value = 0; const f = AC.createBiquadFilter(); f.frequency.value = 320; motor.connect(f).connect(motorGain).connect(bus); motor.start();
    Music.start(AC, bus);
  } catch (e) { AC = null; }
}
function tone(f, t = .12, type = 'triangle', v = .12, when = 0, to = f) {
  if (!AC || S.mute) return; const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(g).connect(bus); o.start(s); o.stop(s + t);
}
const sfx = {
  ore: l => [0, 4, 7].forEach((n, i) => tone(330 * 2 ** ((n + l) / 12), .16, 'triangle', .1, i * .05)),
  find: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(392 * 2 ** (n / 12), .3, 'triangle', .1, i * .07)),
  coin: () => [988, 1319].forEach((f, i) => tone(f, .18, 'square', .04, i * .07)),
  bad: () => tone(170, .25, 'sawtooth', .07, 0, 90), hit: () => tone(110, .2, 'square', .1, 0, 40),
  boom: () => { tone(90, .6, 'sawtooth', .22, 0, 25); tone(55, .8, 'sine', .3, 0, 22); },
  growl: () => { tone(95, .7, 'sawtooth', .16, 0, 48); tone(140, .5, 'square', .05, .1, 60); }, ray: () => { tone(1800, .3, 'sawtooth', .1, 0, 240); tone(900, .35, 'square', .06, .02, 120); }, quake: () => { for (let i = 0; i < 6; i++) tone(50 + Math.random() * 25, .5, 'sawtooth', .18, i * .3, 28); },
  tap: () => tone(620, .05, 'sine', .06), make: () => [0, 3, 7, 10, 14, 19].forEach((n, i) => tone(262 * 2 ** (n / 12), .5, 'sine', .09, i * .06))
};

/* ---------- pod ---------- */
const P = { vx: 0, vy: 0, face: 1, aim: 'down', drill: null, ground: true, thrust: 0, spin: 0, tilt: 0, hurt: 0, dead: 0, heat: 0, ext: 0, inside: null, chain: 0, chainT: 0 };
const input = { x: 0, y: 0 }; const cam = { x: PAD, y: -2, snap: true }; let paused = true, time = 0, shake = 0, parts = [], floats = [], rings = [], hintAt = 0;
function resetPod() { Object.assign(P, { vx: 0, vy: 0, drill: null, dead: 0, heat: 0, chain: 0, chainT: 0, rad: 0 }); parts = []; floats = []; rings = []; cam.snap = true; Demons.clear(); }
function boxHits(x, y) { for (let j = Math.floor(y - HH + .001); j <= Math.floor(y + HH - .001); j++) for (let i = Math.floor(x - HW); i <= Math.floor(x + HW - .0001); i++) if (at(i, j) !== AIR) return true; return false; }
const atSurface = () => S.y < 0 && P.ground && !P.dead;
function hurt(n, why) { if (P.dead || n <= 0) return; S.hull -= n; P.hurt = .3; P.why = why; if (S.hull <= 0) { S.hull = 0; rescue(why); } }
function say(text, x = S.x, y = S.y - .8, col = '#fff') { floats.push({ text, x, y, col, t: 1.5 }); }
function once(text) { if (time > hintAt) { hintAt = time + 1.6; ui.toast(text); sfx.bad(); } }
function burst(x, y, col, n, sp = 3, glow) { if (parts.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = sp * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: .03 + Math.random() * .07, col: Array.isArray(col) ? col[Math.random() * col.length | 0] : col, t: .4 + Math.random() * .5, glow, a: Math.random() * 6, w: Math.random() * 16 - 8 }); } }
function puff(x, y, col, n = 1, sp = 1) { if (parts.length < 260) for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - .5) * .3, y, vx: (Math.random() - .5) * sp, vy: -Math.random() * .5 * sp, r: .12 + Math.random() * .14, col, t: .5 + Math.random() * .5, smoke: true }); }
function rescue(why) {
  P.dead = 1.8; P.drill = null; sfx.boom(); shake = .6; burst(S.x, S.y, ['#ffcf4a', '#ff7a4a', '#fff'], 50, 6, true);
  setTimeout(() => {
    const lost = cargoCount(), fee = Math.round(S.money * .1); S.cargo = {}; S.money -= fee; S.x = PAD; S.y = -HH; S.hull = stat('hull') * .5; S.charge = stat('battery'); resetPod(); P.ground = true; save();
    ui.rescued(why, lost, fee);
  }, 1500);
}
function startDrill(tx, ty, aim) {
  const t = at(tx, ty), L = rowLayer(ty); if (t === AIR) return false;
  if (t === SLAB) { once(ty >= DEPTH ? 'You reached the bottom of the core' : ty < 1 ? 'Concrete. Move away from the buildings to dig' : 'The mine ends here'); return false; }
  if (t === ROCK) { once('Boulder. Use a blast charge or go around'); return false; }
  if (t === ICE) { once('The drill slips on ice. A lab product can melt it'); return false; }
  if (t === ACID) { once('Acid would eat the drill. A lab product can cancel it'); return false; }
  if (t === HOT) { once('Too much radiation. A lab product can shield it'); return false; }
  if (t > ORE && full()) { once('Cargo is full. You can dig soil, but not ' + ELS[t - ORE - 1].name.toLowerCase()); return false; }
  const gap = L + 1 - stat('drill'); if (gap > 2) { once(LAYERS[L].name + ' is too hard. Upgrade your drill'); return false; }
  P.drill = { tx, ty, fx: S.x, fy: S.y, t: 0, dur: digSeconds(gap) * (1 - Math.min(.25, P.chain * .025)), type: t, L }; P.aim = aim; P.vx = P.vy = 0; return true;
}
function finishDrill(d) {
  const i = d.ty * W + d.tx, t = d.type; tiles[i] = AIR; dug[i] = 1; dirty(d.tx, d.ty); burst(d.tx + .5, d.ty + .5, LAYERS[d.L].col, 10, 2.5);
  if (t === LAVA) { hurt(20 + d.L * 14, 'Lava'); say('Lava!', d.tx + .5, d.ty, '#ffb15a'); burst(d.tx + .5, d.ty + .5, ['#ff7a2a', '#ffd34a'], 26, 4, true); shake = .25; sfx.hit(); }
  if (t === GAS) { hurt(16 + d.L * 13, 'Gas pocket'); say('Methane pocket!', d.tx + .5, d.ty, '#d8ff8a'); burst(d.tx + .5, d.ty + .5, ['#d8ff8a', '#ffcf4a'], 34, 5, true); shake = .4; sfx.boom(); }
  if (t > ORE) collect(ELS[t - ORE - 1], d.tx + .5, d.ty + .3); else loot(t, d.tx + .5, d.ty + .5);
}
function loot(t, x, y) { const L = rowLayer(Math.floor(y)); if (t === CHEST) Mission.chest(L, x, y); if (t === RELIC) Mission.relic(L, x, y); }
const CHAIN_TIME = 5; // seconds to find the next element
function collect(e, x, y) {
  if (cargoCount() >= stat('cargo')) { once('Cargo bay is full. Go up and sell'); say('Lost ' + e.s, x, y, '#ffb0a0'); return; }
  S.cargo[e.s] = (S.cargo[e.s] || 0) + 1; S.quiz = 1; say('+1 ' + e.name, x, y, e.col); burst(x, y, [e.col, '#fff'], 14 + Math.min(20, P.chain * 2), 3 + Math.min(3, P.chain * .3), true); rings.push({ x, y, t: 0, col: e.col });
  P.chain = P.chainT > 0 ? P.chain + 1 : 1; P.chainT = CHAIN_TIME; Mission.track('el', 1, e.s); Mission.track('dig');
  if (P.chain > 2) { const tip = Math.max(1, Math.round(e.val * Math.min(10, P.chain) * .08)); S.money += tip; S.chain = Math.max(S.chain, P.chain); Mission.track('chain', P.chain); tone(440 * 2 ** (Math.min(P.chain, 14) / 12), .2, 'triangle', .09, .1); }
  if (!S.seen[e.s]) { S.seen[e.s] = 1; sfx.find(); ui.found(e); } else { S.seen[e.s]++; sfx.ore(e.layer); }
}
function useItem(k) {
  if (paused || P.dead) return; if (!S.items[k]) return ui.toast('No ' + ITEMS[k].name.toLowerCase() + ' left. The workshop sells it');
  if (k === 'patch') { if (S.hull >= stat('hull')) return ui.toast('Hull is already full'); S.hull = Math.min(stat('hull'), S.hull + stat('hull') / 2); say('Hull repaired'); sfx.find(); }
  if (k === 'cell') { if (S.charge >= stat('battery')) return ui.toast('Battery is already full'); S.charge = Math.min(stat('battery'), S.charge + stat('battery') / 2); say('Recharged'); sfx.find(); }
  if (k === 'warp') { if (S.y < 0) return ui.toast('You are already at the surface'); burst(S.x, S.y, ['#8ff0ff', '#fff'], 40, 5, true); S.x = PAD; S.y = -HH; resetPod(); sfx.make(); }
  if (k === 'blast') {
    if (S.y < 0) return ui.toast('Go underground first'); const cx = Math.floor(S.x), cy = Math.floor(S.y); let n = 0; P.drill = null;
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) { const t = at(x, y); if (t === AIR || t === SLAB || t === ACID || t === HOT || t > ORE && full()) continue; tiles[y * W + x] = AIR; dug[y * W + x] = 1; dirty(x, y); burst(x + .5, y + .5, LAYERS[rowLayer(y)].col, 7, 4); if (t > ORE) collect(ELS[t - ORE - 1], x + .5, y + .5); else loot(t, x + .5, y + .5); n++; }
    burst(S.x, S.y, ['#ffcf4a', '#ff7a4a', '#fff'], 40, 7, true); shake = .5; sfx.boom(); Demons.blast();
  }
  S.items[k]--; save();
}
/* Touching a door opens the building. It opens again only after the pod has left the doorway. */
function doors() {
  const s = S.y < 0 && S.y > -1.1 && SITES.find(s => Math.abs(S.x - s.x - s.door) < s.half); if (!s) { P.inside = null; return; }
  if (P.inside === s.id || paused) return; P.inside = s.id; P.vx *= .2; ui.open(s.id);
}
function step(dt) {
  time += dt; shake = Math.max(0, shake - dt); P.hurt = Math.max(0, P.hurt - dt);
  for (const p of parts) { if (p.smoke) { p.r += dt * .5; p.vx *= .97; } else { p.vy += 9 * dt; p.a += p.w * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; } parts = parts.filter(p => p.t > 0);
  for (const f of floats) { f.y -= .7 * dt; f.t -= dt; } floats = floats.filter(f => f.t > 0);
  for (const r of rings) r.t += dt; rings = rings.filter(r => r.t < .5); S.tod = (S.tod + dt / 600) % 1; if (P.chain && (P.chainT -= dt) <= 0) P.chain = 0;
  if (P.dead) return void (P.dead = Math.max(.01, P.dead - dt));
  const top = stat('engine'), ix = input.x, iy = input.y; P.thrust = 0;
  if (P.drill) {
    const d = P.drill; d.t += dt; P.spin += dt * 26; const k = Math.min(1, d.t / d.dur), e = k * k * (3 - 2 * k);
    S.x = d.fx + (d.tx + .5 - d.fx) * Math.min(1, e * (P.aim === 'down' ? 2 : 1)); S.y = d.fy + (d.ty + 1 - HH - d.fy) * e;
    if (Math.random() < .5) burst(d.tx + .5, P.aim === 'down' ? S.y + .5 : S.y, LAYERS[d.L].col, 1, 2.5); if (k >= 1) { P.drill = null; finishDrill(d); }
  } else {
    if (Math.abs(ix) > .3) P.face = ix > 0 ? 1 : -1;
    P.vx += (ix * top * .85 - P.vx) * Math.min(1, dt * 7);
    if (iy < -.3) { P.thrust = 1; P.vy -= (24 + top * 1.6) * -iy * dt; }
    P.vy = clamp(P.vy + 15 * dt, -top, 15);
    const nx = clamp(S.x + P.vx * dt, HW, W - HW); if (boxHits(nx, S.y)) P.vx = 0; else S.x = nx;
    const ny = S.y + P.vy * dt; P.ground = false;
    if (boxHits(S.x, ny)) {
      if (P.vy > 0) { S.y = Math.floor(ny + HH) - HH; P.ground = true; if (P.vy > 10.5) { hurt((P.vy - 10) * 6, 'Hard landing'); shake = .2; sfx.hit(); burst(S.x, S.y + HH, '#cbb', 10, 2); } }
      P.vy = 0;
    } else S.y = Math.max(-11, ny);
    /* Small steps (fast screens) move less than the collision margin, so test just below the pod as well.
       Without this, `ground` flickers and everything that depends on it flickers too. */
    if (!P.ground && P.vy >= 0 && P.vy < 2 && boxHits(S.x, S.y + .03)) { P.ground = true; P.vy = 0; S.y = Math.floor(S.y + .03 + HH) - HH; }
    if (P.ground && !P.dead) {
      if (iy > .55 && Math.abs(iy) > Math.abs(ix)) startDrill(Math.floor(S.x), Math.floor(S.y + HH + .1), 'down');
      else if (Math.abs(ix) > .55 && S.y > 0) { const s = Math.sign(ix), tx = Math.floor(S.x + s * (HW + .12)); if (tx !== Math.floor(S.x) && at(tx, Math.floor(S.y)) !== AIR) startDrill(tx, Math.floor(S.y), s > 0 ? 'right' : 'left'); }
    }
    if (!P.drill && iy <= .3) P.aim = Math.abs(ix) > .3 ? (ix > 0 ? 'right' : 'left') : P.aim;
  }
  doors(); Hazards.step(dt); Demons.step(dt); Events.step(dt); if (P.dead) return;
  P.ext += ((P.drill ? 1 : 0) - P.ext) * Math.min(1, dt * 14);
  P.tilt += (P.vx * .025 - P.tilt) * Math.min(1, dt * 8);
  const row = Math.floor(S.y); S.best = Math.max(S.best, row);
  if (row >= 0) {
    if (row !== P.row) { P.row = row; Mission.track('depth', row * M_PER_ROW); }
    S.charge -= dt * (P.drill ? DRAIN.drill : P.thrust ? DRAIN.fly : Math.abs(P.vx) > .5 ? DRAIN.drive : DRAIN.idle); P.wasDown = true;
    const L = rowLayer(row), over = L - 1 - stat('cool'); P.heat = Math.max(0, over); if (over > 0) hurt(stat('hull') * .025 * over * dt, 'Heat');
    if (S.charge <= 0) { S.charge = 0; rescue('Empty battery'); }
  } else { P.heat = 0; if (P.ground) { S.charge = Math.min(stat('battery'), S.charge + stat('battery') * dt * .9); if (P.wasDown) { P.wasDown = false; S.trips++; ui.saved(save()); ui.home(); } } }
}
