/* =====================================================================
   9e. UPDATES: only in the Windows app, which fetches new versions itself.
   The app does the work; this only shows and asks. It needs a GitHub key only
   while the repository is private. App 2.0 always needs one and sends no v.key.
   ===================================================================== */
const Updates = {
  v: null, from: 'title', busy: false,
  boot() { if (!window.desktop) return; desktop.onUpdates(v => this.take(v)); this.ask('view'); desktop.started(); },
  take(v) { this.v = v; if (['title', 'updates', 'options'].includes(UI.open)) UI.refresh(); },
  async ask(act) { if (this.busy) return; this.busy = act !== 'view'; try { const v = await desktop.updates(act); this.busy = false; this.take(v); } catch (e) { this.busy = false; } },
  /** One line for the title screen and the options page. */
  link() { return this.v ? `<button class="quiet" data-act="updates">${this.v.ready ? 'New version ready' : this.v.on ? 'Updates' : 'Turn on updates'}</button>` : ''; }
};
SCREENS.updates = () => {
  const v = Updates.v, fine = v.on && !['denied', 'hidden', 'notkey', 'nosafe'].includes(v.status), off = Updates.busy ? 'disabled' : '', b = (act, text, kind = 'alt') => `<button class="${kind}" data-act="upd:${act}" ${off} ${kind === 'go' ? 'data-main' : ''}>${text}</button>`;
  const steps = `<ol><li>Choose "Get a key". GitHub opens in your browser with the form filled in.</li><li>Under "Repository access", choose "Only select repositories" and pick Graven-Deep.</li><li>Choose "Generate token", then copy the key.</li><li>Come back here and choose "Paste key".</li></ol><p class="dim">The key can only read that one repository. It is stored encrypted on this PC.</p>`;
  return `<div class="wrap upd"><h2>Updates</h2><p class="lead">${v.say} ${v.on ? `You are playing version ${v.build}.` : ''}</p>${fine ? '<p class="dim">The game looks for a new version each time it starts. Your progress is kept.</p>' : steps}
  <footer>${v.ready ? b('restart', 'Use the new version', 'go') : ''}${v.status === 'shell' ? b('releases', 'Open Releases', 'go') : ''}${fine ? b('check', 'Check now') + (v.key === false ? '' : b('forget', v.key ? 'Forget key' : 'Turn off', 'quiet')) : b('getkey', 'Get a key') + b('paste', 'Paste key', 'go')}<button class="quiet" data-act="unupdates">Back</button></footer></div>`;
};
ACT.updates = () => { Updates.from = UI.open; Snd.play('ui'); UI.show('updates'); };
ACT.unupdates = () => { Snd.play('ui'); UI.show(Updates.from); };
ACT.upd = act => { Snd.play('ui'); if (act === 'restart') Save.write(); Updates.ask(act); if (Updates.busy) UI.refresh(); };
