// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";
import { CustomApiError } from "../api/apiClient";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 1 minute before data is considered "stale" and eligible for a background refetch
      staleTime: 60 * 1000,
      // Keep inactive query data in garbage-collection memory for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Refetch when the user clicks back into the browser window
      refetchOnWindowFocus: true,
      // Skip retries on client/rate-limit errors (4xx); retry transient errors once
      retry: (failureCount, error) => {
        if (
          error instanceof CustomApiError &&
          error.statusCode >= 400 &&
          error.statusCode < 500
        ) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});
