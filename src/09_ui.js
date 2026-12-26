/* =====================================================================
   9. UI: title, Sanctuary, boons, character sheet, end screens
   ===================================================================== */
const uiEl = document.getElementById('ui');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const UI = {
  open: null, solid: false, key: null, last: {}, at: 0, shut: 0,
  show(name) {
    const again = name === this.open; this.keep(); if (!again) { this.at = performance.now(); if (!KEEPS(name)) delete this.last[name]; } this.open = name; Input.clear(); Side.hide(); uiEl.innerHTML = SCREENS[name](); uiEl.scrollTop = 0; uiEl.className = 'on scr-' + name; document.body.classList.remove('playing');
    this.solid = getComputedStyle(uiEl).backgroundColor.startsWith('rgb('); this.key = placeKey(); this.bind(); this.restore(again); // solid: nothing behind this menu can be seen
  },
  hide() { this.keep(); this.open = this.key = null; Side.hide(); Undo.clear(); Deep.aim = null; uiEl.className = ''; uiEl.innerHTML = ''; document.body.classList.add('playing'); Input.clear(); },
  refresh() { this.show(this.open); },
  /** What each page was scrolled to and focused on, so that coming back to it goes on from there. */
  keep() { if (!this.key) return; const f = focusName(document.activeElement); this.last[this.key] = { focus: f || (this.last[this.key] || {}).focus, had: !!f, scroll: [uiEl, ...uiEl.querySelectorAll('.list,.pane,.one')].map(e => [e === uiEl ? null : '.' + e.classList[0], e.scrollTop, e.dataset.k]) }; },
  restore(again) {
    const m = this.last[this.key]; if (m) for (const [q, y, k] of m.scroll) { const e = q ? uiEl.querySelector(q) : uiEl; if (e && e.dataset.k === k) e.scrollTop = y; }
    const led = (Input.keys || Input.usingPad) && !Input.touch; if (!led && !(again && m && m.had)) return; const b = (m && focusFind(m.focus)) || (led ? firstFocus() : null); if (b) focusOn(b, false);
  },
  acts(el) { el.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', e => {
    Snd.init(); if ((e.shiftKey || e.ctrlKey || e.metaKey) && sendOver(b)) return; const [a, v] = b.dataset.act.split(':'), asked = UI.asks(); if (asked && performance.now() - this.askT < 350) return;   // the second half of a double click is not a yes
    ACT[a](v); if (UI.asks() && UI.asks() !== asked) this.askT = performance.now();
  })); },
  /** What a menu is asking to be sure of, if anything. */
  askT: 0, asks() { return Files.sure || Deep.sure || null; },
  bind() {
    this.acts(uiEl);
    uiEl.querySelectorAll('input[data-opt]').forEach(i => i.addEventListener('input', () => { const o = Save.d.opt; o[i.dataset.opt] = i.type === 'checkbox' ? (i.dataset.opt === 'shake' ? (i.checked ? 1 : 0) : i.checked) : +i.value; Snd.init(); Snd.vol(); Save.write(); if (i.dataset.opt === 'crisp' || i.dataset.opt === 'wide') { resize(); UI.refresh(); } }));
    paintIcons();
    if (this.open === 'hub') uiEl.firstElementChild.addEventListener('click', wakeClick); if (this.open === 'tree' || this.open === 'atree') bindTree(); if (this.open === 'atlas') bindWall(); if (this.open === 'stash' || this.open === 'bag') bindFind();
  }
};
const optionsHtml = () => { const o = Save.d.opt; return `<div class="opts">
  <label>Effects <input type="range" min="0" max="1" step="0.05" data-opt="sfx" value="${o.sfx}"></label>
  <label>Music <input type="range" min="0" max="1" step="0.05" data-opt="music" value="${o.music}"></label>
  <label><input type="checkbox" data-opt="shake" ${o.shake ? 'checked' : ''}> Screen shake</label>
  <label><input type="checkbox" data-opt="faint" ${o.faint ? 'checked' : ''}> Faint outlines in silence</label>
  <label><input type="checkbox" data-opt="numbers" ${o.numbers ? 'checked' : ''}> Damage numbers</label>
  <label><input type="checkbox" data-opt="xp" ${o.xp ? 'checked' : ''}> Experience gains</label>
  <label><input type="checkbox" data-opt="noCommon" ${o.noCommon ? 'checked' : ''}> Hide common loot on the ground</label>
  <label><input type="checkbox" data-opt="crisp" ${o.crisp ? 'checked' : ''}> Smooth instead of pixel art</label>
  ${Input.touch || o.crisp ? '' : `<label><input type="checkbox" data-opt="wide" ${o.wide ? 'checked' : ''}> Fill a wide screen</label>`}</div>`; };
const itemHtml = (it, slot, tiers) => `<div class="gear ${it.ult || it.une ? 'ultra' : ''}" style="--c:${hue(it)}"><div class="ihead">${itemArt(it)}<div><h3>${esc(it.name)}</h3><p class="dim">${rareName(it)} ${slot}, power ${Math.round(it.pl) + 1}${it.tor ? `, <b style="color:${BRAND_COL}">Depth ${it.tor}</b>` : ''}${it.qual ? `, tempered +${it.qual}%` : ''}${it.cor ? ', <span class="dn1">corrupted</span>' : ''}${carveWords(it)}</p></div></div><ul>${it.stats.map((a, i) => `<li${isGilt(it, a) ? ' class="gilt"' : ''}>+${itemStats(it)[i][1]}${STATS[a[0]][5] ? '%' : ''} ${STATS[a[0]][0]}${isGilt(it, a) ? ' <small>gilded</small>' : ''}${pullNote(it, a)}${tiers && isAff(a) ? `<i class="t">${affTier(a)}</i>` : ''}</li>`).join('')}${sockHtml(it)}</ul>${baseHtml(it)}${ultraHtml(it)}${uneHtml(it)}${sylHtml(it)}${powersOf(it).map(u => `<p class="uq">${artHtml('power.' + u, 'mk')}${UNIQUES[u][1]}</p>`).join('')}${brandHtml(it)}${impHtml(it)}${carveHtml(it)}</div>`;
const fmtTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const summary = () => `<dl class="sum">${[['Time', fmtTime(run.time)], ['Slain', run.kills], ['Damage', Math.round(run.dealt).toLocaleString('en-US')], ['Shards', run.shards]].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl>`;

const storyNote = () => { const c = camp(), e = epiCount(c); return `${!c.began ? 'The story has not begun.' : c.a >= AREAS.length ? 'The story is told.' : `${CHAPTERS[AREAS[c.a].ch].n}: ${AREAS[c.a].n}.`}${e ? ` ${e} of ${EPITAPHS.length} epitaphs read.` : ''}${Save.d.mapsOpen ? ' Maps are open.' : ''}`; };
/** The looks a hero can wear, on the hero screen. */
const looksHtml = cls => { const on = (skinOf(cls) || [''])[0], l = looksOf(cls), me = l.find(q => q[0] === on); return `<div class="looks" role="group" aria-label="Looks">${l.map(q => `<button class="${q[0] === on ? 'on' : ''}" data-act="skin:${q[0]}" aria-pressed="${q[0] === on}" aria-label="${q[1]}" title="${q[1]}">${face(cls + (q[0] && '.' + q[0]))}</button>`).join('')}<p><b>${me[1]}</b><span>${me[2]}</span></p></div>`; };
/** Toughness, speed, reach and difficulty out of five, for the hero screen. */
const HEROFACTS = { chrono: [2, 4, 5, 3], warden: [5, 2, 2, 1], blight: [3, 3, 4, 3], bell: [4, 3, 3, 5], lamp: [3, 4, 4, 4], scriv: [3, 5, 2, 4], cutter: [3, 5, 3, 4] };
const SCREENS = {
  hub() {
    const s = Save.d, C = CLASSES[s.cls];
    const M = HEROFACTS[s.cls], c0 = camp(), pips = (t, n) => `<div><dt>${t}</dt><dd aria-label="${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</dd></div>`;
    return `<div class="wake" style="--c:${C.col}"><header><h2>Who gets up?</h2><div class="corner"><button class="quiet" data-act="files">Save files</button>${window.isDesktop ? '<button class="quiet" data-act="quit">Quit</button>' : ''}</div></header>
    <button class="nx l" data-act="turn:-1" aria-label="Previous hero"></button><button class="nx" data-act="turn:1" aria-label="Next hero"></button>
    <div class="plate"><div class="roster" role="group" aria-label="Heroes">${Object.keys(CLASSES).map(k => `<button class="${s.cls === k ? 'on' : ''}" style="--c:${CLASSES[k].col}" data-act="cls:${k}" aria-pressed="${s.cls === k}" aria-label="${CLASSES[k].name}, level ${hero(k).lvl}">${face(lookOf(k))}<span>${hero(k).lvl}</span></button>`).join('')}</div>
    <div class="about"><div><h1>${C.name}</h1><p class="sub">${C.title}, level ${hero().lvl}${hero().pit ? `, ${hero().pit} ${hero().pit === 1 ? 'floor' : 'floors'} down the Pit` : ''}</p><p class="pitch">${C.pitch}</p>${looksHtml(s.cls)}</div><div class="side">${Deep.more ? `<div class="abil">${POOL[s.cls].map(id => `<div><canvas data-ab="${id}" width="68" height="68"></canvas><p><b>${ABIL[id].n}</b> ${ABIL[id].t}</p></div>`).join('')}</div>` : `<dl>${pips('Toughness', M[0])}${pips('Speed', M[1])}${pips('Reach', M[2])}${pips('Difficulty', M[3])}</dl><p class="dim"><b>${C.res}.</b> ${C.resText}</p>`}<button class="quiet" data-act="more">${Deep.more ? 'Hide skills' : 'See every skill'}</button></div></div>
    <footer><p class="where dim">File ${Save.i + 1}. ${storyNote()}</p><button class="quiet" data-act="page:learn">Skills and gear</button>${c0.a >= AREAS.length ? '<button class="alt" data-act="story">Walk it again</button><button class="go" data-act="sanctuary" data-main>Sanctuary</button>' : `<button class="alt" data-act="sanctuary">Sanctuary</button><button class="go" data-act="story" data-main>${c0.began ? 'Continue' : 'Get up'}</button>`}</footer></div></div>`;
  },
  shrine() {
    const groups = [...new Set(UPGRADES.map(u => u.g))], heroes = Object.values(CLASSES).map(c => c.name), tabs = [...groups.filter(q => !heroes.includes(q)), 'Heroes'], on = tabs.includes(Deep.basin) ? Deep.basin : tabs[0], show = on === 'Heroes' ? groups.filter(q => heroes.includes(q)).sort((a, b) => (b === CLASSES[Save.d.cls].name) - (a === CLASSES[Save.d.cls].name)) : [on];
    return shell('solo', `<div class="tabs purse"><h2>Basin</h2><i></i>${Save.d.shards}</div>`, `${chips('basin', on, tabs.map(q => [q, q]))}`, `<div class="one narrow2">${show.map(gr => (on === 'Heroes' ? cap(gr) : '') + UPGRADES.filter(u => u.g === gr).map(u => { const n = Save.up(u.id), full = n >= u.max, c = upCost(u), k = Object.values(CLASSES).find(q => q.name === gr); return `<button class="line up" style="--c:${k ? k.col : '#e0c68a'}" data-act="buy:${u.id}" ${full || Save.d.shards < c ? 'disabled' : ''}><div><b>${u.n}</b><span>${u.t}</span></div><u>${Array.from({ length: u.max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</u><em>${full ? 'Full' : c}</em></button>`; }).join('')).join('')}<p class="dim note">Permanent, for every hero.</p></div>`, 'unshrine');
  },
  boon: () => `<div class="wrap narrow"><h2>Choose a bargain</h2><p class="lead">It lasts until ${run.mode === 'map' ? 'this map' : 'the story'} ends.</p><div class="boons">${run.offer.map((k, i) => { const b = BOONS[k]; return `<button class="boon" data-act="boon:${k}" ${i === 0 ? 'data-main' : ''}><span class="ic">${b.ic}</span><strong>${b.n}${bn(k) ? ` ×${bn(k) + 1}` : ''}</strong><p class="up1">${b.up}</p><p class="dn1">${b.dn}</p>${Input.touch ? '' : `<kbd>${i + 1}</kbd>`}</button>`; }).join('')}</div>${run.rerolls > 0 ? `<button class="quiet" data-act="reroll">Reroll (${run.rerolls} left)</button>` : ''}</div>`
};
const ACT = {
  hub() { run = null; Snd.play('ui'); UI.show('hub'); },
  cls(k) { Save.d.cls = k; Save.write(); Snd.play('ui'); UI.refresh(); },
  skin(id) { wearSkin(Save.d.cls, id); Snd.play('ui'); UI.refresh(); },
  nextskin() { const l = looksOf(Save.d.cls), on = (skinOf(Save.d.cls) || [''])[0]; ACT.skin(l[(l.findIndex(q => q[0] === on) + 1) % l.length][0]); },
  turn(d) { const k = Object.keys(CLASSES); ACT.cls(k[(k.indexOf(Save.d.cls) + +d + k.length) % k.length]); },
  shrine() { Snd.play('ui'); UI.show('shrine'); },
  unshrine() { Snd.play('ui'); if (run) { computeStats(); P.hp = P.st.maxHp; P.maxPotions = P.potions = flasks(); UI.hide(); } else UI.show('hub'); },
  buy(id) { const u = UPGRADES.find(q => q.id === id), c = upCost(u); if (Save.up(id) >= u.max || Save.d.shards < c) return; Save.d.shards -= c; Save.d.up[id] = Save.up(id) + 1; Save.write(); Snd.play('buy'); UI.refresh(); },
  boon(k) { takeBoon(k); },
  reroll() { if (run.rerolls <= 0) return; run.rerolls--; run.offer = rollBoons(); Snd.play('ui'); UI.refresh(); },
  resume() { UI.hide(); },
  abandon() { Save.write(); ACT.sanctuary(); },
  quit() { Save.write(); window.close(); }
};
