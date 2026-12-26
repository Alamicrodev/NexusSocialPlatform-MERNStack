

const KNOWN: Record<string, string> = {
  server_error: 'Something went wrong signing in with Google. Please try again.',
  oauth_failed: 'Google sign-in was cancelled or failed. Please try again.',
  user_not_found: "We couldn't find your account. Please try again.",
}

export const getOAuthErrorMessage = (code: string): string =>
  KNOWN[code] ?? (code.includes(' ') ? code : 'Google sign-in failed. Please try again.')

