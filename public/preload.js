
const { contextBridge, ipcRenderer } = require("electron");

// =======================================
// 🔒 프라그마틱 자동화/봇 탐지 우회 패치 (중복 없이 한 번씩만)
// =======================================
try {
  // webdriver 감지 우회
  Object.defineProperty(navigator, "webdriver", {
    get: () => false,
  });
  // plugins 감지 우회
  Object.defineProperty(navigator, "plugins", {
    get: () => [1, 2, 3],
  });
  // languages 감지 우회
  Object.defineProperty(navigator, "languages", {
    get: () => ["ko-KR", "ko", "en-US", "en"],
  });
  // userAgent 위장
  Object.defineProperty(navigator, "userAgent", {
    get: () => "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });
  // platform 위장
  Object.defineProperty(navigator, "platform", {
    get: () => "Win32",
  });
  // window.chrome 위장
  Object.defineProperty(window, "chrome", {
    get: () => ({ runtime: {} }),
  });
  // userAgentData 제거/위장
  Object.defineProperty(navigator, "userAgentData", {
    get: () => undefined,
  });
} catch (e) {
  console.error("[PRELOAD PATCH] Anti-detection patch error:", e);
}

// 로딩 차단 스크립트 무력화
window.addEventListener("DOMContentLoaded", () => {
  const blocker = document.querySelector(".loading-block");
  if (blocker) blocker.remove();
});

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
  startAutomation: () => ipcRenderer.send("start-automation"),
});
// (빈 파일)
