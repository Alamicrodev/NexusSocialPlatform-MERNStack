import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

//Essentially the NavBar and Layout for the App pages (feed, profile, explore, user profile) etc.

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Navbar />
      <main className="mx-auto px-4 pb-0 md:ml-64 md:pb-0 ">  
        <Outlet />
      </main>
    </div>
  )
}

// 