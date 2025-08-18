	const { contextBridge, ipcRenderer } = require('electron');

	contextBridge.exposeInMainWorld('electronAPI', {
		openLoginSite: (url) => ipcRenderer.send('open-login-site', url),
		onLoginSuccess: (callback) => {
			ipcRenderer.removeAllListeners('login-success-detected');
			ipcRenderer.on('login-success-detected', (event, userInfo) => callback(userInfo));
		},
		getUserInfo: () => new Promise(resolve => {
			ipcRenderer.once('login-success-detected', (event, userInfo) => resolve(userInfo));
		}),
		refreshMoney: () => ipcRenderer.invoke('refresh-money'),
		refreshPoint: () => ipcRenderer.invoke('refresh-point')
	});
