/* =====================================================================
   9w. OATHS UI: the page beside the passive tree
   ===================================================================== */
DEEP.push('oath');
TABS.find(t => t[0] === 'tree')[3].push(['oath', 'Oath']);
const oathIcon = (k, col) => `<svg class="ico oathic" viewBox="0 0 24 24" aria-hidden="true" style="stroke:${col}"><path d="${OATHS[k].ic}"/></svg>`;
const placeWord = ['first', 'second', 'third'];
SCREENS.oath = () => {
  const cls = Save.d.cls, C = CLASSES[cls], h = hero(), all = oathsOf(cls), open = oathOpen(h), mine1 = oathOf(h), at = OATHS[Deep.oath] && OATHS[Deep.oath].cls === cls ? Deep.oath : mine1 || all[0].id, O = OATHS[at], on = mine1 === at, picked = vowsOf(at, h), places = oathPlaces(), cost = oathPrice(h), carvedN = carvedCount();
  const steps = [[open, `Level ${OATH_LEVEL}, with the Atlas open`, 'The Oath and its core rule'], ...OATH_AT.map((n, i) => [open && carvedN >= n, `${n} names carved into the Atlas`, `${placeWord[i][0].toUpperCase() + placeWord[i].slice(1)} notable`])];
  const list = `<p class="dim note">${!open ? `At level ${OATH_LEVEL}, once your story is told and the Atlas is open, a ${C.name} can swear one of these.` : mine1 ? 'You keep one Oath at a time.' : 'Swear one of these. You can change your mind once for free.'}</p>` + all.map(o => row('oath:' + o.id, o.id === at, C.col, o.n.replace('Oath of the ', 'The '), o.id === mine1 ? '<b class="pts">Sworn</b>' : '', oathIcon(o.id, o.id === mine1 ? '#ffd66b' : C.col), open ? '' : 'low')).join('')
    + cap('Milestones', `${carvedN} carved`) + `<ul class="oathsteps">${steps.map(s => `<li class="${s[0] ? 'on' : ''}"><b>${s[2]}</b><span>${s[1]}</span></li>`).join('')}</ul>`;
  const note = n => { const q = O.nt[n], has = picked.includes(n), can = on && canVow(n, h); return `<button class="twist ${has ? 'on' : ''}" data-act="vow:${n}" aria-pressed="${has}" ${can || has ? '' : 'disabled'}><b>${q[0]}</b><span>${q[1]}.</span></button>`; };
  const left = places - picked.length, act = !open ? '' : on ? '<p class="up1">You have sworn this.</p>' : `<div class="acts2"><button class="go" data-act="swear:${at}" ${canSwear(at, h) ? '' : 'disabled'}>${mine1 ? cost ? `Swear this instead for ${cost} shards` : 'Swear this instead' : 'Swear it'}</button>${mine1 && !oathHome() ? '<small>Only in the Sanctuary</small>' : mine1 && !cost ? '<small>Your first change is free</small>' : ''}</div>`;
  const pane = `<h3 class="oathname">${oathIcon(at, C.col)}${O.n}</h3><p class="up1">${O.core}.</p>${act}${cap('Notables', on && left > 0 ? `<b class="pts">Pick ${left}</b>` : `${picked.length} of 3`)}<div class="twists">${Object.keys(O.nt).map(note).join('')}</div><p class="dim">${places >= 3 ? 'You can have three of the four.' : `The ${placeWord[places]} notable opens at ${OATH_AT[places]} names carved. You have ${carvedN}.`}${on && picked.length ? oathHome() ? ' Pick one again to drop it.' : ' Change them for free in the Sanctuary.' : ''}</p>`;
  return page(split(list, pane, at, C.col));
};
Object.assign(ACT, { oath(k) { Deep.oath = k; Snd.play('ui'); UI.refresh(); }, swear(k) { if (swear(k)) { changed('mythic'); toast(OATHS[k].n, '#ffd66b', 3); } else Snd.play('deny'); }, vow(n) { const h = hero(); if (Deep.oath && Deep.oath !== h.oath) return Snd.play('deny'); if (vow(n)) changed('scratch'); else Snd.play('deny'); } });
Object.assign(LESSONS, { oath: { t: 'An Oath', art: 'npc_hessel', p: () => ['You are strong enough to swear an Oath. Each hero has three, and each one changes how they fight.', 'You keep one at a time. Names carved into the Atlas open three notables that make it stronger.'], go: ['See the Oaths', 'oath'] } });
