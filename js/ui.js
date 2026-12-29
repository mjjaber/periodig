'use strict';
/* Heads-up display, depot, workshop, lab and periodic table. */
const $ = s => document.querySelector(s), money = n => '$' + (n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e7 ? (n / 1e6).toFixed(1) + 'M' : Math.round(n).toLocaleString('en-US'));
const ICON = {
  codex: 'M4 5h4v4H4zM4 11h4v4H4zM10 11h4v4h-4zM16 5h4v4h-4zM16 11h4v4h-4zM4 17h16', set: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', close: 'M6 6l12 12M18 6L6 18',
  patch: 'M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 2-2-2z', cell: 'M7 6h10v15H7zM10 3h4v3M12.5 9.5L10 14h4l-2.5 4', blast: 'M11 9a6.5 6.5 0 1 0 .1 0M14 9l2-3 2 1M20 3v2M21.5 7h-1', warp: 'M12 20V5M6 11l6-6 6 6M5 21h14',
  sell: 'M4 10l8-6 8 6v10H4zM9 20v-6h6v6', shop: 'M12 9a3 3 0 1 0 .1 0M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2', lab: 'M9 3h6M10 3v6l-5 10q0 2 2 2h10q2 0 2-2L14 9V3M8 15h8'
};
const icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const sq = (e, s = '') => `<div class="sq ${s}" style="background:${CATS[e.cat][1]}">${s ? '' : `<small>${e.z}</small>`}${e.s}</div>`;
const gem = (e, n = 54) => `<span class="gem" style="width:${n}px;height:${n}px;background-position:${(e.z - 1) % 12 / 11 * 100}% ${((e.z - 1) / 12 | 0) / 9 * 100}%"></span>`;
/* Menu pictures: ups.webp has one row for each pod part, goods.webp has the lab products in recipe order. */
RECIPES.forEach((r, i) => r.i = i);
const sprite = (sheet, col, row, rows, n) => `<span class="pic" style="width:${n}px;height:${n}px;background:url(img/${sheet}.webp) ${col / 9 * 100}% ${row / (rows - 1) * 100}%/1000% ${rows * 100}%"></span>`;
const pic = (r, n = 58) => sprite('goods', r.i % 10, r.i / 10 | 0, 9, n), part = (k, l, n = 58) => sprite('ups', l, Object.keys(UPGRADES).indexOf(k), 7, n), extra = (k, n) => sprite('ups', { quill: 8, collider: 9 }[k], 6, 7, n);
const low = r => /^.[A-Z]/.test(r.name) ? r.name : r.name[0].toLowerCase() + r.name.slice(1); // keeps YAG and YBCO
const own = s => (S.cargo[s] || 0) + (S.store[s] || 0);
const take = (s, n) => { const a = Math.min(n, S.store[s] || 0); if (a) S.store[s] -= a; if (n > a) S.cargo[s] -= n - a; for (const b of [S.store, S.cargo]) if (!b[s]) delete b[s]; };
const formula = c => Object.entries(c).map(([s, n]) => s + (n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '')).join('');
const canMake = r => Math.min(...Object.entries(r.comp).map(([s, n]) => Math.floor(own(s) / n)));
const tint = e => e.s === 'H' ? '#ffffff' : e.s === 'O' ? '#ff8f86' : e.s === 'C' ? '#9aa7b2' : mix2(e.col);
const mix2 = c => mix(c, '#ffffff', .25);
const sign = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';

const ui = (() => {
  let view = null, tab = 'mix', mix = {}, collide = false, quiz = null, guide = null, cardTimer, hudWas = '';
  const show = (el, on) => { $(el).hidden = !on; };
  function toast(t) { const d = document.createElement('div'); d.textContent = t; const box = $('#toasts'); if (box.children.length > 1) box.firstChild.remove(); box.append(d); setTimeout(() => d.remove(), 2600); }
  function pop(html, label = 'Continue', then) { $('#pop>div').innerHTML = html + `<button class="go" data-ok>${label}</button>`; show('#pop', true); paused = true; stick.on = false; $('#pop [data-ok]').onclick = () => { unpop(); then && then(); }; $('#pop [data-ok]').focus({ preventScroll: true }); }
  function unpop() { show('#pop', false); paused = !!view || !$('#title').hidden; }
  function close() { if (!$('#pop').hidden) return unpop(); if (!view) return; view = null; guide = null; mix = {}; show('#sheet', false); paused = !$('#title').hidden; save(); }
  function open(v) { if (view && v !== view) $('#body').scrollTop = 0; view = v; paused = true; stick.on = false; for (const k in keys) keys[k] = false; show('#sheet', true); $('#card').hidden = true; render(); $('#body').scrollTop = 0; sfx.tap(); if (v === 'lab' && !S.tut) { ACT.tutorial(); render(); } }

  /* ----- heads-up display ----- */
  let landed = -9; const settled = () => { if (atSurface()) landed = time; return S.y < 0 && !P.dead && time - landed < .35; }; // no flicker on small bumps
  function hud() {
    if (!S.started || !$('#title').hidden) return; const L = LAYERS[rowLayer(S.y)], surf = settled(), ch = S.charge / stat('battery'), hu = S.hull / stat('hull'), n = cargoCount();
    const key = [ch * 100 | 0, Math.ceil(S.hull), n, S.money, S.y * M_PER_ROW | 0, surf, Object.values(S.items), S.job, S.quiz, stat('cargo')].join(); if (key === hudWas) return; hudWas = key;
    const bar = (id, k, t, low) => { const b = $(id); b.children[0].style.transform = `scaleX(${clamp(k, 0, 1)})`; b.children[2].textContent = t; b.classList.toggle('low', low); };
    $('#bCargo').classList.toggle('full', full());
    bar('#bCharge', ch, Math.round(ch * 100) + '%', ch < .25 && S.y > 0); bar('#bHull', hu, Math.ceil(S.hull), hu < .25); bar('#bCargo', n / stat('cargo'), n + '/' + stat('cargo'), false);
    $('#money').textContent = money(S.money); $('#depth').textContent = S.y < 0 ? 'Surface' : Math.max(0, S.y * M_PER_ROW | 0).toLocaleString('en-US') + ' m'; $('#zone').textContent = S.y < 0 ? '' : L.name;
    show('#dock', surf); $('#dock').children[0].classList.toggle('hot', n > 0); $('#dock').children[2].classList.toggle('hot', S.job < JOBS.length && ready());
    [...$('#items').children].forEach((b, i) => { const c = Object.values(S.items)[i]; b.lastChild.textContent = c; b.classList.toggle('none', !c); });
  }
  function found(e) {
    const c = $('#card'); c.innerHTML = gem(e, 72) + `<span><strong>New: ${e.name}</strong>${e.fact}</span>`; c.hidden = false; c.onclick = () => { c.hidden = true; elementPop(e); }; clearTimeout(cardTimer); cardTimer = setTimeout(() => c.hidden = true, 6500);
    if (Object.keys(S.seen).length === 118 && !S.won) { S.won = 1; setTimeout(() => pop('<h2>All 118 elements</h2><p>You have filled the entire periodic table. No laboratory on Earth has ever held them all at once.</p><p>You can keep digging and finish the recipe book.</p>'), 900); }
  }
  function home() { const j = JOBS[S.job]; if (S.trips === 1 && cargoCount()) toast('Welcome back. Sell your samples, or mix them in the lab'); else if (j && ready()) toast('Your lab job is ready to deliver'); }
  const rescued = (why, lost, fee) => pop(`<h2>${why === 'Empty battery' ? 'Out of charge' : 'Pod wrecked'}</h2><p>${{ 'Empty battery': 'Start back up at about 40% charge. A bigger battery helps too.', Heat: 'Deep rock is too hot for your heat shield. Upgrade it before you go back.', Lava: 'Lava glows. Go around it.', 'Gas pocket': 'Look for a thin green crack in the rock. It marks methane.', 'Hard landing': 'Fly up briefly before you land to slow your fall.' }[why] || ''}</p><p>A drone brought you home. You lost ${lost} sample${lost === 1 ? '' : 's'}${fee ? ' and a ' + money(fee) + ' fee' : ''}. Items in lab storage are safe.</p>`, 'Try again');

  /* ----- sheets ----- */
  const TITLES = { cargo: 'Your cargo', sell: 'Depot', shop: 'Workshop', lab: 'Lab', codex: 'Periodic table', set: 'Settings' };
  function render() {
    if (!view) return; $('#sTitle').textContent = TITLES[view]; $('.panel').dataset.view = view; $('#sMoney').textContent = money(S.money);
    $('#tabs').innerHTML = view === 'lab' ? [['mix', 'Make'], ['free', 'Free mix'], ['book', 'Recipes'], ['jobs', 'Jobs'], ['quiz', 'Quiz']].map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${n}</button>`).join('') : '';
    const y = $('#body').scrollTop; $('#body').innerHTML = { sell: sellView, shop: shopView, codex: codexView, set: setView, cargo: cargoView, lab: () => ({ mix: guide ? guideView : makeView, free: mixView, book: bookView, jobs: jobsView, quiz: quizView })[tab]() }[view](); $('#body').scrollTop = y; if ($('#glass')) placeAtoms();
  }
  const cost = (n, label, act, off) => `<button data-act="${act}" ${off || S.money < n ? 'disabled' : ''} class="${off || S.money < n ? '' : 'go'}">${label}</button>`;
  function sellView() {
    const total = Object.entries(S.cargo).reduce((a, [s, n]) => a + EL[s].val * n, 0), list = b => Object.keys(b).sort((a, c) => EL[c].val - EL[a].val);
    const rowsOf = (b, name) => list(b).map(s => `<div class="row">${gem(EL[s])}<div><strong>${EL[s].name} (${s}) × ${b[s]}</strong><span class="soft">${money(EL[s].val)} each</span></div><button data-act="sell:${name}:${s}">Sell ${money(EL[s].val * b[s])}</button></div>`).join('');
    const made = Object.keys(S.made).filter(k => S.made[k]);
    return (total ? `<button class="big go" data-act="sellall">Sell all cargo for ${money(total)}</button><button class="big" data-act="stash">Keep all cargo in lab storage</button><p class="soft">Lab storage has no limit. Raw samples are worth more once you mix them.</p>` : '<p>Your cargo bay is empty. Dig up some samples and bring them here.</p>')
      + (made.length ? '<h3>Lab products</h3>' + made.map(k => { const r = REC[k]; return `<div class="row">${pic(r)}<div><strong>${r.name} × ${S.made[k]}</strong><span class="soft">${r.html}, ${money(r.val)} each</span></div><button data-act="sellmade:${k}">Sell one</button></div>`; }).join('') : '')
      + (total ? '<h3>Cargo</h3>' + rowsOf(S.cargo, 'cargo') : '') + (Object.keys(S.store).length ? '<h3>Lab storage</h3>' + rowsOf(S.store, 'store') : '');
  }
  function cargoView() {
    const n = cargoCount(), l = Object.keys(S.cargo).sort((a, b) => EL[b].val - EL[a].val); return `<p><b>${n} of ${stat('cargo')} places used.</b> ${full() ? 'Your cargo is full. You can still dig soil, but not elements.' : ''}</p>`
      + (l.map(s => `<div class="row">${gem(EL[s])}<div><strong>${EL[s].name} (${s}) × ${S.cargo[s]}</strong><span class="soft">${CATS[EL[s].cat][0]}. ${money(EL[s].val)} each</span></div><button data-act="el:${s}">About</button></div>`).join('') || '<p>Nothing here yet. Dig up some elements.</p>');
  }
  function shopView() {
    const miss = stat('hull') - S.hull, fix = Math.ceil(miss * (1 + rowLayer(S.best) ** 2 * .8)), tile = (k, l, t) => `<div class="tile"><small>${t}</small>${part(k, l, 96)}<b>${UPGRADES[k].lv[l][0]}</b><span>${UPGRADES[k].unit(UPGRADES[k].lv[l][2])}</span></div>`;
    return (miss > .5 ? `<div class="row">${part('hull', S.up.hull)}<div><strong>Repair hull</strong><span class="soft">${Math.ceil(S.hull)} of ${stat('hull')} strength</span></div>${cost(Math.min(fix, S.money), S.money < fix ? 'Fix for ' + money(S.money) : money(fix), 'repair')}</div>` : '')
      + Object.entries(UPGRADES).map(([k, u]) => { const l = S.up[k], n = u.lv[l + 1], q = n && REC[n[3]], got = q && S.made[q.key]; return `<section class="card"><h3>${u.name}</h3><p class="soft">${u.what}.</p><div class="pips">${u.lv.map((_, i) => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</div><div class="swap">${tile(k, l, 'You have')}${n ? `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>${tile(k, l + 1, 'Next')}` : ''}</div>
        ${q ? `<div class="needs">${pic(q, 48)}<div><span class="${got ? 'yes' : 'need'}">${got ? 'You have' : 'You need'} 1 ${low(q)}</span>${got ? '' : '<span class="soft">Make it in the lab</span>'}</div>${got ? '' : `<button data-act="guide:${q.key}">${canMake(q) ? 'Make it' : 'How?'}</button>`}</div>` : ''}${n ? cost(n[1], 'Upgrade for ' + money(n[1]), 'up:' + k, q && !got) : '<p class="yes"><b>Best level reached</b></p>'}</section>`; }).join('')
      + '<h3>Supplies</h3>' + Object.entries(ITEMS).map(([k, i]) => { const p = itemPrice(k); return `<div class="row"><img class="it" src="img/${k}.webp" alt=""><div><strong>${i.name} (${S.items[k]})</strong><span class="soft">${i.what}</span></div>${cost(p, money(p), 'buy:' + k)}</div>`; }).join('');
  }
  const itemPrice = k => Math.round(ITEMS[k].price * 2 ** rowLayer(S.best) / 10) * 10;

  /* ----- lab ----- */
  const recipeRow = r => { const ok = S.known[r.key], n = canMake(r); return `<div class="row">${pic(r)}<div><strong>${r.name}${ok ? '' : n ? ' <em>New</em>' : ''}</strong><span class="soft">${ok || n ? names(r.comp) : r.clue}</span>${ok || n ? `<span class="soft">Sells for ${money(r.val)}</span>` : ''}</div>${n && ok ? `<div class="col"><button class="go" data-act="make:${r.key}:1">Make 1</button>${n > 1 ? `<button data-act="make:${r.key}:${n}">Make ${n}</button>` : ''}</div>` : `<button class="${n ? 'go' : ''}" data-act="guide:${r.key}">${n ? 'Make' : 'How?'}</button>`}</div>`; };
  const names = c => Object.entries(c).map(([s, n]) => `${n} ${EL[s].name.toLowerCase()}`).join(' + ');
  const sameSet = r => Object.keys(r.comp).length === Object.keys(mix).length && Object.keys(mix).every(s => r.comp[s]);
  /* Says in plain words what to do next with the atoms on the bench. */
  function advice() {
    const k = Object.keys(mix); if (!k.length) return ''; const r = BYCOMP[compKey(mix)]; if (r) return `<p class="tip yes">${S.known[r.key] ? 'This makes ' + low(r) + '.' : 'The amounts are right.'} Press React.</p>`;
    const off = r => Object.keys(r.comp).reduce((a, s) => a + Math.abs(r.comp[s] - mix[s]), 0), near = RECIPES.filter(sameSet).sort((a, b) => off(a) - off(b))[0];
    if (near) { const more = Object.keys(near.comp).filter(s => mix[s] < near.comp[s]), less = k.filter(s => mix[s] > near.comp[s]), l = a => a.map(s => EL[s].name.toLowerCase()).join(' and '); return `<p class="tip">Right elements${k.length > 1 ? ' for ' + nealow(r) : ''}. ${[more.length ? 'Add more ' + l(more) : '', less.length ? (more.length ? 'use less ' : 'Use less ') + l(less) : ''].filter(Boolean).join(', and ')}.${k.length > 1 && canMake(near) ? ` <button data-act="amounts:${near.key}">Show amounts</button>` : ''}</p>`; }
    return fits().size ? '<p class="tip">Now add one of the yellow samples below.</p>' : '<p class="tip">None of your other samples fit this. Press Clear and try another.</p>';
  }
  /* Samples in hand that belong to a recipe with everything already on the bench. */
  function fits() { const k = Object.keys(mix), f = new Set(); if (k.length) for (const r of RECIPES) if (k.every(s => r.comp[s] >= mix[s]) && Object.keys(r.comp).every(s => own(s) >= r.comp[s])) for (const s in r.comp) if (r.comp[s] > (mix[s] || 0)) f.add(s); return f; }
  function makeView() {
    const can = RECIPES.filter(canMake).sort((a, b) => !!S.known[a.key] - !!S.known[b.key] || b.val - a.val), deep = rowLayer(S.best);
    const close = RECIPES.filter(r => !can.includes(r)).map(r => [r, Object.keys(r.comp).filter(s => own(s) < r.comp[s])]).filter(([r, m]) => m.length === 1 && EL[m[0]].layer <= deep && Object.keys(r.comp).length > 1).sort((a, b) => !!S.known[a[0].key] - !!S.known[b[0].key] || b[0].val - a[0].val).slice(0, 5);
    return `<button class="big how" data-act="tutorial">${pic(REC.H2O, 46)}<span>Show me how mixing works</span></button><h3>You can make these now (${can.length})</h3>` + (can.length ? can.slice(0, 12).map(recipeRow).join('') + (can.length > 12 ? '<p class="soft">See the rest under Recipes.</p>' : '') : '<p class="soft">Nothing yet. Dig up more elements, then come back.</p>')
      + (close.length ? '<h3>Almost there</h3>' + close.map(([r, [s]]) => `<div class="row">${pic(r)}<div><strong>${r.name}</strong><span class="soft">Dig up ${r.comp[s] - own(s)} more ${EL[s].name.toLowerCase()}. Found in: ${LAYERS[EL[s].layer].name.toLowerCase()}.</span></div>${gem(EL[s], 46)}</div>`).join('') : '');
  }
  /* Step by step: one tap adds all atoms of one element, then React. The practice round uses no samples. */
  function guideView() {
    const { r, done, practice } = guide, e = Object.entries(r.comp), now = e.findIndex(([s]) => !done[s]), ready = now < 0;
    return `${practice ? '<p class="note"><b>Practice round.</b> It uses none of your samples. Water is made of hydrogen and oxygen. Follow the yellow button.</p>' : ''}<div class="goal">${pic(r, 84)}<div><h3>${practice ? 'Let’s make' : 'Making'} ${low(r)}</h3><p>${names(r.comp)}</p></div></div>
      <div class="glass" id="glass">${now === 0 && !Object.keys(done).length ? '<p>The atoms will appear here.</p>' : ''}</div><div class="steps">${e.map(([s, n], i) => `<button data-act="step:${s}" class="${done[s] ? 'done' : i === now ? 'now' : ''}" ${done[s] ? 'disabled' : ''}><i>${done[s] ? '✓' : i + 1}</i>${gem(EL[s], 46)}<span>${done[s] ? 'Added' : 'Add'} ${n} ${EL[s].name.toLowerCase()}</span></button>`).join('')}
      <button data-act="finish" class="${ready ? 'now' : ''}" ${ready ? '' : 'disabled'}><i>${e.length + 1}</i>${pic(r, 46)}<span>React to make ${low(r)}</span></button></div>
      <p><b>Why these amounts?</b> ${reason(r)}</p><button class="big" data-act="leave">${practice ? 'Skip practice' : 'Cancel'}</button>`;
  }
  function reason(r) {
    if (r.bond === 'm') return 'An alloy is a blend of metals. The recipe sets the amounts, not the charges.'; const q = charges(r.comp); if (r.bond !== 'i' || !q || q.sum) return r.clue;
    return Object.entries(r.comp).map(([s, n], i) => `${EL[s].name} is ${sign(q.pick[i])}${n > 1 ? `, and ${n} of them make ${sign(q.pick[i] * n)}` : ''}.`).join(' ') + ' Together that is zero, so the charges cancel.';
  }
  const needs = r => pop(`<div class="top">${pic(r, 92)}<div><h2>${r.name}</h2><span>You need ${names(r.comp)}</span></div></div>${Object.entries(r.comp).map(([s, n]) => { const k = own(s), e = EL[s]; return `<div class="have">${S.seen[s] ? gem(e, 46) : sq(e, 's')}<div><b>${e.name}: ${Math.min(k, n)} of ${n}</b><span>${k >= n ? 'You have enough' : 'Dig in the ' + LAYERS[e.layer].name.toLowerCase()}</span></div><b class="${k >= n ? 'ok' : 'no'}">${k >= n ? '✓' : '+' + (n - k)}</b></div>`; }).join('')}<p>When you have everything, open the lab and press Make.</p>`, 'Got it');
  function bookView() {
    const open = RECIPES.filter(r => S.known[r.key] || Object.keys(r.comp).every(s => S.seen[s])), known = open.filter(r => S.known[r.key]), clues = open.filter(r => !S.known[r.key]), rest = RECIPES.length - open.length;
    return `<p class="soft">${known.length} of ${RECIPES.length} recipes known. A clue appears once you have found every element in it.</p>` + (clues.length ? '<h3>Clues</h3>' + clues.map(recipeRow).join('') : '') + (known.length ? '<h3>Known</h3>' + known.map(recipeRow).join('') : '') + (rest ? `<p class="soft">${rest} more clues need elements you have not found.</p>` : '');
  }
  /* Tries every common charge for each element and reports the combination nearest to zero. */
  function charges(c) {
    const e = Object.entries(c); if (e.length < 2 || e.some(([s]) => !EL[s].ox.length)) return null; let best = null;
    (function f(i, sum, pick) { if (i === e.length) { if ((!best || Math.abs(sum) < Math.abs(best.sum)) && pick.some(v => v > 0) && pick.some(v => v < 0)) best = { sum, pick }; return; } for (const o of EL[e[i][0]].ox) f(i + 1, sum + o * e[i][1], [...pick, o]); })(0, 0, []);
    return best && { sum: best.sum, pick: best.pick, text: e.map(([s], i) => `${s} ${sign(best.pick[i])}`).join(', ') };
  }
  function mixView() {
    const fit = collide ? new Set() : fits(), n = Object.values(mix).reduce((a, b) => a + b, 0), q = charges(mix), f = BYFUSE[compKey(mix)], have = ELS.filter(e => own(e.s)).sort((a, b) => a.z - b.z);
    const note = !n ? '' : collide ? `${Object.entries(mix).reduce((a, [s, c]) => a + EL[s].z * c, 0)} protons in total` : q ? `${q.text}<br>${q.sum ? 'Left over: ' + sign(q.sum) : 'Charges cancel'}` : Object.keys(mix).length > 1 ? 'No charges to cancel' : '';
    return `<div class="bench"><div class="glass ${collide ? 'col' : ''}" id="glass">${n ? '' : `<p>${collide ? 'Add two kinds of nuclei to smash together.' : have.length ? 'Invent your own mix. Tap samples below to add atoms.' : 'You have no samples yet. Dig some up first.'}</p>`}</div>
      <div class="form"><b>${n ? formula(mix) : ''}</b><span>${note}</span></div>${n ? `<p class="names">${names(mix)}</p>` : ''}${collide ? '' : advice()}
      <div class="two"><button data-act="clear" ${n ? '' : 'disabled'}>Clear</button><button class="go" data-act="react" ${n > 1 || n && collide ? '' : 'disabled'}>${collide ? 'Collide' + (f ? ' for ' + money(f.fee) : '') : 'React'}</button></div></div>
      <h3>Your samples</h3><div class="chips">${have.map(e => { const k = own(e.s) - (mix[e.s] || 0); return `<button data-act="add:${e.s}" style="background:${CATS[e.cat][1]}" class="${fit.has(e.s) ? 'fit' : fit.size ? 'dim' : ''}" ${k > 0 ? '' : 'disabled'} aria-label="Add ${e.name}">${gem(e, 42)}<b>${e.name}</b><span>${e.s}${e.ox.length && !collide ? ` <small>${sign(e.ox[0])}</small>` : collide ? ` <small>${e.z}</small>` : ''}</span><small>You have ${k}</small></button>`; }).join('')}</div>
      ${collide ? '<p class="soft">The number is the proton count. In a fusion, the protons add up to the new element.</p>' : '<p class="soft">The signed number is the usual charge. In most compounds the charges add up to zero.</p>'}
      <h3>Order samples</h3><p class="soft">Buy one of any element you have already found, at six times its price.</p>${ELS.some(e => S.seen[e.s] && e.val * 6 <= S.money) ? '' : '<p class="soft">Nothing in your price range yet.</p>'}<div class="chips">${ELS.filter(e => S.seen[e.s] && e.val * 6 <= S.money).map(e => `<button data-act="order:${e.s}" style="background:${CATS[e.cat][1]}" aria-label="Buy ${e.name}">${gem(e, 42)}<b>${e.name}</b><span>${e.s}</span><small>${e.val * 6 >= 10000 ? '$' + Math.round(e.val * 6 / 1000) + 'k' : money(e.val * 6)}</small></button>`).join('')}</div>
      <h3>Particle collider</h3><div class="goal">${extra('collider', 110)}<p class="soft">Chemistry only rearranges electrons, so it cannot make a new element. A collider fuses nuclei, and that can.</p></div>${S.collider ? `<button class="big" data-act="mode">${collide ? 'Switch to the chemistry bench' : 'Switch to the collider'}</button>` : cost(COLLIDER_COST, 'Build it for ' + money(COLLIDER_COST), 'collider')}
      ${collide ? '<h3>Beam plans</h3>' + FUSION.filter(f => Object.keys(f.comp).every(s => S.seen[s])).map(f => `<div class="row"><div><strong>${Object.entries(f.comp).map(([s, c]) => (c > 1 ? c + ' ' : '') + EL[s].name).join(' + ')} makes ${EL[f.out].name}</strong><span class="soft">${f.fact} Beam time: ${money(f.fee)}.</span></div></div>`).join('') : ''}`;
  }
  function spots(n, w, h, r) { const a = []; for (let i = 0; i < n; i++) { const k = r * .92 * Math.sqrt(i) * 1.02, t = i * 2.39996; a.push([w / 2 + Math.cos(t) * k * Math.min(1.8, w / h * .8), h / 2 + Math.sin(t) * k * .85]); } return a; }
  const spread = c => { const l = Object.entries(c).sort((a, b) => a[1] - b[1]).flatMap(([s, n]) => Array(n).fill(s)); return l; };
  const atomR = (e, n, h) => Math.min(h * .2, h * .62 / Math.sqrt(n)) * (e.s === 'H' ? .74 : .88 + Math.min(e.z, 90) / 500);
  function placeAtoms() { const b = $('#glass'), l = spread(mix); if (!l.length) return; const h = b.clientHeight, r0 = Math.min(h * .2, h * .62 / Math.sqrt(l.length)), p = spots(l.length, b.clientWidth, h, r0 * 1.15); l.forEach((s, i) => { const e = EL[s], r = atomR(e, l.length, h), d = document.createElement('button'); d.dataset.act = 'rem:' + s; d.setAttribute('aria-label', 'Remove ' + e.name); d.textContent = r > 9 ? s : ''; d.style.cssText = `left:${p[i][0] - r}px;top:${p[i][1] - r}px;width:${r * 2}px;height:${r * 2}px;background:${tint(e)}`; b.append(d); }); }
  function atomsHtml(c) { const l = spread(c), w = Math.min(390, innerWidth - 76), h = 120, r0 = Math.min(h * .2, h * .62 / Math.sqrt(l.length)), p = spots(l.length, w, h, r0 * 1.15); return `<div class="atoms">${l.map((s, i) => { const r = atomR(EL[s], l.length, h); return `<i style="left:${p[i][0] - r}px;top:${p[i][1] - r}px;width:${r * 2}px;height:${r * 2}px;background:${tint(EL[s])};--dx:${(i % 2 ? 1 : -1) * 120}px;--dy:${(i % 3 - 1) * 60}px">${r > 9 ? s : ''}</i>`; }).join('')}</div>`; }
  function make(r, n = 1) {
    for (const [s, k] of Object.entries(r.comp)) take(s, k * n); S.made[r.key] = (S.made[r.key] || 0) + n; const first = !S.known[r.key]; S.known[r.key] = 1; sfx.make(); let bonus = 0; if (first) { bonus = Math.round(r.val * .5); S.money += bonus; } save(); render();
    if (!first) return toast(`Made ${n} × ${r.name}`); const uses = Object.values(UPGRADES).flatMap(u => u.lv.filter(l => l[3] === r.key).map(l => `${u.name.toLowerCase()} upgrade ${l[0]}`));
    pop(`<div class="top">${pic(r, 110)}<div><h2>${r.name}</h2><b>${r.html}</b></div></div>${atomsHtml(r.comp)}<p>${r.fact}</p><p><b>${BONDS[r.bond][0]}.</b> ${BONDS[r.bond][1]}</p><p>Raw samples: ${money(r.raw)}. Sells for <b>${money(r.val)}</b>. Discovery bonus: ${money(bonus)}.</p>${uses.length ? `<p>Needed for the ${uses.join(' and ')}.</p>` : '<p>Sell it at the depot.</p>'}`, 'Add to storage');
  }
  /* A failed mix costs nothing and explains the chemistry. */
  function why() {
    const k = Object.keys(mix), near = RECIPES.find(r => Object.keys(r.comp).length === k.length && k.every(s => r.comp[s])); if (near) return `Right elements, wrong amounts. ${near.clue}`;
    if (k.length === 1) return 'One element alone does not make a compound. Add a second one.'; const ng = k.find(s => EL[s].cat === 'g'); if (ng) return `${EL[ng].name} is a noble gas. Its outer shell is full, so it almost never reacts.`;
    const metals = k.filter(s => 'aetplc'.includes(EL[s].cat)); if (metals.length === k.length) return 'These are all metals. They can blend into an alloy, but this blend is not in the recipe book.'; const q = charges(mix);
    if (q && q.sum) return `The charges do not cancel. ${sign(q.sum)} is left over. Change the amounts.`; return 'The numbers could work, but this lab has no recipe for it. Check the clues under Recipes.';
  }
  function react() {
    if (collide) { const f = BYFUSE[compKey(mix)]; if (!f) { sfx.bad(); return pop('<h2>The nuclei missed</h2><p>Fusing heavy nuclei works only for a few matched pairs. Their proton counts add up to the new element. See the beam plans below the bench.</p>', 'Back to the collider'); } if (S.money < f.fee) return toast('Not enough money for beam time'); for (const [s, n] of Object.entries(f.comp)) take(s, n); S.money -= f.fee; S.store[f.out] = (S.store[f.out] || 0) + 1; const e = EL[f.out], isNew = !S.seen[e.s]; S.seen[e.s] = (S.seen[e.s] || 0) + 1; mix = {}; sfx.make(); save(); render(); return pop(`<div class="top">${sq(e)}<div><h2>${e.name}</h2><p>${isNew ? 'New element' : 'One more nucleus'}</p></div></div><p>${f.fact}</p><p>${e.fact}</p>`, 'Add to storage', () => isNew && found(e)); }
    const r = BYCOMP[compKey(mix)]; if (!r) { sfx.bad(); return pop(`<h2>No reaction</h2><p>${why()}</p><p>You keep all of your samples.</p>`, 'Back to the bench'); } mix = {}; make(r);
  }

  /* ----- jobs and quiz ----- */
  const have = k => REC[k] ? S.made[k] || 0 : own(k), ready = () => { const j = JOBS[S.job]; return j && have(j[0]) >= j[1]; };
  function jobsView() {
    const j = JOBS[S.job]; if (!j) return '<h3>All jobs done</h3><p>Dr. Quill has nothing left to teach you. The recipe book may still have gaps.</p>'; const known = REC[j[0]] && S.known[j[0]], n = have(j[0]), name = REC[j[0]] ? REC[j[0]].name : EL[j[0]].name;
    const q = REC[j[0]]; return `<div class="goal">${extra('quill', 104)}<div><span class="soft">Job ${S.job + 1} of ${JOBS.length} from Dr. Quill</span><h3>${j[2]}</h3><p>${j[3]}</p></div></div><div class="goal">${q ? pic(q, 84) : gem(EL[j[0]], 84)}<p><b>Deliver ${j[1]} × ${name}${known ? ', ' + REC[j[0]].html : ''}</b><br>You have ${n} of ${j[1]}.<br>Reward: <b class="need">${money(j[4])}</b></p></div>${REC[j[0]] && !known ? `<p>Clue: ${REC[j[0]].clue}</p>` : ''}${REC[j[0]] ? `<p class="soft">Elements: ${Object.keys(REC[j[0]].comp).map(s => `${EL[s].name} (${S.seen[s] ? 'found' : LAYERS[EL[s].layer].name.toLowerCase()})`).join(', ')}</p>` : ''}${q && !ready() ? `<button class="big ${canMake(q) ? 'go' : ''}" data-act="guide:${q.key}">${canMake(q) ? 'Make ' + low(q) : 'What do I need?'}</button>` : `<button class="big go" data-act="deliver" ${ready() ? '' : 'disabled'}>Deliver</button>`}`;
  }
  function newQuiz() {
    const pool = ELS.filter(e => S.seen[e.s]); if (pool.length < 4) return null; const R = a => a[Math.random() * a.length | 0], e = R(pool), type = Math.random() * 5 | 0, mixUp = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
    const others = (f, v) => { const o = new Set(); let guard = 0; while (o.size < 3 && guard++ < 500) { const x = f(R(guard < 200 ? pool : ELS)); if (x !== v) o.add(x); } return mixUp([v, ...o]); };
    if (type === 0) return { q: `What is the symbol for ${e.name.toLowerCase()}?`, a: e.s, o: others(x => x.s, e.s), e }; if (type === 1) return { q: `Which element has the symbol ${e.s}?`, a: e.name, o: others(x => x.name, e.name), e };
    if (type === 2) { const c = CATS[e.cat][0]; return { q: `What kind of element is ${e.name.toLowerCase()}?`, a: c, o: mixUp([c, ...mixUp(Object.values(CATS).map(v => v[0]).filter(v => v !== c)).slice(0, 3)]), e }; }
    if (type === 3) return { q: `How many protons does a ${e.name.toLowerCase()} atom have?`, a: String(e.z), o: others(x => String(x.z), String(e.z)), e };
    const known = RECIPES.filter(r => S.known[r.key]); if (!known.length) return newQuiz(); const r = R(known); return { q: `What is ${r.html} better known as?`, a: r.name, o: mixUp([r.name, ...mixUp(RECIPES.filter(x => x !== r).map(x => x.name)).slice(0, 3)]), r };
  }
  const prize = () => LAYER_VALUE[rowLayer(S.best)] * 6;
  function quizView() {
    if (Object.keys(S.seen).length < 4) return '<p>Find four different elements first. Then a question waits here after each trip.</p>'; if (!S.quiz && !quiz) return `<p>You have answered ${S.quizRight} correctly. Dig up more samples for the next question.</p>`; quiz = quiz || newQuiz();
    return `<p class="soft">One question for each trip. A correct answer pays ${money(prize())}.</p><div class="goal">${quiz.e ? gem(quiz.e, 84) : extra('quill', 84)}<h3>${quiz.q}</h3></div>${quiz.o.map((o, i) => `<button class="big" data-act="ans:${i}">${o}</button>`).join('')}`;
  }
  function answer(i) { const q = quiz, ok = q.o[i] === q.a, win = prize(); quiz = null; S.quiz = 0; if (ok) { S.money += win; S.quizRight++; sfx.coin(); } else sfx.bad(); save(); render(); pop(`<div class="top">${q.e ? gem(q.e, 84) : pic(q.r, 84)}<h2>${ok ? 'Correct' : 'Not quite'}</h2></div><p>${ok ? 'You earned ' + money(win) + '.' : 'The answer is <b>' + q.a + '</b>.'}</p><p>${(q.e || q.r).fact}</p>`); }

  /* ----- periodic table and settings ----- */
  function codexView() {
    const n = Object.keys(S.seen).length; return `<p><b>${n} of 118 found.</b> <span class="soft">Tap any square. Swipe sideways to see it all.</span></p><div class="scroll"><div class="pt">${ELS.map(e => { const [c, r] = tablePos(e.z), k = S.seen[e.s]; return `<button data-act="el:${e.s}" class="${k ? '' : 'no'}" aria-label="${e.name}${k ? '' : ', not found'}" style="grid-area:${r}/${c};background:${CATS[e.cat][1]}"><small>${e.z}</small>${e.s}</button>`; }).join('')}</div></div><div class="key">${Object.values(CATS).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>
    <h3>Rock layers</h3>${LAYERS.map((L, i) => `<div class="row"><span class="rock" ${S.best >= L.start ? `style="background-image:url(img/rock${i}.webp)"` : ''}>${S.best >= L.start ? '' : '?'}</span><div><strong>${S.best >= L.start ? L.name : 'Unknown layer'}, from ${(L.start * M_PER_ROW).toLocaleString('en-US')} m</strong><span class="soft">${L.els.filter(s => S.seen[s]).length} of ${L.els.length} elements found</span></div></div>`).join('')}<p class="soft">The layers are a game invention. In reality, most ores sit in the crust, and elements above 94 are made in reactors and colliders.</p>`;
  }
  function elementPop(e) {
    const k = S.seen[e.s], used = RECIPES.filter(r => r.comp[e.s] && S.known[r.key]).map(r => r.name); pop(`<div class="top">${sq(e)}${k ? gem(e, 72) : ''}<div><h2>${e.name}</h2><span>${CATS[e.cat][0]}</span></div></div><p>${e.fact}</p><dl><dt>Protons</dt><dd>${e.z}</dd><dt>Atomic mass</dt><dd>${e.mass}</dd><dt>At room temperature</dt><dd>${e.state === 'unknown' ? 'Never seen in bulk' : e.state[0].toUpperCase() + e.state.slice(1)}</dd>${e.ox.length ? `<dt>Common charges</dt><dd>${e.ox.map(sign).join(', ')}</dd>` : ''}<dt>Found in</dt><dd>${LAYERS[e.layer].name}</dd>${k ? `<dt>Raw price</dt><dd>${money(e.val)}</dd>` : ''}${used.length ? `<dt>Used in</dt><dd>${used.join(', ')}</dd>` : ''}</dl>${k ? '' : '<p>Not found yet.</p>'}`, 'Close');
  }
  const setView = () => `<button class="big" data-act="mute">All sound: ${S.mute ? 'off' : 'on'}</button><button class="big" data-act="quiet">Music: ${S.quiet ? 'off' : 'on'}</button><h3>Move your game</h3><p class="soft">Progress is saved in this browser only. Copy this code to keep a backup or to play on another device.</p><textarea id="saveCode" aria-label="Save code" spellcheck="false">${btoa(saveText())}</textarea><div class="two"><button data-act="copy">Copy code</button><button data-act="restore">Load code from box</button></div><h3>Controls</h3><p class="soft">Phone: drag anywhere. Computer: arrow keys or W A S D. Keys 1 to 4 use items. Touch a door to go in. Fly over a building to pass it.</p><h3>Start over</h3><button data-act="wipe">Delete this game</button>`;

  const ACT = {
    sellall() { let t = 0; for (const s in S.cargo) t += EL[s].val * S.cargo[s]; S.cargo = {}; S.money += t; sfx.coin(); toast('Sold for ' + money(t)); },
    stash() { for (const s in S.cargo) S.store[s] = (S.store[s] || 0) + S.cargo[s]; S.cargo = {}; sfx.tap(); toast('Moved to lab storage'); },
    sell(b, s) { const n = S[b][s] || 0; S.money += EL[s].val * n; delete S[b][s]; sfx.coin(); }, sellmade(k) { if (S.made[k]) { S.made[k]--; S.money += REC[k].val; sfx.coin(); } },
    repair() { const miss = stat('hull') - S.hull, fix = Math.ceil(miss * (1 + rowLayer(S.best) ** 2 * .8)), pay = Math.min(fix, S.money); S.hull += miss * pay / fix; S.money -= pay; sfx.find(); },
    up(k) { const l = S.up[k], n = UPGRADES[k].lv[l + 1]; if (!n || S.money < n[1] || n[3] && !S.made[n[3]]) return; S.money -= n[1]; if (n[3]) S.made[n[3]]--; const old = stat(k); S.up[k]++; if (k === 'hull') S.hull += stat(k) - old; if (k === 'battery') S.charge = stat(k); sfx.make(); toast(n[0] + ' fitted'); },
    buy(k) { const p = itemPrice(k); if (S.money >= p) { S.money -= p; S.items[k]++; sfx.coin(); } },
    add(s) { if (own(s) > (mix[s] || 0) && Object.values(mix).reduce((a, b) => a + b, 0) < 40) { mix[s] = (mix[s] || 0) + 1; sfx.tap(); } }, rem(s) { if (--mix[s] < 1) delete mix[s]; sfx.tap(); }, clear() { mix = {}; }, react,
    amounts(k) { mix = { ...REC[k].comp }; sfx.tap(); },
    guide(k) { const r = REC[k]; if (!canMake(r)) { needs(r); return true; } S.tut = 1; if (view !== 'lab') open('lab'); tab = 'mix'; collide = false; mix = {}; guide = { r, done: {} }; $('#body').scrollTop = 0; sfx.tap(); },
    tutorial() { S.tut = 1; tab = 'mix'; collide = false; mix = {}; guide = { r: REC.H2O, done: {}, practice: true }; $('#body').scrollTop = 0; save(); },
    step(s) { guide.done[s] = 1; mix[s] = guide.r.comp[s]; sfx.find(); }, leave() { guide = null; mix = {}; $('#body').scrollTop = 0; },
    finish() { const { r, practice } = guide; guide = null; mix = {}; $('#body').scrollTop = 0; if (!practice) return void make(r); sfx.make(); render(); pop(`<div class="top">${pic(r, 110)}<div><h2>That is how you mix</h2><b>${r.html}</b></div></div>${atomsHtml(r.comp)}<p>Two hydrogen atoms and one oxygen atom joined up as water.</p><p><b>To do it for real:</b></p><p>1. Dig up elements.</p><p>2. Come to the lab. The Make tab lists what you can make.</p><p>3. Press Make and follow the steps.</p><p>4. Sell the product at the depot, or use it for an upgrade.</p>`, 'Start mixing'); return true; },
    make(k, c) { const n = Math.min(+c, canMake(REC[k])); if (n > 0) { mix = {}; make(REC[k], n); } },
    order(s) { const p = EL[s].val * 6; if (S.money >= p) { S.money -= p; S.store[s] = (S.store[s] || 0) + 1; sfx.coin(); } }, collider() { if (S.money >= COLLIDER_COST) { S.money -= COLLIDER_COST; S.collider = 1; collide = true; mix = {}; sfx.make(); } }, mode() { collide = !collide; mix = {}; $('#body').scrollTop = 0; },
    deliver() { if (!ready()) return; const j = JOBS[S.job]; if (REC[j[0]]) S.made[j[0]] -= j[1]; else take(j[0], j[1]); S.job++; S.money += j[4]; sfx.make(); save(); render(); pop(`<h2>Job done</h2><p>Dr. Quill paid you ${money(j[4])}.</p>${JOBS[S.job] ? `<p>Next job: <b>${JOBS[S.job][2]}</b>. ${JOBS[S.job][3]}</p>` : ''}`); },
    ans: i => answer(+i), el: s => elementPop(EL[s]), mute() { S.mute = S.mute ? 0 : 1; }, quiet() { S.quiet = S.quiet ? 0 : 1; },
    copy() { const t = $('#saveCode'); navigator.clipboard?.writeText(t.value).then(() => toast('Code copied'), () => { t.select(); toast('Press and hold the code to copy it'); }); return true; },
    restore() { const old = saveText(); try { load(atob($('#saveCode').value.trim())); S.started = 1; mix = {}; quiz = null; hudWas = ''; toast('Game loaded'); } catch (e) { load(old); toast('That code is not valid'); return true; } },
    wipe() { pop('<h2>Delete this game?</h2><p>All money, upgrades and discoveries will be lost. This cannot be undone.</p><button data-yes style="background:var(--red)">Delete game</button>', 'Keep playing'); $('#pop [data-yes]').onclick = () => { newGame(); S.started = 1; mix = {}; quiz = null; hudWas = ''; unpop(); close(); }; return true; }
  };
  $('#sheet').addEventListener('click', e => { wakeSound(); if (e.target.id === 'sheet') return close(); const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; guide = null; mix = {}; if (tab !== 'free') collide = false; render(); $('#body').scrollTop = 0; return sfx.tap(); } const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const [a, ...r] = b.dataset.act.split(':'); if (ACT[a](...r) !== true) render(); if (!'add rem clear el'.includes(a)) save(); });
  function begin(isNew) { if (isNew) newGame(); S.started = 1; wakeSound(); show('#title', false); show('#hud', true); show('#items', true); paused = false; hudWas = ''; save(); if (isNew) pop('<h2>Your first trip</h2><p>1. Drag right to leave the charging pad.</p><p>2. Drag down to dig. Collect hydrogen, oxygen and anything else you see.</p><p>3. Drag up to fly home before the battery runs out.</p><p>4. Drive into a door to go inside. Sell at the depot, or mix samples in the lab.</p>', 'Dig'); }

  $('.bars').onclick = () => { wakeSound(); if (!P.dead && $('#title').hidden && !view) open('cargo'); };
  $('#mCodex').innerHTML = icon('codex'); $('#mSet').innerHTML = icon('set'); $('#sClose').innerHTML = icon('close'); $('#mCodex').onclick = () => open('codex'); $('#mSet').onclick = () => open('set'); $('#sClose').onclick = close;
  $('#items').innerHTML = Object.entries(ITEMS).map(([k, i]) => `<button data-i="${k}" aria-label="${i.name}: ${i.what}"><img src="img/${k}.webp" alt=""><b></b></button>`).join(''); $('#items').onclick = e => { const b = e.target.closest('[data-i]'); wakeSound(); if (b) { useItem(b.dataset.i); b.blur(); } };
  $('#dock').innerHTML = [['sell', 'Depot'], ['shop', 'Workshop'], ['lab', 'Lab']].map(([k, n]) => `<button data-o="${k}">${icon(k)}${n}</button>`).join(''); $('#dock').onclick = e => { const b = e.target.closest('[data-o]'); wakeSound(); if (b) open(b.dataset.o); };
  $('#play').onclick = () => begin(!S.started); $('#again').onclick = () => { pop('<h2>Start a new game?</h2><p>This replaces your saved game.</p><button data-yes style="background:var(--red)">Start new game</button>', 'Cancel'); $('#pop [data-yes]').onclick = () => { unpop(); begin(true); }; };
  const play = $('#play'), label = () => S.started ? 'Continue' : 'Start digging'; play.disabled = true; const tick = setInterval(() => play.textContent = `Loading ${Math.round(loaded / NAMES.length * 100)}%`, 80); artReady.then(() => { for (const n of ['ups', 'goods']) new Image().src = `img/${n}.webp`; clearInterval(tick); play.disabled = false; play.textContent = label(); if (S.started) show('#again', true); });
  return { toast, found, rescued, open, close, hud, home, boot() {} };
})();

let stored = null; try { stored = localStorage.getItem(SAVE_KEY); } catch (e) { /* no storage */ }
try { if (stored) load(stored); else newGame(); } catch (e) { newGame(); }
resize(); ui.boot(); requestAnimationFrame(frame); document.fonts?.load?.('900 20px Rubik').then(() => chunks.clear(), () => {});
