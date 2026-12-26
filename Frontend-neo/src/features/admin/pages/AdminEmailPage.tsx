import { useState } from "react";
import { Search, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { getErrorMessage } from "@/lib/errors";
import { useAdminUsers, useSendBulkEmail } from "../hooks/useAdmin";
import type { AdminUser } from "../types";

type Mode = "all" | "selected";

// The body is plain text, escaped and wrapped in <p> tags before sending.
// Raw HTML would let one stray tag break every email, so it's not exposed.
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const toHtml = (text: string) =>
  text.trim().split(/\n{2,}/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br>")}</p>`)
    .join("");

export function AdminEmailsPage() {
  const [mode, setMode] = useState<Mode>("all");
  const [selected, setSelected] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [confirming, setConfirming] = useState(false);

  const debounced = useDebounce(search, 400).trim();
  const { mutate, isPending, error, data: resultMessage } = useSendBulkEmail();

  // "all" mode only needs the total; "selected" mode needs search results
  const allQuery = useAdminUsers("", mode === "all");
  const totalUsers = allQuery.data?.pages[0]?.total;
  const resultsQuery = useAdminUsers(debounced, mode === "selected" && debounced.length > 0);
  const results = resultsQuery.data?.pages[0]?.users ?? [];
  const resultsTotal = resultsQuery.data?.pages[0]?.total ?? 0;

  const recipientCount = mode === "all" ? totalUsers : selected.length;
  const canSend =
    subject.trim() && body.trim() && (mode === "all" || selected.length > 0) && !isPending;

  const add = (u: AdminUser) => setSelected((prev) => [...prev, u]);
  const remove = (id: string) => setSelected((prev) => prev.filter((u) => u._id !== id));

  const handleSend = () => {
    mutate(
      {
        subject: subject.trim(),
        html: toHtml(body),
        // an empty userIds array is ambiguous on the backend, so it's only
        // ever sent with at least one id; omitting it means "everyone"
        ...(mode === "selected" && { userIds: selected.map((u) => u._id) }),
      },
      {
        onSuccess: () => {
          setSubject(""); setBody(""); setSelected([]); setConfirming(false);
        },
        onError: () => setConfirming(false),
      }
    );
  };

  return (
    <div className="max-w-4xl space-y-5">
      {/* Recipients */}
      <section className="space-y-5 rounded-2xl border border-border/75 bg-card p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">Recipient audience</h3>{recipientCount !== undefined && <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold tabular-nums text-muted-foreground">{recipientCount.toLocaleString()} {mode === "all" ? "users" : recipientCount === 1 ? "recipient" : "recipients"}</span>}</div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant={mode === "all" ? "default" : "outline"} className="hover:cursor-pointer"
            onClick={() => { setMode("all"); setConfirming(false); }}>
            All users
          </Button>
          <Button type="button" variant={mode === "selected" ? "default" : "outline"} className="hover:cursor-pointer"
            onClick={() => { setMode("selected"); setConfirming(false); }}>
            Selected users
          </Button>
        </div>

        {mode === "all" && (
          <p className="text-sm text-muted-foreground">
            Goes to everyone on the platform
            {totalUsers !== undefined && ` (${totalUsers} users)`}.
          </p>
        )}

        {mode === "selected" && (
          <div className="space-y-3">
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selected.map((u) => (
                  <span key={u._id} className="flex items-center gap-1.5 rounded-full border border-border/70 bg-background py-1 pl-1 pr-1.5 text-sm">
                    <Avatar className="h-5 w-5">
                      <AvatarImage src={u.profilePicture} alt={u.username} />
                      <AvatarFallback className="text-[10px]">{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    {u.username}
                    <button type="button" onClick={() => remove(u._id)} aria-label={`Remove ${u.username}`} className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search by username or email to add people"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {debounced.length > 0 && (
              <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-background">
                {resultsQuery.isLoading && <Skeleton className="m-3 h-8" />}
                {!resultsQuery.isLoading && results.length === 0 && (
                  <p className="p-3 text-sm text-muted-foreground">No users found.</p>
                )}
                {results.map((u) => {
                  const added = selected.some((s) => s._id === u._id);
                  return (
                    <div key={u._id} className={cn("flex items-center gap-3 p-2.5", added && "opacity-60")}>
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={u.profilePicture} alt={u.username} />
                        <AvatarFallback>{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">@{u.username}</p>
                        <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                      </div>
                      <Button type="button" size="sm" variant="outline" disabled={added} onClick={() => add(u)} className="hover:cursor-pointer">
                        {added ? "Added" : "Add"}
                      </Button>
                    </div>
                  );
                })}
                {resultsTotal > results.length && (
                  <p className="p-2.5 text-xs text-muted-foreground">
                    Showing {results.length} of {resultsTotal}. Refine your search to find others.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Message */}
      <section className="space-y-3 rounded-2xl border border-border/75 bg-card p-4 shadow-sm sm:p-6">
        <h3 className="mb-1 text-sm font-semibold">Compose message</h3>
        <label htmlFor="email-subject" className="block text-sm font-medium">Subject</label>
        <Input id="email-subject" className="h-11 rounded-xl" placeholder="Community update subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <label htmlFor="email-body" className="block pt-2 text-sm font-medium">Message</label>
        <Textarea id="email-body" rows={8} className="min-h-48 rounded-xl leading-6" placeholder="Write your message. A blank line starts a new paragraph."
          value={body} onChange={(e) => setBody(e.target.value)} />
      </section>

      {body.trim() && (
        <section className="space-y-2">
          <h3 className="text-sm font-medium">Preview</h3>
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-sm font-semibold">{subject.trim() || "(no subject)"}</p>
            <p className="whitespace-pre-wrap text-sm">{body.trim()}</p>
          </div>
        </section>
      )}

      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
      {resultMessage && !confirming && <p className="text-sm text-muted-foreground">{resultMessage}</p>}

      {/* Send with a confirm step */}
      {confirming ? (
        <div className="space-y-3 rounded-2xl border border-destructive/50 bg-destructive/5 p-4 sm:p-5">
          <p className="text-sm">
            {mode === "all"
              ? `Send this to everyone${recipientCount !== undefined ? ` (${recipientCount} users)` : ""}?`
              : `Send this to ${recipientCount} selected ${recipientCount === 1 ? "user" : "users"}?`}{" "}
            This can't be undone.
          </p>
          <div className="flex gap-2">
            <Button variant="destructive" disabled={isPending} onClick={handleSend} className="hover:cursor-pointer">
              {isPending ? "Sending…" : "Yes, send"}
            </Button>
            <Button variant="ghost" disabled={isPending} onClick={() => setConfirming(false)} className="hover:cursor-pointer">
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end"><Button disabled={!canSend} onClick={() => setConfirming(true)} className="min-h-11 rounded-xl px-5 hover:cursor-pointer">
          Preview and send
        </Button></div>
      )}
    </div>
  );
}
