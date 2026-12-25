/* =====================================================================
   1b. CLOUD SAVE: when the game runs from its claude.ai link, every save
   file is also kept with the player's account. Everywhere else this stays idle.
   ===================================================================== */
const Cloud = {
  docs: null, state: window.claude && window.claude.use ? 'wait' : 'off', dirty: new Set(), seen: [], waiting: null, busy: false, next: 0,
  async boot() {
    if (this.state === 'off') return; setTimeout(() => { if (this.state === 'wait') this.settle('late'); }, 9000);
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id(); if (!db || !id) return this.settle('local');
      const docs = Array.from({ length: FILES }, (_, i) => db.doc(`data/users/${id}/save${i ? i + 1 : ''}`)); let snaps = null;
      for (let i = 0; i < 6; i++) { try { snaps = await Promise.all(docs.map(d => d.get())); if (!snaps.some(s => s.metadata.fromCache)) break; } catch (e) { if (e.code !== 'unavailable') throw e; } snaps = null; await new Promise(r => setTimeout(r, 1500 + i * 1500)); }
      if (!snaps) return this.settle('local');
      this.docs = docs; snaps.forEach((s, i) => { this.seen[i] = performance.now(); const far = this.read(s); if (far) this.found(i, far); else if (Save.file(i)) this.dirty.add(i); });
      if (!Save.live && !run) Save.resume(); this.settle('on');
    } catch (e) { this.settle('local'); }
  },
  read(snap) { try { const b = snap.exists ? snap.data() : null, s = b && typeof b.json === 'string' ? JSON.parse(b.json) : null; return s && typeof s === 'object' ? s : null; } catch (e) { return null; } },
  /** Another copy of a file turned up: keep whichever wins. The file in play is only swapped between fights. */
  found(i, s) {
    if (!Save.beats(s, Save.file(i))) { this.dirty.add(i); return false; } if (run && Save.live && i === Save.i) this.waiting = { i, s }; else { Save.adopt(i, s); this.dirty.delete(i); } return true;
  },
  /** The file in play was started over or erased somewhere else, so nothing more should be written to it. */
  outdated() { const w = this.waiting; return !!w && w.i === Save.i && (w.s.era || 0) > (Save.d.era || 0); },
  /** Bring in a copy that was held back while its file was in play. */
  settleWaiting() { const w = this.waiting; if (!w) return false; this.waiting = null; return this.found(w.i, w.s); },
  settle(state) { this.state = state; if (!run && UI.open) UI.refresh(); },
  /** Called every frame: at most one write in flight and one every eight seconds. */
  tick(now) {
    if (this.waiting && (!run || (inHub() && !UI.open))) {
      const hub = !!run; run = null; const swapped = this.settleWaiting();
      if (!Save.live) UI.show('title'); else if (hub) { enterHub(); if (swapped) toast('Picked up from your other device', '#ffd89a', 3); } else if (UI.open) UI.refresh();
    }
    if (this.dirty.size && now > this.next) this.push(now);
  },
  async push(now = performance.now()) {
    if (!this.docs || this.busy) return; const i = [...this.dirty].find(n => !this.waiting || this.waiting.i !== n); if (i === undefined) return; this.busy = true; this.dirty.delete(i); this.next = now + 8000;
    try {
      // After a pause another device may have moved on, so look before writing over it
      let ahead = false; if (performance.now() - (this.seen[i] || -1e9) > 45000) { const snap = await this.docs[i].get(); if (snap.metadata.fromCache) throw new Error('offline'); const far = this.read(snap), own = Save.file(i); if (far && far.at !== (own && own.at) && Save.beats(far, own)) ahead = this.found(i, far); }
      if (!ahead) { const d = Save.file(i); await this.docs[i].set({ json: JSON.stringify(d), at: d.at || 0 }); } this.seen[i] = performance.now(); this.state = 'on';
    } catch (e) { this.dirty.add(i); this.next = performance.now() + 30000; this.state = 'local'; } this.busy = false;
  },
  note() { return Save.full && this.state !== 'on' ? 'This device has no room to save. Your progress will be lost when you close the game.' : { on: 'Progress is saved to your Claude account.', wait: 'Loading your progress…', late: 'Still loading your saved progress…', local: 'Progress is saved on this device only.' }[this.state] || ''; }
};
/** The same game open in another window saved a file. */
addEventListener('storage', e => {
  for (let i = 0; i < FILES; i++) if (e.key === fileKey(i) && e.newValue) try { const s = JSON.parse(e.newValue); if (s && (s.era || 0) > ((Save.file(i) || {}).era || 0)) { Cloud.found(i, s); if (!run && UI.open) UI.show(Save.live || UI.open === 'files' ? UI.open : 'title'); } } catch (x) { /* not a save */ }
});
