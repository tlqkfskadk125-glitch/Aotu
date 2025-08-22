import React, { useEffect, useState } from "react";

function mapResult(pg) {
  if (pg === "player") return "P";
  if (pg === "banker") return "B";
  if (pg === "tie") return "T";
  return "?";
}

function BettingPanel({ roomId, url, roomName }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    alert("BettingPanel useEffect 실행됨!");
    console.log("[REACT] BettingPanel useEffect 실행됨", roomId);

    if (!window.electronAPI) {
      console.error("[REACT] window.electronAPI 자체가 없음!");
      return;
    }

    if (!window.electronAPI.connectPragmaticMulti) {
      console.error("[REACT] connectPragmaticMulti 없음!");
    } else {
      console.log("[REACT] calling connectPragmaticMulti...");
      window.electronAPI.connectPragmaticMulti();
    }

    // ✅ 결과 이벤트 핸들러
    const handler = (data) => {
      console.log("[REACT] onPragmaticResult data:", data);
      if (data.roomId === "MULTI" && data.winner) {
        setResults((prev) => [...prev, mapResult(data.winner)].slice(-20));
      }
    };

    if (window.electronAPI.onPragmaticResult) {
      window.electronAPI.onPragmaticResult(handler);
      console.log("[REACT] onPragmaticResult 핸들러 등록됨");
    } else {
      console.error("[REACT] onPragmaticResult 없음!");
    }
  }, [roomId, url]);

  return (
    <div style={{ minWidth: 220, background: "#181a20", borderRadius: 8, padding: 16 }}>
      <div style={{ fontWeight: 700, color: "#21cbf3", marginBottom: 8 }}>
        {roomName}
      </div>
      <div
        style={{
          width: "100%",
          textAlign: "center",
          fontWeight: 900,
          fontSize: 24,
          color: "#ffe066",
          letterSpacing: 2,
          textShadow: "0 2px 8px #0008",
        }}
      >
        CARD OPEN
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 16px)",
          gap: 2,
          marginTop: 12,
        }}
      >
        {results.map((v, i) => (
          <span
            key={i}
            style={{
              color: v === "B" ? "#2196f3" : v === "P" ? "#ff5858" : "#21cbf3",
              fontWeight: 700,
              fontSize: 15,
              textAlign: "center",
            }}
          >
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}

export default BettingPanel;
