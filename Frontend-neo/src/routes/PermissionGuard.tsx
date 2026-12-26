import { useAppSelector } from "@/app/hooks"
import {Outlet, Navigate } from "react-router-dom"
 

//only allows moving forward if user is admin or has permissions

export function PermissionGuard({permission}: {permission: string}) {
    const user = useAppSelector((s) => s.auth.user)    //from redux store 
    

    const allowed = user && (user.role === 'admin' || user.permissions?.includes(permission)) 
    return allowed? <Outlet/> : <Navigate to='/feed' replace /> 

}


