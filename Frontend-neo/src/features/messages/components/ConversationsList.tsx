// src/features/messages/components/ConversationsList.tsx
import { useState } from "react";
import { Search, SquarePen } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useConversations } from "../hooks/useConversations";
import { ConversationListItem } from "./ConversationListItem";

interface ConversationsListProps {
  activeConversationId?: string;
}

//a conversation list

export function ConversationsList({ activeConversationId }: ConversationsListProps) {
  const [search, setSearch] = useState("");
  const {
    data: conversationsData,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useConversations();

  const loadMoreRef = useIntersectionObserver({
    onIntersect: fetchNextPage,
    enabled: !!hasNextPage && !isFetchingNextPage,
  });

  const conversations = conversationsData?.pages.flatMap((page) => page.conversations) ?? [];
  const filtered = conversations.filter((conversation) => {
    return conversation.participants.some((participant) => participant.username.toLowerCase().includes(search.trim().toLowerCase()));
  });

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-xl font-semibold tracking-tight">Messages</h1>
          <Link to="/explore" aria-label="Find someone to message" title="Find someone to message" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <SquarePen className="h-5 w-5" />
          </Link>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search conversations" placeholder="Search conversations..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 rounded-xl border-border/70 bg-muted/35 pl-10 text-sm" />
        </div>
      </div>

      <ScrollArea className="flex-1">
        {isLoading && (
          <div className="space-y-1 p-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-2 py-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <p className="p-4 text-sm text-muted-foreground">
            Couldn't load conversations. Try again.
          </p>
        )}

        {!isLoading && !isError && conversations.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-1 px-6 py-16 text-center">
            <p className="text-sm font-medium">No conversations yet</p>
            <p className="text-sm text-muted-foreground">
              Messages you send or receive will show up here.
            </p>
          </div>
        )}

        {!isLoading && !isError && conversations.length > 0 && filtered.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted-foreground">No conversations match that name.</p>}
        {filtered.map((conversation) => (
          <ConversationListItem
            key={conversation._id}
            conversation={conversation}
            isActive={conversation._id === activeConversationId}
          />
        ))}

        {hasNextPage && (
          <div ref={loadMoreRef} className="flex justify-center py-4">
            {isFetchingNextPage && <Skeleton className="h-4 w-24" />}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
