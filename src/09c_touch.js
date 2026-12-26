/* =====================================================================
   9c. TOUCH: move stick, ability buttons, loot buttons and the phone HUD
   ===================================================================== */
const padEl = document.getElementById('pad');
padEl.innerHTML = `<div class="zone"><i class="ring"><b></b></i></div>${[0, 1, 2, 3, 4].map(i => `<button class="tb a${i}" data-i="${i}" tabindex="-1"><canvas></canvas><u></u><em></em></button>`).join('')}
<button class="tb pot" tabindex="-1" aria-label="Healing draught"><canvas></canvas><em></em></button><button class="tb menu" tabindex="-1" aria-label="Menu"><s></s><s></s><s></s><em></em></button>${[5, 6].map(i => `<button class="tb a${i}" data-i="${i}" tabindex="-1" hidden><canvas></canvas><u></u><em></em></button>`).join('')}<div class="acts"></div>`;
/** Short label for a thumb-sized button. */
const touchVerb = p => p.kind === 'door' ? 'Enter the map' : p.npc && p.go ? 'Talk' : p.kind === 'duelstone' ? 'Choose' : p.kind === 'ringstone' ? 'Touch' : p.kind === 'cache' ? 'Open' : p.kind === 'shrine' ? 'Drink' : p.kind === 'bargain' ? 'Bargain' : p.use.replace(/:.*/, '');
const Touch = {
  scale: 1, cls: null, dpr: 0, acts: null, memo: {},
  set(on) { if (Input.touch === on) return; Input.touch = on; Input.usingPad = on; Input.stick = Input.tAim = null; document.body.classList.toggle('touch', on); resize(); if (UI.open && UI.open !== 'title') UI.refresh(); },
  size() { this.scale = clamp(Math.min(W, H) / 400, 0.85, 1.45); padEl.style.setProperty('--s', this.scale); padEl.classList.toggle('tall', H > W); this.dpr = 0; },
  icons() {
    this.cls = P.kit.join() + maskOn(); this.dpr = DPR; const keep = g, C = CLASSES[P.cls]; padEl.style.setProperty('--c', C.col);
    padEl.querySelectorAll('.tb canvas').forEach((c, i) => { const n = Math.round((i === 0 ? 76 : i > 4 ? 46 : 56) * this.scale * DPR); c.width = c.height = n; g = c.getContext('2d'); g.translate(n / 2, n / 2); const k = n / (i === 0 ? 46 : 42); g.scale(k, k); if (i < 5) { if (maskIcon(i)) { /* drawn */ } else if (P.kit[i]) abilityIcon(P.kit[i], CLASSES[ABIL[P.kit[i]].cls].col); } else { poly([-2.6, -11, 2.6, -11, 2.6, -5, 7.5, 5, 6, 12, -6, 12, -7.5, 5, -2.6, -5], '#e0303a', 1.6, '#ffd8d0'); oval(-2.5, 5, 1.6, 3, '#ff9a88', 0); } });
    g = keep; this.extras(); padEl.querySelectorAll('.tb').forEach((b, i) => { if (i < 5) { const id = P.kit[i]; b.setAttribute('aria-label', id ? ABIL[id].n : 'Empty skill slot'); b.classList.toggle('none', !id); } });
  },
  /** The two buttons that the Unused Page adds. They sit after the draught and the menu. */
  extras() { [5, 6].forEach(i => { const b = padEl.querySelector('.a' + i), c = b.firstElementChild, id = P.kit[i]; b.hidden = !id; if (!id) return; const x = c.getContext('2d'), was = g; g = x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.translate(c.width / 2, c.height / 2); x.scale(c.width / 42, c.width / 42); abilityIcon(id, CLASSES[ABIL[id].cls].col); g = was; b.setAttribute('aria-label', ABIL[id].n); }); },
  syncExtras() { for (const i of [5, 6]) { if (!P.kit[i]) continue; const b = padEl.querySelector('.a' + i); this.put('f' + i, b, '--f', Math.ceil(clamp(P.cd[i] / P.cdm[i], 0, 1) * 40) / 40 || 0); this.put('r' + i, b, 'off', P.cd[i] > 0 || cutOff(i) || P.res < costOf(P.kit[i])); this.put('t' + i, b.lastElementChild, 'text', cutOff(i) ? String(Math.ceil(Math.min(99, P.cut[i] - gameT))) : P.cd[i] > 0.9 ? String(Math.ceil(P.cd[i])) : ''); } },
  put(k, el, prop, v) { if (this.memo[k] === v) return; this.memo[k] = v; if (prop === 'text') el.textContent = v; else if (prop[0] === '-') el.style.setProperty(prop, v); else el.classList.toggle(prop, v); },
  /** Mirror cooldowns, charges and nearby loot onto the buttons. */
  sync(F) {
    if (this.cls !== P.kit.join() + maskOn() || this.dpr !== DPR) this.icons(); const bs = this.bs || (this.bs = [...padEl.querySelectorAll('.tb')]), A = P.kit.map(id => ABIL[id] || {}), lp = skillPoints(hero(P.cls));
    for (let i = 0; i < 5; i++) { const b = bs[i], f = i ? Math.ceil(clamp(P.cd[i] / P.cdm[i], 0, 1) * 40) / 40 || 0 : 0; this.put('f' + i, b, '--f', f); this.put('r' + i, b, 'off', i > 0 && (P.cd[i] > 0 || cutOff(i) || !!(P.kit[i] && P.res < costOf(P.kit[i])))); this.put('t' + i, b.lastElementChild, 'text', cutOff(i) ? P.cut[i] > gameT + 1e6 ? 'X' : String(Math.ceil(P.cut[i] - gameT)) : i && P.cd[i] > 0.9 ? String(Math.ceil(P.cd[i])) : P.kit[i] === 'rewind' && P.mark ? '!' : !P.kit[i] && lp > 0 ? '+' : ''); }
    for (let i = 1; i < 4; i++) this.put('c' + i, bs[i], 'can', !P.kit[i] && lp > 0); this.put('p', bs[5].lastElementChild, 'text', String(draughts())); this.put('pe', bs[5], 'off', !draughts()); const n = pointsLeft(hero(P.cls)) + lp + questsToClaim(); this.put('m', bs[6].lastElementChild, 'text', n ? String(n) : '');
    this.syncExtras(); const list = !F || P.dead ? [] : F.item ? [['Bag', 'KeyG'], [P.gear[F.item.it.slot] ? 'Swap' : 'Equip', 'Wear'], ['Salvage', 'KeyX']] : [[touchVerb(F.prop), 'KeyF']]; if (!P.dead) for (const k of impCasts()) if (impReady(k)) { list.push(['Trigger', 'KeyH']); break; } const key = list.join();
    if (key !== this.acts) { this.acts = key; const box = padEl.querySelector('.acts'); box.textContent = ''; for (const [t, code] of list) { const b = document.createElement('button'); b.textContent = t; b.className = code === 'KeyF' || code === 'KeyG' ? 'yes' : ''; b.tabIndex = -1; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Snd.init(); onKeyAction(code); }); box.append(b); } }
  }
};
{
  const zone = padEl.querySelector('.zone'), ring = padEl.querySelector('.ring'), knob = ring.firstElementChild; let sid = null, ox = 0, oy = 0;
  const hold = (el, e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* pointer already gone */ } };
  const drop = () => { sid = null; Input.stick = null; ring.style.cssText = ''; knob.style.transform = ''; ring.classList.remove('on'); };
  zone.addEventListener('pointerdown', e => { if (sid !== null) return; hold(zone, e); Snd.init(); sid = e.pointerId; const z = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; ring.style.left = ox - z.left + 'px'; ring.style.top = oy - z.top + 'px'; ring.style.bottom = 'auto'; ring.classList.add('on'); });
  zone.addEventListener('pointermove', e => { if (e.pointerId !== sid) return; const R = 46 * Touch.scale; let x = e.clientX - ox, y = e.clientY - oy; const l = hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } knob.style.transform = `translate(${x}px,${y}px)`; Input.stick = l < R * 0.2 ? null : { x: x / R, y: y / R }; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, e => { if (e.pointerId === sid) drop(); });
  const CODE = ['M0', 'M2', 'KeyQ', 'KeyE', 'Space', 'KeyZ', 'KeyV'];
  padEl.querySelectorAll('[data-i]').forEach(b => {
    const i = +b.dataset.i; let id = null, x0 = 0, y0 = 0;
    b.addEventListener('pointerdown', e => { if (id !== null) return; hold(b, e); Snd.init(); id = e.pointerId; x0 = e.clientX; y0 = e.clientY; b.classList.add('hit'); Input.tAim = null; if (i === 0) Input.press('M0'); else if (i === 4) { Input.press('Space'); Input.buf.Space = 0.25; } else if (!P.kit[i] && skillPoints(hero(P.cls)) > 0 && run && run.state === 'play') { id = null; b.classList.remove('hit'); onKeyAction('KeyJ'); } });
    // Sliding off a button aims by hand; a plain tap picks the nearest foe
    b.addEventListener('pointermove', e => { if (e.pointerId !== id || i === 4) return; const x = e.clientX - x0, y = e.clientY - y0, l = hypot(x, y), s = Touch.scale; if (l > 16 * s) Input.tAim = { a: screenAng(x, y), d: clamp((l - 10 * s) / (80 * s), 0.15, 1) * 400, t: 9, show: i > 0 }; else if (Input.tAim) Input.tAim = null; });
    const up = (e, fire) => { if (e.pointerId !== id) return; id = null; b.classList.remove('hit'); if (i === 0) { Input.release('M0'); Input.tAim = null; } else if (i === 4) Input.release('Space'); else { if (Input.tAim) { Input.tAim.t = fire ? 0.28 : 0; Input.tAim.show = false; } if (fire) Input.buf[CODE[i]] = 0.25; } };
    b.addEventListener('pointerup', e => up(e, true)); b.addEventListener('pointercancel', e => up(e, false));
  });
  padEl.querySelector('.pot').addEventListener('pointerdown', e => { e.preventDefault(); Snd.init(); Input.buf.KeyR = 0.2; });
  padEl.querySelector('.menu').addEventListener('click', () => { Snd.init(); if (run && run.state === 'play') onKeyAction('KeyI'); });
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') Touch.set(true); }, true);
  cv.addEventListener('pointerdown', e => { const s = BigMap.spot; if (Touch.on && s && e.clientX > s[0] && e.clientX < s[0] + s[2] && e.clientY > s[1] && e.clientY < s[1] + s[3]) onKeyAction('Tab'); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 2 && Input.touch) Touch.set(false); }, true);
  // Phones only unlock sound at the end of a touch
  addEventListener('touchend', () => Snd.init(), { passive: true });
  for (const el of [padEl, cv]) for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => { if (e.cancelable && !(e.target.closest && e.target.closest('.menu'))) e.preventDefault(); }, { passive: false });
  addEventListener('gesturestart', e => e.preventDefault()); Touch.release = drop;
}

/** Heads-up display for touch: thin gauges at the top, with the thumbs free below. */
function hudTouch(F) {
  const u = Touch.scale, vw = W / u, vh = H / u, C = CLASSES[P.cls], us = u * DPR * KP, tall = H > W, cx = vw / 2; Touch.sync(F);
  g.setTransform(KP, 0, 0, KP, 0, 0); const low = P.hp / P.st.maxHp < 0.3 && !P.dead ? 0.24 + Math.sin(gameT * 6) * 0.1 : 0, ra = Math.max(low, redFlash * 0.55);
  if (ra > 0 || P.over > 0) { const r = Math.max(cv.width, cv.height) * 0.6, vg = g.createRadialGradient(cv.width / 2, cv.height / 2, r * 0.5, cv.width / 2, cv.height / 2, r); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, ra > 0 ? `rgba(160,8,30,${ra + 0.2})` : 'rgba(91,78,58,.5)'); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height); }
  g.setTransform(us, 0, 0, us, 0, 0);
  const bar = (x, y, w, h, f, c, bg = '#1d1a14') => { g.fillStyle = '#0a0908'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = bg; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * clamp(f, 0, 1), h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, w * clamp(f, 0, 1), 2); };
  const bw = tall ? 150 : 176, he = hero(P.cls); bar(12, 12, bw, 15, P.hp / P.st.maxHp, P.hitInv > 0.3 ? '#ffb0a0' : '#e0403c', '#3a0a18'); label(Math.ceil(P.hp) + ' / ' + P.st.maxHp, 12 + bw / 2, 24, 12, '#fff', 'center');
  if (P.cls === 'warden') for (let i = 0; i < P.st.maxCharge; i++) { const w = (bw - (P.st.maxCharge - 1) * 5) / P.st.maxCharge; bar(12 + i * (w + 5), 34, w, 7, P.res - i, C.resCol); } else bar(12, 34, bw, 7, resFrac(), P.over > 0 ? '#ffffff' : C.resCol);
  g.fillStyle = '#1d1a14'; g.fillRect(12, 47, bw, 3); g.fillStyle = '#a79273'; g.fillRect(12, 47, bw * clamp(he.lvl >= CHAR_MAX ? 1 : he.xp / charNeed(he.lvl), 0, 1), 3);
  let y = 66; if (P.over > 0) { label('Overdrive ' + Math.min(3, P.overKills) + ' of 3', 12, y, 12, '#bff0ff'); y += 16; } else if (P.cls === 'blight' && P.res >= 100) { label('Critical Mass', 12, y, 12, '#d8ff8a'); y += 16; } else if (P.cls === 'scriv' && P.res >= 100) { label('Next skill is Signed', 12, y, 12, '#c9adff'); y += 16; } else if (P.cls === 'bell' && P.res >= 1) { label('Tempo ' + Math.floor(P.res), 12, y, 12, '#ffe07a'); y += 16; } else if (P.tethers) { label(P.tethers + (P.tethers > 1 ? ' Threads' : ' Thread'), 12, y, 12, '#ffb3cb'); y += 16; }
  const bk = Object.keys(run.boons); bk.forEach((k, i) => label(BOONS[k].ic, 20 + (i % 8) * 20, y + (i >> 3) * 18, 15, '#ff9ab0', 'center', '"Segoe UI Symbol","Apple Symbols",sans-serif', 400)); if (bk.length) y += 18 * Math.ceil(bk.length / 8);
  const sa = inHub() ? 1 : glance('shards', Save.d.shards + ' ' + carrying()); if (sa > 0) { g.globalAlpha = sa; poly([16, y - 11, 20, y - 5, 16, y + 2, 12, y - 5], '#9fe8ff', 1); label(shardLine(), 26, y, 12, '#e6faff'); y += 16; } g.globalAlpha = 1; y += holdRow(12, y, 20); y += impRow(12, y, 18);
  if (Save.d.task) { const q = Save.d.task, a = glance('task', q.k + q.n); if (a > 0) { g.globalAlpha = a; label(`${FOES[q.k].n} ${q.n} of ${q.need}`, 12, y, 12, '#cdc8c1'); } } g.globalAlpha = 1;
  const ms = 0.7, mw = (MW + MH) * R2 * ms, mh = mw / 2, mx = vw - mw - 62, my = 8; if (BigMap.on) bigMap(cx, vh / 2); else drawMap(mx, my, ms); BigMap.spot = [mx * u, my * u, mw * u, mh * u]; const at = whereAmI(); if (!inFight() && !(run.intro > 0)) { const q = followed(); label(q[1], vw - 12, my + mh + 16, 12, '#e6cfa0', 'right'); }
  if (Save.d.opt.xp && !tall) run.feed.slice(-3).forEach((f, i) => { g.globalAlpha = Math.min(1, f.t * 1.6); label(`${SKILLS[f.k].n} +${f.v}`, vw - 12, my + mh + 34 + i * 15, 12, SKILLS[f.k].col, 'right'); }); g.globalAlpha = 1;
  const b = run.boss; if (b && !b.dead) { const w = tall ? vw - 40 : Math.min(280, vw - 440), x = cx - w / 2 - (tall ? 0 : 6), by = tall ? 132 : 30; label(b.boss.n, x + w / 2, by - 8, 13, '#efece8', 'center'); bar(x, by, w, 9, b.hp / b.max, b.inv > 0 ? '#aaa49a' : '#d42a44'); g.fillStyle = '#1d1a14'; g.fillRect(x + w * 0.33, by, 2, 9); g.fillRect(x + w * 0.66, by, 2, 9); }
  eventHud(cx, tall ? 132 : 34, tall ? 200 : 180); const ty = vh * (tall ? 0.27 : 0.3); toasts.forEach((t, i) => { g.globalAlpha = Math.min(1, t.t * 2.5, (t.m - t.t) * 8); label(t.txt, cx, ty + (run.intro > 0 ? 50 : 0) + i * 22, 16, t.col, 'center'); }); g.globalAlpha = 1;
  if (run.intro > 0) { g.globalAlpha = clamp(Math.min(run.intro, 3.2 - run.intro) * 2, 0, 1); label(at[0], cx, ty, tall ? (at[0].length > 17 ? 22 : 30) : 38, '#eae7e3', 'center'); label(at[1], cx, ty + 22, 14, '#b6aea2', 'center'); g.globalAlpha = 1; }
  if (F && F.item && !L.locked) comparePanel(F.item.it, vw, vh);
}
