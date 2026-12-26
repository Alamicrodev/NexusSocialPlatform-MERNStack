import { Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'

// simple check, if logged in already > redirects to feed
// Otherwise shows children: usually Login/Sign up Page 
// Primary Purpose: only move forward if the user is not logged in. 

export function GuestOnlyRoute() {
  const accessToken = useAppSelector((s) => s.auth.accessToken)  

  if (accessToken) {
    return <Navigate to="/feed" replace />
  }

  return <Outlet />
}