import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./router/index";
import "antd/dist/reset.css";
import "./index.css";
import { AppConfigProvider } from "./provider/AppConfigProvider";

createRoot(document.getElementById("root")!).render(
  <AppConfigProvider>
    <RouterProvider router={router} />
  </AppConfigProvider>,
);
