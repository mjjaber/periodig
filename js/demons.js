'use strict';
/* Demons, the ray gun and the rare events. Loaded after data.js and before game.js. */

/* Ray gun levels: [name, price, charges for each trip, what it needs, fact]. Prices follow what one trip earns where demons live. */
const GUNS = [
  ['Neodymium laser', 120000, 1, [['Y3Al5O12', 1], ['Nd', 4]], 'A YAG crystal with a little neodymium makes one of the most common lasers. It cuts steel.'],
  ['Erbium laser', 300000, 2, [['Y3Al5O12', 1], ['Er', 5]], 'Erbium light is absorbed by water, so surgeons use this laser on skin and teeth.'],
  ['Holmium laser', 700000, 3, [['Y3Al5O12', 1], ['Ho', 6]], 'Doctors use holmium lasers to break up kidney stones.'],
  ['Ytterbium fibre laser', 1500000, 4, [['SiO2', 3], ['Yb', 8]], 'Glass fibre with ytterbium inside. Many factories cut metal with it.'],
  ['Free-electron laser', 3200000, 6, [['SmCo5', 2], ['Es', 4]], 'Rows of strong magnets shake a beam of fast electrons until it shines. The einsteinium is only for this game.']
];
const Gun = {
  max: () => S.gun ? GUNS[S.gun - 1][2] : 0,
  can: () => { const n = GUNS[S.gun]; return !!n && S.money >= n[1] && n[3].every(([k, q]) => Mission.have(k) >= q); },
  buy() { if (!Gun.can()) return null; const n = GUNS[S.gun]; S.money -= n[1]; n[3].forEach(([k, q]) => Mission.spend(k, q)); S.gun++; S.shots = Gun.max(); return n; }
};

const Demons = (() => {
  const HOME = 6, RANGE = 9, DAY = 40; // first layer with demons, reach of the ray in tiles, seconds before a demon gives up
  let list = [], wait = 25, map = null, look = 0, beam = null, beat = 0;
  const top = () => LAYERS[HOME].start, layer = () => S.y < 0 ? -1 : rowLayer(Math.floor(S.y));
  /* Always slower than the pod: a bit faster than drilling hard rock, never more than 45% of the driving speed. */
  const speed = () => Math.min(2.1 + .2 * Math.max(0, layer() - HOME), stat('engine') * .45);
  /* Steps through open tunnels to the pod, for every cell near it. Demons cannot dig and do not leave the hot rock. */
  function paths() {
    map = new Map(); const px = Math.floor(S.x), py = Math.floor(S.y), q = [[px, py]]; map.set(py * W + px, 0);
    for (let n = 0; n < q.length && n < 1200; n++) { const [x, y] = q[n], d = map.get(y * W + x); if (d > 34) break; for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const k = (y + b) * W + x + a; if (y + b >= top() && at(x + a, y + b) === AIR && !map.has(k)) { map.set(k, d + 1); q.push([x + a, y + b]); } } }
  }
  const sees = d => { const l = Math.hypot(d.x - S.x, d.y - S.y); if (l > RANGE) return false; for (let t = .5; t < l; t += .2) { const x = Math.floor(S.x + (d.x - S.x) * t / l), y = Math.floor(S.y + (d.y - S.y) * t / l); if (at(x, y) !== AIR && !(x === Math.floor(S.x) && y === Math.floor(S.y))) return false; } return true; };
  const target = () => list.filter(d => d.dead <= 0 && sees(d)).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0];
  function spawn() {
    paths(); const c = [...map].filter(([, d]) => d > 8 && d < 22); if (c.length < 3) return false;
    const [k] = c[Math.random() * c.length | 0], x = k % W + .5, y = (k / W | 0) + .5; list.push({ x, y, t: DAY, stun: 1, dead: 0, face: 1, born: 0, lost: 0, bite: 0 });
    puff(x, y, '#ff7a2a', 10, 2); sfx.growl(); if (!S.demon) { S.demon = 1; save(); ui.demon(); } else ui.toast(list.length > 1 ? 'Another demon!' : 'A demon is after you!'); return true;
  }
  function step(dt) {
    if (beam && (beam.t -= dt) <= 0) beam = null; const L = layer();
    if (L < 0) { if (P.ground && S.shots < Gun.max()) { S.shots = Gun.max(); ui.toast('Ray gun recharged'); } list = []; wait = Math.max(wait, 12); return; }
    if (L >= HOME && list.length < Math.min(3, L - HOME + 1) && (wait -= dt) <= 0) wait = spawn() ? 40 + Math.random() * 45 : 4;
    if (!list.length) return; if ((look -= dt) <= 0) { look = .25; paths(); } let close = 99;
    for (const d of list) {
      d.born += dt; if (d.dead > 0) { d.dead += dt; continue; } d.t -= dt; d.bite -= dt; const far = Math.hypot(d.x - S.x, d.y - S.y); close = Math.min(close, far);
      if (d.stun > 0) { d.stun -= dt; continue; }
      const cx = Math.floor(d.x), cy = Math.floor(d.y), here = map.get(cy * W + cx); let tx, ty;
      if (here === undefined) { d.lost += dt; tx = cx + .5; ty = cy + .5; } else { d.lost = 0; if (here <= 1) { tx = S.x; ty = S.y; } else { let best = here; for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const m = map.get((cy + b) * W + cx + a); if (m !== undefined && m < best) { best = m; tx = cx + a + .5; ty = cy + b + .5; } } if (tx === undefined) { tx = cx + .5; ty = cy + .5; } } }
      const l = Math.hypot(tx - d.x, ty - d.y), v = speed() * dt; if (l > .001) { const k = Math.min(1, v / l); d.x += (tx - d.x) * k; d.y += (ty - d.y) * k; if (Math.abs(tx - d.x) > .1) d.face = Math.sign(tx - d.x); }
      if (Math.random() < .25) puff(d.x, d.y + .2, '#ff6a1a', 1, 1);
      if (far < .72 && d.bite <= 0) { d.bite = 2.2; d.stun = 1.7; hurt(stat('hull') * .16, 'Demon'); say('Ouch!', S.x, S.y - .7, '#ff9a6a'); burst(S.x, S.y, ['#ff5a2a', '#ffd34a'], 20, 4, true); shake = .35; sfx.hit(); P.vx = Math.sign(S.x - d.x || 1) * 6; P.vy = -3; if (P.dead) return; }
      if (d.t <= 0 || d.lost > 5) { puff(d.x, d.y, '#8a7a80', 12, 2); d.gone = true; S.fled++; say('You escaped!', S.x, S.y - 1, '#aaffc0'); Mission.track('demon'); sfx.find(); }
    }
    list = list.filter(d => !d.gone && d.dead < .7);
    if (close < 6 && (beat -= dt) <= 0) { beat = .35 + close * .12; tone(62, .16, 'sine', .3, 0, 40); }
  }
  /* The ray aims by itself. A shot with no demon in sight costs nothing. */
  function shoot() {
    if (paused || P.dead || !S.gun || S.y < 0) return false; if (!S.shots) { ui.toast('Ray gun is empty. It recharges at the surface'); sfx.bad(); return false; }
    const d = target(); if (!d) { ui.toast(list.length ? 'The demon is behind rock' : 'No demon in sight'); return false; }
    S.shots--; d.dead = .001; S.kills++; beam = { x: S.x, y: S.y - .1, X: d.x, Y: d.y, t: .28 }; if (Math.abs(d.x - S.x) > .3) P.face = Math.sign(d.x - S.x); shake = .25; sfx.ray();
    burst(d.x, d.y, ['#ff5a2a', '#ffd34a', '#fff'], 46, 6, true); puff(d.x, d.y, '#3a2a30', 10, 2); rings.push({ x: d.x, y: d.y, t: 0, col: '#ffb060' }); const m = LAYER_VALUE[rowLayer(Math.floor(d.y))] * 8; S.money += m; say('+$' + m.toLocaleString('en-US'), d.x, d.y, '#ffe27a'); Mission.track('demon'); save(); return true;
  }
  const blast = () => { for (const d of list) if (Math.hypot(d.x - S.x, d.y - S.y) < 3.2) d.stun = 5; };
  function lights(lamps) { for (const d of list) if (!d.dead) lamps.push([d.x, d.y, 1.8, '#ff4a1a', .4 + Math.sin(time * 9) * .07]); if (beam) for (let i = 0; i < 5; i++) lamps.push([beam.x + (beam.X - beam.x) * i / 4, beam.y + (beam.Y - beam.y) * i / 4, 1.1, '#8fdcff', .2]); }
  function draw() {
    for (const d of list) {
      const f = d.dead ? 3 : d.stun > 0 && d.bite <= 0 && d.born > 1.2 ? 4 : d.bite > 1.4 || Math.hypot(d.x - S.x, d.y - S.y) < 1.7 ? 3 : [0, 1, 2, 1][Math.floor(time * 11) % 4], s = T * 1.5 * Math.min(1, .3 + d.born) * (d.dead ? 1 + d.dead : 1); g.save(); g.translate(d.x * T, (d.y + Math.sin(time * 5) * .05) * T); g.scale(d.face * (s / T), s / T); g.globalAlpha = d.dead ? Math.max(0, 1 - d.dead * 1.6) : Math.min(1, d.born * 2); if (IMG.demon) g.drawImage(IMG.demon, f * 192, 0, 192, 192, -T / 2, -T / 2, T, T); g.restore();
    }
  }
  function drawBeam() { if (!beam) return; const k = beam.t / .28; g.save(); g.lineCap = 'round'; for (const [w, c, a] of [[.42, '#4ab8ff', .35], [.2, '#9fe8ff', .7], [.08, '#fff', 1]]) { g.strokeStyle = c; g.globalAlpha = a * k; g.lineWidth = T * w * (.4 + k * .6); g.beginPath(); g.moveTo(beam.x * T, beam.y * T); g.lineTo(beam.X * T, beam.Y * T); g.stroke(); } g.restore(); }
  /* Red arrows at the edge of the screen point to demons that are out of view. */
  function drawArrows(ox, oy) {
    for (const d of list) {
      if (d.dead) continue; const x = ox + d.x * T, y = oy + d.y * T, l = Math.hypot(d.x - S.x, d.y - S.y); if (x > 0 && x < VW && y > 100 && y < VH - 90) continue; const X = clamp(x, 26, VW - 26), Y = clamp(y, 165, VH - 170), a = Math.atan2(y - Y, x - X); g.save(); g.translate(X, Y); g.globalAlpha = .7 + .3 * Math.sin(time * 8); g.save(); g.rotate(a); g.fillStyle = '#ff4a2a'; g.beginPath(); g.moveTo(20, 0); g.lineTo(-7, -12); g.lineTo(-2, 0); g.lineTo(-7, 12); g.fill(); g.restore(); g.fillStyle = '#fff'; g.font = '700 13px Rubik, system-ui, sans-serif'; g.textAlign = 'center'; g.strokeStyle = '#2a0a08'; g.lineWidth = 4; const t = Math.round(l * M_PER_ROW) + ' m'; g.strokeText(t, 0, 27); g.fillText(t, 0, 27); g.restore();
    }
  }
  return { step, shoot, target, blast, spawn, speed, lights, draw, drawBeam, drawArrows, clear() { list = []; beam = null; look = 0; }, get list() { return list; }, HOME };
})();

/* ---------- rare events: every 5 to 8 minutes of play, a meteor shower, an earthquake or a visit from the trader ---------- */
const Events = (() => {
  let rocks = [], quake = 0, last = '';
  const seen = e => { if (!S.seen[e.s]) { S.seen[e.s] = 1; ui.found(e); } else S.seen[e.s]++; };
  const keep = (e, n) => { S.store[e.s] = (S.store[e.s] || 0) + n; seen(e); };
  const best = () => rowLayer(Math.max(0, S.best)), again = () => { S.ev = 300 + Math.random() * 180; };
  /* Meteorites are real sources of iron, nickel and iridium. One or two carry something from the next layer. */
  function meteors() {
    const L = best(), next = LAYERS[Math.min(9, L + 1)].els, kinds = ['Fe', 'Ni', L > 2 ? 'Ir' : 'Co', next[Math.random() * next.length | 0], next[Math.random() * next.length | 0], 'Ni', 'Fe']; rocks = [];
    kinds.forEach((s, i) => { for (let n = 0; n < 20; n++) { const x = clamp(Math.floor(S.x) + (Math.random() * 20 - 10 | 0), 2, W - 3); if (at(x, 0) === AIR || rocks.some(r => Math.abs(r.x - x - .5) < 1)) continue; rocks.push({ x: x + .5, s, n: 2 + (Math.random() * 2 | 0), t: 1.5 + i * .9 + Math.random() * .5, life: 100 }); break; } });
    ui.toast('Meteor shower! Collect the pieces'); sfx.growl();
  }
  /* An earthquake opens a cave close by, with a chest and good elements. The change is saved. */
  function shakeUp() {
    const L = rowLayer(Math.floor(S.y)), l = LAYERS[L], set = (x, y, t) => { const k = y * W + x; tiles[k] = t; if (t === AIR) { dug[k] = 1; delete S.extra[k]; } else S.extra[k] = t; dirty(x, y); }, soft = t => t === DIRT || t === ROCK || t === GAS || t > ORE;
    for (let n = 0; n < 60; n++) {
      const cx = Math.floor(S.x) + (Math.random() < .5 ? -1 : 1) * (5 + (Math.random() * 4 | 0)), cy = Math.floor(S.y) + (Math.random() * 9 - 3 | 0); if (cx < 5 || cx > W - 6 || cy < Math.max(4, l.start + 3) || cy > l.start + l.rows - 4) continue;
      const cells = []; let ok = true; for (let y = -2; y <= 1; y++) for (let x = -4; x <= 4; x++) if ((x / 4.3) ** 2 + (y / 2.4) ** 2 < 1) { const t = at(cx + x, cy + y); if (t !== AIR && !soft(t)) ok = false; cells.push([cx + x, cy + y]); }
      if (!ok || !soft(at(cx, cy + 2)) || cells.some(([x, y]) => Math.hypot(x + .5 - S.x, y + .5 - S.y) < 1.6)) continue; P.drill = null; for (const [x, y] of cells) if (at(x, y) !== AIR) { set(x, y, AIR); if (Math.random() < .5) puff(x + .5, y + .5, l.col[2], 2, 1.5); }
      let x = Math.floor(S.x), y = Math.floor(S.y); while (x !== cx || y !== cy) { if (x !== cx && (y === cy || Math.random() < .6)) x += Math.sign(cx - x); else y += Math.sign(cy - y); if (soft(at(x, y))) set(x, y, AIR); }
      const e = ORE + EL[l.els[l.els.length - 1 - (Math.random() * 4 | 0)]].z; for (let x = -3; x <= 3; x++) if (soft(at(cx + x, cy + 2))) set(cx + x, cy + 2, x ? e : CHEST); quake = 2.2; shake = 2; sfx.quake(); ui.toast('Earthquake! It opened a cave near you'); save(); return true;
    } return false;
  }
  /* The trader wants one unusual product and pays four times its price. */
  function trader() {
    const L = best(), can = RECIPES.filter(r => r.layer <= L && r.layer >= Math.min(L, 6) - 2 && !S.made[r.key]), pool = can.length ? can : RECIPES.filter(r => r.layer <= L), fresh = pool.filter(r => !S.known[r.key]), from = fresh.length && Math.random() < .7 ? fresh : pool, r = from[Math.random() * from.length | 0];
    S.tr = RECIPES.indexOf(r) + 1; S.trT = 420; ui.toast('Marlo the trader is here'); sfx.find(); save();
  }
  const offer = () => S.tr ? { r: RECIPES[S.tr - 1], pay: Mission.worth(RECIPES[S.tr - 1].val) * 4 + 500 } : null;
  function deal() { const o = offer(); if (!o || !S.made[o.r.key]) return null; S.made[o.r.key]--; S.money += o.pay; S.items.warp++; S.tr = 0; Mission.track('sell', o.pay); save(); return o; }
  const start = k => { last = k; again(); return k === 'quake' ? shakeUp() : (k === 'meteor' ? meteors() : trader(), true); };
  function step(dt) {
    S.ev -= dt; if (S.tr && (S.trT -= dt) <= 0) { S.tr = 0; if (S.y < 6) ui.toast('Marlo flew away'); } if (quake > 0) { quake -= dt; shake = Math.max(shake, quake * .5); if (Math.random() < .5) puff(S.x + (Math.random() - .5) * 8, S.y - 3 + Math.random() * 3, '#8a7058', 1, 1); }
    for (const r of rocks) {
      if (r.t > 0) { r.t -= dt; if (r.t <= 0) { burst(r.x, 0, ['#ffb060', '#fff', '#8a5a3a'], 26, 5, true); puff(r.x, -.2, '#c8b8a8', 5, 2); shake = Math.max(shake, .3); sfx.boom(); } continue; } r.life -= dt;
      if (Math.abs(S.x - r.x) < .75 && S.y > -1.4 && S.y < .3) { const e = EL[r.s]; r.life = 0; keep(e, r.n); say(`+${r.n} ${e.name}`, r.x, -1, e.col); burst(r.x, -.4, [e.col, '#fff'], 20, 4, true); sfx.ore(e.layer); }
    } rocks = rocks.filter(r => r.life > 0);
    if (S.ev > 0) return; const kinds = S.y < 0 && P.ground ? ['meteor', S.tr ? 'meteor' : 'trader'].filter(k => k !== last || S.tr) : S.y > 12 && !P.drill && last !== 'quake' ? ['quake'] : []; if (!kinds.length || S.y > 12 && Math.random() > dt * .2) return;
    if (!start(kinds[Math.random() * kinds.length | 0])) S.ev = 20;
  }
  const TX = 31; // the balloon floats between the pad and the lab
  const atTrader = () => S.tr && S.y < 0 && S.y > -3 && Math.abs(S.x - TX) < 3.6;
  function lights(lamps) { for (const r of rocks) if (r.t <= 0) lamps.push([r.x, -.35, 1.2, '#ff9a3a', .35]); }
  function draw() { // tile units, ground at y = 0
    if (S.tr && IMG.balloon) { const y = -.75 + Math.sin(time * 1.1) * .12, k = clamp((S.trT > 416 ? (420 - S.trT) / 4 : S.trT < 4 ? S.trT / 4 : 1), 0, 1); g.save(); g.translate(TX + Math.sin(time * .7) * .08, y - (1 - k) * 9); g.rotate(Math.sin(time * .8) * .02); g.drawImage(IMG.balloon, -1.2, -3.84, 2.4, 3.84); g.restore(); }
    for (const r of rocks) { const im = IMG.meteor; if (r.t > 1.1 || !im) continue; const k = Math.max(0, r.t), x = r.x - k * 9, y = -.3 - k * 13; if (k) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { g.globalAlpha = .5 - i * .05; const R = .55 - i * .045; g.drawImage(dot(i < 3 ? '#ffe2a0' : '#ff7a2a'), x - i * .3 - R, y - i * .43 - R, R * 2, R * 2); } g.restore(); } g.save(); g.translate(x, y); g.rotate(k * 9 + r.x); g.globalAlpha = Math.min(1, r.life / 3); g.drawImage(im, -.4, -.4, .8, .8); g.restore(); }
  }
  return { step, start, offer, deal, atTrader, lights, draw, get rocks() { return rocks; }, clear() { rocks = []; quake = 0; } };
})();
