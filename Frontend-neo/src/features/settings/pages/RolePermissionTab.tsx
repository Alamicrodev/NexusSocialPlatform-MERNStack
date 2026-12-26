import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/lib/errors";
import { PERMISSION_META, REQUESTABLE_PERMISSIONS } from "../constants/permissions";
import type { RequestableRole } from "../api/settingsApi";
import { useMyProfile } from "../hooks/useMyProfile";
import { ReferralLinkCard } from "../components/ReferralLinkCard";
import { useSubmitPermissionRequest } from "../hooks/useSubmitPermissionRequest";
import { useSubmitRoleRequest } from "../hooks/useSubmitRoleRequest";

import type { Permission, Role } from "../types";

const ROLE_OPTIONS: { value: RequestableRole; label: string; blurb: string }[] = [
  { value: "moderator", label: "Moderator", blurb: "Review reports and help keep the community healthy." },
  { value: "admin", label: "Admin", blurb: "Full access to manage users, roles and the platform." },
];

export function RolePermissionTab() {
  const { data, isLoading } = useMyProfile();
  if (isLoading || !data) return <Skeleton className="h-64 w-full max-w-md" />;

  const { user } = data;
  const isAdmin = user.role === "admin";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold">Applications</h2>
        <p className="text-sm text-muted-foreground">
          Requests are reviewed by an admin.
        </p>
      </div>

      {isAdmin && (
        <p className="rounded-2xl border bg-muted/50 p-4 text-sm">
          You already have the highest privileges.
        </p>
      )}

      <RoleRequestForm userId={user._id} currentRole={user.role} />
      <ReferralLinkCard username={user.username} referralCount={user.referralCount} />
      <PermissionRequestForm
        userId={user._id}
        invitesCount={user.referralCount}
        owned={user.permissions}
        locked={isAdmin}
      />
    </div>
  );
}

function RoleRequestForm({ userId, currentRole }: { userId: string; currentRole: Role }) {
  const isAdmin = currentRole === "admin";
  const isUnavailable = (r: RequestableRole) => isAdmin || currentRole === r;

  const [role, setRole] = useState<RequestableRole | null>(
    ROLE_OPTIONS.find((o) => !isUnavailable(o.value))?.value ?? null
  );
  const [message, setMessage] = useState("");
  const { mutate, isPending, isSuccess, error } = useSubmitRoleRequest();

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    if (!role || !message.trim() || isPending) return;
    mutate({ userId, role, message: message.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border bg-background p-4 sm:p-6">
      <div><h3 className="font-heading text-lg font-bold">Request a role</h3><p className="mt-1 text-sm text-muted-foreground">Tell the team how you’d like to contribute.</p></div>

      <div className="grid gap-3">
        {ROLE_OPTIONS.map((o) => {
          const unavailable = isUnavailable(o.value);
          return (
            <button
              key={o.value}
              type="button"
              disabled={unavailable || isSuccess}
              onClick={() => setRole(o.value)}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors hover:cursor-pointer",
                role === o.value && !unavailable && "border-primary ring-2 ring-primary/30",
                unavailable ? "cursor-not-allowed opacity-60" : "hover:bg-muted/50"
              )}
            >
              <p className="text-sm font-medium">{o.label}</p>
              <p className="text-sm text-muted-foreground">
                {currentRole === o.value
                  ? `You already have the ${o.label.toLowerCase()} role`
                  : o.blurb}
              </p>
            </button>
          );
        })}
      </div>

      <Textarea
        rows={3}
        maxLength={400}
        placeholder="Why are you a good fit?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={isAdmin || isSuccess}
      />

      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
      {isSuccess && <p className="text-sm text-muted-foreground">Request submitted.</p>}

      <Button type="submit" disabled={!role || !message.trim() || isPending || isSuccess || isAdmin} className="hover:cursor-pointer">
        {isPending ? "Submitting…" : "Request role"}
      </Button>
    </form>
  );
}

function PermissionRequestForm({
  userId,
  invitesCount,  //users invites count
  owned,    //permissions already owned  
  locked,   //true if user is admin 
}: {
  userId: string;
  invitesCount: number; 
  owned: Permission[];
  locked: boolean;
}) {

  const [selected, setSelected] = useState<Permission[]>([]);
  const [message, setMessage] = useState("");
  const { mutate, isPending, isSuccess, error } = useSubmitPermissionRequest();

  const toggle = (p: Permission) =>
    setSelected((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    if (!selected.length || !message.trim() || isPending) return;
    mutate({ userId, permissions: selected, message: message.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border bg-background p-4 sm:p-6">
      <div><h3 className="font-heading text-lg font-bold">Request permissions</h3><p className="mt-1 text-sm text-muted-foreground">Some capabilities unlock as your invitations grow. You currently have <span className="font-semibold text-foreground">{invitesCount}</span> invites.</p></div>
      

      <div className="grid gap-3">
        {REQUESTABLE_PERMISSIONS.map((p) => {
          const has = owned.includes(p);
          const disabled = has || locked || isSuccess;
          return (
            <div
              key={p}
              title={has ? "You already have this permission" : undefined}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4",
                (has || locked) && "cursor-not-allowed opacity-60"
              )}
            >
              <Checkbox
                id={`perm-${p}`}
                checked={has || selected.includes(p)}
                disabled={disabled}
                onCheckedChange={() => toggle(p)}
                // lets hover reach the wrapper so the title tooltip shows
                className={cn("mt-0.5", disabled && "pointer-events-none hover:cursor-pointer")}
              />
              <label htmlFor={`perm-${p}`} className="space-y-0.5 hover:cursor-pointer">
                <span className="block text-sm font-medium">{PERMISSION_META[p].label}</span>
                <span className="block text-sm text-muted-foreground">
                  {PERMISSION_META[p].description}
                </span>
              </label>
            </div>
          );
        })}
      </div>

      <Textarea
        rows={3}
        maxLength={400}
        placeholder="Why do you need these permissions?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={locked || isSuccess}
      />

      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
      {isSuccess && <p className="text-sm text-muted-foreground">Request submitted.</p>}

      <Button
        type="submit"
        disabled={!selected.length || !message.trim() || isPending || isSuccess || locked}
        className="hover:cursor-pointer"
      >
        {isPending ? "Submitting…" : "Request permissions"}
      </Button>
    </form>
  );
}
