

import React, { useEffect, useState } from "react";
import "../App.css";

function BettingPanel({ roomId, roomName }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    console.log("[REACT] BettingPanel mounted");

    if (window.electronAPI?.connectPragmaticMulti) {
      console.log("[REACT] calling connectPragmaticMulti...");
      window.electronAPI.connectPragmaticMulti();
    } else {
      console.error("[REACT] connectPragmaticMulti not found in electronAPI!");
    }

    // 이벤트 리스너 등록
    window.electronAPI?.onPragmaticResult((data) => {
      console.log("[REACT] result received:", data);
      if (data.roomId === "MULTI" && data.winner) {
        setResults((prev) => [...prev, data.winner].slice(-20));
      }
    });
  }, []);

  return (
    <div className="box-panel" style={{ minWidth: 220, minHeight: 180, margin: 8, padding: 16 }}>
      <div style={{ fontWeight: 700, fontSize: 18, color: '#21cbf3', marginBottom: 8 }}>{roomName || roomId}</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {results.map((r, i) => (
          <span key={i} style={{ fontWeight: 700, fontSize: 18, color: r === 'player' ? '#ff5858' : r === 'banker' ? '#2196f3' : '#ffd700' }}>{r[0].toUpperCase()}</span>
        ))}
      </div>
    </div>
  );
}

export default BettingPanel;
