import React, { createContext, useContext, useState } from "react";

const SelectedRoomsContext = createContext();

export function SelectedRoomsProvider({ children }) {
  const [selectedRooms, setSelectedRooms] = useState([]);
  return (
    <SelectedRoomsContext.Provider value={{ selectedRooms, setSelectedRooms }}>
      {children}
    </SelectedRoomsContext.Provider>
  );
}

export function useSelectedRooms() {
  return useContext(SelectedRoomsContext);
}
