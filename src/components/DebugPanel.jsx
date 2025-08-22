import React from "react";

function DebugPanel() {
  return (
    <div style={{ marginTop: 20 }}>
      <button onClick={() => window.electronAPI.printCookies()}>
        쿠키 확인
      </button>
    </div>
  );
}

export default DebugPanel;
