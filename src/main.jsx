import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router/dom";
import { router } from "./router";
import AppDataProvider from "./context/AppDataProvider.jsx";
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <AppDataProvider>
        <RouterProvider router={router} />
      </AppDataProvider>
    </MotionConfig>
  </StrictMode>,
);
