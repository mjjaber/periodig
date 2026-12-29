'use strict';
/* node tools/check.js : ground contact at several screen speeds, doors, concrete after old saves, melodies. */
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const el = () => ({ getContext: () => ({}), addEventListener() {}, style: {} }), opened = [];
const box = { console, Math, performance, setTimeout() {}, atob, btoa, matchMedia: () => ({ matches: false }), addEventListener() {}, document: { getElementById: el, createElement: el, addEventListener() {} }, localStorage: {}, opened };
vm.createContext(box); vm.runInContext(['data', 'hazards', 'mission', 'game', 'music'].map(f => fs.readFileSync(`${dir}/${f}.js`, 'utf8')).join('\n') + `
;const ui = { toast() {}, found() {}, home() {}, hud() {}, saved() {}, relic() {}, rescued() {}, open(k) { opened.push(k); paused = true; } };
function run(hz, secs, f) { let bad = 0, n = 0; const N = hz * secs; for (let i = 0; i < N; i++) { f && f(i / hz); let dt = 1 / hz * (.85 + Math.random() * .3); while (dt > 0) { const d = Math.min(dt, 1 / 60); step(d); dt -= d; } n++; if (!P.ground) bad++; } return bad / n; }
globalThis.R = { newGame, run, load, saveText, set(x, y) { S.x = x; S.y = y; resetPod(); P.ground = true; }, P, input, S: () => S, at, tiles: () => tiles, dug: () => dug, ORE, stat, useItem, W, SLAB, SITES, HH, PAD, resume() { paused = false; }, Hazards, HAZ, HAZ_KEYS, REC, LAYERS, DEPTH, RELIC, CHEST };`, box);
const R = box.R, ok = (n, v, x = '') => { console.log((v ? 'pass ' : 'FAIL ') + n, x); if (!v) process.exitCode = 1; }; R.newGame();
for (const hz of [30, 60, 90, 120, 144, 240]) { R.set(R.PAD, -R.HH); const b = R.run(hz, 5); ok(`on the ground all the time at ${hz} Hz`, b === 0, (b * 100).toFixed(1) + '% of frames off'); }
for (const s of R.SITES) for (const dir of [-1, 1]) { opened.length = 0; R.resume(); R.set(s.x + s.door - dir * 1.2, -R.HH); R.input.x = dir; for (let i = 0; i < 200 && !opened.length; i++) R.run(120, 1 / 120); const at = R.S().x; R.input.x = 0; R.resume(); R.run(120, 2); const again = opened.length; ok(`door ${s.id} from ${dir > 0 ? 'left' : 'right'}`, opened[0] === s.id && again === 1, `x ${at.toFixed(2)}, door ${(s.x + s.door).toFixed(2)}`); }
opened.length = 0; R.resume(); R.set(R.PAD, -R.HH); R.input.x = 1; R.run(60, .55); R.input.x = 0; ok('pad to the first dig spot passes no door', !opened.length && R.at(Math.floor(R.S().x), 0) !== R.SLAB, 'x ' + R.S().x.toFixed(2));
R.dug().fill(1, 0, R.W); R.load(R.saveText()); ok('concrete is back after a save with old holes', R.SITES.every(s => { for (let x = Math.floor(s.x) - 1; x < s.x + s.w; x++) if (R.at(x, 0) !== R.SLAB) return false; return true; }));
{ // a full pod digs soil and leaves elements alone, also with a blast charge
  R.newGame(); R.resume(); const w = R.W, y = 20, room = R.stat('cargo'); for (let x = 5; x < 16; x++) for (let r = y - 3; r < y + 8; r++) R.tiles()[r * w + x] = 1; R.tiles()[y * w + 10] = 0; const ore = (y + 2) * w + 10; R.tiles()[ore] = R.ORE + 26; R.S().cargo = { H: room }; R.set(10.5, y + 1 - R.HH); R.input.y = 1; R.run(60, 4);
  ok('full pod digs soil and stops at an element', R.at(10, y + 1) === 0 && R.tiles()[ore] === R.ORE + 26 && R.S().cargo.H === room && !R.S().cargo.Fe); R.input.y = 0; R.useItem('blast'); ok('blast charge spares elements when full', R.tiles()[ore] === R.ORE + 26 && R.at(9, y + 1) === 0);
  R.S().cargo = { H: room - 1 }; R.input.y = 1; R.run(60, 3); R.input.y = 0; ok('with room it takes the element', R.S().cargo.Fe === 1); }

{ // hazards: they exist, drills and wrong products do nothing, every cure works once, and a save keeps the cleared tiles
  const n = {}; let relics = 0, seeds = 6; for (let i = 0; i < seeds; i++) { R.newGame(); const t = R.tiles(); for (let k = 0; k < R.W * R.DEPTH; k++) { n[t[k]] = (n[t[k]] || 0) + 1; if (t[k] === R.RELIC) relics++; } }
  ok('hazards are in the mine and no treasure is lost', [8, 9, 10].every(t => n[t] / seeds > 20) && relics === seeds * 10, `per mine: ice ${n[8] / seeds | 0}, acid ${n[9] / seeds | 0}, hot rock ${n[10] / seeds | 0}, chests ${n[6] / seeds | 0}`);
  for (const h of R.HAZ_KEYS) for (const c of Object.keys(R.HAZ[h].cure)) {
    R.newGame(); R.resume(); const w = R.W, y = 200, t = R.tiles(); for (let a = 5; a < 16; a++) for (let b = y - 5; b < y + 6; b++) t[b * w + a] = 1; t[y * w + 10] = 0; for (const a of [9, 10, 11]) t[(y + 1) * w + a] = R.HAZ[h].tile; const S = R.S(); S.up.cool = 5; S.up.hull = 7; S.hull = 1000; S.up.drill = 5; R.set(10.5, y + 1 - R.HH); R.input.y = 0; R.run(60, .3);
    const wrong = Object.keys(R.REC).find(k => !R.HAZ[h].cure[k]); S.made = { [wrong]: 1, [c]: 2 }; if (h === 'ice' || h === 'acid' || h === 'hot') { R.input.y = 1; R.run(60, 1); R.input.y = 0; } const safe = R.at(10, y + 1) === R.HAZ[h].tile, no = R.Hazards.use(wrong), yes = R.Hazards.use(c); const gone = [9, 10, 11].every(a => R.at(a, y + 1) === 0);
    R.load(R.saveText()); ok(`${c} clears ${h}`, safe && !no && S.made[wrong] === 1 && yes && yes.first && gone && R.S().made[c] === 1 && R.Hazards.tested(h, c) && R.at(9, y + 1) === 0);
  } R.newGame(); }
