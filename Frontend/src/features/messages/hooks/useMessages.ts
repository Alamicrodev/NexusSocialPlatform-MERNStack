// src/features/messages/hooks/useMessages.ts
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import {
  deleteMessage as deleteMessageApi,
  getMessages,
  markMessagesAsRead,
  sendMessage as sendMessageApi,
} from "../api/messagesApi";
import type {
  ConversationsResponse,
  Message,
  MessagesResponse,
  SendMessagePayload,
} from "../types";
import { messageKeys } from "./messageQueryKeys";

const LIMIT = 10;

// ---- Messages within a conversation (infinite) ----
export const useMessages = (conversationId: string) => {
  return useInfiniteQuery({
    queryKey: messageKeys.thread(conversationId),
    queryFn: ({ pageParam }) =>
      getMessages(conversationId, { page: pageParam, limit: LIMIT }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.limit < lastPage.total
        ? lastPage.page + 1
        : undefined,
    enabled: !!conversationId,
  });
};

// ---- Send a message ----
// Splices the new message straight into the thread cache and patches the
// conversation's preview in the list cache. No invalidation: `sender` is
// already a bare ID in both the REST response and the list's `lastMessage`,
// so there's no populate mismatch to refetch around (unlike notifications).
export const useSendMessage = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SendMessagePayload) =>
      sendMessageApi(conversationId, payload),
    onSuccess: (message: Message) => {
        queryClient.setQueryData<InfiniteData<MessagesResponse>>(
        messageKeys.thread(conversationId),
        (old) => {
          if (!old) return old;
          
            //check if message is added added to cache (could be done by the socket response)
            const alreadyExists = old.pages.some((page) =>
              page.messages.some((m) => m._id === message._id)
            );
            if (alreadyExists) return old;

          const [firstPage, ...rest] = old.pages;  //pages are in bottom to top(newest), bottom to top order(above). 

          return {
            ...old,
            pages: [                      //each page has messages from old to new order
              { ...firstPage, messages: [...firstPage.messages, message] }, // append to END of newest page, 
              ...rest,
            ],
          };
        }
      );

      queryClient.setQueryData<InfiniteData<ConversationsResponse>>(
        messageKeys.conversations(),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              conversations: page.conversations.map((conversation) =>
                conversation._id === conversationId
                  ? {
                      ...conversation,
                      lastMessage: {
                        content: message.content,
                        sender: message.sender,
                        createdAt: message.createdAt,
                      },
                      updatedAt: message.createdAt,
                    }
                  : conversation
              ),
            })),
          };
        }
      );
    },
  });
};

// ---- Mark conversation as read ----
export const useMarkMessagesAsRead = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markMessagesAsRead(conversationId),
    onMutate: async () => {

      //check if existing data is in query cache 
      const existing = queryClient.getQueryData<InfiniteData<ConversationsResponse>>(
            messageKeys.conversations()
        )

        // Only cancel if there's actually cached data to race against.
        // If this is the first-ever load, there's nothing to protect.
        // why cancel ongoing query? we update unread count in cache, without waiting for response from network, 
        // if we make unread count to 0 here, while a request to refetch it is ongoing and it gets stale data from server, which we have not updated yet, unread count will go back to 3.  
        if (existing) {
            await queryClient.cancelQueries({ queryKey: messageKeys.conversations() })
        }
        const previous = existing

      let clearedCount = 0;
      queryClient.setQueryData<InfiniteData<ConversationsResponse>>(
        messageKeys.conversations(),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              conversations: page.conversations.map((conversation) => {
                if (conversation._id !== conversationId) return conversation;
                clearedCount = conversation.unreadCount;
                return { ...conversation, unreadCount: 0 };
              }),
            })),
          };
        }
      );

      const previousUnreadCount = queryClient.getQueryData<number>(
        messageKeys.unreadCount()
      );
      queryClient.setQueryData<number>(
        messageKeys.unreadCount(),
        (old) => Math.max(0, (old ?? 0) - clearedCount)
      );

      return { previous, previousUnreadCount };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(messageKeys.conversations(), context.previous);
      }
      if (context?.previousUnreadCount !== undefined) {
        queryClient.setQueryData(
          messageKeys.unreadCount(),
          context.previousUnreadCount
        );
      }
    },
  });
};

// ---- Delete a single message ----
// Splices out of the thread cache only. If the deleted message happened
// to be the conversation's `lastMessage` preview, that preview goes
// briefly stale in the list until it naturally refetches — not worth an
// invalidation/network round trip for that edge case.
export const useDeleteMessage = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) =>
      deleteMessageApi(conversationId, messageId),
    onSuccess: (_data, messageId) => {
      queryClient.setQueryData<InfiniteData<MessagesResponse>>(
        messageKeys.thread(conversationId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              messages: page.messages.filter((m) => m._id !== messageId),
            })),
          };
        }
      );
    },
  });
};