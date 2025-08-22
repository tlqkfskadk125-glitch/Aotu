import React from "react";
import { roomConfigs } from "./roomConfigs";
import { useSelectedRooms } from "./SelectedRoomsContext";

function RoomsSetting() {
  const { selectedRooms, setSelectedRooms } = useSelectedRooms();

  const handleChange = (roomId) => {
    setSelectedRooms((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : prev.length < 4
        ? [...prev, roomId]
        : prev
    );
  };

  return (
    <div>
      <h3>방 선택 (최대 4개)</h3>
      {roomConfigs.map((room) => (
        <label key={room.roomId} style={{ display: "block", margin: 4 }}>
          <input
            type="checkbox"
            checked={selectedRooms.includes(room.roomId)}
            onChange={() => handleChange(room.roomId)}
            disabled={
              !selectedRooms.includes(room.roomId) && selectedRooms.length >= 4
            }
          />
          {room.name}
        </label>
      ))}
    </div>
  );
}

export default RoomsSetting;
