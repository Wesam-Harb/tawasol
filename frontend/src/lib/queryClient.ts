// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 1 minute before data is considered "stale" and eligible for a background refetch
      staleTime: 60 * 1000,
      // Keep inactive query data in garbage-collection memory for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Refetch when the user clicks back into the browser window
      refetchOnWindowFocus: true,
      // Retry failed requests once before showing an error UI
      retry: 1,
    },
  },
});
