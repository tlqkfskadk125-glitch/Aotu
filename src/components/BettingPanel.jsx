
import "../App.css";

function BettingPanel({ nickname = '', money = '', point = '', onRefreshMoney, onRefreshPoint }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: 'stretch' }}>
      {/* 상단 정보/버튼 패널 */}
  <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
        <div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 72 }}>
          <div style={{ color: '#aaa', fontSize: 13, marginBottom: 4, textAlign: 'center', width: '100%' }}>닉네임</div>
          <div style={{ fontWeight: 'bold', fontSize: 18, color: '#21cbf3', textAlign: 'center', width: '100%' }}>{nickname || '-'}</div>
        </div>
        <div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 72 }}>
          <div style={{ color: '#aaa', fontSize: 13, marginBottom: 4, textAlign: 'center', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            머니
            <button onClick={onRefreshMoney} style={{ marginLeft: 8, background: 'none', border: 'none', color: '#ffd700', cursor: 'pointer', fontSize: 15 }} title="새로고침">⟳</button>
          </div>
          <div style={{ fontWeight: 'bold', fontSize: 18, color: '#ffd700', textAlign: 'center', width: '100%' }}>{money || '-'}</div>
        </div>
        <div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 72 }}>
          <div style={{ color: '#aaa', fontSize: 13, marginBottom: 4, textAlign: 'center', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            포인트
            <button onClick={onRefreshPoint} style={{ marginLeft: 8, background: 'none', border: 'none', color: '#ff7f50', cursor: 'pointer', fontSize: 15 }} title="새로고침">⟳</button>
          </div>
          <div style={{ fontWeight: 'bold', fontSize: 18, color: '#ff7f50', textAlign: 'center', width: '100%' }}>{point || '-'}</div>
        </div>
        {/* 포인트 전환, 사이트 접속 버튼 패널 */}
        <div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 260, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', alignItems: 'center', height: 72 }}>
          <div style={{ display: 'flex', flexDirection: 'row', gap: 12, width: '100%', justifyContent: 'center', alignItems: 'center' }}>
            <button style={{ background: '#ff7f50', color: '#fff', border: 'none', borderRadius: 4, padding: '10px 0', fontWeight: 'bold', fontSize: 16, cursor: 'pointer', flex: 1, minWidth: 0 }}>
              포인트 전환
            </button>
            <button style={{ background: '#21cbf3', color: '#23242a', border: 'none', borderRadius: 4, padding: '10px 0', fontWeight: 'bold', fontSize: 16, cursor: 'pointer', flex: 1, minWidth: 0 }}>
              사이트 접속
            </button>
          </div>
        </div>
        {/* 추가 패널 */}
        <div style={{ background: '#23242a', borderRadius: 8, padding: '16px 24px', minWidth: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 72 }}>
          <button style={{ background: '#e74c3c', color: '#fff', border: 'none', borderRadius: 4, padding: '10px 0', fontWeight: 'bold', fontSize: 16, cursor: 'pointer', width: '100%' }}>
            모두 정지
          </button>
        </div>
      </div>
      <div style={{ width: '100%', transform: 'scale(1)', transformOrigin: 'top left', marginLeft: 0, paddingLeft: 0 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {[1, 2, 3, 4].map((room) => (
            <div key={room} className="box-panel" style={{ minHeight: 384, padding: 0, display: "flex", flexDirection: "row", gap: 0, fontSize: '1.2em' }}>
              {/* 좌측: 게임/카드/표 */}
              <div style={{ flex: 2, padding: 14, display: "flex", flexDirection: "column", gap: 6 }}>
                {/* 상단 정보 */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 4,
                    flexWrap: "wrap",
                    gap: 6
                  }}
                >
                  <span
                    style={{
                      color: "#21cbf3",
                      fontWeight: 600,
                      fontSize: 16,
                      minWidth: 120,
                      wordBreak: "keep-all"
                    }}
                  >
                    {room === 1 ? "스피드 바카라 5" : `바카라 ${room}`}
                  </span>
                  <span
                    style={{
                      color: "#b0b8c1",
                      fontSize: 13,
                      minWidth: 110,
                      wordBreak: "keep-all",
                      textAlign: "right"
                    }}
                  >
                    {room === 1 ? "3단계 / 67회차" : "1단계 / 68회차"} {room === 1 ? <span style={{ marginLeft: 8, color: '#fff', fontSize: 15 }}>🔔</span> : null}
                  </span>
                </div>
                {/* 카드 오픈 영역 */}
                <div style={{ background: '#181a20', borderRadius: 8, minHeight: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '8px 0', padding: '10px 0', width: '100%' }}>
                  <div style={{ width: '100%', textAlign: 'center', fontWeight: 900, fontSize: 24, color: '#ffe066', letterSpacing: 2, textShadow: '0 2px 8px #0008' }}>CARD OPEN</div>
                  <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', marginTop: 4 }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>MaxLv 3</span>
                    <span style={{ color: '#ff5858', fontWeight: 700, fontSize: 15 }}>2 Lose</span>
                  </div>
                  <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', marginTop: 2 }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>0</span>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>0</span>
                  </div>
                </div>
                {/* 하단 표(간단 예시) */}
                <div style={{ background: '#181a20', borderRadius: 6, padding: 8, marginTop: 8, minHeight: 60 }}>
                  <div style={{ color: '#b0b8c1', fontSize: 12, marginBottom: 2 }}>{'P6 B12 T0   6승 0무 7패   6,000원   EV+1%'}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 16px)', gap: 2 }}>
                    {/* 예시 결과표: B(파랑), P(빨강) */}
                    {["B","B","P","B","P","P","B","B","P","B","B","P"].map((v, i) => (
                      <span key={i} style={{ color: v==="B"?"#2196f3":"#ff5858", fontWeight: 700, fontSize: 15, textAlign: 'center' }}>{v}</span>
                    ))}
                  </div>
                </div>
              </div>
              {/* 우측: 상세 정보/버튼 */}
              <div style={{ flex: 1.2, background: '#20223a', borderRadius: '0 12px 12px 0', padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ color: '#b0b8c1', fontSize: 13, marginBottom: 2 }}>{'서식  슈퍼 마틴 서식(픽베팅 or 매수)'}</div>
                <div style={{ color: '#b0b8c1', fontSize: 13 }}>{'옵션  픽빅 <Ev5픽>'}</div>
                <div style={{ color: '#21cbf3', fontWeight: 600, fontSize: 13, margin: '6px 0 2px 0' }}>{'평가 손익'}</div>
                <div style={{ display: 'flex', gap: 12, fontSize: 13 }}>
                  <div>{'리얼: '}<span style={{ color: '#ff5858' }}>-500</span></div>
                  <div>{'가상: '}<span style={{ color: '#21cbf3' }}>0</span></div>
                </div>
                <div style={{ color: '#b0b8c1', fontSize: 13 }}>{'정지조건(0/0%)'}</div>
                <div style={{ color: '#b0b8c1', fontSize: 13 }}>{'상태: 리얼 배팅 Banker 8000'}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn green" style={{ flex: 1, fontSize: 15 }}>▶</button>
                  <button className="btn orange" style={{ flex: 1, fontSize: 15 }}>■</button>
                  <button className="btn red" style={{ flex: 1, fontSize: 15 }}>⏹</button>
                  <button className="btn blue" style={{ flex: 1, fontSize: 15 }}>+</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* 하단 플레이어 리스트 */}
      <div className="box-panel" style={{ width: '100%', minWidth: 200, maxHeight: 220, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        <div style={{ color: "#21cbf3", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>플레이어 리스트</div>
        {[...Array(20)].map((_, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#181a20", borderRadius: 6, padding: "6px 10px", marginBottom: 4 }}>
            <span style={{ color: "#fff", fontWeight: 500 }}>플레이어 {i + 1}</span>
            <span style={{ color: "#b0b8c1", fontSize: 13 }}>+0</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BettingPanel;
