import { MessageCircle } from "lucide-react";

//renders incase no converstation thread is selected.

export function EmptyThreadState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      <MessageCircle className="h-10 w-10 text-muted-foreground" strokeWidth={1.5} />
      <p className="font-medium">Your messages</p>
      <p className="max-w-[220px] text-sm text-muted-foreground">
        Select a conversation, or start a new one from someone's profile.
      </p>
    </div>
  );
}