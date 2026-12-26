// Runs on Windows in GitHub Actions: starts the packaged app and updates it from the real repository.
// Usage: node test/windows.js update <old unpacked exe>   or   node test/windows.js play <portable exe>   or   node test/windows.js endgame <unpacked endgame exe>, with GH_KEY and GH_BRANCH set.
const path = require('path'), fs = require('fs'), os = require('os'), { spawn, execSync } = require('child_process');
const { _electron, chromium } = require(path.join(__dirname, '..', 'build', 'node_modules', 'playwright-core'));
const [what, exe] = [process.argv[2], path.resolve(process.argv[3])], out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'gd-')), want = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'game', 'version.json'))).build;
const args = dir => ['--user-data-dir=' + dir, '--updates-branch=' + process.env.GH_BRANCH], ok = (c, m) => { if (!c) throw new Error('FAILED: ' + m); console.log('ok: ' + m); };
const booted = p => p.waitForFunction(() => typeof Updates !== 'undefined' && Updates.v && UI.open === 'title', null, { timeout: 90000 });

const launch = async () => { const a = await _electron.launch({ executablePath: exe, args: args(data), timeout: 90000 }); a.process().stderr.on('data', d => { for (const l of String(d).split('\n')) if (l.includes('[updates]')) console.log(l.trim()); }); return a; };

const settled = p => p.waitForFunction(() => !Updates.busy && !['idle', 'off', 'checking', 'loading'].includes(Updates.v.status), null, { timeout: 90000 }).catch(() => {});
/** Wait for the check. GitHub now and then answers 503 for a moment, which the app rightly calls offline, so ask again a few times as a player would. */
const done = async p => {
  await settled(p); for (let n = 0; n < 4 && await p.evaluate(() => Updates.v.status) === 'offline'; n++) { console.log('GitHub was out of reach, checking again'); await p.waitForTimeout(5000 * (n + 1)); await p.evaluate(() => Updates.ask('check')); await settled(p); }
};
/** A stranger's first evening: an outdated exe, no key, and it still ends up on the newest game. */
async function update() {
  let t0 = Date.now(), a = await launch(), p = await a.firstWindow(); await booted(p); console.log('playable after', Math.round((Date.now() - t0) / 1000), 's'); await done(p);
  if (await p.isVisible('h1:text-is("Outdated")')) { console.log('the check outlasted the start, so the title offers the update'); await p.click('button:has-text("New version ready")'); await p.screenshot({ path: path.join(out, 'updates-ready.png') }); await p.click('button:has-text("Use the new version")'); await p.waitForSelector('h1:text-is("Graven Deep")', { timeout: 90000 }); await booted(p); }
  ok(await p.evaluate(() => Updates.v.build) === want, 'without a key, an outdated copy updated itself to build ' + want);
  await p.evaluate(() => { if (!Save.live) Save.start(0); Save.d.shards = 777; Save.write(); }); await p.click('button:has-text("Updates")'); await p.screenshot({ path: path.join(out, 'updates.png') }); await a.close();
  a = await launch(); p = await a.firstWindow(); await booted(p); await done(p); const s = await p.evaluate(() => [Save.d.shards, Updates.v.build, Updates.v.status]);
  ok(s[0] === 777, 'progress was kept'); ok(s[1] === want && s[2] === 'current', 'build ' + s[1] + ' is current');
  await a.evaluate(({ clipboard }, k) => clipboard.writeText(k), process.env.GH_KEY); const v = await p.evaluate(() => desktop.updates('paste')); ok(v.key && v.status === 'current', 'a key still works, for when the repository is private');
  ok(!fs.readFileSync(path.join(data, 'updates', 'state.json'), 'utf8').includes(process.env.GH_KEY), 'the key on disk is encrypted'); await a.close();
}

async function play() {
  const errors = [], proc = spawn(exe, [...args(fs.mkdtempSync(path.join(os.tmpdir(), 'gd-'))), '--remote-debugging-port=9333'], { stdio: 'ignore' });
  let b = null, p; for (let i = 0; i < 60 && !b; i++) { await new Promise(r => setTimeout(r, 2000)); b = await chromium.connectOverCDP('http://127.0.0.1:9333').catch(() => null); }
  ok(b, 'the downloadable exe starts'); p = b.contexts()[0].pages()[0]; p.on('pageerror', e => errors.push(e.message)); await booted(p);
  ok(await p.evaluate(() => Updates.v.build) === want, 'it carries the current game, build ' + want);
  await p.evaluate(() => { ACT.hub(); }); await p.evaluate(() => { ACT.story(); }); await p.waitForTimeout(6000); await p.screenshot({ path: path.join(out, 'playing.png') });
  ok(!errors.length, 'no script errors while playing ' + errors.join('; ')); await p.evaluate(() => window.close()).catch(() => {}); proc.kill();
  try { execSync('taskkill /f /im "Graven Deep.exe"', { stdio: 'ignore' }); } catch (e) { /* already closed */ }
}

/** The separate endgame copy: filled files on the first start, progress of its own, no updates, and nothing refilled later. */
async function endgame() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gd-')), errors = [];
  const open = async () => { const a = await _electron.launch({ executablePath: exe, args: ['--user-data-dir=' + dir], timeout: 90000 }), p = await a.firstWindow(); p.on('pageerror', e => errors.push(e.message)); await p.waitForFunction(() => typeof UI !== 'undefined' && UI.open === 'title', null, { timeout: 90000 }); return [a, p]; };
  let [a, p] = await open(); const lv = await p.evaluate(() => Save.files.map((f, i) => { const d = Save.file(i); return Save.used(d) ? d.ch[d.cls].lvl : 0; })); ok(lv.join() === '40,70,0,0,0', 'two endgame files are ready: ' + lv);
  ok(await a.evaluate(({ app }) => app.getName()) === 'Graven Deep Endgame', 'it has its own name, so its progress is kept apart'); ok(!await p.evaluate(() => !!Updates.v), 'it does not offer updates');
  await p.evaluate(() => { Save.erase(1); ACT.hub(); ACT.sanctuary(); Save.d.shards = 777; openMap(Save.d.maps[Save.d.maps.length - 1]); enterMap(); }); await p.waitForTimeout(4000); ok(await p.evaluate(() => run && run.mode === 'map'), 'a map opens'); await p.evaluate(() => Save.write()); await a.close();
  [a, p] = await open(); const s = await p.evaluate(() => [Save.d.shards, Save.used(Save.file(1))]); ok(s[0] >= 777 && !s[1], 'progress was kept and the erased file stayed empty'); ok(!errors.length, 'no script errors ' + errors.join('; ')); await a.close();
}

({ update, play, endgame })[what]().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
