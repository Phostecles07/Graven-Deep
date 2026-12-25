/* =====================================================================
   9n. BAG AND STASH UI
   ===================================================================== */
DEEP.push('bag', 'stash');
ICON.bag = 'M6 9h12l2 11H4zM9 9V6a3 3 0 0 1 6 0v3M9 14h6';
TABS.splice(1, 0, ['bag', 'Bag', 'bag', [['bag', 'Bag'], ['stash', 'Stash']]]);
Object.assign(Deep, { pocket: 'items', carry: null, shelf: 'gear', kept: null, sort: 'power', find: '', leaf: 0, sure: null, note: '' });
const SHELVES = [['gear', 'Gear'], ['golds', 'Uniques'], ['mats', 'Materials'], ['herbs', 'Herbs'], ['gems', 'Gems'], ['maps', 'Maps']], SORTS = ['slot', 'power', 'rarity'];

/* ---------- Squares ---------- */
/** Rarity shows as dots as well as colour. The arrow means better than what is worn. */
const square = (q, on, act) => {
  const it = q.it, up = !wrongClass(it) && it.score > itemScore(hero().gear[it.slot]), say = `${it.name}, ${rareName(it)} ${it.slot}${up ? ', better than worn' : ''}${it.fav ? ', favourite' : ''}${it.nw ? ', new' : ''}`;
  return `<button class="cell ${it.ult ? 'ultra' : ''} ${on ? 'on' : ''} ${wrongClass(it) ? 'other' : ''}" style="--c:${hue(it)}" data-act="${act}:${q.key}" aria-pressed="${on}" aria-label="${esc(say)}" title="${esc(it.name)}">${itemArt(it)}<s>${'<i></i>'.repeat(it.rar)}</s>${up ? '<b class="up1">▲</b>' : ''}${it.fav ? '<u>★</u>' : ''}${it.nw ? '<em></em>' : ''}</button>`;
};
const squares = (list, room, on, act) => list.map(q => square(q, q.key === on, act)).join('') + '<i class="cell"></i>'.repeat(Math.max(0, room - list.length));
/** Breaking many things at once asks twice. */
const junkBtn = k => { const n = SHELF[k]().filter(isJunk).length; return n ? `<button class="quiet" data-act="junk:${k}">${Deep.sure === k ? `Sure? Breaks ${n}` : 'Trash common and rare'}</button>` : ''; };

/* ---------- The picked item, against what is worn ---------- */
function carryPane(q) {
  if (!q) return `<p class="dim">${hero().pack.length || UI.open === 'stash' ? 'Pick an item to see it beside what you wear.' : 'Your bag is empty. Things you pick up go here.'}</p>`;
  const it = q.it, bad = wrongClass(it), old = hero().gear[it.slot], d = bad ? [] : deltas(it, old), inBag = q.key[0] === 'b', busy = !canSwap();
  const acts = `<div class="acts2">${bad ? '' : `<button class="go" data-act="puton:${q.key}" ${busy || ultraClash(it) ? 'disabled' : ''}>Equip</button>`}${atStash() ? `<button class="alt" data-act="move:${q.key}">${inBag ? 'Store' : 'Take'}</button>` : ''}<button class="alt" data-act="fav:${q.key}" aria-pressed="${!!it.fav}">${it.fav ? 'Unmark' : 'Favourite'}</button>${it.fav ? '' : `<button class="alt" data-act="trash:${q.key}">Trash for ${salvageValue(it)}</button>`}</div>`;
  const change = bad ? `<p class="dim">Only the ${CLASSES[it.cls].name} can use this.</p>` : `${cap(old ? 'If you wear it' : `You wear no ${it.slot}`)}<ul class="delta">${d.map(x => `<li class="${x[2] ? 'up1' : 'dn1'}"><span>${x[0]}</span>${x[1]}</li>`).join('') || '<li class="dim">Nothing changes</li>'}</ul>${old && powersOf(old).some(u => !powersOf(it).includes(u)) ? `<p class="dn1">Loses: ${powersOf(old).filter(u => !powersOf(it).includes(u)).map(u => UNIQUES[u][1]).join('. ')}</p>` : ''}${old && !bad ? carveLoss(old, it) : ''}`;
  return `${itemHtml(it, it.slot)}${acts}${ultraClash(it) ? '<p class="dn1">You can wear one Ultra Unique at a time.</p>' : ''}${busy ? '<p class="dn1">You can change gear when the fight is over.</p>' : ''}${it.fav ? '<p class="dim">Favourites cannot be trashed, and stay in the bag when you store the rest.</p>' : ''}${change}`;
}
/** Epitaphs and extra names that go with the item being replaced. */
const carveLoss = (old, it) => { const l = [old.epi && old.epi !== it.epi && EPIS[old.epi].n, old.over && old.over !== it.over && NAMES[old.over].n, old.bind && old.bind !== it.bind && 'its Deep-Touched line'].filter(Boolean); return l.length ? `<p class="dn1">Goes with the old one: ${l.join(', ')}</p>` : ''; };
const wornCard = it => it ? cap('Worn now') + itemHtml(it, it.slot) : '';

/* ---------- Things that stack: they take no room, so bag and stash show the same piles ---------- */
const PILES = {
  mats: () => [...Object.keys(MATS).map(k => ({ n: MATS[k].n, t: MATS[k].t, art: 'mat.' + k, col: MATS[k].col, c: mat(k) })), ...Object.values(EPIS).map(E => ({ n: `Rubbing of ${E.n}`, t: `${E.t}. For the Chisel Bench.`, art: 'epi.' + E.id, col: E.col, c: mat('rub_' + E.id) })), ...ORES.map((o, i) => ({ n: o.n, t: 'Ore, for tempering.', art: 'ore.' + i, col: o.col, c: mat('ore' + i) }))],
  herbs: () => [...Object.keys(TONICS).map(k => ({ n: TONICS[k].n, t: TONICS[k].t(tonicVal(k)), art: 'tonic.' + k, col: HERBS[TONICS[k].h].col, c: Save.d.tonics[k] || 0, btn: `<button class="alt" data-act="sip:${k}">${Save.d.sip === k ? 'Ready' : 'Pack'}</button>` })), ...Object.keys(DRAUGHTS).map(k => ({ n: DRAUGHTS[k].n, t: `${DRAUGHTS[k].t}. Pour it on a map.`, art: 'draught.' + k, col: DRAUGHTS[k].col, c: pours()[k] || 0 })), ...HERBS.map((o, i) => ({ n: o.n, t: 'Herb, for tonics and draughts.', art: 'herb.' + i, col: o.col, c: mat('herb' + i) }))],
  gems: () => [...Object.keys(JEWELS).flatMap(k => (jewels()[k] || []).map((c, z) => { const J = JEWELS[k]; return { n: `${JEWEL_Q[z]} ${J.n}`, t: `Jewel, +${Math.round(J.v * (z + 1))}${STATS[J.s][5] ? '%' : ''} ${STATS[J.s][0]}`, art: 'jewel.' + k, col: J.col, c }; })), ...Object.keys(GEMS).flatMap(k => (Save.d.bag[k] || []).map((c, r) => ({ n: `${GEMS[k].n} ${RANKS[r]}`, t: GEMS[k].t(GEMS[k].v(r + 1)), art: 'gem.' + k, col: GEMS[k].col, c })))],
  maps: () => Save.d.maps.slice().sort(Deep.sort === 'rarity' ? (a, b) => b.r - a.r || b.t - a.t : Deep.sort === 'slot' ? (a, b) => a.b - b.b || b.t - a.t : (a, b) => b.t - a.t || b.r - a.r).map(m => ({ n: mapName(m), t: `Tier ${m.t}, ${RARITY[m.r].name}${m.cor ? ', corrupted' : ''}${m.d ? ', ' + DRAUGHTS[m.d].n : ''}`, art: 'map.' + m.b, cor: m.cor, drop: m.d, col: RARITY[m.r].col, c: 1, one: 1 }))
};
const finds = (...words) => { const f = Deep.find.trim().toLowerCase(); return !f || words.join(' ').toLowerCase().includes(f); };
const pile = (k, all) => { const l = PILES[k]().filter(q => q.c > 0 && (all || finds(q.n, q.t))); return l.length ? `<div class="piles">${l.map(q => `<div class="line" style="--c:${q.col}">${artHtml(q.art, '', `${q.cor ? 'data-cor="1"' : ''} ${q.drop ? `data-drop="${DRAUGHTS[q.drop].col}"` : ''}`)}<div><b>${esc(q.n)}</b><span>${q.t}</span></div>${q.btn || ''}${q.one ? '' : `<em>${q.c}</em>`}</div>`).join('')}</div>` : `<p class="dim">${Deep.find && !all ? 'Nothing by that name.' : 'None yet.'}</p>`; };

/* ---------- Bag ---------- */
SCREENS.bag = () => {
  const h = hero(), p = Deep.pocket, q = Deep.carry && Deep.carry[0] === 'b' ? itemAt(Deep.carry) : null, bar = chips('pocket', p, [['items', 'Items'], ...SHELVES.slice(2, 5)]);
  if (p !== 'items') return page(`<div class="one tall" data-k="${p}">${bar}${pile(p, true)}</div>`);
  return page(split(`${bar}${cap(`${h.pack.length} of ${BAG_MAX}${Deep.note ? `. ${Deep.note}` : ''}`, junkBtn('b'))}<div class="grid">${squares(shelfItems('b'), BAG_MAX, Deep.carry, 'carry')}</div>${atStash() && h.pack.length ? '<div class="acts2"><button class="alt" data-act="storeall">Store all</button></div>' : ''}${q ? wornCard(h.gear[q.it.slot]) : ''}`, carryPane(q), Deep.carry || p, q ? hue(q.it) : undefined));
};

/* ---------- Stash ---------- */
function shelfHtml() {
  const s = Deep.shelf; if (PILES[s]) return pile(s);
  const k = s === 'golds' ? 'u' : 's', room = k === 'u' ? GOLD_MAX : STASH_MAX, by = { slot: (a, b) => SLOTS.indexOf(a.it.slot) - SLOTS.indexOf(b.it.slot) || b.it.score - a.it.score, power: (a, b) => b.it.score - a.it.score, rarity: (a, b) => b.it.rar - a.it.rar || b.it.score - a.it.score }[Deep.sort];
  let l = shelfItems(k).filter(q => finds(q.it.name, q.it.slot, q.it.cls ? CLASSES[q.it.cls].name : '')).sort(by); const pages = Math.ceil(room / STASH_PAGE), all = !!Deep.find.trim(), leaf = all ? 0 : Math.min(Deep.leaf, pages - 1); if (!all) l = l.slice(leaf * STASH_PAGE, (leaf + 1) * STASH_PAGE);
  return `${k === 'u' && !all ? ultraShelf() : ''}${cap(`${SHELF[k]().length} of ${room}${Deep.note ? `. ${Deep.note}` : ''}`, junkBtn(k))}${all && !l.length ? '<p class="dim">Nothing by that name.</p>' : `<div class="grid big">${squares(l, all ? 0 : Math.min(room, STASH_PAGE), Deep.kept, 'keep')}</div>`}${pages > 1 && !all ? `<div class="leaves">${Array.from({ length: pages }, (_, i) => `<button class="alt ${i === leaf ? 'on' : ''}" data-act="leaf:${i}" aria-pressed="${i === leaf}">Page ${i + 1}</button>`).join('')}</div>` : ''}`;
}
SCREENS.stash = () => {
  const s = Deep.shelf, gear = !PILES[s], q = gear && Deep.kept ? itemAt(Deep.kept) : null, n = hero().pack.filter(it => !it.fav).length;
  const bar = `${chips('shelf', s, SHELVES)}<div class="tools"><input type="search" data-find placeholder="Find by name" aria-label="Find by name" value="${esc(Deep.find)}" autocomplete="off" spellcheck="false">${gear || s === 'maps' ? `<button class="quiet" data-act="sortby">By ${s === 'maps' ? { slot: 'place', power: 'tier', rarity: 'rarity' }[Deep.sort] : Deep.sort}</button>` : ''}<button class="alt" data-act="storeall" ${n ? '' : 'disabled'}>Store all${n ? ` (${n})` : ''}</button></div>`;
  return page(`<div class="stashpage">${bar}${gear ? split(`<div id="shelf">${shelfHtml()}</div>`, carryPane(q) + (q ? wornCard(hero().gear[q.it.slot]) : ''), Deep.kept || s, q ? hue(q.it) : undefined) : `<div class="one" data-k="${s}" id="shelf">${shelfHtml()}</div>`}</div>`);
};
/** Typing only redraws the shelf, so the field keeps its focus. */
function bindFind() { const f = uiEl.querySelector('[data-find]'); if (f) f.addEventListener('input', () => { Deep.find = f.value; const el = document.getElementById('shelf'); el.innerHTML = shelfHtml(); UI.acts(el); paintIcons(); }); }

/* ---------- Actions ---------- */
const redraw = () => { Snd.play('ui'); UI.refresh(); }, no = () => { Snd.play('deny'); };
/** The pick lives in Deep.carry on the bag page and Deep.kept on the stash page. */
const unpick = () => { Deep.carry = Deep.kept = Deep.sure = null; Deep.note = ''; };
const seen = k => { const q = itemAt(k); if (q) delete q.it.nw; Deep.sure = null; Deep.note = ''; };
Object.assign(ACT, {
  pocket(k) { Deep.pocket = k; unpick(); redraw(); }, shelf(k) { Deep.shelf = k; Deep.leaf = 0; unpick(); redraw(); }, leaf(i) { Deep.leaf = +i; unpick(); redraw(); }, sortby() { Deep.sort = SORTS[(SORTS.indexOf(Deep.sort) + 1) % SORTS.length]; redraw(); },
  carry(k) { Deep.carry = k; seen(k); redraw(); }, keep(k) { Deep.kept = k; seen(k); redraw(); },
  puton(k) { if (!wearFrom(k)) return no(); unpick(); changed(); },
  move(k) { if (moveItem(k)) { unpick(); return changed(); } Deep.note = k[0] === 'b' ? 'The stash is full' : 'Your bag is full'; no(); UI.refresh(); },
  fav(k) { const it = itemAt(k).it; if (it.fav) delete it.fav; else it.fav = 1; changed('ui'); },
  trash(k) { if (!trash(k)) return no(); unpick(); changed('crate'); },
  junk(k) { if (Deep.sure !== k) { Deep.sure = k; return redraw(); } trashJunk(k); unpick(); Deep.sel = null; changed('crate'); },
  storeall() { const [n, full] = storeAll(); unpick(); Deep.note = full ? `No room for ${full}` : n ? `Stored ${n}` : ''; changed(); }
});
{ const p = ACT.page, c = ACT.cls; ACT.page = k => { unpick(); Deep.find = ''; p(k); }; ACT.cls = k => { unpick(); c(k); }; }
