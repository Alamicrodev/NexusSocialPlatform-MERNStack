import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Home, Compass, Bell, MessageCircle, PenLine, Shield, Settings, LogOut, ChevronDown, UserRound } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { useLogout } from '@/features/auth/hooks/useAuth'
import { useUnreadCounts } from '@/hooks/useUnreadCounts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useMyProfile } from '@/features/settings/hooks/useMyProfile'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NavBadge } from '@/components/shared/NavBadge'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

//NavBar for the App pages (feed, profile, explore, user profile) etc
//used in AppLayout.tsx


interface NavItem {
  to: string
  label: string
  icon: typeof Home
  badge?: number
}

function useNavItems(): NavItem[] {
  const user = useAppSelector((s) => s.auth.user)
  const { notificationCount, messageCount } = useUnreadCounts()



  const items: NavItem[] = [
    { to: '/feed', label: 'Feed', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: notificationCount },
    { to: '/messages', label: 'Messages', icon: MessageCircle, badge: messageCount },
  ]

  if (user?.role === 'author') {
    items.push({ to: '/author', label: 'Author studio', icon: PenLine })
  }
  // if (user && ['admin', 'moderator'].includes(user.role)) {
  //   items.push({ to: '/admin', label: 'Admin', icon: Shield })
  // }

  return items
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
    isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
  )

function DesktopSidebar() {
  const items = useNavItems()
  const user = useAppSelector((s) => s.auth.user)
  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col justify-between border-r bg-card px-4 py-5 text-card-foreground md:flex">
      <div>
        <Link to="/" className="mb-7 flex items-center gap-2.5 px-1 text-xl font-bold tracking-tight">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-foreground text-sm font-semibold text-background">N</span>
          Nexus
        </Link>
        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {items.map(({ to, label, icon: Icon, badge }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <span className="relative">
                <Icon className="h-[18px] w-[18px]" />
                {badge !== undefined && <NavBadge count={badge} />}
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="fixed bottom-5 left-0 z-40 hidden w-60 flex-col gap-3 px-4 md:flex">
        {user && (
          <div className="flex items-center justify-between rounded-xl px-3 py-1.5 text-sm text-muted-foreground">
            <span>Theme</span><ThemeToggle />
          </div>
        )}
        <ProfileSlot variant="sidebar" />
      </div>
    </aside>
  )
}

function MobileBottomBar() {
  const items = useNavItems().filter((i) => ['/feed', '/explore', '/notifications', '/messages'].includes(i.to))
  const iconLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn('relative flex min-w-12 flex-col items-center gap-1 p-2', isActive ? 'text-foreground' : 'text-muted-foreground')

  return (
    <nav aria-label="Main navigation" className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t bg-card py-2 pb-[env(safe-area-inset-bottom)] text-card-foreground md:hidden">
      {items.map(({ to, label, icon: Icon, badge }) => (
        <NavLink key={to} to={to} className={iconLinkClass}>
          <Icon className="h-6 w-6" />
          <span className="text-[10px] font-medium">{label}</span>
          {badge !== undefined && <NavBadge count={badge} />}
        </NavLink>
      ))}
      <ProfileSlot variant="bottomBar" />
    </nav>
  )
}

function ProfileSlot({ variant }: { variant: 'sidebar' | 'bottomBar' }) {
  const user = useAppSelector((s) => s.auth.user)
  const { data: profile } = useMyProfile();   //get userProfileData (including theme preferences)
  const logout = useLogout()
  const navigate = useNavigate()

  if (!user) {
    // Guest, viewing Explore or a profile page — no session yet
    return variant === 'sidebar' ? (
      <Button nativeButton={false} render={<Link to="/login" />} className="w-full">
        Log in
      </Button>
    ) : (
      <Link to="/login" aria-label="Log in" className="flex flex-col items-center p-2 text-muted-foreground">
        <Avatar className="h-6 w-6">
          <AvatarFallback>?</AvatarFallback>
        </Avatar>
      </Link>
    )
  }

  const handleLogout = () => logout.mutate(undefined, { onSettled: () => navigate('/login') })

  const trigger =
    variant === 'sidebar' ? (
      <div className="m-0 flex h-14 w-full shrink-0 items-center gap-3 rounded-xl border-t px-3 pb-0">
        <Avatar className="h-7 w-7">
          <AvatarImage src={profile?.user.profilePicture ?? "" } alt={user.username} />
          <AvatarFallback>{profile?.user.username[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <DropdownMenuTrigger className="m-0 flex h-full min-h-0 flex-1 items-center justify-between border-0 bg-transparent p-0 text-left text-sm font-medium leading-normal shadow-none hover:cursor-pointer data-popup-open:m-0 data-popup-open:p-0 data-open:m-0 data-open:p-0" aria-label="Account menu">{profile?.user.username ?? "Account"}<ChevronDown size={16} /></DropdownMenuTrigger>
      </div>
    ) : (
      <div className="flex items-center">
        <Avatar className="h-6 w-6">
          <AvatarImage src={profile?.user.profilePicture ?? ""} alt={user.username} />
          <AvatarFallback className="text-[10px]">{profile?.user.username[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <DropdownMenuTrigger className="m-0 inline-flex h-8 w-8 items-center justify-center border-0 bg-transparent p-0 leading-none shadow-none data-popup-open:m-0 data-popup-open:p-0 data-open:m-0 data-open:p-0" aria-label="Account menu"><ChevronDown size={14} /></DropdownMenuTrigger>
      </div>
    )

  return (
    <DropdownMenu modal={false}>
      {trigger}
      <DropdownMenuContent align="end" side={variant === 'sidebar' ? 'right' : 'top'} sideOffset={8} className="w-64 rounded-2xl border border-border/70 bg-card p-2 shadow-xl">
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
       <DropdownMenuItem render={<Link to={`/u/${profile?.user.username}`} />}>
          <UserRound className="h-4 w-4" /> Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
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
        <DropdownMenuItem render={<Link to="/settings" />} >
          <Settings className="h-4 w-4" />
          Settings
        </DropdownMenuItem>
          <DropdownMenuSeparator />
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuItem onClick={handleLogout} variant="destructive">
          <LogOut className="h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Navbar() {
  return (
    <>
      <DesktopSidebar />
      <MobileBottomBar />
    </>
  )
}
