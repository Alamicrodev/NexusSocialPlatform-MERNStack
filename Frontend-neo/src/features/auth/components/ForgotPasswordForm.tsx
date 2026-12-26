import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/errors";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../schemas";
import { useForgotPassword } from "../hooks/useAuth";

//Forgot Password Form (sends email request from backend to send reset password link to user)

export function ForgotPasswordForm() {
  const { mutate, isPending, isSuccess, error } = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema) });

  if (isSuccess) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-semibold">Check your email</h1>
        <p className="text-sm text-muted-foreground">
          If an account exists for that address, we've sent a link to reset your password.
        </p>
        <Button variant="link" render={<Link to="/login" />} nativeButton={false}>
          Back to login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => mutate({ email: v.email }))} className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Forgot your password?</h1>
        <p className="text-sm text-muted-foreground">
          Enter your email and we'll send you a reset link.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}

      <Button type="submit" className="w-full hover:cursor-pointer" disabled={isPending}>
        {isPending ? "Sending…" : "Send reset link"}
      </Button>

      <p className="text-center text-sm">
        <Link to="/login" className="text-muted-foreground hover:underline">Back to login</Link>
      </p>
    </form>
  );
}