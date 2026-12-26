/* =====================================================================
   9v. ULTRA UNIQUES AND UNERASED ITEMS UI: their words on an item, and their places on the Uniques shelf
   ===================================================================== */
const ultraHtml = it => { const U = ULTRAS[it.ult]; return U ? `<p class="ultra">${U.up}.</p><p class="dn1">${U.dn}.</p><p class="dim">${U.say}</p>` : ''; };
const uneHtml = it => { const U = UNERASED[it.une]; return U ? `<p class="ultra" style="color:${UNE_COL}">${U.up}.</p><p class="dim">${U.say}</p>` : ''; };
/** Places that stay dark until the first time each is found. */
function ultraShelf() {
  const got = Save.d.ultras, k = Object.keys(ULTRAS), on = Deep.ultra, U = ULTRAS[on];
  return `${cap(`Ultra Uniques, ${k.filter(q => got[q]).length} of ${k.length} found`)}<div class="ultras">${k.map(q => `<button class="cell ${got[q] ? 'ultra' : 'unlit'} ${on === q ? 'on' : ''}" style="--c:${got[q] ? ULTRA_COL : '#4a4339'}" data-act="ultra:${q}" aria-pressed="${on === q}" aria-label="${got[q] ? esc(ULTRAS[q].n) : 'Not found yet'}">${artHtml('ultra.' + q)}</button>`).join('')}</div>${U ? got[on] ? `<div class="ultrasay" style="--c:${ULTRA_COL}"><h3>${esc(U.n)}</h3>${ultraHtml({ ult: on })}</div>` : `<div class="ultrasay"><h3>Not found yet</h3><p class="dim">${U.uber ? 'The Unwritten has it, but only when all four names are read to it.' : U.lord === 'unwritten' ? 'Whatever is behind the middle of the wall has it.' : U.lord ? 'One of the four behind the corner doors of the Atlas has it.' : `${esc(ultraBoss(U).n)} has it, on the Atlas from tier ${SWAY_FROM}.`}</p></div>` : ''}${uneShelf()}`;
}
/** The same for the Unerased, once Depths are open. */
function uneShelf() {
  if (!torTop()) return ''; const got = Save.d.une || {}, on = Deep.une, U = UNERASED[on];
  return `${cap(`Unerased, ${UNE_KEYS.filter(q => got[q]).length} of ${UNE_KEYS.length} found`)}<div class="ultras">${UNE_KEYS.map(q => `<button class="cell ${got[q] ? 'ultra' : 'unlit'} ${on === q ? 'on' : ''}" style="--c:${got[q] ? UNE_COL : '#4a4339'}" data-act="une:${q}" aria-pressed="${on === q}" aria-label="${got[q] ? esc(UNERASED[q].n) : 'Not found yet'}">${artHtml('une.' + q)}</button>`).join('')}</div>${U ? got[on] ? `<div class="ultrasay" style="--c:${UNE_COL}"><h3>${esc(U.n)}</h3>${uneHtml({ une: on })}</div>` : `<div class="ultrasay"><h3>Not found yet</h3><p class="dim">Keepers, Lords and elites at Depth ${UNE.from} can have it.</p></div>` : ''}`;
}
ACT.une = k => { Deep.une = Deep.une === k ? null : k; redraw(); };
ACT.ultra = k => { Deep.ultra = Deep.ultra === k ? null : k; redraw(); };
