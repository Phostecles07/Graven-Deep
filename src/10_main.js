/* =====================================================================
   10. MAIN: events and the clamped game loop
   ===================================================================== */
/** Keys that act immediately instead of being buffered for the player update. */
function onKeyAction(code) {
  if (Film.on) { if (/^(Escape|Space|Enter|KeyF)$/.test(code)) ACT.skip(); return true; }
  const playing = run && !UI.open && run.state === 'play';
  if (code === 'Tab' || code === 'KeyI' || code === 'Escape') { if (DEEP.includes(UI.open)) { if (run && code !== 'Escape') UI.hide(); else ACT.back(); } else if (UI.open === 'shrine') ACT.unshrine(); else if (UI.open === 'updates') ACT.unupdates(); else if (UI.open === 'files') ACT.unfiles(); else if (UI.open === 'talk') ACT.say(); else if (UI.open === 'chisel') ACT.resume(); else if (playing) { UI.show('sheet'); Snd.play('ui'); } return true; }
  if (UI.open === 'talk') { if (/^(KeyF|Space|Enter)$/.test(code)) { if (Talk.pick && Talk.i === Talk.l.length - 1) { if (!Talk.pick[0].fn) return false; ACT.pick(0); return true; } ACT.say(); return true; } if (/^Digit[1-3]$/.test(code)) { ACT.pick(+code[5] - 1); return true; } }
  if (UI.open === 'tip') { if (/^(Space|Enter|KeyF|Escape)$/.test(code)) { const b = uiEl.querySelector('[data-main]'); if (b && code !== 'Escape') b.click(); else ACT.tipok(); } return true; }
  if (UI.open === 'hub' && /^(ArrowLeft|KeyA|ArrowRight|KeyD)$/.test(code)) { ACT.turn(/Left|A$/.test(code) ? -1 : 1); return true; }
  if (UI.open === 'boon' && /^Digit[1-3]$/.test(code)) { const k = run.offer[+code[5] - 1]; if (k) takeBoon(k); return true; }
  if (UI.open === 'lesson') { const ev = eventHere('shrine'), k = /^Digit[1-3]$/.test(code) && ev && ev.offer[+code[5] - 1]; if (k) ACT.lesson(k); return /^Digit/.test(code); }
  const page = { KeyP: 'tree', KeyK: 'skills', KeyJ: 'learn', KeyU: 'gems', KeyL: 'quests', KeyC: 'combos', KeyN: 'names', KeyB: 'bag', KeyM: run && P && stepShown() ? 'step' : null }[code];
  if (page && (playing || (run && DEEP.includes(UI.open)) || UI.open === 'sheet')) { if (UI.open === page) UI.hide(); else ACT.page(page); return true; }
  if (playing && code === 'KeyG') { const f = focus(); if (f && f.item) bagItem(f.item); return true; }
  if (playing && code === 'Wear') { const f = focus(); if (f && f.item) wearGround(f.item); return true; }
  if (playing && code === 'KeyF') { interact(); return true; }
  if (playing && code === 'KeyX') { const f = focus(); if (f && f.item) salvage(f.item); return true; }
  return false;
}
addEventListener('keydown', e => {
  if (e.code === 'F11' || e.ctrlKey || e.metaKey || e.altKey) return; Snd.init(); const inField = e.target && e.target.tagName === 'INPUT';
  if (e.code === 'Tab' && UI.open && UI.open !== 'sheet' && !(run && DEEP.includes(UI.open))) return; // keep native focus movement in menus
  if (!UI.open || e.code === 'Tab' || (UI.open === 'talk' && (e.code === 'Space' || e.code === 'Enter')) || (UI.open === 'tip' && e.code !== 'Tab') || UI.open === 'film') e.preventDefault();
  if (e.repeat || (inField && e.code !== 'Escape' && e.code !== 'Tab')) return; Touch.set(false); Input.usingPad = false;
  if (!onKeyAction(e.code) && !UI.open) Input.press(e.code);
});
addEventListener('keyup', e => Input.release(e.code));
addEventListener('mousemove', e => { if (Input.touch) return; [Input.mx, Input.my] = Frame.at(e.clientX, e.clientY); if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) Input.usingPad = false; });
cv.addEventListener('mousedown', e => { Snd.init(); e.preventDefault(); if (UI.open || Input.touch) return; [Input.mx, Input.my] = Frame.at(e.clientX, e.clientY); Input.usingPad = false; Input.press('M' + e.button); });
addEventListener('mouseup', e => Input.release('M' + e.button));
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', resize);
function autoPause() { Input.clear(); Touch.release(); Save.write(); if (Cloud.dirty.size) Cloud.push(); if (run && !UI.open && run.state === 'play') UI.show('sheet'); if (Snd.ac && document.hidden) Snd.ac.suspend(); }
addEventListener('blur', () => { if (!Input.touch) autoPause(); }); addEventListener('pagehide', autoPause);
addEventListener('orientationchange', () => setTimeout(resize, 350)); if (window.ResizeObserver) new ResizeObserver(() => { if (innerWidth !== Frame.iw || innerHeight !== Frame.ih) resize(); }).observe(document.documentElement);
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); else if (Snd.ac) Snd.ac.resume(); });
addEventListener('beforeunload', () => Save.write());

let lastT = performance.now(), saveT = 0;
/**
 * Variable-rate loop with a hard clamp: a long stall (tab switch, window drag) advances the
 * world by at most 50 ms, split into sub-steps no longer than 1/60 s, so physics cannot break.
 */
function advance(raw) {
  if (Grab) grabTick();
  let dt = clamp(raw, 0, 0.05); stepFx(dt); tickClock(raw);
  if (hitstop > 0) { hitstop -= dt; dt *= 0.06; }
  if (slowmo > 0) { slowmo -= dt; dt *= 0.32; }
  else if (bullet > 0) { bullet -= dt; dt *= 0.4; }
  const n = Math.max(1, Math.ceil(dt * 60 - 0.01)); for (let i = 0; i < n && run && !UI.open; i++) step(dt / n);
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - lastT) / 1000; lastT = now;
  Input.pollPad(); Perf.frame(raw); Cloud.tick(now); if (run && now > saveT) { saveT = now + 15000; Save.write(); }
  const scored = Music.tick(); Title.sound(now / 1000, !run && !Film.on && ['title', 'files', 'updates'].includes(UI.open));
  if (Film.on) { Film.step(clamp(raw, 0, 0.1)); if (Film.on) Film.draw(); return; }
  if (UI.open) drawFaces(now / 1000);
  if (UI.open && UI.solid) stepFx(clamp(raw, 0, 0.05)); // the menu covers the scene, so spare the graphics chip
  else if (run && L && run.state !== 'over') { if (!UI.open) { advance(raw); if (run && !UI.open) tickTips(raw); } if (run) render(); } else if (run && L) { stepFx(clamp(raw, 0, 0.05)); render(); }
  else { stepFx(clamp(raw, 0, 0.05)); drawMenu(now / 1000); }
  Snd.quiet(run && !UI.open && L && hushed()); if (!scored) Snd.music(run && !UI.open && L && P ? (L.locked ? 2 : inFight() ? 1 : 0) : 0);
}
Save.load(); if (window.ENDGAME_COPY) { const fresh = !Save.any(); packedSaves(); if (fresh) Save.open(0); } if (matchMedia('(pointer:coarse)').matches && !window.isDesktop) Touch.set(true); else resize(); UI.show('title'); if (window.isDesktop) Snd.init(); Cloud.boot(); requestAnimationFrame(frame); Updates.boot();
