import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // Exponential backoff (1s, 2s, 4s, up to 30s)
      staleTime: 1000 * 60, // 1 menit data dianggap segar sebelum fetch ulang otomatis
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});
