import {NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom'
import {ArrowLeft} from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import {cn} from '@/lib/utils'


const tabs = [
  {to: '/admin/reports', label: 'Reports', roles: ['admin', 'moderator']}, 
  {to: '/admin/users', label: 'Users', roles: ['admin']}, 
  {to: '/admin/emails', label: 'Bulk email', roles: ['admin']}, 
]

export function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const role = useAppSelector((s) => s.auth.user?.role)  //from redux 

  //going back button 
  const handleBack = () => {
    if (location.key !== 'default') navigate(-1)
      else navigate('/feed')
  }

  const visibleTabs = tabs.filter((t) => role && t.roles.includes(role))

  return (
     <div className='min-h-screen bg-background' > 
        {/* go back and header */}
        <header className="border-b bg-card"> 
          <div className='mx-auto flex max-w-4xl items-center gap-3 px-4 py-3'>
             <button 
                onClick={handleBack}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:cursor-pointer"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" /> 
              </button>
              <h1 className="text-lg font-semibold" >Admin panel</h1>
          </div>
        </header>
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 md:flex-row">
          {/* navbar */}
           <nav className='flex gap-1 overflow-x-auto md:w-48 md:flex-col md:overflow-visible'> 
                {visibleTabs.map((tab) =>  (
                  <NavLink 
                     key={tab.to}
                     to ={tab.to}
                     replace 
                     className={({ isActive }) => 
                      cn(
                         'whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium', 
                         isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
                      )
                    }
                    >
                      {tab.label}
                    </NavLink>
                ))
                }
           </nav>
           <div className="min-w-0 flex-1"> 
              <Outlet /> 
           </div>
        </div>
     </div>



  )

}
