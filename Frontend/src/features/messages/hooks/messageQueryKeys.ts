
//keys for various tanStack Queries in messages feature.


// src/features/messages/hooks/messageKeys.ts
export const messageKeys = {
  all: ["messages"] as const,
  conversations: () => [...messageKeys.all, "conversations"] as const,  // ["messages", "conversations"]
    conversation: (conversationId: string) =>     // ["messages", "conversation", "conversationId"] for a single conversation 
    [...messageKeys.all, "conversation", conversationId] as const, 
  thread: (conversationId: string) =>
    [...messageKeys.all, "thread", conversationId] as const,     // ["messages", "thread", conversationId]
  unreadCount: () => [...messageKeys.all, "unread-count"] as const,  // ["messages", "unreadCount"]
};


