import { isAxiosError } from 'axios'
import type { ApiError } from '@/types/api'

// isAxiosError confirms error is actually an AxiosError and narrows its TypeScript type so error.response?.data?.message is safe to access
// Falls back to a generic message if the error isn't shaped the way we expect (network failure with no response at all, for instance)

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isAxiosError<ApiError>(error)) {
    return error.response?.data?.message ?? fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}


//We will use this to getErrorMessage from errors, if not in correct form we will get fallback error message.



