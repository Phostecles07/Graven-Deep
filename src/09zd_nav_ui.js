/* =====================================================================
   9zd. GETTING ABOUT IN MENUS: keys and pads, one step back, moving and using things quickly,
   looking at two items side by side, finding things on the charts, and undoing points
   ===================================================================== */
const PAGE_KEY = { sheet: 'KeyI', names: 'KeyN', skills: 'KeyK', bag: 'KeyB', stash: 'KeyT', learn: 'KeyJ', gems: 'KeyU', combos: 'KeyC', tree: 'KeyP', oath: 'KeyO', quests: 'KeyL', atlas: 'KeyM' };
/** Pages that open where they were left. The others are questions, and always start fresh. */
const KEEPS = name => name !== 'quit' && (DEEP.includes(name) || name === 'shrine' || name === 'files');
/** The page, and the shelf of it that is open: each has its own memory. */
const placeKey = () => UI.open + (UI.open === 'stash' ? ':' + Deep.shelf : UI.open === 'bag' ? ':' + Deep.pocket : '');
const typing = el => !!el && el.tagName === 'INPUT' && !/^(checkbox|range)$/.test(el.type);
const byKeys = on => { if (Input.keys === on) return; Input.keys = on; document.body.classList.toggle('keys', on); if (on) Side.hide(); };
const menuBack = () => { UI.shut = performance.now(); };

/* ---------- Which thing has the focus, in words that outlive a redraw ---------- */
const NAMED = ['act', 'node', 'spot', 'opt', 'find', 'seek'];
function focusName(el) { if (!el || !uiEl.contains(el)) return null; const k = NAMED.find(n => n in el.dataset); return k ? [k, el.dataset[k]] : null; }
/** The same thing again. When it was a numbered place in a list that got shorter, the last place before it. */
function focusFind(f) {
  if (!f) return null; const at = v => uiEl.querySelector(`[data-${f[0]}="${CSS.escape(v)}"]:not([disabled])`), b = at(f[1]); if (b) return b;
  const m = f[0] === 'act' && f[1].match(/^(.*?:[a-z]?)(\d+)$/); if (m) for (let i = +m[2] - 1; i >= 0; i--) { const q = at(m[1] + i); if (q) return q; } return null;
}
const firstFocus = () => uiEl.querySelector('[data-main]:not([disabled])') || uiEl.querySelector('.r.sel,.cell.on,.niche.on,.nd.sel,#wall .sel') || uiEl.querySelector('.cell[data-act],.niche') || uiEl.querySelector('.body .r,.body .list button:not([disabled]),.nd[tabindex="0"]') || uiEl.querySelector('.body button:not([disabled])') || uiEl.querySelector('button:not([disabled])');
function focusOn(b, seen = true) { b.focus({ preventScroll: true }); if (seen && !b.closest('svg')) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
const focused = () => { const el = document.activeElement; return el && el !== uiEl && uiEl.contains(el) ? el : null; };
const GROUPS = '.grid,.doll,.list,.pane,.tabs,.bar,.tools,.binds,.twists,.boons,svg,footer';
/** Step the focus up, down, left or right to the nearest thing that way, keeping to the same group when it can. dir: 0 up, 1 down, 2 left, 3 right. */
function moveFocus(dir) {
  const cur = focused(); if (!cur) { const b = focusFind((UI.last[UI.key] || {}).focus) || firstFocus(); if (b) { focusOn(b); return true; } return false; }
  const list = [...uiEl.querySelectorAll('button:not([disabled]),input,[data-node][tabindex="0"],[data-spot][tabindex="0"],g[data-act]')], [ux, uy] = [[0, -1], [0, 1], [-1, 0], [1, 0]][dir], r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, home = cur.closest(GROUPS); let best = null, least = 1e9;
  for (const q of list) {
    if (q === cur) continue; const s = q.getBoundingClientRect(); if (!s.width) continue; const dx = s.left + s.width / 2 - cx, dy = s.top + s.height / 2 - cy, on = dx * ux + dy * uy; if (on < 6) continue;
    // How far off the line it lies, counted from edge to edge so that a wide button is easy to reach
    const off = ux ? Math.max(0, Math.abs(dy) - (r.height + s.height) / 2 + 4) : Math.max(0, Math.abs(dx) - (r.width + s.width) / 2 + 4), aside = ux ? Math.abs(dy) : Math.abs(dx), v = on + off * 3 + aside * 0.3 + (q.closest(GROUPS) === home ? 0 : 160); if (v < least) { least = v; best = q; }
  }
  if (best) focusOn(best); return !!best;
}

/* ---------- Pages in a row ---------- */
/** Every stop that Q and E go through: the pages of the rail in order, with each shelf of the stash as one. */
const stops = () => tabsNow().flatMap(t => t[3].flatMap(s => s[0] === 'stash' ? SHELVES.map(q => ['stash', q[0]]) : [[s[0]]]));
const beside = (l, i, d) => l[(i + d + l.length) % l.length];
function turnPage(d, far) {
  if (!DEEP.includes(UI.open) || UI.open === 'quit') { const l = [...uiEl.querySelectorAll('.seg button')], i = l.findIndex(b => b.classList.contains('on')); if (l.length) beside(l, i, d).click(); return; }
  if (far) { const l = tabsNow(), t = beside(l, l.findIndex(q => q[3].some(s => s[0] === UI.open)), d); return ACT.page(t[3].some(s => s[0] === Tab[t[0]]) ? Tab[t[0]] : t[3][0][0]); }
  const l = stops(), [p, s] = beside(l, l.findIndex(q => q[0] === UI.open && (!q[1] || q[1] === Deep.shelf)), d); if (s && s !== Deep.shelf) { Deep.shelf = s; Deep.leaf = 0; Deep.kept = null; } ACT.page(p);
}
/** Open a page by its key. The key of the page that is open closes it. */
function goTo(p) {
  if (UI.open === p) return run ? UI.hide() : ACT.back(); const ok = tabsNow().some(t => t[3].some(s => s[0] === p)); if (ok) return ACT.page(p);
  Snd.play('deny'); if (run && !UI.open) toast(p === 'stash' ? 'The stash is in the Sanctuary' : p === 'atlas' ? 'Finish the story to see the Atlas' : 'Not here', '#ff9aa6', 2);
}

/* ---------- One step back: Esc, Backspace and B close whatever is on top, and never more ---------- */
function stepBack() {
  const p = UI.open, box = uiEl.querySelector('[data-find],[data-seek]'), el = document.activeElement; menuBack();
  if (Deep.aim && (p === 'bag' || p === 'stash')) { Deep.aim = Deep.sure = null; return redraw(); }
  if (Files.sure && p === 'files') return ACT.filesure(); if (Deep.sure) { Deep.sure = null; Deep.msg = ''; return redraw(); }
  if (Side.on) return Side.hide(true);
  if (box && box.value) { box.value = ''; box.dispatchEvent(new Event('input')); return; } if (typing(el)) return el.blur();
  if (p === 'quit' && Deep.from && Deep.from !== 'quit') { Snd.play('ui'); return UI.show(Deep.from); }
  if (DEEP.includes(p)) return ACT.back(); const f = { shrine: 'unshrine', updates: 'unupdates', files: 'unfiles', chisel: 'resume', talk: 'say', tip: 'tipok', film: 'skip' }[p]; if (f) ACT[f]();
}

/* ---------- Keys ---------- */
const DIRS = { ArrowUp: 0, KeyW: 0, ArrowDown: 1, KeyS: 1, ArrowLeft: 2, KeyA: 2, ArrowRight: 3, KeyD: 3 };
const CALM = new Set(['boon', 'lesson', 'fallen', 'pitend', 'riftend', 'ending', 'tip', 'chisel', 'story']);
/** Keys still held or mashed from the fight must not answer a menu that has just appeared. */
const settled = () => performance.now() - UI.at > (CALM.has(UI.open) ? 700 : 120);
/** Press whatever has the focus. */
function pressFocus() { const b = focused(); if (!b) { const q = firstFocus(); if (q) focusOn(q); return; } if (b.type === 'checkbox') return b.click(); if (b.tagName !== 'INPUT') b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
/** Slide a volume bar with the pad or the arrows. */
function nudge(el, d) { el.value = +el.value + d * 0.05; el.dispatchEvent(new Event('input')); }
/** Keys that move the focus or press things. Seen before anything else, so that holding one repeats. True when used. */
function menuRaw(e, inField) {
  const c = inField ? e.code : Binds.menu(e.code, UI.open), p = UI.open, dir = DIRS[c]; if (p === 'film' || p === 'talk') return false;
  if (inField) { if (c === 'Tab' || c === 'ArrowDown' || c === 'Enter') { if (c === 'Enter' && 'seek' in e.target.dataset) { Seek.next(); return true; } byKeys(true); const b = uiEl.querySelector('#shelf [data-act]') || uiEl.querySelector('.nd.hit,#wall .hit'); if (b) focusOn(b); return !!b; } return false; }
  if (dir !== undefined) {
    if (p === 'hub' && dir > 1 && !(focused() && focused().closest('footer,.corner'))) return false; if (!settled()) return true;
    const el = focused(); byKeys(true); if (el && el.type === 'range' && dir > 1) nudge(el, dir === 3 ? 1 : -1); else moveFocus(dir); return true;
  }
  if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') { if (p === 'tip') return false; if (!e.repeat && settled()) { byKeys(true); pressFocus(); } return true; }
  if (c === 'Backspace') { if (!e.repeat && KEEPS(p)) stepBack(); return true; }
  if (c === 'Slash') { const b = uiEl.querySelector('[data-find],[data-seek]'); if (b) b.focus(); return !!b; }
  if (/^(KeyQ|KeyE|PageUp|PageDown)$/.test(c) && (KEEPS(p) || p === 'chisel')) { if (!e.repeat) { turnPage(c === 'KeyE' || c === 'PageDown' ? 1 : -1, e.shiftKey); } return true; }
  return false;
}
/** Keys that act on the thing with the focus, once per press. */
function menuKey(c) {
  if (c === 'KeyF') { const b = focused(); return !!b && smartUse(b); } if (c === 'KeyX') { const b = focused(); return !!b && sendOver(b); }
  if (c === 'Home' && CHART[UI.open]) { ACT[UI.open === 'tree' ? 'treeview' : 'markview']('home'); return true; } if (c === 'Home' && UI.open === 'atlas') { ACT.wview('home'); return true; } return false;
}
/** Ctrl with a letter, while a menu is open. */
function menuCombo(e) {
  if (e.code === 'KeyF') { const b = uiEl.querySelector('[data-find],[data-seek]'); if (b) { b.focus(); b.select(); } return !!b; }
  if (e.code === 'KeyZ' && !typing(e.target) && Undo.ready()) { ACT.undo(); return true; }
  if ((e.code === 'Enter' || e.code === 'Space') && focused()) return sendOver(focused()); return false;
}

/* ---------- Pads: A presses, B steps back, X moves over, Y uses, bumpers turn pages, triggers change tabs ---------- */
function menuPad(i) {
  const p = UI.open; byKeys(true); if (p === 'film') { if (i < 2) ACT.skip(); return true; } if (i === 8 || i === 9) return false; if (i >= 12 && i <= 15) return true;   // held directions are menuStick's
  if (i === 1) stepBack(); else if (i === 0) { if (p === 'talk' && !focused()) ACT.say(); else if (settled()) pressFocus(); } else if (i === 4 || i === 5) turnPage(i === 5 ? 1 : -1); else if (i === 6 || i === 7) turnPage(i === 7 ? 1 : -1, true); else if (i === 11) menuKey('Home');
  else if (focused()) { if (i === 2) sendOver(focused()) || (Undo.ready() && ACT.undo()); if (i === 3) smartUse(focused()); } return true;
}
const Held = { d: -1, t: 0 };
/** The directions of the pad and its left stick: once at a press, then again and again while held. */
function menuStick(p) {
  const on = i => p.buttons[i] && p.buttons[i].pressed, x = p.axes[0] || 0, y = p.axes[1] || 0, d = on(12) ? 0 : on(13) ? 1 : on(14) ? 2 : on(15) ? 3 : hypot(x, y) < 0.55 ? -1 : Math.abs(x) > Math.abs(y) ? (x < 0 ? 2 : 3) : y < 0 ? 0 : 1, now = performance.now();
  if (d < 0) { Held.d = -1; return; } if (d === Held.d && now < Held.t) return; Held.t = now + (d === Held.d ? 95 : 330); Held.d = d; if (UI.open === 'film' || !settled()) return;
  Touch.set(false); Input.usingPad = true; byKeys(true); const el = focused(); if (el && el.type === 'range' && d > 1) nudge(el, d === 3 ? 1 : -1); else moveFocus(d);
}

/* ---------- Moving over and using ---------- */
/** The key of the item a square, a row or a niche stands for. */
const itemIn = el => { const b = el.closest && el.closest('[data-act]'), m = b && b.dataset.act.match(/^(?:carry|keep|item|aimat):([bsu]\d+|g[a-z]+)$|^gear:([a-z]+)$/); return !m ? null : m[1] || (hero().gear[m[2]] ? 'g' + m[2] : null); };
/** Things a menu should think twice about: they cannot be made again. */
const precious = it => it.rar === 3 || !!(it.ult || it.une || it.epi || it.over || it.bind || it.mir || it.gilt || it.slate || it.word || it.imp || (it.syl || []).some(k => SYLS[k].t > 2));
/** Asks once more before something precious is broken. True while the question stands. */
function askFirst(k) { const q = itemAt(k); if (!q || q.it.fav || !precious(q.it) || Deep.sure === 'trash' + k) { Deep.sure = null; return false; } Deep.sure = 'trash' + k; redraw(); return true; }
/** Corrupting a Mythic or carved item is a gamble with something that cannot be made again. */
function askSeal(q) { if ((!precious(q.it) && !q.it.slate) || Deep.sure === 'seal' + q.key) { Deep.sure = null; return false; } Deep.sure = 'seal' + q.key; Deep.msg = q.it.slate ? `The Slate shows it: ${slateSeal(q.it).msg}. Pick the Seal again to go through with it` : 'Sure? Pick the Seal again. It can be ruined, and never changed after'; redraw(); return true; }
/** Opening another way drops a Remnant when an older one is already waiting. */
function askPast() { const w = Save.d.way; if (!w || !w.fell || !Save.d.past || Deep.sure === 'past') { Deep.sure = null; return false; } Deep.sure = 'past'; Deep.msg = `Sure? Press again. The older Remnant is lost for good, with the ${fmt(Save.d.past.v || 0)} shards it holds${holdToo(Save.d.past.hold)}`; redraw(); return true; }
/** Shift or Ctrl click: from the bag to the stash or back, or off the body. True when there was an item to move. */
function sendOver(el) {
  const k = itemIn(el); if (!k || Deep.aim) return false; Deep.sure = null; Deep.note = '';
  if (k[0] === 'g') { if (takeOff(k.slice(1))) { Deep.sel = null; changed(); } else no(); return true; }
  if (!atStash()) { Deep.note = 'The stash is in the Sanctuary'; no(); UI.refresh(); return true; } Deep.sel = null; ACT.move(k); return true;
}
/** Right click: wear an item, use a thing, give a point back. True when it meant something. */
function smartUse(el) {
  const node = el.closest('[data-node]'); if (node) return givePoint(node.dataset.node); const use = el.closest('.line') && el.closest('.line').querySelector('[data-act^="use:"]'); if (use) { ACT.use(use.dataset.act.slice(4)); return true; }
  const k = itemIn(el); if (!k) return false; if (Deep.aim) ACT.aimat(k); else if (k[0] === 'g') return false; else ACT.puton(k); return true;
}
uiEl.addEventListener('contextmenu', e => { e.preventDefault(); if (!Input.touch) { Snd.init(); smartUse(e.target); } });

/**
 * What each thing that stacks can be used on, by the first part of its picture's key.
 * gear, map: whether it works on that item or map. ask: asks once more before it is done, true while the question stands. run: do it, giving a message, true, or false. go: only a page where it is used.
 * A new currency needs one entry here and one in PILES, and then has Use, right click and its own marked targets.
 */
const USES = {
  mat(k) {
    if (MATS[k] && MATS[k].syl) return sylUse(MATS[k].syl);
    if (CHASE_USE[k]) return { n: MATS[k].n, t: MATS[k].t, left: () => mat(k), snd: CHASE_USE[k].snd || 'c_' + k, gear: CHASE_USE[k].can, run: CHASE_USE[k].run, ask: CHASE_ASK[k] };
    if (k === 'chisel' || k === 'firstink') return { go: 'bench' }; if (!CRAFT[k] && !MAP_CRAFT[k]) return null; const n = it => craftCost(k, it);
    return { n: MATS[k].n, t: CRAFT[k] ? MATS[k].t : MAP_CRAFT[k].t, left: () => mat(k), snd: k === 'sigil' ? 'boom' : 'clank', gear: CRAFT[k] && (it => !locked(it) && mat(k) >= n(it) && CRAFT[k].can(it)), map: MAP_CRAFT[k] && (m => !m.cor && mat(k) > 0 && MAP_CRAFT[k].can(m)), run: (it, map) => map ? craftMap(k, it) : craft(k, it, 1), pick: k === 'ash' ? 'craft' : null, ask: k === 'sigil' && askSeal };
  },
  ore: t => ({ n: ORES[t].n, t: `Tempers gear by +${temperGain(+t)}%, for 2 ore and 3 scrap.`, left: () => mat('ore' + t), snd: 'clank', gear: it => canTemper(it, +t), run: it => temper(it, +t) }),
  epi: k => ({ n: `Rubbing of ${EPIS[k].n}`, t: `${EPIS[k].t}. Pick what to cut it into.`, left: () => mat('rub_' + k), gear: it => !epiBar(it, k, (it.stats.find(isAff) || [])[0]), pick: 'epi' }),
  jewel: (k, z) => ({ n: `${JEWEL_Q[z]} ${JEWELS[k].n}`, t: 'Fills an empty socket.', left: () => (jewels()[k] || [])[z] || 0, snd: 'drop', gear: it => !locked(it) && holes(it) > 0, run: it => setJewel(it, k, +z) }),
  draught: k => ({ n: DRAUGHTS[k].n, t: `${DRAUGHTS[k].t}. It cannot be poured back.`, left: () => pours()[k] || 0, snd: k === 'black' ? 'boom' : 'glass', map: m => canPour(k, m), run: m => pour(k, m) }),
  herb: () => ({ go: 'brew' }), wax: () => ({ go: 'maps' }), gem: () => ({ go: 'gems' }), map: () => ({ go: 'atlas' }), scrap: () => ({ go: 'atlas' }), frag: () => ({ go: 'atlas' }), lastkey: () => ({ go: 'atlas' })
};
const useOf = key => { const [k, ...a] = key.split('.'); return USES[k] ? USES[k](...a) : null; };
const canUse = q => { const U = useOf(q.use || q.art); return !!U && (!U.go || tabsNow().some(t => t[3].some(s => s[0] === U.go))); };
/** Everything the picked thing could go on, with what it does not fit left dim. */
function aimPage() {
  const U = useOf(Deep.aim), left = U.left(), hit = Deep.aimed && itemAt(Deep.aimed), it = hit && hit.it, worn = SLOTS.filter(s => hero().gear[s]).map(s => ({ it: hero().gear[s], key: 'g' + s })); let fit = 0;
  const cell = q => { const ok = left > 0 && U.gear(q.it); if (ok) fit++; return square(q, q.key === Deep.aimed, 'aimat').replace('class="cell', `class="cell ${ok ? 'fits' : 'nofit'}`); };
  const group = (t, l) => l.length ? cap(t) + `<div class="grid big">${l.map(cell).join('')}</div>` : '';
  const gear = U.gear ? group('Worn', worn) + group('Bag', shelfItems('b').sort(BY[sorted()])) + group('Uniques', shelfItems('u').sort(BY[sorted()])) + group('Stash', shelfItems('s').sort(BY[sorted()])) : '';
  const maps = U.map ? cap('Maps') + (Save.d.maps.map((m, i) => { const ok = left > 0 && U.map(m); if (ok) fit++; return row('aimat:m' + i, Deep.aimed === 'm' + i, RARITY[m.r].col, esc(mapName(m)), `T${m.t}`, mapArt(m), ok ? 'fits' : 'nofit'); }).join('') || '<p class="dim">No maps.</p>') : '', m = Deep.aimed && Deep.aimed[0] === 'm' ? Save.d.maps[Deep.aimed.slice(1)] : null;
  const pane = `${Deep.msg ? `<p class="up1 msg">${esc(Deep.msg)}</p>` : ''}${it ? itemHtml(it, it.slot) + (it.slate ? slatePane(it) : '') : m ? `<div class="ihead">${mapArt(m)}<div><h3>${esc(mapName(m))}</h3><p class="dim">Tier ${m.t}</p></div></div>${mapFacts(m)}` : `<p class="dim">${fit ? 'What it works on is lit. Pick one.' : left ? 'It works on nothing you have now.' : 'None left.'}</p>`}`;
  return page(split(`<div class="aimbar">${artHtml(Deep.aim.split('.').slice(0, 2).join('.'))}<div><b>${esc(U.n)}</b><span>${U.t}</span></div><em>${left}</em><button class="alt" data-act="unaim">Done</button></div>${maps && !gear ? maps : gear + maps}`, pane, 'aim', it ? hue(it) : undefined));
}
Object.assign(ACT, {
  use(key) { const U = useOf(key); if (!U || !atStash()) return no(); if (U.go) return ACT.page(U.go); Deep.aim = key; Deep.aimed = null; Deep.msg = ''; redraw(); },
  unaim() { Deep.aim = Deep.sure = null; Deep.msg = ''; redraw(); },
  aimat(k) {
    const U = useOf(Deep.aim), map = k[0] === 'm', q = map ? { it: Save.d.maps[+k.slice(1)], key: k } : itemAt(k); if (!q || !q.it || !handsFree() || !U.left() || !(map ? U.map && U.map(q.it) : U.gear && U.gear(q.it))) return no();
    if (U.pick) { const e = Deep.aim.split('.')[1], epi = U.pick === 'epi'; ACT.page(epi ? 'bench' : 'forge'); Deep.sel = k; if (epi) { Deep.bmode = 'epi'; Deep.epi = e; } else Deep.mode = 'craft'; return UI.refresh(); }
    Deep.aimed = k; if (U.ask && !map && U.ask(q)) return; const was = q.it.word, r = atWork(() => U.run(q.it, map)); if (!r) return no(); Deep.msg = typeof r === 'string' ? r : 'Done'; changed(q.it.word && !was ? 'word' : typeof U.snd === 'function' ? U.snd(q.it) : U.snd);
  }
});

/* ---------- Two items side by side, beside the pointer or the focus ---------- */
const Side = {
  el: document.body.appendChild(Object.assign(document.createElement('div'), { id: 'itip', hidden: true })), on: null, hushed: null,
  hide(hush) { if (!this.on) return; this.hushed = hush ? this.on : null; this.on = null; this.el.hidden = true; },
  show(b) {
    const k = itemIn(b), q = k && !Input.touch && roomy() && itemAt(k); if (!q) return this.hide(); if (this.on === b || this.hushed === b) return; this.hushed = null; this.on = b;
    const it = q.it, old = q.w ? null : hero().gear[it.slot], bad = wrongClass(it), d = q.w || bad ? [] : deltas(it, old), card = (q2, head, more = '') => `<section style="--c:${hue(q2)}"><small>${head}</small>${itemHtml(q2, q2.slot)}${more}</section>`;
    this.el.innerHTML = card(it, q.w ? 'Worn now' : k[0] === 'b' ? 'In your bag' : 'In the stash', q.w ? '' : bad ? `<p class="dn1">Only the ${CLASSES[it.cls].name} can use this.</p>` : `<ul class="delta">${d.map(x => `<li class="${x[2] ? 'up1' : 'dn1'}"><span>${x[0]}</span>${x[1]}</li>`).join('') || '<li class="dim">Nothing changes</li>'}</ul>`) + (old ? card(old, 'Worn now') : q.w || bad ? '' : `<section><small>Worn now</small><p class="dim">No ${it.slot}</p></section>`);
    paintArt(this.el); this.el.hidden = false; const r = b.getBoundingClientRect(), z = innerWidth >= 1700 && innerHeight >= 900 ? 1.3 : 1, t = this.el.getBoundingClientRect(), right = r.right + 12 + t.width < innerWidth - 8, left = r.left - 12 - t.width > 8;
    this.el.style.left = (right ? r.right + 12 : left ? r.left - 12 - t.width : Math.max(8, innerWidth - t.width - 8)) / z + 'px'; this.el.style.top = (right || left ? clamp(r.top - 20, 8, Math.max(8, innerHeight - t.height - 8)) : r.bottom + 8 + t.height < innerHeight ? r.bottom + 8 : Math.max(8, r.top - t.height - 8)) / z + 'px';
  }
};
const itemEl = e => e.target.closest && e.target.closest('.cell[data-act],.niche[data-act],.r[data-act^="item:"]');
uiEl.addEventListener('pointermove', e => { if (Input.keys || Input.touch) return; const b = itemEl(e); if (!b) { Side.hide(); Side.hushed = null; } else Side.show(b); });
uiEl.addEventListener('pointerleave', () => Side.hide());
uiEl.addEventListener('scroll', () => Side.hide(), true);
uiEl.addEventListener('focusin', e => { if (!Input.keys) return; const b = itemEl(e); if (b) Side.show(b); else Side.hide(); });

/* ---------- Finding things on a chart ---------- */
const NODE_WORD = { key: 'keystone', note: 'notable', sock: 'socket jewel', small: '' };
const Seek = {
  text: { tree: '', atree: '', atlas: '' }, words: {}, at: -1,
  /** Everything a node can be found by. */
  of(p, id) {
    if (p === 'atlas') { const L1 = LORDS[id], a = ATLAS[id]; if (L1) return lordKnown(id) ? `${L1.full} erased lord boss door` : 'erased lord boss door'; if (!a) return 'the unwritten boss door'; const t = spotState(a.i); return `tier ${a.t} ${STATE_TEXT[t]}${heldAt(a.i).length ? ' map held' : ''}${t ? ` ${a.n} ${MAPS[a.b].n} boss ${BOSSES[MAPS[a.b].boss].n} ${a.mod ? MAP_MODS[a.mod][1] : ''}` : ''}`; }
    const w = this.words[p] || (this.words[p] = {}); if (!w[id]) { const n = CHART[p].nodes[id]; w[id] = plain([n.n, CHART[p].text(n), NODE_WORD[n.kind], n.br ? 'bridge' : '', p === 'tree' ? THEMES[n.th] ? THEMES[n.th].n : '' : ATLAS_BRANCHES[n.b] ? ATLAS_BRANCHES[n.b].n : ''].join(' ')); } return w[id];
  },
  svg: () => uiEl.querySelector('[data-seekable]'),
  hits() { return [...this.svg().querySelectorAll('.hit')]; },
  mark() {
    const s = this.svg(), p = UI.open, q = this.text[p]; if (!s) return; const on = !!(q && q.trim()); s.classList.toggle('seeking', on); if (p === 'atlas') uiEl.querySelector('.wall').classList.toggle('dimmed', on); let n = 0;
    s.querySelectorAll('[data-node],[data-spot]').forEach(g1 => { const id = g1.dataset.node || g1.dataset.spot, hit = on && !g1.classList.contains('start') && matches(q, this.of(p, id)); g1.classList.toggle('hit', hit); if (hit) n++; });
    const say = uiEl.querySelector('.seekn'); if (say) say.textContent = on ? n ? `${n} found, Enter shows the next` : 'Nothing found' : '';
  },
  next() { const l = this.hits(); if (!l.length) return no(); this.at = (this.at + 1) % l.length; const g1 = l[this.at]; Snd.play('ui'); lookAt(g1); byKeys(false); preview(g1); },
};
const seekBox = () => roomy() ? `<div class="seekbox"><input type="search" data-seek placeholder="Search, such as ${UI.open === 'tree' ? 'crit or keystone' : UI.open === 'atree' ? 'chisel or boss' : 'tier 9 or a boss'}" aria-label="Search the chart" value="${esc(Seek.text[UI.open])}" autocomplete="off" spellcheck="false"><small class="seekn" aria-live="polite"></small></div>` : '';
/** Bring a node into the middle of what the cards leave free. */
function lookAt(g1) {
  const p = UI.open, V = p === 'atlas' ? Wall.view : CHART[p].view(), id = g1.dataset.node || g1.dataset.spot, n = p === 'atlas' ? LORDS[id] || ATLAS[id] || LAST : CHART[p].nodes[id]; V[0] = n.x - V[2] * 0.42; V[1] = n.y - V[3] * 0.5; if (p === 'atlas') putWall(); else Seek.svg().setAttribute('viewBox', V.join(' '));
}
/** Following the focus: move only when it nears the edge or goes under a card. */
function followNode(g1) { const r = g1.getBoundingClientRect(), pane = uiEl.querySelector('.pane').getBoundingClientRect(); if (r.left < 130 || r.top < 90 || r.bottom > innerHeight - 60 || r.right > (roomy() ? pane.left - 30 : innerWidth - 20)) lookAt(g1); }
/** The way to a node lights up before anything is bought. */
function showPath(svg, C, id) {
  svg.querySelectorAll('.hv').forEach(e => e.classList.remove('hv')); if (!id || C.has(id)) return; const path = new Set(C.path(id)); if (!path.size) return; const own = q => C.has(q) || C.nodes[q].kind === 'start' && (UI.open !== 'tree' || q === treeStart(Save.d.cls));
  for (const q of path) { const e = svg.querySelector(`[data-node="${q}"]`); if (e) e.classList.add('hv'); } svg.querySelectorAll('line[data-l]').forEach(l => { const [a, b] = l.dataset.l.split('|'); if ((path.has(a) && (path.has(b) || own(b))) || (path.has(b) && own(a))) l.classList.add('hv'); });
}
const chartTip = (C, n, own, c) => { const left = UI.open === 'tree' ? pointsLeft() : marksLeft(), back = own && (UI.open === 'tree' ? canRefund(n.id) : canReturn(n.id)); return `<h3>${n.n}</h3>${C.text(n)}<p class="${!own && c && c <= left ? 'up1' : 'dim'}">${own ? `Taken.${back ? ` ${Input.usingPad ? 'Y' : Input.keys ? 'F' : 'Right click'} gives it back${UI.open === 'atree' ? ` for ${MARK_REFUND} shards` : ''}.` : ''}` : !c ? 'Out of reach' : `${c} ${c === 1 ? 'point' : 'points'} away, you have ${left}`}</p>`; };
/** The same card and lit path for a node reached with keys, a pad or the search. */
function preview(g1) {
  const tip = document.getElementById('nodetip'), svg = Seek.svg(), id = g1.dataset.node, C = CHART[UI.open]; if (!roomy() || !tip) return;
  if (C) { const n = C.nodes[id]; if (!n || n.kind === 'start') return; const own = C.has(id); tip.dataset.n = id; tip.style.setProperty('--c', n.col); tip.innerHTML = chartTip(C, n, own, own ? 0 : C.path(id).length); showPath(svg, C, id); }
  else { const a = ATLAS[g1.dataset.spot]; if (!a) { tip.hidden = true; return wallPath(svg, null); } const t = spotState(a.i); tip.style.setProperty('--c', t === 3 ? '#f0c265' : '#a2947b'); tip.innerHTML = `<h3>${t ? esc(a.n) : 'A lost name'}</h3><p class="dim">Tier ${a.t}. ${STATE_TEXT[t]}</p>${wallAway(a.i)}`; wallPath(svg, a.i); }
  tip.hidden = false; const r = g1.getBoundingClientRect(), b = tip.getBoundingClientRect(); tip.style.left = (r.right + 14 + b.width < innerWidth - 340 ? r.right + 14 : r.left - 14 - b.width) + 'px'; tip.style.top = clamp(r.top - 10, 12, innerHeight - b.height - 12) + 'px';
}
function bindSeek(svg) {
  const f = uiEl.querySelector('[data-seek]'); if (f) f.addEventListener('input', () => { Seek.text[UI.open] = f.value; Seek.at = -1; Seek.mark(); }); Seek.mark();
  svg.addEventListener('focusin', e => { const g1 = e.target.closest('[data-node],[data-spot]'); if (g1 && (Input.keys || Input.usingPad) && !Input.touch) { followNode(g1); preview(g1); } });
}
const bindChart = svg => bindSeek(svg), bindWallKeys = svg => bindSeek(svg);

/** The names to carve, one after another, before a spot opens. Nearest first. */
function wallWay(i) { if (spotOpen(i)) return []; const from = {}, q = [i], seen = new Set(q); while (q.length) { const c = q.shift(); for (const t of ATLAS[c].to) if (!seen.has(t)) { seen.add(t); from[t] = c; if (spotOpen(t)) { const p = []; for (let k = t; k !== i; k = from[k]) p.push(k); return p; } q.push(t); } } return []; }
const wallAway = i => { const n = wallWay(i).length; return n ? `<p class="dim">${n} ${n === 1 ? 'name' : 'names'} to carve first</p>` : ''; };
function wallPath(svg, i) { svg.querySelectorAll('.hv').forEach(e => e.classList.remove('hv')); if (i !== null) for (const k of wallWay(i)) { const e = svg.querySelector(`[data-spot="${k}"]`); if (e) e.classList.add('hv'); } }

/* ---------- Giving points back, and taking a change back. It lasts until the menus close. ---------- */
/** One press gives a point back. True when the node was one the hero has. */
function givePoint(id) {
  const C = CHART[UI.open]; if (!C || !C.has(id) || C.nodes[id].kind === 'start') return false; const ok = UI.open === 'tree' ? canRefund(id) : canReturn(id) && Save.d.shards >= MARK_REFUND; C.on(id); if (!ok) { no(); UI.refresh(); return true; } ACT[UI.open === 'tree' ? 'unnode' : 'unmark'](); return true;
}
const Undo = {
  l: [], clear() { this.l.length = 0; }, ready() { const e = this.l[this.l.length - 1]; if (e && (e.d !== Save.d || e.h !== hero())) this.clear(); return this.l.length > 0; },
  /** Remember how things were before fn, and forget it again if fn changed nothing. */
  watch(kind, fn) {
    return v => {
      const d = Save.d, h = hero(), e = { kind, d, h, v, tree: h.tree.slice(), inset: { ...insets(h) }, atree: d.atree.slice(), shards: d.shards, vows: (h.vows && h.vows[h.oath] || []).join() }; this.ready(); this.l.push(e); if (this.l.length > 40) this.l.shift(); fn(v);
      if (kind === 'vow' ? (h.vows && h.vows[h.oath] || []).join() === e.vows : kind === 'tree' ? h.tree.length === e.tree.length : d.atree.length === e.atree.length) this.l.splice(this.l.indexOf(e), 1); else e.paid = e.shards - d.shards;
    };
  },
  back() {
    if (!this.ready()) return false; const e = this.l[this.l.length - 1], h = e.h;
    if (e.kind === 'vow') { if (!vow(e.v)) return false; } else if (e.kind === 'atree') { e.d.atree = e.atree; e.d.shards += e.paid; }
    else {
      h.tree = e.tree; freeFacets(h); const on = insets(h);
      for (const n in e.inset) { const j = e.inset[n], i = facets().indexOf(j); if (on[n] || i < 0 || (LONE.has(j.c) && Object.values(on).some(q => q.c === j.c))) continue; facets().splice(i, 1); on[n] = j; }   // jewels go back into the sockets they fell out of
    }
    this.l.pop(); return true;
  }
};
const undoBtn = () => Undo.ready() ? `<button class="quiet undo" data-act="undo">Undo${Input.touch ? '' : ' <kbd>Ctrl Z</kbd>'}</button>` : '';
for (const [k, kind] of [['node', 'tree'], ['unnode', 'tree'], ['untree', 'tree'], ['mark', 'atree'], ['unmark', 'atree'], ['unmarks', 'atree'], ['vow', 'vow']]) ACT[k] = Undo.watch(kind, ACT[k]);
ACT.undo = () => { if (Undo.back()) changed('ui'); else no(); };
