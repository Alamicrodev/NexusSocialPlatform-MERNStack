import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { loginSchema, type LoginFormValues } from '../schemas'
import { useLogin, useResendVerification } from '../hooks/useAuth'   
import { useLocation } from 'react-router-dom'
import { useSearchParams } from 'react-router-dom'
import { GoogleButton } from './GoogleButton'
import { getOAuthErrorMessage } from '../utils/oauthErrors'
import { getErrorMessage } from '@/lib/errors'
import { isAxiosError } from 'axios'
import type { ApiError } from '@/types/api'

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL as string | undefined
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD as string | undefined


//login form
export function LoginForm() {
  const navigate = useNavigate()   //used to navigate to a link 
  const login = useLogin()         //custom hook defined in /hooks with the help of tanstack query, simply put login = {mutate, isPending, error} and many other things.
  const resend = useResendVerification()  //custom hook defined in /hooks with the help of tanstack query, similar to above
  const [searchParams] = useSearchParams()
  const oauthError = searchParams.get('error')


  
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/feed'
  //by default location.state can be 'any' type here with 'as' are saying assume its this type. 
  //Try to read location.state.from.pathname. If any part of that chain doesn't exist, don't crash, just use /feed instead. 
  //There's no ? ahead of pathname in the end because you can check any property on any object(but not on an undefined), if it doesn't exist it returns undefined. 


  const {
    register,        //expanded {...register("anyInputName")} adds a bunch of props to any <input/> element in jsx, see below in jsx and comment to understand.
    handleSubmit,    //wraps your onSubmit function, validates form data before its passed on to the onSubmit function. 
    formState: { errors },    //double destructuring, only pulling errors from formState: errors ends up holding whatever validation failures exist, keyed by field name — e.g. errors.email?.message.
    watch        //used to set the value of a field in the form, e.g. setValue('email', '
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })
   //<LoginFormValues> — a TypeScript generic telling useForm what shape the form's data is. Infered from zod schema. 
   // resolver: zodResolver(loginSchema) tells React Hook Form, validate the whole form against this Zod schema on submit. 
   // by default reactHookForms can also validate inputs if we add validation rules in {...register('email', {u can give validation rules here})})
   // e.g. {...register('password', {
   //     required: 'Password is required',
   //     minLength: { value: 6, message: 'Must be at least 6 characters' },
   //   })}


  const onSubmit = (values: LoginFormValues) => {
    login.mutate(values, {              //values are passed into the mutate function (async login api call)
      onSuccess: () => navigate(from, {replace: true}),   //2nd param is options: {onSuccess, onError, onSettled} these are additional functions you can run, unlike the ones defined on useLogin() hook, these will only run in this specific call. 
    })
  }

  

  const fillDemo = () => {
     onSubmit({ email: DEMO_EMAIL!, password: DEMO_PASSWORD! })  //this is a bit weird, but handleSubmit returns a function that takes no args, so we call it immediately.
  }


  // essentially, register expanded is used to register an input into our reactHookForm. 
  //  ...register("email") expanded holds a bunch of props meant for an <input>:
  // {
  //   name: 'email',
  //   onChange: (event) => { /* internally tracks the value */ },
  //   onBlur: (event) => { /* internally tracks touched/validation */ },
  //   ref: (element) => { /* React Hook Form stores a reference to the actual DOM input */ },
  // }      
  // it becomes <input name="email" onChange={fn} ref={refFn} />
  // this gives us controlled input + ref in little code.

      // This is for the cases, where the account comes out unverified, we will need to resend the verification email. 
      const isUnverifiedError =     //checks if the login error we recieved is 'EMAIL_NOT_VERIFIED' error. 
        isAxiosError<ApiError & { code?: string }>(login.error) &&
        login.error?.response?.data?.code === 'EMAIL_NOT_VERIFIED'

      const handleResend = () => {
        const email = watch('email')       //gets the live value of the email field 
        if (email) resend.mutate(email)    //sends the verification email again.
      }
     
    


  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {DEMO_EMAIL && DEMO_PASSWORD && (

        <button
          type="button"
          onClick={fillDemo}
          className="w-full rounded-xl border border-dashed border-input py-2 text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Use demo account
        </button>
      )}
      <GoogleButton />
      <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <div>
        <label htmlFor="login-email" className="mb-1 block text-xs font-semibold">Email address</label>
        <input
          id="login-email"
          type="email"
          {...register('email')}
          autoComplete="email"
          className="mt-1 h-11 w-full rounded-2xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between"><label htmlFor="login-password" className="block text-xs font-semibold">Password</label><Link to="/forgot-password" className="text-xs font-semibold nexus-accent hover:underline">Forgot password?</Link></div>
        <input
          id="login-password"
          type="password"
          {...register('password')}
          autoComplete="current-password"
          placeholder="Enter your password"
          className="mt-1 h-11 w-full rounded-2xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
      </div>
      {oauthError && <p className="text-sm text-destructive">{getOAuthErrorMessage(oauthError)}</p>}
      {login.isError && ( 
        <div> 
        <p className="text-sm text-destructive">{getErrorMessage(login.error)}</p>
        {/* show the resent email option, if the error is unverified error  */}
        {isUnverifiedError && (
            <button
              type="button"
              onClick={handleResend}
              disabled={resend.isPending || resend.isSuccess}
              className="mt-1 font-medium text-foreground underline disabled:opacity-50"
            >
              {resend.isSuccess ? 'Verification email sent' : resend.isPending ? 'Sending...' : 'Resend verification email'}
            </button>
          )}
         </div> 
      )}

      <button
        type="submit"
        disabled={login.isPending}
        className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {login.isPending ? 'Logging in...' : 'Log in'}
      </button>

      
    </form>
  )
}
