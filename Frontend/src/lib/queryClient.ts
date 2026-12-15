import { QueryClient } from '@tanstack/react-query'

//basically the client of tanstack query


export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 min — data considered fresh, won't auto-refetch
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})