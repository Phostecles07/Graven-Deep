/* =====================================================================
   9z. ERASED LORDS UI: the corner doors of the wall, what is held for them, and stepping about with the Blank Map
   ===================================================================== */
/** A door cut into the picture of the wall, one pixel for two units. box: a filled rectangle. */
function cutDoor(box, x, y, open, col) {
  box('#070504', x - 27, y - 40, 54, 82); box('#544a3c', x - 25, y - 38, 50, 80); box('#3d362c', x - 23, y - 36, 46, 78); box('#0c0a08', x - 19, y - 32, 38, 74); if (open) { box(col, x - 17, y - 30, 34, 72); box('#eef4f4', x - 9, y - 22, 18, 64); } else { box('#1c1814', x - 18, y - 31, 17, 73); box('#1c1814', x + 1, y - 31, 17, 73); for (let i = 0; i < 4; i++) box('#2a241d', x - 16, y - 26 + i * 17, 32, 2); box('#a2947b', x - 4, y + 6, 2, 5); box('#a2947b', x + 2, y + 6, 2, 5); }
  box('#d9ccb4', x - 25, y - 38, 50, 1); box('#6d6252', x - 30, y - 45, 60, 7); box('#d9ccb4', x - 30, y - 45, 60, 1); for (let i = 0; i < 7; i++) box(open ? col : '#26211b', x - 22 + i * 7, y - 42, 4 - i % 2, 2);
}
/** The door as it stands on the chart: name or blank, and three places for Scraps. */
function doorMark(B, on) {
  const k = B.lord, n = scraps(k), have = Math.min(SCRAP.need, n), c = LORD_BITS[k].col; return `<g data-spot="${k}" tabindex="0" role="button" aria-label="${lordKnown(k) ? esc(B.full) : 'A door with its name scraped out'}, ${have} of ${SCRAP.need} Scraps" aria-pressed="${on}" class="s2 door ${on ? 'sel' : ''} ${n >= SCRAP.need ? 'ready' : ''}" transform="translate(${B.x} ${B.y})"><rect x="-64" y="-96" width="128" height="184"/><text y="150">${esc(B.n)}</text>${Array.from({ length: SCRAP.need }, (_, i) => `<path d="M${(i - 1) * 34} 98l12 12-12 12-12-12z" fill="${i < have ? c : '#26211b'}"/>`).join('')}</g>`;
}
function doorPane(B) {
  const k = B.lord, W = LORD_BITS[k], n = scraps(k), f = fragsOf(k), w = Save.d.way, here = w && w.m.lord === k, known = lordKnown(k), wins = nameBook()[k] || 0, ok = canOpen(k);
  return `<div class="ihead">${artHtml('scrap.' + k)}<div><h3>${known ? esc(B.full) : 'A name scraped out'}</h3><p class="dim">${known ? `${esc(B.room)}. Beaten ${wins} ${wins === 1 ? 'time' : 'times'}` : 'One of the four corners of the wall'}</p></div></div><p>${known ? 'The door shuts behind each visit. It opens for the same price.' : 'Somebody took a chisel to this lintel, carefully, every letter. The door behind it has no handle.'}</p>
  <p class="${ok ? 'up1' : ''}">${n} of ${SCRAP.need} Scraps held.</p><p class="dim">Keepers of tier ${SCRAP.from} to ${SCRAP.to} in this quarter of the wall have a ${Math.round((SCRAP.odds + marksAdd('scrap') + (atlNow('loose') ? SCRAP.loose : 0)) * (atlNow('kings') ? SCRAP.kings : 1) * 100)}% chance to leave one.</p>${f || known ? `<p>${esc(W.frag)}: ${f} held.</p>` : ''}
  ${here ? `<p class="up1">This door is open, ${w.left} ${w.left === 1 ? 'entry' : 'entries'} left.</p>` : ''}${ok ? torPane({ t: MAP_TIERS, lord: k }) : ''}<div class="acts2"><button class="go" data-act="lord:${k}" data-main ${ok && inHub() ? '' : 'disabled'}>Open the door</button></div>${w && !here && ok ? `<p class="dim">This closes ${esc(mapName(w.m))}, which has ${w.left} left.</p>` : ''}${ok ? `<p class="dim">Tier ${MAP_TIERS}. Three entries, and nothing in there but the hall.</p>${weightNote()}` : ''}`;
}
/** What a kind of small mark adds up to in the tree as it is now. */
const marksAdd = k => markSums(Save.d.atree)[k] || 0;
ACT.lord = k => { if (!inHub()) return no(); if (canOpen(k) && askPast()) return; if (!openLord(k)) return Snd.play('deny'); Snd.play('mythic'); UI.hide(); toast('A door has opened', LORD_BITS[k].col, 3); };
{ const maps = PILES.maps; PILES.maps = () => [...LORD_KEYS.map(k => ({ n: LORD_BITS[k].scrap, t: `${SCRAP.need} open the corner door of ${lordKnown(k) ? esc(LORDS[k].full) : 'someone whose name is gone'}`, art: 'scrap.' + k, col: LORD_BITS[k].col, c: scraps(k) })), ...LORD_KEYS.map(k => ({ n: LORD_BITS[k].frag, t: `Fragment, from ${esc(LORDS[k].full)}. Four different ones fit together. One pays for a change of Oath`, art: 'frag.' + k, col: LORD_BITS[k].col, c: fragsOf(k) })), ...maps()]; }

/* ---------- The Blank Map ---------- */
DEEP.push('step'); TABS.find(t => t[0] === 'hero')[3].push(['step', 'Rooms']);
const stepShown = () => ul('blank') && !!onWay();
SCREENS.step = () => {
  if (!stepShown()) return page('<p class="dim">Only the Blank Map, worn inside a map, shows the rooms of the place.</p>'); const ok = canStep(), l = L.rooms;
  const links = l.flatMap(r => r.links.filter(q => q.id > r.id).map(q => `<line x1="${r.cx}" y1="${r.cy}" x2="${q.cx}" y2="${q.cy}"/>`)).join(''), word = r => r.type === 'boss' ? 'Its keeper' : r === L.start ? 'Way in' : r.type === 'treasure' ? 'Coffer' : r.type === 'shrine' ? 'Shrine' : r.state === 'clear' ? 'Quiet' : r.type === 'elite' ? 'Elites' : 'Packs';
  return page(`<div class="one tall steps"><p class="${ok ? '' : 'dn1'}">${ok ? 'Pick a room to step to. The keeper\'s hall is only stepped up to.' : 'Not while something is after you.'}</p><svg viewBox="-2 -2 ${MW + 4} ${MH + 4}">${links}${l.map(r => `<g data-act="stepto:${r.id}" tabindex="0" role="button" aria-label="${word(r)}" class="${r.state === 'clear' ? 'done' : ''} ${r.type === 'boss' ? 'boss' : ''}"><rect x="${r.x0}" y="${r.y0}" width="${r.w}" height="${r.h}"/><text x="${r.cx}" y="${r.cy + 2}">${word(r)}</text>${inRoom(r, P.x, P.y) ? `<circle cx="${P.x / T}" cy="${P.y / T}" r="2" fill="#6fd0ff"/>` : ''}</g>`).join('')}</svg></div>`);
};
ACT.stepto = id => { UI.hide(); if (!stepTo(+id)) Snd.play('deny'); };
