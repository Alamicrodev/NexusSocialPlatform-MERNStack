import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ArrowLeft, UserRound, LockKeyhole, Bell, Palette, ShieldCheck, Flag, HeartHandshake } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { to: '/settings/profile', label: 'Profile', icon: UserRound },
  { to: '/settings/security', label: 'Security', icon: LockKeyhole },
  { to: '/settings/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings/appearance', label: 'Appearance', icon: Palette },
  { to: '/settings/apply', label: 'Request role/permission', icon: ShieldCheck },
  { to: '/settings/reports', label: 'My reports', icon: Flag},
  { to: '/settings/donate', label: 'Support the dev', icon: HeartHandshake },
]

export function SettingsLayout() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="min-h-screen pb-8">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:py-5 md:px-8">
          <button
            onClick={() => navigate("/feed")}
            className="flex items-center gap-1 rounded-xl p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground hover:cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
          <p className="nexus-mono text-[11px] font-semibold uppercase tracking-[.16em] nexus-accent sm:text-xs">Account workspace</p>
            <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">Manage your profile, security, notifications, appearance, role requests, and reports.</p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row md:px-8">
        <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto rounded-2xl border bg-card p-2 md:w-64 md:flex-col md:overflow-visible md:self-start">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-3 sm:px-3 sm:py-2.5 sm:text-sm',
                  isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
              replace
            >
              <tab.icon className="h-4 w-4 shrink-0" />{tab.label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0 flex-1 rounded-2xl border bg-card p-4 sm:p-6 md:p-8">
          <Outlet />
        </div>
      </div>
      </main>
    </div>
  )
}
