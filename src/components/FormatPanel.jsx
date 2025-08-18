

import React, { useState } from "react";

const formatList = [
	{ id: 1, title: "기본마틴12단(픽베팅 or 매수서식 배팅)", date: "2024. 4. 11.", desc: "12단계", favorite: true },
	{ id: 2, title: "크루즈23(픽베팅 or 매수서식 배팅)", date: "2024. 4. 11.", desc: "23단계", favorite: false },
	{ id: 3, title: "슈퍼 마틴 서식(픽베팅 or 매수서식 배팅)", date: "2024. 4. 11.", desc: "8단계", favorite: false },
	{ id: 4, title: "풍당(10단컷)", date: "2024. 5. 9.", desc: "13단계", favorite: false },
	{ id: 5, title: "필승서식<무묭섬>", date: "2025. 5. 25.", desc: "11단계", favorite: true },
	{ id: 6, title: "2번스깍지<무묭섬>", date: "2024. 4. 11.", desc: "12단계", favorite: false },
	{ id: 7, title: "3번스깍지<무묭섬>", date: "2024. 4. 11.", desc: "12단계", favorite: false },
	{ id: 8, title: "줄미터<무묭섬>", date: "2024. 4. 11.", desc: "14단계", favorite: false },
	{ id: 9, title: "테스트로<무묭섬>", date: "2024. 5. 19.", desc: "12단계", favorite: false },
	{ id: 10, title: "플터서식0410<무묭섬>", date: "2024. 4. 11.", desc: "11단계", favorite: false },
	{ id: 11, title: "플터 슈퍼마틴0801", date: "2024. 5. 21.", desc: "11단계", favorite: false },
	{ id: 12, title: "111", date: "2024. 5. 24.", desc: "5단계", favorite: false },
];

export default function FormatPanel() {
	const [selected, setSelected] = useState(3); // 슈퍼 마틴 서식 선택

	return (
		<div className="format-panel" style={{ width: "100%", maxWidth: 1200 }}>
			<h2 style={{ marginBottom: 18 }}>서식 관리</h2>
			{/* 카테고리 탭 (더미) */}
			<div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
				<button className="btn blue" style={{ fontSize: 15, padding: "8px 24px" }}>기본 서식</button>
				<button className="btn" style={{ fontSize: 15, padding: "8px 24px", background: "#23242a", color: "#21cbf3" }}>나의 서식</button>
			</div>
			{/* 서식 카드 리스트 */}
			<div style={{
				display: "grid",
				gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
				gap: 18,
				marginBottom: 18
			}}>
				{formatList.map(f => (
					<div
						key={f.id}
						onClick={() => setSelected(f.id)}
						style={{
							background: selected === f.id ? "#223a5f" : "#23242a",
							border: selected === f.id ? "2px solid #21cbf3" : "1.5px solid #2a2d34",
							borderRadius: 12,
							boxShadow: "0 2px 12px #0002",
							padding: "18px 16px 14px 16px",
							cursor: "pointer",
							position: "relative",
							minHeight: 90,
							transition: "border 0.2s, background 0.2s"
						}}
					>
						<div style={{ fontSize: 13, color: "#b0b8c1", marginBottom: 2 }}>{f.date}</div>
						<div style={{ fontWeight: 700, color: selected === f.id ? "#21cbf3" : "#fff", fontSize: 16, marginBottom: 6 }}>{f.title}</div>
						<div style={{ fontSize: 13, color: "#b0b8c1" }}>{f.desc}</div>
						{f.favorite && (
							<span style={{ position: "absolute", top: 12, right: 16, color: "#ffe066", fontSize: 18 }}>★</span>
						)}
						{selected === f.id && (
							<span style={{
								position: "absolute", top: 12, left: 16, color: "#21cbf3", fontSize: 15, fontWeight: 700
							}}>선택됨</span>
						)}
					</div>
				))}
			</div>
			{/* 하단 더미: 서식 상세/미리보기 */}
			<div style={{ background: "#181a20", borderRadius: 8, padding: 18, color: "#b0b8c1", fontSize: 15 }}>
				<b>서식 미리보기:</b> (여기에 선택된 서식의 상세 정보가 표시됩니다)
			</div>
		</div>
	);
}
