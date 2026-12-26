/* =====================================================================
   9za. THE KEY UI: the door in the middle of the wall, and the names that go on its key
   ===================================================================== */
/** The middle of the wall, once anybody has reason to look at it. on: picked. */
function midMark(on) {
  if (!midKnown()) return ''; const have = k => keyHeld() || fragsOf(k) > 0, spots = [[-1, 0], [0, -1], [1, 0], [0, 1]], met = lastWins() > 0;
  return `<g data-spot="unwritten" tabindex="0" role="button" aria-label="${met ? 'The Unwritten' : 'A door with nothing on it'}" aria-pressed="${on}" class="s2 door ${on ? 'sel' : ''} ${keyHeld() || canJoin() ? 'ready' : ''}" transform="translate(0 0)"><rect x="-64" y="-96" width="128" height="184"/><text y="168">${met ? 'The Unwritten' : 'A blank lintel'}</text>${LORD_KEYS.map((k, i) => `<path d="M${spots[i][0] * 18} ${88 + spots[i][1] * 18}l14 14-14 14-14-14z" fill="${have(k) ? LORD_BITS[k].col : '#26211b'}"/>`).join('')}</g>`;
}
function keyPane() {
  const n = lastWins(), u = lastFull(), w = Save.d.way, here = w && w.m.lord === 'unwritten', full = keyFull(), cut = keyNames();
  const head = `<div class="ihead">${artHtml('lastkey')}<div><h3>${n ? LAST.full : 'A blank lintel'}</h3><p class="dim">${n ? `Beaten ${n} ${n === 1 ? 'time' : 'times'}${u ? `, ${u} with all four names read` : ''}` : 'The middle of the wall'}</p></div></div>${here ? `<p class="up1">This door is open, ${w.left} ${w.left === 1 ? 'entry' : 'entries'} left.</p>` : ''}`;
  if (!keyHeld()) return `${head}<p>${n ? 'The door shuts behind each visit. Its key does not come back out.' : 'No name was ever cut here. There is a keyhole, in four pieces.'}</p>${LORD_KEYS.map(k => row('nokey', false, fragsOf(k) ? LORD_BITS[k].col : '#6f6a62', lordKnown(k) ? esc(LORD_BITS[k].frag) : 'A Fragment from someone whose name is gone', `×${fragsOf(k)}`, artHtml('frag.' + k), fragsOf(k) ? '' : 'low')).join('')}<div class="acts2"><button class="go" data-act="keyjoin" data-main ${canJoin() ? '' : 'disabled'}>Fit them together</button></div><p class="dim">One Fragment from each of the four makes a key. Each Erased Lord leaves one when beaten.</p>`;
  const line = k => { const on = cut.includes(k), bar = keyBar(k), deep = nameDepth(k) >= LAST_KEY.depth; return `<div class="keyline"><span style="color:${on || deep ? NAMES[k].col : '#8d887f'}">${esc(NAMES[k].n)}</span>${on ? '<b class="pts">Cut</b>' : bar ? `<small class="dim">${bar}</small>` : `<button class="alt" data-act="keycut:${k}">Cut it</button>`}</div>`; };
  return `${head}<p class="up1">You hold the key. It works once.</p>${LORD_KEYS.map(line).join('')}<p class="dim">Each name uses one Name Chisel. You have ${mat('chisel')}. The name stays yours.</p>
  ${torPane({ t: MAP_TIERS, lord: 'unwritten' })}<div class="acts2"><button class="go" data-act="keyturn" data-main ${inHub() ? '' : 'disabled'}>${full ? 'Read the names and turn it' : 'Turn the key'}</button></div>${full ? '<p class="dn1">With all four names: twice the health, harder blows, a fifth faster, and two borrowed attacks at once. One entry, and nothing saves you from death in there.</p><p class="up1">It always leaves First Ink, and it can leave Your Own Name.</p>' : `<p class="dim">Three entries. ${cut.length ? 'Names already cut are lost with the key. ' : ''}All four names cut ${LAST_KEY.depth} deep wake something worse, and better paid.</p>`}${w && !here ? `<p class="dim">This closes ${esc(mapName(w.m))}, which has ${w.left} left.</p>` : ''}${weightNote()}`;
}
Object.assign(ACT, {
  nokey() { /* only a list */ },
  keyjoin() { if (!joinKey()) return Snd.play('deny'); Deep.msg = 'It is a key'; changed('mythic'); },
  keycut(k) { if (!cutKey(k)) return Snd.play('deny'); Deep.msg = `${NAMES[k].n} is on the key`; changed(Music.sting('name') ? 'ui' : 'mythic'); },
  keyturn() { if (!inHub()) return no(); if (askPast()) return; const full = keyFull(); if (!openLast()) return Snd.play('deny'); Snd.play('mythic'); UI.hide(); toast(full ? 'It has heard its names' : 'A door has opened', PAGE_COL, 3); }
});
{ const maps = PILES.maps; PILES.maps = () => [...(keyHeld() ? [{ n: 'The key', t: `${keyNames().length} of 4 names cut into it. It opens the middle of the wall, once`, art: 'lastkey', col: PAGE_COL, c: 1 }] : []), ...maps()]; }
