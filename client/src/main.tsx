import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router-dom";
import { QueryProvider } from "./app/QueryProvider";
import router from "./app/router";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { ThemeWatcher } from "./components/ThemeWatcher";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <ThemeWatcher />
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  </ErrorBoundary>
);
