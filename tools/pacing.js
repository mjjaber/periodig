'use strict';
/* Simulated player for balance work: node tools/pacing.js [seeds]
   Mines the real generated world cell by cell with the game's own timings. A human is slower, so HUMAN and SHOP add time. */
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const el = () => ({ getContext: () => ({}), addEventListener() {}, style: {} });
const box = { console, Math, performance, setTimeout() {}, atob, btoa, matchMedia: () => ({ matches: false }), addEventListener() {}, document: { getElementById: el, createElement: el, addEventListener() {} }, localStorage: {} };
vm.createContext(box);
vm.runInContext(fs.readFileSync(dir + '/data.js', 'utf8') + '\n' + fs.readFileSync(dir + '/hazards.js', 'utf8') + '\n' + fs.readFileSync(dir + '/demons.js', 'utf8') + '\n' + fs.readFileSync(dir + '/mission.js', 'utf8') + '\n' + fs.readFileSync(dir + '/game.js', 'utf8') + `
;const ui = { toast() {}, found() {}, home() {}, hud() {}, saved() {}, relic() {}, demon() {} };
globalThis.G = { newGame, stat, at, rowLayer, get S() { return S; }, get tiles() { return tiles; }, get dug() { return dug; }, UPGRADES, LAYERS, REC, RECIPES, EL, ELS, JOBS, W, DEPTH,
  digTime: gap => typeof digSeconds === 'function' ? digSeconds(gap) : clamp(.42 * 1.65 ** gap, .16, 2), DRAIN: typeof DRAIN === 'object' ? DRAIN : { drill: 1.6, fly: 2, drive: 1.1, idle: .4 } };`, box);
const G = box.G, HUMAN = 1.35, SHOP = 30, CAP = 12 * 3600;
function play(crafts, seed) {
  let s = seed; const rnd = Math.random; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; G.newGame(); const S = G.S; S.quiz = 0;
  let t = 0, trips = 0; const reach = {}, buys = [], ends = {}, tripLog = []; const jobs = { n: 0 };
  while (t < CAP && !(9 in reach)) {
    const lv = S.up.drill, goal = Math.min(9, lv + (S.up.cool >= lv ? 1 : 0), S.up.cool + 1), L = G.LAYERS[goal], top = G.stat('engine'); if (!(goal in reach)) { reach[goal] = t; if (goal === 9) break; }
    // which ores matter now: needed for next upgrades, otherwise any
    let x = trips < 6 ? [14, 30, 13, 31, 12, 29][trips] : (Math.random() < .5 ? 1 + Math.random() * 14 | 0 : 39 + Math.random() * 16 | 0), y = 0, c = G.stat('battery'), time = 0, n = 0, haul = 0, end = 'bottom', side = trips % 2 ? 1 : -1, turns = 0, floor = G.LAYERS[goal].start + 8 + Math.random() * 46 | 0;
    const D = G.DRAIN, spend = (sec, d) => { time += sec * HUMAN; c -= sec * HUMAN * d; };
    const back = () => y / top * HUMAN * D.fly * 1.25;
    const enter = (nx, ny, down) => { if (rough(G.at(nx, ny))) { spend(1.5, D.drive); G.tiles[ny * G.W + nx] = 1; } const T = G.at(nx, ny); if (T === 0) spend(down ? 1 / Math.min(10, 15) : 1 / (top * .85), down ? D.idle : D.drive); else { spend(G.digTime(G.rowLayer(ny) + 1 - G.stat('drill')), D.drill); G.tiles[ny * G.W + nx] = 0; if (T > 10) { const e = G.ELS[T - 11]; if (n < G.stat('cargo')) { S.cargo[e.s] = (S.cargo[e.s] || 0) + 1; S.seen[e.s] = 1; n++; haul += e.val; } } } x = nx; y = ny; };
    const deep = G.LAYERS[goal].start + 3, bad = T => T === 5 || T > 7 && T < 11; const rough = T => T >= 2 && T <= 4;
    for (let guard = 0; guard < 4000; guard++) {
      if (c < back() * 1.15 + 6) { end = 'battery'; break; } if (n >= G.stat('cargo')) { end = 'cargo'; break; }
      const near = y >= deep || G.stat('cargo') - n > 6 && y > 0; const r = Math.floor(G.stat('lamp') * 1.1); let go = 0;
      if (y > 0 && near) for (let d = 1; d <= r && !go; d++) for (const q of [1, -1]) { const T = G.at(x + q * d, y); if (T > 10 && (y >= deep || n < 3)) { let ok = true; for (let k = 1; k < d; k++) if (bad(G.at(x + q * k, y))) ok = false; if (ok) { go = q; break; } } }
      if (go) { enter(x + go, y); continue; }
      if (y + 1 >= G.DEPTH) break; if (bad(G.at(x, y + 1))) { const q = x > 2 && !bad(G.at(x - 1, y)) ? -1 : 1; if (bad(G.at(x + q, y)) || x + q < 0 || x + q >= G.W) { end = 'blocked'; break; } enter(x + q, y); if (bad(G.at(x, y + 1))) enter(Math.min(G.W - 1, Math.max(0, x + q)), y); continue; }
      const l = G.rowLayer(y + 1); if (l > goal || y > floor) { if (x + side < 1 || x + side > G.W - 2) { side = -side; if (++turns > 1) { end = 'limit'; break; } } enter(x + side, y); continue; } enter(x, y + 1, true);
    }
    spend(y / top * 1.25, D.fly); t += time + SHOP; trips++; ends[end] = (ends[end] || 0) + 1; tripLog.push([goal, time, haul, end]);
    // surface: store, then craft, sell and upgrade
    for (const k in S.cargo) S.store[k] = (S.store[k] || 0) + S.cargo[k]; S.cargo = {};
    for (let more = true; more;) {
      more = false; const want = {}; const next = Object.entries(G.UPGRADES).map(([k, u]) => [k, u.lv[S.up[k] + 1]]).filter(v => v[1]);
      for (const [, v] of next) if (v[3] && !S.made[v[3]]) for (const [e, q] of Object.entries(G.REC[v[3]].comp)) want[e] = (want[e] || 0) + q;
      const j = G.JOBS[S.job]; if (crafts && j && G.REC[j[0]]) for (const [e, q] of Object.entries(G.REC[j[0]].comp)) want[e] = (want[e] || 0) + q * j[1];
      const craft = r => { if (Object.entries(r.comp).some(([e, q]) => (S.store[e] || 0) < q)) return false; for (const [e, q] of Object.entries(r.comp)) S.store[e] -= q; S.made[r.key] = (S.made[r.key] || 0) + 1; if (!S.known[r.key]) { S.known[r.key] = 1; S.money += r.val * .5; } return true; };
      for (const [, v] of next) if (v[3] && !S.made[v[3]]) craft(G.REC[v[3]]);
      if (crafts && j && G.REC[j[0]]) { while ((S.made[j[0]] || 0) < j[1] && craft(G.REC[j[0]])); if ((S.made[j[0]] || 0) >= j[1]) { S.made[j[0]] -= j[1]; S.money += j[4]; S.job++; jobs.n++; jobs[j[0]] = t; more = true; } }
      if (crafts) for (const r of [...G.RECIPES].sort((a, b) => b.val - a.val)) { const spare = Object.entries(r.comp).every(([e, q]) => (S.store[e] || 0) - (want[e] || 0) >= q); if (spare && (S.known[r.key] || Math.random() < .35)) { while (Object.entries(r.comp).every(([e, q]) => (S.store[e] || 0) - (want[e] || 0) >= q)) { craft(r); S.made[r.key]--; S.money += r.val; } } }
      for (const e in S.store) { const x2 = Math.max(0, S.store[e] - (want[e] || 0) - (crafts && G.EL[e].val < 60 ? 12 : 0)); S.money += x2 * G.EL[e].val; S.store[e] -= x2; }
      // buy: drill and heat shield first, then the cheapest
      const order = next.sort((a, b) => a[1][1] * ({ drill: .5, cool: .6 }[a[0]] || 1) - b[1][1] * ({ drill: .5, cool: .6 }[b[0]] || 1));
      for (const [k, v] of order) { if (S.money < v[1]) continue; if (v[3] && !S.made[v[3]]) { const lack = Object.entries(G.REC[v[3]].comp).filter(([e, q]) => (S.store[e] || 0) < q); const bill = lack.reduce((a, [e, q]) => a + (S.seen[e] ? (q - (S.store[e] || 0)) * G.EL[e].val * 6 : Infinity), 0); if (bill + v[1] > S.money) continue; for (const [e, q] of lack) S.store[e] = q; S.money -= bill; craft(G.REC[v[3]]); } S.money -= v[1]; if (v[3]) S.made[v[3]]--; S.up[k]++; buys.push([k + S.up[k], Math.round(t / 60), trips]); more = true; break; }
    }
  }
  Math.random = rnd; return { t, trips, reach, buys, ends, tripLog, up: { ...S.up }, jobs };
}
const seeds = +process.argv[2] || 6;
for (const crafts of [false, true]) {
  const runs = Array.from({ length: seeds }, (_, i) => play(crafts, 1234 + i * 777)), med = a => a.sort((x, y) => x - y)[a.length >> 1];
  console.log(`\n${crafts ? 'CRAFTS' : 'SELLS RAW'}: median ${Math.round(med(runs.map(r => r.t)) / 60)} min, ${med(runs.map(r => r.trips))} trips, finished ${runs.filter(r => 9 in r.reach).length}/${seeds}`);
  console.log(' layer | mining it from (min) | min spent per layer | trip s | haul $ | trips ended by'); let prev = 0;
  for (let l = 0; l < 10; l++) { const at = med(runs.map(r => (r.reach[l] ?? r.reach[l + 1] ?? 59940) / 60)), tr = runs.flatMap(r => r.tripLog.filter(x => x[0] === l)), e = {}; tr.forEach(x => e[x[3]] = (e[x[3]] || 0) + 1); const nx = l < 9 ? med(runs.map(r => (r.reach[l + 1] ?? 59940) / 60)) : 0; console.log('  ', l, '|', at.toFixed(0).padStart(4), '|', (nx ? nx - at : 0).toFixed(0).padStart(4), '|', tr.length ? Math.round(med(tr.map(x => x[1]))) : '-', '|', tr.length ? Math.round(med(tr.map(x => x[2]))) : '-', '|', JSON.stringify(e)); }
  console.log(' final upgrades', JSON.stringify(runs[0].up), 'jobs', runs.map(r => r.jobs.n).join());
  console.log(' buys', runs[0].buys.map(b => b[0] + '@' + b[1]).join(' '));
}
