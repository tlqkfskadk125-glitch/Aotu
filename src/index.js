
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { SelectedRoomsProvider } from "./SelectedRoomsContext";
import "./App.css";

const root = createRoot(document.getElementById("root"));
root.render(
	<React.StrictMode>
		<SelectedRoomsProvider>
			<App />
		</SelectedRoomsProvider>
	</React.StrictMode>
);
