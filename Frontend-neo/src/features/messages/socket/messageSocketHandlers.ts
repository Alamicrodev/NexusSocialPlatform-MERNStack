// Wire these into SocketProvider alongside the existing 'newNotification'
// handler. Path is a guess at where this should live relative to
// SocketProvider — move it wherever actually makes sense in your tree.
import type { QueryClient, InfiniteData } from "@tanstack/react-query";
import { messageKeys } from "../hooks/messageQueryKeys";
import type {
  ConversationsResponse,
  Message,
  MessagesResponse,
} from "../types";

// Matches the flattened payload from emitNewMessage() exactly.
interface NewMessageSocketPayload {
  _id: string;
  conversationId: string;
  content: string;
  media?: Message["media"];
  location?: Message["location"];
  sender: string;
  createdAt: string;
}

interface NewMessageNotificationPayload {
  conversationId: string;
  sender: string;
}

export function handleNewMessage(
  queryClient: QueryClient,
  payload: NewMessageSocketPayload
) {

  const message: Message = {
    _id: payload._id,
    sender: payload.sender,
    content: payload.content,
    media: payload.media,
    location: payload.location,
    read: false,
    createdAt: payload.createdAt,
  };

  // Splice into the thread cache, same flat shape as the REST response,
  // so no reason to invalidate-and-refetch the way notifications do.
  // Only does anything if this thread is actually cached (conversation
  // opened at least once this session); otherwise `old` is undefined
  // and there's nothing to splice into, which is fine.
  queryClient.setQueryData<InfiniteData<MessagesResponse>>(
    messageKeys.thread(payload.conversationId),
    (old) => {
      if (!old) return old;

      // Guards against double-insertion: if this is our own message,
      // useSendMessage's onSuccess already spliced it in synchronously
      // before this socket event could possibly arrive.
      const alreadyExists = old.pages.some((page) =>
        page.messages.some((m) => m._id === message._id)
      );
      if (alreadyExists) return old;

      const [firstPage, ...rest] = old.pages;
      return {
        ...old,
        pages: [
          { ...firstPage, messages: [...firstPage.messages, message] },
          ...rest,
        ],
      };
    }
  );

  // Patch the conversation's list preview too, same as useSendMessage.
  queryClient.setQueryData<InfiniteData<ConversationsResponse>>(
    messageKeys.conversations(),
    (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          conversations: page.conversations.map((conversation) =>
            conversation._id === payload.conversationId
              ? {
                  ...conversation,
                  lastMessage: {
                    content: payload.content,
                    sender: payload.sender,
                    createdAt: payload.createdAt,
                  },
                  updatedAt: payload.createdAt,
                }
              : conversation
          ),
        })),
      };
    }
  );
}


//marks previous message unread count as stale 
//marks previous converstaions as stale too
export function handleNewMessageNotification(
  queryClient: QueryClient,
  payload: NewMessageNotificationPayload,
  isConversationCurrentlyOpen: (conversationId: string) => boolean
) {
  // Per the backend comment: suppress this if the conversation is already
  // open, since handleNewMessage (if the client is room-joined) or the
  // eventual markAsRead call already covers that case — don't double-bump
  // the unread count for a thread the user is actively looking at.
  if (isConversationCurrentlyOpen(payload.conversationId)) return;

  queryClient.invalidateQueries({ queryKey: messageKeys.conversations() });
  queryClient.invalidateQueries({ queryKey: messageKeys.unreadCount() });
}