const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// 이하 모든 코드(ipcMain.handle, 함수, createWindow 등)...
ipcMain.handle('refresh-money', async () => {
	return await getUserInfoFromSite('money');
});
ipcMain.handle('refresh-point', async () => {
	return await getUserInfoFromSite('point');
});

async function getUserInfoFromSite(type) {
	return new Promise((resolve) => {
		// 마지막 로그인 도메인 기억 (간단히 domain 변수 활용, 실제로는 별도 관리 필요)
		if (!global.lastLoginDomain) return resolve('');
		const win = new BrowserWindow({
			show: false,
			webPreferences: {
				preload: path.resolve(__dirname, 'public', 'preload.js'),
				nodeIntegration: false,
				contextIsolation: true,
			},
		});
		win.loadURL(global.lastLoginDomain);
		win.webContents.on('did-finish-load', async () => {
			try {
				const result = await win.webContents.executeJavaScript(`
					(function() {
						const money = Array.from(document.querySelectorAll('.MuiBox-root.css-0')).find(el => el.textContent.includes('머니'))?.textContent.replace(/[^\d.,]/g, '') || '';
						const point = Array.from(document.querySelectorAll('.MuiBox-root.css-0')).find(el => el.textContent.includes('포인트'))?.textContent.replace(/[^\d.,]/g, '') || '';
						return { money, point };
					})();
				`);
				win.close();
				resolve(type === 'money' ? result.money : result.point);
			} catch {
				win.close();
				resolve('');
			}
		});
	});
}


let loginWin = null;

function createWindow() {
 const win = new BrowserWindow({
 		width: 1200,
 		height: 800,
 		webPreferences: {
 			preload: path.resolve(__dirname, 'public', 'preload.js'),
 			nodeIntegration: false,
 			contextIsolation: true,
 		},
 	});

	 // 개발 환경에서는 React 개발 서버를 로드, 배포시에는 build/index.html
		win.loadURL('http://localhost:3000');

	 // 주소 입력 후 사이트 열기용 IPC
	 // 로그인 성공 감지용 URL 패턴(예시: /main, /dashboard, /home)
	 const LOGIN_SUCCESS_PATHS = ['/main', '/dashboard', '/home'];

	 ipcMain.removeAllListeners('open-login-site');
	 ipcMain.on('open-login-site', (event, url) => {
	global.lastLoginDomain = url;
		 console.log('[ELECTRON] open-login-site:', url);
		 if (!/^https?:\/\//.test(url)) url = 'http://' + url;
		 if (loginWin) {
			 console.log('[ELECTRON] closing previous loginWin');
			 loginWin.close();
			 loginWin = null;
		 }
		 loginWin = new BrowserWindow({
			 width: 1200,
			 height: 800,
			 show: true,
			 webPreferences: {
				 preload: path.resolve(__dirname, 'public', 'preload.js'),
				 nodeIntegration: false,
				 contextIsolation: true,
			 },
		 });
		 console.log('[ELECTRON] loginWin created, loading:', url);
		 loginWin.loadURL(url);

		 // 로그인 성공 감지: .nickname DOM 요소 등장 감지
		 const CHECK_INTERVAL = 1000; // 1초마다 체크
		 function checkLoginSuccessByDOM() {
			 if (!loginWin) return;
					 loginWin.webContents.executeJavaScript(`
						 (function() {
							 const nickname = document.querySelector('.nickname')?.innerText || '';
							 const money = Array.from(document.querySelectorAll('.MuiBox-root.css-0')).find(el => el.textContent.includes('머니'))?.textContent.replace(/[^\d.,]/g, '') || '';
							 const point = Array.from(document.querySelectorAll('.MuiBox-root.css-0')).find(el => el.textContent.includes('포인트'))?.textContent.replace(/[^\d.,]/g, '') || '';
							 return { nickname, money, point };
						 })();
					 `).then(userInfo => {
						 if (userInfo && userInfo.nickname) {
							 BrowserWindow.getAllWindows().forEach(win => {
								 if (win !== loginWin) {
									 win.webContents.send('login-success-detected', userInfo);
								 }
							 });
							 console.log('[ELECTRON] login success detected by DOM, closing loginWin', userInfo);
							 loginWin.close();
							 loginWin = null;
						 } else {
							 setTimeout(checkLoginSuccessByDOM, CHECK_INTERVAL);
						 }
					 }).catch(() => setTimeout(checkLoginSuccessByDOM, CHECK_INTERVAL));
		 }
		 checkLoginSuccessByDOM();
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
