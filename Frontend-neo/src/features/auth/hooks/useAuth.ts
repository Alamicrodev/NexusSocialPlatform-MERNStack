import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/app/hooks'
import { setCredentials, clearAuth } from '../authSlice'
import { loginRequest, signupRequest, logoutRequest, resendVerificationRequest, forgotPasswordRequest, resetPasswordRequest } from '../api/authApi'
import type { LoginPayload, SignupPayload } from '../types'



// These are essentially some customhooks we will use in our auth components.

// TanStack Query has two core hooks: 
// useQuery (for fetching/reading data and caching it, not used here so ignore(used in src/hooks/useUnreadCounts)) 
// and useMutation: A hook that runs an async function (usually an API call that changes data — create, update, delete in backend) 
//                  and automatically tracks whether it's loading, succeeded, or failed,
//                  so you don't have to hand-write useState for all of that yourself.  [isLoading, setIsLoading] = useState(false)  //annoying and frustrating

// Eg in components we can do: 
// const {mutate, isPending, error} = useLogin()   //pls see useLogin defined below, to understand at the same time.
// then we can do mutate(loginFormData) to make api call(run mutation function), useMutation(onSuccess) auto updates global redux state using dispatch here.
// isPending is true when the mutate is running, so you can show "Loading.../Signing in... in state"
// error is the error object if it fails
// There are many others like 
// const {
//   mutate,        // trigger the mutation
//   mutateAsync,   // same, but returns a Promise you can await, [in situations where maybe you need to wait until request is succeeds to navigate to a different page? ]
//   isPending,     // currently running?
//   isSuccess,     // did it succeed?
//   isError,       // did it fail? (equivalent to checking if `error` is non-null)
//   error,         // the error object itself, or null
//   data,          // the successful result, once available
//   reset,         // resets the mutation state back to idle
// } = useLogin()


export function useLogin() {           
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginPayload) => loginRequest(payload), //loginRequestAPIcall
    onSuccess: (res) => {     //onSuccess of mutationFn it calls this fuction and passes the res 
      queryClient.clear() // wipe any leftover cache from a previous session before this user's data loads
      dispatch(setCredentials({ user: res.data.user, accessToken: res.data.accessToken }))  //dispatches the setCredentials to create actions/reducers.
    },
    // onSuccess — fires only when the mutation resolves without error.
    // onError — fires only when the mutation throws/rejects.
    // onSettled — fires either way, after onSuccess or onError has already run.
  })
} 


export function useSignup() {
  return useMutation({
    mutationFn: (payload: SignupPayload) => signupRequest(payload),
  })
}

export function useLogout() {
  const dispatch = useAppDispatch()  
  const queryClient = useQueryClient()
 
  
  return useMutation({
    mutationFn: logoutRequest,
    onSettled: () => {
      dispatch(clearAuth()), // log out locally even if the API call fails
      queryClient.clear()   //we want to wipe cache of the previous users login session from tanstack query. 
    },
  })
}


export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) => resendVerificationRequest(email),
  })
}


export const useForgotPassword = () => useMutation({mutationFn: forgotPasswordRequest}); 
export const useResetPassword = () => useMutation({mutationFn: resetPasswordRequest}); 

