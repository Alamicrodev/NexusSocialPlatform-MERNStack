import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAppSelector } from "@/app/hooks";
import { getErrorMessage } from "@/lib/errors";
import { useArchiveBlog, useDeleteBlog, useRepublishBlog } from "../hooks/useBlogs";
import type { Blog } from "../types";

type Mode = "archive" | "delete" | "republish";

const HELP: Record<Mode, string> = {
  archive: "Archiving takes this post off the public blog. The author keeps it.",
  delete: "Deleting is permanent and can't be undone.",
  republish: "Republishing puts this post back on the public blog.",
};

export function BlogModerationPanel({ blog, onDone }: { blog: Blog; onDone?: () => void }) {
  const navigate = useNavigate();
  const role = useAppSelector((s) => s.auth.user?.role);
  const [mode, setMode] = useState<Mode | null>(null);
  const [reason, setReason] = useState("");
  const archive = useArchiveBlog();
  const remove = useDeleteBlog();
  const republish = useRepublishBlog();

  if (role !== "admin" && role !== "moderator") return null;

  const pending = archive.isPending || remove.isPending || republish.isPending;
  const error = archive.error ?? remove.error ?? republish.error;
  const done = onDone ?? (() => navigate("/blog"));
  const archived = blog.status === "archived";

  const confirm = () => {
    const payload = { blogId: blog._id, reason: reason.trim() || undefined };
    if (mode === "archive") archive.mutate(payload, { onSuccess: done });
    else if (mode === "delete") remove.mutate(payload, { onSuccess: done });
    else if (mode === "republish") republish.mutate(blog._id, { onSuccess: done });
  };

  return (
    <section className="space-y-3 rounded-lg border border-dashed p-4">
      <h2 className="text-sm font-medium">Moderation</h2>

      {mode === null ? (
        <div className="flex gap-2">
          {archived ? (
            <Button size="sm" onClick={() => setMode("republish")} className="hover:cursor-pointer">Republish</Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setMode("archive")} className="hover:cursor-pointer">Archive</Button>
          )}
          {role === "admin" && (
            <Button size="sm" variant="destructive" onClick={() => setMode("delete")} className="hover:cursor-pointer">Delete</Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{HELP[mode]}</p>
          {mode !== "republish" && (
            <Textarea rows={2} maxLength={500} placeholder="Reason (optional)" value={reason}
              onChange={(e) => setReason(e.target.value)} />
          )}
          <div className="flex gap-2">
            <Button size="sm" variant={mode === "delete" ? "destructive" : "default"} disabled={pending}
              onClick={confirm} className="hover:cursor-pointer">
              {pending ? "Working…" : mode === "archive" ? "Archive post" : mode === "delete" ? "Delete post" : "Republish post"}
            </Button>
            <Button size="sm" variant="ghost" disabled={pending} onClick={() => setMode(null)} className="hover:cursor-pointer">Cancel</Button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
    </section>
  );
}