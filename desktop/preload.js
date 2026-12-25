const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('isDesktop', true);
/** What the game may ask of the app. The GitHub key itself is never handed to the page. */
contextBridge.exposeInMainWorld('desktop', {
  started: () => ipcRenderer.send('started'),
  updates: act => ipcRenderer.invoke('updates', act),
  onUpdates: fn => ipcRenderer.on('updates', (e, view) => fn(view))
});
