import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { setCredentials, setInitialized } from '../authSlice'
import { refreshTokenRequest } from '../api/authApi'

// recall that redux memory is wiped on every refresh. 
// This component wraps the entire app [main.tsx] 
// It only shows children if the app initialized(sent request once to get access token: by default false): 
// otherwise it shows a spinning wheel.  
// If it initialized then it shows children which can be the login page or the app itself. 


export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()   //just renamed the typed dispatch 

  const isInitialized = useAppSelector((s) => s.auth.isInitialized) //Redux state: "have we finished checking auth status yet?" Starts false. (check it out in authSlice)
  const [attempted, setAttempted] = useState(false) //local component state: "have we already fired the check?" This guards against duplicate calls

  useEffect(() => {
    if (attempted) return   //if already attempted don't try again. 
    setAttempted(true)    

    //api call to refresh token
    refreshTokenRequest()      
      .then((res) => {
        //incase of success update redux state.
        dispatch(setCredentials({ user: res.data.user, accessToken: res.data.accessToken }))
      })
      .catch(() => {
        // no valid session — that's fine, user just isn't logged in
      })
      .finally(() => {
        dispatch(setInitialized()) 
        //sets initilized to true in redux, so we have finished checking. 
        //Now it can show the children which can be login page or the app itself. 
      })
  }, [attempted, dispatch])  //we put dispatch because of law, if you use any var inside effect put it here. 
                             //attempted will essentially prevent double runs of this in test environment. 

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-foreground" />
      </div>
    )
  }

  return <>{children}</>
}