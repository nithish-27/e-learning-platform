import { QueryClient } from '@tanstack/react-query';

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retry once, but never a 4xx: it will not change.
        retry: (count, error) => count < 1 && !(error.status >= 400 && error.status < 500),
      },
      mutations: { retry: false },
    },
  });
