import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./router/index";
import "./styles/index.css";
import "antd/dist/reset.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ConfigProvider, App } from "antd";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Thường tắt đi với ứng dụng Chat để tránh reload liên tục
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    <ConfigProvider theme={{ token: { colorPrimary: "#4f7cff" } }}>
      <App> 
        <RouterProvider router={router} />
      </App>
    </ConfigProvider>
  </QueryClientProvider>,
);
