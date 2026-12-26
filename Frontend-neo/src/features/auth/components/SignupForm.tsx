import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { signupSchema, type SignupFormValues } from '../schemas'
import { useSignup } from '../hooks/useAuth'
import { getErrorMessage } from '@/lib/errors'
import { useResendVerification } from '../hooks/useAuth'
import { GoogleButton } from './GoogleButton'

//check loginForm.tsx and you will be able to understand this form too. 


export function SignupForm() {
  const [searchParams] = useSearchParams()
  const referredBy = searchParams.get('ref')?.trim() || undefined
  const signup = useSignup()   //useSignup custom hook  
   const resend = useResendVerification()  //custom hook defined in /hooks with the help of tanstack query, similar to above
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)

  const {
    register,    
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) })

  const onSubmit = (values: SignupFormValues) => {
    signup.mutate(
      { ...values, ...(referredBy ? { referredBy } : {}) },
      {
        onSuccess: () => setSubmittedEmail(values.email),
      }
    )
  }

  const handleResend = () => {
        const email = watch('email')       //gets the live value of the email field 
        if (email) resend.mutate(email)    //sends the verification email again.
      }

  if (submittedEmail) {
    return (
      <p className="text-sm">
        Check <strong>{submittedEmail}</strong> for a verification link to activate your account.
        <button
              type="button"
              onClick={handleResend}
              disabled={resend.isPending || resend.isSuccess}
              className="mt-1 font-medium text-foreground underline disabled:opacity-50"
            >
              {resend.isSuccess ? 'Verification email sent' : resend.isPending ? 'Sending...' : 'Resend verification email'}
          </button>
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <GoogleButton label="Sign up with Google" />
      <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <div>
        <label className="mb-1 block text-sm font-medium">Username</label>
        <input autoComplete="username" {...register('username')} className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        {errors.username && <p className="mt-1 text-xs text-destructive">{errors.username.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input type="email" autoComplete="email" {...register('email')} className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Password</label>
        <input type="password" autoComplete="new-password" {...register('password')} className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Confirm password</label>
        <input type="password" autoComplete="new-password" {...register('confirmPassword')} className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      {signup.isError && <p className="text-sm text-destructive">{getErrorMessage(signup.error)}</p>}

      <button
        type="submit"
        disabled={signup.isPending}
        className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {signup.isPending ? 'Creating account...' : 'Sign up'}
      </button>
    </form>
  )
}
