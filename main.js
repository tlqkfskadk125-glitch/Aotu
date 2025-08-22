// ========================= 창별 진단 로그 함수 =========================
function attachDebug(win, tag) {
  if (!win) return;
  win.webContents.on("did-fail-load", (event, errorCode, errorDesc, validatedURL) => {
    console.log(`[${tag}] FAIL-LOAD:`, errorCode, errorDesc, validatedURL);
  });
  win.webContents.on("console-message", (e, level, msg, line, sourceId) => {
    console.log(`[${tag} CONSOLE]`, msg);
  });
  win.webContents.on("did-finish-load", () => {
    console.log(`[${tag}] FINISH LOAD:`, win.webContents.getURL());
  });
}
// ========================= 최상단 require =========================
const { app, BrowserWindow, ipcMain, session } = require("electron");
const path = require("path");
const WebSocket = require("ws");

// === CORS, Site Isolation 완전 해제 (최상단 강제) ===
app.commandLine.appendSwitch("disable-features", "OutOfBlinkCors");
app.commandLine.appendSwitch("disable-site-isolation-trials");

// ✅ 일부 Windows/NVIDIA 환경에서 흰 화면 이슈 방지
app.disableHardwareAcceleration();
// (선택) 인증 경고/혼합콘텐츠로 빈화면 뜨는 경우 완화
app.commandLine.appendSwitch("ignore-certificate-errors");
// (선택) 구형 UA 차단 회피
app.userAgentFallback = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114 Safari/537.36";
// === CORS, Site Isolation 완전 해제 ===
app.commandLine.appendSwitch("disable-features", "OutOfBlinkCors");
app.commandLine.appendSwitch("disable-site-isolation-trials");

// 공통 BrowserWindow 옵션
const commonWebPrefs = {
  preload: path.resolve(__dirname, "public", "preload.js"),
  nodeIntegration: false,
  contextIsolation: true,
  partition: "persist:wc-session",   // ✅ 세션 공유 강제
  webSecurity: false,                // ✅ CSP 차단 해제
  allowRunningInsecureContent: true, // ✅ 혼합 콘텐츠 허용
  sandbox: false,
};

function patchWebContents(wc) {
  if (!wc) return;
  // ✅ User-Agent 강제 (Chrome 최신 브라우저처럼 위장)
  wc.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
    "AppleWebKit/537.36 (KHTML, like Gecko) " +
    "Chrome/120.0.0.0 Safari/537.36"
  );
  // ✅ CSP 차단 해제 (외부 CDN/폰트/JS 로딩 가능하게)
  wc.session.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };
    delete headers["content-security-policy"];
    delete headers["content-security-policy-report-only"];
    callback({ cancel: false, responseHeaders: headers });
  });
}

function createLoginWindow() {
  loginWin = new BrowserWindow({
    width: 1000,
    height: 800,
    backgroundColor: "#111111",
    show: true,
    webPreferences: commonWebPrefs,
  });
  patchWebContents(loginWin.webContents);
  attachDebug(loginWin, "LOGIN");

  // 프라그마틱 팝업 처리 (조건 분기)
  loginWin.webContents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP] open-handler caught:", url);

    // 1. proxy/loading 무시 (흰창 방지 → 로비로 우회)
    if (url.includes("/proxy/loading")) {
      console.log("[POPUP BLOCKED] proxy/loading → wd-888.com/lobby");
      if (pragmaticLobbyWin && !pragmaticLobbyWin.isDestroyed()) {
        pragmaticLobbyWin.loadURL("https://wd-888.com/lobby");
      } else {
        pragmaticLobbyWin = new BrowserWindow({
          width: 1280,
          height: 860,
          show: true,
          webPreferences: {
            preload: path.resolve(__dirname, "public", "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
            partition: "persist:wc-session",
            webSecurity: false,
            allowRunningInsecureContent: true
          }
        });
        patchWebContents(pragmaticLobbyWin.webContents);
        pragmaticLobbyWin.loadURL("https://wd-888.com/lobby");
      }
      return { action: "deny" };
    }
    return { action: "allow" };
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: "#111111",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'public', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // 🚨 CSP/iframe 차단 해제
      allowRunningInsecureContent: true,
      partition: "persist:wc-session",
      sandbox: false,
      webgl: true,
      autoplayPolicy: "no-user-gesture-required",
      plugins: true
    },
  });
  mainWindow.webContents.session.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['User-Agent'] =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
    details.requestHeaders['Referer'] = "https://wd-888.com/";
    details.requestHeaders['Origin'] = "https://wd-888.com";
    callback({ cancel: false, requestHeaders: details.requestHeaders });
  });
  patchWebContents(mainWindow.webContents);
  attachDebug(mainWindow, "MAIN");
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    return { action: 'allow' };
  });
// === GPU/WebGL 권한 부여 ===
app.commandLine.appendSwitch('ignore-gpu-blacklist');
app.commandLine.appendSwitch('enable-webgl');
app.commandLine.appendSwitch('enable-features', 'WebRTC-H264WithOpenH264FFmpeg');

// === 응답 헤더 조작 (CSP, x-frame-options 제거) ===
session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
  delete details.responseHeaders['content-security-policy'];
  delete details.responseHeaders['x-frame-options'];
  callback({ responseHeaders: details.responseHeaders });
});

// === 쿠키 동기화 함수 ===
async function syncCookies() {
  const cookies = await session.defaultSession.cookies.get({ url: "https://wd-888.com" });
  for (const c of cookies) {
    await session.defaultSession.cookies.set({
      url: "https://wd-888.com",
      name: c.name,
      value: c.value,
      domain: c.domain,
      path: c.path,
      secure: c.secure,
      httpOnly: c.httpOnly
    });
  }
}
  mainWindow.webContents.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );
  mainWindow.webContents.session.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['User-Agent'] =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    details.requestHeaders['Referer'] = "https://wd-888.com/";
    callback({ cancel: false, requestHeaders: details.requestHeaders });
  });
  patchWebContents(mainWindow.webContents);
  attachDebug(mainWindow, "MAIN");
// ========================= 세션 쿠키 강제 주입 예시 =========================
// 로그인 후 세션값을 추출한 뒤 아래처럼 직접 주입 가능
// const { session } = require('electron');
// session.defaultSession.cookies.set({
//   url: 'https://wd-888.com',
//   name: 'EVOSESSIONID',
//   value: '<실제 세션값>',  // 로그인 시 추출한 값
//   path: '/',
//   httpOnly: true
// });

  // 팝업을 반드시 mainWindow에서 열도록 유지
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP->MAIN]", url);
    mainWindow.loadURL(url);
    return { action: "deny" };
  });

  // 방 진입(프레임 로드) 직후 쿠키 강제 주입
  mainWindow.webContents.on("did-frame-finish-load", (event, isMainFrame) => {
    console.log("[EVENT] did-frame-finish-load:", isMainFrame);
    forceInjectCookies(mainWindow.webContents);
  });

  // 개발 서버 우선, 실패 시 빌드 파일
  const devUrl = "http://localhost:3000";
  const fallbackFile = path.join(__dirname, "build", "index.html");
  mainWindow.loadURL(devUrl).catch(() => mainWindow.loadFile(fallbackFile));

  mainWindow.once("ready-to-show", () => mainWindow.show());
}

app.on("web-contents-created", (event, contents) => {
  patchWebContents(contents);
  contents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP OPEN]", url);
    return { action: "allow" }; // 팝업 허용
  });

  contents.on("did-attach-webview", (event, webviewWebContents) => {
    console.log("[WEBVIEW ATTACHED]");
  });
});

// ========================= 윈도우 간 쿠키 복사 함수 =========================
async function syncCookiesBetweenWindows(srcWin, destWin) {
  const cookies = await srcWin.webContents.session.cookies.get({});
  for (const c of cookies) {
    await destWin.webContents.session.cookies.set({
      url: "https://" + c.domain.replace(/^\./, ""),
      name: c.name,
      value: c.value,
      domain: c.domain,
      path: c.path,
      secure: c.secure,
      httpOnly: c.httpOnly,
    });
  }
  console.log("[COOKIE SYNC] 쿠키 복사 완료:", cookies.length);
}

// ========================= 로그인 성공 시 쿠키 복사 IPC =========================
ipcMain.on("login-success", async () => {
  if (loginWin && mainWindow) {
    await syncCookiesBetweenWindows(loginWin, mainWindow);
  }
});

// ========================= 쿠키 읽기 IPC 핸들러 =========================
ipcMain.handle("get-cookies", async () => {
  const cookies = await mainWindow.webContents.session.cookies.get({});
  console.log("[IPC] 쿠키 요청 처리:", cookies.length, "개");
  return cookies;
});
// ========================= 세션ID 추출 IPC 핸들러 =========================
ipcMain.handle("get-session-id", async () => {
  const cookies = await mainWindow.webContents.session.cookies.get({});
  const sid = cookies.find(c => c.name === "connect.sid");
  return sid ? sid.value : null;
});
// ========================= 쿠키 강제 주입 함수 =========================
function forceInjectCookies(targetContents) {
  mainWindow.webContents.session.cookies.get({})
    .then(cookies => {
      console.log("[COOKIE INJECT] 쿠키 개수:", cookies.length);

      const cookieScript = cookies.map(c =>
        `document.cookie = \"${c.name}=${c.value}; domain=${c.domain}; path=${c.path}\";`
      ).join("\n");

      targetContents.executeJavaScript(cookieScript)
        .then(() => console.log("[COOKIE INJECT] 완료"))
        .catch(err => console.error("[COOKIE INJECT] 오류:", err));
    });
}
// === CSP 무력화 + UserAgent 강제 ===
function patchWebContents(wc) {
  if (!wc) return;

  // ✅ User-Agent 강제 (Chrome 최신 브라우저처럼 위장)
  wc.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
    "AppleWebKit/537.36 (KHTML, like Gecko) " +
    "Chrome/120.0.0.0 Safari/537.36"
  );

  // ✅ CSP 차단 해제 (외부 CDN/폰트/JS 로딩 가능하게)
  wc.session.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };
    delete headers["content-security-policy"];
    delete headers["content-security-policy-report-only"];
    callback({ cancel: false, responseHeaders: headers });
  });

  // ✅ 콘솔 로그를 메인 콘솔에도 출력
  wc.on("console-message", (e, level, msg) => {
    console.log("[BROWSER CONSOLE]", msg);
  });

  // ✅ 로드 실패 감지
  wc.on("did-fail-load", (e, ec, em, url) => {
    console.error("[LOAD FAIL]", ec, em, url);
  });
}
// ========================= 공통 세션 BrowserWindow 생성 함수 =========================

function createLoginWindow() {
  loginWin = new BrowserWindow({
    width: 1000,
    height: 800,
    backgroundColor: "#111111",
    show: true,
    webPreferences: commonWebPrefs,
  });
  patchWebContents(loginWin.webContents);
  attachDebug(loginWin, "LOGIN");

  // 프라그마틱 팝업 처리 (조건 분기)
  loginWin.webContents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP] open-handler caught:", url);

    // 1. proxy/loading 무시 (흰창 방지 → 로비로 우회)
    if (url.includes("/proxy/loading")) {
      console.log("[POPUP BLOCKED] proxy/loading → wd-888.com/lobby");
      if (pragmaticLobbyWin && !pragmaticLobbyWin.isDestroyed()) {
        pragmaticLobbyWin.loadURL("https://wd-888.com/lobby");
      }
      return { action: "deny" };
    }

    // 2. 프라그마틱 멀티플레이 진짜 주소만 허용
    if (url.includes("pragmaticplay")) {
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: 1280,
          height: 800,
          webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
          },
        },
      };
    }

    // 3. 그 외는 차단
    return { action: "deny" };
  });
}


function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    backgroundColor: "#111111",
    show: false,
    webPreferences: commonWebPrefs,
  });
  patchWebContents(mainWindow.webContents);
  attachDebug(mainWindow, "MAIN");

  // 팝업을 반드시 mainWindow에서 열도록 유지
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP->MAIN]", url);
    mainWindow.loadURL(url);
    return { action: "deny" };
  });

  // 방 진입(프레임 로드) 직후 쿠키 강제 주입
  mainWindow.webContents.on("did-frame-finish-load", (event, isMainFrame) => {
    console.log("[EVENT] did-frame-finish-load:", isMainFrame);
    forceInjectCookies(mainWindow.webContents);
  });

  // 개발 서버 우선, 실패 시 빌드 파일
  const devUrl = "http://localhost:3000";
  const fallbackFile = path.join(__dirname, "build", "index.html");
  mainWindow.loadURL(devUrl).catch(() => mainWindow.loadFile(fallbackFile));

  mainWindow.once("ready-to-show", () => mainWindow.show());
}

console.log("==== 실행된 main.js 버전 확인 ====");
// ========================= 쿠키 전체 출력 디버그 =========================
ipcMain.on("print-cookies", async (event) => {
  const cookies = await session.defaultSession.cookies.get({});
  console.log("[DEBUG] 현재 쿠키 목록:", cookies);
});

// 팝업 허용 & 쿠키 공유
app.on("web-contents-created", (event, contents) => {
  patchWebContents(contents);
  contents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP OPEN]", url);
    return { action: "allow" }; // 팝업 허용
  });

  contents.on("did-attach-webview", (event, webviewWebContents) => {
    console.log("[WEBVIEW ATTACHED]");
  });
});

// 세션/쿠키 확인용 디버깅
ipcMain.on("check-cookies", async (event) => {
  const ses = mainWindow.webContents.session;
  const cookies = await ses.cookies.get({});
  console.log("[COOKIES]", cookies);
  event.reply("cookies-data", cookies);
});

// --- UI 전환/숨김 방지 플래그 ---
const ALLOW_UI_HANDOFF = false;

let loginWin = null;
let mainWindow = null;
let pragmaticWS = null;
let isPragmaticWSConnected = false;
let pragmaticLobbyWin = null;
let pragmaticRoomWin = null;

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
function tag(msg, ...args) { console.log(`[AUTO] ${msg}`, ...args); }

// ========================= clickWithRetry =========================
async function clickWithRetry(win, evalFnBody, {
  tries = 30, interval = 600, label = "clickWithRetry"
} = {}) {
  for (let i = 1; i <= tries; i++) {
    try {
      const ok = await win.webContents.executeJavaScript(`
        (function(){ 
          try { ${evalFnBody}; return true; } catch(e){ return false; } 
        })()
      `);
      if (ok) { tag(`${label} OK (#${i})`); return true; }
    } catch (e) {
      console.log(`[AUTO] ${label} error:`, e?.message || e);
    }
    await delay(interval);
  }
  tag(`${label} FAIL (x${tries})`);
  return false;
}

// ========================= WS_SNIFF_JS =========================
const WS_SNIFF_JS = `
(function(){
  try {
    if (!window.__WS_SNIFF_INIT__) {
      window.__WS_SNIFF_INIT__ = true;
      window.__WS_URLS = window.__WS_URLS || [];
      const _WS = window.WebSocket;
      if (_WS && !_WS.__patched) {
        const PatchedWS = function(url, protocols){
          try { if (url) window.__WS_URLS.push(String(url)); } catch(e){}
          return new _WS(url, protocols);
        };
        PatchedWS.prototype = _WS.prototype;
        PatchedWS.__patched = true;
        window.WebSocket = PatchedWS;
      }
    }

    // performance 자원에서 wss 수집
    (performance.getEntriesByType('resource')||[]).forEach(e => {
      try {
        if (e.name && /^wss?:\\/\\//i.test(e.name)) {
          if (!window.__WS_URLS.includes(e.name)) window.__WS_URLS.push(e.name);
        }
      } catch(_){}
    });

    // HTML 내에서 wss 정규식 추출
    try {
      const html = document.documentElement ? document.documentElement.outerHTML : '';
      const m = html.match(/wss?:\\/\\/[\\w.-]+(:\\d+)?[^"'\\s<)]+/gi);
      if (m) m.forEach(u => {
        if (!window.__WS_URLS.includes(u)) window.__WS_URLS.push(u);
      });
    } catch(_){}

    return (window.__WS_URLS||[])[0] || null;
  } catch(e){
    return null;
  }
})()
`;
// ========================= startWsHarvest =========================
function startWsHarvest(win, originTag = "UNKNOWN") {
  const iv = setInterval(async () => {
    if (!win || win.isDestroyed()) {
      clearInterval(iv);
      return;
    }
    try {
      const url = await win.webContents.executeJavaScript(WS_SNIFF_JS);
      if (typeof url === "string" && /^wss?:\/\//i.test(url)) {
        global.lastPragmaticWS = url;
  console.log('[WS URL 캡처 ' + originTag + '] =>', url);
        clearInterval(iv);
      }
    } catch (e) {
      console.log("[WS_HARVEST] error:", e?.message || e);
    }
  }, 700);
}

// ========================= 로비/방 자동화 =========================
async function runLobbyAutomation(win) {
  // 프라그마틱 클릭 전 쿠키 동기화
  await syncCookies();
  // 멀티플레이 버튼 robust 자동 클릭: MutationObserver + setInterval + 고유 선택자
  const MULTI_BTN_SCRIPT = `
    (function(){
      // 1. title 속성 우선
      let btn = document.querySelector("button[title='멀티플레이']");
      if (btn) { btn.click(); return true; }
      // 2. textContent 방식 (button, a, div, span)
      const nodes = Array.from(document.querySelectorAll('button,a,div,span'));
      btn = nodes.find(el => (el.textContent||el.innerText||"").trim().includes("멀티플레이"));
      if (btn) { btn.click(); return true; }
      // 3. 영어 Multi, Multi Play 등
      btn = nodes.find(el => (el.textContent||el.innerText||"").toLowerCase().includes("multi"));
      if (btn) { btn.click(); return true; }
      return false;
    })()
  `;

  // MutationObserver로 버튼 등장 즉시 클릭
  await win.webContents.executeJavaScript(`
    (function(){
      if (window.__MULTI_OBS__) return;
      window.__MULTI_OBS__ = true;
      function tryMultiClick() {
        // 1. title 속성 우선
        let btn = document.querySelector("button[title='멀티플레이']");
        if (btn) { btn.click(); console.log('[AUTO] 멀티플레이 버튼 클릭(title)'); return true; }
        // 2. textContent 방식
        const nodes = Array.from(document.querySelectorAll('button,a,div,span'));
        btn = nodes.find(el => (el.textContent||el.innerText||"").trim().includes("멀티플레이"));
        if (btn) { btn.click(); console.log('[AUTO] 멀티플레이 버튼 클릭(text)'); return true; }
        // 3. 영어 Multi, Multi Play 등
        btn = nodes.find(el => (el.textContent||el.innerText||"").toLowerCase().includes("multi"));
        if (btn) { btn.click(); console.log('[AUTO] 멀티플레이 버튼 클릭(eng)'); return true; }
        return false;
      }
      const obs = new MutationObserver(tryMultiClick);
      obs.observe(document.body, { childList:true, subtree:true });
      window.__MULTI_IV__ = setInterval(tryMultiClick, 700);
      tryMultiClick();
    })();
  `);

  // ...existing code...

  setTimeout(() => {
    console.log("[AUTO] 방 입장 시도 (3초 지연)");
    clickWithRetry(win, `
      const qs = [
        'button[aria-label*="Baccarat"]',
        '.table, .table-item, .game-list__item, .gamelist-item, .lobby__table',
        'a[href*="baccarat"]'
      ];
      let tableEl=null;
      for (const s of qs){
        tableEl = document.querySelector(s);
        if (tableEl) break;
      }
      if (!tableEl){
        tableEl = Array.from(document.querySelectorAll('button,a,div,span'))
          .find(x => /baccarat|바카라/i.test((x?.textContent||x?.innerText||'')));
      }
      if (tableEl){ tableEl.click(); true } else false;
    `, { label: "방 입장 (지연)" });
    startWsHarvest(win, "ROOM");
  }, 3000);
}

// ========================= runPragmaticChainOnLoginWin =========================


async function runPragmaticChainOnLoginWin() {
  const w = loginWin;
  if (!w) return;
  tag("자동 클릭 시작 (loginWin, observer+폴링)");

  async function injectNavObserver() {
    if (!w) return;
    await w.webContents.executeJavaScript(`(function() {
      if (window.__NAV_OBS__) return;
      window.__NAV_OBS__ = true;

      const selectors = [
        { label: "라이브 카지노", keywords: ["라이브 카지노","live casino","live"], types: ["a","button","div","span"] },
        { label: "프라그마틱", keywords: ["프라그마틱","pragmatic"], types: ["a","button","div","span"] },
        { label: "예/확인", keywords: ["예","확인","ok","yes","confirm"], types: ["button","div","span"] },
        { label: "멀티플레이", keywords: ["멀티플레이","multi","multi play"], types: ["span","div","a","button"] }
      ];
      const altTableSelectors = [
        '.game-list__item','.lobby__table','.table','.table-item','.gamelist-item','a[href*="baccarat"]'
      ];

      function tryClick(label, keywords, types) {
        // ✅ 프라그마틱 전용 처리
        if (label === "프라그마틱") {
          const el = Array.from(document.querySelectorAll("div"))
            .find(n => (n.innerText || n.textContent || "").trim() === "프라그마틱");
          if (el) {
            el.click();
            console.log("[AUTO] 프라그마틱 정확히 클릭 성공:", el.innerText.trim());
            setTimeout(() => {
              console.log("[AUTO] 프라그마틱 클릭 후 대기 완료, 팝업 처리 준비됨");
            }, 2000); // 2초 대기
            return true;
          }
        }

        // ✅ 기본 처리 (기존 로직)
        for (const type of types) {
          const nodes = Array.from(document.querySelectorAll(type));
          for (const k of keywords) {
            const el = nodes.find(n => {
              const txt = (n.innerText || n.textContent || "").trim().toLowerCase();
              return txt.includes(k.toLowerCase());
            });
            if (el) {
              el.click();
              console.log("[AUTO]", label, "클릭 성공:", (el.innerText || el.textContent).trim());
              return true;
            }
          }
        }
        console.log("[AUTO]", label, "클릭 실패");
        return false;
      }

      function tryTableEnter() {
        for (const sel of altTableSelectors) {
          const el = document.querySelector(sel);
          if (el) { el.click(); console.log('[AUTO] 대체 테이블 입장:', sel); return true; }
        }
        const el2 = Array.from(document.querySelectorAll('button,a,div'))
          .find(x => /baccarat|바카라/i.test(x?.textContent||''));
        if (el2) { el2.click(); console.log('[AUTO] 대체 테이블 입장(텍스트):', el2.innerText); return true; }
        return false;
      }

      window.__NAV_STAGE__ = 0;
      function navLoop() {
        if (window.__NAV_STAGE__ === 0) {
          if (tryClick('라이브 카지노', selectors[0].keywords, selectors[0].types)) window.__NAV_STAGE__ = 1;
        } else if (window.__NAV_STAGE__ === 1) {
          if (tryClick('프라그마틱', selectors[1].keywords, selectors[1].types)) window.__NAV_STAGE__ = 2;
        } else if (window.__NAV_STAGE__ === 2) {
          if (tryClick('예/확인', selectors[2].keywords, selectors[2].types)) window.__NAV_STAGE__ = 3;
        } else if (window.__NAV_STAGE__ === 3) {
          if (tryClick('멀티플레이', selectors[3].keywords, selectors[3].types)) window.__NAV_STAGE__ = 4;
          else if (tryTableEnter()) window.__NAV_STAGE__ = 5;
        } else if (window.__NAV_STAGE__ === 4) {
          if (tryTableEnter()) window.__NAV_STAGE__ = 5;
        }
      }

      const obs = new MutationObserver(() => navLoop());
      obs.observe(document.body, { childList: true, subtree: true });
      window.__NAV_OBS_INST__ = obs;
      window.__NAV_IV__ = setInterval(navLoop, 700);

      console.log('[AUTO] NAV_OBS injected');
    })();`);
  }

  const events = ["did-navigate-in-page", "did-frame-navigate", "dom-ready"];
  for (const ev of events) {
    w.webContents.on(ev, injectNavObserver);
  }

  injectNavObserver();
  startWsHarvest(w, "LOGIN");
}

// ========================= 로그인 사이트 열기 =========================
ipcMain.removeAllListeners("open-login-site");
ipcMain.on("open-login-site", (event, url) => {
  global.lastLoginDomain = url;
  console.log("[ELECTRON] open-login-site:", url);
  if (!/^https?:\/\//.test(url)) url = "http://" + url;   // ✅ 정규식 수정됨

  if (loginWin) {
    console.log("[ELECTRON] closing previous loginWin");
    try { loginWin.destroy(); } catch {}
    loginWin = null;
  }


  // loginWin 생성은 createLoginWindow() 함수로 대체
  createLoginWindow();


  // 팝업 허용 핸들러 (메인 프로세스)
  loginWin.webContents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP] open-handler caught:", url);
    return { action: "allow" };
  });

  // 쿠키 강제 동기화 함수
  const { session } = require("electron");
  async function syncCookies() {
    try {
      const cookies = await session.fromPartition("persist:wc-session").cookies.get({});
      console.log("[COOKIE SYNC] 공유 쿠키 개수:", cookies.length);
      for (const c of cookies) {
        await session.defaultSession.cookies.set({
          url: "https://" + c.domain.replace(/^\./, ""),
          name: c.name,
          value: c.value,
          path: c.path,
          secure: c.secure,
          httpOnly: c.httpOnly,
          sameSite: c.sameSite
        });
      }
      console.log("[COOKIE SYNC] 완료");
    } catch (err) {
      console.error("[COOKIE SYNC] 실패:", err);
    }
  }

  // 보호 가드
  loginWin.on("close", (e) => { console.log("[GUARD] loginWin close 요청 감지 - 차단"); e.preventDefault(); });
  loginWin.hide = () => { console.log("[GUARD] loginWin.hide() 호출 시도 - 차단"); };
  loginWin.close = () => { console.log("[GUARD] loginWin.close() 호출 시도 - 차단"); };

  // 새창 가로채기
  loginWin.webContents.setWindowOpenHandler(({ url: childUrl }) => {
    console.log("[POPUP] open-handler caught:", childUrl);
    try { if (pragmaticLobbyWin && !pragmaticLobbyWin.isDestroyed()) pragmaticLobbyWin.destroy(); } catch {}
    pragmaticLobbyWin = new BrowserWindow({
      width: 1280,
      height: 860,
      show: true,
      webPreferences: {
        preload: path.resolve(__dirname, "public", "preload.js"),
        nodeIntegration: false,
        contextIsolation: true,
        partition: "persist:wc-session",   // ✅ 세션 강제 공유
        webSecurity: false,   // 🚨 CORS/WS 차단 해제
        allowRunningInsecureContent: true
      }
    });
    patchWebContents(pragmaticLobbyWin.webContents);
    attachDebug(pragmaticLobbyWin, "PRAGMATIC");
    // ========================= 로그인 쿠키를 pragmaticLobbyWin에 직접 주입 후 로비 새로고침 =========================
    async function injectLoginCookiesToLobby() {
      try {
        // 로그인창에서 쿠키 추출
        const loginCookies = await loginWin.webContents.session.cookies.get({});
        // connect.sid, _csrf 등 주요 쿠키만 필터링 (없으면 전체 주입)
        const importantCookies = loginCookies.filter(c => ["connect.sid", "_csrf"].includes(c.name));
        const cookiesToInject = importantCookies.length > 0 ? importantCookies : loginCookies;
        for (const c of cookiesToInject) {
          await pragmaticLobbyWin.webContents.session.cookies.set({
            url: "https://wd-888.com",
            name: c.name,
            value: c.value,
            domain: ".wd-888.com",
            path: "/",
            secure: true,
            httpOnly: c.httpOnly,
            sameSite: c.sameSite
          });
        }
        console.log("[COOKIE SYNC] 로비창에 쿠키 주입 완료");
        // 쿠키 주입 후 로비 새로고침
        pragmaticLobbyWin.loadURL("https://wd-888.com/lobby");
      } catch (err) {
        console.error("[COOKIE SYNC] 로비창 쿠키 주입 실패:", err);
        // 실패 시 fallback: 원래 childUrl로 로드
        pragmaticLobbyWin.loadURL(childUrl, {
          httpReferrer: global.lastLoginDomain
        });
      }
    }
    // pragmaticLobbyWin 준비 후 쿠키 주입 및 새로고침
    pragmaticLobbyWin.webContents.on("did-finish-load", async () => {
      tag("로비 로드 완료");
      await injectLoginCookiesToLobby();
      startWsHarvest(pragmaticLobbyWin, "LOBBY");
      runLobbyAutomation(pragmaticLobbyWin);
    });
    pragmaticLobbyWin.webContents.setWindowOpenHandler(({ url: roomUrl }) => {
      console.log("[POPUP] room open-handler caught:", roomUrl);
      try { if (pragmaticRoomWin && !pragmaticRoomWin.isDestroyed()) pragmaticRoomWin.destroy(); } catch {}
      pragmaticRoomWin = new BrowserWindow({
        width: 1280,
        height: 860,
        show: true,
        webPreferences: {
          preload: path.resolve(__dirname, "public", "preload.js"),
          nodeIntegration: false,
          contextIsolation: true,
          partition: "persist:wc-session",   // ✅ 세션 강제 공유
          webSecurity: false,   // 🚨 CORS/WS 차단 해제
          allowRunningInsecureContent: true
        }
      });
      attachDebug(pragmaticRoomWin, "PRAGMATIC-ROOM");
      patchWebContents(pragmaticRoomWin.webContents);
      pragmaticRoomWin.loadURL(roomUrl, {
        httpReferrer: global.lastLoginDomain
      });
      pragmaticRoomWin.webContents.on("did-finish-load", async () => {
        tag("방 로드 완료");
        startWsHarvest(pragmaticRoomWin, "ROOM");
      });
      return { action: "deny" };
    });
    return { action: "deny" };
  });


  loginWin.loadURL(url);

  // 로그인 성공 감지 루프
  const CHECK_INTERVAL = 1000;
  async function checkLoginSuccessByDOM() {
    if (!loginWin) return;
    loginWin.webContents.executeJavaScript(`
      (function() {
        const nickname = document.querySelector('.nickname')?.innerText || '';
        const money = Array.from(document.querySelectorAll('.MuiBox-root.css-0'))
          .find(el => el.textContent.includes('머니'))?.textContent.replace(/[^\\d.,]/g, '') || '';
        const point = Array.from(document.querySelectorAll('.MuiBox-root.css-0'))
          .find(el => el.textContent.includes('포인트'))?.textContent.replace(/[^\\d.,]/g, '') || '';
        console.log("[DEBUG] 쿠키:", document.cookie);
        return { nickname, money, point };
      })();
    `).then(async userInfo => {
      if (userInfo && userInfo.nickname) {
        console.log("[ELECTRON] login success detected by DOM:", userInfo);
        await syncCookies();   // ✅ 쿠키 강제 동기화
        // 쿠키 복사 IPC 트리거
        ipcMain.emit("login-success");
        // loginWin 닫기 지연
        setTimeout(() => {
          if (loginWin) {
            loginWin.close();
            loginWin = null;
          }
        }, 3000);
        runPragmaticChainOnLoginWin();
      } else {
        setTimeout(checkLoginSuccessByDOM, CHECK_INTERVAL);
      }
    }).catch(() => setTimeout(checkLoginSuccessByDOM, CHECK_INTERVAL));
  }
  checkLoginSuccessByDOM();
});

// ========================= 금액/포인트 새로고침 =========================
ipcMain.handle("refresh-money", async () => await getUserInfoFromSite("money"));
ipcMain.handle("refresh-point", async () => await getUserInfoFromSite("point"));

async function getUserInfoFromSite(type) {
  return new Promise((resolve) => {
    if (!global.lastLoginDomain) return resolve("");
    const win = new BrowserWindow({ show: false, webPreferences: { preload: path.resolve(__dirname, "public", "preload.js"), nodeIntegration: false, contextIsolation: true } });
    win.loadURL(global.lastLoginDomain);
    win.webContents.on("did-finish-load", async () => {
      try {
        const result = await win.webContents.executeJavaScript(`
          (function() {
            const money = Array.from(document.querySelectorAll('.MuiBox-root.css-0'))
              .find(el => el.textContent.includes('머니'))?.textContent.replace(/[^\\d.,]/g, '') || '';
            const point = Array.from(document.querySelectorAll('.MuiBox-root.css-0'))
              .find(el => el.textContent.includes('포인트'))?.textContent.replace(/[^\\d.,]/g, '') || '';
            return { money, point };
          })();
        `);
        try { win.destroy(); } catch {}
        resolve(type === "money" ? result.money : result.point);
      } catch { try { win.destroy(); } catch {} resolve(""); }
    });
  });
}

// ========================= 메인 윈도우 =========================
function createWindow() {
  // mainWindow 생성은 createMainWindow() 함수로 대체
  createMainWindow();
}

// ========================= WS 연결 (쿠키 직접 주입) =========================
async function createPragmaticWS(wsUrl) {
  const cookies = await session.defaultSession.cookies.get({});
  const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');
  console.log("[DEBUG] WS에 주입할 쿠키:", cookieHeader);
  pragmaticWS = new WebSocket(wsUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Cookie": cookieHeader
    }
  });
  pragmaticWS.on("open", () => { isPragmaticWSConnected = true; console.log("[MAIN] 멀티 바카라 소켓 연결 성공"); });
  pragmaticWS.on("message", (msg) => {
    console.log("[MAIN] WS message raw:", msg.toString());
    try {
      const data = JSON.parse(msg);
      console.log("[MAIN] WS parsed:", data);
      if (mainWindow) mainWindow.webContents.send("pragmatic-result", msg.toString());
    } catch (e) { console.error("[MAIN] WS parse error:", e); }
  });
  pragmaticWS.on("error", (err) => { isPragmaticWSConnected = false; pragmaticWS = null; console.error("[MAIN] WS error:", err); });
  pragmaticWS.on("close", () => { isPragmaticWSConnected = false; pragmaticWS = null; console.log("[MAIN] WS 연결 종료"); });
}

ipcMain.on("connect-pragmatic-multi", async () => {
  console.log("[MAIN] connect-pragmatic-multi 요청 도착");
  if (isPragmaticWSConnected && pragmaticWS && pragmaticWS.readyState === 1) {
    console.log("[MAIN] 이미 소켓 연결 중, 무시"); return;
  }
  const url = global.lastPragmaticWS || null;
  if (!url) { console.log("[MAIN] Pragmatic WS URL 없음! (로비/방 진입 후 자동수집됨)"); return; }
  await createPragmaticWS(url);
});


app.whenReady().then(createWindow);

// 팝업(프라그마틱 로비/방) 처리
app.on("web-contents-created", (event, contents) => {
  patchWebContents(contents);
  contents.setWindowOpenHandler(({ url }) => {
    console.log("[POPUP HANDLER]", url);

    // 프라그마틱 로딩 팝업 처리
    if (url.includes("/proxy/loading")) {
      // ❌ 이대로 띄우면 흰창
      // ✅ 대신 pragmaticLobbyWin에서 로비로 우회
      if (pragmaticLobbyWin && !pragmaticLobbyWin.isDestroyed()) {
        pragmaticLobbyWin.loadURL("https://wd-888.com/lobby");
      }
      return { action: "deny" };
    }

    // 프라그마틱 방 진입 팝업 (보통 ?game=xxxx 형식)
    if (url.includes("pragmatic") || url.includes("game=")) {
      pragmaticLobbyWin = new BrowserWindow({
        width: 1280,
        height: 800,
        backgroundColor: "#111",
        webPreferences: {
          partition: "persist:wc-session",
          nodeIntegration: false,
          contextIsolation: true,
        },
      });
  attachDebug(pragmaticLobbyWin, "PRAGMATIC");
  pragmaticLobbyWin.loadURL(url);
      return { action: "deny" };
    }

    // 기본: 다 차단
    return { action: "deny" };
  });
});
