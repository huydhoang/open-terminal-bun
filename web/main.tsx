import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Terminal from "./components/Terminal";
import WidgetErrorBoundary from "./components/WidgetErrorBoundary";
import "./globals.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 10_000,
    },
  },
});

const container = document.getElementById("root");
if (!container) throw new Error("#root element is missing from index.html");

createRoot(container).render(
  <StrictMode>
    <WidgetErrorBoundary name="Terminal">
      <QueryClientProvider client={queryClient}>
        <Terminal />
      </QueryClientProvider>
    </WidgetErrorBoundary>
  </StrictMode>
);
