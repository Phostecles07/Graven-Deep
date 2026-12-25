/* =====================================================================
   9g. SAVE FILES: pick one, start one, start it over, or erase it
   ===================================================================== */
const Files = { on: 0, sure: null, from: 'title' };
/** What a stored file holds, read without opening it. */
function fileFacts(d) {
  const cls = CLASSES[d.cls] ? d.cls : 'chrono', ch = d.ch || {}, c = (ch[cls] || {}).camp, lvl = k => (ch[k] && ch[k].lvl) || 1, others = Object.keys(CLASSES).filter(k => k !== cls && lvl(k) > 1);
  return {
    cls, lvl: lvl(cls), skills: Object.keys(SKILLS).reduce((s, k) => s + levelOf(+(d.sk || {})[k] || 0), 0), others: others.map(k => `${CLASSES[k].name} ${lvl(k)}`).join(', '), shards: d.shards || 0,
    story: !c || !c.began ? c && c.done ? 'Finished' : 'Not begun' : c.a >= AREAS.length ? 'Finished' : AREAS[c.a].n, at: d.at ? new Date(d.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''
  };
}
SCREENS.files = () => {
  const i = Files.on, d = Save.file(i), has = Save.used(d), f = has && fileFacts(d), here = Save.live && i === Save.i, name = `File ${i + 1}`;
  const list = Array.from({ length: FILES }, (_, n) => { const q = Save.file(n), u = Save.used(q), t = u && fileFacts(q); return row('file:' + n, n === i, u ? CLASSES[t.cls].col : '#8b857b', u ? `${CLASSES[t.cls].name}, level ${t.lvl}` : 'Empty', Save.live && n === Save.i ? 'playing' : '', `<b class="num">${n + 1}</b>`, u ? '' : 'low'); }).join('');
  const facts = has && [['Story', esc(f.story)], ['Skill levels, total', fmt(f.skills)], ['Soul Shards', fmt(f.shards)], ...(f.others ? [['Other heroes', f.others]] : []), ...(f.at ? [['Last played', f.at]] : [])];
  const pane = !has ? `<h3>${name}</h3><p>Empty. A new game starts with every hero and every skill at level 1, and no gear.</p><div class="acts2"><button class="go" data-act="filenew" data-main>Start a new game</button></div><p class="dim">To try the endgame, skip the story: all six heroes at level ${ENDGAME.lvl} with skills and gear, and maps of every tier.</p><div class="acts2"><button class="alt" data-act="fileend">Start at the endgame</button></div>`
    : Files.sure ? `<h3>${Files.sure === 'over' ? `Start file ${i + 1} over?` : `Erase file ${i + 1}?`}</h3><p>${CLASSES[f.cls].name}, level ${f.lvl}${f.others ? `, and ${f.others}` : ''}. All hero levels, skill levels, gear, quests and story in this file will be lost. This cannot be undone.</p><p class="dim">Your other files stay as they are.</p><div class="acts2"><button class="alt" data-act="filesure" data-main>Keep it</button><button class="go" data-act="${Files.sure === 'over' ? 'filenew' : 'filegone'}">${Files.sure === 'over' ? 'Start over' : 'Erase'}</button></div>`
    : `<div class="asker">${face(f.cls)}<div><h3>${CLASSES[f.cls].name}</h3><p class="dim">${name}, level ${f.lvl}</p></div></div><div class="acts2"><button class="go" data-act="fileplay" data-main>${here ? 'Keep playing' : 'Play this file'}</button><button class="alt" data-act="filesure:over">Start over</button><button class="quiet" data-act="filesure:gone">Erase</button></div><table>${facts.map(q => `<tr><th>${q[0]}</th><td>${q[1]}</td></tr>`).join('')}</table>`;
  return shell('solo', '<div class="tabs"><h2>Save files</h2></div>', `<span class="dim">${Save.healed.has(i) ? 'This file was damaged. It was brought back from its second copy.' : 'Each file is a separate game.'}</span>`, split(list, pane, i + (Files.sure || ''), has ? CLASSES[f.cls].col : undefined), 'unfiles');
};
/** Title screen: go on with the open file, or start the first one. */
const beginText = () => Save.live ? Save.files.filter((q, n) => Save.used(Save.file(n))).length > 1 ? `Continue file ${Save.i + 1}` : 'Continue' : Save.any() ? 'Choose a file' : 'Begin';
/** Forget what the menus had picked: it belonged to another game. */
function leaveGame() { run = null; Cloud.settleWaiting(); Object.assign(Deep, { sel: null, node: null, look: null, tonic: null, school: null, view: null, quest: null, msg: '', map: 0, ab: 0, slot: 0, more: false }); Tips.q.length = 0; Files.sure = null; UI.last = {}; Undo.clear(); unpick(); }
Object.assign(ACT, {
  files() { Files.from = UI.open; Files.on = Save.i; Files.sure = null; Snd.play('ui'); UI.show('files'); },
  unfiles() { Snd.play('ui'); if (Files.sure) return ACT.filesure(); UI.show(Save.live ? Files.from : 'title'); },
  file(i) { Files.on = +i; Files.sure = null; Snd.play('ui'); UI.refresh(); },
  filesure(k) { Files.sure = k || null; Snd.play('ui'); UI.refresh(); },
  fileplay() { if (Save.live && Files.on === Save.i) { if (run) { Snd.play('ui'); return UI.hide(); } return ACT.hub(); } Save.write(); leaveGame(); if (!Save.used(Save.file(Files.on))) return UI.refresh(); Save.open(Files.on); Snd.vol(); ACT.hub(); },
  filenew() { leaveGame(); Save.start(Files.on); Snd.play('raise'); UI.show('hub'); },
  filegone() { if (Save.live && Files.on === Save.i) leaveGame(); Files.sure = null; Save.erase(Files.on); Snd.play('shatter'); UI.refresh(); }
});
{ const hub = ACT.hub; ACT.hub = () => { if (!Save.live) { if (Save.any()) return ACT.files(); Save.start(0); } hub(); }; }
