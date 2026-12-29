'use strict';
/* Mine hazards and the lab products that clear them. Loaded after data.js and before game.js.
   cure: product key -> what really happens. The order of all cures fixes the bits in S.tests, so add new ones only at the end of the list. */
const HAZ = {
  ice: { tile: 8, name: 'Ice wall', col: '#a8e6ff', what: 'The drill slips on this ice.', ask: 'What do people put on icy roads in winter?', cure: {
    NaCl: 'Salt gets between water molecules, so they cannot line up as ice. Salty ice melts below 0 °C.', KCl: 'Potassium chloride also lowers the freezing point. Some towns use it because it is gentler on plants.', C2H6O: 'Alcohol mixes with water and lowers its freezing point. Many de-icing sprays use it.' } },
  acid: { tile: 9, name: 'Acid pool', col: '#b6ff2a', what: 'Hydrochloric acid. It eats metal, so do not park on it.', ask: 'Which kind of product cancels an acid?', cure: {
    NaHCO3: 'NaHCO₃ + HCl → NaCl + H₂O + CO₂. The acid becomes salty water, and the fizz is carbon dioxide.', CaCO3: 'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂. Limestone fizzes in acid. Geologists use this to identify it.', CaO: 'CaO + 2 HCl → CaCl₂ + H₂O. Quicklime is a strong base. Farmers use lime on acidic soil.', MgO: 'MgO + 2 HCl → MgCl₂ + H₂O. Magnesia is a base, and some stomach tablets contain it.', NH3: 'NH₃ + HCl → NH₄Cl. Ammonia takes the hydrogen ion and forms a harmless salt.' } },
  gas: { tile: 4, name: 'Methane pocket', col: '#d8ff8a', what: 'One spark from the drill and it explodes.', ask: 'Fire needs oxygen. Which gas can push the oxygen away?', cure: {
    CO2: 'Methane burns only with oxygen. Carbon dioxide pushes the air out, so a spark does nothing. Some fire extinguishers work this way.' } },
  lava: { tile: 3, name: 'Lava', col: '#ff9a4a', what: 'Molten rock at about 1100 °C.', ask: 'What cools things fast and turns to steam?', cure: {
    H2O: 'Water takes a lot of heat when it boils away. In 1973, Icelanders sprayed seawater on lava for months and saved a harbour.' } },
  hot: { tile: 10, name: 'Hot rock', col: '#7a9aff', what: 'It gives off radiation. Keep your distance.', ask: 'Which heavy or neutron-catching product makes a good shield?', cure: {
    BaSO4: 'Barium atoms are heavy, so they absorb gamma rays. Barite is mixed into the concrete of radiation rooms.', B4C: 'Boron catches neutrons very well. Reactors use boron carbide in their control rods.', PbO2: 'Lead atoms are heavy and packed with electrons, so they absorb gamma rays.', WC: 'Tungsten is denser than lead. Tungsten carbide can shield against gamma rays.' } }
};
const HAZ_KEYS = Object.keys(HAZ), TESTS = HAZ_KEYS.flatMap(h => Object.keys(HAZ[h].cure).map(k => h + ':' + k));
const HAZ_OF = {}; HAZ_KEYS.forEach((h, i) => { HAZ[h].i = i; HAZ_OF[HAZ[h].tile] = h; });

const Hazards = (() => {
  const tested = (h, k) => S.tests >> TESTS.indexOf(h + ':' + k) & 1, count = () => TESTS.filter((_, i) => S.tests >> i & 1).length;
  /* The cheapest product that the player owns and already knows to work. */
  const ready = h => Object.keys(HAZ[h].cure).filter(k => S.made[k] && tested(h, k)).sort((a, b) => REC[a].val - REC[b].val)[0];
  const forProduct = k => HAZ_KEYS.filter(h => HAZ[h].cure[k]);

  /* Vaults: ice around ore, ore under acid, and ore around hot rock. Made with their own random numbers after everything else, so older saves keep their veins. */
  function build() {
    const R = rng(S.seed ^ 0x7e11a), put = (x, y, t) => { tiles[y * W + x] = t; };
    const place = (L, w, h, f) => {
      for (let n = 0; n < 40; n++) {
        const x = 2 + (R() * (W - w - 4) | 0), y = L.start + 4 + (R() * (L.rows - h - 6) | 0); let bad = L.i === 0 && (y < 14 || x + w > 25 && x < 34 && y < 20) ? 9 : 0;
        for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const t = at(x + i, y + j); bad += t === AIR ? .5 : t === CHEST || t === RELIC || t === SLAB || t === ICE || t === ACID || t === HOT ? 9 : 0; }
        if (bad < 2) return f(x, y, ORE + EL[L.els[5 + (R() * (L.els.length - 5) | 0)]].z);
      }
    };
    for (const L of LAYERS) {
      const l = L.i, times = (n, f) => { while (n--) f(); };
      if (l < 5) times(l ? 3 : 2, () => place(L, 5, 5, (x, y, o) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const edge = i % 4 === 0 || j % 4 === 0; if ((i % 4 || j % 4) || R() < .5) put(x + i, y + j, edge ? ICE : i === 2 && j === 2 ? CHEST : o); } }));
      if (l) times(3, () => place(L, 7, 6, (x, y, o) => ['.aaaaa.', 'aaaaaaa', 'aaaaaaa', '#######', '.#####.', '.ooooo.'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x + i, y + j, c === 'a' ? AIR : c === '#' ? ACID : o)))));
      if (l > 5) times(3, () => place(L, 5, 4, (x, y, o) => ['.ooo.', 'oohoo', 'oohho', '.ooo.'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && put(x + i, y + j, c === 'h' ? HOT : o)))));
    }
  }

  /* What is close to the pod. Looks around a few times each second. */
  let near = null, look = 0, tick = 0;
  function step(dt) {
    if (S.y < 0) { near = null; P.rad = 0; return; }
    if ((look -= dt) <= 0) {
      look = .15; near = null; let best = 2.4, rad = 9; const cx = Math.floor(S.x), cy = Math.floor(S.y);
      for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) { const h = HAZ_OF[at(x, y)]; if (!h) continue; const d = Math.hypot(x + .5 - S.x, y + .5 - S.y); if (h === 'hot') rad = Math.min(rad, d); if (d < best) { best = d; near = { h, x, y }; } }
      P.rad = rad < 2.7 ? 1 - rad / 4 : 0;
      if (near && !(S.met2 >> HAZ[near.h].i & 1)) { S.met2 |= 1 << HAZ[near.h].i; ui.toast(HAZ[near.h].name + '! Tap the yellow button'); sfx.bad(); }
    }
    if (P.rad) { hurt(stat('hull') * .035 * dt, 'Radiation'); if ((tick -= dt) <= 0) { tick = .04 + Math.random() * .22; tone(1900, .015, 'square', .03); } }
    if (P.ground && [-HW + .05, HW - .05].some(o => at(Math.floor(S.x + o), Math.floor(S.y + HH + .1)) === ACID)) { hurt(stat('hull') * .05 * dt, 'Acid'); if (Math.random() < .3) puff(S.x, S.y + HH, '#d8ff8a', 1, 1); }
  }

  /* Uses one product. Returns null when it does not work, and then costs nothing. */
  function use(k) {
    if (!near || !S.made[k] || P.dead) return null; const { h, x, y } = near, H = HAZ[h]; if (!H.cure[k]) return null;
    const cells = [], seen = new Set(), add = (a, b) => { const i = b * W + a; if (!seen.has(i) && at(a, b) === H.tile && cells.length < 60) { seen.add(i); cells.push([a, b]); } };
    if (h === 'gas' || h === 'lava') { for (let b = y - 3; b <= y + 3; b++) for (let a = x - 3; a <= x + 3; a++) add(a, b); }
    else { add(x, y); for (let n = 0; n < cells.length; n++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) add(cells[n][0] + i, cells[n][1] + j); }
    if (!cells.length) return null; S.made[k]--; P.drill = null;
    for (const [a, b] of cells) {
      const i = b * W + a; tiles[i] = AIR; dug[i] = 1; dirty(a, b); const m = [a + .5, b + .5];
      if (h === 'ice') { burst(...m, ['#e8fbff', '#8fd8ff', '#fff'], 9, 3, true); puff(...m, '#bfeaff'); } else if (h === 'acid') { puff(...m, '#e8ffb0', 3, 2); burst(...m, ['#d8ff6a', '#fff'], 6, 3, true); }
      else if (h === 'lava') { puff(...m, '#ffffff', 4, 2.4); burst(...m, ['#2a2024', '#54383a'], 8, 3); } else if (h === 'gas') puff(...m, '#cfe8d0', 5, 2); else { puff(...m, '#c8c8d8', 3, 1.4); burst(...m, ['#7a9aff', '#fff'], 10, 3, true); }
    }
    rings.push({ x: x + .5, y: y + .5, t: 0, col: H.col }); const L = rowLayer(y), bit = TESTS.indexOf(h + ':' + k), first = !(S.tests >> bit & 1); let pay = 0;
    if (first) { S.tests |= 1 << bit; pay = LAYER_VALUE[Math.max(1, L)] * 20; S.money += pay; sfx.make(); } else sfx.find();
    tone(h === 'ice' ? 1400 : 300, .5, h === 'ice' ? 'triangle' : 'sawtooth', .05, 0, h === 'ice' ? 2600 : 70); say(H.name + ' cleared', x + .5, y, H.col); Mission.track('cure'); near = null; look = .1; save();
    return { h, k, first, pay, n: cells.length };
  }
  return { build, step, use, ready, tested, count, forProduct, get near() { return near; } };
})();
