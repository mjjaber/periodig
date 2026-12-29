'use strict';
/* Drawing. The art in img/ is rendered from the Blender scenes in art/ (see art/README.md).
   Ground is painted once into cached 6 by 6 tile pictures (`chunks`), then only copied each frame. */
const cv = document.getElementById('view'), dark = document.createElement('canvas'), dg = dark.getContext('2d');
let g = cv.getContext('2d'), VW = 0, VH = 0, DPR = 1, T = 48, rockPat = [], backPat = [];
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const mix = (hex, to, k) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = f(hex), b = f(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; };
const hash = (x, y, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

/* ---------- pictures ---------- */
const NAMES = ['ores', 'drills', 'pod0', 'pod1', 'pod2', 'pod3', 'depot', 'shop', 'lab', 'pad', 'door_sell', 'door_shop', 'door_lab', 'oak', 'pine', 'birch', 'bush', 'rocks', 'grass', 'fence', 'street', 'derrick', 'ridge0', 'ridge1', 'ridge2', 'cloud0', 'cloud1', 'cloud2', 'boulder0', 'boulder1', 'boulder2', 'station', 'mission', 'decor', 'ice0', 'ice1', 'ice2', 'hot0', 'hot1', 'demon', 'balloon', 'meteor', ...PARTS.map((_, i) => 'rk' + (i + 1)), ...LAYERS.map(L => 'rock' + L.i)];
const IMG = {}; let loaded = 0;
const artReady = Promise.all(NAMES.map(n => new Promise(done => { const i = new Image(); let tries = 0; i.onload = () => { IMG[n] = i; loaded++; done(); }; i.onerror = () => { if (tries++ < 2) setTimeout(() => i.src = `img/${n}.webp?${tries}`, 700); else { loaded++; done(); } }; i.src = `img/${n}.webp`; }))).then(() => { makePatterns(); chunks.clear(); });
function makePatterns() {
  const m = new DOMMatrix().scale(T / 128); LAYERS.forEach((L, i) => {
    const im = IMG['rock' + i]; if (!im) return; const c = cnv(768, 768), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalAlpha = .8; q.fillStyle = mix(L.back, '#05080c', .45); q.fillRect(0, 0, 768, 768);
    rockPat[i] = g.createPattern(im, 'repeat'); backPat[i] = g.createPattern(c, 'repeat'); rockPat[i].setTransform(m); backPat[i].setTransform(m);
  });
}
/* T times DPR stays a whole number, so the cached pictures meet without seams. */
function resize() {
  VW = innerWidth; VH = innerHeight; DPR = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); cam.snap = true;
  T = Math.round(clamp(Math.min(VW / 7.4, VH / 10.5), 40, 72) * DPR) / DPR; chunks.clear(); if (rockPat.length) makePatterns();
}
const glowDot = (() => { const c = cnv(64, 64), q = c.getContext('2d'), k = q.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, '#fff'); k.addColorStop(.35, 'rgba(255,255,255,.45)'); k.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = k; q.fillRect(0, 0, 64, 64); return c; })(), dots = {};
function dot(col) { if (dots[col]) return dots[col]; const c = cnv(64, 64), q = c.getContext('2d'); q.drawImage(glowDot, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, 64, 64); return dots[col] = c; }
const glow = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(dot(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

/* ---------- ground ---------- */
const solid = (x, y) => y >= 0 && at(x, y) !== AIR && at(x, y) !== LAVA && at(x, y) !== ACID;
/* Broken edge: how far the rock steps back at quarter q of an open side. Neighbours share the end points. */
const step1 = (x, y, dir, q) => .015 + .1 * hash(dir ? x : x * 4 + q, dir ? y * 4 + q : y, dir + 3);
function outline(p, x, y) {
  const u = !solid(x, y - 1), d = !solid(x, y + 1), l = !solid(x - 1, y), r = !solid(x + 1, y), c = .17, P = []; if (y === 0) return void p.rect(x * T - .4, 0, T + .8, T * (d ? .94 : 1) + .4);
  const side = (open, a, b, f) => { for (let q = 0; q <= 4; q++) { const t = clamp(q / 4, a ? c : 0, b ? 1 - c : 1); P.push(f(t, open ? 0 : -.008, q)); } };
  side(u, l, r, (t, o, q) => [t, u ? step1(x, y, 0, q) : o]); side(r, u, d, (t, o, q) => [1 - (r ? step1(x + 1, y, 1, q) : o), t]);
  side(d, r, l, (t, o, q) => [1 - t, 1 - (d ? step1(x, y + 1, 0, 4 - q) : o)]); side(l, d, u, (t, o, q) => [l ? step1(x, y, 1, 4 - q) : o, 1 - t]);
  P.forEach(([a, b], i) => i ? p.lineTo((x + a) * T, (y + b) * T) : p.moveTo((x + a) * T, (y + b) * T)); p.closePath();
}
function edges(lit, shade, x, y) {
  const X = x * T, Y = y * T, run = (p, f) => { for (let q = 0; q <= 4; q++) { const [a, b] = f(q / 4, q); q ? p.lineTo(X + a * T, Y + b * T) : p.moveTo(X + a * T, Y + b * T); } }, l = !solid(x - 1, y), r = !solid(x + 1, y), u = !solid(x, y - 1), d = !solid(x, y + 1), k = (t, a, b) => clamp(t, a ? .17 : 0, b ? .83 : 1);
  if (u && y) run(lit, (t, q) => [k(t, l, r), step1(x, y, 0, q)]); if (l && x) run(lit, (t, q) => [step1(x, y, 1, q), k(t, u && y, d)]);
  if (d) run(shade, (t, q) => [k(t, l, r), 1 - step1(x, y + 1, 0, q)]); if (r) run(shade, (t, q) => [1 - step1(x + 1, y, 1, q), k(t, u && y, d)]);
}
/* One layer of rock runs into the next along a ragged line. */
function strata(q, pat, x0, x1, y0, y1) {
  for (let l = rowLayer(Math.max(0, y0 - 1)); l <= rowLayer(Math.max(0, y1 + 1)); l++) {
    const L = LAYERS[l], top = L.start; q.fillStyle = pat[l] || L.col[0]; q.beginPath(); q.moveTo(x0 * T, (y1 + 1) * T); q.lineTo(x0 * T, (l ? top : -1) * T);
    if (l) for (let i = x0 * 4; i <= x1 * 4; i++) q.lineTo(i / 4 * T, (top + (hash(i, l, 9) - .5) * .5 + Math.sin(i * .35) * .22) * T); else q.lineTo(x1 * T, -T); q.lineTo(x1 * T, (y1 + 1) * T); q.fill();
  }
}
function paint(cx, cy, old) { // old: repaint only the marked part of this picture
  const n = CH * T, X0 = cx * CH, Y0 = cy * CH, f = old ? old.fix : [X0, Y0, X0 + CH - 1, Y0 + CH - 1], c = old || cnv(Math.round(n * DPR), Math.round(n * DPR)), q = c.getContext('2d'), x0 = Math.max(X0, f[0]), y0 = Math.max(Y0, f[1]), x1 = Math.min(X0 + CH, f[2] + 1), y1 = Math.min(Y0 + CH, f[3] + 1); c.fix = null; q.save(); q.setTransform(DPR, 0, 0, DPR, -X0 * T * DPR, -Y0 * T * DPR);
  if (old) { q.beginPath(); q.rect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); q.clip(); q.clearRect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); }
  strata(q, backPat, x0 - 1, x1 + 1, y0, y1);
  const p = new Path2D(), lit = new Path2D(), shade = new Path2D(); for (let y = Math.max(0, y0 - 1); y <= y1; y++) for (let x = x0 - 1; x <= x1; x++) if (solid(x, y)) { outline(p, x, y); edges(lit, shade, x, y); }
  q.save(); q.shadowColor = 'rgba(0,0,0,.95)'; q.shadowBlur = T * .34 * DPR; q.shadowOffsetY = T * .13 * DPR; q.fillStyle = '#000'; q.fill(p); q.restore();
  q.save(); q.clip(p); strata(q, rockPat, x0 - 1, x1 + 1, y0, y1); q.lineJoin = 'round'; q.lineCap = 'round';
  for (const [w, a] of [[.62, .1], [.4, .13], [.2, .2]]) { q.strokeStyle = `rgba(8,4,10,${a})`; q.lineWidth = T * w; q.stroke(shade); } q.strokeStyle = 'rgba(8,4,10,.2)'; q.lineWidth = T * .34; q.stroke(lit);
  q.strokeStyle = 'rgba(0,0,0,.55)'; q.lineWidth = T * .05; q.stroke(shade); for (const [w, a] of [[.42, .09], [.2, .13], [.07, .34]]) { q.strokeStyle = `rgba(255,226,186,${a})`; q.lineWidth = T * w; q.stroke(lit); }
  if (y0 === 0) { const k = q.createLinearGradient(0, 0, 0, T * .7); k.addColorStop(0, 'rgba(20,30,8,.65)'); k.addColorStop(1, 'rgba(20,30,8,0)'); q.fillStyle = k; q.fillRect(x0 * T, 0, n, T * .7); }
  q.restore();
  for (let y = Math.max(0, y0); y < y1; y++) for (let x = x0; x < x1; x++) {
    const t = at(x, y), X = x * T, Y = y * T; if (x < 0 || x >= W || y >= DEPTH) { q.fillStyle = 'rgba(6,10,14,.72)'; q.fillRect(X - .4, Y - .4, T + .8, T + .8); continue; }
    if (t === ROCK) { const b = IMG['boulder' + (hash(x, y) * 3 | 0)]; q.save(); q.shadowColor = '#000'; q.shadowBlur = T * .2 * DPR; if (b) q.drawImage(b, X - T * .06, Y - T * .06, T * 1.12, T * 1.12); q.restore(); }
    else if (t === ICE) { const b = IMG['ice' + (hash(x, y) * 3 | 0)]; if (b) q.drawImage(b, X - T * .02, Y - T * .02, T * 1.04, T * 1.04); }
    else if (t === HOT) { const b = IMG['hot' + (hash(x, y) * 2 | 0)]; q.save(); q.shadowColor = '#4a78ff'; q.shadowBlur = T * .35 * DPR; if (b) q.drawImage(b, X - T * .08, Y - T * .08, T * 1.16, T * 1.16); q.restore(); }
    else if (t === GAS) { q.save(); q.shadowColor = '#b8ff4a'; q.shadowBlur = T * .25 * DPR; q.strokeStyle = '#e2ffa0'; q.lineWidth = T * .05; q.lineJoin = 'round'; q.beginPath(); const h = i => hash(x, y, i) * .2 - .1; for (const [i, l] of [[[.25, .2], [.46, .42], [.4, .62], [.66, .84]], [[.46, .42], [.76, .3]], [[.4, .62], [.18, .7]]].entries()) l.forEach(([a, b], j) => q[j ? 'lineTo' : 'moveTo'](X + (a + h(i * 0 + a * 50 | 0)) * T, Y + (b + h(b * 50 | 0)) * T)); q.stroke(); q.stroke(); q.restore(); }
    else if (t === CHEST || t === RELIC) { q.save(); q.shadowColor = t === RELIC ? '#6ff' : '#ffc84a'; q.shadowBlur = T * .3 * DPR; const [c, r] = t === RELIC ? [rowLayer(y), 0] : [5, 1]; q.fillStyle = 'rgba(8,5,10,.6)'; q.beginPath(); q.arc(X + T / 2, Y + T / 2, T * .43, 0, 7); q.fill(); if (IMG.mission) q.drawImage(IMG.mission, c * 176, r * 176, 176, 176, X + T * .06, Y + T * .06, T * .88, T * .88); q.restore(); }
    else if (t === AIR && IMG.decor && !dug[y * W + x]) { const l = rowLayer(y), under = at(x, y + 1), low = solid(x, y + 1) && under !== CHEST && under !== RELIC, top = y > 0 && solid(x, y - 1); if (low && hash(x, y, 11) < .78) q.drawImage(IMG.decor, l * 160, 0, 160, 160, X, Y + T * .1, T, T * .94); if (top && hash(x, y, 12) < (low ? .35 : .72)) q.drawImage(IMG.decor, l * 160, 160, 160, 160, X, Y - T * .04, T, T * .94); }
    else if (t === SLAB) { const k = q.createLinearGradient(0, Y, 0, Y + T); k.addColorStop(0, '#b9b4a8'); k.addColorStop(.13, '#a09a8f'); k.addColorStop(.14, '#77736c'); k.addColorStop(1, '#4b4846'); q.fillStyle = k; q.fillRect(X - .3, Y, T + .6, T); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(X - .3, Y, T + .6, 1.5); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(X, Y, 1.5, T); for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.09)'; q.beginPath(); q.arc(X + hash(x, i, 1) * T, Y + (.16 + hash(x, i, 2) * .8) * T, T * (.012 + hash(x, i, 3) * .03), 0, 7); q.fill(); } }
    else if (t > ORE) {
      const e = ELS[t - ORE - 1], k = q.createRadialGradient(X + T / 2, Y + T * .53, T * .1, X + T / 2, Y + T * .53, T * .56); k.addColorStop(0, 'rgba(10,5,8,.85)'); k.addColorStop(.6, 'rgba(10,5,8,.62)'); k.addColorStop(1, 'rgba(10,5,8,0)'); q.fillStyle = k; q.fillRect(X - T * .06, Y - T * .03, T * 1.12, T * 1.12);
      drawOre(q, e, X, Y, T);
    }
  }
  q.restore(); return c;
}
function drawOre(q, e, X, Y, s) {
  if (IMG.ores) q.drawImage(IMG.ores, (e.z - 1) % 12 * 128, ((e.z - 1) / 12 | 0) * 128, 128, 128, X - s * .03, Y - s * .06, s * 1.06, s * 1.06);
  q.font = `900 ${s * .3}px Rubik, system-ui, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = s * .1; q.strokeStyle = 'rgba(10,14,20,.92)'; q.strokeText(e.s, X + s * .5, Y + s * .74); q.fillStyle = '#fff'; q.fillText(e.s, X + s * .5, Y + s * .74);
}
function drawGround(ox, oy) {
  const n = CH * T, a = Math.floor(-ox / n), b = Math.floor((VW - ox) / n), c = Math.max(0, Math.floor(-oy / n)), d = Math.floor((VH - oy) / n); let spare = 1;
  for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) { const k = x + ',' + y; let p = chunks.get(k); if (!p) spare = 0; p = !p ? paint(x, y) : p.fix ? paint(x, y, p) : p; chunks.delete(k); chunks.set(k, p); g.drawImage(p, x * n, y * n, n, n); }
  // paint one picture ahead of the pod while there is time, and forget the oldest
  if (spare) { const ny = P.vy < -1 ? c - 1 : d + 1; if (ny >= 0 && ny * CH < H) for (let x = a; x <= b; x++) if (!chunks.has(x + ',' + ny)) { chunks.set(x + ',' + ny, paint(x, ny)); break; } }
  const most = (b - a + 1) * (d - c + 3) + 2; for (const k of chunks.keys()) { if (chunks.size <= most) break; chunks.delete(k); }
}

/* ---------- time of day ----------
   One day takes ten minutes. Each line: time, five sky colours from top to horizon, how dark the night is. */
const DAY = [[0, '#39508a', '#7f86b8', '#e0a8a8', '#ffc9a0', '#ffb384', .35], [.12, '#2b7fc0', '#5fb0de', '#a6d8ea', '#d6eef0', '#ffefd0', 0], [.36, '#2b7fc0', '#5fb0de', '#a6d8ea', '#d6eef0', '#ffefd0', 0], [.5, '#13507a', '#3d8fb0', '#a9cfc4', '#ffd9a0', '#ff9f68', 0], [.6, '#1d2a66', '#5a4a90', '#b8688c', '#f08a68', '#ffa050', .4], [.7, '#060b24', '#0e1c46', '#1b3768', '#2f5282', '#4a6c98', 1], [.92, '#060b24', '#0e1c46', '#1b3768', '#2f5282', '#4a6c98', 1], [1, '#39508a', '#7f86b8', '#e0a8a8', '#ffc9a0', '#ffb384', .35]];
let sky = null, skyAt = -1, night = 0, shade = 0; const nightPics = {};
function dayTime() { if (Math.abs(S.tod - skyAt) < .002 && sky) return; skyAt = S.tod; const i = Math.max(1, DAY.findIndex(d => d[0] >= S.tod)), a = DAY[i - 1], b = DAY[i], k = (S.tod - a[0]) / (b[0] - a[0]); sky = [1, 2, 3, 4, 5].map(j => mix(a[j], b[j], k)); night = a[6] + (b[6] - a[6]) * k; shade = Math.round(night * 8); }
/* Surface art, darkened in eight steps and kept until the light changes. */
function lit(n) { const i = IMG[n]; if (!i || !shade) return i; const o = nightPics[n]; if (o && o.shade === shade) return o; const c = o || cnv(i.width, i.height), q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = mix('#ffffff', '#32427e', shade / 8 * .92); q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(i, 0, 0); c.shade = shade; return nightPics[n] = c; }

/* ---------- surface ---------- */
const art = (n, x, y, w, h, cx, cz, flip) => { const i = lit(n); if (!i) return; if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(i, -w / 2, y - (cz + h / 2), w, h); g.restore(); } else g.drawImage(i, x - cx, y - (cz + h / 2), w, h); };
const WOODS = [['pine', 1.2, 1.1], ['oak', 3.1, 1.15], ['bush', 4.6, 1], ['birch', 6.2, 1], ['pine', 7.6, .85], ['rocks', 8.8, 1], ['oak', 10.4, 1], ['bush', 11.8, .9], ['pine', 12.6, 1.2], ['birch', 14.6, 1.05], ['bush', 15.4, .7], ['street', 15.95, 1], ['street', 32.2, 1], ['bush', 39.6, .9], ['birch', 40.6, 1.1], ['street', 41.7, 1], ['bush', 49.2, 1], ['oak', 50, .95], ['birch', 51.2, 1], ['pine', 52.8, 1.25], ['bush', 54, 1.1], ['oak', 55.4, 1.05]];
const SIZE = { oak: [1.8, 2.5, 1.15], pine: [1.6, 2.9, 1.35], birch: [1.4, 2.5, 1.15], bush: [1.2, .8, .3], rocks: [1.2, .7, .22], street: [.9, 2.4, 1.1] };
function drawSky(hy) {
  const k = g.createLinearGradient(0, hy - VH * .95, 0, hy); dayTime(); [0, .38, .66, .84, 1].forEach((p, i) => k.addColorStop(p, sky[i])); g.fillStyle = k; g.fillRect(0, 0, VW, Math.max(0, hy) + 2);
  const drift = (cam.x - PAD) * T * .03;
  if (night > .05) { // stars, the milky way, an aurora, now and then a shooting star
    g.globalCompositeOperation = 'lighter'; const top = hy - VH * 1.05; for (let i = 0; i < 9; i++) glow(VW * (i / 8) - drift, hy - T * (9 - i * .55) + Math.sin(i * 2) * T, T * 2.6, i % 2 ? '#5a6cc8' : '#8a5ab0', .13 * night);
    for (let i = 0; i < 110; i++) { const x = ((hash(i, 21) * VW * 1.1 - drift) % VW + VW) % VW, y = top + hash(i, 22) * (hy - T * 2 - top), a = night * (.4 + .6 * Math.abs(Math.sin(time * (.5 + hash(i, 23)) + i))); g.globalAlpha = a; g.fillStyle = i % 5 ? '#fff' : '#ffd9b0'; const r = hash(i, 24) < .12 ? 2.4 : 1.4; g.fillRect(x, y, r, r); } g.globalAlpha = 1;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 26; i++) { const x = VW * i / 25, y = hy - T * (6.6 + j * 1.3) + Math.sin(i * .35 + time * .25 + j * 2) * T * .7, a = night * .16 * (.5 + .5 * Math.sin(i * .5 - time * .5 + j)); g.save(); g.translate(x, y); g.scale(1, 3.2); glow(0, 0, T * .8, j ? '#8a6cff' : '#4affb0', a); g.restore(); }
    const f = time % 11; if (f < .7) { const a = Math.floor(time / 11), x = VW * (.2 + hash(a, 31) * .5) + f * T * 9, y = hy - T * (7 + hash(a, 32) * 3) + f * T * 3.4; const k = g.createLinearGradient(x, y, x - T * 2, y - T * .76); k.addColorStop(0, 'rgba(255,255,255,.9)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = k; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - T * 2, y - T * .76); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; const mx = VW * .24 - drift, my = hy - T * 7.4; g.globalAlpha = Math.min(1, night * 1.4); glow(mx, my, T * 2.4, '#a8c0ff', .3 * night); g.globalAlpha = Math.min(1, night * 1.4); g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(mx, my, T * .5, 0, 7); g.fill(); g.fillStyle = 'rgba(150,165,205,.5)'; for (const [a, b, r] of [[-.16, -.1, .13], [.15, .12, .1], [-.05, .22, .07], [.18, -.2, .06]]) { g.beginPath(); g.arc(mx + a * T, my + b * T, r * T, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  const sunUp = S.tod < .62 ? S.tod : S.tod > .95 ? S.tod - 1 : 9; if (sunUp < 1) { const k = (sunUp + .05) / .67, sx = VW * (.1 + .74 * k) - drift, sy = hy - T * (.4 + 8 * Math.sin(Math.PI * clamp(k, 0, 1)) ** .8), low = 1 - clamp((hy - sy) / T / 7, 0, 1); g.globalCompositeOperation = 'lighter'; glow(sx, sy, T * 6, mix('#fff0c0', '#ff8a40', low), .2); glow(sx, sy, T * 2, '#ffb860', .3); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(sx, sy, T * .55, 0, 7); g.fill(); }
  // the station the crew lives on passes overhead
  if (IMG.station && !S.launched && !scene) { const k = (time * .012 + .35) % 1.3, w = T * 1.5, x = VW * (1.15 - k) , y = hy - T * (8.6 + Math.sin(k * 3) * .8); g.globalAlpha = .92; g.drawImage(IMG.station, x - w / 2, y - w * .29, w, w * 3.2 / 5.6); g.globalAlpha = 1; if (Math.sin(time * 4) > .4) glow(x, y - w * .2, T * .22, '#ff5a40', .9); }
  for (let i = 0; i < 7; i++) { const im = lit('cloud' + i % 3), w = T * (3.1 + i % 3 * 1.3), span = VW + w * 2, x = ((i * 397 + time * (5 + i % 3 * 3) - cam.x * T * .06) % span + span) % span - w, y = hy - T * (4.3 + i * 1.37 % 4.6); if (im) { g.globalAlpha = .82; g.drawImage(im, x, y, w, w * 1.5 / 3.8); } } g.globalAlpha = 1;
  // three ranges of hills, each repeated in mirror image
  [['ridge0', .07, 15, 4.6, 2, .3, 'rgba(255,190,140,.38)'], ['ridge1', .16, 14, 3.2, 1.4, .1, 'rgba(255,186,130,.24)'], ['ridge2', .34, 13, 2, .8, .05, 'rgba(255,176,110,.1)']].forEach(([n, par, w, h, cz, lift, haze], j) => {
    const im = lit(n), ww = w * T, hh = ww * h / 16, off = cam.x * T * par + j * 3 * T, a = Math.floor(off / ww), y = hy - hh * (cz + h / 2) / h - lift * T + T * .25; if (im) for (let i = a; i * ww - off < VW; i++) { g.save(); g.translate(i * ww - off + (i & 1 ? ww : 0), 0); if (i & 1) g.scale(-1, 1); g.drawImage(im, 0, y, ww + .6, hh); g.restore(); }
    if (j === 1) { const d = lit('derrick'), X = (30 - cam.x) * T * .25 + VW * .74; if (d) g.drawImage(d, X, hy - T * 2.5, T * 1.25, T * 1.25 * 3.3 / 1.8); if (Math.sin(time * 3) > .3) glow(X + T * .63, hy - T * 2.46, T * .2, '#ff5a40', .9); }
    const f = g.createLinearGradient(0, hy - T * 2.4, 0, hy); f.addColorStop(0, 'rgba(255,190,140,0)'); f.addColorStop(1, haze); g.globalAlpha = 1 - night * .85; g.fillStyle = f; g.fillRect(0, hy - T * 2.4, VW, T * 2.4); g.globalAlpha = 1;
  });
  g.strokeStyle = 'rgba(40,40,60,.7)'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = ((i * 47 + time * 22 + (i % 2) * 14) % (VW + 500)) - 100, y = hy - T * 5.4 - i % 3 * 13 + Math.sin(time + i) * 5, f = Math.sin(time * 7 + i * 2) * 4; g.beginPath(); g.moveTo(x - 7, y - f); g.quadraticCurveTo(x - 3, y - 2, x, y); g.quadraticCurveTo(x + 3, y - 2, x + 7, y - f); g.stroke(); }
}
const openness = { sell: 0, shop: 0, lab: 0 };
/* The rocket: fitted parts, then the missing ones as a blueprint. Order matters, far things first. */
const STACK = [1, 9, 2, 3, 4, 5, 6, 8, 10, 7]; let ghost = null;
function blueprint() {
  if (ghost && ghost.n === S.parts || loaded < NAMES.length) return ghost; const make = l => { const c = cnv(480, 864), q = c.getContext('2d'); for (const i of STACK) if (l(i) && IMG['rk' + i]) q.drawImage(IMG['rk' + i], 0, 0, 480, 864); q.globalCompositeOperation = 'source-in'; const k = q.createLinearGradient(0, 0, 0, 864); k.addColorStop(0, '#9ff0ff'); k.addColorStop(1, '#4ab0ff'); q.fillStyle = k; q.fillRect(0, 0, 480, 864); return c; };
  return ghost = { n: S.parts, all: make(i => i > S.parts), next: make(i => i === S.parts + 1) };
}
const rocketPics = (x, y, from, to) => { for (const i of STACK) if (i >= from && i <= to) art('rk' + i, x, y, 5, 9, 2.5, 4.35); };
function drawRocket() {
  const x = ROCKET, b = S.parts < 10 && blueprint(); if (b) { g.globalAlpha = .34 + .05 * Math.sin(time * 1.6); g.drawImage(b.all, x - 2.5, -8.85, 5, 9); g.globalAlpha = .4 + .25 * Math.sin(time * 3); g.drawImage(b.next, x - 2.5, -8.85, 5, 9); g.globalAlpha = 1; }
  rocketPics(x, 0, 1, S.launched || scene && scene.gone ? 1 : S.parts); const l = (a, b, r, c, p) => { g.globalCompositeOperation = 'lighter'; glow(x + a, -b, r, c, p); g.globalCompositeOperation = 'source-over'; };
  if (S.parts) { const on = Math.sin(time * 4) > 0; if (on) l(1.35, 8.35, .35, '#ff4030', .9); for (const a of [-2.05, 2.05]) l(a, 1, .9, '#ffd890', .3 + night * .4); if (night > .2) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .1 * night; g.fillStyle = '#fff0c0'; for (const a of [-2.05, 2.05]) { g.beginPath(); g.moveTo(x + a, -1); g.lineTo(x - .35 + a * .2 - .9, -8.4); g.lineTo(x - .35 + a * .2 + .9, -8.4); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  if (S.parts > 4 && !S.launched && !scene) for (const a of [-.86, -.35, .16]) l(a, 4.72, .32, '#ffd070', .25 + night * .4); if (S.parts > 9 && !S.launched && !scene) l(-.35, 2.98, 1 + Math.sin(time * 2.4) * .15, '#ffe08a', .75);
  if (S.launched && IMG.mission && !scene) ['fox', 'bear', 'rabbit', 'cat'].forEach((_, i) => { const X = 40.3 + i * .78, hop = Math.abs(Math.sin(time * 2.2 + i * 1.3)) * .1; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(X, .0, .26, .05, 0, 0, 7); g.fill(); g.drawImage(IMG.mission, i * 176, 176, 176, 176, X - .42, -.82 - hop, .84, .84); });
}
function drawBase() { // in tile units, ground at y = 0
  g.save(); g.scale(T, T); const x0 = cam.x - VW / T / 2 - 2, x1 = cam.x + VW / T / 2 + 2;
  for (const [n, x, s] of WOODS) if (x > x0 && x < x1) { const [w, h, cz] = SIZE[n], sway = n === 'rocks' || n === 'street' ? 0 : Math.sin(time * 1.1 + x) * .014; g.save(); g.translate(x, .02); g.transform(s, 0, sway, s, 0, 0); art(n, 0, 0, w, h, w / 2, cz); g.restore(); }
  for (const x of [9]) if (x > x0 - 2 && x < x1) art('fence', x, .02, 2.4, .8, .2, .32);
  drawRocket(); art('pad', PAD, .06, 3.4, 3, 1.7, 1.24); const near = S.y < 0;
  for (const [s, n, w, h, cx, dw, dh] of [[SITES[0], 'depot', 4.8, 4, 2, 1.35, 1.4], [SITES[1], 'shop', 4.6, 4, 2, 1.6, 1.45], [SITES[2], 'lab', 5.6, 4, 2.45, 1.35, 1.38]]) {
    if (s.x > x1 || s.x + s.w < x0) continue; const X = s.x + s.door, o = openness[s.id] += ((near && Math.abs(S.x - X) < 1.7 ? 1 : 0) - openness[s.id]) * .11; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(s.x - .1, -.03, s.w + .2, .09);
    art(n, s.x, 0, w, h, w / 2 - cx, 1.74); const im = IMG['door_' + s.id]; if (im && o < .98) { g.save(); g.beginPath(); g.rect(X - dw / 2, -dh, dw, dh); g.clip(); if (s.id === 'lab') { const m = im.width / 2; g.drawImage(im, 0, 0, m, im.height, X - dw / 2 * (1 + o), -dh, dw / 2, dh); g.drawImage(im, m, 0, m, im.height, X + dw / 2 * o, -dh, dw / 2, dh); } else g.drawImage(im, X - dw / 2, -dh * (1 + o), dw, dh); g.restore(); }
    if (o > .03) { g.save(); g.globalCompositeOperation = 'lighter'; glow(X, -.35, 1.2, '#ffb060', .3 * o); g.restore(); }
  }
  // chimney steam and the lab's bubbling tanks
  for (const [x, y, k0] of [[22.8, -3.45, 0], [38.62, -2.95, .4]]) for (let i = 0; i < 5; i++) { const k = (time * .22 + i / 5 + k0) % 1; glow(x + k * .8, y - k * 1.5, .16 + k * .5, '#fff4e4', .5 * (1 - k) * Math.min(1, k * 6)); }
  g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, h] of [[37.05, .6], [37.62, .8], [38.19, .55]]) for (let i = 0; i < 4; i++) { const k = (time * .45 + i / 4 + x) % 1; g.beginPath(); g.arc(x + Math.sin(k * 9 + i * 2) * .1, -1.95 - k * h, .012 + k * .018, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'lighter'; if (P.ground && near && Math.abs(S.x - PAD) < 1.2 && S.charge < stat('battery')) for (let i = 0; i < 3; i++) { const k = (time * .9 + i / 3) % 1; g.strokeStyle = `rgba(90,255,190,${.8 * (1 - k)})`; g.lineWidth = .05; g.beginPath(); g.ellipse(PAD, -.05 - k * 1.3, .9, .16, 0, 0, 7); g.stroke(); }
  for (const x of [15.95, 32.2, 41.7]) glow(x + .21, -1.96, .8 + night * .9, '#ffca70', .55 + Math.sin(time * 9 + x) * .03); if (night > .1) { for (const s of SITES.slice(0, 3)) { glow(s.x + s.door, -.6, 2, '#ffb860', night * .5); glow(s.x + s.w * .75, -1.5, 1.3, '#ffd890', night * .4); } glow(37.6, -1.9, 1.5, '#7affc0', night * .4); glow(PAD, -1, 1.8, '#6affd0', night * .35);
    for (let i = 0; i < 26; i++) { const x = hash(i, 41) * W + Math.sin(time * .5 + i * 3) * .8, y = -.3 - hash(i, 42) * 1.6 + Math.sin(time * .8 + i) * .25; if (x > x0 && x < x1) glow(x, y, .09, '#d8ff7a', night * Math.max(0, Math.sin(time * 1.7 + i * 2.1))); } }
  g.restore();
}
function drawGrass(x0, x1) { const im = lit('grass'); if (im) for (let x = x0; x <= x1; x++) if (at(x, 0) !== SLAB && solid(x, 0)) g.drawImage(im, (x & 3) * 160, 0, 160, 96, x * T - .3, -T * .42, T + .6, T * .6); }

/* ---------- pod ---------- */
/* Paint: the 'hue' blend changes the colour and keeps light, shadow and bare metal as they are. */
const podPics = {};
function podPic(n) {
  const im = IMG['pod' + n], c = PAINTS[S.paint][1]; if (!c || !im) return im; const h = c === 'rainbow' ? Math.floor(time * 5) % 24 : 0, key = n + c + h; if (podPics[key]) return podPics[key];
  const o = cnv(im.width, im.height), q = o.getContext('2d'); q.drawImage(im, 0, 0); if (c === 'black') { q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, o.width, o.height); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#9a9aa8'; } else { q.globalCompositeOperation = 'hue'; q.fillStyle = c === 'rainbow' ? `hsl(${h * 15},90%,55%)` : c; } q.fillRect(0, 0, o.width, o.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); return podPics[key] = o;
}
function drawPod() {
  g.save(); g.translate(S.x * T, S.y * T); g.scale(T, T); const drive = P.ground && Math.abs(P.vx) > .6; if (P.drill || drive) g.translate(P.drill ? (Math.random() - .5) * .035 : 0, Math.sin(time * 40) * (P.drill ? .012 : .007)); if (P.ground && S.y < 0) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, .42, .46, .05, 0, 0, 7); g.fill(); }
  g.rotate(P.tilt); const f = P.face, down = P.aim === 'down', lv = Math.min(9, S.up.drill), fr = Math.floor(P.spin * .9) % 8;
  if (P.thrust) { g.globalCompositeOperation = 'lighter'; for (const x of [-.4, .4]) { const l = .42 + Math.random() * .24; glow(x, .34, .4, '#ff7a2a', .6); for (const [c, w, h] of [['#ff6a1e', .1, 1], ['#ffc040', .068, .75], ['#fff8d8', .035, .5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, .16); g.quadraticCurveTo(x - w * 1.1, .16 + l * h * .5, x, .16 + l * h); g.quadraticCurveTo(x + w * 1.1, .16 + l * h * .5, x + w, .16); g.fill(); } } g.globalCompositeOperation = 'source-over'; if (Math.random() < .5) puff(S.x + (Math.random() < .5 ? -.4 : .4), S.y + .75, S.y < 0 ? '#ffe9d0' : '#a89a92', 1, 1.4); }
  const bit = o => { const im = IMG.drills; if (im) g.drawImage(im, fr * 96, lv * 115, 96, 115, -.3, o - .15, .6, .72); };
  if (down) bit(-.16 + P.ext * .3); g.save(); if (f < 0) g.scale(-1, 1); const im = podPic(Math.min(3, S.up.hull >> 1)); if (im) g.drawImage(im, -.55, -.679, 1.1, 1.2); if (!down) { g.translate(0, .06); g.rotate(-Math.PI / 2); bit(.2 + P.ext * .1); } g.restore();
  g.globalCompositeOperation = 'lighter'; glow(.4 * f, -.15, .2, '#fff0b8', .75); if (Math.sin(time * 5) > 0) glow(-.24 * f, -.62, .12, '#ff4a30', .8);
  if (P.hurt > 0) { glow(0, 0, .8, '#ff5a40', Math.min(1, P.hurt * 3)); } g.restore();
  if (drive && Math.random() < .3) puff(S.x - .3 * P.face, S.y + .4, S.y < 0 ? '#d9c49c' : LAYERS[rowLayer(Math.floor(S.y))].col[2], 1, .7);
}
/* The tunnel being cut: open it up to the drill tip, so the pod never sits on top of solid rock. */
function drawCut(d) {
  const l = d.L, down = P.aim === 'down', e = .06, x = d.tx, y = d.ty, p = new Path2D(); if (down) p.roundRect((x + e) * T, (y - .06) * T, (1 - 2 * e) * T, Math.min(1, Math.max(.04, S.y + HH + .22 - y)) * T, [0, 0, T * .3, T * .3]);
  else { const s = P.aim === 'right' ? 1 : -1, w = clamp((S.x + s * .72 - (s > 0 ? x : x + 1)) * s, .04, 1); p.roundRect((s > 0 ? x - .06 : x + 1.06 - w) * T, (y + e) * T, w * T, (1 - 2 * e) * T, T * .2); }
  g.fillStyle = backPat[l] || LAYERS[l].back; g.fill(p); g.save(); g.clip(p); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = T * .16; g.stroke(p); g.restore(); if (Math.random() < .35) puff(x + .5, down ? S.y + .5 : S.y + .2, LAYERS[l].col[2], 1, 1.2);
  if (Math.random() < .3 && d.L + 1 - stat('drill') >= 0) burst(down ? S.x : x + .5, down ? S.y + .6 : S.y, ['#ffd86a', '#fff2b8'], 2, 3, true);
}

/* A pool of acid: a moving surface, light bands and rising bubbles. */
function drawAcid(x, y, lamps) {
  const X = x * T, Y = y * T, open = at(x, y - 1) === AIR, wave = i => open ? T * (.12 + .035 * Math.sin(time * 2.2 + (x + i / 6) * 3.1)) : 0; g.beginPath(); g.moveTo(X - .5, Y + T + .5); for (let i = 0; i <= 6; i++) g.lineTo(X + T * i / 6 + (i === 6 ? .5 : i ? 0 : -.5), Y + wave(i)); g.lineTo(X + T + .5, Y + T + .5);
  const k = g.createLinearGradient(0, Y, 0, Y + T); if (open) { k.addColorStop(0, '#d6ff4a'); k.addColorStop(.35, '#93d81a'); k.addColorStop(1, '#5fa80f'); } else { k.addColorStop(0, '#5fa80f'); k.addColorStop(1, '#2f6a0c'); } g.fillStyle = k; g.fill();
  if (open) { g.strokeStyle = '#f4ffc0'; g.lineWidth = T * .05; g.beginPath(); for (let i = 0; i <= 6; i++) g[i ? 'lineTo' : 'moveTo'](X + T * i / 6, Y + wave(i)); g.stroke(); }
  for (let i = 0; i < 3; i++) { const m = (time * (.25 + hash(x, i, 4) * .3) + hash(x, y, i)) % 1; g.globalAlpha = Math.sin(m * Math.PI) * .8; g.strokeStyle = '#efffb0'; g.lineWidth = 1.5; g.beginPath(); g.arc(X + T * (.2 + hash(x, y, i + 9) * .6), Y + T * (.95 - m * .75), T * (.03 + .05 * hash(i, x, 2)), 0, 7); g.stroke(); } g.globalAlpha = 1;
  if (open) lamps.push([x + .5, y + .3, 1.6, '#a8ff2a', .26 + Math.sin(time * 1.8 + x) * .05]);
}

/* ---------- frame ---------- */
const CAVE_LIGHT = [null, '#ff9a4a', null, '#4ab8ff', '#b060ff', '#ff8ad0', '#ff7a2a', '#7dff5a', '#7aa8ff', '#ffc94a'];
const AIRS = [['#ffe2b0', .25], ['#ffc09a', .25], ['#fff0cc', .3], ['#bfe4ff', .3], ['#ffb0ff', .55], ['#ffd0cc', .3], ['#ff7a2a', .95], ['#a8ff5a', .85], ['#cfe0ff', .9], ['#ffd86a', 1]], SHADE = ['8,8,14', '12,6,10', '14,12,12', '4,10,20', '12,4,20', '14,6,14', '14,4,4', '3,12,6', '3,6,24', '22,8,2'];
function draw() {
  if (scene && scene.space) return drawSpace(); const wide = VW / T, high = VH / T; let cx = clamp(S.x, wide / 2, W - wide / 2), cy = S.y - high * .06; if (wide > W) cx = W / 2; if (cy < 2 && S.y < 3) cy = Math.min(cy, S.y - high * .1);
  if (scene) { cx = ROCKET - .35; cy = scene.y; } else if (!$('#title').hidden) { cx = clamp(36.5 - 9.2 * Math.cos(time * .09 + 2.8), wide / 2, W - wide / 2); cy = -high * .2; } if (wide > W) cx = W / 2;
  const k = cam.snap || scene ? 1 : .18; cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; cam.snap = false; const px = v => Math.round(v * DPR) / DPR;
  const sh = calm ? 0 : shake * T * .25, ox = px(VW / 2 - cam.x * T + (Math.random() - .5) * sh), oy = px(VH / 2 - cam.y * T + (Math.random() - .5) * sh);
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#05080c'; g.fillRect(0, 0, VW, VH); if (oy > 0) drawSky(oy); g.translate(ox, oy);
  const x0 = Math.max(0, Math.floor(-ox / T)), x1 = Math.min(W - 1, Math.floor((VW - ox) / T)), y0 = Math.max(0, Math.floor(-oy / T)), y1 = Math.min(DEPTH - 1, Math.floor((VH - oy) / T)), lamps = [], under = VH - oy > 0;
  if (oy > -T) drawBase(); if (under) { if (oy > 0) { g.save(); g.beginPath(); g.rect(-ox, 0, VW, VH - oy + 1); g.clip(); } drawGround(ox, oy); if (oy > 0) g.restore(); if (night > .05 && oy > -9 * T) { const k = g.createLinearGradient(0, 0, 0, 9 * T); k.addColorStop(0, `rgba(8,12,44,${night * .55})`); k.addColorStop(1, 'rgba(8,12,44,0)'); g.fillStyle = k; g.fillRect(-ox, 0, VW, 9 * T); } }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = at(x, y); if (t === CHEST || t === RELIC) { const c = t === RELIC ? '#7af4ff' : '#ffd050', s = .5 + .5 * Math.sin(time * 2.6 + x); lamps.push([x + .5, y + .5, 1.5 + s * .4, c, .34 + s * .14]); const q = (time * .8 + x * .3) % 1.6; if (q < .5) lamps.push([x + .25 + hash(x, Math.floor(time * .8 + x * .3), 6) * .5, y + .25, 0, '#fff', Math.sin(q / .5 * Math.PI)]); }
    else if (t === AIR) { if (!dug[y * W + x] && y > 0) { const l = rowLayer(y), c = CAVE_LIGHT[l]; if (c && (solid(x, y + 1) || solid(x, y - 1)) && hash(x, y, 11) < .78) lamps.push([x + .5, y + .5, 1.3, c, .2 + .05 * Math.sin(time * 1.4 + x * 2)]); } }
    else if (t === LAVA) { const X = x * T, Y = y * T, s = Math.sin(time * 2 + x * 1.7 + y); g.save(); const p = new Path2D(); p.roundRect(X + 1, Y + 1, T - 2, T - 2, T * .2); g.clip(p); const im = IMG.rock9; if (im) g.drawImage(im, 60 + 40 * Math.sin(time * .3 + x), 200 + 60 * Math.cos(time * .23 + y), 260, 260, X, Y, T, T); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff8a48'; g.fillRect(X, Y, T, T); g.globalCompositeOperation = 'lighter'; glow(X + T * (.5 + s * .2), Y + T * .55, T * .7, '#ff7a1e', .6); g.fillStyle = '#fff0a0'; for (let i = 0; i < 3; i++) { const m = (time * .4 + i * .37 + x * .3) % 1; g.globalAlpha = 1 - m; g.beginPath(); g.arc(X + T * (.25 + i * .25), Y + T * (.9 - m * .7), T * .05 * (1 + m), 0, 7); g.fill(); } g.restore(); lamps.push([x + .5, y + .5, 2, '#ff7a2a', .4]); }
    else if (t === ICE) { const q = (time * .5 + hash(x, y, 5) * 5) % 5; if (q < .5) lamps.push([x + .25 + hash(x, y, 6) * .5, y + .25 + hash(x, y, 7) * .4, 0, '#fff', Math.sin(q / .5 * Math.PI)]); if ((x + y) % 2) lamps.push([x + .5, y + .5, 1.1, '#8fd8ff', .16]); }
    else if (t === HOT) lamps.push([x + .5, y + .5, 2.2 + Math.sin(time * 3 + x) * .2, '#4a78ff', .5 + Math.sin(time * 5 + y) * .08]);
    else if (t === ACID) drawAcid(x, y, lamps);
    else if (t > ORE) { const e = ELS[t - ORE - 1]; if (e.hot || e.z > 92) lamps.push([x + .5, y + .5, 1.25, e.col, .3 + Math.sin(time * 2.4 + x + y) * .08]); else if (e.state === 'gas') lamps.push([x + .5, y + .5, .8, e.col, .12]); const q = (time * .35 + hash(x, y, 5) * 6) % 6; if (q < .3) lamps.push([x + .3 + hash(x, y, 6) * .4, y + .25 + hash(x, y, 7) * .3, 0, '#fff', Math.sin(q / .3 * Math.PI)]); }
    else if (t === GAS) lamps.push([x + .5, y + .5, .9, '#a8ff3a', .2 + Math.sin(time * 3 + x) * .07]);
  }
  Demons.lights(lamps); Events.lights(lamps); if (P.drill) drawCut(P.drill); Demons.draw();
  for (const p of parts) { const a = Math.min(1, p.t * 3); if (p.smoke) glow(p.x * T, p.y * T, p.r * T * 1.5, p.col, a * .45); else { g.globalAlpha = a; g.fillStyle = p.col; const s = p.r * T * 1.25; g.save(); g.translate(p.x * T, p.y * T); g.rotate(p.a || 0); g.beginPath(); g.moveTo(-s, -s * .4); g.lineTo(s * .2, -s); g.lineTo(s, s * .2); g.lineTo(-s * .2, s * .9); g.fill(); g.restore(); } } g.globalAlpha = 1;
  for (const r of rings) { const k = r.t / .5; g.globalAlpha = 1 - k; g.strokeStyle = r.col; g.lineWidth = T * .12 * (1 - k); g.beginPath(); g.arc(r.x * T, r.y * T, T * (.3 + k * 1.1), 0, 7); g.stroke(); } g.globalAlpha = 1; if (scene) drawLift(); else if (!P.dead) drawPod(); Demons.drawBeam(); if (oy > -T && !scene) { g.save(); g.scale(T, T); Events.draw(); g.restore(); } if (oy > -T) drawGrass(x0, x1);
  // darkness, at a quarter of the resolution: the lamp and glowing things cut holes in it
  const row = rowLayer(Math.max(0, Math.floor(S.y))), depth = clamp((S.y + 1) / 12, 0, 1) * .95, reach = stat('lamp') * 1.3; if (under && depth > 0) {
    const q = 4, w = Math.ceil(VW / q), h = Math.ceil(VH / q); if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; }
    dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, w, h); const l = dg.createLinearGradient(0, oy / q, 0, (oy + 12 * T) / q), c = SHADE[row]; l.addColorStop(0, `rgba(${c},${depth * .1})`); l.addColorStop(1, `rgba(${c},${depth})`); dg.fillStyle = l; const top = Math.max(0, oy / q); dg.fillRect(0, top, w, h - top); dg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, rad, a) => { const X = (ox + x * T) / q, Y = (oy + y * T) / q, R = rad * T / q; dg.globalAlpha = a; dg.drawImage(glowDot, X - R, Y - R, R * 2, R * 2); };
    const X = (ox + S.x * T) / q, Y = (oy + S.y * T) / q, R = reach * T / q, m = dg.createRadialGradient(X, Y, R * .1, X, Y, R); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(.5, 'rgba(0,0,0,.86)'); m.addColorStop(.8, 'rgba(0,0,0,.38)'); m.addColorStop(1, 'rgba(0,0,0,0)'); dg.globalAlpha = 1; dg.fillStyle = m; dg.fillRect(X - R, Y - R, R * 2, R * 2);
    const ang = P.aim === 'down' && P.drill ? Math.PI / 2 : P.face > 0 ? .12 : Math.PI - .12, far = R * 1.5, b = dg.createRadialGradient(X, Y, 0, X, Y, far); b.addColorStop(0, 'rgba(0,0,0,.9)'); b.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = b; for (const [s, a] of [[.42, .45], [.26, .5]]) { dg.globalAlpha = a; dg.beginPath(); dg.moveTo(X, Y); dg.arc(X, Y, far, ang - s, ang + s); dg.fill(); }
    for (const [x, y, rad, , a] of lamps) if (rad) hole(x, y, rad, Math.min(1, a * 2.2)); dg.globalAlpha = 1; g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.drawImage(dark, 0, 0, w * q, h * q); g.restore();
  }
  // coloured light, dust and embers
  g.save(); g.globalCompositeOperation = 'lighter'; if (S.y > 1) glow(S.x * T, S.y * T, reach * T * .8, '#ffb060', .13);
  for (const [x, y, rad, col, a] of lamps) if (rad) glow(x * T, y * T, rad * T, col, a); else { const s = T * .2 * a; g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .16 : s, n = i * Math.PI / 4; g.lineTo(x * T + Math.cos(n) * r, y * T + Math.sin(n) * r); } g.fill(); g.globalAlpha = 1; }
  if (S.y > 0) { const [col, a] = AIRS[row], up = row === 6 || row === 9 ? 1.1 : .12; for (let i = 0; i < 34; i++) { const w = wide + 2, h = high + 2, x = cam.x - w / 2 + ((hash(i, 1) * w + Math.sin(time * .4 + i) * .5 - cam.x) % w + w) % w, y = cam.y - h / 2 + ((hash(i, 2) * h - time * up * (.5 + hash(i, 3)) - cam.y) % h + h) % h; if (y > 0) glow(x * T, y * T, T * (.035 + hash(i, 4) * .05) * (1 + a), col, a * (.35 + .65 * Math.abs(Math.sin(time * (.6 + hash(i, 5)) + i)))); } }
  for (const p of parts) if (p.glow) glow(p.x * T, p.y * T, p.r * T * 3.4, p.col, Math.min(1, p.t * 2) * .8); g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(T * .3)}px Rubik, system-ui, sans-serif`; g.lineJoin = 'round'; g.lineWidth = 5; for (const f of floats) { g.globalAlpha = Math.min(1, f.t * 2); g.strokeStyle = '#0c1a20'; const hx = clamp(f.x * T, -ox + 90, -ox + VW - 90); g.strokeText(f.text, hx, f.y * T); g.fillStyle = f.col; g.fillText(f.text, hx, f.y * T); } g.globalAlpha = 1;
  g.setTransform(DPR, 0, 0, DPR, 0, 0); if (P.chain > 1 && !paused) { const y = VH * .27, w = 120, k = P.chainT / CHAIN_TIME, s = 1 + Math.max(0, k - .9) * 3; g.save(); g.translate(VW / 2, y); g.scale(s, s); g.font = `900 ${20 + Math.min(14, P.chain * 1.5)}px Rubik, system-ui, sans-serif`; g.lineWidth = 6; g.strokeStyle = '#2a1206'; g.strokeText('Chain ×' + P.chain, 0, 0); g.fillStyle = P.chain > 9 ? '#ff8aff' : P.chain > 5 ? '#ff9a3a' : '#ffe27a'; g.fillText('Chain ×' + P.chain, 0, 0); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-w / 2, 22, w, 6); g.fillStyle = '#ffd23a'; g.fillRect(-w / 2, 22, w * k, 6); g.restore(); }
  const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .5, VW / 2, VH / 2, Math.hypot(VW, VH) * .56); vg.addColorStop(0, 'rgba(0,0,10,0)'); vg.addColorStop(1, 'rgba(0,0,10,.38)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  if (P.heat > 0 || P.hurt > 0) { const v = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .65); v.addColorStop(0, 'rgba(255,70,20,0)'); v.addColorStop(1, `rgba(255,70,20,${clamp(P.heat * .15 + .2 + P.hurt + Math.sin(time * 5) * .06, 0, .7)})`); g.fillStyle = v; g.fillRect(0, 0, VW, VH); }
  if (!paused) Demons.drawArrows(ox, oy);
  if (P.rad > 0) { const v = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .6); v.addColorStop(0, 'rgba(70,110,255,0)'); v.addColorStop(1, `rgba(70,110,255,${.25 + P.rad * .35})`); g.fillStyle = v; g.fillRect(0, 0, VW, VH); if (!calm) { g.fillStyle = 'rgba(210,225,255,.7)'; for (let i = 0; i < P.rad * 40; i++) g.fillRect(Math.random() * VW, Math.random() * VH, 2, 2); } }
  if (stick.on) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(stick.x, stick.y, 48, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(stick.x + stick.dx * 48, stick.y + stick.dy * 48, 21, 0, 7); g.fill(); }
}


/* ---------- the launch: 6 seconds of lift-off, then space, then a meeting with the station ---------- */
let scene = null;
function startLaunch(done) { scene = { t: 0, y: -4, h: 0, gone: true, done }; cam.snap = true; S.tod = .64; skyAt = -1; sfx.boom(); }
function stepScene(dt) {
  if (!scene) return; scene.t += dt; const t = scene.t; if (t > 2 && !scene.lit) { scene.lit = true; sfx.boom(); tone(48, 5, 'sawtooth', .2, 0, 70); } const u = Math.max(0, t - 2.4); scene.h = .55 * u ** 3; scene.y = -4 - Math.max(0, scene.h - 2.5); shake = t > 2 && t < 6.4 ? .35 : 0;
  if (t > 6.6 && !scene.space) { scene.space = true; shake = 0; sfx.make(); } if (t > 14.5) endScene();
}
function endScene() { if (!scene) return; const d = scene.done; scene = null; shake = 0; parts = []; cam.snap = true; d && d(); }
function fire(x, y, k) { for (let i = 0; i < 9; i++) { const q = i / 9; glow(x + (Math.random() - .5) * .25 * q, y + q * 3.4 * k, (.62 - q * .35) * k, q < .3 ? '#fff6d0' : q < .6 ? '#ffc040' : '#ff6a20', .8 * (1 - q)); } }
function drawLift() {
  const { t, h } = scene, x = ROCKET, on = t > 2; g.save(); g.scale(T, T); if (on) { g.globalCompositeOperation = 'lighter'; fire(x - .35, -h - .5, 1.25); fire(x - 1.25, -h - .7, .7); fire(x + .55, -h - .7, .7); glow(x - .35, -h, 5, '#ff9a40', .35); g.globalCompositeOperation = 'source-over'; } rocketPics(x, -h, 2, 10); g.restore();
  if (on && h < 14) for (let i = 0; i < 5; i++) puff(x - .35 + (Math.random() - .5) * 5, -.2, i % 2 ? '#fff0dc' : '#d8c8c0', 1, 5); for (const p of parts) { p.x += p.vx * .016; p.y += p.vy * .016; p.t -= .016; p.r += .012; } parts = parts.filter(p => p.t > 0);
  if (t < 2) { g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.font = '900 96px Rubik, system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = '#2a1206'; g.fillStyle = '#ffd23a'; const n = String(3 - Math.floor(t * 1.5)); g.strokeText(n, VW / 2, VH * .24); g.fillText(n, VW / 2, VH * .24); g.restore(); }
}
function drawSpace() {
  const t = scene.t - 6.6, k = clamp(t / 6, 0, 1), e = k * k * (3 - 2 * k), M = Math.min(VW, VH); g.setTransform(DPR, 0, 0, DPR, 0, 0); const b = g.createLinearGradient(0, 0, 0, VH); b.addColorStop(0, '#03041a'); b.addColorStop(1, '#141a4a'); g.fillStyle = b; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) glow(VW * hash(i, 51), VH * hash(i, 52) * .7, M * .5, i % 2 ? '#5a3ab0' : '#2a6ab0', .16); for (let i = 0; i < 170; i++) { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(time * hash(i, 53) * 2 + i)); g.fillStyle = i % 6 ? '#fff' : '#ffd0a0'; const r = hash(i, 54) < .1 ? 2.6 : 1.4; g.fillRect(hash(i, 55) * VW, (hash(i, 56) * VH + t * 6) % VH, r, r); } g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over'; const R = Math.max(VW, VH) * .95, py = VH + R * .74, p = g.createRadialGradient(VW / 2, py, R * .8, VW / 2, py, R * 1.06); p.addColorStop(0, '#2f8f6a'); p.addColorStop(.45, '#3a9ac8'); p.addColorStop(.75, '#a8e4ff'); p.addColorStop(.78, 'rgba(120,200,255,.5)'); p.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = p; g.beginPath(); g.arc(VW / 2, py, R * 1.06, 0, 7); g.fill();
  const sx = VW / 2, sy = VH * .27, sw = M * .72; if (IMG.station) g.drawImage(IMG.station, sx - sw / 2, sy - sw * .286 + Math.sin(time) * 3, sw, sw * .571); const rh = M * (.85 - .42 * e), rx = VW * (.12 + .38 * e), ry = VH * (1.02 - .52 * e), a = .55 * (1 - e); g.save(); g.translate(rx, ry); g.rotate(a); g.scale(rh / 9, rh / 9); g.translate(.35, 0); if (k < 1) { g.globalCompositeOperation = 'lighter'; fire(-.35, 3.7, 1.2 - k * .7); g.globalCompositeOperation = 'source-over'; } const was = shade; shade = 0; rocketPics(0, 4.35, 2, 10); shade = was; g.restore();
  if (t > 6) { const q = clamp((t - 6) * 2, 0, 1); g.globalCompositeOperation = 'lighter'; glow(sx, VH * .33, M * .7 * q, '#ffe8a0', .35 * (1 - Math.min(1, (t - 6) / 1.6)) + .1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = q; g.font = `900 ${Math.min(46, VW / 9)}px Rubik, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#0a1030'; g.strokeText('Crew on board!', VW / 2, VH * .7); g.fillStyle = '#ffd23a'; g.fillText('Crew on board!', VW / 2, VH * .7); g.globalAlpha = 1; }
}
