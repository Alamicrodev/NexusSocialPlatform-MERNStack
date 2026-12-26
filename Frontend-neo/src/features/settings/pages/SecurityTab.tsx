import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/errors";
import { useMyProfile } from "@/features/settings/hooks/useMyProfile";
import { useUpdatePassword } from "@/features/settings/hooks/useUpdatePassword";

const empty = { currentPassword: "", newPassword: "", confirmNewPassword: "" };

export function SecurityTab() {
  const { data, isLoading } = useMyProfile();
  const [form, setForm] = useState(empty);
  const [localError, setLocalError] = useState<string | null>(null);
  const { mutate, isPending, isSuccess, error, reset } = useUpdatePassword();

  if (isLoading || !data) return <Skeleton className="h-48 w-full max-w-md" />;

  // Google accounts have no password by design
  if (data.hasPassword === false) {
    return (
      <div className="max-w-2xl space-y-3">
        <h2 className="text-lg font-semibold">Security</h2>
        <div className="space-y-2 rounded-2xl border bg-muted/40 p-5 text-sm">
          <p className="font-medium">You sign in with Google.</p>
          <p className="text-muted-foreground">
            Your account has no Nexus password, so there's nothing to change here. Your password and
            sign-in security are managed in your Google account.
          </p>
          <a
            href="https://myaccount.google.com/security"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-medium nexus-accent hover:underline"
          >
            Open Google account security →
          </a>
        </div>
      </div>
    );
  }

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setLocalError(null);
    reset();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.newPassword.length < 8) return setLocalError("New password must be at least 8 characters.");
    if (!/[A-Z]/.test(form.newPassword)) return setLocalError("New password needs at least one uppercase letter.");
    if (form.newPassword !== form.confirmNewPassword) return setLocalError("Passwords don't match.");
    mutate(form, { onSuccess: () => setForm(empty) });
  };

  const shownError = localError ?? (error ? getErrorMessage(error) : null);

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Security</h2>
        <p className="text-sm text-muted-foreground">
          Change your password. You'll stay logged in here and be signed out of your other devices.
        </p>
      </div>

      {(
        [
          { key: "currentPassword", label: "Current password", auto: "current-password" },
          { key: "newPassword", label: "New password", auto: "new-password" },
          { key: "confirmNewPassword", label: "Confirm new password", auto: "new-password" },
        ] as const
      ).map(({ key, label, auto }) => (
        <div key={key} className="space-y-2">
          <label htmlFor={key} className="text-sm font-medium">{label}</label>
          <Input id={key} type="password" autoComplete={auto} value={form[key]} onChange={set(key)} />
        </div>
      ))}

      {shownError && <p className="text-sm text-destructive">{shownError}</p>}
      {isSuccess && <p className="text-sm text-muted-foreground">Password updated.</p>}

      <Button type="submit" disabled={isPending || !form.currentPassword || !form.newPassword}>
        {isPending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
