// src/features/messages/components/ConversationListItem.tsx
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/app/hooks";
import { useIsUserOnline } from "@/app/SocketProvider";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2 } from "lucide-react";
import type { Conversation } from "../types";
import { useDeleteConversation } from "../hooks/useConversations";


interface ConversationListItemProps {
  conversation: Conversation;
  isActive: boolean;
}

//A single conversation item in a conversation list

export function ConversationListItem({
  conversation,
  isActive,
}: ConversationListItemProps) {
  // ASSUMPTION: auth slice exposes the current user at state.auth.user
  // with an `_id` field, per the handoff doc's "Redux only holds auth
  // (user + accessToken + isInitialized)" note. Adjust the selector path
  // if your actual slice shape differs.
  const currentUserId = useAppSelector((state) => state.auth.user?._id);
   
  const {mutate: deleteConversation} =  useDeleteConversation()

  const handleDelete = () => {
       if (confirm('Delete this Conversation Thread?')) deleteConversation(conversation._id);
  }

  // DM-only assumption: participants always has exactly 2 entries and we
  // show "the other one." If Nexus ever supports group conversations,
  // this needs to render a name list / group avatar instead.
  const otherParticipant = conversation.participants.find(
    (p) => p._id !== currentUserId
  );
  const isOnline = useIsUserOnline(otherParticipant?._id);

  if (!otherParticipant) return null;

  const hasUnread = conversation.unreadCount > 0;

  return (
    <div className={cn("group flex items-center gap-2 border-b border-border/70 px-4 py-3 transition-colors", isActive ? "bg-muted/55" : "hover:bg-muted/35")}><Link to={`/messages/${conversation._id}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="relative shrink-0">
        <Avatar className="h-10 w-10 ring-1 ring-border/60">
          <AvatarImage
            src={otherParticipant.profilePicture}
            alt={otherParticipant.username}
          />
          <AvatarFallback>
            {otherParticipant.username.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {isOnline && (
          <span
            aria-label="Online"
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm tracking-tight",
              hasUnread ? "font-semibold text-foreground" : "font-medium text-foreground"
            )}
          >
            {otherParticipant.username}
          </span>
          {conversation.lastMessage && (
            <span className="shrink-0 text-xs text-muted-foreground">
              {/* ASSUMPTION: no relative-time formatter confirmed to exist
                  in lib/utils yet — using raw Date parsing inline for now.
                  Swap for your existing formatter if you have one. */}
              {new Date(conversation.lastMessage.createdAt).toLocaleDateString(
                undefined,
                { month: "short", day: "numeric" }
              )}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              "min-w-0 truncate text-xs leading-5 text-muted-foreground",
              hasUnread && "font-medium text-foreground"
            )}
          >
            {conversation.lastMessage
              ? conversation.lastMessage.sender === currentUserId
                ? `You: ${conversation.lastMessage.content}`
                : conversation.lastMessage.content
              : "No messages yet"}
          </p>

           
        </div>
      </div>
      </Link>
      <div className="shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Conversation options for ${otherParticipant.username}`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground opacity-100 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive hover:cursor-pointer">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      </div>
    </div>
  );
}
