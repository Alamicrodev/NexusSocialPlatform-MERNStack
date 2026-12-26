import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'

//Essentially the NavBar and Layout for the App pages (feed, profile, explore, user profile) etc.

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Navbar />
      <main className="min-h-dvh px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:ml-60 md:px-8 md:pb-8">  
        <Outlet />
      </main>
    </div>
  )
}

// 
