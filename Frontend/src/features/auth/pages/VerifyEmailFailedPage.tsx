import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useResendVerification } from '../hooks/useAuth'

const MESSAGES: Record<string, string> = {
  invalid_token: 'This verification link is invalid or has expired.',
  server_error: 'Something went wrong verifying your email. Please try again.',
}

// Simple page to show error message if email verification fails, and allows user to resend verification email.
// Verify Email Failed Page (shows error message if email verification fails, and allows user to resend verification email)


export function VerifyEmailFailedPage() {
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const resend = useResendVerification()
  const message = MESSAGES[params.get('error') ?? ''] ?? MESSAGES.invalid_token

  return (
    <div className="mx-auto w-full max-w-sm space-y-5 px-4 py-10">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Email not verified</h1>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      {resend.isSuccess ? (
        <p className="text-sm text-muted-foreground">
          If an account exists for that address, we've sent a new verification link.
        </p>
      ) : (
        <form
          onSubmit={(e) => { e.preventDefault(); if (email.trim()) resend.mutate(email.trim()) }}
          className="space-y-3"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            disabled={resend.isPending || !email.trim()}
            className="w-full rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {resend.isPending ? 'Sending...' : 'Send a new link'}
          </button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link to="/login" className="text-muted-foreground hover:underline">Back to login</Link>
      </p>
    </div>
  )
}