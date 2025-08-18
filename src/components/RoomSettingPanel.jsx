

const roomList = [
	"바카라 1", "바카라 2", "바카라 3", "바카라 4", "바카라 5", "바카라 6", "바카라 7", "바카라 9",
	"스피드 바카라 1", "스피드 바카라 2", "스피드 바카라 3", "스피드 바카라 5", "스피드 바카라 6", "스피드 바카라 7", "스피드 바카라 9", "스피드 바카라 10", "스피드 바카라 11", "스피드 바카라 12", "스피드 바카라 13", "스피드 바카라 14", "스피드 바카라 16",
	"베트남어 스피드 바카라 1", "일본어 스피드 바카라 1", "중국어 스피드 바카라 1", "한국어 스피드 바카라 1", "한국어 스피드 바카라 2", "한국어 스피드 바카라 3", "한국어 스피드 바카라 5"
];

export default function RoomSettingPanel() {
	// 5열로 나누기
	const colCount = 5;
	const roomCols = Array.from({ length: colCount }, (_, i) =>
		roomList.filter((_, idx) => idx % colCount === i)
	);

	return (
		<div className="settings-panel" style={{ width: "100%", maxWidth: 1200 }}>
			{/* 상단 컨트롤 */}
			<div style={{ display: "flex", gap: 18, marginBottom: 18, flexWrap: "wrap" }}>
				<div style={{ flex: 1, minWidth: 220 }}>
					<div style={{ color: "#b0b8c1", fontSize: 15, marginBottom: 4 }}>전체 자동정지 (최대수익 합산)</div>
					<input type="number" style={{ width: 80, marginRight: 8 }} disabled value={0} />
				</div>
				<div style={{ flex: 1, minWidth: 220 }}>
					<div style={{ color: "#b0b8c1", fontSize: 15, marginBottom: 4 }}>전체 자동정지 (최대손실 합산)</div>
					<input type="number" style={{ width: 80, marginRight: 8 }} disabled value={0} />
				</div>
				<div style={{ flex: 1, minWidth: 220 }}>
					<div style={{ color: "#b0b8c1", fontSize: 15, marginBottom: 4 }}>전체 수익률 조절부 자동전환</div>
					<input type="checkbox" checked readOnly style={{ transform: "scale(1.2)" }} />
				</div>
				<div style={{ flex: 1, minWidth: 220 }}>
					<div style={{ color: "#b0b8c1", fontSize: 15, marginBottom: 4 }}>가상모드 수익률</div>
					<input type="number" style={{ width: 60, marginRight: 8 }} disabled value={0} />%
				</div>
				<div style={{ flex: 1, minWidth: 220 }}>
					<div style={{ color: "#b0b8c1", fontSize: 15, marginBottom: 4 }}>리얼모드 수익률</div>
					<input type="number" style={{ width: 60, marginRight: 8 }} disabled value={0} />%
				</div>
			</div>
			{/* 플레이어 룸 선택 */}
			<div style={{ background: "#181a20", borderRadius: 8, padding: 16, marginBottom: 18 }}>
				<div style={{ color: "#21cbf3", fontWeight: 600, marginBottom: 8 }}>플레이어 룸 선택</div>
				<div style={{ display: "flex", gap: 12 }}>
					{roomCols.map((col, i) => (
						<div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
							{col.map((room, j) => (
								<label key={room} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14 }}>
									<input type="checkbox" checked readOnly style={{ accentColor: "#21cbf3" }} />
									{room}
								</label>
							))}
						</div>
					))}
				</div>
			</div>
			{/* 룸별 설정 테이블 */}
			<table style={{ width: "100%", color: "#e0e6ed", borderCollapse: "collapse", marginTop: 12 }}>
				<thead>
					<tr style={{ background: "#23242a" }}>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>#</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>룸 이름</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>시작 금액</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>배팅 서식</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>옵션 선택</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>자동정지(최대수익)</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>자동정지(최대손실)</th>
						<th style={{ padding: "8px 4px", borderBottom: "1.5px solid #21cbf3" }}>제거</th>
					</tr>
				</thead>
				<tbody>
					{roomList.slice(0, 8).map((room, idx) => (
						<tr key={room} style={{ background: idx % 2 ? "#20223a" : "#23242a" }}>
							<td style={{ padding: "8px 4px", textAlign: "center" }}>{idx + 1}</td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}>{room}</td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}><input type="number" value={0} disabled style={{ width: 60 }} /></td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}>
								<select disabled style={{ width: 140 }}>
									<option>슈퍼 마틴 서식(픽베팅 or 매수)</option>
								</select>
							</td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}>
								<select disabled style={{ width: 110 }}>
									<option>픽빅 &lt;Ev5픽&gt;</option>
								</select>
							</td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}><input type="number" value={0} disabled style={{ width: 50 }} />%</td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}><input type="number" value={0} disabled style={{ width: 50 }} />%</td>
							<td style={{ padding: "8px 4px", textAlign: "center" }}>
								<button className="btn red" style={{ fontSize: 13, padding: "6px 12px" }}>🗑</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
