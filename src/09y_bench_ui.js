/* =====================================================================
   9y. CHISEL BENCH AND MAP DRAUGHTS UI: a page in Craft, a part of Alchemy, and a page of the map table
   ===================================================================== */
TABS.find(t => t[0] === 'craft')[3].push(['bench', 'Chisel']); DEEP.push('bench'); Object.assign(Deep, { bmode: 'epi', epi: null, epa: null, over: null, bnote: null });
const inNames = k => `<b style="color:${NAMES[k].col}">${NAMES[k].n}</b>`, inShare = Math.round(OVER.share * 100);
/** Whether the extra name on a worn item is working. */
const overWorks = it => !!(carved().x || {})[it.over];
/** What the bench has done to an item, for wherever the item is described. */
const carveHtml = it => (it.blk ? `<p class="dim">Blank. What it was made for is ${Math.round((OVER.base - 1) * 100)}% stronger, and it holds up to three affixes.</p>` : '')
  + (it.epi ? `<p class="uq">${artHtml('epi.' + it.epi, 'sm')}<span><b style="color:${EPIS[it.epi].col}">${EPIS[it.epi].n}.</b> ${it.epi === 'hand' ? it.stats.some(a => isAff(a) && a[0] === it.epa) ? `${STATS[it.epa][0]} counts ${isBase(it, 'wire') ? 70 : 50}% more` : 'The affix it was cut for is gone, so it does nothing' : epiText(it)}</span></p>` : '')
  + (it.over ? `<p class="uq"><span>Over-Carved with ${inNames(it.over)}, at ${inShare}% strength. ${NAMES[it.over].t(Math.max(1, nameDepth(it.over)))}</span></p>` : '')
  + (it.bind ? `<p class="uq"><span><b style="color:${BIND.col}">Deep-Touched.</b> ${BINDS[it.bind].t}</span></p>` : '') + (it.slate ? `<p class="uq">${artHtml('mat.slate', 'sm')}<span>Under a Slate. ${slateShort(it)}</span></p>` : '');
const carveWords = it => `${it.blk ? ', blank' : ''}${it.crk ? ', <span class="dn1">cracked</span>' : ''}${it.bind ? `, <span style="color:${BIND.col}">soul-bound</span>` : ''}${it.mir ? `, <span style="color:${MATS.mirror.col}">mirrored</span>` : ''}`;

/* ---------- The bench ---------- */
const odds100 = v => Math.round(v * 100) + '%';
function epiPane(it) {
  const k = EPIS[Deep.epi] ? Deep.epi : null, E = k && EPIS[k], affs = it.stats.filter(isAff), stat = affs.some(a => a[0] === Deep.epa) ? Deep.epa : affs[0] && affs[0][0], bar = E ? epiBar(it, k, stat) : '';
  const line = q => { const read = stoneRead(q.id), n = mat('rub_' + q.id); return row('epi:' + q.id, q.id === k, read ? q.col : '#6f6a62', q.n, it.epi === q.id ? '<b class="pts">Cut</b>' : !read ? 'Not read' : `×${n}`, artHtml('epi.' + q.id), read && n ? '' : 'low'); };
  const fit = Object.values(EPIS).filter(q => epiFits(q.id, it.slot));
  if (!fit.length) return '<p class="dim">Epitaphs go on anything but a weapon. A weapon has its names instead.</p>';
  return `${fit.map(line).join('')}${E && epiFits(k, it.slot) ? `<div class="acts2 cutit"><p class="up1">${isBase(it, 'wire') ? EPI_UP[k] : E.t}.</p>${k === 'hand' && affs.length ? `<div class="affs">${affs.map(a => `<button class="${a[0] === stat ? 'on' : ''}" data-act="epa:${a[0]}">${STATS[a[0]][0]}</button>`).join('')}</div>` : ''}${stoneRead(k) ? '' : `<p class="dim">Its stone is in ${esc(AREAS[E.i].n)}. Any hero of this save file can read it.</p>`}</div>
    <div class="acts2 hold"><button class="go" data-act="cutepi" ${bar ? 'disabled' : ''}>${it.epi ? `Cut over ${EPIS[it.epi].n}` : 'Cut it'}</button></div>${bar && stoneRead(k) ? `<p class="dn1">${bar}</p>` : ''}<p class="dim">Uses one rubbing and one Name Chisel. Two of the same Epitaph do not add up${k === 'hand' ? ', except this one' : ''}.</p>` : '<p class="dim">Pick an Epitaph. Maps have rubbings of the stones you have read.</p>'}`;
}
function overPane(it) {
  const o = overOdds(), l = overPicks(), k = l.includes(Deep.over) ? Deep.over : l[0], bar = overBar(it), poor = mat('chisel') < OVER.cost, sure = Deep.sure === 'over', shown = !bar && it.slate && slateOver(it);
  const chancesHtml = shown ? slateLine('over', it) : `<ul class="delta odds"><li class="up1"><span><b>It holds</b>The name works at ${inShare}% strength and half its Weight</span>${odds100(o.hold)}</li><li><span><b>It cracks</b>No name, and the item can never be changed again</span>${odds100(o.crack)}</li><li class="dn1"><span><b>It goes blank</b>Loses its affixes and Epitaph. Its built-in stat is 60% stronger, with room for three new affixes</span>${odds100(o.blank)}</li></ul>`;
  return `${bar ? `<p class="${it.over ? 'dim' : 'dn1'}">${bar}</p>` : l.length ? `<div class="affs">${l.map(q => `<button class="${q === k ? 'on' : ''}" data-act="over:${q}">${NAMES[q].n}</button>`).join('')}</div><p>${inNames(k)}, cut ${nameDepth(k)} deep. ${NAMES[k].t(nameDepth(k))}</p>` : '<p class="dim">You hold no name that is not already at work.</p>'}${chancesHtml}
    ${bar || !l.length ? '' : `<div class="acts2 hold"><button class="go" data-act="overcut:${k}" ${poor ? 'disabled' : ''}>${sure ? shown ? 'Sure? It ends as the Slate shows' : `Sure? ${odds100(1 - o.hold)} chance to lose something` : 'Over-Carve'}</button>${mat('firstink') ? `<button class="alt" data-act="overink:${k}" ${poor ? 'disabled' : ''}>Use First Ink, sure to hold</button>` : ''}</div>${mat('firstink') ? `<p class="up1">You have ${mat('firstink')} First Ink.</p>` : ''}`}<p class="${poor && !bar ? 'dn1' : 'dim'}">Uses ${OVER.cost} Name Chisels, one try for each item. You have ${mat('chisel')}. Two extra names can work at once.</p>`;
}
function bindPane(it) {
  if (it.bind) return '<p class="dim">It is bound to you for good.</p>'; const l = bindOffer(it), k = l.includes(Deep.bind) ? Deep.bind : null, bar = bindBar(it), sure = Deep.sure === 'bind';
  return `<div class="binds">${l.map(q => `<button class="${q === k ? 'on' : ''}" aria-pressed="${q === k}" data-act="bind:${q}">${BINDS[q].t}</button>`).join('')}</div>${it.slate ? '<p class="dim">The Slate draws the third line. Wet Clay or Bone Dust draws another.</p>' : ''}${bar ? `<p class="dn1">${bar}</p>` : ''}
    <div class="acts2"><button class="go" data-act="soulbind" ${bar || !k ? 'disabled' : ''}>${sure ? 'Sure? It can never be changed again' : `Soul-Bind, ${bindCost(it)} shards`}</button></div><p class="dim">Adds the line you pick and locks the item for good. You have ${Save.d.shards} Soul Shards. Two of the same line do not add up.</p>`;
}
SCREENS.bench = () => {
  if (!selItem()) { const f = forgeItems().find(q => q.it && !q.w || q.it && q.w !== 'weapon') || forgeItems().find(q => q.it); Deep.sel = f ? f.key : null; }
  const q = selItem(), it = q && q.it, all = forgeItems().filter(f => f.it), say = f => f.it.mir ? 'Mirrored' : f.it.word ? 'True Word' : f.it.bind ? 'Soul-bound' : f.it.crk ? 'Cracked' : f.it.cor ? 'Corrupted' : f.it.over ? 'Over-Carved' : f.it.epi ? 'Epitaph' : f.it.blk ? 'Blank' : f.w || f.it.slot, line = f => row('item:' + f.key, Deep.sel === f.key, hue(f.it), shortName(f.it), say(f), itemArt(f.it));
  const group = (k, t) => { const l = all.filter(f => k === 'g' ? f.w : f.key[0] === k); return l.length ? cap(t) + l.map(line).join('') : ''; };
  const pane = it ? `${itemHtml(it, it.slot)}${Deep.msg ? `<p class="msg ${Deep.bad ? 'dn1' : 'up1'}">${esc(Deep.msg)}</p>` : ''}${chips('bmode', Deep.bmode, [['epi', 'Epitaph'], ['over', 'Over-Carve'], ['bind', 'Soul-Bind']])}${Deep.bmode === 'bind' ? bindPane(it) : Deep.bmode === 'epi' ? locked(it) ? `<p class="dn1">${lockWord(it)}</p>` : epiPane(it) : overPane(it)}` : '<p class="dim">Nothing to cut yet. Bring back some gear.</p>';
  return page(split(cap(`Name Chisels ${mat('chisel')}`) + (mat('chisel') ? '' : '<p class="dim note">Map guardians and elites leave them, and Crowther gives one to whoever beats him.</p>') + group('g', 'Worn') + group('b', 'Bag') + group('u', 'Uniques') + group('s', 'Stash'), pane, Deep.sel + Deep.bmode, it ? hue(it) : undefined));
};
{ const pickItem = ACT.item; ACT.item = k => { Deep.sure = null; pickItem(k); }; }
const benchPick = o => { Object.assign(Deep, { msg: '', sure: null }, o); redraw(); };
Object.assign(ACT, {
  bmode(k) { benchPick({ bmode: k }); }, epi(k) { benchPick({ epi: k }); }, epa(k) { benchPick({ epa: k }); }, over(k) { benchPick({ over: k }); }, bind(k) { benchPick({ bind: k }); },
  soulbind() {
    const q = selItem(), k = Deep.bind; if (!q || bindBar(q.it) || !bindOffer(q.it).includes(k)) return no(); if (Deep.sure !== 'bind') { Deep.sure = 'bind'; Deep.msg = ''; return redraw(); }
    Deep.sure = null; soulBind(q.it, k); Deep.bad = 0; Deep.msg = 'Bound. It is warmer than it was'; changed('mythic');
  },
  cutepi() { const q = selItem(), k = Deep.epi; if (!q) return; const affs = q.it.stats.filter(isAff), stat = affs.some(a => a[0] === Deep.epa) ? Deep.epa : affs[0] && affs[0][0]; if (!cutEpi(q.it, k, stat)) return no(); Deep.bad = 0; Deep.msg = 'Cut, and the spacing is good'; changed('scratch'); },
  overink(k) {
    const q = selItem(); if (!q || !overCarve(q.it, k, true)) return no(); Deep.sure = null; Deep.bad = 0; Deep.msg = `The ink goes in and stays. ${NAMES[k].n} is in there now`; changed('mythic');
  },
  overcut(k) {
    const q = selItem(); if (!q || overBar(q.it) || mat('chisel') < OVER.cost) return no(); if (Deep.sure !== 'over') { Deep.sure = 'over'; Deep.msg = ''; return redraw(); } Deep.sure = null; const r = overCarve(q.it, k); if (!r) return no();
    Deep.bad = r === 'hold' ? 0 : 1; Deep.msg = { hold: `It holds. ${NAMES[k].n} is in there now`, crack: 'It cracks. Nothing can change it any more', blank: q.it.gilt ? 'It goes blank. Only the gold is left, on good plaster' : 'It goes blank. There is only plaster left, but good plaster' }[r]; changed({ hold: 'mythic', crack: 'shatter', blank: 'boom' }[r]);
  }
});

/* ---------- The still ---------- */
const draughtRows = on => cap('Map Draughts') + Object.keys(DRAUGHTS).map(k => { const D = DRAUGHTS[k], n = pours()[k] || 0, lo = skill('alchemy') < D.lv; return row('tonic:~' + k, on === '~' + k, D.col, D.n, lo ? 'Level ' + D.lv : n ? '×' + n : '', artHtml('draught.' + k), lo ? 'low' : ''); }).join('');
const uses = D => mixUses(D).map(([k, n]) => `${n} ${k === 'sigil' ? MATS.sigil.n : HERBS[D.use[0]].n}`).join(' and ');
function draughtPane(k) {
  const D = DRAUGHTS[k], own = pours()[k] || 0, low = skill('alchemy') < D.lv;
  return `<div class="ihead">${artHtml('draught.' + k)}<div><h3>${D.n}</h3><p class="up1">${D.t}</p></div></div><p class="dim has">${artHtml('herb.' + D.use[0], 'sm')}${low ? `Needs Alchemy ${D.lv}.` : `Uses ${uses(D)}. You have ${mixUses(D).map(q => mat(q[0])).join(' and ')}.`}</p><div class="acts2"><button class="go" data-act="mix:${k}" ${canMix(k) ? '' : 'disabled'}>Brew</button></div>${own ? `<p class="dim">You have ${own}.</p>` : ''}<p class="dim">Pour it on a map at Tobin's table before you open the way. It lasts for every entry. One for each map.</p>`;
}

/* ---------- The map table ---------- */
const pourLine = m => m.d ? `<p class="up1 has">${artHtml('draught.' + m.d, 'sm')}<span>${DRAUGHTS[m.d].n}. ${DRAUGHTS[m.d].t}</span></p>` : '';
/** Things that make a draught useless on the next map. */
const pourWarn = k => k === 'greed' && atlNow('uncarved') ? 'The Uncarved already leaves nothing to melt.' : k === 'iron' && atlNow('kings') ? 'Nothing but Kings leaves no room for ore.' : k === 'tea' && atlNow('kings') || k === 'loud' && atlNow('kings') ? 'Nothing but Kings leaves nobody to drink it.' : '';
function pourPane(m) {
  if (m.d) return '<p class="dim">This map has its draught. It holds only one.</p>'; const l = Object.keys(DRAUGHTS).filter(k => pours()[k] > 0); if (!l.length) return '<p class="dim">You have no Map Draughts. Brew them under Craft, in Alchemy.</p>';
  return l.map(k => craftRow('draught.' + k, 'pour:' + k, DRAUGHTS[k].col, DRAUGHTS[k].n, DRAUGHTS[k].t + (k === 'black' && m.cor ? '. This map is corrupted already' : '') + (pourWarn(k) ? `. <i class="dn1">${pourWarn(k)}</i>` : ''), pours()[k], canPour(k, m))).join('') + '<p class="dim">It cannot be poured back.</p>';
}
Object.assign(ACT, {
  mix(k) { if (!mix(k)) return no(); changed('glass'); },
  pour(k) { const m = Save.d.maps[Deep.map], r = pour(k, m); if (!r) return no(); Deep.msg = r === true ? '' : r; sortMaps(); Deep.map = Save.d.maps.indexOf(m); changed(k === 'black' ? 'boom' : 'glass'); },
  topour() { toTable('pour'); }
});
/** From the wall to the map table, with the same map picked. */
function toTable(mode) { const m = heldAt(Wall.on)[Wall.map] || heldAt(Wall.on)[0]; sortMaps(); Deep.map = Math.max(0, Save.d.maps.indexOf(m)); Deep.mmode = mode; ACT.page('maps'); }
/** What the hero carries more of than two on the weapon, for the Names page. */
function overNote(h) { const l = SLOTS.filter(s => h.gear[s] && h.gear[s].over); return l.length ? cap('Over-Carved on your gear') + l.map(s => { const it = h.gear[s], k = it.over; return `<p>${inNames(k)} on your ${s}. ${overWorks(it) ? `Works at ${inShare}%, and weighs ${overWeight(k, nameDepth(k))}.` : 'Asleep: two extra names work already, or it is on your weapon too.'}</p>`; }).join('') : ''; }
