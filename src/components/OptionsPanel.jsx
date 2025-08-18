
export default function OptionsPanel({ onLogout, nickname = '', money = '', point = '' }) {
	return (
		<div className="options-panel">
			<h2>옵션</h2>
			<div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
				<div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 120 }}>
					<div style={{ color: '#aaa', fontSize: 13, marginBottom: 4 }}>닉네임</div>
					<div style={{ fontWeight: 'bold', fontSize: 18, color: '#21cbf3' }}>{nickname || '-'}</div>
				</div>
				<div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 120 }}>
					<div style={{ color: '#aaa', fontSize: 13, marginBottom: 4 }}>머니</div>
					<div style={{ fontWeight: 'bold', fontSize: 18, color: '#ffd700' }}>{money || '-'}</div>
				</div>
				<div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 120 }}>
					<div style={{ color: '#aaa', fontSize: 13, marginBottom: 4 }}>포인트</div>
					<div style={{ fontWeight: 'bold', fontSize: 18, color: '#ff7f50' }}>{point || '-'}</div>
				</div>
			</div>
			<p>옵션 관련 설정을 여기에 추가하세요.</p>
			<button className="logout-btn" onClick={onLogout} style={{marginTop:20, padding:'10px 24px', background:'#e74c3c', color:'#fff', border:'none', borderRadius:6, fontWeight:'bold', fontSize:16, cursor:'pointer'}}>로그아웃</button>
		</div>
	);
}
