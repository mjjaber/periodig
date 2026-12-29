'use strict';
/* ---------- controls ---------- */
const stick = { on: false, x: 0, y: 0, dx: 0, dy: 0 }, keys = {};
function readInput() {
  let x = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), y = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w || keys[' '] ? 1 : 0);
  if (stick.on) { x = Math.abs(stick.dx) > .25 ? stick.dx : 0; y = Math.abs(stick.dy) > .25 ? stick.dy : 0; if (y > 0 && Math.abs(x) > y) y = 0; } input.x = x; input.y = y;
}
cv.addEventListener('pointerdown', e => { if (scene && scene.t > 3) return endScene(); if (paused) return; wakeSound(); cv.setPointerCapture(e.pointerId); Object.assign(stick, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: false, t: performance.now() }); });
cv.addEventListener('pointermove', e => { if (!stick.on || e.pointerId !== stick.id) return; let x = (e.clientX - stick.x) / 48, y = (e.clientY - stick.y) / 48; const l = Math.hypot(x, y); if (l > .25) stick.moved = true; if (l > 1) { x /= l; y /= l; if (l > 1.5) { stick.x = e.clientX - x * 72; stick.y = e.clientY - y * 72; } } stick.dx = x; stick.dy = y; });
const drop = e => { if (e.pointerId !== stick.id || !stick.on) return; stick.on = false; if (e.type === 'pointerup' && !stick.moved && performance.now() - stick.t < 400 && atSurface()) { const x = (e.clientX - VW / 2) / T + cam.x, y = (e.clientY - VH / 2) / T + cam.y, s = SITES.find(s => x > s.x && x < s.x + s.w && y < 0 && y > (s.id === 'base' ? -8.6 : -3.2)); if (s) { P.inside = Math.abs(S.x - s.x - s.door) < s.half ? s.id : null; ui.open(s.id); } } };
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (k === 'Escape') return ui.close(); if (paused) return; if (/Arrow| /.test(k)) e.preventDefault(); wakeSound(); keys[k] = true; const n = '1234'.indexOf(k); if (n >= 0 && !e.repeat) useItem(Object.keys(ITEMS)[n]); if ((k === 'e' || k === 'f') && (!atSurface() || Events.atTrader())) ui.fix(); if (k === 'r' && !e.repeat) Demons.shoot(); if (k === 'e' && atSurface() && !Events.atTrader()) { const s = SITES.find(s => S.x > s.x - .5 && S.x < s.x + s.w + .5); if (s) ui.open(s.id); } });
addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; stick.on = false; });
addEventListener('resize', resize); // phones allow sound only from a finished tap, so try on every one
for (const e of ['pointerup', 'click', 'keydown']) document.addEventListener(e, wakeSound);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.started) save(); AC?.suspend(); } else { if (AC) AC.resume().catch(() => {}); ui.welcome(); } });

let last = 0, saveAt = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (!paused) { readInput(); while (dt > 0) { const d = Math.min(dt, 1 / 60); step(d); dt -= d; } if (now > saveAt) { saveAt = now + 8000; if (!P.dead) save(); } } else { time += dt; stepScene(dt); }
  if (AC && noiseGain) { const v = paused || S.mute || P.dead ? 0 : P.drill ? .13 : P.thrust ? .06 : 0; noiseGain.gain.setTargetAtTime(v, AC.currentTime, .04); noiseFilt.frequency.setTargetAtTime(P.drill ? 420 : 900, AC.currentTime, .05); motorGain.gain.setTargetAtTime(v ? (P.drill ? .09 : .05) : 0, AC.currentTime, .05); motor.frequency.setTargetAtTime(P.drill ? 74 + Math.sin(now / 40) * 6 : 96 - P.vy * 3, AC.currentTime, .05); }
  Music.place($('#title').hidden && S.y >= 0 ? rowLayer(Math.floor(S.y)) : -1);
  draw(); ui.hud();
}
