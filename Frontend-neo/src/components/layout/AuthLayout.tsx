import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

// Essentially the layout for the sign in/sign up pages. 

//just adds the logo in the header.
export function AuthLayout() {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between sm:inset-x-6 sm:top-6">
        <Link to="/" aria-label="Back to landing page" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold nexus-accent transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
        <ThemeToggle />
      </div>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
