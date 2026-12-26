import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {getErrorMessage} from "@/lib/errors";
import { useRequestRepublish } from "../hooks/useBlogs";

export function RepublishRequestForm({ blogId, onCancel }: { blogId: string; onCancel: () => void }) {
  const [message, setMessage] = useState("");
  const { mutate, isPending, isSuccess, error } = useRequestRepublish();

  if (isSuccess) {
    return (
      <p className="text-sm text-muted-foreground">
        Request sent. Follow it under Settings → My reports.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Textarea rows={2} maxLength={400} value={message} onChange={(e) => setMessage(e.target.value)}
        placeholder="What did you change? (optional)" />
      {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
      <div className="flex gap-2">
        <Button size="sm" disabled={isPending}
          onClick={() => mutate({ blogId, message: message.trim() || "Updated after moderation." })}>
          {isPending ? "Sending…" : "Request review"}
        </Button>
        <Button size="sm" variant="ghost" disabled={isPending} onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}