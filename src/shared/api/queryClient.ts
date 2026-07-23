import { QueryClient } from '@tanstack/react-query';

/** Cache de estado de servidor (TanStack Query), igual que el panel web. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});
