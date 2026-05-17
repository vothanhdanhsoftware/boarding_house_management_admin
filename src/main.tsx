import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./router/index";
import "./styles/index.css";
import "antd/dist/reset.css";
import { AppConfigProvider } from "./provider/AppConfigProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <ReactQueryDevtools initialIsOpen={false} />
    <AppConfigProvider>
      <RouterProvider router={router} />
    </AppConfigProvider>
  </QueryClientProvider>,
);
