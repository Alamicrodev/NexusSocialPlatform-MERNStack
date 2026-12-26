import { Link } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'

// Simple login page

export function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-border/75 bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-7"><span className="mb-5 flex h-9 w-9 items-center justify-center rounded-xl bg-foreground font-heading text-base font-bold text-background">N</span><h1 className="font-heading text-2xl font-bold tracking-tight">Log in to Nexus</h1><p className="mt-1.5 text-sm leading-6 text-muted-foreground">Welcome back. Enter your email and password to continue.</p></div>
        <LoginForm />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          No account?{' '}
          <Link to="/signup" className="font-semibold nexus-accent underline-offset-4 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
