import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLocation } from 'react-router-dom'

//Essntially the navbar for the settings page along with pages.

const tabs = [
  { to: '/settings/profile', label: 'Profile' },
  { to: '/settings/security', label: 'Security' },
  { to: '/settings/notifications', label: 'Notifications' },
  { to: '/settings/appearance', label: 'Appearance' },
  { to: '/settings/apply', label: 'Request role/permission' },
  { to: '/settings/reports', label: 'My reports'},
  { to: '/settings/donate', label: 'Support the dev' },
]

export function SettingsLayout() {
  const navigate = useNavigate()
  const location = useLocation();

  // "default" key means the user landed directly on /settings (refresh or
  // pasted link), so there's no in-app history to go back to.
  const handleBack = () => {
    if (location.key !== "default") navigate(-1);
    else navigate("/feed");
  };




  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <button
            onClick={() => handleBack()}
            className="flex items-center gap-1 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground hover:cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold">Settings</h1>
        </div>
      </header>

      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 md:flex-row">
        <nav className="flex gap-1 overflow-x-auto md:w-48 md:flex-col md:overflow-visible">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
              replace
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  )
}