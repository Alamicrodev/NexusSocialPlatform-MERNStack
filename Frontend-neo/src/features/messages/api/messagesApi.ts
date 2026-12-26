import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types/api";
import type {
  Conversation,
  ConversationsResponse,
  Message,
  MessagesResponse,
  SendMessagePayload,
  SendMessageResponseData,
  UnreadCountResponseData,
} from "../types";

interface PaginationParams {
  page?: number;
  limit?: number;
}

// GET conversations list  __________________________________________________________
export const getConversations = async (
  {page= 1, limit= 10 }: PaginationParams
): Promise<ConversationsResponse> => {
  const { data } = await api.get<ApiResponse<ConversationsResponse>>(
    "/messages",
    { 
      params: {page, limit}, 
    }
  );
  return data.data;
};

// GET a single conversation  __________________________________________________________
export const getConversation = async (
  conversationId: string
): Promise<Conversation> => {
  const { data } = await api.get<ApiResponse<{ conversation: Conversation }>>(
    `/messages/${conversationId}`
  );
  return data.data.conversation;
};

// GET messages unreadCounts ___________________________________________________________
export const getUnreadMessageCount = async (): Promise<number> => {
  const { data } = await api.get<ApiResponse<UnreadCountResponseData>>(
    "/messages/unread-count"
  );
  return data.data.unreadCount;
};

// Get or create conversation ___________________________________________________________
export const getOrCreateConversation = async (
  username: string
): Promise<Conversation> => {
  const { data } = await api.get<ApiResponse<{ conversation: Conversation }>>(
    `/messages/with/${username}`
  );
  return data.data.conversation;
};

// GET messages from a conversation ________________________________________________________
export const getMessages = async (
  conversationId: string,
  {page = 1, limit = 10}: PaginationParams
): Promise<MessagesResponse> => {
  const { data } = await api.get<ApiResponse<MessagesResponse>>(
    `/messages/${conversationId}/messages`,
    { 
      params: {page, limit}, 
    }
  );
  return data.data;
};

// Post Send Message  _____________________________________________________________________________
// multipart — content and/or media and/or location, at least one required
export const sendMessage = async (
  conversationId: string,
  payload: SendMessagePayload
): Promise<Message> => {
  const formData = new FormData();
  if (payload.content) formData.append("content", payload.content);
  // object field over multipart -> stringify, same as posts' `location`
  if (payload.location) {
    formData.append("location", JSON.stringify(payload.location));
  }
  if (payload.media) formData.append("media", payload.media);

  const { data } = await api.post<ApiResponse<SendMessageResponseData>>(
    `/messages/${conversationId}/messages`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data.message;
};

// PATCH mark messages read ________________________________________________________________________
export const markMessagesAsRead = async (
  conversationId: string
): Promise<void> => {
  await api.patch(`/messages/${conversationId}/messages/read`);
};

// DELETE delete conversation _____________________________________________________________________
export const deleteConversation = async (
  conversationId: string
): Promise<void> => {
  await api.delete(`/messages/${conversationId}`);
};

// DELETE single message _____________________________________________________________________
export const deleteMessage = async (
  conversationId: string,
  messageId: string
): Promise<void> => {
  await api.delete(`/messages/${conversationId}/messages/${messageId}`);
};


