// main.js — 외부 Chrome + Puppeteer 구조, UI/기능 유지
console.log("main.js loaded");

const { app, BrowserWindow, ipcMain } = require("electron");
const { exec } = require("child_process");
const path = require("path");
const puppeteer = require("puppeteer-core");

// ===== 설정 =====
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"; // 필요시 수정
const DEBUG_PORT = 9222;
const USER_DATA_DIR = "C:/chromedata";

let mainWindow = null;
let currentDomain = null;

// ===== 유틸 =====
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function openChrome(url) {
  const cmd = `"${CHROME_PATH}" --remote-debugging-port=${DEBUG_PORT} --user-data-dir="${USER_DATA_DIR}" "${url}"`;
  console.log("[OPEN CHROME]", cmd);
  exec(cmd);
}

async function connectToChrome({ timeoutMs = 120000 } = {}) {
  const browserURL = `http://127.0.0.1:${DEBUG_PORT}`;
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const browser = await puppeteer.connect({ browserURL });
      return browser;
    } catch {
      await delay(800);
    }
  }
  throw new Error("Chrome remote-debug 연결 실패");
}

async function pickPage(browser, domain) {
  let pages = await browser.pages();
  console.log('[pickPage] 전체 페이지 목록:', pages.map(p => p.url()));
  let page =
    pages.find((p) => p.url().includes(domain)) ||
    pages.find((p) => !/^about:blank$/i.test(p.url())) ||
    pages[0];
  console.log('[pickPage] 선택된 페이지:', page ? page.url() : '없음');
  if (!page) page = await browser.newPage();
  try { await page.bringToFront(); } catch {}
  return page;
}

// ===== robust 셀렉터/텍스트 클릭 헬퍼 =====
async function clickByText(page, text, { tag = "*", selectors = [] } = {}) {
  try {
    const xp = `//${tag}[contains(normalize-space(.), "${text}")]`;
    const [el] = await page.$x(xp);
    if (el) {
      await el.click();
      console.log(`[AUTO] XPath 클릭 성공: ${text}`);
      return true;
    }
  } catch {}

  for (const sel of selectors) {
    try {
      const handles = await page.$$(sel);
      for (const h of handles) {
        const t = await page.evaluate(el => el.innerText || el.textContent || "", h);
        if (t && t.replace(/\s+/g, "").includes(text.replace(/\s+/g, ""))) {
          await h.click();
          console.log(`[AUTO] CSS+텍스트 클릭 성공: ${sel} / ${text}`);
          return true;
        }
      }
    } catch {}
  }

  try {
    const all = await page.$$("button,span,a,div");
    for (const h of all) {
      const t = await page.evaluate(el => el.innerText || el.textContent || "", h);
      if (t && t.replace(/\s+/g, "").includes(text.replace(/\s+/g, ""))) {
        await h.click();
        console.log(`[AUTO] 전체노드 클릭 성공: ${text}`);
        return true;
      }
    }
  } catch {}

  console.log(`[AUTO] 클릭 실패: ${text}`);
  return false;
}

// ===== 로그인 감지 =====
async function detectLogin(page) {
  return new Promise((resolve) => {
    const check = async () => {
      try {
        const urlOk =
          page.url().includes("/lobby") || page.url().includes("/dashboard");
        const nick = await page.$(".nickname");
        const hasMoney = await page.$$eval("div,span", els =>
          els.some(el => /머니/.test(el.textContent || ""))
        );
        if (urlOk || nick || hasMoney) return true;

        const cookies = await page.cookies();
        return cookies.some(c => /session|connect\.sid|EVOSESSIONID/i.test(c.name));
      } catch {}
      return false;
    };

    const start = Date.now();
    const loop = async () => {
      if (Date.now() - start > 120000) return resolve(false);
      if (await check()) return resolve(true);
      setTimeout(loop, 800);
    };
    loop();
  });
}

// ===== 프라그마틱 자동화 =====
async function automatePragmatic(page, browser) {
  // 1. targetcreated 이벤트 미리 등록 (url 조건 완화)
  browser.on("targetcreated", async (target) => {
    try {
      const newPage = await target.page();
      if (!newPage) return;

      const initialUrl = target.url();
      console.log("[AUTO] 새창 감지:", initialUrl);

      if (newPage.url().includes("proxy/loading")) {
        console.log("[AUTO] proxy/loading 감지됨. 로비 로딩 대기...");
        await newPage.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 60000 });
        const finalUrl = newPage.url();
        console.log("[AUTO] 새창 최종 URL:", finalUrl);

        if (finalUrl.includes("client.pragmaticplaylive.net/desktop/lobby")) {
          await newPage.bringToFront();
          // Pragmatic 로비 새창에서 멀티플레이 버튼 robust 클릭
          await newPage.waitForFunction(() => {
            return Array.from(document.querySelectorAll("span, button, div"))
              .some(el => el.textContent && el.textContent.includes("멀티"));
          }, { timeout: 20000 });

          await clickByText(newPage, "멀티", { selectors: ["span","button","div"] });
          console.log("[AUTO] 멀티플레이 robust 클릭 완료 ✅");

          // 이후 칩(1K) 감지
          await newPage.waitForFunction(() => {
            return Array.from(document.querySelectorAll("span"))
              .some(el => el.textContent.trim() === "1K");
          }, { timeout: 60000 });

          console.log("[AUTO] 배팅칩(1K) 감지됨 → 멀티방 진입 성공 ✅");
          console.log('칩 HTML:', '<span class="desktop css-51em0g e56aevq2" size="52" value="1000" orientation="landscape">1K</span>');
          if (mainWindow && mainWindow.webContents) {
            console.log("[MAIN] auto:success emit 실행됨");
            mainWindow.webContents.send("auto:success", "멀티방 진입 완료");
          }
        }
      }
    } catch (err) {
      console.error("[AUTO] targetcreated 핸들러 오류:", err.message);
    }
  });

  try { await page.setViewport({ width: 1366, height: 768 }); } catch {}
  await page.waitForNetworkIdle({ idleTime: 800, timeout: 60000 }).catch(() => {});

  let ok;
  ok = await clickByText(page, "라이브카지노", { selectors: ["button","a","span"] });
  if (!ok) ok = await clickByText(page, "라이브", { selectors: ["button","a","span"] });
  if (!ok) throw new Error("[AUTO] 라이브카지노 버튼 클릭 실패");
  await delay(1200);

  // 2. 프라그마틱 버튼 클릭 (정확히 "프라그마틱"만!)
  console.log("[AUTO] 프라그마틱 버튼 클릭 시도");

  let pragBtn = null;

  // 우선 data-testid="tile-container-title" 에서 '프라그마틱' 찾기
  try {
    [pragBtn] = await page.$x("//span[@data-testid='tile-container-title' and normalize-space(text())='프라그마틱']");
  } catch {}

  // 없으면 fallback: 텍스트 정확 일치 div/span 찾기
  if (!pragBtn) {
    try {
      [pragBtn] = await page.$x("//*[normalize-space(text())='프라그마틱']");
    } catch {}
  }

  // 마지막 fallback: 전체 노드에서 정확히 "프라그마틱"만 매칭
  if (!pragBtn) {
    const nodes = await page.$$("div, span, a, button");
    for (const node of nodes) {
      const txt = await page.evaluate(el => (el.innerText || "").trim(), node);
      if (txt === "프라그마틱") {
        pragBtn = node;
        break;
      }
    }
  }

  if (pragBtn) {
    await pragBtn.click();
    console.log("[AUTO] 프라그마틱 버튼 클릭 성공 ✅");
  } else {
    throw new Error("[AUTO] 프라그마틱 버튼 못 찾음 ❌");
  }

  await delay(1500);

  // 3. robust 예 버튼 클릭 (기존 창)
  ok = await clickByText(page, "예", { tag: "button", selectors: ["button"] });
  if (!ok) throw new Error("[AUTO] 예 버튼 robust 클릭 실패");
  console.log("[AUTO] 예 버튼 robust 클릭 완료");

  // 4. 로비 새창 감지 (이벤트 기반, 새창에서만 멀티플레이 robust 클릭)
  browser.on("targetcreated", async (target) => {
    const url = target.url();
    if (url.includes("client.pragmaticplaylive.net/desktop/lobby")) {
      const newPage = await target.page();
      console.log("[AUTO] Pragmatic 로비 새창 감지:", url);

      await newPage.bringToFront();
      // 칩 등장: 텍스트 "1K" 매칭으로 robust하게 감지
      await newPage.waitForFunction(() => {
        return Array.from(document.querySelectorAll("span")).some(el => (el.textContent || "").trim() === "1K");
      }, { timeout: 60000 });
  console.log("[AUTO] 배팅칩(1K) 감지됨 → 멀티방 진입 성공 ✅");
  console.log('칩 HTML:', '<span class="desktop css-51em0g e56aevq2" size="52" value="1000" orientation="landscape">1K</span>');

      console.log("[MAIN] auto:success emit 직전");
      if (mainWindow && mainWindow.webContents) {
        mainWindow.webContents.send("auto:success", "멀티방 진입 완료");
        console.log("[MAIN] auto:success emit 완료");
      }
    }
  });

  // robust 예 버튼 클릭 후 fallback: 이미 열린 pragmaticplaylive.net 새창 탐색
  await delay(3000);
  const targets = browser.targets();
  for (const t of targets) {
    const newPage = await t.page();
    if (!newPage) continue;

    // proxy/loading 상태도 robust하게 대기
    if (newPage.url().includes("proxy/loading")) {
      console.log("[AUTO] proxy/loading 감지됨. 로비 로딩 대기...");
      await newPage.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 30000 });
      const finalUrl = newPage.url();
      console.log("[AUTO] 새창 최종 URL:", finalUrl);

      if (finalUrl.includes("client.pragmaticplaylive.net/desktop/lobby")) {
        await newPage.bringToFront();
        // Pragmatic 로비 새창에서 멀티플레이 버튼 robust 클릭
        await newPage.waitForFunction(() => {
          return Array.from(document.querySelectorAll("span, button, div"))
            .some(el => el.textContent && el.textContent.includes("멀티"));
        }, { timeout: 20000 });

        await clickByText(newPage, "멀티", { selectors: ["span","button","div"] });
        console.log("[AUTO] 멀티플레이 robust 클릭 완료 ✅");
      }
    }
  }
}

// ===== IPC 핸들러 =====
ipcMain.on("open-login-site", (_e, domain) => {
  currentDomain = domain && domain.trim() ? domain.trim() : "https://wd-888.com";
  if (!/^https?:\/\//i.test(currentDomain)) currentDomain = "https://" + currentDomain;
  openChrome(currentDomain);
});

ipcMain.on("detect-login", async () => {
  try {
    const browser = await connectToChrome();
    const page = await pickPage(browser, currentDomain || "wd-888.com");
    const ok = await detectLogin(page);
    mainWindow.webContents.send("login-detected", ok);
  } catch (e) {
    console.error("[DETECT LOGIN] 실패:", e.message);
    mainWindow.webContents.send("login-detected", false);
  }
});

ipcMain.on("start-automation", async () => {
  try {
    const browser = await connectToChrome();
    const page = await pickPage(browser, currentDomain || "wd-888.com");
    await automatePragmatic(page, browser);

    mainWindow.webContents.send("auto:progress", "프라그마틱 멀티테이블 진입 완료");
    // mainWindow.hide();  <-- 주석 처리 또는 삭제, UI 유지
  } catch (e) {
    console.error("[AUTOMATION] 실패:", e.message);
    mainWindow.webContents.send("auto:error", e.message || String(e));
  }
});

// ===== 창 생성 =====
function createMainWindow() {

  console.log("[createMainWindow] BrowserWindow 생성 시작");
  try {
    const preloadPath = path.join(__dirname, "preload.js");
    console.log("[DEBUG] preload path:", preloadPath);

    mainWindow = new BrowserWindow({
      width: 1400,
      height: 900,
      backgroundColor: "#111111",
      show: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: preloadPath,
      },
    });
  } catch (e) {
    console.error("[createMainWindow] BrowserWindow 생성 실패:", e);
    return;
  }

  if (!mainWindow) {
    console.error("[createMainWindow] mainWindow 생성 안 됨 (null)");
    return;
  }

  mainWindow.on("closed", () => {
    console.log("[MAIN] mainWindow closed!");
  });

  mainWindow.on("closed", () => {
    console.log("[MAIN] mainWindow closed!");
  });

  mainWindow.loadURL("http://localhost:3001").catch(err => {
    console.error("[createMainWindow] loadURL 실패:", err);
  });

  mainWindow.webContents.on("did-fail-load", (_e, code, desc, url) => {
    console.error("[LOAD FAIL]", code, desc, url);
  });

  // preload 에러 잡기
  mainWindow.webContents.on("preload-error", (_e, preloadPath, error) => {
    console.error("[PRELOAD ERROR]", preloadPath, error);
  });
}

// ===== 앱 라이프사이클 =====
app.whenReady().then(() => {
  console.log("[APP] whenReady fired");
  createMainWindow();
});

// app.on("window-all-closed", () => {
//   if (process.platform !== "darwin") app.quit();
// });

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
});
