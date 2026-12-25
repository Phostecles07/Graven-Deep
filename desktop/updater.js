'use strict';
/**
 * Keeps the game file current from the GitHub repository. A public repository needs no key.
 * If it is private, a read-only key opens it.
 * The app carries one copy of the game; newer builds are downloaded next to the save folder.
 * Nothing here touches saved progress. Has no Electron imports, so it can be tested with plain Node.
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const API = 'https://api.github.com', OPEN = 'https://raw.githubusercontent.com';
/** Aaron-facing wording for every state the game's Updates screen can show. */
const SAY = {
  off: 'The game cannot see its repository, so updates are off. If it is private, a key turns them on.', idle: 'Automatic updates are on.', checking: 'Checking for a new version…', loading: 'Downloading the new version…',
  current: 'You have the newest version.', ready: 'A new version is ready.', offline: 'GitHub could not be reached. The game will try again next time it starts.',
  denied: 'GitHub no longer accepts the key. It may have expired, so make a new one and paste it.', hidden: 'The key works, but it cannot see the Graven-Deep repository. Make a new one with that repository selected.',
  shell: 'The newest version needs a new copy of the Windows app. Download it from the Releases page.', broken: 'The new version did not download correctly. The game will try again next time it starts.',
  bad: 'The newest version did not start, so the one before it is in use.',
  notkey: 'The clipboard does not hold a GitHub key. Copy the key, which starts with github_pat_, then try again.', nosafe: 'Windows could not store the key safely, so it was not saved.'
};

class Updater {
  /** opts: dir (writable folder), bundled (folder of the shipped game), shell (this app's major version), repo, branch, fetch, crypt {ok, seal, open} */
  constructor(opts) {
    Object.assign(this, opts); this.file = path.join(this.dir, 'state.json'); this.status = 'idle'; this.onChange = () => {}; this.job = null; this.log = this.log || (() => {});
    this.base = JSON.parse(fs.readFileSync(path.join(this.bundled, 'version.json'), 'utf8'));
    let s = null; try { s = JSON.parse(fs.readFileSync(this.file, 'utf8')); } catch (e) { /* first start, or an unreadable file */ }
    this.state = { key: null, have: [], bad: [] }; if (s && typeof s === 'object') { if (typeof s.key === 'string') this.state.key = s.key; for (const k of ['have', 'bad']) if (Array.isArray(s[k])) this.state[k] = s[k]; }
  }
  save() { fs.mkdirSync(this.dir, { recursive: true }); fs.writeFileSync(this.file + '.new', JSON.stringify(this.state)); fs.renameSync(this.file + '.new', this.file); }
  set(status) { this.status = status; this.onChange(); }
  key() { if (!this.state.key) return null; try { return this.crypt.open(this.state.key); } catch (e) { return null; } }
  gamePath(v) { return path.join(this.dir, `game-${v.build}.html`); }

  /** The newest build that is intact and has not failed to start: { build, file }. */
  pick() {
    for (const v of [...this.state.have].sort((a, b) => b.build - a.build)) {
      if (v.build <= this.base.build || this.state.bad.includes(v.sha256)) continue;
      try { if (sha(fs.readFileSync(this.gamePath(v))) === v.sha256) return { ...v, file: this.gamePath(v) }; } catch (e) { /* missing file: try the next one */ }
    }
    return { ...this.base, file: path.join(this.bundled, 'graven-deep.html') };
  }
  /** Remember that a downloaded build did not start, so it is never picked again. */
  reject(v) { if (!this.state.bad.includes(v.sha256)) this.state.bad = [...this.state.bad, v.sha256].slice(-20); this.save(); this.set('bad'); }

  /** Fetch one file of the published game: openly when key is null, otherwise through the API, which also reads a private repository. */
  async get(name, key, ms) {
    const url = key ? `${API}/repos/${this.repo}/contents/game/${name}?ref=${encodeURIComponent(this.branch)}` : `${OPEN}/${this.repo}/${this.branch}/game/${name}`;
    const headers = key ? { Accept: 'application/vnd.github.raw+json', Authorization: 'Bearer ' + key, 'X-GitHub-Api-Version': '2022-11-28' } : {}, how = `${name} ${key ? 'with' : 'without'} a key: `;
    let r; try {
      r = await this.fetch(url, { signal: AbortSignal.timeout(ms), cache: 'no-store', headers });
      if (r.ok) return Buffer.from(await r.arrayBuffer());
    } catch (e) { this.log(`${how}${e.name} ${e.message}`); throw new Error('offline'); }
    this.log(`${how}GitHub answered ${r.status}`);
    if (!key) throw new Error(r.status === 404 ? 'off' : 'offline');
    throw new Error(r.status === 401 ? 'denied' : r.status === 404 || (r.status === 403 && r.headers.get('x-ratelimit-remaining') !== '0') ? 'hidden' : 'offline');
  }
  /** Look for a newer build and download it. Never throws; returns the resulting status. */
  check(newKey = null) { return this.job || (this.job = this.run(newKey).catch(e => { this.set(SAY[e.message] ? e.message : 'broken'); return this.status; }).finally(() => { this.job = null; })); }
  async run(newKey) {
    this.set('checking'); let m, text, key = newKey; // a key being tried out must prove itself, so it is not helped by open access
    if (key) text = await this.get('version.json', key, 45000);
    else try { text = await this.get('version.json', null, 45000); } catch (e) { key = e.message === 'off' ? this.key() : null; if (!key) throw e; text = await this.get('version.json', key, 45000); }
    try { m = JSON.parse(text.toString('utf8')); } catch (e) { throw new Error('broken'); }
    if (!Number.isInteger(m.build) || !/^[0-9a-f]{64}$/.test(m.sha256)) throw new Error('broken');
    if (m.build <= this.pick().build) this.set('current');
    else if (m.shell > this.shell) this.set('shell');
    else if (this.state.bad.includes(m.sha256)) this.set('bad');
    else {
      this.set('loading'); const body = await this.get('graven-deep.html', key, 120000); if (sha(body) !== m.sha256) throw new Error('broken');
      fs.mkdirSync(this.dir, { recursive: true }); const v = { build: m.build, sha256: m.sha256 }; fs.writeFileSync(this.gamePath(v), body);
      const have = [v, ...this.state.have.filter(q => q.build !== v.build)].sort((a, b) => b.build - a.build); // keep one older build to fall back on
      for (const old of have.slice(2)) fs.rmSync(this.gamePath(old), { force: true }); this.state.have = have.slice(0, 2); this.save(); this.set('ready');
    }
    return this.status;
  }
  /** Store a key only after GitHub has accepted it for this repository. */
  async useKey(raw) {
    const key = String(raw || '').trim(); if (!/^(github_pat_|ghs_)[A-Za-z0-9_.-]{20,}$/.test(key)) { this.set('notkey'); return this.status; }
    if (!this.crypt.ok()) { this.set('nosafe'); return this.status; }
    if (this.job) await this.job; const s = await this.check(key); if (['denied', 'hidden', 'offline'].includes(s)) return s;
    this.state.key = this.crypt.seal(key); this.save(); this.onChange(); return s;
  }
  dropKey() { this.state.key = null; this.save(); return this.check(); }
  view(playing) { return { status: this.status, say: SAY[this.status], on: !!this.key() || this.status !== 'off', key: !!this.key(), build: playing, ready: this.pick().build > playing }; }
}
module.exports = { Updater, sha };
