// Write game/version.json. The build number goes up by one whenever the game file differs from the last build.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = path.join(__dirname, '..', 'game'), file = path.join(dir, 'version.json');
const sha256 = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, 'graven-deep.html'))).digest('hex');
let old = { build: 0, shell: 2 }; try { old = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* first build */ }
// "shell" is the oldest Windows app (major version in desktop/package.json) that can run this game file.
if (old.sha256 !== sha256) fs.writeFileSync(file, JSON.stringify({ build: old.build + 1, sha256, shell: old.shell }) + '\n');
console.log(fs.readFileSync(file, 'utf8').trim());
