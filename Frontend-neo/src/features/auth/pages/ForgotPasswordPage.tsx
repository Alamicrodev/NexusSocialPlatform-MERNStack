import {ForgotPasswordForm} from "../components/ForgotPasswordForm";

//Forgot Password Page

export function ForgotPasswordPage() {
  return <div className="mx-auto w-full max-w-[440px] px-4 py-10"><div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-9"><p className="nexus-mono mb-2 text-xs font-semibold uppercase tracking-[.16em] nexus-accent">Account access</p><h1 className="mb-2 font-heading text-3xl font-bold">Reset your password</h1><p className="mb-6 text-sm text-muted-foreground">We’ll email you a link to choose a new password.</p><ForgotPasswordForm /></div></div>;
}
