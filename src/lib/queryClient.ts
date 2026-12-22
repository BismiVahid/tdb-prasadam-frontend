import { QueryClient } from '@tanstack/react-query'

/**
 * No automatic retries: when a call fails we show the error with a
 * "Try again" button, so the user always sees what is happening.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, staleTime: 30_000 },
      mutations: { retry: false },
    },
  })
}
