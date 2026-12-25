/* =====================================================================
   9zb. PIT AND RIFT UI: how a run ended and what came of it
   ===================================================================== */
const PIT_WHY = { time: ['The dark catches up', 'Your time ran out'], fell: ['You wake on the boards', 'You fell'], up: ['Back up the rope', 'You climbed out'] };
/** Everything in the pot, one line each. */
function potLines(q) {
  const line = (art, n, t, col) => `<div class="line" style="--c:${col}">${artHtml(art)}<div><b>${esc(n)}</b>${t ? `<span>${t}</span>` : ''}</div></div>`, gems = {}; for (const [k, r] of q.gems) gems[k + '_' + r] = (gems[k + '_' + r] || 0) + 1;
  return [...q.it.map(it => `<div class="line" style="--c:${hue(it)}">${itemArt(it)}<div><b>${esc(it.name)}</b><span>${rareName(it)}</span></div></div>`), ...Object.keys(q.mat).map(k => line('mat.' + k, MATS[k].n, '×' + q.mat[k], MATS[k].col)), ...Object.keys(gems).map(s => { const [k, r] = s.split('_'); return line('gem.' + k, `${GEMS[k].n} ${RANKS[r - 1]}`, gems[s] > 1 ? '×' + gems[s] : '', GEMS[k].col); }), ...q.jew.map(([k, z]) => line('jewel.' + k, `${JEWEL_Q[z]} ${JEWELS[k].n}`, '', JEWELS[k].col))].join('');
}
SCREENS.pitend = () => {
  const [t, s] = PIT_WHY[run.why] || PIT_WHY.up, n = run.got || 0, best = hero(run.cls).pit || 0, q = Save.d.pot, lines = q ? potLines(q) : '';
  return `<div class="wrap narrow end"><h2 class="${run.why === 'up' ? '' : 'bad'}">${t}</h2><p class="lead">${s} on floor ${run.depth}${run.why === 'fell' ? `, struck down by ${esc(run.killer)}` : ''}. You cleared ${n} ${n === 1 ? 'floor' : 'floors'}.<br>${run.record ? '<b class="up1">Your deepest yet.</b>' : `Your deepest is ${best}.`}</p>${q && q.sh ? `<p class="up1">${fmt(q.sh)} Soul Shards</p>` : ''}${lines ? `<div class="potlist">${lines}</div>` : ''}<footer><button class="go" data-act="again" data-main>Back to the map</button></footer></div>`;
};
SCREENS.riftend = () => {
  const ev = away() ? run.ev : eventHere('rift'), l = ev && ev.offer; if (!l) return `<div class="wrap narrow end"><h2 class="bad">The Rift closes</h2><p class="lead">${run.why === 'time' ? 'Your time ran out.' : 'You fell in there.'} Nothing is lost, but it will not open again.</p><footer><button class="go" data-act="again" data-main>Back to the map</button></footer></div>`;
  return `<div class="wrap narrow"><h2>${l.length > 1 ? 'Keep one of these' : 'Something stays with you'}</h2><p class="lead">${l.length > 1 ? 'You did what the Rift asked, so you may choose.' : 'You cleared the room in time.'} It goes in a socket on the passive tree, and any hero can use it.</p><div class="boons">${l.map((k, i) => { const j = { c: 'twist', k }; return `<button class="boon" style="--c:${facetCol(j)}" data-act="twined:${k}" ${i ? '' : 'data-main'}><span class="ic">${artHtml(facetArt(j))}</span><strong>${CLASSES[k].name}</strong><p>${facetText(j)}</p></button>`; }).join('')}</div></div>`;
};
ACT.twined = k => { const out = away(); if (!takeTwisted(k)) return; Snd.play('mythic'); if (out) backToMap(); else UI.hide(); toast(facetName({ c: 'twist', k }), CLASSES[k].col, 4); };
