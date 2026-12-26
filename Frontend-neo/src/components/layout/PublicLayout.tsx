import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Menu, Settings, LogOut, PenLine, ChevronDown, UserRound, Shield } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { useLogout } from '@/features/auth/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useMyProfile } from '@/features/settings/hooks/useMyProfile'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { ThemeToggle } from '@/components/shared/ThemeToggle'


// Essentially the Navbar for the landing page/blog
// With children like home and blog

const publicNavLinks = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/tech-stack', label: 'Tech Stack' },
  { to: '/blog', label: 'Blog' },
  { to: '/explore', label: 'Explore' },
]

//shows login/sign up if not authenticated 
// if logged in shows "go to feed" with userAvatar + drop down: logout, settings button. 
function AuthSlot() {
  const user = useAppSelector((s) => s.auth.user)   //get user state from redux
  const { data: profile } = useMyProfile();   //get userProfileData (including pfp)
  const logout = useLogout()
  const navigate = useNavigate()

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" render={<Link to="/login" />}>
            Log in
            </Button>
            <Button render={<Link to="/signup" />}>
            Sign up
            </Button>
      </div>
    )
  }
   const handleLogout = () =>  logout.mutate(undefined, { onSettled: () => navigate('/login') })

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" render={<Link to="/feed" />}>
        Go to feed
      </Button>
      <DropdownMenu modal={false}>
        <div className="flex items-center">
          <Avatar className="h-8 w-8 hover:cursor-pointer">
            <AvatarImage src={profile?.user.profilePicture ?? ""} alt={user.username} />
            <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <DropdownMenuTrigger aria-label="Account menu" className="p-1"><ChevronDown size={16} /></DropdownMenuTrigger>
        </div>
        <DropdownMenuContent align="end" sideOffset={10} className="w-64 rounded-2xl border border-border/70 bg-card p-2 shadow-xl">
          <div className="px-3 py-2.5">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 ring-1 ring-border/70">
                <AvatarImage src={profile?.user.profilePicture ?? ''} alt={user.username} />
                <AvatarFallback>{user.username[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{profile?.user.username ?? user.username}</p>
                <p className="truncate text-xs font-normal text-muted-foreground">@{user.username}</p>
              </div>
            </div>
          </div>
          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuItem render={<Link to={`/u/${user.username}`} />}>
            <UserRound className="h-4 w-4" /> Profile
          </DropdownMenuItem>
        <DropdownMenuSeparator />
         {user.permissions.includes("blog:write") || ['admin'].includes(user.role)? 
          ( 
          <> 
          <DropdownMenuItem render={<Link to="/author" />} >
            <PenLine className="h-4 w-4" />
            Author
          </DropdownMenuItem>
          <DropdownMenuSeparator />
        </>
            ) : "" } 
        {['admin', 'moderator'].includes(user.role)? 
         (
          <> 
         <DropdownMenuItem render={<Link to="/admin" />} >
          <Shield className="h-4 w-4" />
           Admin
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        </>
          ) : "" }
          <DropdownMenuItem render={<Link to="/settings" />}>
            <Settings className="h-4 w-4" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuItem onClick={handleLogout} variant="destructive">
            <LogOut className="h-4 w-4" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}


// shows logo, Public Nav Links(Home, Blog), and the AuthSlot (we created above)
export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b bg-card">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-foreground text-sm font-semibold text-background">N</span>
            Nexus
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {publicNavLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'text-sm transition-colors',
                    isActive
                      ? 'font-bold nexus-accent'
                      : 'font-medium text-muted-foreground hover:text-foreground'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <AuthSlot />
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
               <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-6 p-4">
              <div className="flex flex-col gap-2">
                {publicNavLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'rounded-xl px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'bg-teal-50 font-bold text-teal-800 dark:bg-teal-950/45 dark:text-teal-200'
                          : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
              <div className="flex items-center justify-between border-t pt-4"><span className="text-sm text-muted-foreground">Appearance</span><ThemeToggle /></div>
              <AuthSlot />
            </SheetContent>
          </Sheet>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Built by Alamicrodev</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/features" className="hover:text-foreground">
              Features
            </Link>
            <Link to="/tech-stack" className="hover:text-foreground">
              Tech Stack
            </Link>
            <Link to="/blog" className="hover:text-foreground">
              Blog
            </Link>
            <Link to="/explore" className="hover:text-foreground">
              Explore
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
