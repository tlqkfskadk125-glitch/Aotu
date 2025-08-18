import React, { useState, useEffect } from "react";
import BettingPanel from "./components/BettingPanel";
import FormatPanel from "./components/FormatPanel";
import OptionsPanel from "./components/OptionsPanel";
import RoomSettingPanel from "./components/RoomSettingPanel";

const tabList = ["배팅", "룸설정", "서식", "옵션"];

function App() {
	const [isLoggedIn, setIsLoggedIn] = useState(false);
	const [domain, setDomain] = useState("");
	const [activeTab, setActiveTab] = useState(tabList[0]);
	const [nickname, setNickname] = useState("");
	const [money, setMoney] = useState("");
	const [point, setPoint] = useState("");

		useEffect(() => {
			if (window.electronAPI && window.electronAPI.onLoginSuccess) {
				const handler = (userInfo) => {
					setNickname(userInfo?.nickname || "");
					setMoney(userInfo?.money || "");
					setPoint(userInfo?.point || "");
					setIsLoggedIn(true);
				};
				window.electronAPI.onLoginSuccess(handler);
				return () => {
					window.electronAPI.onLoginSuccess(() => {});
				};
			}
		}, []);

	if (!isLoggedIn) {
		return (
			<div className="login-container">
				<h1 className="login-title">Last_Auto 1.0</h1>
				<form onSubmit={(e) => e.preventDefault()} className="login-form">
					<input
						type="text"
						placeholder="도메인 주소 입력"
						value={domain}
						onChange={(e) => setDomain(e.target.value)}
					/>
								<button
									type="button"
									// ...existing props...
												onClick={() => {
													alert('버튼 클릭됨!');
													if (domain.trim() === "") {
														alert("도메인을 입력하세요!");
														return;
													}
													console.log('window.electronAPI:', window.electronAPI);
													console.log('window.electronAPI?.openLoginSite:', window.electronAPI?.openLoginSite);
													if (window.electronAPI && window.electronAPI.openLoginSite) {
														window.electronAPI.openLoginSite(domain);
													} else {
														alert('Electron 연동이 안됨');
													}
												}}
									style={{ marginBottom: 8 }}
								>
									로그인
					</button>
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
						{activeTab === "배팅" && (
						  <BettingPanel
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
				{activeTab === "룸설정" && <RoomSettingPanel />}
				{activeTab === "서식" && <FormatPanel />}
						{activeTab === "옵션" && (
							<OptionsPanel
								onLogout={() => { setIsLoggedIn(false); setDomain(""); }}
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
