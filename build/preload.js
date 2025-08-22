const { contextBridge, ipcRenderer } = require("electron");

// =======================================
// 🔒 프라그마틱 자동화/봇 탐지 우회 패치
// =======================================

// webdriver 감지 우회
Object.defineProperty(navigator, "webdriver", {
  get: () => false,
});

// plugins 감지 우회 (빈 배열이면 차단하므로 가짜 값 리턴)
Object.defineProperty(navigator, "plugins", {
  get: () => [1, 2, 3],
});

// languages 감지 우회
Object.defineProperty(navigator, "languages", {
  get: () => ["ko-KR", "ko", "en-US"],
});

// UAData 제거 (Electron 흔적 방지)
try {
  delete navigator.__proto__.userAgentData;
} catch (e) {
  console.log("[PRELOAD PATCH] UAData delete fail:", e);
}

// =======================================
// 기존 기능 (삭제 금지, 그대로 유지)
// =======================================
contextBridge.exposeInMainWorld("electronAPI", {
  openLoginSite: (url) => ipcRenderer.send("open-login-site", url),
  printCookies: () => ipcRenderer.send("print-cookies"),
  getUserInfo: () =>
    new Promise((resolve) => {
      ipcRenderer.once("login-success-detected", (event, userInfo) =>
        resolve(userInfo)
      );
    }),
  refreshMoney: () => ipcRenderer.invoke("refresh-money"),
  refreshPoint: () => ipcRenderer.invoke("refresh-point"),
  connectPragmaticMulti: () => {
    console.log("[PRELOAD] sending IPC: connect-pragmatic-multi");
    ipcRenderer.send("connect-pragmatic-multi");
  },
  onPragmaticResult: (callback) => {
    console.log("[PRELOAD] onPragmaticResult registered");
    ipcRenderer.on("pragmatic-result", (event, data) => {
      console.log("[PRELOAD] pragmatic-result event received:", data);
      callback(data);
    });
  },

  getCookies: () => ipcRenderer.invoke("get-cookies"),
  getSessionId: () => ipcRenderer.invoke("get-session-id"),
});

// ---- Anti-Detection Patch ----
// navigator 속성 위장
Object.defineProperty(navigator, 'plugins', {
  get: () => [1, 2, 3]
});
Object.defineProperty(navigator, 'languages', {
  get: () => ["ko-KR", "ko", "en-US"]
});
Object.defineProperty(navigator, 'userAgentData', {
  get: () => ({
    brands: [
      { brand: "Chromium", version: "122" },
      { brand: "Google Chrome", version: "122" }
    ],
    mobile: false,
    platform: "Windows"
  })
});

// 로딩 차단 스크립트 무력화
window.addEventListener("DOMContentLoaded", () => {
  const blocker = document.querySelector(".loading-block");
  if (blocker) blocker.remove();
});
// userAgent 위장
Object.defineProperty(navigator, 'userAgent', {
  get: () =>
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
});

// platform 위장
Object.defineProperty(navigator, 'platform', {
  get: () => "Win32",
});
Object.defineProperty(navigator, "plugins", {
  get: () => [1, 2, 3]
});

Object.defineProperty(navigator, "languages", {
  get: () => ["ko-KR", "ko", "en-US", "en"]
});

Object.defineProperty(window, "chrome", {
  get: () => ({ runtime: {} })
});

Object.defineProperty(navigator, "userAgentData", {
  get: () => undefined
});
// ---- End Patch ----
