import { Link } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'

// Simple login page

export function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-semibold">Log in to Nexus</h1>
        <LoginForm />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          No account?{' '}
          <Link to="/signup" className="font-medium text-foreground underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}