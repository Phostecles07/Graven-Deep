// Runs on Windows in GitHub Actions: starts the packaged app and updates it from the real private repository.
// Usage: node test/windows.js <old unpacked exe> <new portable exe>, with GH_KEY and GH_BRANCH set.
const path = require('path'), fs = require('fs'), os = require('os'), { spawn, execSync } = require('child_process');
const { _electron, chromium } = require(path.join(__dirname, '..', 'build', 'node_modules', 'playwright-core'));
const [old, portable] = process.argv.slice(2).map(p => path.resolve(p)), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'gd-')), want = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'game', 'version.json'))).build;
const args = dir => ['--user-data-dir=' + dir, '--updates-branch=' + process.env.GH_BRANCH], ok = (c, m) => { if (!c) throw new Error('FAILED: ' + m); console.log('ok: ' + m); };
const booted = p => p.waitForFunction(() => typeof Updates !== 'undefined' && Updates.v && UI.open === 'title', null, { timeout: 90000 });

(async () => {
  let a = await _electron.launch({ executablePath: old, args: args(data), timeout: 90000 }), p = await a.firstWindow(); await booted(p);
  ok(await p.isVisible('h1:text-is("Outdated")'), 'the outdated copy starts on Windows');
  await p.evaluate(() => { Save.d.shards = 777; Save.write(); }); await p.click('button:has-text("Turn on updates")'); await p.screenshot({ path: path.join(out, 'updates-off.png') });
  await a.evaluate(({ clipboard }, k) => clipboard.writeText(k), process.env.GH_KEY); await p.click('button:has-text("Paste key")');
  await p.waitForSelector('button:has-text("Use the new version")', { timeout: 90000 }); ok(true, 'the key was accepted and the new version downloaded from GitHub'); await p.screenshot({ path: path.join(out, 'updates-ready.png') });
  await a.close();
  a = await _electron.launch({ executablePath: old, args: args(data), timeout: 90000 }); p = await a.firstWindow(); await booted(p);
  ok(await p.isVisible('h1:text-is("Graven Deep")'), 'the next start plays the new version'); const s = await p.evaluate(() => [Save.d.shards, Updates.v.build, Updates.v.status]);
  ok(s[0] === 777, 'progress was kept'); ok(s[1] === want && s[2] === 'current', 'build ' + s[1] + ' is current'); await p.screenshot({ path: path.join(out, 'after-update.png') });
  const state = fs.readFileSync(path.join(data, 'updates', 'state.json'), 'utf8'); ok(!state.includes(process.env.GH_KEY), 'the key on disk is encrypted'); await a.close();

  const errors = [], proc = spawn(portable, [...args(fs.mkdtempSync(path.join(os.tmpdir(), 'gd-'))), '--remote-debugging-port=9333'], { stdio: 'ignore' });
  let b = null; for (let i = 0; i < 60 && !b; i++) { await new Promise(r => setTimeout(r, 2000)); b = await chromium.connectOverCDP('http://127.0.0.1:9333').catch(() => null); }
  ok(b, 'the downloadable exe starts'); p = b.contexts()[0].pages()[0]; p.on('pageerror', e => errors.push(e.message)); await booted(p);
  await p.evaluate(() => { ACT.hub(); }); await p.evaluate(() => { ACT.story(); }); await p.waitForTimeout(6000); await p.screenshot({ path: path.join(out, 'playing.png') });
  ok(!errors.length, 'no script errors while playing ' + errors.join('; ')); await p.evaluate(() => window.close()).catch(() => {}); proc.kill();
  try { execSync('taskkill /f /im "Graven Deep.exe"', { stdio: 'ignore' }); } catch (e) { /* already closed */ }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
