import React, { useState, useEffect } from "react";
import BettingPage from "./BettingPage";
import FormatPanel from "./components/FormatPanel";
import OptionsPanel from "./components/OptionsPanel";
import RoomSettingPanel from "./components/RoomSettingPanel";

const tabList = ["배팅", "룸설정", "서식", "옵션"];

function App() {
	const [uiState, setUIState] = useState("login");
	const [domain, setDomain] = useState("");
	const [activeTab, setActiveTab] = useState(tabList[0]);
	const [nickname, setNickname] = useState("");
	const [money, setMoney] = useState("");
	const [point, setPoint] = useState("");
	const [siteOpened, setSiteOpened] = useState(false);
	const [autoStarted, setAutoStarted] = useState(false);

	useEffect(() => {
		if (!window.electronAPI) return;

		const loginHandler = (ok) => {
			if (ok) setUIState("main");
		};
		const autoSuccessHandler = (msg) => {
			console.log("[REACT] auto:success 수신됨:", msg);
			setUIState("main");
		};

		window.electronAPI.onLoginDetected?.(loginHandler);
		window.electronAPI.onAutomationSuccess?.(autoSuccessHandler);

		return () => {
			if (window.require) {
				const { ipcRenderer } = window.require('electron');
				ipcRenderer?.removeAllListeners?.("login-success-detected");
				ipcRenderer?.removeAllListeners?.("auto:success");
			}
		};
	}, []);

	// 로그인 UI
	if (uiState !== "main") {
		return (
			<div className="login-container">
				<h1 className="login-title">Last_Auto 1.0</h1>
				<form onSubmit={(e) => e.preventDefault()} className="login-form">
					<input
						type="text"
						placeholder="도메인 주소 입력"
						value={domain}
						onChange={(e) => setDomain(e.target.value)}
						disabled={siteOpened}
					/>
					<button
						type="button"
						onClick={() => {
							if (domain.trim() === "") {
								alert("도메인을 입력하세요!");
								return;
							}
							if (window.electronAPI && window.electronAPI.openLoginSite) {
								window.electronAPI.openLoginSite(domain);
								setSiteOpened(true);
							} else {
								alert('Electron 연동이 안됨');
							}
						}}
						style={{ marginBottom: 8 }}
						disabled={siteOpened}
					>
						{siteOpened ? "사이트 열림" : "로그인"}
					</button>
					{/* 자동화 시작 버튼: 사이트가 열린 후에만 노출 */}
					{siteOpened && (
						<button
							type="button"
							style={{ marginBottom: 8, background: '#21cbf3', color: '#222', fontWeight: 700 }}
							onClick={() => {
								if (window.electronAPI && window.electronAPI.startAutomation) {
									window.electronAPI.startAutomation();
									setAutoStarted(true);
								} else {
									alert('자동화 IPC 미연결');
								}
							}}
							disabled={autoStarted}
						>
							{autoStarted ? "자동화 진행중..." : "자동화 시작"}
						</button>
					)}
					<div style={{ color: '#aaa', fontSize: 13, marginBottom: 8 }}>사이트에서 직접 로그인 후 자동으로 넘어갑니다.</div>
				</form>
			</div>
		);
	}

		return (
			<div className="main-ui">
				<nav className="tab-bar">
					{tabList.map((tab) => (
						<button
							key={tab}
							onClick={() => setActiveTab(tab)}
							className={`tab ${activeTab === tab ? "active" : ""}`}
						>
							{tab}
						</button>
					))}
				</nav>
				<div className="content">
						{activeTab === "배팅" && <BettingPage />}
					{activeTab === "룸설정" && <RoomSettingPanel />}
					{activeTab === "서식" && <FormatPanel />}
						{activeTab === "옵션" && (
							<OptionsPanel
								onLogout={() => { setUIState("login"); setDomain(""); }}
								nickname={nickname}
								money={money}
								point={point}
								onRefreshMoney={async () => {
								if (window.electronAPI?.refreshMoney) {
									const newMoney = await window.electronAPI.refreshMoney();
									setMoney(newMoney || "-");
								}
							}}
								onRefreshPoint={async () => {
								if (window.electronAPI?.refreshPoint) {
									const newPoint = await window.electronAPI.refreshPoint();
									setPoint(newPoint || "-");
								}
							}}
							/>
						)}
				</div>
			</div>
		);
}

export default App;
