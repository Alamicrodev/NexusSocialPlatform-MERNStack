// src/features/messages/components/ConversationsList.tsx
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

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-3">
        <h1 className="text-lg font-semibold">Messages</h1>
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

        {conversations.map((conversation) => (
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