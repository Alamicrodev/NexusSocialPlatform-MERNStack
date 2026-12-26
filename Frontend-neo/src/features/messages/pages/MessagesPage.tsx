// src/features/messages/pages/MessagesPage.tsx
import { useParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ConversationsList } from "../components/ConversationsList";
import { ChatThread } from "../components/ChatThread";
import { EmptyThreadState } from "../components/EmptyThreadState";

export default function MessagesPage() {
  const { conversationId } = useParams<{ conversationId: string }>();

  return (
    <div className="fixed inset-0 top-0 bottom-20 md:bottom-0 md:left-60 flex overflow-hidden">
    {/* previous classes: flex h-dvh overflow-hidden min-h-0 */} 

      {/* List pane: full width on mobile when nothing selected, fixed
          width sidebar on md+ always. Hidden on mobile once a thread is open. */}
      <div
        className={cn(
          "w-full shrink-0 border-r border-border/70 bg-card md:block md:w-[350px]",
          conversationId ? "hidden" : "block"
        )}
      >
        <ConversationsList activeConversationId={conversationId} />
      </div>

      {/* Thread pane: full width on mobile only when a conversation is
          selected. Always visible on md+, showing an empty state if none selected. */}
      <div
        className={cn(
          "min-w-0 flex-1 md:flex",
          conversationId ? "flex" : "hidden"
        )}
      >
        {conversationId ? (
          <ChatThread conversationId={conversationId} />
        ) : (
          <EmptyThreadState />
        )}
      </div>
    </div>
  );
}
