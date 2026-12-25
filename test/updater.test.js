// Run with: node --test test/*.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { Updater, sha } = require('../desktop/updater.js');
const KEY = 'github_pat_' + 'a'.repeat(40);

/** A pretend GitHub holding one build, and an updater pointed at it. */
function setup({ base = 1 } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gd-')), bundled = path.join(root, 'bundled'), dir = path.join(root, 'updates'); fs.mkdirSync(bundled);
  fs.writeFileSync(path.join(bundled, 'graven-deep.html'), 'shipped'); fs.writeFileSync(path.join(bundled, 'version.json'), JSON.stringify({ build: base, sha256: sha('shipped'), shell: 2 }));
  const hub = { open: false, status: 200, down: false, files: {}, asked: [], publish(build, body, extra) { this.files['graven-deep.html'] = body; this.files['version.json'] = JSON.stringify({ build, sha256: sha(body), shell: 2, ...extra }); } };
  hub.publish(base, 'shipped');
  const fetch = async (url, o) => { hub.asked.push([url, o.headers.Authorization]); if (hub.down) throw new Error('no network'); const open = url.startsWith('https://raw.'), status = !open ? hub.status : hub.open ? 200 : 404; return new Response(status === 200 ? hub.files[/game\/([^?]+)/.exec(url)[1]] : '{}', { status }); };
  const crypt = { ok: () => true, seal: t => Buffer.from(t).reverse().toString('base64'), open: t => Buffer.from(t, 'base64').reverse().toString() };
  const make = () => new Updater({ dir, bundled, shell: 2, repo: 'o/r', branch: 'main', fetch, crypt }); return { hub, make, dir };
}
const text = u => fs.readFileSync(u.pick().file, 'utf8');

test('a private repository without a key: updates are off and the shipped game plays', async () => { const { make } = setup(), u = make(); assert.equal(await u.check(), 'off'); assert.equal(u.view(1).on, false); assert.equal(text(u), 'shipped'); });
test('a public repository updates without a key', async () => { const { hub, make } = setup(), u = make(); hub.open = true; hub.publish(2, 'two'); assert.equal(await u.check(), 'ready'); assert.equal(text(u), 'two'); assert.ok(hub.asked.every(q => !q[1])); assert.deepEqual([u.view(2).on, u.view(2).key], [true, false]); });
test('an expired key does no harm while the repository is public', async () => { const { hub, make } = setup(), u = make(); await u.useKey(KEY); hub.open = true; hub.status = 401; hub.publish(2, 'two'); assert.equal(await make().check(), 'ready'); });
test('a stored key takes over if the repository becomes private again', async () => { const { hub, make } = setup(), u = make(); hub.open = true; await u.useKey(KEY); hub.open = false; hub.publish(2, 'two'); assert.equal(await make().check(), 'ready'); });
test('a key is checked, stored sealed, and used after a restart', async () => {
  const { hub, make, dir } = setup(), u = make(); assert.equal(await u.useKey(`  ${KEY}\n`), 'current');
  assert.ok(!fs.readFileSync(path.join(dir, 'state.json'), 'utf8').includes(KEY)); hub.publish(2, 'two');
  const v = make(); assert.equal(await v.check(), 'ready'); assert.equal(text(v), 'two'); assert.equal(hub.asked.at(-1)[1], 'Bearer ' + KEY); assert.equal(await v.check(), 'current');
});
test('refuses things that are not a key, and classic keys that can do more than read', async () => { const { hub, make } = setup(), u = make(); for (const k of ['', 'hello', 'ghp_' + 'a'.repeat(36)]) assert.equal(await u.useKey(k), 'notkey'); assert.equal(hub.asked.length, 0); });
test('a key GitHub refuses is not stored', async () => { const { hub, make } = setup(), u = make(); hub.status = 401; assert.equal(await u.useKey(KEY), 'denied'); assert.equal(u.key(), null); hub.status = 404; assert.equal(await u.useKey(KEY), 'hidden'); assert.equal(u.key(), null); });
test('no key is stored when it cannot be encrypted', async () => { const { make } = setup(), u = make(); u.crypt = { ...u.crypt, ok: () => false }; assert.equal(await u.useKey(KEY), 'nosafe'); assert.equal(u.key(), null); });
test('offline play uses the last downloaded build', async () => { const { hub, make } = setup(), u = make(); hub.publish(2, 'two'); await u.useKey(KEY); hub.down = true; const v = make(); assert.equal(await v.check(), 'offline'); assert.equal(text(v), 'two'); });
test('a damaged download is refused', async () => { const { hub, make } = setup(), u = make(); hub.publish(2, 'two'); hub.files['graven-deep.html'] = 'tw'; assert.equal(await u.useKey(KEY), 'broken'); assert.equal(text(u), 'shipped'); });
test('a file damaged on disk is skipped and fetched again', async () => { const { hub, make } = setup(), u = make(); hub.publish(2, 'two'); await u.useKey(KEY); fs.writeFileSync(u.pick().file, 'junk'); const v = make(); assert.equal(text(v), 'shipped'); assert.equal(await v.check(), 'ready'); assert.equal(text(v), 'two'); });
test('a build that does not start falls back to the one before and is not fetched again', async () => {
  const { hub, make } = setup(), u = make(); hub.publish(2, 'two'); await u.useKey(KEY); hub.publish(3, 'three'); await u.check(); assert.equal(text(u), 'three');
  u.reject(u.pick()); assert.equal(text(u), 'two'); assert.equal(await make().check(), 'bad'); hub.publish(4, 'four'); const v = make(); assert.equal(await v.check(), 'ready'); assert.equal(text(v), 'four');
});
test('a build that needs a newer Windows app is not downloaded', async () => { const { hub, make } = setup(), u = make(); hub.publish(2, 'two', { shell: 3 }); assert.equal(await u.useKey(KEY), 'shell'); assert.equal(text(u), 'shipped'); });
test('a newer Windows app beats an older download', async () => { const { hub, make, dir } = setup(), u = make(); hub.publish(2, 'two'); await u.useKey(KEY); const s = setup({ base: 5 }); fs.cpSync(dir, s.dir, { recursive: true }); assert.equal(s.make().pick().build, 5); });
test('the shipped version.json matches the shipped game', () => { const g = path.join(__dirname, '..', 'game'); assert.equal(sha(fs.readFileSync(path.join(g, 'graven-deep.html'))), JSON.parse(fs.readFileSync(path.join(g, 'version.json'))).sha256); });
