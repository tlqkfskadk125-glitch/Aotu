
console.log("preload.js loaded");

const { contextBridge, ipcRenderer } = require("electron");

// =============================
// 🔒 안티 디텍션 패치 (중복 없이 한 번만)
// =============================
try {
  Object.defineProperty(navigator, "webdriver", {
    get: () => false,
  });
  Object.defineProperty(navigator, "plugins", {
    get: () => [1, 2, 3],
  });
  Object.defineProperty(navigator, "languages", {
    get: () => ["ko-KR", "ko", "en-US", "en"],
  });
  Object.defineProperty(navigator, "userAgent", {
    get: () => "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });
  Object.defineProperty(navigator, "platform", {
    get: () => "Win32",
  });
  Object.defineProperty(window, "chrome", {
    get: () => ({ runtime: {} }),
  });
  // userAgentData는 undefined로 통일 (brands 등 Electron 흔적 방지)
  Object.defineProperty(navigator, "userAgentData", {
    get: () => undefined,
  });
} catch (e) {
  console.error("[PRELOAD PATCH] Anti-detection patch error:", e);
}

// 로딩 차단 스크립트 무력화 (한 번만)
window.addEventListener("DOMContentLoaded", () => {
  const blocker = document.querySelector(".loading-block");
  if (blocker) blocker.remove();
});

// =============================
// Electron API 노출 (한 번만)
// =============================
contextBridge.exposeInMainWorld("electronAPI", {
  /**
   * 멀티방 진입 성공(1K 칩 감지) 시 메인 UI 전환용 이벤트 리스너 등록
   */
  onAutomationSuccess: (callback) => {
    ipcRenderer.on("auto:success", (event, msg) => {
      console.log("[PRELOAD] auto:success 수신됨", msg);
      callback(msg);
    });
  },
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
