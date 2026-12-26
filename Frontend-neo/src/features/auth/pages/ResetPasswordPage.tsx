import { ResetPasswordForm } from "../components/ResetPasswordForm";

//Reset Password Page

export function ResetPasswordPage() {
  return <div className="mx-auto w-full max-w-[440px] px-4 py-10"><div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-9"><p className="nexus-mono mb-2 text-xs font-semibold uppercase tracking-[.16em] nexus-accent">Account access</p><h1 className="mb-6 font-heading text-3xl font-bold">Choose a new password</h1><ResetPasswordForm /></div></div>;
}
