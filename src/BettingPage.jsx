import React from "react";
// import { useSelectedRooms } from "./SelectedRoomsContext";
import { roomConfigs } from "./roomConfigs";
import BettingPanel from "./BettingPanel";
import RoomsSetting from "./RoomsSetting";

function BettingPage() {
  // const { selectedRooms } = useSelectedRooms();
  const selectedRooms = ["SPEED_BACCARAT_11"];

  // 디버깅용 콘솔 출력
  console.log("Selected Rooms:", selectedRooms);
  console.log("Room Configs:", roomConfigs);

  return (
    <div>
      <h1>BettingPage Loaded</h1>
      <RoomsSetting />
      <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
        {selectedRooms.map((roomId) => {
          const room = roomConfigs.find((r) => r.roomId === roomId);
          if (!room) return null;
          return (
            <BettingPanel
              key={roomId}
              roomId={roomId}
              url={room.url}
              roomName={room.name}
            />
          );
        })}
      </div>
    </div>
  );
}

export default BettingPage;
