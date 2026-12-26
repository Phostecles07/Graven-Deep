/* =====================================================================
   9zc. ATLAS WAX UI: a page of the map table, what a waxed map says, and the stash
   ===================================================================== */
const upFirst = s => s[0].toUpperCase() + s.slice(1), eventName = k => upFirst(EVENTS[k].words.replace(/^an? /, ''));
/** What has been pressed onto a map. The line of Black Wax shows among the others. */
const waxLine = m => (m.red ? `<p class="up1 has">${artHtml('wax.red', 'sm')}<span>An Atlas Guardian is sure to keep this map in place of its usual keeper.</span></p>` : '') + (m.blue ? `<p class="up1 has">${artHtml('wax.blue', 'sm')}<span>Holds ${EVENTS[m.blue].words}, besides whatever chance gives it.</span></p>` : '');
/** The word beside the line a map gets from its place. */
const ownWord = (m, k) => k !== builtIn(m) ? '' : ` <small class="dim">${m.k ? 'from Black Wax' : 'always here'}</small>`;
function waxPane(m) {
  const odds = Math.round(waxOdds(marksAdd('wax'), atlNow('merchant')) * 100), pickd = EVENTS[Deep.wev] ? Deep.wev : null, bar = pickd ? waxBar('blue', m, pickd) : '', open = Deep.wopen && wax('blue') > 0 && !waxBar('blue', m);
  const line = k => { const no = waxBar(k, m); return craftRow('wax.' + k, 'wax:' + k, WAX[k].col, WAX[k].n, WAX[k].t + (no ? `. <i class="dn1">${no}</i>` : ''), wax(k), wax(k) > 0 && !no); };
  const events = !open ? '' : `<div class="affs" role="group" aria-label="Which event">${Object.keys(EVENTS).map(k => `<button class="${k === pickd ? 'on' : ''}" aria-pressed="${k === pickd}" data-act="waxev:${k}">${eventName(k)}</button>`).join('')}</div>${pickd ? `<p>${EVENT_TELL[pickd]}.</p>${bar ? `<p class="dn1">${bar}.</p>` : ''}` : '<p class="dim">Pick what the map should hold.</p>'}<div class="acts2"><button class="go" data-act="waxblue" ${pickd && !bar ? '' : 'disabled'}>Press it on</button></div>`;
  return `${line('red')}${line('blue')}${events}${line('black')}<p class="dim">It stays on the map for every entry. Keepers of maps have a ${odds}% chance to leave some.</p>`;
}
Object.assign(ACT, {
  wax(k) { const m = Save.d.maps[Deep.map]; if (k === 'blue') { Deep.wopen = !Deep.wopen; Snd.play('ui'); return UI.refresh(); } if (!pressWax(k, m)) return no(); Deep.msg = k === 'black' ? `Now: ${MAP_MODS[m.k][1]}` : ''; changed(k === 'red' ? 'mythic' : 'scratch'); },
  waxev(k) { Deep.wev = k; Snd.play('ui'); UI.refresh(); },
  waxblue() { if (!pressWax('blue', Save.d.maps[Deep.map], Deep.wev)) return no(); Deep.wopen = false; Deep.msg = ''; changed('scratch'); },
  towax() { toTable('wax'); }
});
{ const maps = PILES.maps; PILES.maps = () => [...Object.keys(WAX).map(k => ({ n: WAX[k].n, t: `${WAX[k].t}. Press it on at Tobin's table`, art: 'wax.' + k, col: WAX[k].col, c: wax(k) })), ...maps()]; }
