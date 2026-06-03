import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Import synced Frontend global styles (Tailwind + CSS variables + theme)
import "./frontend/globals.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
