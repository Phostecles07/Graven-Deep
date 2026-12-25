/* =====================================================================
   9k. COMBOS AND NAMES UI
   ===================================================================== */
DEEP.push('combos', 'names');
TABS.find(t => t[0] === 'skill')[3].push(['combos', 'Combos']); TABS.find(t => t[0] === 'hero')[3].splice(1, 0, ['names', 'Names']);
const abIcon = (id, off) => `<canvas data-ab="${id}" ${off ? 'data-off="1"' : ''} width="72" height="72"></canvas>`;
const inits = c => c.of.map(id => abIcon(id, !hero().sk[id])).join('');
/** What still stands between the hero and a combo. */
function comboState(c, h = hero(), cls = Save.d.cls) {
  const miss = c.of.filter(id => !(h.sk[id] > 0)), shut = miss.filter(id => h.lvl < opensAt(id, cls)), worn = c.of.every(id => wornIds(h, cls).includes(id));
  return { miss, shut, worn, ready: !worn && !shut.length && skillPoints(h) >= miss.length };
}
SCREENS.combos = () => {
  const h = hero(), cls = Save.d.cls, all = Object.values(COMBOS), st = new Map(all.map(c => [c, comboState(c, h, cls)])), G = [['Working now', []], ['You can wear these', []], ['One skill away', []], ['Not yet', []]];
  for (const c of all) { const s = st.get(c); G[s.worn ? 0 : s.ready ? 1 : s.miss.length < 2 ? 2 : 3][1].push(c); }
  const c = COMBOS[Deep.combo] || (G.find(q => q[1].length) || G[3])[1][0], s = st.get(c), need = s.shut.length ? Math.max(...s.shut.map(id => opensAt(id, cls))) : 0, left = skillPoints(h);
  const list = `<p class="dim note">Wear both skills and the combo works by itself.</p>` + G.filter(q => q[1].length).map(([t, l]) => cap(t) + l.map(q => row('combo:' + q.id, q === c, st.get(q).worn ? '#ffd66b' : '#c3b8a7', q.n, '', `<i class="duo">${inits(q)}</i>`, st.get(q).worn || st.get(q).ready ? '' : 'low')).join('')).join('');
  const line = id => { const A = ABIL[id], r = h.sk[id] || 0, at = opensAt(id, cls); return `<button class="r" style="--c:${CLASSES[A.cls].col}" data-act="toskill:${id}">${abIcon(id, !r)}<span>${A.n}</span><em>${h.eq.includes(id) ? 'Worn' : r ? 'Learned' : h.lvl >= at ? '1 point' : 'Level ' + at}</em></button>`; };
  const pane = `<h3>${c.n}</h3><p>${c.t}</p>${c.of.map(line).join('')}<div class="acts2">${s.worn ? '<p class="up1">Working now.</p>' : `<button class="go" data-act="wearcombo:${c.id}" ${s.ready ? '' : 'disabled'}>${need ? `Opens at level ${need}` : s.miss.length ? `Learn and wear both` : 'Wear both'}</button>${!need && s.miss.length > left ? `<small>Needs ${s.miss.length} skill ${s.miss.length > 1 ? 'points' : 'point'}, you have ${left}. Abilities can refund yours for free.</small>` : ''}`}</div>`;
  return page(split(list, pane, c.id, '#ffd66b'));
};
/** The combos a skill belongs to, for its page under Abilities. */
const comboNote = id => { const l = combosOf(id); if (!l.length) return ''; const eq = hero().eq; return cap('Combos') + l.map(c => { const o = c.of.find(q => q !== id); return row('tocombo:' + c.id, false, CLASSES[ABIL[o].cls].col, c.n, eq.includes(id) && eq.includes(o) ? '<b class="pts">Working</b>' : 'with ' + ABIL[o].n); }).join(''); };

const pipsOf = d => `<i class="cuts" role="img" aria-label="Depth ${d} of ${DEPTH_AT.length}">${DEPTH_AT.map((n, i) => `<b class="${i < d ? 'on' : ''}"></b>`).join('')}</i>`;
SCREENS.names = () => {
  const h = hero(), b = nameBook(), on = carved(), w = h.gear.weapon, all = Object.keys(NAMES), id = NAMES[Deep.name] ? Deep.name : on.g || namesHeld()[0] || all[0], N = NAMES[id], d = nameDepth(id), n = b[id] || 0, side = N.el ? 'l' : 'g', next = DEPTH_AT[d];
  const fixed = namesFixed(), total = handWeight(on), open = Save.d.way && Save.d.way.hands && Save.d.way.hands[Save.d.cls];
  const line = k => { const q = NAMES[k], e = nameDepth(k), cut = on.g === k || on.l === k; return row('name:' + k, k === id, e ? q.col : '#6f6a62', e ? q.n : 'Not yet taken', cut ? '<b class="pts">Carved</b>' : e ? pipsOf(e) : '', '', e ? '' : 'low'); };
  const list = (N && wearsUlt(h, 'own') ? '<p class="dn1 note">Your Own Name is worn. No great name works beside it.</p>' : '') + (w ? '' : '<p class="dim note">You need a weapon to carve.</p>') + (fixed ? '<p class="dim note">Names stay as they are while you are in a map.</p>' : open && !Save.d.way.done && (open.g !== on.g || open.l !== on.l || Object.keys(open.x || {}).join() !== Object.keys(on.x || {}).join()) ? '<p class="dim note">The map that is open keeps the names it was opened with.</p>' : '') + (Save.d.mapsOpen && total ? `<p class="note"><b>Weight ${total}.</b> ${weightWords(total, fixed ? atl('heavy') : atlNow('heavy'))}</p>` : '') + cap('Great names', `${all.filter(k => !NAMES[k].el && b[k]).length} of ${all.filter(k => !NAMES[k].el).length}`) + all.filter(k => !NAMES[k].el).map(line).join('') + cap('Small names', `${all.filter(k => NAMES[k].el && b[k]).length} of 6`) + all.filter(k => NAMES[k].el).map(line).join('');
  const A = AREAS.find(a => a.boss === N.boss), pane = !d ? `<h3>Not yet taken</h3><p>${N.el ? `Some elites called ${ELITE[N.el].n} give up this name when they fall.` : N.guard ? 'Something older has this one. It sometimes stands in for the keeper of a place the struck-out Lords lean on.' : N.lord ? 'Someone behind one of the four corner doors of the Atlas has this one. It was scraped off everything else.' : `The keeper of ${A.n} has this one.`}</p>`
    : `<h3>${N.n}</h3><p class="dim">${N.by}</p><p class="up1">${N.t(d)}</p><p>${pipsOf(d)} Depth ${d} of ${DEPTH_AT.length}${next ? `. Take it ${next - n} more ${next - n > 1 ? 'times' : 'time'} to cut deeper.` : ', as deep as it goes.'}</p><p>Weighs ${nameWeight(id, d)} in maps.</p><div class="acts2"><button class="${on[side] === id ? 'alt' : 'go'}" data-act="carve:${id}" ${w && !fixed ? '' : 'disabled'}>${on[side] === id ? 'Rub it out' : on[side] ? `Carve over ${NAMES[on[side]].n}` : 'Carve it'}</button></div><p class="dim">One great name and one small name fit. They stay with you when you change weapons, and rubbing one out does not lose it.</p>${overNote(h)}`;
  return page(split(list, pane, id, d ? N.col : undefined));
};
/** What is cut into the weapon, for its page under Gear. */
const carvedNote = () => { const c = carved(), l = [c.g, c.l].filter(Boolean); return l.length || namesHeld().length ? cap('Carved names', '<button class="quiet" data-act="page:names">Change</button>') + (l.length ? l.map(k => `<p><b style="color:${NAMES[k].col}">${NAMES[k].n}.</b> ${NAMES[k].t(k === c.g ? c.gd : c.ld)}</p>`).join('') : '<p class="dim">Nothing yet.</p>') : ''; };
Object.assign(ACT, {
  combo(k) { Deep.combo = k; Snd.play('ui'); UI.refresh(); }, tocombo(k) { Deep.combo = k; ACT.page('combos'); },
  toskill(id) { Deep.school = ABIL[id].cls; Deep.look = id; ACT.page('learn'); },
  wearcombo(k) {
    const c = COMBOS[k], h = hero(), cls = Save.d.cls; if (!comboState(c).ready) { Snd.play('deny'); return; }
    for (const id of c.of) { if (!(h.sk[id] > 0)) learn(id); if (h.eq.includes(id)) continue; const other = c.of.find(q => q !== id); if (wornIds(h).includes(id)) continue; let i = h.eq.indexOf(null); if (i < 0) for (let s = 2; s >= 0; s--) if (h.eq[s] !== other) { i = s; break; } wear(cls, i, id); } changed('mythic');
  },
  name(k) { Deep.name = k; Snd.play('ui'); UI.refresh(); }, carve(k) { if (carve(k)) changed(Object.values(hero().carve).includes(k) && Music.sting('name') ? 'ui' : 'scratch'); else Snd.play('deny'); }
});
