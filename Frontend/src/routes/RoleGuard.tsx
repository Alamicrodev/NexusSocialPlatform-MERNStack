import { Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'

interface RoleGuardProps {
  allowedRoles: string[]
  redirectTo?: string
}

//only shows the children when allowed otherwise navigates to feed(or some other passed path). 


export function RoleGuard({ allowedRoles, redirectTo='/feed' }: RoleGuardProps) {
  const user = useAppSelector((s) => s.auth.user)

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />    //replace replaces the current link from the browser history stack.
  } 

  return <Outlet />  
}