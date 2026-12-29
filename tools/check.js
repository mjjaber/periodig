'use strict';
/* node tools/check.js : ground contact at several screen speeds, doors, concrete after old saves, melodies. */
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const el = () => ({ getContext: () => ({}), addEventListener() {}, style: {} }), opened = [];
const box = { console, Math, performance, setTimeout() {}, atob, btoa, matchMedia: () => ({ matches: false }), addEventListener() {}, document: { getElementById: el, createElement: el, addEventListener() {} }, localStorage: {}, opened };
vm.createContext(box); vm.runInContext(['data', 'mission', 'game', 'music'].map(f => fs.readFileSync(`${dir}/${f}.js`, 'utf8')).join('\n') + `
;const ui = { toast() {}, found() {}, home() {}, hud() {}, saved() {}, relic() {}, rescued() {}, open(k) { opened.push(k); paused = true; } };
function run(hz, secs, f) { let bad = 0, n = 0; const N = hz * secs; for (let i = 0; i < N; i++) { f && f(i / hz); let dt = 1 / hz * (.85 + Math.random() * .3); while (dt > 0) { const d = Math.min(dt, 1 / 60); step(d); dt -= d; } n++; if (!P.ground) bad++; } return bad / n; }
globalThis.R = { newGame, run, load, saveText, set(x, y) { S.x = x; S.y = y; resetPod(); P.ground = true; }, P, input, S: () => S, at, tiles: () => tiles, dug: () => dug, ORE, stat, useItem, W, SLAB, SITES, HH, PAD, resume() { paused = false; } };`, box);
const R = box.R, ok = (n, v, x = '') => { console.log((v ? 'pass ' : 'FAIL ') + n, x); if (!v) process.exitCode = 1; }; R.newGame();
for (const hz of [30, 60, 90, 120, 144, 240]) { R.set(R.PAD, -R.HH); const b = R.run(hz, 5); ok(`on the ground all the time at ${hz} Hz`, b === 0, (b * 100).toFixed(1) + '% of frames off'); }
for (const s of R.SITES) for (const dir of [-1, 1]) { opened.length = 0; R.resume(); R.set(s.x + s.door - dir * 1.2, -R.HH); R.input.x = dir; for (let i = 0; i < 200 && !opened.length; i++) R.run(120, 1 / 120); const at = R.S().x; R.input.x = 0; R.resume(); R.run(120, 2); const again = opened.length; ok(`door ${s.id} from ${dir > 0 ? 'left' : 'right'}`, opened[0] === s.id && again === 1, `x ${at.toFixed(2)}, door ${(s.x + s.door).toFixed(2)}`); }
opened.length = 0; R.resume(); R.set(R.PAD, -R.HH); R.input.x = 1; R.run(60, .55); R.input.x = 0; ok('pad to the first dig spot passes no door', !opened.length && R.at(Math.floor(R.S().x), 0) !== R.SLAB, 'x ' + R.S().x.toFixed(2));
R.dug().fill(1, 0, R.W); R.load(R.saveText()); ok('concrete is back after a save with old holes', R.SITES.every(s => { for (let x = Math.floor(s.x) - 1; x < s.x + s.w; x++) if (R.at(x, 0) !== R.SLAB) return false; return true; }));
{ // a full pod digs soil and leaves elements alone, also with a blast charge
  R.newGame(); R.resume(); const w = R.W, y = 20, room = R.stat('cargo'); for (let x = 5; x < 16; x++) for (let r = y - 3; r < y + 8; r++) R.tiles()[r * w + x] = 1; R.tiles()[y * w + 10] = 0; const ore = (y + 2) * w + 10; R.tiles()[ore] = R.ORE + 26; R.S().cargo = { H: room }; R.set(10.5, y + 1 - R.HH); R.input.y = 1; R.run(60, 4);
  ok('full pod digs soil and stops at an element', R.at(10, y + 1) === 0 && R.tiles()[ore] === R.ORE + 26 && R.S().cargo.H === room && !R.S().cargo.Fe); R.input.y = 0; R.useItem('blast'); ok('blast charge spares elements when full', R.tiles()[ore] === R.ORE + 26 && R.at(9, y + 1) === 0);
  R.S().cargo = { H: room - 1 }; R.input.y = 1; R.run(60, 3); R.input.y = 0; ok('with room it takes the element', R.S().cargo.Fe === 1); }
