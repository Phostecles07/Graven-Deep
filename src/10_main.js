/* =====================================================================
   10. MAIN: events and the clamped game loop
   ===================================================================== */
/** Actions that happen at once instead of being buffered for the player update. code is an action, not the key that was pressed: see Binds. */
function onKeyAction(code) {
  if (Film.on) { if (/^(Escape|Space|Enter|KeyF)$/.test(code)) ACT.skip(); return true; }
  const playing = run && !UI.open && run.state === 'play';
  if (code === 'Escape' && UI.open) { stepBack(); return true; }
  if (code === 'Tab' && playing) { BigMap.on = !BigMap.on; Snd.play('ui'); return true; }
  if (code === 'Tab' || code === 'KeyI' || code === 'Escape') { if (DEEP.includes(UI.open)) { if (run) UI.hide(); else ACT.back(); } else if (UI.open) stepBack(); else if (playing && !(code === 'Escape' && performance.now() - UI.shut < 250)) { UI.show('sheet'); Snd.play('ui'); } return true; } // a quick second Esc is still closing things
  if (UI.open === 'talk') { if (/^(KeyF|Space|Enter)$/.test(code)) { if (Talk.pick && Talk.i === Talk.l.length - 1) { if (!Talk.pick[0].fn) return false; ACT.pick(0); return true; } ACT.say(); return true; } if (/^Digit[1-3]$/.test(code)) { ACT.pick(+code[5] - 1); return true; } }
  if (UI.open === 'tip') { if (/^(Space|Enter|KeyF|Escape)$/.test(code)) { const b = uiEl.querySelector('[data-main]'); if (b && code !== 'Escape') b.click(); else ACT.tipok(); } return true; }
  if (UI.open === 'hub' && /^(ArrowLeft|KeyA|ArrowRight|KeyD)$/.test(code)) { ACT.turn(/Left|A$/.test(code) ? -1 : 1); return true; }
  if (UI.open === 'boon' && /^Digit[1-3]$/.test(code)) { const k = run.offer[+code[5] - 1]; if (k) takeBoon(k); return true; }
  if (UI.open === 'lesson') { const ev = eventHere('shrine'), k = /^Digit[1-3]$/.test(code) && ev && ev.offer[+code[5] - 1]; if (k) ACT.lesson(k); return /^Digit/.test(code); }
  const page = { KeyP: 'tree', KeyK: 'skills', KeyJ: 'learn', KeyU: 'gems', KeyL: 'quests', KeyC: 'combos', KeyN: 'names', KeyB: 'bag', KeyT: 'stash', KeyO: 'oath', KeyM: run && P && stepShown() && UI.open !== 'step' && UI.open !== 'atlas' ? 'step' : 'atlas' }[code];
  if (page && (playing || DEEP.includes(UI.open))) { goTo(page); return true; }
  if (playing && code === 'KeyG') { const f = focus(); if (f && f.item) bagItem(f.item); return true; }
  if (playing && code === 'Wear') { const f = focus(); if (f && f.item) wearGround(f.item); return true; }
  if (playing && code === 'KeyH') { useImprints(); return true; }
  if (playing && code === 'KeyF') { interact(); return true; }
  if (playing && code === 'KeyX') { const f = focus(); if (f && f.item) salvage(f.item); return true; }
  return !!UI.open && menuKey(code);
}
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && UI.open && menuCombo(e)) return e.preventDefault();
  if (e.code === 'F11' || e.ctrlKey || e.metaKey || e.altKey) return; Snd.init(); const inField = typing(e.target);
  if (UI.open && menuRaw(e, inField)) return e.preventDefault();
  if (e.code === 'Tab' && UI.open && (inField || (UI.open !== 'sheet' && !(run && DEEP.includes(UI.open))))) return; // keep native focus movement in menus
  if (!UI.open || e.code === 'Tab' || (UI.open === 'talk' && (e.code === 'Space' || e.code === 'Enter')) || (UI.open === 'tip' && e.code !== 'Tab') || UI.open === 'film') e.preventDefault();
  if (e.repeat || (inField && e.code !== 'Escape')) return; Touch.set(false); Input.usingPad = false;
  const c = UI.open || Film.on ? Binds.menu(e.code, Film.on ? 'film' : UI.open) : Binds.key(e.code); if (!onKeyAction(c) && !UI.open) Input.press(c);
});
addEventListener('keyup', e => Input.release(Binds.key(e.code)));
addEventListener('mousemove', e => { if (Input.touch) return; [Input.mx, Input.my] = Frame.at(e.clientX, e.clientY); if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { Input.usingPad = false; byKeys(false); } });
cv.addEventListener('mousedown', e => { Snd.init(); e.preventDefault(); if (UI.open || Input.touch) return; [Input.mx, Input.my] = Frame.at(e.clientX, e.clientY); Input.usingPad = false; const c = Binds.key('M' + e.button); if (!onKeyAction(c)) Input.press(c); });
addEventListener('mouseup', e => { if (e.button > 2) e.preventDefault(); Input.release(Binds.key('M' + e.button)); }); // the side buttons must not leave the page
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', resize);
function autoPause() { Input.clear(); Touch.release(); Save.write(); if (Cloud.dirty.size) Cloud.push(); if (run && !UI.open && run.state === 'play') UI.show('sheet'); if (Snd.ac && document.hidden) Snd.ac.suspend(); }
addEventListener('blur', () => { if (!Input.touch) autoPause(); }); addEventListener('pagehide', autoPause);
addEventListener('orientationchange', () => setTimeout(resize, 350)); if (window.ResizeObserver) new ResizeObserver(() => { if (innerWidth !== Frame.iw || innerHeight !== Frame.ih) resize(); }).observe(document.documentElement);
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); else if (Snd.ac) Snd.ac.resume(); });
addEventListener('beforeunload', () => Save.write());

let lastT = performance.now(), saveT = 0;
/**
 * The world moves in steps of exactly 1/60 s, whatever the screen does, so a dodge, a beat or a stagger is the same on
 * every monitor. Time that does not fill a step waits in owed, and drawing goes that far between the last two steps.
 * A long stall (tab switch, window drag) counts as 50 ms at most.
 */
const STEP = 1 / 60; let owed = 0;
function advance(raw) {
  if (Grab) grabTick();
  let dt = clamp(raw, 0, 0.05); stepFx(dt); tickClock(raw);
  owed += slowed(dt); while (owed > STEP - 1e-6 && run && !UI.open) { owed -= STEP; markPlaces(); step(STEP); } if (!run || UI.open) owed = 0;
}
/** How much time passes in the world during dt real seconds. Each kind of slowness ends exactly when its time is up. */
function slowed(dt) {
  let out = 0; while (dt > 1e-9) {
    if (hitstop > 1e-9) { const s = Math.min(dt, hitstop); hitstop -= s; dt -= s; out += s * 0.06; }
    else if (slowmo > 1e-9) { const s = Math.min(dt, slowmo); slowmo -= s; dt -= s; out += s * 0.32; }
    else if (bullet > 1e-9) { const s = Math.min(dt, bullet); bullet -= s; dt -= s; out += s * 0.4; }
    else { out += dt; dt = 0; }
  } return out;
}
const MOVERS = () => [foes, shots, pets, orbs, items, teles];
/** Before a step: remember where everything is. */
function markPlaces() { const m = o => { o.wx = o.x; o.wy = o.y; }; m(P); m(Cam); for (const l of MOVERS()) for (const o of l) m(o); for (const r of rings) r.wr = r.r; }
/** Draw the moment between the last two steps, then put everything back. Whatever jumped is drawn where it landed. */
const shifted = [];
function drawBetween() {
  const back = 1 - clamp(owed / STEP, 0, 1), t = gameT, put = o => { const dx = o.wx - o.x, dy = o.wy - o.y; if (!(dx || dy) || !(dx * dx + dy * dy < 3600)) return; shifted.push(o, o.x, o.y); o.x += dx * back; o.y += dy * back; };
  put(P); put(Cam); for (const l of MOVERS()) for (const o of l) put(o); for (const r of rings) if (r.wr !== undefined) { r.now = r.r; r.r = lerp(r.r, r.wr, back); } gameT = t - STEP * back;
  try { render(); } finally { gameT = t; for (let i = 0; i < shifted.length; i += 3) { shifted[i].x = shifted[i + 1]; shifted[i].y = shifted[i + 2]; } shifted.length = 0; for (const r of rings) if (r.now !== undefined) { r.r = r.now; r.now = undefined; } }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - lastT) / 1000; lastT = now;
  Input.pollPad(); Perf.frame(raw); Cloud.tick(now); if (run && now > saveT) { saveT = now + 15000; Save.write(); }
  Snd.quiet(!Film.on && run && !UI.open && L && hushed());   // before anything that can end the frame early, so silence never outlasts its room
  const scored = Music.tick(); Title.sound(now / 1000, !run && !Film.on && ['title', 'files', 'updates'].includes(UI.open));
  if (Film.on) { Film.step(clamp(raw, 0, 0.1)); if (Film.on) Film.draw(); return; }
  if (UI.open) drawFaces(now / 1000);
  if (UI.open && UI.solid) stepFx(clamp(raw, 0, 0.05)); // the menu covers the scene, so spare the graphics chip
  else if (run && L && run.state !== 'over') { if (!UI.open) { advance(raw); if (run && !UI.open) tickTips(raw); } if (run) { if (UI.open) render(); else drawBetween(); } } else if (run && L) { stepFx(clamp(raw, 0, 0.05)); render(); }
  else { stepFx(clamp(raw, 0, 0.05)); drawMenu(now / 1000); }
  if (!scored) Snd.music(run && !UI.open && L && P ? (L.locked ? 2 : inFight() ? 1 : 0) : 0);
}
Save.load(); if (window.ENDGAME_COPY) { const fresh = !Save.any(); packedSaves(); if (fresh) Save.open(0); } if (matchMedia('(pointer:coarse)').matches && !window.isDesktop) Touch.set(true); else resize(); UI.show('title'); if (window.isDesktop) Snd.init(); Cloud.boot(); requestAnimationFrame(frame); Updates.boot();
