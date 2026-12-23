import { createBrowserRouter, Navigate } from "react-router";
import AppLayout from "./components/AppLayout";
import Archive from "./pages/Archive";
import EditSplit from "./pages/EditSplit";
import Exercise from "./pages/Exercise";
import Log from "./pages/Log";
import NotFound from "./pages/NotFound";
import Records from "./pages/Records";
import Session from "./pages/Session";
import Settings from "./pages/Settings";
import Week from "./pages/Week";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppLayout,
    children: [
      { index: true, Component: Week },
      { path: "split/edit", Component: EditSplit },
      { path: "log", Component: Log },
      { path: "progress", Component: Records },
      { path: "progress/:exerciseId", Component: Exercise },
      { path: "archive", Component: Archive },
      { path: "archive/:sessionId", Component: Session },
      { path: "settings", Component: Settings },
      // addresses from before the redesign
      { path: "split/:day?", element: <Navigate to="/" replace /> },
      { path: "subscription", element: <Navigate to="/settings" replace /> },
      { path: "*", Component: NotFound },
    ],
  },
]);
