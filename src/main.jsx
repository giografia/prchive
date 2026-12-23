// first, so component styles can override the shared ones
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { router } from "./router";
import AppDataProvider from "./context/AppDataProvider.jsx";
import { registerOffline } from "./utils/offline.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppDataProvider>
      <RouterProvider router={router} />
    </AppDataProvider>
  </StrictMode>,
);

registerOffline();
