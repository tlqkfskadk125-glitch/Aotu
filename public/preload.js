const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
	openLoginSite: (url) => ipcRenderer.send('open-login-site', url)
});
