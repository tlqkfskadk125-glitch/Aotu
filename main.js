const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
	const win = new BrowserWindow({
		width: 1200,
		height: 800,
		webPreferences: {
			preload: path.join(__dirname, 'public', 'preload.js'),
			nodeIntegration: false,
			contextIsolation: true,
		},
	});

	 // 개발 환경에서는 React 개발 서버를 로드, 배포시에는 build/index.html
	 if (process.env.NODE_ENV === 'development') {
		 win.loadURL('http://localhost:3000');
	 } else {
		 win.loadFile(path.join(__dirname, 'build', 'index.html'));
	 }

	 // 주소 입력 후 사이트 열기용 IPC
	 ipcMain.on('open-login-site', (event, url) => {
		 if (!/^https?:\/\//.test(url)) url = 'http://' + url;
		 const loginWin = new BrowserWindow({
			 width: 1200,
			 height: 800,
			 webPreferences: {
				 nodeIntegration: false,
				 contextIsolation: true,
			 },
		 });
		 loginWin.loadURL(url);
	 });
}

app.whenReady().then(() => {
	createWindow();

	app.on('activate', function () {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});

app.on('window-all-closed', function () {
	if (process.platform !== 'darwin') app.quit();
});
