
export default function OptionsPanel({ onLogout }) {
 return (
	 <div className="options-panel">
		 <h2>옵션</h2>
		 <p>옵션 관련 설정을 여기에 추가하세요.</p>
		 <button className="logout-btn" onClick={onLogout} style={{marginTop:20, padding:'10px 24px', background:'#e74c3c', color:'#fff', border:'none', borderRadius:6, fontWeight:'bold', fontSize:16, cursor:'pointer'}}>로그아웃</button>
	 </div>
 );
}
