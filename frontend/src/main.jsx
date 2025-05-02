import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { StateContext } from "./context/StateContext.jsx";
import { ConfirmProvider } from "./context/ConfirmContext.jsx";

// Lists stay fresh for 30 s; a 4xx answer is not worth retrying.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, error) => !(error?.response?.status < 500) && count < 2,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <StateContext>
        <ConfirmProvider>
          <App />
        </ConfirmProvider>
        <Toaster position="top-right" richColors closeButton />
      </StateContext>
    </QueryClientProvider>
  </StrictMode>,
);
