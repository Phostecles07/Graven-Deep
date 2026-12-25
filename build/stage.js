// Gather the Windows app and the current game file into build/stage, ready for packaging.
// "--old" ships a stand-in for an outdated game instead, so the update itself can be tested.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'stage'), game = path.join(out, 'game');
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(root, 'desktop'), out, { recursive: true }); fs.cpSync(path.join(root, 'game'), game, { recursive: true, filter: f => path.basename(f) !== 'music' }); // the app fetches the music itself, see src/01c_music.js
if (process.argv.includes('--old')) {
  const file = path.join(game, 'graven-deep.html'), html = fs.readFileSync(file, 'utf8').replace('<h1>Graven Deep</h1>', '<h1>Outdated</h1>'); fs.writeFileSync(file, html);
  fs.writeFileSync(path.join(game, 'version.json'), JSON.stringify({ build: 0, sha256: crypto.createHash('sha256').update(html).digest('hex'), shell: 2 }));
}
