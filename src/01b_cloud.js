/* =====================================================================
   1b. CLOUD SAVE: when the game runs from its claude.ai link, progress is
   also kept with the player's account. Everywhere else this stays idle.
   ===================================================================== */
const Cloud = {
  doc: null, state: window.claude && window.claude.use ? 'wait' : 'off', dirty: false, busy: false, next: 0,
  /** Experience only ever grows, so more of it means the save that is further along. */
  score(d) { let s = 0; for (const k in d.sk || {}) s += +d.sk[k] || 0; return s; },
  async boot() {
    if (this.state === 'off') return; setTimeout(() => { if (this.state === 'wait') this.settle('late'); }, 9000);
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id(); if (!db || !id) return this.settle('local');
      const doc = db.doc('data/users/' + id + '/save'); let snap = null;
      for (let i = 0; i < 6; i++) { try { snap = await doc.get(); if (!snap.metadata.fromCache) break; } catch (e) { if (e.code !== 'unavailable') throw e; } snap = null; await new Promise(r => setTimeout(r, 1500 + i * 1500)); }
      if (!snap) return this.settle('local');
      const body = snap.exists ? snap.data() : null; this.doc = doc; if (body && typeof body.json === 'string') this.found(body.json); else this.dirty = Cloud.score(Save.d) > 0; this.settle('on');
    } catch (e) { this.settle('local'); }
  },
  found(json) {
    let s = null; try { s = JSON.parse(json); } catch (e) { return; } if (!s || typeof s !== 'object') return;
    const a = this.score(s), b = this.score(Save.d); if (a > b || (a === b && (s.at || 0) >= (Save.d.at || 0))) { if (run) this.waiting = json; else { Save.take(s); Save.keep(); } } else this.dirty = true;
  },
  settle(state) { this.state = state; if (!run && UI.open) UI.refresh(); },
  /** Called every frame: at most one write in flight and one every eight seconds. */
  tick(now) {
    if (this.waiting && run && inHub() && !UI.open) { run = null; const j = this.waiting; this.waiting = null; this.found(j); enterHub(); } if (this.waiting && !run) { const j = this.waiting; this.waiting = null; this.found(j); if (UI.open) UI.refresh(); }
    if (this.dirty && now > this.next) this.push(now);
  },
  async push(now = performance.now()) {
    if (!this.doc || this.busy || this.waiting) return; this.busy = true; this.dirty = false; this.next = now + 8000;
    try { await this.doc.set({ json: JSON.stringify(Save.d), at: Save.d.at || 0 }); if (this.state !== 'on') this.state = 'on'; } catch (e) { this.dirty = true; this.next = performance.now() + 30000; this.state = 'local'; } this.busy = false;
  },
  note() { return { on: 'Progress is saved to your Claude account.', wait: 'Loading your progress…', late: 'Still loading your saved progress…', local: 'Progress is saved on this device only.' }[this.state] || ''; }
};
