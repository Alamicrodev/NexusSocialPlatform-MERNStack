import { Link } from 'react-router-dom'
import { SignupForm } from '../components/SignupForm'

//simple signUp page

export function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px] rounded-2xl border border-border/75 bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6"><span className="mb-5 flex h-9 w-9 items-center justify-center rounded-xl bg-foreground font-heading text-base font-bold text-background">N</span><h1 className="font-heading text-2xl font-bold tracking-tight">Create your account</h1><p className="mt-1.5 text-sm leading-6 text-muted-foreground">Join Nexus to share updates, chat live, and publish articles.</p></div>
        <SignupForm />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold nexus-accent underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
