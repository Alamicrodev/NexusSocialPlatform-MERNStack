import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'


//User logged in? render children 
//User not logged in? redirect to login page
//if there is no accessToken forces them to login and then redirects back.


export function ProtectedRoute() {
  const accessToken = useAppSelector((s) => s.auth.accessToken)
  const location = useLocation()

  if (!accessToken) {
    // remember where they were headed so login can send them back, replace replaces the current link from the browser history stack.
    return <Navigate to="/login" state={{ from: location }} replace />  
  }

  return <Outlet />
}