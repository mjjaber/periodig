'use strict';
/* The purpose of the game: build the rocket Mendeleev and bring the crew home. Also daily goals, gifts, the drone Dot, treasures, paints. */
const CREW = { fox: ['Captain Ruby', 0], bear: ['Cobalt, engineer', 1], rabbit: ['Dr. Argon, medic', 2], cat: ['Neon, pilot', 3] };
/* need: lab products or raw elements. The last step is a game invention; the other notes are real chemistry. */
const PARTS = [
  { name: 'Launch pad', need: [['SiO2', 2], ['CaO', 2]], why: 'Lime and silica, heated together, make cement.', who: 'fox', say: 'We can see your pad from orbit! It looks tiny. Our own ship is broken, so you are our ride home.' },
  { name: 'Engine', need: [['Cu3Sn', 1], ['TiN', 2]], why: 'Copper alloys carry heat away from the flame. Titanium nitride resists wear.', who: 'cat', say: 'An engine! I will teach you the pilot’s rule: point the hot end down.' },
  { name: 'Fuel tank', need: [['Fe6Cr2Ni', 2]], why: 'Stainless steel gets stronger in deep cold, so some real rockets use it for tanks.', who: 'bear', say: 'Good steel. I knocked on our wall to celebrate. The captain asked me not to do that again.' },
  { name: 'Flight computer', need: [['GaAs', 1], ['GaN', 2]], why: 'Gallium arsenide chips and solar cells cope well with radiation in space.', who: 'cat', say: 'It already beat me at chess. I like it.' },
  { name: 'Crew cabin', need: [['Bi2Te3', 1], ['CsI', 2]], why: 'Bismuth telluride heats or cools with electricity. Caesium iodide warns of radiation.', who: 'rabbit', say: 'Four seats, four windows. I packed the carrots first. Then the medicine.' },
  { name: 'Heat shield nose', need: [['HfC', 2], ['TaC', 2]], why: 'Both carbides stay solid near 3800 °C. The air in front of a returning ship glows with heat.', who: 'fox', say: 'Coming home is the hot part. Now I will sleep better.' },
  { name: 'Nuclear boosters', need: [['UO2', 2], ['W3Re', 1]], why: 'Engines heated by uranium fuel were tested on the ground in the 1960s.', who: 'bear', say: 'Those green windows are not really needed. But they look very good.' },
  { name: 'Deep space beacon', need: [['PuO2', 1], ['AmO2', 1]], why: 'The heat of plutonium still powers the Voyager probes, launched in 1977.', who: 'cat', say: 'Loud and clear! I can hear the beacon. Three pings, then a pause. It sounds like a heartbeat.' },
  { name: 'Landing fins', need: [['Cm', 3], ['Cf', 2]], why: 'Curium helped rovers read the rocks of Mars. Neutrons from californium can find hidden water.', who: 'rabbit', say: 'We watered our last plant today. Please hurry, but be careful. In that order.' },
  { name: 'Star heart', need: [['Cn', 2], ['Og', 1]], why: 'Real copernicium and oganesson last seconds or less. In this story, they light the engine.', who: 'fox', say: 'You went to the bottom of the world for us. We are packed. Light it up.' }
];
const PAINTS = [['Iron red', ''], ['Copper green', '#1fb88a'], ['Cobalt blue', '#2a6cff'], ['Cadmium orange', '#ff8a1a'], ['Manganese violet', '#9a4cff'], ['Neon pink', '#ff3f9a'], ['Carbon black', 'black'], ['Uranium lime', '#7ae000'], ['Sulfur yellow', '#ffd800'], ['Ice cyan', '#18b8f0'], ['Rainbow', 'rainbow']];
const RELICS = [
  ['Ammonite', 'A sea animal related to squid. Ammonites died out with the big dinosaurs, 66 million years ago.'],
  ['Trilobite', 'One of the first animals with complex eyes. Its lenses were made of calcite, a mineral.'],
  ['Fly in amber', 'Tree resin that hardened over millions of years, with an insect trapped inside.'],
  ['Tyrannosaurus tooth', 'As long as a banana. It is coated with the same kind of mineral as your teeth.'],
  ['Amethyst geode', 'Quartz that grew inside a hollow rock. Traces of iron and natural radiation make it purple.'],
  ['Iron meteorite', 'A piece of the metal core of a small world that broke apart. It is mostly iron and nickel.'],
  ['Obsidian', 'Lava that cooled too fast to grow crystals. It is natural glass, sharper than steel.'],
  ['Stromatolite', 'Layers of rock built by microbes. The oldest are about 3.5 billion years old.'],
  ['Pallasite', 'A rare meteorite: green olivine crystals set in metal.'],
  ['Ancient zircon', 'Crystals like this are the oldest known pieces of Earth, up to 4.4 billion years old.']
];
const RELIC_BONUS = .03;

const Mission = (() => {
  const count = b => { let n = 0; while (b) { n += b & 1; b >>= 1; } return n; };
  const relicCount = () => count(S.relics), worth = v => Math.round(v * (1 + RELIC_BONUS * relicCount()));
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
  const have = k => REC[k] ? S.made[k] || 0 : (S.cargo[k] || 0) + (S.store[k] || 0);
  const nameOf = k => REC[k] ? REC[k].name : EL[k].name;
  const part = () => PARTS[S.parts], partReady = () => !!part() && part().need.every(([k, n]) => have(k) >= n);
  const partPay = i => LAYER_VALUE[i] * 25;
  const spend = (k, n) => { if (REC[k]) return void (S.made[k] -= n); const a = Math.min(n, S.store[k] || 0); if (a) S.store[k] -= a; if (n > a) S.cargo[k] -= n - a; for (const b of [S.store, S.cargo]) if (!b[k]) delete b[k]; };
  function fit() {
    const p = part(); if (!p || !partReady()) return null; const pay = partPay(S.parts);
    for (const [k, n] of p.need) spend(k, n);
    S.parts++; S.money += pay; return { p, pay, paint: S.parts };
  }

  /* ----- three goals each day. They depend on the date and on how deep the player had been that morning. ----- */
  const pay = () => LAYER_VALUE[S.dl] * 12;
  let cache = null, cacheKey = '';
  function newDay() { const d = today(); if (S.day === d) return; Object.assign(S, { day: d, dl: rowLayer(S.best), g0: 0, g1: 0, g2: 0, c0: 0, c1: 0, c2: 0, cb: 0 }); }
  function goals() {
    newDay(); const key = S.day + '/' + S.dl; if (key === cacheKey) return cache; const R = rng(S.day * 7919 + S.dl * 13), one = a => a[R() * a.length | 0], L = S.dl, v = LAYER_VALUE[L];
    const e = one([...LAYERS[Math.max(0, L - 1)].els, ...LAYERS[L].els].filter(s => EL[s].layer < L || L === 0 || LAYERS[L].els.indexOf(s) < 8)), n = 3 + (R() * 3 | 0), deep = LAYERS[L].start + 12;
    cacheKey = key; return cache = [{ kind: 'el', el: e, n, text: `Dig up ${n} ${EL[e].name.toLowerCase()}`, hint: 'Found in: ' + LAYERS[EL[e].layer].name.toLowerCase() },
      one([{ kind: 'make', n: 3, text: 'Make 3 lab products', hint: 'Any product counts' }, { kind: 'dig', n: 30, text: 'Dig up 30 elements', hint: 'Any element counts' }, { kind: 'sell', n: v * 40, text: 'Sell for $' + (v * 40).toLocaleString('en-US'), hint: 'Sell at the depot' }, { kind: 'cure', n: 2, text: 'Clear 2 mine hazards', hint: 'Use lab products in the mine' }]),
      one([{ kind: 'chain', n: 6, text: 'Get a chain of 6', hint: 'Dig up elements quickly, one after another' }, { kind: 'depth', n: deep * M_PER_ROW, text: `Go down to ${(deep * M_PER_ROW).toLocaleString('en-US')} m`, hint: LAYERS[L].name }, ...(L >= Demons.HOME ? [{ kind: 'demon', n: 2, text: 'Escape or shoot 2 demons', hint: 'They live in magma basalt and below' }] : [])])];
  }
  function track(kind, n = 1, el) {
    goals().forEach((g, i) => { if (g.kind !== kind || g.el && g.el !== el) return; const k = 'g' + i, was = S[k]; if (was >= g.n) return; S[k] = Math.min(g.n, kind === 'chain' || kind === 'depth' ? Math.max(was, n) : was + n); if (S[k] >= g.n) { ui.toast('Goal done: ' + g.text); sfx.find(); } });
  }
  const claimable = () => goals().filter((g, i) => S['g' + i] >= g.n && !S['c' + i]).length + (S.c0 && S.c1 && S.c2 && !S.cb ? 1 : 0);
  function claim(i) { const g = goals()[i]; if (S['g' + i] < g.n || S['c' + i]) return 0; S['c' + i] = 1; S.money += pay(); return pay(); }

  /* ----- one gift a day. A missed day costs nothing: the next gift simply waits. ----- */
  const GIFTS = [['cash', 10], ['patch', 2], ['cell', 2], ['blast', 2], ['cash', 25], ['warp', 1], ['cash', 60]];
  const giftReady = () => S.gday !== today();
  const giftText = ([k, n], L = rowLayer(S.best)) => k === 'cash' ? '$' + (LAYER_VALUE[L] * n).toLocaleString('en-US') : `${n} × ${ITEMS[k].name.toLowerCase()}`;
  function openGift() { if (!giftReady()) return null; const g = GIFTS[S.gifts % 7], text = giftText(g); if (g[0] === 'cash') S.money += LAYER_VALUE[rowLayer(S.best)] * g[1]; else S.items[g[0]] += g[1]; S.gday = today(); S.gifts++; return text; }

  /* ----- Dot, the drone, digs while the player is away: only known elements, one layer above the deepest, ten hours at most ----- */
  const droneRate = () => S.parts ? 3 + S.parts : 0, CAP = 10;
  function away(now = Date.now()) {
    const h = clamp((now - S.seenAt) / 36e5, 0, CAP), top = Math.max(0, rowLayer(S.best) - 1), pool = ELS.filter(e => S.seen[e.s] && e.layer <= top); if (!S.seenAt || !droneRate() || h < 1 / 6 || !pool.length) return null;
    const got = {}; let n = Math.floor(h * droneRate()); if (!n) return null; for (let i = 0; i < n; i++) { const e = pool[Math.random() * pool.length | 0]; got[e.s] = (got[e.s] || 0) + 1; S.store[e.s] = (S.store[e.s] || 0) + 1; } S.seenAt = now; return { got, n, h };
  }

  /* ----- chests and treasures in the rock ----- */
  function chest(layer, x, y) {
    const r = Math.random(); burst(x, y, ['#ffd23a', '#fff2b0', '#ff9a3a'], 46, 5, true); shake = Math.max(shake, .15); sfx.make();
    if (r < .5) { const m = LAYER_VALUE[layer] * (12 + Math.random() * 14 | 0); S.money += m; say('+$' + m.toLocaleString('en-US'), x, y, '#ffe27a'); return ui.toast('Treasure chest: $' + m.toLocaleString('en-US')); }
    if (r < .78) { const k = ['patch', 'cell', 'blast', 'warp'][Math.random() * 4 | 0], n = k === 'warp' ? 1 : 2; S.items[k] += n; say(`+${n} ${ITEMS[k].name.toLowerCase()}`, x, y, '#ffe27a'); return ui.toast(`Treasure chest: ${n} × ${ITEMS[k].name.toLowerCase()}`); }
    const L = Math.min(9, layer + 1), e = EL[LAYERS[L].els[Math.random() * 8 | 0]]; S.store[e.s] = (S.store[e.s] || 0) + 2; say('+2 ' + e.name, x, y, e.col); ui.toast(`Treasure chest: 2 ${e.name.toLowerCase()}, sent to lab storage`); if (!S.seen[e.s]) { S.seen[e.s] = 2; ui.found(e); }
  }
  function relic(i, x, y) { S.relics |= 1 << i; burst(x, y, ['#8ff0ff', '#fff', '#c79bff'], 60, 6, true); sfx.make(); ui.relic(i); }
  /* First part of the game's advice, in one line, for the goal button. */
  function next() {
    if (S.parts >= PARTS.length) return S.launched ? ['The crew is home', claimable() || giftReady() ? 'A reward is waiting' : 'See today’s goals'] : ['The rocket is ready', 'Press to launch'];
    if (!S.parts && S.trips < 1) return ['Bring the crew home', 'Dig, then come back up']; const p = part(); if (partReady()) return [p.name, 'Ready to fit!'];
    return [p.name, p.need.filter(([k, n]) => have(k) < n).map(([k, n]) => `${n - have(k)} ${nameOf(k).toLowerCase()}`).join(', ')];
  }
  return { relicCount, worth, today, have, spend, nameOf, part, partReady, partPay, fit, goals, track, claimable, claim, pay, GIFTS, giftReady, giftText, openGift, droneRate, CAP, away, chest, relic, next, newDay };
})();
