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
    <div className="mx-auto w-full max-w-[440px] space-y-5 px-4 py-10">
      <div className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-9">
      <div className="space-y-1">
        <p className="nexus-mono text-xs font-semibold uppercase tracking-[.16em] nexus-accent">Account access</p><h1 className="font-heading text-3xl font-bold">Email not verified</h1>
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
            aria-label="Your email address"
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            disabled={resend.isPending || !email.trim()}
            className="w-full rounded-xl bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {resend.isPending ? 'Sending...' : 'Send a new link'}
          </button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link to="/login" className="text-muted-foreground hover:underline">Back to login</Link>
      </p>
      </div>
    </div>
  )
}
