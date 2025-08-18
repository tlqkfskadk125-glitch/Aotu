import React, { useState } from "react";
import BettingPanel from "./components/BettingPanel";
import FormatPanel from "./components/FormatPanel";
import OptionsPanel from "./components/OptionsPanel";
import RoomSettingPanel from "./components/RoomSettingPanel";

const tabList = ["배팅", "룸설정", "서식", "옵션"];

function App() {
	const [isLoggedIn, setIsLoggedIn] = useState(false);
	const [domain, setDomain] = useState("");
	const [activeTab, setActiveTab] = useState(tabList[0]);

	 const handleLogin = (e) => {
		 e.preventDefault();
		 if (domain.trim() === "") {
			 alert("도메인을 입력하세요!");
			 return;
		 }
		 // 입력한 주소로 사이트 새 창 열기 (Electron 환경에서만 동작)
		 if (window.electronAPI && window.electronAPI.openLoginSite) {
			 window.electronAPI.openLoginSite(domain);
		 } else {
			 window.open(/^https?:\/\//.test(domain) ? domain : 'http://' + domain, '_blank');
		 }
		 setIsLoggedIn(true);
	 };

	if (!isLoggedIn) {
		return (
			<div className="login-container">
				<h1 className="login-title">Last_Auto 1.0</h1>
				<form onSubmit={handleLogin} className="login-form">
					<input
						type="text"
						placeholder="도메인 주소 입력"
						value={domain}
						onChange={(e) => setDomain(e.target.value)}
					/>
					<button type="submit">접속</button>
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
				 {activeTab === "배팅" && <BettingPanel />}
				 {activeTab === "룸설정" && <RoomSettingPanel />}
				 {activeTab === "서식" && <FormatPanel />}
				 {activeTab === "옵션" && <OptionsPanel onLogout={() => { setIsLoggedIn(false); setDomain(""); }} />}
			 </div>
		 </div>
	 );
}

export default App;
