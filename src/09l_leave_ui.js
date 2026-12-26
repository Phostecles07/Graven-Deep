/* =====================================================================
   9l. SAVE AND QUIT
   ===================================================================== */
DEEP.push('quit');
/** Write the open file now. Resolves to whether a copy is really stored somewhere. */
async function saveNow() {
  if (!Save.live || Cloud.outdated()) return false; Save.write(); let here = false; try { const s = JSON.parse(localStorage.getItem(fileKey(Save.i)) || 'null'); here = !!s && s.at === Save.d.at; } catch (e) { /* blocked storage */ }
  if (Cloud.docs && !Cloud.busy && Cloud.dirty.size) await Cloud.push(); return here || (Cloud.state === 'on' && !Cloud.dirty.has(Save.i));
}
/** What becomes of the place the hero is standing in. */
function leaveNote() {
  const at = run && !inHub() ? esc(whereAmI()[0]) : '', w = Save.d.way; if (!at) return 'You will start again from the hero screen.'; if (away()) return `Leaving now ends this for good.${inPit() ? ' What you have won so far will be in your stash.' : ''}`; if (run.mode !== 'map') return `Your story picks up again in ${at}.`;
  return !w || w.done ? `${at} is already finished.` : w.left > 0 ? `Going back into ${at} uses one of the ${w.left} ${w.left === 1 ? 'entry' : 'entries'} it has left.` : `${at} has no entries left, so quitting now gives it up.`;
}
/** The hero goes: what they carry is banked, and a map with nothing left to do closes. Returns the shards that brought home. */
function shutWay() { const w = onWay(); if (w) gatherChase(); return !w ? 0 : w.done || w.left <= 0 ? closeWay() : bankCarried(w); }
SCREENS.quit = () => `<div class="quitbox" style="--c:${CLASSES[Save.d.cls].col}">${face(lookOf(Save.d.cls))}<h2>Rest here?</h2><p>Your progress is saved in file ${Save.i + 1}.</p><p class="dim">${leaveNote()}</p><button class="go" data-act="back" data-main>Keep playing</button><button class="alt" data-act="totitle">Save and quit to title</button>${window.isDesktop ? '<button class="alt" data-act="quit">Save and close the game</button>' : ''}</div>`;
Object.assign(ACT, {
  async save() {
    const ok = await saveNow(); Snd.play(ok ? 'buy' : 'deny');
    uiEl.querySelectorAll('[data-act="save"]').forEach(b => { const s = b.querySelector('span'); s.textContent = ok ? 'Saved' : 'Could not save'; b.classList.toggle('did', ok); clearTimeout(b.wait); b.wait = setTimeout(() => { s.textContent = 'Save game'; b.classList.remove('did'); }, 2200); });
  },
  leave() { Deep.from = UI.open; saveNow(); Snd.play('ui'); UI.show('quit'); },
  totitle() { shutWay(); saveNow(); run = null; Snd.play('seal'); UI.show('title'); }
});
{ const quit = ACT.quit; ACT.quit = () => { shutWay(); quit(); }; }
