import { Link, Outlet } from 'react-router-dom'

// Essentially the layout for the sign in/sign up pages. 

//just adds the logo in the header.
export function AuthLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <Link to="/" className="text-lg font-semibold">Nexus</Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}