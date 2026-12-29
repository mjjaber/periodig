'use strict';
/* Drawing. The art in img/ is rendered from the Blender scenes in art/ (see art/README.md).
   Ground is painted once into cached 6 by 6 tile pictures (`chunks`), then only copied each frame. */
const cv = document.getElementById('view'), dark = document.createElement('canvas'), dg = dark.getContext('2d');
let g = cv.getContext('2d'), VW = 0, VH = 0, DPR = 1, T = 48, rockPat = [], backPat = [];
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const mix = (hex, to, k) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = f(hex), b = f(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; };
const hash = (x, y, s = 0) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

/* ---------- pictures ---------- */
const NAMES = ['ores', 'drills', 'pod0', 'pod1', 'pod2', 'pod3', 'depot', 'shop', 'lab', 'pad', 'door_sell', 'door_shop', 'door_lab', 'oak', 'pine', 'birch', 'bush', 'rocks', 'grass', 'fence', 'street', 'derrick', 'ridge0', 'ridge1', 'ridge2', 'cloud0', 'cloud1', 'cloud2', 'boulder0', 'boulder1', 'boulder2', ...LAYERS.map(L => 'rock' + L.i)];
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
const solid = (x, y) => y >= 0 && at(x, y) !== AIR && at(x, y) !== LAVA;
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
    else if (t === GAS) { q.save(); q.shadowColor = '#b8ff4a'; q.shadowBlur = T * .25 * DPR; q.strokeStyle = '#e2ffa0'; q.lineWidth = T * .05; q.lineJoin = 'round'; q.beginPath(); const h = i => hash(x, y, i) * .2 - .1; for (const [i, l] of [[[.25, .2], [.46, .42], [.4, .62], [.66, .84]], [[.46, .42], [.76, .3]], [[.4, .62], [.18, .7]]].entries()) l.forEach(([a, b], j) => q[j ? 'lineTo' : 'moveTo'](X + (a + h(i * 0 + a * 50 | 0)) * T, Y + (b + h(b * 50 | 0)) * T)); q.stroke(); q.stroke(); q.restore(); }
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

/* ---------- surface ---------- */
const art = (n, x, y, w, h, cx, cz, flip) => { const i = IMG[n]; if (!i) return; if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(i, -w / 2, y - (cz + h / 2), w, h); g.restore(); } else g.drawImage(i, x - cx, y - (cz + h / 2), w, h); };
const WOODS = [['pine', 1.2, 1.1], ['oak', 3.1, 1.15], ['bush', 4.6, 1], ['birch', 6.2, 1], ['pine', 7.6, .85], ['rocks', 8.8, 1], ['oak', 10.4, 1], ['bush', 11.8, .9], ['pine', 12.6, 1.2], ['birch', 14.6, 1.05], ['bush', 15.4, .7], ['street', 15.95, 1], ['street', 32.2, 1], ['bush', 39.6, .9], ['birch', 40.6, 1.1], ['oak', 42.6, 1.2], ['rocks', 44.2, 1.2], ['pine', 45.3, 1.1], ['pine', 46.6, .8], ['bush', 47.8, 1], ['oak', 49.4, .95], ['birch', 51.2, 1], ['pine', 52.8, 1.25], ['bush', 54, 1.1], ['oak', 55.4, 1.05]];
const SIZE = { oak: [1.8, 2.5, 1.15], pine: [1.6, 2.9, 1.35], birch: [1.4, 2.5, 1.15], bush: [1.2, .8, .3], rocks: [1.2, .7, .22], street: [.9, 2.4, 1.1] };
function drawSky(hy) {
  const k = g.createLinearGradient(0, hy - VH * .95, 0, hy); k.addColorStop(0, '#13507a'); k.addColorStop(.38, '#3d8fb0'); k.addColorStop(.66, '#a9cfc4'); k.addColorStop(.84, '#ffd9a0'); k.addColorStop(1, '#ff9f68'); g.fillStyle = k; g.fillRect(0, 0, VW, Math.max(0, hy) + 2);
  const sx = VW * .72 - (cam.x - PAD) * T * .03, sy = hy - T * 3.5; g.globalCompositeOperation = 'lighter'; glow(sx, sy, T * 6, '#ff8a40', .28); glow(sx, sy, T * 2.2, '#ffb860', .42); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fffbea'; g.beginPath(); g.arc(sx, sy, T * .55, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { const im = IMG['cloud' + i % 3], w = T * (3.1 + i % 3 * 1.3), span = VW + w * 2, x = ((i * 397 + time * (5 + i % 3 * 3) - cam.x * T * .06) % span + span) % span - w, y = hy - T * (4.3 + i * 1.37 % 4.6); if (im) { g.globalAlpha = .82; g.drawImage(im, x, y, w, w * 1.5 / 3.8); } } g.globalAlpha = 1;
  // three ranges of hills, each repeated in mirror image
  [['ridge0', .07, 15, 4.6, 2, .3, 'rgba(255,190,140,.38)'], ['ridge1', .16, 14, 3.2, 1.4, .1, 'rgba(255,186,130,.24)'], ['ridge2', .34, 13, 2, .8, .05, 'rgba(255,176,110,.1)']].forEach(([n, par, w, h, cz, lift, haze], j) => {
    const im = IMG[n], ww = w * T, hh = ww * h / 16, off = cam.x * T * par + j * 3 * T, a = Math.floor(off / ww), y = hy - hh * (cz + h / 2) / h - lift * T + T * .25; if (im) for (let i = a; i * ww - off < VW; i++) { g.save(); g.translate(i * ww - off + (i & 1 ? ww : 0), 0); if (i & 1) g.scale(-1, 1); g.drawImage(im, 0, y, ww + .6, hh); g.restore(); }
    if (j === 1) { const d = IMG.derrick, X = (30 - cam.x) * T * .25 + VW * .74; if (d) g.drawImage(d, X, hy - T * 2.5, T * 1.25, T * 1.25 * 3.3 / 1.8); if (Math.sin(time * 3) > .3) glow(X + T * .63, hy - T * 2.46, T * .2, '#ff5a40', .9); }
    const f = g.createLinearGradient(0, hy - T * 2.4, 0, hy); f.addColorStop(0, 'rgba(255,190,140,0)'); f.addColorStop(1, haze); g.fillStyle = f; g.fillRect(0, hy - T * 2.4, VW, T * 2.4);
  });
  g.strokeStyle = 'rgba(40,40,60,.7)'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = ((i * 47 + time * 22 + (i % 2) * 14) % (VW + 500)) - 100, y = hy - T * 5.4 - i % 3 * 13 + Math.sin(time + i) * 5, f = Math.sin(time * 7 + i * 2) * 4; g.beginPath(); g.moveTo(x - 7, y - f); g.quadraticCurveTo(x - 3, y - 2, x, y); g.quadraticCurveTo(x + 3, y - 2, x + 7, y - f); g.stroke(); }
}
const openness = { sell: 0, shop: 0, lab: 0 };
function drawBase() { // in tile units, ground at y = 0
  g.save(); g.scale(T, T); const x0 = cam.x - VW / T / 2 - 2, x1 = cam.x + VW / T / 2 + 2;
  for (const [n, x, s] of WOODS) if (x > x0 && x < x1) { const [w, h, cz] = SIZE[n], sway = n === 'rocks' || n === 'street' ? 0 : Math.sin(time * 1.1 + x) * .014; g.save(); g.translate(x, .02); g.transform(s, 0, sway, s, 0, 0); art(n, 0, 0, w, h, w / 2, cz); g.restore(); }
  for (const x of [9, 41.4, 43.4]) if (x > x0 - 2 && x < x1) art('fence', x, .02, 2.4, .8, .2, .32);
  art('pad', PAD, .06, 3.4, 3, 1.7, 1.24); const near = S.y < 0;
  for (const [s, n, w, h, cx, dw, dh] of [[SITES[0], 'depot', 4.8, 4, 2, 1.35, 1.4], [SITES[1], 'shop', 4.6, 4, 2, 1.6, 1.45], [SITES[2], 'lab', 5.6, 4, 2.45, 1.35, 1.38]]) {
    if (s.x > x1 || s.x + s.w < x0) continue; const X = s.x + s.door, o = openness[s.id] += ((near && Math.abs(S.x - X) < 1.7 ? 1 : 0) - openness[s.id]) * .11; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(s.x - .1, -.03, s.w + .2, .09);
    art(n, s.x, 0, w, h, w / 2 - cx, 1.74); const im = IMG['door_' + s.id]; if (im && o < .98) { g.save(); g.beginPath(); g.rect(X - dw / 2, -dh, dw, dh); g.clip(); if (s.id === 'lab') { const m = im.width / 2; g.drawImage(im, 0, 0, m, im.height, X - dw / 2 * (1 + o), -dh, dw / 2, dh); g.drawImage(im, m, 0, m, im.height, X + dw / 2 * o, -dh, dw / 2, dh); } else g.drawImage(im, X - dw / 2, -dh * (1 + o), dw, dh); g.restore(); }
    if (o > .03) { g.save(); g.globalCompositeOperation = 'lighter'; glow(X, -.35, 1.2, '#ffb060', .3 * o); g.restore(); }
  }
  // chimney steam and the lab's bubbling tanks
  for (const [x, y, k0] of [[22.8, -3.45, 0], [38.62, -2.95, .4]]) for (let i = 0; i < 5; i++) { const k = (time * .22 + i / 5 + k0) % 1; glow(x + k * .8, y - k * 1.5, .16 + k * .5, '#fff4e4', .5 * (1 - k) * Math.min(1, k * 6)); }
  g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, h] of [[37.05, .6], [37.62, .8], [38.19, .55]]) for (let i = 0; i < 4; i++) { const k = (time * .45 + i / 4 + x) % 1; g.beginPath(); g.arc(x + Math.sin(k * 9 + i * 2) * .1, -1.95 - k * h, .012 + k * .018, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'lighter'; if (P.ground && near && Math.abs(S.x - PAD) < 1.2 && S.charge < stat('battery')) for (let i = 0; i < 3; i++) { const k = (time * .9 + i / 3) % 1; g.strokeStyle = `rgba(90,255,190,${.8 * (1 - k)})`; g.lineWidth = .05; g.beginPath(); g.ellipse(PAD, -.05 - k * 1.3, .9, .16, 0, 0, 7); g.stroke(); }
  for (const x of [15.95, 32.2]) glow(x + .21, -1.96, .8, '#ffca70', .55 + Math.sin(time * 9 + x) * .03); g.restore();
}
function drawGrass(x0, x1) { const im = IMG.grass; if (im) for (let x = x0; x <= x1; x++) if (at(x, 0) !== SLAB && solid(x, 0)) g.drawImage(im, (x & 3) * 160, 0, 160, 96, x * T - .3, -T * .42, T + .6, T * .6); }

/* ---------- pod ---------- */
function drawPod() {
  g.save(); g.translate(S.x * T, S.y * T); g.scale(T, T); const drive = P.ground && Math.abs(P.vx) > .6; if (P.drill || drive) g.translate(P.drill ? (Math.random() - .5) * .035 : 0, Math.sin(time * 40) * (P.drill ? .012 : .007)); if (P.ground && S.y < 0) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, .42, .46, .05, 0, 0, 7); g.fill(); }
  g.rotate(P.tilt); const f = P.face, down = P.aim === 'down', lv = Math.min(9, S.up.drill), fr = Math.floor(P.spin * .9) % 8;
  if (P.thrust) { g.globalCompositeOperation = 'lighter'; for (const x of [-.4, .4]) { const l = .42 + Math.random() * .24; glow(x, .34, .4, '#ff7a2a', .6); for (const [c, w, h] of [['#ff6a1e', .1, 1], ['#ffc040', .068, .75], ['#fff8d8', .035, .5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, .16); g.quadraticCurveTo(x - w * 1.1, .16 + l * h * .5, x, .16 + l * h); g.quadraticCurveTo(x + w * 1.1, .16 + l * h * .5, x + w, .16); g.fill(); } } g.globalCompositeOperation = 'source-over'; if (Math.random() < .5) puff(S.x + (Math.random() < .5 ? -.4 : .4), S.y + .75, S.y < 0 ? '#ffe9d0' : '#a89a92', 1, 1.4); }
  const bit = o => { const im = IMG.drills; if (im) g.drawImage(im, fr * 96, lv * 115, 96, 115, -.3, o - .15, .6, .72); };
  if (down) bit(-.16 + P.ext * .3); g.save(); if (f < 0) g.scale(-1, 1); const im = IMG['pod' + Math.min(3, S.up.hull >> 1)]; if (im) g.drawImage(im, -.55, -.679, 1.1, 1.2); if (!down) { g.translate(0, .06); g.rotate(-Math.PI / 2); bit(.2 + P.ext * .1); } g.restore();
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

/* ---------- frame ---------- */
const AIRS = [['#ffe2b0', .25], ['#ffc09a', .25], ['#fff0cc', .3], ['#bfe4ff', .3], ['#ffb0ff', .55], ['#ffd0cc', .3], ['#ff7a2a', .95], ['#a8ff5a', .85], ['#cfe0ff', .9], ['#ffd86a', 1]], SHADE = ['8,8,14', '12,6,10', '14,12,12', '4,10,20', '12,4,20', '14,6,14', '14,4,4', '3,12,6', '3,6,24', '22,8,2'];
function draw() {
  const wide = VW / T, high = VH / T; let cx = clamp(S.x, wide / 2, W - wide / 2), cy = S.y - high * .06; if (wide > W) cx = W / 2; if (cy < 2 && S.y < 3) cy = Math.min(cy, S.y - high * .1);
  const k = cam.snap ? 1 : .18; cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; cam.snap = false; const px = v => Math.round(v * DPR) / DPR;
  const sh = calm ? 0 : shake * T * .25, ox = px(VW / 2 - cam.x * T + (Math.random() - .5) * sh), oy = px(VH / 2 - cam.y * T + (Math.random() - .5) * sh);
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#05080c'; g.fillRect(0, 0, VW, VH); if (oy > 0) drawSky(oy); g.translate(ox, oy);
  const x0 = Math.max(0, Math.floor(-ox / T)), x1 = Math.min(W - 1, Math.floor((VW - ox) / T)), y0 = Math.max(0, Math.floor(-oy / T)), y1 = Math.min(DEPTH - 1, Math.floor((VH - oy) / T)), lamps = [], under = VH - oy > 0;
  if (oy > -T) drawBase(); if (under) { if (oy > 0) { g.save(); g.beginPath(); g.rect(-ox, 0, VW, VH - oy + 1); g.clip(); } drawGround(ox, oy); if (oy > 0) g.restore(); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = at(x, y); if (t === LAVA) { const X = x * T, Y = y * T, s = Math.sin(time * 2 + x * 1.7 + y); g.save(); const p = new Path2D(); p.roundRect(X + 1, Y + 1, T - 2, T - 2, T * .2); g.clip(p); const im = IMG.rock9; if (im) g.drawImage(im, 60 + 40 * Math.sin(time * .3 + x), 200 + 60 * Math.cos(time * .23 + y), 260, 260, X, Y, T, T); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff8a48'; g.fillRect(X, Y, T, T); g.globalCompositeOperation = 'lighter'; glow(X + T * (.5 + s * .2), Y + T * .55, T * .7, '#ff7a1e', .6); g.fillStyle = '#fff0a0'; for (let i = 0; i < 3; i++) { const m = (time * .4 + i * .37 + x * .3) % 1; g.globalAlpha = 1 - m; g.beginPath(); g.arc(X + T * (.25 + i * .25), Y + T * (.9 - m * .7), T * .05 * (1 + m), 0, 7); g.fill(); } g.restore(); lamps.push([x + .5, y + .5, 2, '#ff7a2a', .4]); }
    else if (t > ORE) { const e = ELS[t - ORE - 1]; if (e.hot || e.z > 92) lamps.push([x + .5, y + .5, 1.25, e.col, .3 + Math.sin(time * 2.4 + x + y) * .08]); else if (e.state === 'gas') lamps.push([x + .5, y + .5, .8, e.col, .12]); const q = (time * .35 + hash(x, y, 5) * 6) % 6; if (q < .3) lamps.push([x + .3 + hash(x, y, 6) * .4, y + .25 + hash(x, y, 7) * .3, 0, '#fff', Math.sin(q / .3 * Math.PI)]); }
    else if (t === GAS) lamps.push([x + .5, y + .5, .9, '#a8ff3a', .2 + Math.sin(time * 3 + x) * .07]);
  }
  if (P.drill) drawCut(P.drill);
  for (const p of parts) { const a = Math.min(1, p.t * 3); if (p.smoke) glow(p.x * T, p.y * T, p.r * T * 1.5, p.col, a * .45); else { g.globalAlpha = a; g.fillStyle = p.col; const s = p.r * T * 1.25; g.save(); g.translate(p.x * T, p.y * T); g.rotate(p.a || 0); g.beginPath(); g.moveTo(-s, -s * .4); g.lineTo(s * .2, -s); g.lineTo(s, s * .2); g.lineTo(-s * .2, s * .9); g.fill(); g.restore(); } } g.globalAlpha = 1;
  if (!P.dead) drawPod(); if (oy > -T) drawGrass(x0, x1);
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
  g.setTransform(DPR, 0, 0, DPR, 0, 0); const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .5, VW / 2, VH / 2, Math.hypot(VW, VH) * .56); vg.addColorStop(0, 'rgba(0,0,10,0)'); vg.addColorStop(1, 'rgba(0,0,10,.38)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  if (P.heat > 0 || P.hurt > 0) { const v = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .65); v.addColorStop(0, 'rgba(255,70,20,0)'); v.addColorStop(1, `rgba(255,70,20,${clamp(P.heat * .15 + .2 + P.hurt + Math.sin(time * 5) * .06, 0, .7)})`); g.fillStyle = v; g.fillRect(0, 0, VW, VH); }
  if (stick.on) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(stick.x, stick.y, 48, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(stick.x + stick.dx * 48, stick.y + stick.dy * 48, 21, 0, 7); g.fill(); }
}
