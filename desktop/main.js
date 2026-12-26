'use strict';
const { app, BrowserWindow, Menu, ipcMain, net, safeStorage, clipboard, shell } = require('electron');
const path = require('path'), fs = require('fs');
const { Updater } = require('./updater.js');
const PKG = require('./package.json');
/** The separate endgame copy has no updates: the public version would replace what makes it different. */
const UPDATES = PKG.updates || null;
/** Opens GitHub's own form with a read-only key filled in; the player still picks the repository there. */
const KEY_PAGE = 'https://github.com/settings/personal-access-tokens/new?name=Graven+Deep+updates&description=Lets+the+game+download+its+own+updates&expires_in=none&contents=read';
const START_LIMIT = 45000;
/** How long a start may wait for GitHub. After that the game opens and the check goes on behind it. */
const PATIENCE = 8000;
let win = null, up = null, playing = null, watch = null, starting = false;

/** Load the newest build. If a downloaded one never reports that it started, fall back to the one before. */
function play() {
  playing = up.pick(); clearTimeout(watch); starting = true; if (up.status === 'ready') up.set('current');
  watch = setTimeout(failed, START_LIMIT); win.loadFile(playing.file).catch(() => { /* handled by did-fail-load */ });
}
function failed() {
  if (!starting) return; clearTimeout(watch); starting = false;
  if (playing.file.startsWith(up.dir)) { up.reject(playing); play(); }
}
const view = () => UPDATES && up.view(playing ? playing.build : up.base.build);

/** Open a page in the player's browser without making the game wait for it. */
const browse = url => { shell.openExternal(url).catch(() => {}); };

const ACTS = {
  view: () => {},
  getkey: () => browse(KEY_PAGE),
  releases: () => browse(`https://github.com/${UPDATES.repo}/releases`),
  paste: async () => { const before = up.state.key; await up.useKey(await clipboard.readText()); if (up.state.key !== before) await clipboard.writeText(''); },
  check: () => up.check(),
  forget: () => up.dropKey(),
  restart: () => play()
};

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    const packed = path.join(__dirname, 'game');
    up = new Updater({
      dir: path.join(app.getPath('userData'), 'updates'), bundled: fs.existsSync(packed) ? packed : path.join(__dirname, '..', 'game'), shell: parseInt(PKG.version, 10),
      repo: UPDATES && UPDATES.repo, branch: app.commandLine.getSwitchValue('updates-branch') || (UPDATES && UPDATES.branch), fetch: (u, o) => net.fetch(u, o), log: t => console.error('[updates]', t),
      crypt: { ok: () => safeStorage.isEncryptionAvailable(), seal: t => safeStorage.encryptString(t).toString('base64'), open: t => safeStorage.decryptString(Buffer.from(t, 'base64')) }
    });
    win = new BrowserWindow({
      width: 1280, height: 720, minWidth: 900, minHeight: 560, fullscreen: true, show: false,
      backgroundColor: '#08070d', title: PKG.productName, icon: path.join(__dirname, 'icon.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: true }
    });
    win.once('ready-to-show', () => win.show());
    // F11 or Alt+Enter toggles full screen
    win.webContents.on('before-input-event', (e, k) => {
      if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    });
    // The page itself stays offline: refuse every navigation and popup. Only the updater above talks to GitHub.
    win.webContents.on('will-navigate', e => e.preventDefault());
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('did-fail-load', (e, code, text, url, main) => { if (main && code !== -3) failed(); });
    win.webContents.on('render-process-gone', failed);
    // The game reports in while its page loads, so a page that finished loading in silence is broken.
    win.webContents.on('did-finish-load', () => { if (starting && win.webContents.getURL().endsWith(path.basename(playing.file))) { clearTimeout(watch); watch = setTimeout(failed, 4000); } });
    ipcMain.on('started', () => { clearTimeout(watch); starting = false; });
    ipcMain.handle('updates', async (e, act) => { if (UPDATES && Object.hasOwn(ACTS, act)) await ACTS[act](); return view(); });
    up.onChange = () => { if (win && !win.isDestroyed()) win.webContents.send('updates', view()); };
    win.loadFile('splash.html').catch(() => {}); if (UPDATES) await Promise.race([up.check(), new Promise(r => setTimeout(r, PATIENCE))]);
    if (!win.isDestroyed()) play();
  });
  app.on('window-all-closed', () => app.quit());
}
