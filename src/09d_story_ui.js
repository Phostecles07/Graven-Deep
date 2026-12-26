/* =====================================================================
   9d. STORY UI: dialogue, chapter cards, endings, falling, and the map table
   ===================================================================== */
/** Where the hero is, in words: [place, detail]. */
function whereAmI() {
  if (inHub()) return [L.biome.name, Save.d.mapsOpen ? `Atlas ${carvedCount()} of ${ATLAS.length}` : ''];
  if (away()) return [L.name, inPit() ? `As hard as tier ${Math.round((run.map.t + (run.depth - 1) / 3) * 10) / 10}${run.tor ? ', Torment ' + run.tor : ''}` : `You are a ${CLASSES[P.cls].name}`];
  return run.mode === 'map' ? [mapName(run.map), 'Tier ' + run.map.t + (run.tor ? ', Torment ' + run.tor : '') + (weightHere() ? ', Weight ' + weightHere() : '')] : [L.name, CHAPTERS[AREAS[run.area].ch].n + ', ' + CHAPTERS[AREAS[run.area].ch].t];
}
SCREENS.talk = () => {
  const [who, words] = Talk.l[Talk.i], last = Talk.i === Talk.l.length - 1, name = PEOPLE[who] || who, pic = faceOf(who) || Talk.face;
  return `<div class="talk"><div class="${pic ? 'has' : ''}">${pic ? face(pic) : ''}<div class="words">${name ? `<h3>${esc(name)}</h3>` : ''}<p class="${name ? '' : 'tellp'}">${esc(words)}</p>${last && Talk.pick ? `<div class="picks">${Talk.pick.map((q, i) => `<button class="alt" data-act="pick:${i}" ${i ? '' : 'data-main'}>${esc(q.t)}</button>`).join('')}</div>` : `<button class="quiet next" data-act="say" data-main>${last ? 'Done' : 'Next'}</button>`}</div></div></div>`;
};
SCREENS.story = () => `<div class="wrap narrow card"><h2>${Card.t}</h2><p class="sub">${Card.s}</p>${Card.p.map((p, i) => `<p style="animation-delay:${i * 0.7}s">${esc(p)}</p>`).join('')}<footer><button class="go" data-act="next" data-main>Continue</button></footer></div>`;
SCREENS.ending = () => { const n = epiCount(), all = n >= EPITAPHS.length; return `<div class="wrap narrow card"><h2>The last stone</h2><p>It is taller than you are, and perfectly smooth. The girl does not say anything. She has waited eleven years, and she can wait a little longer.</p><div class="ends">
  <button class="boon" data-act="end:wren" data-main><strong>Cut her name</strong><p>Finish what the king would not. The dead will be able to rest, and so will you.</p></button>
  <button class="boon" data-act="end:self"><strong>Cut your own</strong><p>Your hands remember it. You would live. The others would go on walking.</p></button>
  <button class="boon" data-act="end:all" ${all ? '' : 'disabled'}><strong>${all ? 'Put down the chisel' : 'Something else'}</strong><p>${all ? 'You have read every epitaph in the Deep. Say them.' : `There may be another way, for someone who had read every epitaph on the way down. You read ${n} of ${EPITAPHS.length}.`}</p></button></div></div>`; };
/** After a fall in a map: who stands there now, what the older one took with it, and what is left. */
const pastFell = w => `Your Remnant ${w.left ? 'stands where you fell' : `will wait in the first hall of the next map you open at tier ${w.m.t} or above`}${run.dropped ? `, with the ${fmt(run.dropped)} Soul ${run.dropped === 1 ? 'Shard' : 'Shards'} you were carrying` : ''}${holdToo(run.tookHold, run.dropped ? ' and ' : ', with ')}.${run.lost || heldList(run.lostHold).length ? ` The older one is gone${run.lost ? `, and the ${fmt(run.lost)} it held` : ''}.` : ''}${heldList(run.lostHold).length ? ` <b class="dn1">The ${holdText(run.lostHold)} it had ${heldList(run.lostHold).reduce((n, q) => n + q[1], 0) > 1 ? 'are' : 'is'} lost for good.</b>` : ''} ${w.left ? `You can go back in ${w.left === 1 ? 'once' : 'twice'} more.` : 'This way is closed.'}`;
SCREENS.fallen = () => { const w = Save.d.way, map = run.mode === 'map', left = w ? w.left : 0; return `<div class="wrap narrow end"><h2 class="bad">You lie down a while</h2><p class="lead">Struck down by ${esc(run.killer)} in ${esc(whereAmI()[0])}.<br>${map ? w && w.fell ? pastFell(w) : left ? `You can go back in ${left === 1 ? 'once' : 'twice'} more.` : 'The rubbing has smudged, and the way is closed.' : (camp().st.fell || 0) ? 'The dead here are a little weaker now.' : 'You keep everything you were carrying.'}</p>${summary()}<footer><button class="alt" data-act="sanctuary">Sanctuary</button>${map && !left ? '' : `<button class="go" data-act="again" data-main>${map ? 'Go back in' : 'Get up'}</button>`}</footer></div>`; };

/* ---------- The map table ---------- */
const notYet = () => page(`<div class="one"><p>"Not yet," says Tobin, cheerfully. "You want to see the bottom first."</p><p class="dim">Finish the story with any hero to begin running maps.</p></div>`);
/** What a map is and what it does, for the picked map here and on the wall. */
const mapFacts = m => { const gain = mapGain(m), mods = mapMods(m); return `${m.pre ? '<p class="up1">Pre-carved: one line more than it should hold</p>' : ''}${mods.length ? `<ul>${mods.map(k => `<li class="dn1">${MAP_MODS[k][1]}${ownWord(m, k)}</li>`).join('')}</ul>` : ''}${gain[0] + gain[1] ? `<p class="up1">${gain[0]}% more loot, ${gain[1]}% better rarity</p>` : ''}${pourLine(m)}${waxLine(m)}`; };
const sortMaps = () => Save.d.maps.sort((a, b) => b.t - a.t || b.r - a.r || a.s - b.s);
SCREENS.maps = () => {
  if (!Save.d.mapsOpen) return notYet();
  const s = Save.d; freeMap(); sortMaps(); if (!(Deep.map < s.maps.length)) Deep.map = s.maps.length ? 0 : null;
  const m = s.maps[Deep.map], M = m && MAPS[m.b], w = s.way, mode = Deep.mmode || 'map';
  const info = m ? `<div class="ihead">${mapArt(m)}<div><h3>${esc(mapName(m))} <small>tier ${m.t}${m.cor ? ', <span class="dn1">corrupted</span>' : ''}</small></h3><p class="dim">${M.n}. Kept by ${BOSSES[M.boss].n}.</p></div></div>${mapFacts(m)}${Deep.msg ? `<p class="up1 msg">${esc(Deep.msg)}</p>` : ''}` : '<p class="dim">No maps. Finish the open way, or ask again when it closes.</p>';
  const body = !m ? '' : mode === 'pour' ? pourPane(m) : mode === 'wax' ? waxPane(m) : mode === 'write' ? m.cor ? '<p class="dn1">Corrupted maps cannot be changed.</p>' : Object.keys(MAP_CRAFT).map(k => craftRow('mat.' + k, 'mcraft:' + k, MATS[k].col, MATS[k].n, MAP_CRAFT[k].t, mat(k), mat(k) > 0 && MAP_CRAFT[k].can(m))).join('')
    : `${torPane(m)}<div class="acts2"><button class="go" data-act="mopen" data-main>Open the way</button></div><p class="dim">${w ? `This closes ${esc(mapName(w.m))}, which has ${w.left} left.` : 'You get three entries. Falling uses one up.'}</p>${weightNote()}<div class="acts2">${canTrade(m.t) ? `<button class="alt" data-act="mtrade">Trade 3 for a tier ${m.t + 1}</button>` : ''}<button class="quiet" data-act="msell">Sell for ${mapWorth(m)} shards</button><button class="quiet" data-act="onwall:${m.s}">Show on the wall</button></div>`;
  return page(split(cap(`Maps ${s.maps.length} / ${MAPS_MAX}`) + s.maps.map((q, i) => row('map:' + i, Deep.map === i, RARITY[q.r].col, esc(mapName(q)), (isCarved(q.s) ? '' : '<i class="up1">new</i> ') + 'T' + q.t, mapArt(q))).join(''), chips('mmode', mode, [['map', 'Map'], ['write', 'Rewrite'], ['pour', 'Pour'], ['wax', 'Wax']]) + info + body, Deep.map + mode, m ? RARITY[m.r].col : undefined));
};
Object.assign(ACT, {
  say() { sayNext(); }, pick(i) { sayPick(+i); }, next() { const f = Card.next; Card.next = null; Snd.play('ui'); if (f) f(); },
  end(k) { if (k === 'all' && epiCount() < EPITAPHS.length) return; finishStory(k); },
  story() { startStory(); }, sanctuary() { Snd.play('ui'); if (run && run.mode === 'map') leavePlace(); else { Save.write(); enterHub(); } },
  again() { if (away()) backToMap(); else if (run.mode === 'map') enterMap(); else enterArea(true); },
  map(i) { Deep.map = +i; Deep.msg = ''; Snd.play('ui'); UI.refresh(); },
  mcraft(k) { const m = Save.d.maps[Deep.map], r = m && craftMap(k, m); if (!r) return; Deep.msg = r === true ? '' : r; sortMaps(); Deep.map = Save.d.maps.indexOf(m); changed(k === 'sigil' ? 'boom' : 'clank'); },
  mtrade() { const m = Save.d.maps[Deep.map], n = m && tradeUp(m.t); if (!n) return; sortMaps(); Deep.map = Save.d.maps.indexOf(n); Deep.msg = `Tobin hands you ${mapName(n)}, tier ${n.t}`; changed('buy'); },
  msell() { const m = Save.d.maps[Deep.map]; if (!m) return; Save.d.maps.splice(Deep.map, 1); Save.d.shards += mapWorth(m); Deep.msg = ''; changed('shard'); },
  mopen() { openHeld(Save.d.maps[Deep.map]); }
});
/** Tobin never sends anyone away with nothing. */
function freeMap() { if (!Save.d.maps.length && !Save.d.way) giveMap(makeMap(1, 0)); }
function openHeld(m) { if (!m || !inHub() || askPast()) return; openMap(m); Deep.msg = ''; Snd.play('mythic'); UI.hide(); ringFx(L.start.px, L.start.py + 3.8 * T, 160, '#ffd89a', 0.8, 8); toast('The way is open', '#ffd89a', 3); }
