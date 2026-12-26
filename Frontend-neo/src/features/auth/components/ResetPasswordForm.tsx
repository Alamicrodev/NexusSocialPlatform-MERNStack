import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/errors";
import { resetPasswordSchema, type ResetPasswordFormValues } from "../schemas";
import { useResetPassword } from "../hooks/useAuth";

// Reset Password Form (sends token with new password to backend to reset password)
// Shows success message if password reset is successful, else shows error message. 
// If token is missing, shows error message and link to request new reset password link.

export function ResetPasswordForm() {
  const [params] = useSearchParams();
  const token = params.get("token");
  
  const { mutate, isPending, isSuccess, error } = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({ resolver: zodResolver(resetPasswordSchema) });

  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-semibold">This link isn't valid</h1>
        <p className="text-sm text-muted-foreground">The reset link is missing or incomplete.</p>
        <Button variant="link" render={<Link to="/forgot-password" />} nativeButton={false}>
          Request a new link
        </Button>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-semibold">Password updated</h1>
        <p className="text-sm text-muted-foreground">You can now log in with your new password.</p>
        <Button render={<Link to="/login" replace />} nativeButton={false}>Go to login</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => mutate({ token, ...v }))} className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Choose a new password</h1>
        <p className="text-sm text-muted-foreground">At least 8 characters, with one uppercase letter.</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">New password</label>
        <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>

      <div className="space-y-2">
        <label htmlFor="confirmPassword" className="text-sm font-medium">Confirm password</label>
        <Input id="confirmPassword" type="password" autoComplete="new-password" {...register("confirmPassword")} />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive">
          {getErrorMessage(error)}{" "}
          <Link to="/forgot-password" className="underline">Request a new link</Link>
        </p>
      )}

      <Button type="submit" className="w-full hover:cursor-pointer" disabled={isPending}>
        {isPending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}